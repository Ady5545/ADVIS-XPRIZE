import { useState } from 'react';

const options = [
  { amount: 260, feedback: '₹500 − ₹180 − ₹140 leaves ₹180. ₹260 is ₹80 more than remains.' },
  { amount: 320, feedback: '₹320 is what the two items cost together, not what is left. Subtract ₹320 from ₹500 to get ₹180.' },
  { amount: 180, feedback: 'Correct. The items cost ₹320 together. ₹500 − ₹320 leaves ₹180.' },
] as const;
type Amount = (typeof options)[number]['amount'];

export default function BudgetPractice() {
  const [choice, setChoice] = useState<Amount | null>(null);
  const [checked, setChecked] = useState<Amount | null>(null);
  return (
    <section className="advis-learn__card" aria-labelledby="advis-learn-budget">
      <div className="advis-learn__card-heading">
        <p className="advis-learn__label">QUICK PRACTICE / BUDGETING</p>
        <h2 id="advis-learn-budget" tabIndex={-1}>What’s left in the budget?</h2>
        <p>A class has a pretend ₹500 budget for an art project. Paper costs ₹180 and paint costs ₹140. After buying both, how much is left?</p>
      </div>
      <form onSubmit={event => { event.preventDefault(); setChecked(choice); }}>
        <fieldset className="advis-learn__options">
          <legend>Choose the remaining amount</legend>
          {options.map(({ amount }) => (
            <label key={amount}>
              <input type="radio" name="advis-budget-answer" required checked={choice === amount} onChange={() => {
                setChoice(amount);
                setChecked(null);
              }} />
              <span>₹{amount}</span>
            </label>
          ))}
        </fieldset>
        <div className="advis-learn__check-actions">
          <button type="submit">Check budget answer</button>
        </div>
        <div className="advis-learn__feedback" role="status" aria-live="polite" aria-atomic="true">
          {checked !== null && <p>{options.find(option => option.amount === checked)?.feedback}</p>}
        </div>
      </form>
      <a className="advis-learn__return" href="#advis-learn-observe">
        <span aria-hidden="true">↑</span> Back to the shadow model
      </a>
    </section>
  );
}
