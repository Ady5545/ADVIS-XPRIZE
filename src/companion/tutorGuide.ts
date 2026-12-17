import { useEffect, useRef, useState } from 'react';
import { LEARNING_LESSONS } from '../learning/LessonCatalog';
import { readLessonEvidence, type LessonEvidence } from '../learning/lessonEvidence';
import type { LessonQuestion } from '../learning/LessonSchema';
import { checkStudyFile } from '../study/matcher';

type Attachment = { name: string; content: string; mimeType?: string; raw?: File };
type Response = { reply: string; source: string; study?: boolean };
type Recall = { context: string; evidence: LessonEvidence; missed?: string };
const topicRules: [RegExp, string][] = [
  [/\b(beams?|bend(?:ing)?|moment|reaction force)\b/, 'physics-simply-supported-beam'],
  [/\b(cone|conical|tank|volume)\b/, 'physics-cone-tank'],
  [/\b(circuits?|ohm|voltage|current|resistance|arduino|electronics)\b/, 'arduino_uno'],
  [/\b(hydraulics?|continuity|pump|fluids?)\b/, 'hydraulic_pump'],
  [/\b(turbine|jet)\b/, 'jet_engine_core'],
  [/\b(v8|v12|piston|engine|crankshaft|rpm)\b/, 'v8_engine'],
  [/\b(servo|robot(?:ics)?)\b/, 'sg90_servo'],
  [/\b(heart|blood|cardiac)\b/, 'human_heart'],
  [/\b(suspension|stress)\b/, 'suspension'],
  [/\b(atom|hydrogen|electron)\b/, 'hydrogen_atom'],
];
const examples: Record<string, string> = {
  'physics-simply-supported-beam': 'In Physics Explainers, move the point load along the beam. With load P at distance a from the left support and span L, moment balance gives R₂ = Pa/L. Compare both reaction arrows.',
  'physics-cone-tank': 'In Physics Explainers, change the fill time of the cone. For a cone with its point down, V = πr²h/3. The surface radius r grows with depth h.',
  arduino_uno: 'In Electronics Bench, vary the resistance of an ideal resistor at fixed voltage. Use I = V/R to predict the current.',
  hydraulic_pump: 'In Flow Explainer, follow Hydraulic pump flow path. For steady incompressible flow, Q = Av relates volume flow to passage area and mean speed. The diagram illustrates the path only.',
  v8_engine: 'On the V8 model, scrub the crank angle. A full revolution takes 60/RPM seconds at constant positive speed. Animation playback is illustrative.',
};
const coaching: Record<string, Record<string, string>> = {
  'crankshaft-role': { b: 'Oil filtration concerns the lubrication system. Follow the rods instead.', c: 'Air metering concerns the intake system. Follow the rods instead.' },
  'cycle-angle': { '360': 'One turn accounts for only two piston strokes.', '90': 'A quarter turn does not cover even one full piston stroke.' },
  'electron-cloud': { orbit: 'A track would predict a precise trajectory. What can a measurement actually tell you?', shell: 'The edge in the picture is a display cutoff. It does not behave like a solid wall.' },
  'ohms-law-current': { b: 'That is resistance divided by voltage. Check the units you need.', c: 'Multiplying volts by ohms does not give amperes.' },
  'stress-inputs': { b: 'A heat map alone cannot tell you what forces were applied.', c: 'Display colour cannot determine how a part is loaded.' },
  'continuity-area': { b: 'Halving both factors would reduce flow to a quarter.', c: 'Keeping velocity unchanged would halve the flow.' },
  'turbine-compressor': { b: 'The compressor still needs power to raise pressure.', c: 'Measuring thrust would not transfer energy to the compressor.' },
  'servo-command': { b: 'A command can be sent even without a position sensor.', c: 'Collision checks need the linkage geometry and obstacles.' },
  'right-ventricle-flow': { b: 'The aorta leaves the left ventricle. Trace the other side.', c: 'The vena cava returns blood to the right atrium.' },
  'beam-quarter': { b: 'That balances the right reaction. Recheck which support is closer.', c: 'Equal reactions require a centred load here.' },
  'beam-peak': { b: 'At a simple support the load has no lever arm about that support.', c: 'Compare a(L − a) at a quarter span and at half span.' },
  'cone-double': { b: 'A linear scaling would require constant cross-sectional area.', c: 'That factor accounts for area alone. Depth changes too.' },
  'cone-slower': { b: 'The problem fixes the inflow rate.', c: 'This model treats water as incompressible.' },
};
const normalize = (text: string) => text.toLowerCase().trim().replace(/[.!?]+$/, '').replace(/\s+/g, ' ');
function choiceFor(q: LessonQuestion, input: string) {
  const answer = normalize(input).replace(/^(?:(?:my )?answer(?: is)?|i think|option|choice|check(?: my)? (?:reasoning|answer))[: ]+/, '').split(/\s+because\s+/)[0];
  return q.choices.find((option, index) => [option.id, normalize(option.text), 'abc'[index]].includes(answer));
}

