import assert from 'node:assert/strict';
import { LESSONS, retryHint, STORAGE_KEY, sanitizeProgress, advanceProgress, readProgress, writeProgress } from '../src/junior/learning.mts';
const ids=new Set();
for (const lesson of LESSONS) {
  assert.ok(!ids.has(lesson.id));ids.add(lesson.id);
  assert.equal(lesson.grade,1);assert.equal(lesson.steps.length,3);
  assert.deepEqual(lesson.steps.map(s=>s.stage),['Watch','Try together','Try on your own']);
  assert.ok(lesson.transfer.trim());
  assert.ok(lesson.competency && lesson.teacher);
  for(const s of lesson.steps){
    assert.ok(Number.isInteger(s.correct)&&s.correct>=0&&s.correct<s.choices.length);
    assert.equal(new Set(s.choices).size,s.choices.length);
    assert.ok(s.explanation&&s.hint);
    for(const choice of [s.correct,-1,s.choices.length,0.5,NaN]) assert.equal(retryHint(s,choice),s.hint);
    if(lesson.id==='compare'){
      const [a,b]=s.visual.groups;
      assert.equal(s.correct,a.length>b.length?0:b.length>a.length?1:2);
    }
    if(['count','match'].includes(lesson.id))assert.equal(Number(s.choices[s.correct]),s.visual.groups[0].length);
    if(lesson.id==='addition')assert.equal(Number(s.choices[s.correct]),s.visual.groups.flat().length);
  }
}
assert.equal(ids.size,10);
assert.equal(new Set(LESSONS.map(l=>l.transfer)).size,10);
for(const id of ['count','compare','patterns','retell']){
  const step=LESSONS.find(l=>l.id===id).steps[2];
  const hints=step.choices.flatMap((_,i)=>i===step.correct?[]:[retryHint(step,i)]);
  assert.equal(new Set([...hints,step.hint]).size,3);
  for(const hint of hints) assert.ok(hint.trim() && !hint.includes(step.choices[step.correct]));
}
const plain=LESSONS.find(l=>l.id==='words').steps[0];
assert.equal(retryHint(plain,0),plain.hint);
const lesson=LESSONS[0];
let progress=advanceProgress({},lesson,0);
assert.deepEqual(progress[lesson.id],{version:1,next:1,complete:false});
progress=advanceProgress(progress,lesson,1);assert.equal(progress[lesson.id].next,2);
progress=advanceProgress(progress,lesson,2);assert.equal(progress[lesson.id].complete,true);
assert.equal(advanceProgress(progress,lesson,0)[lesson.id].complete,true);
assert.deepEqual(advanceProgress({},lesson,-1),{});
assert.deepEqual(advanceProgress({},lesson,99),{});
assert.deepEqual(sanitizeProgress({count:{version:1,next:99,complete:true},unknown:{version:1,next:0,complete:false}}),{});
assert.deepEqual(sanitizeProgress({count:{version:1,next:0,complete:true}}),{});
assert.deepEqual(sanitizeProgress({count:{version:2,next:0,complete:false}}),{});
assert.deepEqual(sanitizeProgress(null),{});
const memory=new Map();
const storage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)};
assert.equal(writeProgress(storage,progress),true);
assert.deepEqual(readProgress(storage),progress);
memory.set(STORAGE_KEY,'{bad');assert.deepEqual(readProgress(storage),{});
assert.equal(writeProgress({setItem(){throw Error('denied');}},progress),false);
assert.deepEqual(readProgress({getItem(){throw Error('denied');}}),{});
console.log('Junior: authored content, numeracy, progress, malformed storage and version contracts passed.');

assert.deepEqual(advanceProgress({},LESSONS[0],2),{},'steps cannot be skipped');
for(const s of LESSONS.find(l=>l.id==='subtract').steps){assert.equal(Number(s.choices[s.correct]),s.visual.groups[0].length-s.visual.takeAway);}
