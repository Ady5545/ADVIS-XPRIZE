import React, { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Clock3, Search } from 'lucide-react';
import { LEARNING_LESSONS } from './learning/LessonCatalog';
import { buildPracticeRows, domainLabel } from './practice/practiceRows';
import './lesson-library.css';

const visualGuides = [
  { id: 'bf3', subject: 'BF3', intent: 'HYBRIDIZATION', title: 'Trigonal planar geometry and hybridization', detail: 'Boron trifluoride · guided molecular visualization' },
  { id: 'water', subject: 'H2O', intent: 'VSEPR', title: 'Bent geometry and lone-pair repulsion', detail: 'Water · guided molecular visualization' },
  { id: 'glucose', subject: 'C6H12O6', intent: 'CHAIR_CONFORMATION', title: 'Carbohydrate conformations', detail: 'Glucose · guided molecular visualization' },
] as const;

export function LessonLibrary({ onOpenLesson, onStartChemistry, onOpenDemonstration }: {
  onOpenLesson: (lessonId: string) => void;
  onStartChemistry: (subject: string, intent: string) => void;
  onOpenDemonstration: () => void;
}) {
  const [query, setQuery] = useState('');
  const [domain, setDomain] = useState('');
  const progress = useMemo(() => new Map(buildPracticeRows().map((row) => [row.lessonId, row])), []);
  const domains = useMemo(() => [...new Set(LEARNING_LESSONS.map((lesson) => lesson.domain))]
    .sort((a, b) => domainLabel(a).localeCompare(domainLabel(b))), []);
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const lessons = LEARNING_LESSONS.filter((lesson) => {
    const text = [lesson.title, lesson.summary, domainLabel(lesson.domain), ...lesson.learningObjectives].join(' ').toLowerCase();
    return (!domain || lesson.domain === domain) && words.every((word) => text.includes(word));
  });

  return (
    <section className="lesson-library" aria-label="Lesson library">
      <header className="lesson-library-intro">
        <span className="lesson-library-eyebrow"><BookOpen size={16} aria-hidden="true" /> Learn through exploration</span>
        <h3>Choose a question. Explore it with a model.</h3>
        <p>Guided activities, explanations and questions, with progress saved on this device when available.</p>
      </header>

      <div className="lesson-library-filters">
        <label>
          <span>Search lessons</span>
          <div className="lesson-library-search"><Search size={17} aria-hidden="true" /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Engine, forces, molecules…" /></div>
        </label>
        <label>
          <span>Lesson subject</span>
          <select aria-label="Lesson subject" value={domain} onChange={(event) => setDomain(event.target.value)}>
            <option value="">All subjects</option>
            {domains.map((item) => <option key={item} value={item}>{domainLabel(item)}</option>)}
          </select>
        </label>
      </div>

      <p className="lesson-library-count" role="status">{lessons.length} of {LEARNING_LESSONS.length} guided lessons</p>
      {lessons.length === 0 && <div className="lesson-library-empty"><p>No lessons match these filters.</p><button type="button" onClick={() => { setQuery(''); setDomain(''); }}>Show all lessons</button></div>}
      <div className="lesson-library-grid">
        {lessons.map((lesson) => {
          const row = progress.get(lesson.id)!;
          const action = row.status === 'COMPLETE' ? 'Review' : row.status === 'IN_PROGRESS' ? 'Continue' : 'Start';
          return (
            <article className="lesson-library-card" key={lesson.id}>
              <div className="lesson-library-meta"><span>{domainLabel(lesson.domain)}</span><span><Clock3 size={13} aria-hidden="true" /> {lesson.estimatedMinutes} min</span></div>
              <h4>{lesson.title}</h4>
              <p>{lesson.summary}</p>
              <div className="lesson-library-level">{lesson.learnerLevel.toLowerCase().replace(/_/g, ' ')} · {lesson.authoringStatus.toLowerCase().replace(/_/g, ' ')}</div>
              <details>
                <summary>Objectives and prerequisites</summary>
                <ul>{lesson.learningObjectives.map((objective) => <li key={objective}>{objective}</li>)}</ul>
                <p><strong>Before you start:</strong> {lesson.prerequisites.length ? lesson.prerequisites.join('; ') : 'No prerequisites listed.'}</p>
                {lesson.limitations[0] && <p>{lesson.limitations[0]}</p>}
              </details>
              <div className="lesson-library-card-footer">
                <span>{row.completedCount > 0 ? `${row.completedCount}/${row.stepCount} steps complete` : `${row.stepCount} guided steps`}</span>
                <button type="button" aria-label={`${action} ${lesson.title}`} onClick={() => onOpenLesson(lesson.id)}>{action} lesson <ArrowRight size={16} aria-hidden="true" /></button>
              </div>
            </article>
          );
        })}
      </div>

      <details className="lesson-library-guides">
        <summary>More guided visualizations</summary>
        <p>Explore the existing chemistry guides or open the V12 demonstration. These visual sessions are separate from the assessed lessons above.</p>
        <div className="lesson-library-guide-grid">
          {visualGuides.map((guide) => <button type="button" key={guide.id} onClick={() => onStartChemistry(guide.subject, guide.intent)}><strong>{guide.title}</strong><span>{guide.detail}</span><span>Open chemistry guide <ArrowRight size={14} aria-hidden="true" /></span></button>)}
          <button type="button" onClick={onOpenDemonstration}><strong>V12 Engine 4-Stroke Mechanical Cycle</strong><span>Mechanical engineering · illustrative sequence</span><span>Open V12 demonstration <ArrowRight size={14} aria-hidden="true" /></span></button>
        </div>
      </details>
    </section>
  );
}
