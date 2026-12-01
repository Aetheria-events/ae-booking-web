// Render the production bundle in a DOM and fail on an uncaught error.
//
// Written after round twenty-six shipped a blank page: `Home.jsx` called
// <ProcessFlow /> without importing it, Vite compiled it as a free variable
// instead of failing, and the app threw on mount. Every route still answered
// 200 because the server only ever had to hand over index.html. A build that
// succeeds proves nothing about whether the app runs, so this runs it.
//
// It checks every route, not just the home page: the router needs a real
// history entry per path, so each one is loaded fresh.

import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
import path from 'node:path';

const dist = process.argv[2] || 'dist';
const routes = ['/', '/packages', '/invitation', '/about', '/booking', '/terms', '/privacy', '/site-map'];

if (!fs.existsSync(path.join(dist, 'index.html'))) {
  console.error(`smoke: ${dist}/index.html not found. Run the build first.`);
  process.exit(1);
}

const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const assets = fs.readdirSync(path.join(dist, 'assets'));
const script = assets.find((file) => file.endsWith('.js') && !file.includes('single'));
if (!script) {
  console.error('smoke: no entry script in dist/assets.');
  process.exit(1);
}
const code = fs.readFileSync(path.join(dist, 'assets', script), 'utf8');

// jsdom lacks three things every browser has. Without these the app fails on
// the harness rather than on its own code, which is the opposite of useful.
const shim = `
  window.matchMedia = (q) => ({
    matches: false, media: q, onchange: null,
    addListener() {}, removeListener() {},
    addEventListener() {}, removeEventListener() {},
    dispatchEvent() { return false; },
  });
  window.IntersectionObserver = class {
    constructor(cb) { this.cb = cb; }
    observe(el) { this.cb([{ isIntersecting: true, target: el }], this); }
    unobserve() {} disconnect() {} takeRecords() { return []; }
  };
  window.ResizeObserver = class {
    observe() {} unobserve() {} disconnect() {}
  };
  window.HTMLElement.prototype.scrollIntoView = () => {};
  window.scrollTo = () => {};
  window.print = () => {};
`;

let failed = 0;

for (const route of routes) {
  const errors = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', (error) => {
    // jsdom noise that is not our bug
    if (/Not implemented/i.test(error.message)) return;
    errors.push(error.message);
  });
  virtualConsole.on('error', (...args) => {
    const text = args.map(String).join(' ');
    if (/Not implemented/i.test(text)) return;
    errors.push(text);
  });

  const dom = new JSDOM(html.replace(/<script[^>]*><\/script>/g, ''), {
    runScripts: 'outside-only',
    url: `https://aetheria-events.pages.dev${route}`,
    pretendToBeVisual: true,
    virtualConsole,
  });

  dom.window.eval(shim);

  try {
    dom.window.eval(code);
  } catch (error) {
    errors.push(`threw: ${error.message}`);
  }

  await new Promise((resolve) => setTimeout(resolve, 250));

  const root = dom.window.document.getElementById('root');
  const children = root ? root.children.length : 0;
  const text = root ? root.textContent.trim().length : 0;

  const ok = errors.length === 0 && children > 0 && text > 400;
  console.log(
    `${ok ? 'ok  ' : 'FAIL'} ${route.padEnd(12)} nodes=${String(children).padEnd(3)} text=${text}`,
  );
  for (const error of errors.slice(0, 2)) console.error(`     ${error.split('\n')[0]}`);
  if (children === 0) console.error('     root is empty: the app did not mount');
  if (process.env.SMOKE_TEXT && route === process.env.SMOKE_ROUTE) {
    const needle = process.env.SMOKE_TEXT;
    const found = root && root.textContent.includes(needle);
    console.log(`     contains "${needle.slice(0, 40)}": ${found}`);
    if (!found) process.exitCode = 1;
  }
  if (!ok) failed += 1;

  dom.window.close();
}

if (failed) {
  console.error(`\nsmoke: ${failed} of ${routes.length} routes failed to render.`);
  process.exit(1);
}

console.log(`\nsmoke: all ${routes.length} routes rendered.`);
process.exit(0);
