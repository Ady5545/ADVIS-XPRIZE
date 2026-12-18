import {pyramidRows} from '../src/junior/pyramids.mts';
import {dialNumbers} from '../src/junior/dials.mts';
import {spell} from '../src/junior/spelling.mts';
import {runMaze,shortestMazePath,TILT_DIRS,tiltMaze} from '../src/junior/mazes.mts';
import {places} from '../src/junior/kitten.mts';
import {busCounts} from '../src/junior/bus.mts';
import {editLine} from '../src/junior/edits.mts';
import { pegCounts } from '../src/junior/pegs.mts';
import { binaryValue, parityOk, codeMatch } from '../src/junior/signals.mts';
import { SCENES } from '../src/junior/framing.mts';
import { marbleTrail, marbleLoads } from '../src/junior/marbles.mts';
import { fanOutput } from '../src/junior/belts.mts';
import { unfoldHoles, reflectPt } from '../src/junior/folds.mts';
import { fare } from '../src/junior/tickets.mts';
import { soundDiffs } from '../src/junior/sound.mts';
import { STENCIL_LABELS } from '../src/junior/prints.mts';
import { fairDiffs, windReach } from '../src/junior/wind.mts';
import { tokens } from '../src/junior/chance.mts';
import { houses } from '../src/junior/mail.mts';
import { runSorter } from '../src/junior/sorter.mts';
import { pours, juiceAnswer } from '../src/junior/juice.mts';
import { verseLines } from '../src/junior/poems.mts';
import { PUPPET_LABELS } from '../src/junior/puppets.mts';
import { rollDistance } from '../src/junior/ramps.mts';
import { plotGoal } from '../src/junior/plots.mts';
import { TILE_LABELS } from '../src/junior/tiles.mts';
import { dateAt, dateLabel } from '../src/junior/calendar.mts';
import { pixelGoal } from '../src/junior/pixels.mts';
import { beamTilt } from '../src/junior/balance.mts';
import { simulatePipes } from '../src/junior/pipes.mts';
import { simulateRobot } from '../src/junior/robot.mts';
import assert from 'node:assert/strict';
import { answerOrder, LESSONS, retryHint, STORAGE_KEY, sanitizeProgress, advanceProgress, readProgress, writeProgress } from '../src/junior/learning.mts';
// Enumerate every draw for a three-choice question. Each permutation must occur once.
const permutations=new Set();
for(let a=0;a<3;a++)for(let b=0;b<2;b++){
  const draws=[(a+.5)/3,(b+.5)/2];
  permutations.add(answerOrder(3,()=>draws.shift()).join());
}
assert.equal(permutations.size,6);
const ids=new Set();
const titles=new Set();
for (const lesson of LESSONS) {
  const title=lesson.world+'/'+lesson.title.trim().toLowerCase();
  assert.ok(!titles.has(title),'Duplicate activity title: '+title);
  titles.add(title);
  assert.ok(!ids.has(lesson.id));ids.add(lesson.id);
  assert.ok([1,2,3,4,5].includes(lesson.grade));assert.equal(lesson.steps.length,3);
  assert.deepEqual(lesson.steps.map(s=>s.stage),['Watch','Try together','Try on your own']);
  assert.ok(lesson.transfer.trim());
  assert.ok(lesson.competency && lesson.teacher);
  for(const s of lesson.steps){
    assert.deepEqual(answerOrder(s.choices.length).sort((a,b)=>a-b),s.choices.map((_,i)=>i));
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
assert.equal(ids.size,434);
for (const [world, count] of Object.entries({maths:92, story:87, science:90, invent:80, creative:85})) {
  const library=LESSONS.filter(l=>l.world===world);
  assert.equal(library.length,count);
  assert.deepEqual([...new Set(library.map(l=>l.grade))].sort(),[1,2,3,4,5]);
}
for(const grade of [1,2,3,4,5]){
  for(const [kind,world] of Object.entries({measure:'maths',sentence:'story',habitat:'science',invent:'invent',creative:'creative',weather:'science',robot:'invent',rhythm:'creative',clues:'story',blocks:'invent',flipbook:'creative',word:'story',place:'maths',maps:'science',charts:'maths',pipes:'invent',scenes:'creative',hops:'maths',magnets:'science',comics:'story',shelf:'story',balance:'invent',weave:'creative',pixels:'creative',light:'science',trains:'invent',calendar:'maths',float:'science',endings:'story',melody:'creative',plots:'maths',picnic:'story',ramps:'invent',tiles:'creative',tracks:'science',juice:'maths',poems:'story',states:'science',lifts:'invent',puppets:'creative',chance:'maths',mail:'story',wind:'science',sorter:'invent',pots:'creative',tickets:'maths',posters:'story',sound:'science',locks:'invent',prints:'creative',marbles:'maths',acting:'story',materials:'science',belts:'invent',folds:'creative',pegs:'maths',dictionary:'story',cycles:'science',signals:'invent',framing:'creative',bus:'maths',edits:'story',rivers:'science',cranes:'invent',dance:'creative',cookies:'maths',kitten:'story',moon:'science',mazes:'invent',bouquets:'creative',dials:'maths',spelling:'story',seeds:'science',bridges:'invent',kites:'creative',pyramids:'maths',meaning:'story',pond:'science',wheels:'invent',glass:'creative'})){
    const activity=LESSONS.find(l=>l.id===kind+'-'+grade);
    assert.equal(activity.grade,grade);
    assert.equal(activity.world,world);
    for(const {visual,choices,correct,hint} of activity.steps){
      assert.equal(visual.kind,kind);
      if(kind==='shelf'){
        const {items,route}=visual;
        assert.equal(new Set(items).size,9);
        assert.equal(new Set(route).size,route.length);
        assert.equal(choices[correct].toLowerCase(),items[route.at(-1)]);
        for(const [i,pos] of route.entries()){
          assert.ok(items[pos]);
          if(i){
            const prev=route[i-1];
            assert.equal(Math.abs(pos%3-prev%3)+Math.abs(Math.floor(pos/3)-Math.floor(prev/3)),1);
          }
        }
      }
      if(['shelf','weave','balance'].includes(kind)){
        assert.ok(!hint.includes(choices[correct]),activity.id);
      }
      if(kind==='pyramids'){
        const rows=pyramidRows(visual.base);
        assert.equal(rows.flat()[visual.gap],Number(choices[correct]));
        assert.equal(rows.at(-1).length,1);
        for(const [i,row] of rows.slice(1).entries()){
          row.forEach((n,j)=>assert.equal(n,rows[i][j]+rows[i][j+1]));
        }
      }
      if(kind==='dials'){
        const {digits,answer,task,target}=visual;
        assert.equal(choices[correct],answer);
        assert.notEqual(digits,answer);
        if(task==='next')assert.equal(+answer,+digits+1);
        else{
          const values=dialNumbers(digits);
          assert.ok(values.includes(+answer));
          if(task==='near')assert.deepEqual(values.filter(n=>Math.abs(n-target)<=Math.abs(+answer-target)),[+answer]);
          if(task==='even')assert.equal(+answer,Math.max(...values.filter(n=>!(n%2))));
        }
      }
      if(kind==='spelling'||kind==='meaning'){
        assert.equal(visual.solution,correct);
        assert.equal(visual.pattern.split('_').length,2);
        assert.equal(new Set(visual.tiles.map((_,i)=>spell(visual,i))).size,3);
      }
      if(kind==='cookies'){
        const {total,width,task}=visual;
        assert.ok(total>0&&total<=30&&width>=2&&width<=6&&Math.floor(total/width)<=6);
        assert.equal(total%width!==0,task==='left');
        const answer=task==='left'?total%width:task==='pairs'||task==='divide'?total/width:total;
        assert.equal(Number(choices[correct]),answer);
      }
      if(kind==='kitten'){
        assert.equal(new Set(visual.trail).size,3);
        assert.equal(choices[correct],places[visual.trail[visual.focus]]);
      }
      if(kind==='moon'){
        if(visual.mode==='sequence')assert.equal(visual.seq[visual.gap],visual.solve);
        if(visual.mode==='predict')assert.equal((visual.startPhase+visual.jump/7*2)%8,visual.solve);
      }
      if(kind==='mazes'){
        const {bestPath,start}=visual;
        assert.ok(runMaze(visual,bestPath).solved);
        assert.equal(shortestMazePath(visual)?.length,bestPath.length);
        const answer=choices[correct].toLowerCase();
        if(/^\d+$/.test(answer))assert.equal(Number(answer),bestPath.length);
        if(answer.includes(','))assert.equal(answer,bestPath.join(', '));
        if(TILT_DIRS.includes(answer)){
          const winners=TILT_DIRS.filter(dir=>shortestMazePath({...visual,start:tiltMaze(visual,start,dir)})?.length===bestPath.length-1);
          assert.deepEqual(winners,[answer]);
        }
      }
      if(kind==='bouquets')assert.notDeepEqual(visual.start,visual.solved);
      if(kind==='bus'){
        const {changes,seats,task,loads}=visual;
        const counts=busCounts(visual);
        for(const load of loads.length?loads:[changes[0]]){
          assert.ok(busCounts(visual,load).every(n=>n>=0&&n<=seats),activity.id);
        }
        const end=counts.at(-1);
        assert.equal(Number(choices[correct]),{peak:Math.max(...counts),missing:changes[0],empty:seats-end,riders:end}[task]);
        if(task==='missing')assert.deepEqual(loads,choices.map(Number));
      }
      if(kind==='edits'){
        assert.equal(visual.fix,correct);
        assert.equal(choices[correct],visual.swaps[visual.fix]);
        assert.equal(new Set([null,0,1,2].map(i=>editLine(visual,i))).size,4);
      }
      if(kind==='rivers'&&visual.mode==='fair'){
        assert.notEqual(visual.a.cover,visual.bSolution.cover);
        assert.ok(visual.siltA<visual.siltB);
      }
      if(kind==='dance')assert.notDeepEqual(visual.start,visual.solved);
      if(kind==='pegs'){
        const answer=Number(choices[correct]);
        assert.equal(pegCounts(visual).reduce((a,b)=>a+b),answer);
        assert.equal(answer,[[3,4,5],[3,6,4],[4,1,2],[14,16,20],[10,18,12]][grade-1][activity.steps.findIndex(s=>s.visual===visual)]);
      }
      if(kind==='dictionary'){
        if(visual.mode==='sort'){
          const sorted=[...visual.words].sort();
          assert.notDeepEqual(visual.words,sorted);
          assert.equal(choices[correct],sorted[activity.steps.findIndex(s=>s.visual===visual)]);
        }else{
          const [a,b]=visual.guides;
          assert.deepEqual(visual.options.filter(w=>a<w&&w<b),[choices[correct]]);
          assert.equal(visual.answer,choices[correct]);
        }
      }
      if(kind==='cycles'){
        assert.equal(new Set(visual.stages).size,visual.stages.length);
        if(visual.pool)assert.ok(visual.pool.includes(visual.stages[visual.missing]));
        if(visual.compare)assert.equal(visual.compare.length,4);
      }
      if(kind==='signals'){
        const {mode,start,solved}=visual;
        assert.equal(start.length,solved.length);
        if(mode==='pattern')assert.deepEqual(solved,visual.target);
        if(mode==='binary')assert.equal(binaryValue(solved),visual.goal);
        if(mode==='code')assert.ok(codeMatch(solved,visual.codes));
        if(mode==='parity')assert.equal(parityOk(solved),!choices[correct].startsWith('Error'));
      }
      if(kind==='framing'){
        const {scene,solved,mode}=visual;
        const subject=SCENES[scene];
        if(mode==='lead')assert.equal(solved.pos,subject.dir);
        if(mode==='thirds')assert.equal(solved.pos,subject.side);
        if(mode==='orient')assert.equal(solved.orient,subject.sw>subject.sh?'land':'port');
      }
      if(kind==='marbles'){
        const {input,rules,missing}=visual;
        const end=marbleTrail(visual,input).at(-1);
        assert.equal(Number(choices[correct]),missing?input:end);
        const loads=missing?marbleLoads(visual):[input];
        if(missing)assert.deepEqual(loads,choices.map(Number).sort((a,b)=>a-b));
        for(const n of loads){
          const trail=marbleTrail(visual,n);
          assert.ok(trail.every(count=>count>0&&count<=24));
          assert.equal(trail.length,rules.length+1);
          assert.equal(trail.at(-1)===end,n===input);
        }
      }
      if(kind==='acting'){
        assert.equal(visual.poses[correct],visual.answer);
        assert.deepEqual(choices.map(word=>word.toLowerCase()),visual.poses);
      }
      if(kind==='materials'){
        if(visual.mode==='towel'){
          // The demonstration reveals why the original comparison is unfair.
          const watch=activity.steps[0].visual===visual;
          assert.deepEqual(visual.bSolution,watch?visual.bStart:visual.a);
          assert.notDeepEqual(visual.bStart,visual.a);
          assert.ok(Math.max(visual.soakA,visual.soakB)<=visual.a.water);
        }else{
          assert.ok(visual.samples[visual.solution]);
          assert.equal(new Set(visual.samples.map(sp=>sp.label)).size,3);
        }
      }
      if(kind==='belts'){
        const setup=visual.solved;
        const fan=fanOutput(setup);
        assert.equal(visual.turns,0);
        assert.equal(fan*setup.fan,setup.turns*setup.drive*({off:0,straight:1,crossed:-1})[setup.belt]);
        if(grade===4)assert.equal(Number(choices[correct]),setup.drive<setup.fan?setup.turns:fan);
      }
      if(kind==='folds'){
        if(visual.mode==='punch2'||visual.mode==='punch1'){
          const axes=visual.folds??[visual.axis];
          const holes=unfoldHoles([visual.spot],axes);
          for(const axis of axes)for(const p of holes){
            const [x,y]=reflectPt(p,axis);
            assert.ok(holes.some(([a,b])=>a===x&&b===y));
          }
          if(grade===4)assert.equal(holes.length,Number(choices[correct][0]));
        }
        if(visual.mode==='reverse'){
          const holes=unfoldHoles(visual.targetPunches,visual.targetFolds);
          assert.equal(holes.length,visual.targetFolds.length===1?2:visual.targetPunches.length+3);
        }
      }
      if(kind==='tickets'){
        const {goal:[w,b],prices:[wheel,boat],triple,wallet,exact}=visual;
        const spent=fare(visual,[w,b]);
        assert.equal(Number(choices[correct]),exact?w:wallet?wallet-spent:spent);
        for(let x=0;x<=6;x++)for(let y=0;y<=6;y++){
          const discount=triple?Math.floor(x/3)*(wheel*3-triple):0;
          assert.equal(fare(visual,[x,y]),x*wheel+y*boat-discount);
          if(exact&&x+y===w+b&&fare(visual,[x,y])===spent)assert.equal(x,w);
        }
      }
      if(kind==='posters'){
        const {top,bottom,solution}=visual;
        assert.equal(solution.join(' · '),choices[correct]);
        assert.ok(choices.every(choice=>top.some(a=>bottom.some(b=>choice===a+' · '+b))));
      }
      if(kind==='locks'){
        const {startPos,startLevel,left,right,gateA,gateB,goal,bestWater,fault}=visual;
        assert.ok(!(gateA&&gateB));
        if(gateA)assert.equal(startLevel,left);
        if(gateB)assert.equal(startLevel,right);
        const entry=startPos==='lock'?startLevel:visual[startPos];
        assert.equal(bestWater,Math.abs(startLevel-entry)+Math.abs(entry-visual[goal]));
        if(fault==='noFill')assert.ok(startLevel>=entry&&entry>=visual[goal]);
        if(fault==='noDrain')assert.ok(startLevel<=entry&&entry<=visual[goal]);
        if(grade===1||grade===3)assert.equal(Number(choices[correct]),bestWater);
      }
      if(kind==='sound'&&visual.mode==='fair'){
        assert.equal(soundDiffs(visual.compare,visual.initial).length,2);
        assert.equal(soundDiffs(visual.compare,visual.solution).length,1);
      }
      if(kind==='prints'&&visual.mode==='stencil'){
        assert.ok(visual.options.includes(visual.goal));
        assert.equal(choices[correct],STENCIL_LABELS[visual.goal]);
      }
      if(kind==='chance'){
        const pool=tokens(visual,true);
        const hits=pool.filter(s=>s===visual.target).length;
        assert.equal(pool.length,tokens(visual,false).length-Number(grade===5));
        if(grade===1)assert.equal(choices[correct],hits===0?'Never':hits===pool.length?'Always':'Maybe');
        if(grade===2)assert.equal(correct,1+Math.sign(2*hits-pool.length));
        if(grade===3)assert.equal(Number(choices[correct]),hits);
        if(grade>=4)assert.equal(choices[correct],hits+'/'+pool.length);
      }
      if(kind==='mail'){
        assert.equal(houses[visual.recipient].name,choices[correct]);
        assert.ok(visual.note.trim());
      }
      if(kind==='wind'){
        if(visual.mode==='fair')assert.equal(fairDiffs(visual.compare,visual.solution).length,1);
        if(visual.mode==='shelter')assert.equal(windReach('shelter',visual.solution),{open:2,low:1,tall:0}[visual.solution.shelter]);
      }
      if(kind==='sorter'){
        const {toys,rules,solution,buggy}=visual;
        const {binA,binB}=runSorter(toys,solution);
        assert.ok(rules.some(r=>r.id===solution.id));
        for(const rule of rules){
          const hits=toys.filter(toy=>{
            const matches=part=>Object.entries(part).every(([k,val])=>toy[k]===val);
            return !rule.b?matches(rule.a):rule.op==='and'?matches(rule.a)&&matches(rule.b):matches(rule.a)||matches(rule.b);
          });
          assert.deepEqual(runSorter(toys,rule).binA,hits);
        }
        if(/^\d+$/.test(choices[correct]))assert.equal(binA.length,Number(choices[correct]));
        assert.equal(binA.length+binB.length,toys.length);
        if(buggy)assert.notDeepEqual(runSorter(toys,buggy).binA,binA);
      }
      if(kind==='pots'){
        const {start,goal,mode}=visual;
        assert.deepEqual(Object.keys(goal).filter(k=>start[k]!==goal[k]),[mode]);
      }
      if(kind==='juice'){
        const moves=pours(visual);
        assert.equal(choices[correct],juiceAnswer(visual));
        assert.equal(moves.reduce((a,b)=>a+b,visual.start),visual.target);
        assert.ok(visual.target>=0&&visual.target<=visual.capacity);
        if(visual.mode==='mix')assert.equal(moves.length,Math.ceil(visual.target/500));
      }
      if(kind==='poems'){
        assert.equal(visual.sounds.length,choices.length);
        assert.equal(correct,visual.solution);
        assert.equal(visual.lines.join('').split('_').length,2);
        assert.ok(verseLines(visual,correct).join(' ').includes(choices[correct]));
      }
      if(kind==='states'&&visual.mode==='fair'){
        const {a,solution}=visual;
        assert.notEqual(a.place===solution.place,a.shape===solution.shape);
      }
      if(kind==='puppets'){
        assert.equal(choices[correct],PUPPET_LABELS[visual.goal]);
        assert.ok(visual.options.includes(visual.goal));
      }
      if(kind==='plots'){
        assert.equal(plotGoal(visual),Number(choices[correct]));
        assert.ok(visual.pondWidth<visual.width&&visual.pondHeight<visual.height);
      }
      if(kind==='picnic'){
        assert.equal(new Set(visual.items).size,3);
        assert.equal(new Set(visual.order).size,visual.order.length);
        assert.ok(visual.order.every(n=>visual.items.includes(n)));
        assert.ok(visual.order.includes(visual.items[correct]));
      }
      if(kind==='ramps'){
        const {solution,wall,target,maxBlocks,banned,compare}=visual;
        const {dist,crashed}=rollDistance(solution,wall);
        assert.ok(!crashed&&solution.height<=(maxBlocks??3)&&solution.surface!==banned);
        if(target)assert.ok(dist>=target[0]&&dist<=target[1]);
        if(compare)assert.equal(Object.keys(compare).filter(k=>compare[k]!==solution[k]).length,1);
      }
      if(kind==='tracks'&&visual.mode==='timeline'){
        assert.deepEqual(visual.clues.map(c=>c.order).sort(),[1,2,3]);
      }
      if(kind==='tiles'){
        if(visual.mode==='turn'){
          assert.equal((visual.startTurns+visual.goalTurns)%4,0);
          assert.equal(visual.goalTurns,Number(choices[correct]));
        }else if(visual.mode==='fill'){
          assert.equal(visual.goal,Number(choices[correct]));
        }else{
          assert.ok(visual.options.includes(visual.goal));
          assert.equal(TILE_LABELS[visual.goal],choices[correct]);
        }
      }
      if(kind==='melody'){
        assert.ok(visual.notes.every(n=>Number.isInteger(n)&&n>=1&&n<=5));
        assert.equal(choices[correct],'Row '+visual.notes[visual.gap]);
      }
      if(kind==='calendar'){
        const {start,days,weekday}=visual;
        assert.ok(Math.abs(days)<=14);
        assert.equal(choices[correct],dateLabel(dateAt(start,days),weekday));
      }
      if(kind==='float'){
        if(visual.mode==='load')assert.ok(visual.solutionLoad<=visual.maxLoad);
        if(visual.mode==='density')assert.ok(visual.cubes.every(c=>c.massGrams>0&&c.massGrams!==100));
      }
      if(kind==='endings'){
        assert.equal(new Set(visual.branches.map(b=>b.outcome)).size,3);
        assert.ok(visual.branches[visual.answer].outcome);
      }
      if(kind==='pixels'){
        const pattern=pixelGoal(visual);
        const count=grid=>grid.join('').split('1').length-1;
        assert.equal(count([pattern[visual.row]]),Number(choices[correct]));
        assert.equal(count(pattern),visual.move==='Swap filled and empty'?pattern.length**2-count(visual.source):count(visual.source));
      }
      if(kind==='weave'){
        const {initial,solution,editable,rows,cols}=visual;
        assert.notDeepEqual(initial,solution);
        for(const grid of [initial,solution]){
          assert.equal(grid.length,rows);
          for(const row of grid)assert.ok(row.length===cols && row.every(v=>v==='U'||v==='O'));
        }
        for(const [r,row] of initial.entries())for(const [c,v] of row.entries()){
          if(v!==solution[r][c])assert.ok(editable.some(([y,x])=>y===r&&x===c),visual.scene);
        }
      }
      if(kind==='balance'){
        assert.equal(visual.grade,grade);
        const tilt=beamTilt(visual.solution);
        const expected=choices[correct].split(' ')[0];
        assert.equal(Math.sign(tilt),expected==='Left'?-1:expected==='Right'?1:0);
      }
      if(kind==='hops'){
        const {labels,start,hops}=visual;
        assert.ok(labels[start] && hops && labels[start+hops]);
        assert.equal(labels[start+hops],choices[correct]);
        assert.ok(choices.every(choice=>labels.includes(choice)));
        const values=labels.map(label=>label.split('/').map(Number).reduce((a,b)=>a/b));
        const gap=values[1]-values[0];
        assert.ok(gap>0 && values.every((n,i)=>Math.abs(n-values[0]-i*gap)<1e-9));
      }
      if(kind==='comics'){
        assert.equal(visual.grade,grade);
        assert.equal(visual.answer,correct);
        assert.equal(new Set(visual.options.map(o=>o.id)).size,3);
        assert.ok(visual.options.every(o=>o.bubble && o.consequence));
      }
      if(kind==='magnets'){
        if(visual.mode==='sort')assert.equal(visual.targetIndex,correct);
        if(visual.mode==='poles')for(const pair of [visual.leftPoles,visual.startRight,visual.solutionRight])
          assert.deepEqual([...pair].sort(),['N','S']);
        if(visual.mode==='distance')assert.notEqual(visual.start,visual.result);
        if(visual.mode==='fair'){
          const changes=b=>Object.keys(visual.setupA).filter(k=>visual.setupA[k]!==b[k]);
          assert.deepEqual(changes(visual.solutionB),[visual.goal]);
          assert.ok(changes(visual.startB).length>1);
        }
      }
      if(kind==='charts'){
        const {task,counts,unit,labels,evidence}=visual;
        assert.equal(counts.length,labels.length);
        assert.ok(counts.every(n=>Number.isInteger(n)&&n>0&&n<=6));
        const [first,second]=evidence.map(row=>counts[row]);
        if(task==='least'||task==='most'){
          assert.equal(first,task==='most'?Math.max(...counts):Math.min(...counts));
          assert.equal(counts.filter(n=>n===first).length,1);
          assert.equal(choices[correct],labels[evidence[0]]);
        }else{
          const total=task==='read'?first:task==='gap'?first-second:first+second;
          assert.equal(Number(choices[correct]),total*unit);
        }
      }
      if(kind==='pipes'){
        assert.equal(simulatePipes(visual).solved,false);
        assert.equal(simulatePipes(visual,visual.solution).solved,true);
      }
      if(kind==='scenes'){
        assert.equal(visual.grade,grade);
        assert.deepEqual(visual.initial.map(e=>e.id).sort(),visual.solution.map(e=>e.id).sort());
        assert.notDeepEqual([visual.initial,visual.initialHorizon],[visual.solution,visual.solutionHorizon]);
      }
      if(kind==='maps'){
        assert.equal(visual.grade,grade);
        assert.equal(new Set(activity.steps.map(s=>s.visual.scene)).size,3);
      }
      if(kind==='word'){
        assert.equal(visual.answer,correct);
        assert.deepEqual(visual.tiles.map(([part])=>visual.left+part+visual.right),choices);
        assert.equal(new Set(choices).size,3);
        for(const [part,meaning] of visual.tiles) assert.ok(part && meaning.trim());
      }
      if(kind==='place'){
        assert.ok(visual.columns.includes(visual.focus));
        for(const state of [visual.start,visual.target]){
          for(const [column,n] of Object.entries(state)) assert.ok(visual.columns.includes(column) && Number.isInteger(n) && n>=0);
        }
      }
      if(kind==='flipbook'){
        const {initial,solution,options,editableIndex}=visual;
        assert.equal(initial.length,4);
        assert.ok(options.some(frame=>frame.id===solution[editableIndex].id));
        for(const [i,frame] of solution.entries()){
          assert.ok(frame.spoken && Number.isFinite(frame.x) && Number.isFinite(frame.y));
          if(i!==editableIndex)assert.deepEqual(initial[i],frame);
        }
      }
      if(kind==='blocks'){
        for(const grid of [visual.initial,visual.target,visual.solution]){
          assert.equal(grid.length,visual.rows);
          for(const row of grid){
            assert.equal(row.length,visual.cols);
            assert.ok(row.every(n=>Number.isInteger(n)&&n>=0&&n<=visual.maxHeight));
          }
        }
      }
      if(kind==='clues'){
        assert.equal(visual.cards.length,3);
        assert.ok(visual.evidence.length>0);
        assert.equal(new Set(visual.evidence).size,visual.evidence.length);
        for(const i of visual.evidence)assert.ok(visual.cards[i]?.[1].trim());
      }
      if(kind==='robot'){
        assert.equal(simulateRobot(visual,visual.solution).status,'solved');
        if(grade===5)assert.notEqual(simulateRobot(visual,visual.initialProgram).status,'solved');
      }
      if(kind==='rhythm'){
        assert.equal(visual.beats,visual.initial.length);
        assert.equal(visual.beats,visual.solution.length);
        for(const [i,token] of visual.solution.entries()){
          if(visual.editableSlots.includes(i))assert.ok(visual.palette.includes(token));
          else assert.equal(visual.initial[i],token);
        }
      }
      if(kind==='weather'){
        const {readings,highlight,average}=visual;
        assert.ok(highlight.length>0 && highlight.every(i=>i>=0 && i<readings.length));
        assert.equal(average,grade===5);
        if(grade>=3)assert.ok(readings.every(n=>Number.isInteger(n)&&n>=0&&n<=10));
        if(grade===2)assert.equal(choices[correct],String(highlight.length));
        if(average)assert.equal(choices[correct],readings.reduce((a,b)=>a+b,0)/readings.length+' mm');
      }
      if(kind==='invent'){
        assert.equal(activity.steps[visual.stageIndex].visual,visual);
        assert.ok(Number.isInteger(visual.result) && visual.result>=0);
      }
      if(kind==='creative'){
        assert.equal(new Set(activity.steps.map(step=>step.visual.scene)).size,3);
      }
      if(kind==='habitat'){
        assert.ok([0,1,2].includes(visual.start));
        assert.ok([0,1,2].includes(visual.result));
        assert.notEqual(visual.start,visual.result);
      }
      if(kind==='measure' && visual.mode!=='compare'){
        const length=visual.object.length;
        const expected=visual.targetUnit==='m-cm'
          ? Math.floor(length/100)+' m '+length%100+' cm'
          : length+' '+(visual.mode==='blocks' ? 'blocks' : visual.targetUnit ?? 'cm');
        assert.equal(choices[correct],expected);
        if(visual.mode==='offset')assert.ok(visual.startCm+length<=visual.rulerMax);
      }
      if(kind==='sentence'){
        const {parts,order}=visual;
        const indices=parts.map((_,i)=>i);
        assert.deepEqual([...order].sort(),indices);
        assert.notDeepEqual(order,indices);
        assert.ok(parts.every(part=>part.trim()));
        assert.equal(new Set(parts).size,parts.length);
      }
    }
    const saved=advanceProgress({},activity,0);
    assert.equal(sanitizeProgress(saved)[activity.id].next,1);
  }
  const lesson=LESSONS.find(l=>l.id==='clock-'+grade);
  assert.equal(lesson.grade,grade);
  for(const step of lesson.steps){
    const {kind,start,duration,tick}=step.visual;
    assert.equal(kind,'clock');
    assert.ok(duration>0 && tick>0 && duration%tick===0);
    const end=start+duration;
    const [h,m]=step.choices[step.correct].split(':').map(Number);
    assert.ok(h>=1 && h<=12 && m>=0 && m<60);
    assert.equal((h%12)*60+m,end%720);
  }
}
const boardKinds = new Map([
  ...[1,2,3,4,5].map(grade=>['pond-'+grade,'pond']),
  ...[1,2,3,4,5].map(grade=>['seeds-'+grade,'seeds']),
  ...[1,2,3,4,5].map(grade=>['moon-'+grade,'moon']),
  ...[1,2,3,4,5].map(grade=>['rivers-'+grade,'rivers']),
  ...[1,2,3,4,5].map(grade=>['cycles-'+grade,'cycles']),
  ...[1,2,3,4,5].map(grade=>['materials-'+grade,'materials']),
  ...[1,2,3,4,5].map(grade=>['sound-'+grade,'sound']),
  ...[1,2,3,4,5].map(grade=>['wind-'+grade,'wind']),
  ...[1,2,3,4,5].map(grade=>['states-'+grade,'states']),
  ...[1,2,3,4,5].map(grade=>['tracks-'+grade,'tracks']),
  ...[1,2,3,4,5].map(grade=>['float-'+grade,'float']),
  ...[1,2,3,4,5].map(grade=>['light-'+grade,'light']),
  ...[1,2,3,4,5].map(grade=>['magnets-'+grade,'magnets']),
  ...[1,2,3,4,5].map(grade=>['maps-'+grade,'maps']),
  ...[1,2,3,4,5].map(grade=>['weather-'+grade,'weather']),
  ...[1,2,3,4,5].map(grade=>['habitat-'+grade,'habitat']),
  ['tiny-wings','story'],['pollen-trip','story'],
  ['plant-parts','life'],['body','life'],['land-water','explore'],['machines','explore'],['shop','shop']
]);
for (const id of boardKinds.keys()) assert.ok(ids.has(id),'Missing '+id);
for(const l of LESSONS.filter(l=>l.world==='science'||l.id==='shop')){
  const progress=advanceProgress({},l,0);
  assert.deepEqual(sanitizeProgress(progress)[l.id],{version:1,next:1,complete:false});
  for(const step of l.steps) {
    const visual=step.visual;
    assert.equal(visual.kind,boardKinds.get(l.id) ?? 'science');
    if (visual.kind==='shop') {
      const change=visual.paid.reduce((n,coin)=>n+coin,0)-visual.price;
      assert.equal(step.choices[step.correct],'₹'+change);
    } else if (visual.kind==='science') {
      assert.equal(visual.experiment,l.id);
      for(const frame of [visual.start,visual.result]) {
        assert.ok(Number.isInteger(frame) && frame>=0 && frame<(l.id==='shadows'?3:4));
      }
    }
  }
}
assert.equal(LESSONS.filter(l=>l.grade===1).length,92);
for (const grade of [2,3,4]) {
  const l = LESSONS.find(l=>l.id==='sharing-'+grade);
  assert.equal(l.grade,grade);
  for (const s of l.steps) {
    const {kind,total,people,fraction} = s.visual;
    assert.equal(kind,'sharing');
    assert.equal(total%people,0);
    assert.equal(s.choices[s.correct], String(total/people)+(fraction ? '/'+total : ''));
  }
}
const saved={count:{version:1,next:1,complete:false},'sharing-2':{version:1,next:2,complete:false}};
assert.deepEqual(sanitizeProgress(saved),saved);
assert.equal(new Set(LESSONS.map(l=>l.transfer)).size,LESSONS.length);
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