// Recognise only relationships the authored prompt fixes. A correct method
// does not establish the student's final number, units or intermediate steps.
const reasoning: Record<string, [RegExp, RegExp, string]> = {
  'ohms-law-current': [/^(?:i=)?(?:v\/r|5\/10)$/, /^(?:i=)?(?:r\/v|10\/5|5\*10|v\*r)$/, 'To isolate I in V = IR, undo the multiplication by R on both sides.'],
  'cycle-angle': [/^(?:2\*360|360\*2|4\*180|180\*4)$/, /^(?:4\*360|360\*4|2\*180|180\*2)$/, 'A stroke takes half a turn. Check the number of strokes in a cycle.'],
  'continuity-area': [/^v=q\/a$/, /^v=(?:a\/q|q\*a)$/, 'The product of area and speed stays constant. Solve for speed.'],
  'beam-quarter': [/^(?:r1=)?(?:1000\*0.75|1000\*3\/4|1000-250)$/, /^(?:r1=)?(?:1000\*0.25|1000\*1\/4|1000\/2)$/, 'Balance moments about the right support to find the left reaction.'],
  'cone-double': [/^(?:2\^3|2\*2\*2)$/, /^(?:2\^2|2\*2)$/, 'When depth changes, the radius changes in proportion to it. Count the factors in the cone volume.'],
};

function checkMethod(q: LessonQuestion, text: string) {
  const rule = reasoning[q.id];
  if (!rule) return;
  const expression = text.split(' because ').pop()!.replace(/^check (?:my )?(?:reasoning|work|method)[: ]*/, '')
    .replace(/\s+/g, '').replace(/[×·]/g, '*').replace(/÷/g, '/');
  const [valid, invalid, clue] = rule;
  if (valid.test(expression)) return 'That setup fits the question. Now evaluate it and check the units where applicable. I haven’t graded your final answer.';
  if (invalid.test(expression)) return 'Revisit that setup. ' + clue;
}

