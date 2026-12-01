import { useEffect, useRef, useState } from 'react';

/**
 * The four-step flow, drawn rather than listed.
 *
 * The owner asked for "animation so they can see how it works, like a motion
 * graphic" in place of the four process cards: four paragraphs that each took a
 * card's worth of height. So the steps are markers on one track, and a filled
 * line travels between them.
 *
 * House rules this follows:
 * - It starts when it is scrolled into view, not on page load, so a reader who
 *   arrives at the section sees it begin.
 * - It is a loop with a pause at each step, because a diagram that plays once
 *   and freezes reads as broken if you looked away.
 * - `prefers-reduced-motion` gets the finished state and no motion at all.
 * - Every step is real text in the DOM, so the order and the words survive with
 *   scripting off and are read out in sequence.
 */

const STEP_MS = 1500;

export default function ProcessFlow({ steps, label = 'How it works' }) {
  const ref = useRef(null);
  const [active, setActive] = useState(-1);
  const [running, setRunning] = useState(false);
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced.current || typeof IntersectionObserver === 'undefined') {
      setActive(steps.length);
      return undefined;
    }

    const node = ref.current;
    if (!node) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) setRunning(true);
      },
      { threshold: 0.25 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [steps.length]);

  useEffect(() => {
    if (!running) return undefined;
    // hold the empty rail for one beat at the start, then walk it to the end
    // and pause on the last step before starting again, so the loop reads as a
    // journey rather than a flicker
    const id = window.setInterval(() => {
      setActive((current) => (current > steps.length - 1 ? -1 : current + 1));
    }, STEP_MS);
    return () => window.clearInterval(id);
  }, [running, steps.length]);

  const reached = (index) => active >= index;

  // The bar is driven from the wrapper, not set inline on the fill: a custom
  // property inherits *down*, so a value placed on the fill could never be read
  // by its parent. One number on `.flow` feeds the line, the nodes and a pulse.
  const progress = Math.min(Math.max(active, 0) / (steps.length - 1), 1) * 100;

  return (
    <div className="flow" ref={ref} style={{ '--flow-progress': `${progress}%` }}>
      <div className="flow__track" aria-hidden="true">
        <span className="flow__rail" />
        <span className="flow__fill" />
        {(active >= 0 ? [active] : []).map((index) => (
          <span
            key="pulse"
            className="flow__pulse"
            style={{ left: `${(index / (steps.length - 1)) * 100}%` }}
          />
        ))}
        {steps.map((step, index) => (
          <span
            key={step.step}
            className={`flow__node${reached(index) ? ' is-lit' : ''}${
              index === active ? ' is-current' : ''
            }`}
            style={{ left: `${(index / (steps.length - 1)) * 100}%` }}
          >
            {step.step}
          </span>
        ))}
      </div>

      <ol className="flow__steps" aria-label={label}>
        {steps.map((step, index) => (
          <li
            key={step.step}
            className={`flow__step${reached(index) ? ' is-lit' : ''}${
              index === active ? ' is-current' : ''
            }`}
            style={{ '--flow-delay': `${index * 90}ms` }}
          >
            <span className="flow__step-num" aria-hidden="true">
              {step.step}
            </span>
            <h3 className="flow__step-title">{step.title}</h3>
            <p className="flow__step-body">{step.body}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
