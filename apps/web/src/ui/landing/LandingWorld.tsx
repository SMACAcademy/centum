'use client';

import { SUBJECTS } from '@centum/progress-store';
import { useEffect, useRef, useState } from 'react';
import { cameraZAt, WORLD_OBJECTS } from './objects';
import type { LandingScene, ScenePalette } from './scene';

const SUBJECT_NAME = Object.fromEntries(SUBJECTS.map((s) => [s.id, s.name])) as Record<string, string>;
const SUBJECT_HUE = Object.fromEntries(SUBJECTS.map((s) => [s.id, `var(--lp-${s.id})`])) as Record<string, string>;

/**
 * The 3D world behind the landing page. The camera flies through it as the page scrolls: every element with
 * `data-world-z` is a stop, and the camera reaches that depth when the element is centred on screen.
 *
 * It is decoration, so it is hidden from assistive technology, and it steps aside, leaving a still gradient, when
 * WebGL is missing or the scene cannot be loaded (offline before the first visit). With reduced motion the world holds
 * still and is redrawn only when the page scrolls. Page content goes above it. Ported from Lumen's
 * apps/web/components/landing/ScienceWorld.tsx (MIT, SMAC Academy).
 */
export function LandingWorld() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRefs = useRef<(HTMLElement | null)[]>([]);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const motion = useMotionKey();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !motion) return;
    if (offInTestBuild() || !hasWebGL()) {
      setFailed(true);
      return;
    }
    const still = motion === 'reduce';
    let scene: LandingScene | null = null;
    let raf = 0;
    let stops: { at: number; z: number }[] = [];
    let cancelled = false;

    const measure = () => {
      stops = Array.from(document.querySelectorAll<HTMLElement>('[data-world-z]')).map((el) => {
        const rect = el.getBoundingClientRect();
        const top = rect.top + window.scrollY;
        return { at: Math.max(0, top + rect.height / 2 - window.innerHeight / 2), z: Number(el.dataset.worldZ) };
      });
      scene?.resize(window.innerWidth, window.innerHeight);
    };

    const draw = (time: number) => {
      if (!scene) return;
      scene.setCameraZ(cameraZAt(window.scrollY, stops));
      scene.frame(time);
      scene.placeLabels(labelRefs.current);
    };

    const loop = (time: number) => {
      raf = requestAnimationFrame(loop);
      // A hidden tab draws nothing.
      if (!document.hidden) draw(time);
    };

    // When the world holds still, it is redrawn only when the page moves.
    let settle = 0;
    const redraw = () => {
      window.clearTimeout(settle);
      settle = window.setTimeout(() => draw(performance.now()), 60);
    };
    const onResize = () => {
      measure();
      if (still) redraw();
    };
    const onPointer = (event: PointerEvent) => {
      scene?.setPointer((event.clientX / window.innerWidth) * 2 - 1, -((event.clientY / window.innerHeight) * 2 - 1));
    };

    import('./scene')
      .then(({ createLandingScene }) => {
        if (cancelled) return;
        scene = createLandingScene(canvas, { palette: readPalette(canvas), still });
        measure();
        setReady(true);
        if (still) draw(performance.now());
        else raf = requestAnimationFrame(loop);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    window.addEventListener('resize', onResize);
    if (still) window.addEventListener('scroll', redraw, { passive: true });
    else window.addEventListener('pointermove', onPointer, { passive: true });
    // Layout shifts (fonts arriving, sections growing) move the stops.
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(() => measure()) : null;
    observer?.observe(document.body);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(settle);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', redraw);
      window.removeEventListener('pointermove', onPointer);
      observer?.disconnect();
      scene?.dispose();
      setReady(false);
    };
  }, [motion]);

  return (
    <div aria-hidden="true" className="lp-world" data-world-state={failed ? 'still' : ready ? 'live' : 'loading'}>
      {/* The still backdrop: all there is without WebGL, and what shows while the scene loads. */}
      <div className="lp-world-backdrop" />
      {!failed && <canvas key={motion} ref={canvasRef} className={`lp-world-canvas${ready ? ' is-ready' : ''}`} />}
      {!failed &&
        WORLD_OBJECTS.map((o, i) => (
          <span
            key={o.kind}
            ref={(el) => {
              labelRefs.current[i] = el;
            }}
            className="lp-glass lp-world-label"
            style={{ opacity: 0, visibility: 'hidden' }}
          >
            <span className="lp-world-label-subject" style={{ color: SUBJECT_HUE[o.subject] }}>
              <span className="lp-dot" style={{ background: SUBJECT_HUE[o.subject] }} />
              {SUBJECT_NAME[o.subject]}
            </span>
            <span className="lp-world-label-title">{o.title}</span>
            <span className="lp-world-label-caption">{o.caption}</span>
          </span>
        ))}
    </div>
  );
}

/**
 * The test build shows the still backdrop unless the address says ?world: several headless browsers sharing one GPU
 * stall on a live WebGL loop (leaving the page took 30 s). In every other build NEXT_PUBLIC_TEST_MODE is '' and this
 * is false.
 */
function offInTestBuild(): boolean {
  return process.env.NEXT_PUBLIC_TEST_MODE === '1' && !new URLSearchParams(window.location.search).has('world');
}

/** WebGL context options that refuse a software-only (CPU) renderer. */
export const GPU_ONLY: WebGLContextAttributes = { failIfMajorPerformanceCaveat: true };

function hasWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    // Only where a GPU draws it: a software-only context (no GPU, as on weak phones and in test browsers) would draw
    // the world on the CPU and slow the whole page, so it is refused and the still backdrop shows instead.
    const gl = probe.getContext('webgl2', GPU_ONLY) ?? probe.getContext('webgl', GPU_ONLY);
    // Give the probe's context straight back; browsers allow only a few at once.
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

/** The landing's own colours, read from its stylesheet (landing.css), so the scene and the page agree. */
function readPalette(el: Element): ScenePalette {
  const css = getComputedStyle(el);
  const get = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
  return {
    physics: get('--lp-physics', '#38bdf8'),
    maths: get('--lp-maths', '#f5a524'),
    chemistry: get('--lp-chemistry', '#f472b6'),
    biology: get('--lp-biology', '#34d399'),
    ink: get('--lp-ink', '#e8ecf6'),
    muted: get('--lp-muted', '#9aa6c2'),
    bg: get('--lp-bg', '#070b17'),
  };
}

/**
 * 'reduce' or 'full', following the app's motion setting: data-motion on <html>, which the theme script sets before
 * first paint from the learner's choice or the device's prefers-reduced-motion, and keeps in step with the device.
 * The device setting is read directly only if the attribute is missing. Empty until mounted, so nothing is drawn on
 * the server.
 */
function useMotionKey(): string {
  const [key, setKey] = useState('');
  useEffect(() => {
    const root = document.documentElement;
    const read = () => {
      const motion = root.dataset.motion;
      const osReduce = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      setKey(motion === 'reduce' || (!motion && osReduce) ? 'reduce' : 'full');
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(root, { attributes: true, attributeFilter: ['data-motion'] });
    return () => observer.disconnect();
  }, []);
  return key;
}