export function tutorTurn(input: string, model: string, view: string, live?: LessonEvidence, prior?: Recall) {
  const text = normalize(input).replace(/^(?:(?:can|could|would) you )?(?:please )?/, '');
  const context = [view, model, live?.lesson.id, live?.step.id].join('/');
  const active = prior?.context === context ? prior : undefined;
  const topic = topicRules.find(([pattern]) => pattern.test(text))?.[1];
  const modelId = topic ?? active?.evidence.lesson.modelId ?? live?.lesson.modelId ?? (model === 'v12_engine' ? 'v8_engine' : model);
  const lesson = LEARNING_LESSONS.find(item => item.modelId === modelId);
  const source = 'ADVIS lesson catalog';
  const result = (reply: string, evidence?: LessonEvidence, recall?: Recall) => ({
    reply, source: evidence ? evidence.lesson.title + ' · ' + evidence.step.title + ' (authored lesson)' : source, recall
  });
  if (/^(?:suggest|recommend|find)(?: me)? (?:a |an )?(?:lesson|explainer)|^what (?:should|can) i (?:study|learn|practice) next/.test(text)) {
    if (!lesson) return result('I can’t match a specific lesson yet. Open Practice to browse topics, or name one such as beams or circuits.');
    return result('Open Practice and choose “' + lesson.title + '”. ' + lesson.learningObjectives[0] + ' ' + (examples[modelId] ?? ''));
  }
  if (/\b(equation|formula|interactive example)\b/.test(text) && examples[modelId] && !live?.step.question && !active) {
    return result(examples[modelId]);
  }
  const quiz = /^(?:quiz me|test me|ask me (?:a |one )?(?:short )?(?:recall )?question|next question)\b/.test(text);
  if (quiz) {
    const target = lesson;
    if (!target && !topic && !model) return result('Choose a recall topic such as circuits, beams, hydrogen or the V8. Try “quiz me on circuits”.');
    if (!target) return result('I don’t have a recall question for this model. Try “quiz me on beams”.');
    const steps = target.steps.filter(item => item.question);
    const previous = active?.evidence ?? live;
    const position = steps.findIndex(item => item.id === previous?.step.id);
    const step = text === 'next question' ? steps[position + 1] : steps[Math.max(position, 0)];
    const q = step?.question;
    if (!q) return result('No further recall questions here. Open Practice for another topic.');
    const evidence = { lesson: target, step };
    return result(q.prompt + ' ' + q.choices.map((option, i) => 'ABC'[i] + ') ' + option.text).join(' · '), evidence, { context, evidence });
  }
  const evidence = active?.evidence ?? live;
  const hint = /^(?:give me |show me |i need )?(?:another |a )?hint\b|^help me with this step/.test(text);
  const explain = /^(?:explain|teach me|help me understand) (?:this|the current|the|that)(?: step| concept| lesson| question| equation)?$|^what does this mean$/.test(text);
  const reveal = /^(?:(?:show|give|tell)(?: me)?|reveal|what is|what’s|what's) (?:the )?(?:correct )?answer$/.test(text);
  const check = /^(?:check (?:my )?(?:answer|reasoning|method|work)|my answer|why (?:is|was) (?:that|it|my answer) (?:wrong|incorrect))\b/.test(text);
  if (!evidence) return hint || reveal || check ? result('Start a lesson or say “quiz me on circuits” so I can use a specific question.') : null;
  const { step } = evidence;
  const q = step.question;
  if (!q) {
    if (hint || explain) return result(hint ? step.hint ?? step.learnerTask : step.explanation, evidence);
    return check || reveal ? result('This step has no graded question. ' + step.learnerTask, evidence) : null;
  }
  const method = checkMethod(q, text);
  if (method) return result(method, evidence, active);
  const clue = q.hint ?? step.hint ?? 'Sketch the quantities in the prompt and identify what stays fixed.';
  if (reveal) return result(q.choices.find(c => c.id === q.correctChoiceId)?.text + '. ' + q.explanation, evidence);
  const feedback = active?.missed && coaching[q.id]?.[active.missed];
  if (hint || explain || (feedback && /^why (?:is|was) (?:that|it|my answer) (?:wrong|incorrect)$/.test(text))) return result([feedback, clue].filter(Boolean).join(' '), evidence, active);
  const choice = choiceFor(q, text) ?? (check && /^(?:check (?:my )?(?:answer|reasoning|method|work)|why .+)$/.test(text)
    ? q.choices.find(c => c.id === live?.choice && live.step.id === step.id) : undefined);
  if (!choice) return check ? result('Which option are you defending? Include its letter or exact text. ' + clue, evidence, active) : null;
  const scope = ' I checked the choice only. Lesson progress is unchanged.';
  if (choice.id === q.correctChoiceId) return result('That choice fits.' + scope, evidence, { context, evidence });
  const why = coaching[q.id]?.[choice.id] ?? clue;
  return result('Try again. ' + why + scope, evidence, { context, evidence, missed: choice.id });
}

export function useTutorGuide(current: string | string[] | null, view: string) {
  const [studyFile, setStudyFile] = useState<File | null>(null);
  const journal = useRef<string[]>([]);
  const recall = useRef<Recall | undefined>(undefined);
  const model = typeof current === 'string' ? current : '';
  const record = (item: string) => {
    journal.current = [...journal.current.filter(previous => previous !== item), item].slice(-8);
  };
  useEffect(() => {
    if (view !== 'study') setStudyFile(null);
    if (view !== 'home') record(view.replace(/-/g, ' '));
    else if (current) record((Array.isArray(current) ? current.join(' and ') : current).replace(/_/g, ' '));
    recall.current = undefined;
  }, [current, view]);

  function ask(input: string, attachment?: Attachment | null): Response | null {
    if (attachment) {
      const pdf = /\.pdf$/i.test(attachment.name) || attachment.mimeType === 'application/pdf';
      if (!pdf && (!/\.(txt|md)$/i.test(attachment.name) || (input && !/\b(study|visuali[sz]e|study path|notes?|lesson plan)\b/i.test(input)))) return null;
      const file = attachment.raw ?? new File([attachment.content], attachment.name);
      const rejection = checkStudyFile(file);
      if (!rejection) setStudyFile(file);
      return { reply: rejection ?? 'Review the extracted text in Study to Visual, then select “Find a visual”. Check each suggested topic, number and unit against the note before opening a diagram. Scanned pages may need OCR.', study: !rejection, source: 'Study to Visual · local file review' };
    }
    const live = readLessonEvidence();
    if (live) record(live.lesson.title + ' · ' + live.step.title);
    if (/^(?:summari[sz]e (?:what (?:we|i) (?:did|explored|learned)|(?:this|my|our|the) session)|session summary|what did (?:we|i) (?:explore|learn|cover))\b/i.test(input)) {
      const last = recall.current?.evidence ?? live;
      const topic = last?.lesson ?? LEARNING_LESSONS.find(item => item.modelId === model);
      const next = topic?.learningObjectives[1] ?? topic?.learningObjectives[0] ?? 'Try a moving load in Physics Explainers and predict which support carries more force.';
      return { reply: (journal.current.length ? 'Recent topics and tools in this session: ' + journal.current.join(' · ') + '.' : 'No model or tool visits recorded yet.') + ' Next: ' + next, source: 'Current Workstation session' };
    }
    const turn = tutorTurn(input, model, view, live, recall.current);
    if (!turn) return null;
    recall.current = turn.recall;
    if (turn.recall) record(turn.recall.evidence.lesson.title);
    return { reply: turn.reply, source: turn.source };
  }
  return { ask, studyFile };
}
