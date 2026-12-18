import { YoungQuark } from '../junior/YoungQuark';
import { retryHint, type Step } from '../junior/learning.mts';
import './juniorGuide.css';

interface Props {
  step: Step;
  selected: number | null;
  revealed: boolean;
  hint: boolean;
  finalStep: boolean;
  onHint: () => void;
  onDemonstrate: () => void;
  onNext: () => void;
}

// The lesson owns reveal, progression and feedback. Quark only presents its current actions.
export function JuniorGuide({ step, selected, revealed, hint, finalStep, onHint, onDemonstrate, onNext }: Props) {
  const mood = revealed ? 'explain' : selected !== null ? 'retry' : hint ? 'hint' : 'ask';
  const watch = step.stage === 'Watch';
  return <section className="jr-inline-guide" aria-label="Quark help">
    <div className="jr-bench-guide">
      <YoungQuark compact mood={mood}/>
      <div>
        <span className="jr-guide-label">Quark · <span>Learning guide</span></span>
        <div className="jr-feedback" role="status" aria-atomic="true">
          {revealed ? <>
            <strong>{selected === null ? 'Let’s look at why.' : 'Great work!'}</strong>
            <p>{step.explanation}</p>
          </> : selected !== null ? <>
            <strong>Try another answer.</strong>
            <p>{retryHint(step, selected)}</p>
          </> : <p>{hint ? step.hint : watch ? 'Try it or ask me to show you.' : 'Take a look, then pick an answer.'}</p>}
        </div>
      </div>
    </div>
    <div className="jr-actions">
      {revealed ? <button type="button" className="jr-primary" onClick={onNext}>
        {finalStep ? 'Finish activity' : 'Next step →'}
      </button> : <>
        {watch && <button type="button" className="jr-primary" onClick={onDemonstrate}>Show me</button>}
        <button type="button" className="jr-secondary" aria-expanded={mood === 'hint'} onClick={onHint}>
          {mood === 'hint' ? 'Hide hint' : 'I need a hint'}
        </button>
      </>}
    </div>
  </section>;
}
