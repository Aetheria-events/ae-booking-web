import { useId, useState } from 'react';
import { ArrowRight, Question } from './Icons';

/**
 * One button that opens a short block of secondary copy.
 *
 * Round twenty-six: the three "explained" notes beside the comparison table were
 * a row of cards for information most readers need once, if at all. The owner
 * asked for a dropdown beneath the table instead, so the section keeps the table
 * as its only object and the notes stay one click away.
 *
 * It is a plain <button> with aria-expanded/aria-controls, the same contract as
 * the FAQ, so it behaves the same for a screen reader.
 */
export default function Disclose({ label, children, className = '' }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [open, setOpen] = useState(false);
  const panelId = `disclose-${uid}`;

  return (
    <div className={`disclose ${open ? 'is-open' : ''} ${className}`.trim()}>
      <button
        type="button"
        className="disclose__btn"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        <span>{label}</span>
        {/* Round forty-one, their image 143. The row is a line of text and an
            arrow with nothing between them, and a reader has to guess that the
            line opens. The question mark says what the arrow does, and the
            placeholder names the gesture, so the row reads as a control before
            it is pressed. Both are decoration: the button's own aria-expanded
            state is what a screen reader hears. */}
        <span className="disclose__tail" aria-hidden="true">
          <span className="disclose__hint">click here to open</span>
          <span className="disclose__help" title="What this opens">
            <Question />
          </span>
          <span className="disclose__icon">
            <ArrowRight />
          </span>
        </span>
      </button>
      <div className="disclose__panel" id={panelId} role="region" aria-label={label} hidden={!open}>
        {children}
      </div>
    </div>
  );
}
