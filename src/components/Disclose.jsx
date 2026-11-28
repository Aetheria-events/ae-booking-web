import { useId, useState } from 'react';
import { ArrowRight } from './Icons';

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
        <span className="disclose__icon" aria-hidden="true">
          <ArrowRight />
        </span>
      </button>
      <div className="disclose__panel" id={panelId} role="region" aria-label={label} hidden={!open}>
        {children}
      </div>
    </div>
  );
}
