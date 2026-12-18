import { useEffect, useRef, useState } from 'react';
import { MAX_OCR_PAGES, OCR_LANGUAGES, recognisePdf, type OcrLanguage } from './ocr';
import { MAX_PDF_DOCUMENT_PAGES, readPdfText } from './pdfDocument';
import { MAX_STUDY_BYTES, checkStudyFile, matchStudyText, type StudyField, type StudyMatch } from './matcher';
import { reviewStudyValues } from './review';
import { findNoteSequences, type NoteSequence } from './sequences';
import { StudySequence } from './StudySequence';

interface Props {
  initialFile?: File | null;
  onClose: () => void;
  onOpenPhysics: (initial: { modelId: string; parameters: Record<string, number> }) => void;
  onOpenFlow: (scenarioId: string) => void;
}

const muted = { color: 'var(--advis-text-muted)' };

const describeField = ({ status, evidence, defaultValue, min, max, unit }: StudyField) => {
  const fallback = `Model default: ${defaultValue} ${unit}. Review or edit the value below.`;
  if (status === 'found') return `Found: ${evidence[0].value} ${unit}`;
  if (status === 'ambiguous') return `The text gives different values. ${fallback}`;
  if (status === 'out-of-range') return `Outside the supported range ${min} to ${max} ${unit}. ${fallback}`;
  return `No labelled value found. ${fallback}`;
};

