import { useEffect, useState } from 'react';

/**
 * The desk lamp, as one small store rather than three copies of a `useState`.
 *
 * Round thirty-one. The lamp used to be local state inside `DeskScene`, which
 * had two consequences the owner ran into:
 *
 * - the switch only existed on the home page, so a visitor who pressed it and
 *   then followed a link had a blacked-out site and no way out of it;
 * - `data-theme` was written by hand in two places and restored by an effect on
 *   mount, so the page and the switch could disagree, which is what made the
 *   switch look like it did nothing on a desktop.
 *
 * Now there is one value, one writer, and any number of readers. `setLamp` is
 * the only function that changes it; the attribute and the storage key follow
 * it in one effect, here, rather than from whoever happens to render.
 */

const KEY = 'ae-lamp';
const EVENT = 'ae-lamp-change';

function read() {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage?.getItem(KEY) === 'on';
  } catch {
    return false;
  }
}

function write(on) {
  try {
    window.localStorage?.setItem(KEY, on ? 'on' : 'off');
  } catch {
    // a private window refusing storage must not break the switch
  }
}

const listeners = new Set();
let current = null;

function ensure() {
  if (current === null) current = read();
  return current;
}

export function setLamp(on) {
  current = on;
  write(on);
  listeners.forEach((fn) => fn(on));
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(EVENT, { detail: on }));
  }
}

export function getLamp() {
  return ensure();
}

export function toggleLamp() {
  setLamp(!ensure());
}

export function useLamp() {
  const [on, setOn] = useState(() => ensure());

  useEffect(() => {
    listeners.add(setOn);
    // the switch may not be on screen while the state changes, so follow the
    // event as well as the React set
    const onEvent = (event) => setOn(Boolean(event.detail));
    window.addEventListener(EVENT, onEvent);
    // a second tab pressing the lamp should not leave this one lit
    const onStorage = (event) => {
      if (event.key !== KEY) return;
      const next = event.newValue === 'on';
      current = next;
      setOn(next);
    };
    window.addEventListener('storage', onStorage);
    return () => {
      listeners.delete(setOn);
      window.removeEventListener(EVENT, onEvent);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  return [on, setLamp];
}

/** The one writer of `data-theme`. Mounted once, by the app shell. */
export function useLampAttribute() {
  const [on] = useLamp();

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = on ? 'dark' : 'light';
    root.classList.toggle('is-blackout', on);
  }, [on]);
}
