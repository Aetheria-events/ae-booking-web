import { toggleLamp, useLamp } from '../lib/lamp';

/**
 * The way out of the dark.
 *
 * The lamp's real switch is the knob on the desk drawing, which only exists on
 * the home page. The blackout turns the whole site down to near-black, so a
 * visitor who walks away from that page would otherwise have no lit control to
 * find. This is the same switch, rendered once by the app shell so it covers
 * every route, including the sample invitation, which has no header at all.
 *
 * It is invisible in daylight — the drawing stays the only switch, as the owner
 * asked — and it is the one lit thing in the room when the lights are off.
 */
export default function LampPill() {
  const [on] = useLamp();
  if (!on) return null;

  return (
    <button type="button" className="lamp-pill" onClick={toggleLamp} aria-label="Turn the lights back on">
      <span className="lamp-pill__dot" aria-hidden="true" />
      <span className="lamp-pill__text">Lights on</span>
    </button>
  );
}
