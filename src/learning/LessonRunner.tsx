import { useLessonEvidence } from './lessonEvidence';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Check, ChevronLeft, ChevronRight, Lightbulb, RotateCcw, X, Download } from 'lucide-react';
import { LEARNING_LESSONS, getLessonById } from './LessonCatalog';
import { clearLessonProgress, loadLessonProgress, saveLessonProgress } from './LessonProgress';
import { canAdvanceLessonStep, createLessonProgress, lessonSetupAction, restoreLessonProgress } from './LessonSession';
import type { LessonAction, LessonProgress, LessonStep } from './LessonSchema';

export interface LessonRunnerProps {
  open: boolean;
  inspecting: boolean;
  onInspectionChange: (inspecting: boolean) => void;
  onClose: () => void;
  initialLessonId?: string;
  selectedComponentId?: string | null;
  onOpenModel: (modelId: string) => void;
  onOpenExplainer?: (modelId: string) => void;
  onSuggestion?: (suggestion: string | null) => void;
  onAction: (action: LessonAction) => void;
}

export function LessonRunner({
  open,
  inspecting,
  onInspectionChange,
  onClose,
  initialLessonId,
  selectedComponentId,
  onOpenModel,
  onOpenExplainer,
  onSuggestion,
  onAction,
}: LessonRunnerProps) {
  const [lessonId, setLessonId] = useState(initialLessonId || LEARNING_LESSONS[0]?.id || '');
  const lesson = useMemo(() => getLessonById(lessonId) || LEARNING_LESSONS[0], [lessonId]);
  const [progress, setProgress] = useState<LessonProgress>(() => lesson ? restoreLessonProgress(lesson, loadLessonProgress(lesson.id, lesson.version)) : {
    lessonId: '', lessonVersion: 1, currentStepIndex: 0, completedStepIds: [], answersByQuestionId: {}, updatedAt: new Date().toISOString()
  });
  const [draftChoice, setDraftChoice] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [progressSaved, setProgressSaved] = useState<boolean | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const lastActionToken = useRef('');
  const lastOpenedLesson = useRef('');

  useEffect(() => {
    if (!lesson) return;
    const saved = loadLessonProgress(lesson.id, lesson.version);
    setProgress(restoreLessonProgress(lesson, saved));
    setDraftChoice('');
    setShowHint(false);
    setActionError(null);
    onInspectionChange(false);
    lastActionToken.current = '';
    lastOpenedLesson.current = '';
  }, [lesson?.id, lesson?.version, onInspectionChange]);

  const progressMatches = Boolean(lesson && progress.lessonId === lesson.id && progress.lessonVersion === lesson.version);
  const isFinished = Boolean(lesson && progressMatches && progress.currentStepIndex >= lesson.steps.length
    && lesson.steps.every((item) => progress.completedStepIds.includes(item.id)));
  const step: LessonStep | undefined = lesson && progressMatches && !isFinished ? lesson.steps[progress.currentStepIndex] : undefined;
  useLessonEvidence(open ? lesson?.id : undefined, step?.id, draftChoice);
  const completedCount = lesson ? progress.completedStepIds.filter((id) => lesson.steps.some((candidate) => candidate.id === id)).length : 0;
  const progressPercent = lesson ? Math.round((completedCount / lesson.steps.length) * 100) : 0;
  const submittedChoice = step?.question ? progress.answersByQuestionId[step.question.id] : undefined;
  const answerCorrect = Boolean(step?.question && submittedChoice === step.question.correctChoiceId);
  const stepCompleted = Boolean(step && progress.completedStepIds.includes(step.id));
  const selectionRequirementMet = Boolean(step?.completionRule.type === 'SELECT_COMPONENT' && selectedComponentId === step.completionRule.componentId);
  const canAdvance = Boolean(step && canAdvanceLessonStep(step, progress, selectedComponentId));

  useEffect(() => {
    onSuggestion?.(step ? canAdvance ? 'Continue to the next lesson step.' : step.learnerTask
      : isFinished ? 'The lesson is complete. Review your results or choose another lesson.' : null);
  }, [step, canAdvance, isFinished, onSuggestion]);

  useEffect(() => {
    if (!open || !lesson || !progressMatches) return;
    if (lastOpenedLesson.current !== lesson.id) {
      lastOpenedLesson.current = lesson.id;
      try { onOpenModel(lesson.modelId); } catch (error) {
        setActionError(error instanceof Error ? error.message : String(error));
      }
    }
    const action = step && lessonSetupAction(step);
    if (!step || !action) return;
    const token = `${lesson.id}@${lesson.version}:${step.id}`;
    if (lastActionToken.current === token) return;
    lastActionToken.current = token;
    try {
      onAction(action);
      setActionError(null);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : String(error));
    }
  }, [open, lesson?.id, lesson?.version, step?.id, progressMatches, onOpenModel, onAction]);

  useEffect(() => {
    if (lesson && progress.lessonId === lesson.id && progress.lessonVersion === lesson.version) {
      setProgressSaved(saveLessonProgress(progress));
    }
  }, [lesson, progress]);

  if (!open || !lesson) return null;

  const saveAnswer = () => {
    if (!step?.question || !draftChoice) return;
    const isCorrect = draftChoice === step.question.correctChoiceId;
    const completedStepIds = isCorrect && (step.completionRule.type !== 'SELECT_COMPONENT' || selectionRequirementMet || stepCompleted)
      ? [...new Set([...progress.completedStepIds, step.id])]
      : progress.completedStepIds.filter((id) => id !== step.id);
    const next: LessonProgress = {
      ...progress,
      completedStepIds,
      answersByQuestionId: { ...progress.answersByQuestionId, [step.question.id]: draftChoice },
      updatedAt: new Date().toISOString(),
    };
    setProgress(next);
  };

  const markStepComplete = () => {
    if (!step) return;
    if (step.question && !answerCorrect) return;
    if (step.completionRule.type === 'SELECT_COMPONENT' && selectedComponentId !== step.completionRule.componentId) return;
    const next = { ...progress, completedStepIds: [...new Set([...progress.completedStepIds, step.id])], updatedAt: new Date().toISOString() };
    setProgress(next);
  };

  const goNext = () => {
    if (!step || !canAdvance) return;
    const next = {
      ...progress,
      completedStepIds: [...new Set([...progress.completedStepIds, step.id])],
      currentStepIndex: Math.min(lesson.steps.length, progress.currentStepIndex + 1),
      updatedAt: new Date().toISOString(),
    };
    setProgress(next);
    setDraftChoice('');
    setShowHint(false);
  };

  const goPrevious = () => {
    setProgress((current) => {
      const next = { ...current, currentStepIndex: Math.max(0, current.currentStepIndex - 1), updatedAt: new Date().toISOString() };
      return next;
    });
    setDraftChoice('');
    setShowHint(false);
  };

  const restart = () => {
    clearLessonProgress(lesson.id, lesson.version);
    const next = createLessonProgress(lesson);
    setProgress(next);
    setDraftChoice('');
    setShowHint(false);
    setActionError(null);
    onInspectionChange(false);
    lastActionToken.current = '';
    lastOpenedLesson.current = '';
  };

  const chooseLesson = (nextLessonId: string) => {
    const nextLesson = getLessonById(nextLessonId);
    if (!nextLesson) return;
    setLessonId(nextLesson.id);
  };

  const inspectVisual = () => {
    onInspectionChange(true);
    if (lesson.modelId.startsWith('physics-')) {
      try { onOpenExplainer?.(lesson.modelId); } catch (error) {
        onInspectionChange(false);
        setActionError(error instanceof Error ? error.message : String(error));
      }
    }
  };

  const downloadLearningPack = () => {
    const pack = {
      schemaVersion: 1,
      product: 'ADVIS',
      packType: 'AUTHORED_LESSONS_ONLY',
      exportedAt: new Date().toISOString(),
      lessons: LEARNING_LESSONS,
      note: 'Contains authored lesson text and assessment metadata only. It does not bundle 3D assets, external references, AI services, or guarantee offline model rendering. Lessons marked EDUCATIONAL_DRAFT have not completed subject-matter review.',
    };
    const blob = new Blob([JSON.stringify(pack, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'advis-learning-pack.json';
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  if (inspecting && step) return (
    <aside aria-label="Lesson model inspection" onKeyDown={(event) => event.stopPropagation()}
      className="advis-panel pointer-events-auto absolute bottom-4 left-4 z-[90] max-h-[40dvh] w-[calc(100%-2rem)] max-w-sm overflow-y-auto p-4 shadow-lg">
      <p className="text-xs text-[var(--advis-text-muted)]">Step {progress.currentStepIndex + 1} of {lesson.steps.length}</p>
      <h2 className="mt-1 font-semibold">{step.title}</h2>
      <p className="my-2 text-sm">{step.learnerTask}</p>
      {step.completionRule.type === 'SELECT_COMPONENT' && (
        <p role="status" className="mb-2 text-sm">{selectionRequirementMet ? 'Correct component selected' : 'Choose the part in the model or component explorer.'}</p>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="button" autoFocus className="advis-button min-h-10" onClick={() => onInspectionChange(false)}>Return to lesson</button>
        <button type="button" className="advis-button min-h-10" onClick={onClose}>Close lesson</button>
      </div>
    </aside>
  );

  return (
    <div data-quark-lesson-dialog className="absolute inset-0 z-[90] pointer-events-auto flex items-center justify-center bg-white/65 backdrop-blur-sm p-3 sm:p-6" role="dialog" aria-modal="true" aria-label="Guided learning lesson" onKeyDown={(event) => event.stopPropagation()}>
      <section className="w-full max-w-3xl max-h-[92vh] overflow-hidden rounded-2xl border border-blue-200/40 bg-white text-slate-800 shadow-[0_20px_70px_rgba(45,87,147,0.14)] flex flex-col">
        <header className="px-4 sm:px-6 py-4 border-b border-blue-200/20 flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl border border-blue-200/30 bg-blue-50/60 flex items-center justify-center shrink-0"><BookOpen size={19} className="text-blue-700" /></div>
          <div className="min-w-0 flex-1">
            <div className="text-[9px] uppercase tracking-[0.2em] text-blue-700">Guided learning · {progressSaved === false ? 'session progress only' : 'progress saved on this device'}</div>
            <h2 className="text-lg sm:text-xl font-semibold mt-1">{lesson.title}</h2>
            <p className="text-xs leading-relaxed text-slate-500 mt-1">{lesson.summary}</p>
          </div>
          <button type="button" onClick={downloadLearningPack} className="min-h-9 rounded-lg border border-blue-200/30 px-2.5 text-[10px] uppercase tracking-wide text-blue-800 hover:bg-blue-50/60 flex items-center gap-1.5" aria-label="Download authored lesson pack">
            <Download size={14} /> <span className="hidden sm:inline">Lesson pack</span>
          </button>
          <button type="button" onClick={onClose} aria-label="Close lesson" className="w-9 h-9 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 flex items-center justify-center"><X size={16} /></button>
        </header>

        <div className="px-4 sm:px-6 pt-3 pb-2 border-b border-slate-200">
          <label className="flex flex-col sm:flex-row sm:items-center gap-2 text-[9px] uppercase tracking-[0.13em] text-slate-500">
            Choose a lesson
            <select value={lesson.id} onChange={(event) => chooseLesson(event.currentTarget.value)} className="sm:ml-2 flex-1 rounded-md border border-slate-200 bg-white text-slate-800 px-3 py-2 text-[11px] normal-case tracking-normal outline-none focus:border-blue-200">
              {LEARNING_LESSONS.map((item) => <option key={item.id} value={item.id}>{item.title} · {item.learnerLevel.replace(/_/g, ' ')}</option>)}
            </select>
          </label>
          <div className="flex items-center justify-between gap-3 mt-3 text-[9px] text-slate-500">
            <span>{completedCount} of {lesson.steps.length} steps completed</span>
            <span>{lesson.estimatedMinutes} min · {lesson.authoringStatus.replace(/_/g, ' ')}</span>
          </div>
          <div className="h-1.5 rounded-full bg-slate-50 mt-2 overflow-hidden">
            <div className="h-full rounded-full bg-cyan-400 transition-all" style={{ width: `${progressPercent}%` }} />
          </div>
        </div>

        <div className="min-h-0 overflow-y-auto px-4 sm:px-6 py-5">
          {progressSaved === false && <p role="status" className="mb-4 text-xs text-[var(--advis-text-muted)]">Browser storage is unavailable. You can continue this lesson, but progress will be lost when it closes or the page reloads.</p>}
          {isFinished ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="py-8 text-center"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="mx-auto mb-4 w-14 h-14 rounded-full border border-emerald-400/40 bg-emerald-950/50 flex items-center justify-center text-emerald-300"
              >
                <Check size={26} />
              </motion.div>
              <h3 className="text-xl font-semibold">Lesson complete!</h3>
              <p className="max-w-xl mx-auto text-sm text-slate-600 leading-relaxed mt-2">You've completed the guided steps. Revisit any step, explore the model independently, or restart the lesson to practise again.</p>
              <p className="text-[10px] text-slate-500 mt-4">Progress is stored on this device when browser storage is available. It is not sent to a server.</p>
              <button type="button" onClick={restart} className="mt-5 inline-flex items-center gap-2 rounded-lg border border-blue-200/30 px-4 py-2 text-xs text-blue-800 hover:bg-blue-50/50"><RotateCcw size={13} /> Restart lesson</button>
            </motion.div>
          ) : step && (
            <>
              <div className="text-[9px] uppercase tracking-[0.17em] text-blue-700">Step {progress.currentStepIndex + 1} / {lesson.steps.length}</div>
              <h3 className="text-xl font-semibold mt-2">{step.title}</h3>
              <p className="text-xs leading-relaxed text-slate-800 mt-1">Objective: {step.objective}</p>

              <div className="mt-4 rounded-xl border border-slate-200 bg-white/60 p-4">
                <div className="text-[9px] uppercase tracking-[0.15em] text-slate-500 mb-2">Understand</div>
                <p className="text-sm leading-7 text-slate-700">{step.explanation}</p>
              </div>

              <div className="mt-4 rounded-xl border border-blue-200/20 bg-blue-50/20 p-4">
                <div className="text-[9px] uppercase tracking-[0.15em] text-blue-700 mb-2">Your task</div>
                <p className="text-sm text-slate-600 leading-relaxed">{step.learnerTask}</p>
                {(!lesson.modelId.startsWith('physics-') || onOpenExplainer) && <button type="button" className="advis-button mt-3 min-h-10" onClick={inspectVisual}>{lesson.modelId.startsWith('physics-') ? 'Inspect visual' : 'Inspect model'}</button>}
                {lesson.modelId.startsWith('physics-') && onOpenExplainer && <p className="mt-2 text-xs text-slate-500">Inspect visual opens Physics explainers. Choose Close or press Escape there, then Return to lesson to continue this step.</p>}
                {step.completionRule.type === 'SELECT_COMPONENT' && (
                  <div className="text-xs mt-3" role="status">
                    {selectedComponentId === step.completionRule.componentId
                      ? <span className="text-emerald-300 inline-flex items-center gap-1"><Check size={13} /> Correct component selected</span>
                      : <span className="text-amber-200">Select component ID: <code className="text-amber-100">{step.completionRule.componentId}</code></span>}
                  </div>
                )}
                {step.completionRule.type === 'ACKNOWLEDGE' && !step.question && (
                  <button type="button" onClick={markStepComplete} className="mt-3 rounded-lg border border-blue-200/30 px-3 py-2 text-xs font-semibold text-blue-800 hover:bg-blue-50/70">
                    {stepCompleted ? 'Step completed' : 'Mark step complete'}
                  </button>
                )}
              </div>

              {step.question && (
                <fieldset className="mt-4 rounded-xl border border-slate-200 p-4">
                  <legend className="px-2 text-sm font-semibold text-slate-800">{step.question.prompt}</legend>
                  <div className="space-y-2 mt-2">
                    {step.question.choices.map((choice) => {
                      const wasSubmitted = submittedChoice === choice.id;
                      const isCorrect = choice.id === step.question?.correctChoiceId;
                      const border = wasSubmitted
                        ? (isCorrect ? 'border-emerald-400 bg-emerald-950/50' : 'border-rose-400 bg-rose-950/30')
                        : (draftChoice === choice.id ? 'border-blue-200 bg-blue-50/40' : 'border-slate-200 hover:border-slate-500 bg-white/40');
                      return (
                        <label key={choice.id} className={`flex gap-3 items-start rounded-lg border p-3 text-sm cursor-pointer transition-colors ${border}`}>
                          <input type="radio" name={step.question?.id} value={choice.id} checked={draftChoice === choice.id} onChange={() => setDraftChoice(choice.id)} className="mt-1 accent-blue-600" />
                          <span className="leading-relaxed">{choice.text}</span>
                        </label>
                      );
                    })}
                  </div>
                  <button type="button" onClick={saveAnswer} disabled={!draftChoice} className="mt-3 rounded-lg bg-cyan-500/20 border border-blue-200/40 px-3 py-2 text-xs font-semibold text-slate-800 disabled:opacity-40">Check answer</button>
                  {submittedChoice && (
                    <div className={`mt-3 rounded-lg p-3 text-xs leading-relaxed ${answerCorrect ? 'text-emerald-200 bg-emerald-950/40' : 'text-rose-200 bg-rose-950/30'}`} role="status">
                      <div className="font-semibold mb-1">{answerCorrect ? 'Correct!' : 'Not quite — try again.'}</div>
                      {answerCorrect ? step.question.explanation : (step.question.hint || step.hint || 'Review the explanation and try another answer.')}
                    </div>
                  )}
                </fieldset>
              )}

              {showHint && (step.hint || step.question?.hint) && (
                <div className="mt-3 flex gap-2 rounded-lg border border-amber-500/25 bg-amber-950/20 p-3 text-xs leading-relaxed text-amber-100">
                  <Lightbulb size={15} className="shrink-0 mt-0.5" /> {step.hint || step.question?.hint}
                </div>
              )}
              {(step.hint || step.question?.hint) && (
                <button type="button" onClick={() => setShowHint((value) => !value)} className="mt-3 inline-flex items-center gap-1.5 text-xs text-amber-300 hover:text-amber-100"><Lightbulb size={13} /> {showHint ? 'Hide hint' : 'Need a hint?'}</button>
              )}
              {actionError && <p className="mt-3 text-xs text-rose-300" role="alert">The lesson action could not be applied: {actionError}</p>}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[9px] text-slate-500">
                <span>Progress saves locally when available.</span>
                <button type="button" onClick={restart} className="inline-flex items-center gap-1.5 hover:text-slate-600"><RotateCcw size={11} /> Restart</button>
              </div>
            </>
          )}
        </div>

        {!isFinished && (
          <footer className="shrink-0 flex items-center justify-between gap-3 px-4 sm:px-6 py-3 border-t border-slate-200 bg-white/95">
            <button type="button" onClick={goPrevious} disabled={progress.currentStepIndex === 0} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-700 disabled:opacity-35"><ChevronLeft size={14} /> Previous</button>
            <button type="button" onClick={goNext} disabled={!canAdvance} className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200/50 bg-cyan-500/15 px-4 py-2 text-xs font-semibold text-slate-800 disabled:opacity-35 disabled:cursor-not-allowed">{progress.currentStepIndex === lesson.steps.length - 1 ? 'Finish lesson' : 'Next step'} <ChevronRight size={14} /></button>
          </footer>
        )}
      </section>
    </div>
  );
}
