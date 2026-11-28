/* Placeholder until plan 1D Task 3 ports the worker. */
const VERSION = '__VERSION__';
const BASE = '__BASE__';
const PRECACHE = __PRECACHE__.map((path) => BASE + path);
self.addEventListener('install', () => void [VERSION, PRECACHE]);
