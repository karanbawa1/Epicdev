import { showPlaceholders } from '../content/site';

export const Arrow = ({ up }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d={up ? 'M7 17L17 7M8 7h9v9' : 'M5 12h14M13 6l6 6-6 6'} />
  </svg>
);

// Shows the value, or a dashed "To add" note while showPlaceholders is on.
export function Fill({ value, label }) {
  if (value) return value;
  return showPlaceholders ? <span className="todo">To add: {label}</span> : null;
}
export const has = (value) => Boolean(value) || showPlaceholders;

export const Bar = ({ left, right }) => (
  <div className="bar"><span>{left}</span>{right && <span>{right}</span>}</div>
);