// Everything taken from the user's text is rendered as React text nodes only.
function Match({ match, onOpen }: { match: StudyMatch; onOpen: (parameters: Record<string, number>) => void }) {
  const [edits, setEdits] = useState<Record<string, string>>({});
  const { values, invalid } = match.kind === 'physics'
    ? reviewStudyValues(match.fields, match.parameters, edits) : { values: {}, invalid: [] };
  return (
    <li className="advis-panel-subtle space-y-3 p-4">
      <h3 className="font-semibold" style={{ color: 'var(--advis-text)' }}>{match.title}</h3>
      <p className="text-sm break-words">Suggested because of: <q>{match.topicSentence}</q></p>
      {match.kind === 'physics' ? (
        <dl className="space-y-3 text-sm">
          {match.fields.map((field) => (
            <div key={field.key} className="min-w-0 break-words">
              <dt className="font-semibold">{field.label}</dt>
              <dd>
                <p>{describeField(field)}</p>
                <label className="my-2 flex flex-wrap items-center gap-2">
                  Value for visual ({field.unit})
                  <input type="number" step="any" min={field.min} max={field.max}
                    className="advis-field w-32 p-2" aria-label={`${field.label} in ${field.unit}`}
                    aria-invalid={invalid.includes(field.key)}
                    value={edits[field.key] ?? String(match.parameters[field.key] ?? field.defaultValue)}
                    onChange={(event) => {
                      const value = event.currentTarget.value;
                      setEdits((current) => ({ ...current, [field.key]: value }));
                    }} />
                </label>
                {invalid.includes(field.key) && <p role="alert">Enter a value from {field.min} to {field.max} {field.unit}.</p>}
                {field.evidence.map((item, index) => (
                  <p key={index} className="mt-1 border-l-2 pl-3" style={{ borderColor: 'var(--advis-border-strong)' }}>
                    <span className="font-mono">{item.raw}</span> in <q>{item.sentence}</q>
                  </p>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="text-sm">An authored step-by-step diagram. No values from your text are used in it.</p>
      )}
      <button type="button" className="advis-button advis-button-primary min-h-11" disabled={invalid.length > 0} onClick={() => onOpen(values)} aria-label={`Open visual: ${match.title}`}>
        {match.kind === 'physics' ? 'Confirm values and open' : 'Open this visual'}
      </button>
    </li>
  );
}

export function StudyVisualizer({ initialFile, onClose, onOpenPhysics, onOpenFlow }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [text, setText] = useState('');
  const [matches, setMatches] = useState<StudyMatch[] | null>(null);
  const [sequences, setSequences] = useState<NoteSequence[]>([]);
  const [fileMessage, setFileMessage] = useState('');
  const [scanned, setScanned] = useState<File | null>(null);
  const [scanPages, setScanPages] = useState<number[] | null>(null);
  const [recognising, setRecognising] = useState(false);
  const [ocrLanguage, setOcrLanguage] = useState<OcrLanguage>('eng');
  const abortRef = useRef<AbortController | null>(null);
  const fileGeneration = useRef(0);
  const [readingFile, setReadingFile] = useState(false);

  const recognise = async (file: File) => {
    const controller = new AbortController();
    abortRef.current?.abort();
    abortRef.current = controller;
    const existingText = text;
    const selectedPages = scanPages;
    setRecognising(true);
    try {
      const result = await recognisePdf(
        new Uint8Array(await file.arrayBuffer()),
        (message) => { if (abortRef.current === controller && !controller.signal.aborted) setFileMessage(message); },
        ocrLanguage,
        controller.signal,
        selectedPages ?? undefined,
      );
      if (abortRef.current !== controller) return;
      if (controller.signal.aborted) throw new DOMException('Recognition cancelled.', 'AbortError');
      if (!result.text) throw new Error('No text was recognised. Try a clearer scan or paste the text instead.');
      const combined = [existingText.trim(), result.text].filter(Boolean).join('\n\n');
      const truncated = combined.length > MAX_STUDY_BYTES;
      changeText(combined.slice(0, MAX_STUDY_BYTES));
      const omitted = result.totalPages > MAX_OCR_PAGES
        ? ` Pages after ${MAX_OCR_PAGES} were not processed.`
        : '';
      const confidence = result.averageConfidence === null
        ? ' OCR confidence was unavailable.'
        : ` Average OCR confidence: ${result.averageConfidence}%; ${result.lowConfidencePages} page(s) need careful checking.`;
      const scope = selectedPages ? `scanned page(s) ${selectedPages.join(', ')}` : `${result.pages} page(s)`;
      setFileMessage(`Recognised ${scope} from ${file.name} locally.${omitted}${truncated ? ' The combined text exceeded 100 kB and was truncated.' : ''}${confidence} Check every number and unit before using it.`);
      setScanned(null);
      setScanPages(null);
    } catch (error) {
      if (abortRef.current !== controller) return;
      if (error instanceof DOMException && error.name === 'AbortError') {
        setFileMessage('Recognition cancelled. No partial text was added.');
      } else {
        const detail = error instanceof Error ? error.message : 'Unknown recognition error.';
        setFileMessage(`Recognition failed: ${detail} You can paste the text instead.`);
      }
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setRecognising(false);
      }
    }
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => {
      abortRef.current?.abort();
      abortRef.current = null;
      ++fileGeneration.current;
      dialog?.close();
    };
  }, []);

  // Results always describe the current text.
  const changeText = (next: string) => {
    setText(next);
    setMatches(null);
    setSequences([]);
  };

  const loadFile = async (file: File) => {
    const generation = ++fileGeneration.current;
    const isCurrent = () => generation === fileGeneration.current;
    setScanned(null);
    setScanPages(null);
    setReadingFile(false);
    const rejection = checkStudyFile(file);
    if (rejection) {
      setFileMessage(rejection);
      return;
    }
    setReadingFile(true);
    try {
      if (/\.pdf$/i.test(file.name)) {
        setFileMessage('Reading the PDF on this device…');
        try {
          const extracted = await readPdfText(new Uint8Array(await file.arrayBuffer()), (message) => {
            if (isCurrent()) setFileMessage(message);
          });
          if (!isCurrent()) return;
          changeText(extracted.text.slice(0, MAX_STUDY_BYTES));
          const skipped = extracted.totalPages > extracted.pages ? ` Only the first ${extracted.pages} of ${extracted.totalPages} pages were checked.` : '';
          const missing = extracted.unreadablePages.length;
          setScanned(missing ? file : null);
          setScanPages(missing ? extracted.unreadablePages : null);
          const truncated = extracted.text.length > MAX_STUDY_BYTES ? ' Extracted text exceeded 100 kB and was truncated.' : '';
          const ocrHint = missing ? ` ${missing} page(s) have no reliable selectable text; use OCR below to read only those pages.` : '';
          setFileMessage(`Read selectable text from ${extracted.pages} page(s) of ${file.name}.${skipped}${truncated}${ocrHint} Check equations, units and reading order before using the result.`);
        } catch (error) {
          if (!isCurrent()) return;
          const message = error instanceof Error ? error.message : 'The PDF could not be read.';
          setFileMessage(message);
          if (/No reliable selectable text/.test(message)) {
            // A successfully opened, wholly scanned document is a new document.
            // Do not append its recognition to the previous document's text.
            changeText('');
            setScanned(file);
            setScanPages(null);
          }
        }
        return;
      }
      setFileMessage('Reading the text file on this device…');
      const content = await file.text();
      if (!isCurrent()) return;
      if (/[\u0000�]/.test(content)) {
        setFileMessage('This file is not readable UTF-8 text, so it was not loaded.');
        return;
      }
      changeText(content);
      setFileMessage(`Loaded ${file.name} into the text box.`);
    } catch {
      if (isCurrent()) setFileMessage('The file could not be read.');
    } finally {
      if (isCurrent()) setReadingFile(false);
    }
  };

  useEffect(() => {
    if (!initialFile) return;
    abortRef.current?.abort();
    abortRef.current = null;
    setRecognising(false);
    void loadFile(initialFile);
  }, [initialFile]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="study-visualizer-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      // Keeps the app's window-level shortcuts from acting behind the dialog.
      onKeyDown={(event) => event.stopPropagation()}
      className="fixed inset-0 m-0 h-[100dvh] max-h-none w-full max-w-none overflow-y-auto border-0 p-4 sm:p-6"
      style={{ background: 'var(--advis-canvas)', color: 'var(--advis-text)' }}
    >
      <div className="mx-auto max-w-3xl space-y-4">
        <header className="flex items-start justify-between gap-3">
          <h2 id="study-visualizer-title" className="text-xl font-semibold">Study material to visual</h2>
          <button type="button" className="advis-button min-h-11" onClick={onClose}>Close</button>
        </header>
        <p className="text-sm" style={{ color: 'var(--advis-text-secondary)' }}>
          Your text is checked on this device with fixed keyword and unit rules. It is not uploaded or sent to an AI.
          Review the suggested built-in visual and its numbers. For an editable process diagram, write one sequence per line, such as Sensor → Controller → Motor.
        </p>

        <div>
          <label htmlFor="study-file" className="mb-1 block text-sm">Choose a .txt or .md file (up to {MAX_STUDY_BYTES / 1000} kB) or a PDF (up to 20 MB)</label>
          <input
            id="study-file"
            type="file"
            accept=".txt,.md,.pdf"
            className="block min-h-11 w-full text-sm"
            disabled={recognising}
            onChange={(event) => {
              const file = event.target.files?.[0];
              // Cleared so that choosing the same file again still fires.
              event.target.value = '';
              if (file) void loadFile(file);
            }}
          />
          <p role="status" className="text-sm" style={muted}>{fileMessage}</p>
          {scanned && (
            <div className="mt-3 space-y-2 rounded-lg border p-3" style={{ borderColor: 'var(--advis-border)' }}>
              <label htmlFor="study-ocr-language" className="block text-sm font-semibold">Recognition language</label>
              <select
                id="study-ocr-language"
                value={ocrLanguage}
                disabled={recognising}
                onChange={(event) => setOcrLanguage(event.target.value as OcrLanguage)}
                className="advis-field min-h-11 w-full p-2 text-sm"
              >
                {OCR_LANGUAGES.map((language) => <option key={language.code} value={language.code}>{language.label}</option>)}
              </select>
              <p className="text-xs" style={muted}>
                Recognition is performed on this device. English data is bundled locally; other language models are downloaded from the model host on first use and cached by this browser. A new language needs an internet connection the first time. The PDF pages are never uploaded.
              </p>
              <p className="text-xs" style={muted}>
                {scanPages
                  ? `Selected scanned pages: ${scanPages.join(', ')}. Selectable text already extracted from the other pages will be preserved.`
                  : `The first ${MAX_OCR_PAGES} pages will be recognised.`}
              </p>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="advis-button advis-button-primary min-h-11" disabled={recognising} onClick={() => void recognise(scanned)}>
                  {recognising ? 'Recognising…' : scanPages ? `Recognise ${scanPages.length} scanned page(s)` : `Recognise up to ${MAX_OCR_PAGES} pages`}
                </button>
                {recognising && <button type="button" className="advis-button min-h-11" onClick={() => abortRef.current?.abort()}>Cancel recognition</button>}
              </div>
              <p className="text-xs" style={muted}>Selectable-text extraction and OCR process up to {MAX_PDF_DOCUMENT_PAGES} pages per document.</p>
            </div>
          )}
        </div>

        <form
          className="space-y-3"
          onSubmit={(event) => { event.preventDefault(); setMatches(matchStudyText(text)); setSequences(findNoteSequences(text)); }}
        >
          <label htmlFor="study-text" className="block text-sm">Or paste your text</label>
          <textarea
            id="study-text"
            rows={8}
            maxLength={MAX_STUDY_BYTES}
            value={text}
            disabled={readingFile || recognising}
            className="advis-field p-3"
            onChange={(event) => changeText(event.target.value)}
          />
          <button type="submit" className="advis-button min-h-11" disabled={readingFile || recognising || !text.trim()}>Find a visual</button>
        </form>

        <section aria-label="Results" aria-live="polite" className="space-y-3">
          {sequences.map((sequence, index) => <StudySequence key={`${index}:${sequence.source}`} sequence={sequence} />)}
          {matches?.length === 0 && sequences.length === 0 && (
            <p>
              There is no visual for this yet. Built-in visuals cover a simply supported beam with a moving point load,
              filling a cone-shaped tank, and a few step-by-step flow diagrams.
            </p>
          )}
          {!!matches?.length && (
            <>
              <p className="text-sm" style={muted}>
                {matches.length > 1 ? 'More than one visual fits. Choose one.' : 'Check the match before opening it.'}
                {' '}Keyword rules can misread text, so compare each value with its sentence.
              </p>
              <ul className="space-y-3">
                {matches.map((match) => (
                  <Match
                    key={match.kind === 'physics' ? match.modelId : match.scenarioId}
                    match={match}
                    onOpen={(parameters) => (match.kind === 'physics'
                      ? onOpenPhysics({ modelId: match.modelId, parameters })
                      : onOpenFlow(match.scenarioId))}
                  />
                ))}
              </ul>
            </>
          )}
        </section>
      </div>
    </dialog>
  );
}
