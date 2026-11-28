// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import { testAsksForServiceWorker } from '@/test/testMode';
import { SERVICE_WORKER_URL, shouldRegisterServiceWorker, startServiceWorker } from './register';

/** Plan 1D Task 4. Ported from CA_Foundation tests/unit/pwa/register.test.ts. */
describe('shouldRegisterServiceWorker', () => {
  it('never registers outside production builds', () => {
    expect(shouldRegisterServiceWorker({ nodeEnv: 'development', testMode: false, workerRequested: false })).toBe(false);
    expect(shouldRegisterServiceWorker({ nodeEnv: 'development', testMode: true, workerRequested: true })).toBe(false);
    expect(shouldRegisterServiceWorker({ nodeEnv: undefined, testMode: false, workerRequested: false })).toBe(false);
  });

  it('registers in production builds', () => {
    expect(shouldRegisterServiceWorker({ nodeEnv: 'production', testMode: false, workerRequested: false })).toBe(true);
  });

  it('in test mode registers only when the page asked for it', () => {
    expect(shouldRegisterServiceWorker({ nodeEnv: 'production', testMode: true, workerRequested: false })).toBe(false);
    expect(shouldRegisterServiceWorker({ nodeEnv: 'production', testMode: true, workerRequested: true })).toBe(true);
  });
});

describe('testAsksForServiceWorker', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('reads ?__sw=1 in test mode', () => {
    vi.stubEnv('NEXT_PUBLIC_TEST_MODE', '1');
    expect(testAsksForServiceWorker('')).toBe(false);
    expect(testAsksForServiceWorker('?__sw=0')).toBe(false);
    expect(testAsksForServiceWorker('?level=phy12-03.L03&__sw=1')).toBe(true);
  });

  it('is always false outside test mode', () => {
    vi.stubEnv('NEXT_PUBLIC_TEST_MODE', '');
    expect(testAsksForServiceWorker('?__sw=1')).toBe(false);
  });
});

/** A minimal stand-in for the browser's worker objects. */
class FakeWorker extends EventTarget {
  state: ServiceWorkerState = 'installing';
  postMessage = vi.fn();
  setState(state: ServiceWorkerState) {
    this.state = state;
    this.dispatchEvent(new Event('statechange'));
  }
}

class FakeRegistration extends EventTarget {
  waiting: FakeWorker | null = null;
  installing: FakeWorker | null = null;
  update = vi.fn(() => Promise.resolve());
  startInstall(worker: FakeWorker) {
    this.installing = worker;
    this.dispatchEvent(new Event('updatefound'));
  }
}

class FakeContainer extends EventTarget {
  controller: object | null;
  registration = new FakeRegistration();
  register = vi.fn<(url: string, options?: RegistrationOptions) => Promise<FakeRegistration>>(() => Promise.resolve(this.registration));
  constructor(controller: object | null) {
    super();
    this.controller = controller;
  }
  controllerChanged() {
    this.controller = {};
    this.dispatchEvent(new Event('controllerchange'));
  }
}

function start(container: FakeContainer) {
  const reload = vi.fn();
  const onUpdateReady = vi.fn();
  const stop = startServiceWorker({ container: container as unknown as ServiceWorkerContainer, reload, onUpdateReady });
  return { reload, onUpdateReady, stop };
}

const settled = () => new Promise((resolve) => setTimeout(resolve, 0));

// startServiceWorker also listens on `document` once registered; the node test environment has none.
vi.stubGlobal('document', Object.assign(new EventTarget(), { visibilityState: 'visible' }));

describe('startServiceWorker', () => {
  it('registers the worker under the base path, scoped to it', async () => {
    const container = new FakeContainer(null);
    start(container);
    await settled();
    expect(SERVICE_WORKER_URL).toBe('/sw.js');
    expect(container.register).toHaveBeenCalledWith('/sw.js', { scope: '/' });
  });

  it('does not announce or reload on the very first install', async () => {
    const container = new FakeContainer(null);
    const { reload, onUpdateReady } = start(container);
    await settled();
    const worker = new FakeWorker();
    container.registration.startInstall(worker);
    worker.setState('installed');
    container.controllerChanged();
    expect(onUpdateReady).not.toHaveBeenCalled();
    expect(reload).not.toHaveBeenCalled();
  });

  it('announces an update once it is installed and a worker already controls the page; applying asks it to take over', async () => {
    const container = new FakeContainer({});
    const { onUpdateReady } = start(container);
    await settled();
    const worker = new FakeWorker();
    container.registration.startInstall(worker);
    expect(onUpdateReady).not.toHaveBeenCalled();
    worker.setState('installed');
    expect(onUpdateReady).toHaveBeenCalledTimes(1);
    (onUpdateReady.mock.calls[0]?.[0] as () => void)();
    expect(worker.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' });
  });

  it('announces a worker that was already waiting when the page opened', async () => {
    const container = new FakeContainer({});
    const waiting = new FakeWorker();
    waiting.state = 'installed';
    container.registration.waiting = waiting;
    const { onUpdateReady } = start(container);
    await settled();
    expect(onUpdateReady).toHaveBeenCalledTimes(1);
  });

  it('reloads once when a new worker takes over, however many times the event fires', async () => {
    const container = new FakeContainer({});
    const { reload } = start(container);
    await settled();
    container.controllerChanged();
    container.controllerChanged();
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('after a first install, a later takeover reloads once', async () => {
    const container = new FakeContainer(null);
    const { reload } = start(container);
    await settled();
    container.controllerChanged();
    expect(reload).not.toHaveBeenCalled();
    container.controllerChanged();
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('looks for a new version when the page comes back to the front', async () => {
    const container = new FakeContainer({});
    start(container);
    await settled();
    document.dispatchEvent(new Event('visibilitychange'));
    expect(container.registration.update).toHaveBeenCalled();
  });

  it('stops listening when stopped', async () => {
    const container = new FakeContainer({});
    const { reload, stop } = start(container);
    await settled();
    stop();
    container.controllerChanged();
    expect(reload).not.toHaveBeenCalled();
  });

  it('logs and carries on when registration fails', async () => {
    const container = new FakeContainer(null);
    container.register.mockImplementation(() => Promise.reject(new Error('blocked')));
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    start(container);
    await settled();
    expect(log).toHaveBeenCalled();
    log.mockRestore();
  });
});
