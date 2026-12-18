import { useId, useState } from 'react';
import './quark-suggestions.css';

type Choice = {
  id: string;
  label: string;
  description?: string;
  run: () => void;
};

type Props = {
  title: string;
  choices: readonly Choice[];
  onDismiss?: () => void;
};

export function QuarkSuggestions({ title, choices, onDismiss }: Props) {
  const headingId = useId();
  const [start, setStart] = useState(0);
  const first = start < choices.length ? start : 0;
  if (choices.length === 0) return null;

  return (
    <section className="wq-suggestions" aria-labelledby={headingId}>
      <div className="wq-suggestions-header">
        <h3 id={headingId}>{title}</h3>
        {choices.length > 4 && <button type="button" className="wq-collapse"
          onClick={() => setStart(first + 4 < choices.length ? first + 4 : 0)}>
          More · {first / 4 + 1}/{Math.ceil(choices.length / 4)}
        </button>}
        {onDismiss && <button className="wq-collapse" type="button" onClick={onDismiss}>Dismiss</button>}
      </div>
      <ul className="wq-suggestions-list">
        {choices.slice(first, first + 4).map(({ id, label, description, run }) => (
          <li key={id}>
            <button className="wq-suggestion" type="button" onClick={run}>
              <span title={description}><strong>{label}</strong></span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
