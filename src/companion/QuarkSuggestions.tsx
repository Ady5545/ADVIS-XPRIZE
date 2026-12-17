import { useId } from 'react';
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
  if (choices.length === 0) return null;

  return (
    <section className="wq-suggestions" aria-labelledby={headingId}>
      <div className="wq-suggestions-header">
        <h3 id={headingId}>{title}</h3>
        {onDismiss && <button className="wq-collapse" type="button" onClick={onDismiss}>Dismiss</button>}
      </div>
      <ul className="wq-suggestions-list">
        {choices.map(({ id, label, description, run }) => (
          <li key={id}>
            <button className="wq-suggestion" type="button" onClick={run}>
              <span><strong>{label}</strong>{description && <small>{description}</small>}</span>
              <span aria-hidden="true">→</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
