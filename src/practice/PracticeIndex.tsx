import React, { useEffect, useRef, useState } from 'react';
import { RecallPractice } from './RecallPractice';
import { X } from 'lucide-react';
import { getLessonById } from '../learning/LessonCatalog';
import { buildPracticeRows, buildWorksheet, domainLabel, filterPracticeRows, resumeLessonAt, type PracticeQuestion, type PracticeRow } from './practiceRows';

export interface PracticeExplainerLink {
  label: string;
  onOpen: () => void;
}

export interface PracticeIndexProps {
  onClose: () => void;
  /** LessonRunner must mount (or switch) to this lesson; the saved step is already set. */
  onOpenLesson: (lessonId: string) => void;
  explainers?: Partial<Record<string, PracticeExplainerLink>>;
}

const muted = 'text-[var(--advis-text-muted)]';
const link = 'advis-button text-xs text-left';

function Empty({ label }: { label: string }) {
  return <span className={muted}><span aria-hidden="true">—</span><span className="sr-only">{label}</span></span>;
}

function progressText(row: PracticeRow) {
  if (row.status === 'COMPLETE') return 'Complete';
  if (row.status === 'NOT_STARTED') return 'Not started';
  return `${row.completedCount} of ${row.stepCount} steps`;
}

export function PracticeIndex({ onClose, onOpenLesson, explainers = {} }: PracticeIndexProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [storageError, setStorageError] = useState(false);
  const [query, setQuery] = useState('');
  const [domain, setDomain] = useState('');
  const allRows = buildPracticeRows();
  const domains = [...new Set(allRows.map((row) => row.domain))].sort();
  const rows = filterPracticeRows(allRows, query, domain);

  // Native modal dialog: focus trap, Escape and focus return come from the browser.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  const openQuestion = (lessonId: string, stepIndex: number) => {
    const lesson = getLessonById(lessonId);
    if (!lesson) return;
    if (!resumeLessonAt(lesson, stepIndex)) {
      setStorageError(true);
      return;
    }
    onOpenLesson(lessonId);
  };

  // A text download rather than window.print: printing a scrolling modal dialog is unreliable.
  const downloadWorksheet = (lessonId: string) => {
    const lesson = getLessonById(lessonId);
    if (!lesson) return;
    const url = URL.createObjectURL(new Blob([buildWorksheet(lesson)], { type: 'text/plain;charset=utf-8' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${lessonId}-worksheet.txt`;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const lessonCell = (row: PracticeRow) => {
    const verb = row.status === 'COMPLETE' ? 'Review' : row.status === 'IN_PROGRESS' ? 'Resume' : 'Start';
    return (
      <button type="button" className={link} onClick={() => onOpenLesson(row.lessonId)}>
        <span>{row.title}<span className={`block font-normal ${muted}`}>{verb}</span></span>
      </button>
    );
  };

  const explainerCell = (row: PracticeRow) => {
    const explainer = explainers[row.lessonId];
    return explainer
      ? <button type="button" className={link} onClick={explainer.onOpen} aria-label={`${explainer.label}, visual explainer for ${row.title}`}>{explainer.label}</button>
      : <Empty label="No visual explainer yet" />;
  };

  const questionButton = (row: PracticeRow, question: PracticeQuestion, number: number) => (
    <li key={question.stepIndex}>
      <button
        type="button"
        className={link}
        onClick={() => openQuestion(row.lessonId, question.stepIndex)}
        aria-label={`Question ${number} of ${row.title}: ${question.stepTitle}, step ${question.stepIndex + 1}${question.correct ? ', answered correctly' : ''}`}
      >
        Q{number} · step {question.stepIndex + 1}
        {question.correct && <span aria-hidden="true" className="text-emerald-400">✓</span>}
      </button>
      <details className="mt-1">
        <summary className="cursor-pointer py-2" aria-label={`Worked solution for question ${number} of ${row.title}`}>Worked solution</summary>
        <div className="space-y-1 break-words border-l-2 border-[var(--advis-border)] pl-2">
          <p>{question.prompt}</p>
          <p><span className="font-semibold">Answer:</span> {question.answer}</p>
          <p className={muted}>{question.explanation}</p>
        </div>
      </details>
    </li>
  );

  const questionsCell = (row: PracticeRow) => row.questions.length
    ? (
      <>
        <ul className="space-y-2">{row.questions.map((question, index) => questionButton(row, question, index + 1))}</ul>
        <button type="button" className={`${link} mt-2`} onClick={() => downloadWorksheet(row.lessonId)} aria-label={`Download worksheet for ${row.title}, questions without answers`}>Download worksheet</button>
      </>
    )
    : <Empty label="No questions yet" />;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="practice-index-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onKeyDown={(event) => event.stopPropagation()}
      className="advis-panel pointer-events-auto m-auto w-[calc(100%-1.5rem)] max-w-4xl max-h-[92dvh] overflow-y-auto p-4 sm:p-6 backdrop:bg-black/70"
    >
      <header className="flex items-start justify-between gap-3">
        <div>
          <h2 id="practice-index-title" className="text-lg font-semibold">Practice index</h2>
          <p className={`mt-1 text-xs ${muted}`}>Progress is read from this device. A question link moves that lesson's resume point to its step.</p>
        </div>
        <button type="button" className="advis-button shrink-0" onClick={onClose} aria-label="Close practice index"><X size={16} /></button>
      </header>

      {storageError && <p role="alert" className="mt-3 text-xs text-rose-300">Browser storage is unavailable, so a question step cannot be opened directly. Open the lesson and step through it.</p>}

      <div role="search" className="mt-3 flex flex-col gap-2 text-xs sm:flex-row">
        <label className="flex flex-1 flex-col gap-1">
          Search topics
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} className="advis-field p-2 text-sm" />
        </label>
        <label className="flex flex-col gap-1">
          Domain
          <select value={domain} onChange={(event) => setDomain(event.target.value)} className="advis-field p-2 text-sm">
            <option value="">All domains</option>
            {domains.map((value) => <option key={value} value={value}>{domainLabel(value)}</option>)}
          </select>
        </label>
      </div>
      <p role="status" className={`mt-2 text-xs ${muted}`}>{rows.length ? `${rows.length} of ${allRows.length} lessons` : 'No lessons match this search.'}</p>

      <RecallPractice key={JSON.stringify([query, domain])} rows={rows} />

      <ul className="sm:hidden mt-4 space-y-3">
        {rows.map((row) => (
          <li key={row.lessonId} className="advis-panel-subtle p-3 text-xs space-y-2">
            {lessonCell(row)}
            <dl className="space-y-2">
              <div><dt className={muted}>Visual explainer</dt><dd>{explainerCell(row)}</dd></div>
              <div><dt className={muted}>Questions</dt><dd>{questionsCell(row)}</dd></div>
              <div><dt className={muted}>Progress</dt><dd>{progressText(row)}</dd></div>
            </dl>
          </li>
        ))}
      </ul>

      <table className="hidden sm:table mt-4 w-full border-collapse text-xs">
        <caption className="sr-only">Lessons with their visual explainers, questions and progress</caption>
        <thead>
          <tr className={`text-left ${muted}`}>
            {['Lesson', 'Visual explainer', 'Questions', 'Progress'].map((heading) => <th key={heading} scope="col" className="p-2 font-semibold">{heading}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.lessonId} className="border-t border-[var(--advis-border)] align-top">
              <th scope="row" className="p-2 text-left">{lessonCell(row)}</th>
              <td className="p-2">{explainerCell(row)}</td>
              <td className="p-2">{questionsCell(row)}</td>
              <td className="p-2 whitespace-nowrap">{progressText(row)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </dialog>
  );
}
