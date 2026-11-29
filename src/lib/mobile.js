import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Is this a phone?
 *
 * The layout question this answers is not "how wide is the window" but "is
 * this a touch-sized screen held upright", because a narrow desktop window is
 * still a desktop and should keep the full composition. So the test is a
 * width AND a coarse pointer (or no hover at all), which is also what keeps a
 * phone from being served the desktop rail on rotation to landscape.
 *
 * The value is read on mount and on resize/orientation change only. It never
 * runs during render, and it never throws on the server or in a test
 * environment: no `window` means "not a phone", so the markup that ships in the
 * HTML is the full page and the compact pass is an enhancement on top of it.
 */
const QUERY = '(max-width: 760px) and (hover: none), (max-width: 620px)';

function read() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia(QUERY).matches;
}

export function useIsPhone() {
  const [isPhone, setIsPhone] = useState(read);

  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mql = window.matchMedia(QUERY);
    const onChange = (event) => setIsPhone(event.matches);
    setIsPhone(mql.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  return isPhone;
}

/**
 * A horizontal rail: one card at a time, the next one peeking, and a row of
 * dots underneath that both reports and drives which card is showing.
 *
 * The dots are buttons, so the rail can be moved without a swipe, and the
 * track is a real scroller, so the browser's own momentum, keyboard and
 * screen-reader behaviour all still work. The index is read back from the
 * scroll position, never guessed, so a half-swipe that springs back does not
 * leave the dots lying.
 */
export function useRail(itemCount) {
  const trackRef = useRef(null);
  const [index, setIndex] = useState(0);

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.firstElementChild;
    if (!card) return;
    const step = card.getBoundingClientRect().width + 12;
    const next = Math.round(track.scrollLeft / step);
    setIndex(Math.min(itemCount - 1, Math.max(0, next)));
  }, [itemCount]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;
    let frame = 0;
    const onScroll = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(measure);
    };
    track.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);
    measure();
    return () => {
      window.cancelAnimationFrame(frame);
      track.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
    };
  }, [measure]);

  /* Round forty-three: the step is the card plus the track's real gap, and the
     index is set as well as the scroll. It used to add a hard-coded 12px gap and
     rely on the scroll event to report the new position, so a track whose gap is
     not 12 (the pricing panel's is 10, and the card is 88vw) landed between two
     cards and snapped back, and a track that cannot scroll here at all (jsdom,
     or a reduced-motion browser that jumps) left the dots behind. `scrollTo` is
     also guarded: an element that has no such method must not throw on a tap. */
  const goTo = useCallback((next) => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.firstElementChild;
    if (!card) return;
    const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap || '12') || 12;
    const step = card.getBoundingClientRect().width + gap;
    setIndex(Math.min(itemCount - 1, Math.max(0, next)));
    if (typeof track.scrollTo === 'function') {
      track.scrollTo({ left: step * next, behavior: 'smooth' });
    } else {
      track.scrollLeft = step * next;
    }
  }, [itemCount]);

  return { trackRef, index, goTo };
}
