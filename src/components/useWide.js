import { useEffect, useState } from 'react';

/**
 * Is the table layout in charge?
 *
 * The samples band is a fan of overlapping cards on a laptop and a plain
 * swipeable row on a phone, and the two are different machinery: the row scrolls
 * and its dots move the scroll, the fan does not scroll (nothing is off-screen)
 * and its dots move which card is in front. A CSS media query cannot tell the
 * JavaScript which one the reader has, so the same breakpoint lives here once.
 *
 * Read on mount and on resize only, and never during render, so the markup that
 * ships is always the row: that is the layout that works with no JavaScript and
 * in a test harness, and the fan is the enhancement on top of it.
 */
const QUERY = '(min-width: 1001px)';

function read() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia(QUERY).matches;
}

export function useWide() {
  const [wide, setWide] = useState(read);

  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mql = window.matchMedia(QUERY);
    const onChange = (event) => setWide(event.matches);
    setWide(mql.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  return wide;
}
