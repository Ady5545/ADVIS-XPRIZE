import {busCounts} from '../src/junior/bus.mts';
import {editLine} from '../src/junior/edits.mts';
import type {CraneVisual} from '../src/junior/cranes.mts';
import {pegCounts} from '../src/junior/pegs.mts';
import {STAGE_INFO} from '../src/junior/cycles.mts';
import {actions} from '../src/junior/acting.mts';
import {fanOutput,fmtTurns} from '../src/junior/belts.mts';
import {marbleTrail} from '../src/junior/marbles.mts';
import {unfoldHoles} from '../src/junior/folds.mts';
import {fare} from '../src/junior/tickets.mts';
import {STENCIL_LABELS} from '../src/junior/prints.mts';
import {runSorter} from '../src/junior/sorter.mts';
import {houses} from '../src/junior/mail.mts';
import {POT_LABELS} from '../src/junior/pots.mts';
import {type LiftVisual} from '../src/junior/lifts.mts';
import {PUPPET_LABELS} from '../src/junior/puppets.mts';
import {pours} from '../src/junior/juice.mts';
import {plotGoal} from '../src/junior/plots.mts';
import {TILE_LABELS} from '../src/junior/tiles.mts';
import {rollDistance} from '../src/junior/ramps.mts';
import {expect,test,type Page} from '@playwright/test';
import {LESSONS,STORAGE_KEY} from '../src/junior/learning.mts';
import {worldTitle} from '../src/junior/worlds.mts';
import {dateAt,dateLabel} from '../src/junior/calendar.mts';

test.use({viewport:{width:320,height:800},reducedMotion:'reduce'});
const lessons=LESSONS.filter(l=>['melody','float','calendar','endings','tiles','ramps','tracks','plots','picnic','juice','poems','lifts','states','puppets','chance','mail','wind','sorter','pots','tickets','posters','sound','locks','prints','marbles','acting','materials','belts','folds','pegs','dictionary','cycles','signals','framing','bus','edits','rivers','cranes','dance','cookies','kitten','moon','mazes','bouquets','dials','spelling','seeds','bridges','kites','pyramids','meaning','pond','wheels','glass'].includes(l.steps[0].visual.kind));
for(const lesson of lessons){
  test(lesson.title+' allows experiments before answering',async({page})=>{
    await page.goto('/?junior=1');
    const button=(name:string|RegExp)=>page.getByRole('button',{name,exact:true});
    await button(worldTitle(lesson.world)).click();
    await button('Class '+lesson.grade).click();
    await page.locator('.jr-lesson').filter({has:page.getByText(lesson.title,{exact:true})}).click();
    for(const [i,step] of lesson.steps.entries()){
      const v=step.visual;
      const board=page.locator('.jr-'+v.kind);
      const act=(name:string)=>board.getByRole('button',{name,exact:true});
      await expect(act('Reset')).toBeVisible();
      expect(await board.locator('button').evaluateAll(list=>list.every(el=>el.offsetHeight>=48&&el.offsetWidth>=48))).toBe(true);
      const picture=v.kind==='picnic'?board.getByRole('list'):board.getByRole('img');
      // React may restore SVG attributes in a different order after Reset.
      const initial=await picture.evaluateHandle(el=>el.cloneNode(true));
      const restored=()=>picture.evaluate((el,snapshot)=>el.isEqualNode(snapshot),initial);
      if(v.kind==='pyramids'){
        await expect(picture).toHaveAccessibleName(/blank/);
        for(const n of v.tiles){
          await act(String(n)).press('Enter');
          await expect(board.locator('output')).toHaveText('Brick in place: '+n);
          await expect(picture).not.toHaveAccessibleName(/blank/);
        }
      }else if(v.kind==='dials'){
        const digits=[...v.digits];
        if(v.task==='next')await act('+1').press('Enter');
        else for(const [pos,digit] of [...v.answer].entries()){
          for(let j=digits.indexOf(digit);j>pos;j--){
            await act('Swap '+j+' ↔ '+(j+1)).press('Enter');
            [digits[j],digits[j-1]]=[digits[j-1],digits[j]];
          }
        }
        expect(await picture.getAttribute('aria-label')).toContain('Code '+v.answer);
      }else if(v.kind==='spelling'||v.kind==='meaning'){
        for(const tile of v.tiles){
          await act(tile).press('Enter');
          await expect(picture).toHaveAccessibleName(v.pattern.replace('_',tile));
        }
      }else if(v.kind==='bridges'){
        const actions:Record<string,string>={up:'Lift +',down:'Lower −',boat:v.boat?.dir==='right'?'Sail →':'Sail ←',car:'Drive →',shut:'Shut road',open:'Open road'};
        const route=[
          ['up boat','down down','up boat down'],
          ['up up boat','up boat','up boat'],
          ['boat down car','car up boat down','up boat down down car'],
          ['shut up boat','down down open car','shut up boat down open car'],
          ['up boat down down open car','car shut up up boat','boat down open car'],
        ][lesson.grade-1][i].split(' ');
        if(v.gateControl)await expect(act(v.startRoadShut?'Open road':'Lift +')).toBeDisabled();
        for(const move of route){
          await expect(act(actions[move])).toBeEnabled();
          await act(actions[move]).press('Enter');
        }
        await expect(board.locator('output')).toHaveText('Crossed in '+v.bestMoves+' moves!');
      }else if(['seeds','kites','pond','wheels','glass'].includes(v.kind)){
        const first=board.locator('button:enabled:not([aria-pressed=true])').first();
        await first.press('Enter');
        expect(await restored()).toBe(false);
        await expect(board.locator('output')).not.toBeEmpty();
      }else if(v.kind==='cookies'){
        const single=v.task==='count';
        const pack=act(single?'Move one':'Pack '+v.width);
        await pack.press('Enter');
        await act('Undo').click();
        expect(await restored()).toBe(true);
        const rows=Math.floor(v.total/v.width);
        for(let j=0;j<(single?v.total:rows);j++)await pack.press('Enter');
        await expect(pack).toBeDisabled();
        await expect(board.locator('output')).toHaveText(single?v.total+' counted':rows+' full rows · '+(v.total%v.width)+' loose');
      }else if(v.kind==='kitten'){
        await picture.locator(':scope > g').first().click();
        await expect(act('Picture 1')).toHaveAttribute('aria-pressed','true');
        for(const j of [1,2]){
          await act('Picture '+(j+1)).press('Enter');
          await expect(board.locator('output')).toContainText(step.choices[j]);
        }
      }else if(v.kind==='moon'){
        if(v.mode==='sky')await act({dawn:'Dawn',sunset:'Sunset',midnight:'Midnight'}[v.solveTime]).click();
        const forward=(v.solve-v.start+8)%8;
        const dir=v.mode==='orbit'?(forward<=4?'Move ahead':'Move back'):(forward<=4?'Next phase':'Prev phase');
        for(let j=0;j<Math.min(forward,8-forward);j++)await act(dir).press('Enter');
        expect(await restored()).toBe(false);
        await expect(board.locator('output')).not.toBeEmpty();
      }else if(v.kind==='mazes'){
        const tilt=(dir:string)=>act(dir[0].toUpperCase()+dir.slice(1));
        await tilt(v.bestPath[0]).press('Enter');
        await act('Undo').click();
        expect(await restored()).toBe(true);
        for(const dir of v.bestPath)await tilt(dir).press('Enter');
        await expect(board.locator('output')).toContainText('Goal reached in '+v.bestPath.length+' tilts');
      }else if(v.kind==='bouquets'){
        for(const option of await board.locator('button[aria-pressed]').all()){
          await option.press('Enter');
          if((await board.locator('output').innerText()).includes('✓'))break;
        }
        await expect(board.locator('output')).toContainText('✓');
        expect(await restored()).toBe(false);
      }else if(v.kind==='bus'){
        if(v.task==='missing'){
          await expect(act('Next stop')).toBeDisabled();
          await act('+'+v.changes[0]).press('Enter');
        }
        for(const _ of v.changes)await act('Next stop').press('Enter');
        await expect(board.locator('output')).toHaveText('End of route');
        expect(await picture.getAttribute('aria-label')).toContain(busCounts(v).join(' → '));
        await act('Back one').click();
        await expect(act('Next stop')).toBeEnabled();
      }else if(v.kind==='edits'){
        for(const [j,part] of v.draft.entries()){
          await act(part).press('Enter');
          await expect(picture).toHaveAccessibleName(editLine(v,j));
        }
      }else if(v.kind==='rivers'){
        if(v.mode==='slope'){
          await act('Pour rain').press('Enter');
          await act('Float leaf').click();
        }else if(v.mode==='watershed'){
          for(const zone of v.revealRain)await act({L:'Rain West',M:'Rain Mid',R:'Rain East'}[zone]).press('Enter');
        }else if(v.mode==='erosion'){
          await act('Slow flow').press('Enter');
          await act('Fast flow').click();
        }else if(v.mode==='cover'){
          await act(v.revealCover==='bare'?'Bare soil':'Planted').press('Enter');
          await act('Pour rain').click();
        }else{
          await act('Test both').press('Enter');
          await expect(board.locator('output')).toContainText('Unfair');
          await act(v.a.slope==='gentle'?'B: Gentle':'B: Steep').click();
          await act(v.a.rain==='light'?'B: Light':'B: Heavy').click();
          await act('Test both').click();
          await expect(board.locator('output')).toContainText('Fair test');
        }
        expect(await restored()).toBe(false);
      }else if(v.kind==='dance'){
        if(v.mode==='canon'){
          for(let beat=v.start.beat;beat<v.solved.beat;beat++)await act('Next beat').press('Enter');
        }
        for(const option of await board.locator('button[aria-pressed]').all()){
          await option.press('Enter');
          if((await board.locator('output').innerText()).includes('✓'))break;
        }
        await expect(board.locator('output')).toContainText('✓');
        expect(await restored()).toBe(false);
      }else if(v.kind==='cranes'){
        const plan=cranePlan(v)!;
        expect(plan.cost).toEqual(v.bestMoves);
        let x=v.startX,h:number=v.startH;
        const travel=async(to:number)=>{
          if(x!==to){
            const required=Math.max(1,...v.obs.slice(Math.min(x,to)-1,Math.max(x,to)));
            while(h<required){await act('Up').press('Enter');h++}
            while(x!==to){await act(x<to?'Right':'Left').press('Enter');x+=x<to?1:-1}
          }
          while(h>0){await act('Down').press('Enter');h--}
        };
        for(const [j,[from,to]] of plan.actions.entries()){
          if(j||!v.crates.some(c=>c.held)){
            await travel(from);
            await act('Grab').click();
          }
          await travel(to);
          await act('Drop').click();
        }
        await expect(board.locator('output')).toContainText('All delivered in '+plan.cost+' move');
      }else if(v.kind==='pegs'){
        const button=board.getByRole('button',{name:/^(Trace side|Mark gap|Check corner|Measure side|Fill row)$/});
        await button.press('Enter');
        await act('Undo').click();
        expect(await restored()).toBe(true);
        for(const count of pegCounts(v))await button.press('Enter');
        await expect(button).toBeDisabled();
        await expect(board.locator('output')).toHaveText('Count so far · '+step.choices[step.correct]);
      }else if(v.kind==='dictionary'){
        if(v.mode==='sort'){
          const order=[...v.words];
          for(const [idx,word] of [...v.words].sort().entries()){
            const from=order.indexOf(word);
            if(idx===from)continue;
            await act(order[idx]).press('Enter');
            await act(word).click();
            [order[from],order[idx]]=[order[idx],order[from]];
          }
          await expect(board.locator('output')).toContainText(order.join(', '));
          await expect(picture).toHaveAccessibleName(/Sorted A to Z/);
        }else{
          for(const word of v.options)await act(word).press('Enter');
          await act(v.answer).click();
          await expect(board.locator('output')).toContainText('fits between');
        }
      }else if(v.kind==='cycles'){
        if(v.compare){
          const advance=act('Next stage');
          await advance.press('Enter');
          await expect(picture).toHaveAccessibleName(/Comparing stage/);
          for(let j=0;j<3&&await advance.isEnabled();j++)await advance.click();
          await expect(picture).toHaveAccessibleName(/Comparing stage 4/);
        }else{
          const id=v.stages[v.missing??v.answer??0];
          await act(STAGE_INFO[id][0]).press('Enter');
          await expect(picture).toHaveAccessibleName(/Inspecting|testing/);
        }
        expect(await restored()).toBe(false);
      }else if(v.kind==='signals'){
        const lamps=board.locator('button[aria-pressed]');
        await lamps.first().press('Enter');
        expect(await restored()).toBe(false);
        for(const [j,bit] of v.solved.entries()){
          const button=lamps.nth(j);
          if(await button.getAttribute('aria-pressed')!==String(Boolean(bit)))await button.click();
          await expect(button).toHaveAttribute('aria-pressed',String(Boolean(bit)));
        }
        if(v.mode==='binary')await expect(board.locator('output')).toContainText('Target!');
        if(v.mode==='pattern')await expect(board.locator('output')).toContainText('Matches target!');
        if(v.mode==='parity')await expect(board.locator('output')).toContainText(i===2?'Odd error':'Even OK');
      }else if(v.kind==='framing'){
        if(v.mode==='thirds')await act('Grid').click();
        const name=v.mode==='zoom'?{W:'Wide',M:'Medium',C:'Close'}[v.solved.zoom]:
          v.mode==='orient'?(v.solved.orient==='land'?'Landscape':'Portrait'):{L:'Left',C:'Centre',R:'Right'}[v.solved.pos];
        await act(name).press('Enter');
        await expect(act(name)).toHaveAttribute('aria-pressed','true');
        await expect(board.locator('output')).toContainText('✓');
        expect(await restored()).toBe(false);
      }else if(v.kind==='marbles'){
        const turn=act('Turn wheel');
        if(v.missing){
          await expect(turn).toBeDisabled();
          await act(step.choices[(step.correct+1)%3]).click();
          for(const rule of v.rules)await turn.press('Enter');
          await expect(board.locator('output')).toHaveText('Try another start');
          await act(String(v.input)).click();
        }
        const trail=marbleTrail(v,v.input);
        for(let n=1;n<trail.length;n++){
          await turn.press('Enter');
          await expect(picture).toHaveAccessibleName(new RegExp('Counts '+trail.slice(0,n+1).join(', ')));
        }
        await expect(turn).toBeDisabled();
        await expect(board.locator('output')).toContainText('Out come '+trail.at(-1));
      }else if(v.kind==='acting'){
        for(const pose of v.poses){
          await act('Try '+pose).press('Enter');
          await expect(picture).toHaveAccessibleName(actions[pose]);
          await expect(board.locator('output')).toHaveText(actions[pose]);
        }
      }else if(v.kind==='materials'){
        const out=board.locator('output');
        if(v.mode==='towel'){
          await act('Test both').press('Enter');
          await expect(out).toContainText('Unfair');
          await act('1 sheet').click();
          await act(v.a.water+' mL').click();
          await act('Test both').click();
          await expect(out).toContainText('Fair test');
        }else if(v.mode==='surface'){
          for(const sp of v.samples){
            await act(sp.label).press('Enter');
            await expect(out).toContainText(sp.label+' '+sp.marks);
          }
        }else{
          await act(v.samples[v.solution].label).press('Enter');
          if(v.mode==='stretch'){
            const sp=v.samples[v.solution];
            await act('Pull').click();
            await expect(out).toContainText('pulled to '+sp.pullCm);
            await act('Release').click();
            await expect(out).toContainText('released: '+sp.releaseCm);
          }else{
            await act(v.mode==='bend'?'Press tip':'Drop water').click();
            if(v.mode==='soak')await expect(out).toContainText(v.samples[v.solution].soaked+'/4');
          }
        }
        expect(await restored()).toBe(false);
      }else if(v.kind==='belts'){
        await act({off:'No belt',straight:'Straight',crossed:'Crossed'}[v.solved.belt]).click();
        for(const key of ['drive','fan'] as const){
          for(let n=0;n<(v.solved[key]-v[key]+3)%3;n++){
            await board.getByRole('button',{name:key==='drive'?/^Driver /:/^Fan /}).click();
          }
        }
        for(let n=0;n<Math.abs(v.solved.turns);n++)await act(v.solved.turns>0?'Turn ↻':'Turn ↺').press('Enter');
        const turns=fanOutput(v.solved);
        await expect(board.locator('output')).toContainText('Fan '+(turns?fmtTurns(turns)+(turns>0?' ↻':' ↺'):'0 · Still'));
      }else if(v.kind==='folds'){
        const out=board.locator('output');
        if(v.mode==='fold'){
          await act('Fold').press('Enter');
          await expect(out).toContainText(v.axis==='D'?'triangle':'rectangle');
        }else if(v.mode==='mirror'){
          await act('Fold & press').press('Enter');
          await act('Open card').click();
          await expect(out).toContainText('Mirror print revealed');
        }else if(v.mode==='reverse'){
          await act(v.targetFolds.length===2?'2 folds':'1 fold D').click();
          await act('Open middle').click();
          if(v.targetPunches.length===2)await act('Centre tip').click();
          await act('Unfold').press('Enter');
          await expect(out).toContainText('Matches target!');
        }else{
          const axes=v.mode==='punch1'?[v.axis]:v.folds;
          for(const axis of axes)await act('Unfold').press('Enter');
          await expect(out).toContainText(unfoldHoles([v.spot],axes).length+' hole');
        }
        expect(await restored()).toBe(false);
      }else if(v.kind==='tickets'){
        await expect(act('Remove Wheel')).toBeDisabled();
        await act('Add Wheel').press('Enter');
        await act('Remove Wheel').click();
        for(const [j,name] of ['Wheel','Boat'].entries()){
          for(let n=0;n<v.goal[j];n++)await act('Add '+name).press('Enter');
        }
        await expect(board.locator('output')).toContainText('· '+fare(v,v.goal)+' stars');
      }else if(v.kind==='posters'){
        for(const word of [...v.top,...v.bottom])await act(word).press('Enter');
        for(const word of v.solution)await act(word).click();
        await expect(board.locator('output')).toHaveText(step.choices[step.correct]);
        await expect(picture).toHaveAccessibleName(v.art+' poster. '+v.solution.join(' · '));
      }else if(v.kind==='sound'){
        const initialLabel=await picture.getAttribute('aria-label');
        const buttons=board.locator('button[aria-pressed]');
        for(const button of await buttons.all()){
          await button.press('Enter');
          await expect(button).toHaveAttribute('aria-pressed','true');
        }
        if(await picture.getAttribute('aria-label')===initialLabel)await buttons.first().click();
        await expect(picture).not.toHaveAccessibleName(initialLabel!);
        if(v.mode==='fair'){
          await act(v.solution.len==='long'?'Long':'Short').click();
          await act(v.solution.pluck==='hard'?'Hard':'Soft').click();
          await expect(board.locator('output')).toContainText('Fair test');
        }
      }else if(v.kind==='locks'){
        let level=v.startLevel;
        const adjust=async(target:number)=>{
          while(level!==target){
            await act(level<target?'Fill +':'Drain −').press('Enter');
            level+=level<target?1:-1;
          }
        };
        if(v.gateA||v.gateB)await act(v.gateA?'Shut A':'Shut B').click();
        const sail=board.getByRole('button',{name:/^Sail/});
        if(v.startPos!=='lock'){
          const gate=v.startPos==='left'?'A':'B';
          if(level!==v[v.startPos])await expect(act('Open '+gate)).toBeDisabled();
          await adjust(v[v.startPos]);
          await act('Open '+gate).click();
          await sail.click();
          await expect(board.getByRole('button',{name:/^Fill/})).toBeDisabled();
          await expect(board.getByRole('button',{name:/^Drain/})).toBeDisabled();
          await act('Shut '+gate).click();
        }
        await adjust(v[v.goal]);
        await act(v.goal==='left'?'Open A':'Open B').press('Enter');
        await sail.click();
        await expect(board.locator('output')).toContainText('! '+v.bestWater+' water');
        if(lesson.grade===2&&i===2)await expect(board.locator('output')).toContainText(step.choices[step.correct]+' moves');
      }else if(v.kind==='prints'){
        if(v.mode==='relief'){
          await expect(act('Press print')).toBeDisabled();
          await act('Roll ink').press('Enter');
        }
        if(v.mode==='stencil')await act(STENCIL_LABELS[v.goal]).press('Enter');
        if(v.mode==='mirror'&&v.startMirror!==v.goalMirror)await act('Flip block').click();
        if(v.mode==='layers'&&v.startOrder==='detail')await act('Swap order').click();
        if(v.mode==='layers'||v.mode==='align'){
          if(v.dx)await act(v.dx>0?'Left':'Right').click();
          if(v.mode==='align'&&v.dy)await act(v.dy>0?'Up':'Down').click();
        }
        await act({relief:'Press print',stencil:'Dab ink',mirror:'Press print',align:'Press layer',layers:'Press both'}[v.mode]).press('Enter');
        await expect(board.locator('output')).toHaveText(/Printed|Dabbed|Aligned!|Sharp centred/);
        expect(await restored()).toBe(false);
      }else if(v.kind==='chance'){
        if(v.remove){
          await expect(act('Pick one')).toBeDisabled();
          await act('Take out '+v.remove).press('Enter');
          await expect(picture).toHaveAccessibleName(/Set aside/);
        }
        await act('Sort').press('Enter');
        await expect(act('Sort')).toHaveAttribute('aria-pressed','true');
        const contents=await picture.getAttribute('aria-label');
        await act('Pick one').click();
        await act('Pick one').click();
        await expect(board.locator('output')).toContainText('Pick 2');
        expect((await picture.getAttribute('aria-label'))?.split('. Last pick')[0]).toBe(contents);
      }else if(v.kind==='mail'){
        for(const {name} of houses){
          await act('Try '+name).press('Enter');
          await expect(board.locator('output')).toContainText(name);
          await expect(picture).toHaveAccessibleName(new RegExp('Letter at '+name));
        }
      }else if(v.kind==='sorter'){
        for(const rule of v.rules){
          await act(rule.label).press('Enter');
          await act('Test').click();
          const {binA,binB}=runSorter(v.toys,rule);
          await expect(board.locator('output')).toContainText('Bin A: '+binA.length);
          await expect(board.locator('output')).toContainText('Bin B: '+binB.length);
        }
      }else if(v.kind==='wind'){
        const out=board.locator('output');
        const start=await out.innerText();
        if(v.mode==='fair'){
          await act(v.solution.sail==='wide'?'Wide sail':'Small sail').click();
          await act(v.solution.power==='strong'?'Strong':'Gentle').click();
          await act(v.solution.shelter==='tall'?'Wall':'Open').press('Enter');
          await expect(out).toContainText('Fair test');
        }else{
          const buttons=board.locator('button[aria-pressed]');
          await expect(buttons).toHaveCount(3);
          for(const control of await buttons.all()){
            await control.press('Enter');
            await expect(control).toHaveAttribute('aria-pressed','true');
          }
          await buttons.first().click();
          if(await out.innerText()===start)await buttons.last().click();
        }
        await expect(out).not.toHaveText(start);
        expect(await restored()).toBe(false);
      }else if(v.kind==='pots'){
        const mode=v.mode;
        if(mode==='neck'||mode==='base'){
          const diff=v.goal[mode]-v.start[mode];
          const action=mode==='neck'?(diff>0?'Widen neck':'Pinch neck'):(diff>0?'Wider base':'Slimmer base');
          for(let j=0;j<Math.abs(diff);j++)await act(action).press('Enter');
        }else await act(POT_LABELS[v.goal[mode]]).press('Enter');
        await expect(board.locator('output')).toContainText('Matches target!');
        expect(await restored()).toBe(false);
      }else if(v.kind==='juice'){
        for(const n of pours(v)){
          const size=Math.abs(n);
          const unit=v.mode==='level'||v.mode==='count'?' cup':' mL';
          await act((n>0?'+ ':'− ')+size+unit).press('Enter');
        }
        await expect(board.locator('output')).toContainText(String(v.target));
        await act('Undo').click();
      }else if(v.kind==='poems'){
        for(const word of v.options){
          await act('Try '+word).press('Enter');
          await expect(board.locator('mark')).toHaveText(word);
          await expect(board.locator('output')).toContainText(word);
        }
      }else if(v.kind==='puppets'){
        for(const opt of v.options){
          await act(PUPPET_LABELS[opt]).press('Enter');
          await expect(board.locator('output')).toContainText(PUPPET_LABELS[opt]);
        }
        await act(PUPPET_LABELS[v.goal]).click();
        expect(await restored()).toBe(false);
      }else if(v.kind==='states'){
        const before=await board.locator('output').innerText();
        if(v.mode==='ice')await act(v.solution.matter==='ice'?'Solid ice':'Liquid water').press('Enter');
        if(v.mode==='shape')await act(v.solution.vessel==='bowl'?'Wide bowl':'Tall jar').click();
        if(v.mode==='cycle')await act(v.solution==='warm'?'Warm (room)':'Cool (freezer)').click();
        if(v.mode==='air')await act(v.scene==='puddle'?'Wait in sun':v.scene==='bottle'?'Chilled':'Chilled jar').click();
        if(v.mode==='fair'){
          await act(v.solution.shape==='wide'?'Wide plate':'Narrow cup').click();
          await act(v.solution.place==='sun'?'Sunny':'Shade').click();
          await act('Wait & compare').press('Enter');
        }
        await expect(board.locator('output')).not.toHaveText(before);
        expect(await restored()).toBe(false);
      }else if(v.kind==='lifts'){
        const routes=liftRoutes(v);
        const shortest=Math.min(...routes.map(r=>r.moves));
        expect(shortest).toBe(v.bestMoves);
        const best=routes.filter(r=>r.moves===shortest);
        const route=best.find(r=>r.end===v.endFloor)!;
        expect(route).toBeDefined();
        if(lesson.grade===3&&i===2){
          expect(routes.map(r=>[r.buttons[0],r.moves]).sort()).toEqual([['Down',4],['Up',5]]);
          expect(step.choices[step.correct]).toBe('Floor 1 crate');
        }
        for(const label of route.buttons)await act(label).press('Enter');
        await expect(board.locator('output')).toHaveText('All delivered in '+shortest+' moves!');
      }else if(v.kind==='plots'){
        const single=act(v.task==='fence'?'Add edge':'Plant one');
        const group=act(v.task==='fill'?'Plant one':v.task==='fence'?'Add side':'Plant row');
        await single.press('Enter');
        await act('Undo').click();
        await expect(single).toBeEnabled();
        await single.click();
        await group.click();
        if(v.task!=='fill')await expect(board.locator('output')).toHaveText(new RegExp('^'+(v.width-v.pondWidth)+' '));
        for(let j=0;j<8&&await group.isEnabled();j++)await group.click();
        await expect(single).toBeDisabled();
        await expect(board.locator('output')).toHaveText(new RegExp('^'+plotGoal(v)+' '));
      }else if(v.kind==='picnic'){
        await act('Pack '+v.items.find(item=>item!==v.order[0])).press('Enter');
        await act('Undo').click();
        for(const item of v.order)await act('Pack '+item).click();
        await expect(board.locator('output')).toHaveText('Your basket fits the note!');
        await expect(picture.getByRole('img')).toHaveCount(v.order.length);
      }else if(v.kind==='ramps'){
        if(v.maxBlocks===v.initial.height)await expect(act('+ Block')).toBeDisabled();
        if(v.banned)await expect(act('Tile')).toBeDisabled();
        const delta=v.solution.height-v.initial.height;
        for(let j=0;j<Math.abs(delta);j++)await act(delta>0?'+ Block':'− Block').press('Enter');
        if(v.controls.includes('surface'))await act(({tile:'Tile',wood:'Wood',rug:'Rug'})[v.solution.surface]).click();
        if(v.controls.includes('start'))await act(v.solution.start==='top'?'Top start':'Mid start').click();
        await act(v.compare?'Roll cars':'Roll car').press('Enter');
        const {dist}=rollDistance(v.solution,v.wall);
        await expect(board.locator('output')).toContainText((v.compare?'Lane B rolled ':'')+dist+' m');
      }else if(v.kind==='tiles'){
        if(v.mode==='turn'){
          for(let j=0;j<v.goalTurns;j++)await act('Turn 90°').press('Enter');
          await expect(board.locator('output')).toContainText('Edges match');
        }else if(v.mode==='fill'){
          for(let j=0;j<v.goal;j++)await act('+ Add tile').click();
          await expect(board.locator('output')).toContainText('Hexagon full');
        }else{
          for(const tile of v.options)await act(TILE_LABELS[tile]).press('Enter');
          await act(TILE_LABELS[v.goal]).click();
          await expect(board.locator('output')).toContainText(TILE_LABELS[v.goal]);
        }
      }else if(v.kind==='tracks'){
        const controls=board.locator('button[aria-pressed]');
        expect(await controls.count()).toBeGreaterThan(1);
        for(const control of await controls.all()){
          await control.press('Enter');
          await expect(control).toHaveAttribute('aria-pressed','true');
          expect(await restored()).toBe(false);
        }
      }else if(v.kind==='melody'){
        await expect(board.getByRole('img')).toHaveAccessibleName(/missing note/);
        await act('Try row '+v.notes[v.gap]).press('Enter');
        await act('Step').click();
        await expect(board.locator('output')).toContainText('Note 1 of');
      }else if(v.kind==='calendar'){
        const jump=Math.abs(v.days)>=7?7:1;
        const direction=Math.sign(v.days);
        for(let n=Math.abs(v.days);n>0;){
          const size=n>=jump?jump:1;
          await act((direction<0?'−':'+')+size+(size===1?' day':' days')).press('Enter');
          n-=size;
        }
        const date=dateAt(v.start,v.days);
        await expect(board.locator('strong')).toHaveText(dateLabel(date,true)+' '+dateLabel(date)+' '+date.getUTCFullYear());
      }else if(v.kind==='float'){
        if(v.mode==='shape'){
          for(const [name,where] of [['Solid ball','bottom'],['Hollow boat','floating']]){
            await act(name).press('Enter');
            await expect(board.locator('output')).toContainText(where);
          }
        }else if(v.mode==='load'){
          for(let count=v.startLoad;count<v.maxLoad;count++)await act('Add block').press('Enter');
          await expect(board.locator('output')).toContainText('flooded');
          await act('Remove block').click();
          await expect(board.locator('output')).toContainText('3 marks');
        }else{
          for(const item of v.mode==='test'?v.items:v.cubes){
            await act(item.label).press('Enter');
            const sinks='massGrams' in item?item.massGrams>100:item.outcome==='sink';
            await expect(board.locator('output')).toContainText(item.label+(sinks?' sank':' floats'));
          }
        }
      }else if(v.kind==='endings'){
        for(const [j,b] of v.branches.entries()){
          await act((j+1)+'. '+b.label).press('Enter');
          await expect(board.locator('output')).toHaveText(b.outcome);
        }
      }
      expect(await page.getByTestId('junior-root').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
      await act('Reset').click();
      await expect.poll(restored).toBe(true);
      await initial.dispose();
      if(!i)expect(await page.evaluate(key=>localStorage.getItem(key),STORAGE_KEY)).toBeNull();
      await page.getByRole('group',{name:'Answer choices'}).getByRole('button',{name:step.choices[step.correct],exact:true}).click();
      await expect(board.locator('button')).toHaveCount(0);
      await button(i===2?'Finish activity':/Next step/).click();
    }
    await expect(page.getByRole('heading',{name:'Look what you learned!'})).toBeVisible();
    expect(await page.evaluate(([key,id])=>JSON.parse(localStorage.getItem(key)!)[id].complete,[STORAGE_KEY,lesson.id])).toBe(true);
  });
}

async function startSong(page:Page){
  await page.goto('/?junior=1');
  for(const name of [/^Creative World$/,/High and low birds/,/Try row 5/,/Hear tune/])await page.getByRole('button',{name}).click();
}
test('a tune can stop early or finish on its own',async({page})=>{
  await startSong(page);
  await page.getByRole('button',{name:'Stop',exact:true}).click();
  const play=page.getByRole('button',{name:'Hear tune'});
  await play.click();
  await expect(page.getByRole('button',{name:'Stop',exact:true})).toBeVisible();
  await expect(play).toBeEnabled();
});
test('no audio device still permits stepping through a tune',async({page})=>{
  await page.addInitScript(()=>Object.defineProperty(window,'AudioContext',{value:undefined}));
  await startSong(page);
  await expect(page.getByText(/Sound unavailable/)).toBeVisible();
  await page.locator('.jr-melody').getByRole('button',{name:'Step'}).click();
  await expect(page.locator('.jr-melody output')).toContainText('Note 1');
});
test('calendar counts February across leap and common years',()=>{
  expect(dateLabel(dateAt('2027-02-28',1))).toBe('1 Mar');
  expect(dateLabel(dateAt('2028-02-28',1))).toBe('29 Feb');
  expect(dateLabel(dateAt('2028-02-28',7))).toBe('6 Mar');
});

async function useLocalVoice(page:Page){
  await page.addInitScript(()=>{
    Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class {
      text:string;
      constructor(text:string){this.text=text;}
    }});
    Object.defineProperty(window,'speechSynthesis',{value:Object.assign(new EventTarget(),{
      getVoices:()=>[{name:'Local',lang:'en-IN',localService:true}],cancel:()=>{},
      speak:({text}:SpeechSynthesisUtterance)=>{document.body.dataset.spoken=text;},
    })});
  });
}

test('poem narration leaves a gap until a word is tried or revealed',async({page})=>{
  await useLocalVoice(page);
  for(const classroom of [false,true]){
    await page.goto('/?junior=1');
    const click=(name:string|RegExp)=>page.getByRole('button',{name,exact:true}).click();
    if(classroom)await click('Classroom');
    await click('Story World');
    await click(/Rhyming friends/);
    await click('Read aloud');
    await expect(page.locator('body')).toHaveAttribute('data-spoken','Which word rhymes with cat? A sleepy cat sits on a ….');
    if(classroom){
      await click('Reveal answer');
      await expect(page.locator('.jr-poems mark')).toHaveText('mat');
    }else{
      await click('Try rug');
      await click('Hear poem');
      await expect(page.locator('body')).toHaveAttribute('data-spoken','A sleepy cat sits on a rug.');
    }
  }
});

test('post office reads the clue and conceals the delivery',async({page})=>{
  await useLocalVoice(page);
  await page.goto('/?junior=1');
  for(const name of ['Classroom','Story World'])await page.getByRole('button',{name,exact:true}).click();
  await page.getByRole('button',{name:/Read the address/}).click();
  const picture=page.locator('.jr-mail svg');
  await page.getByRole('button',{name:'Read aloud'}).click();
  await expect(page.locator('body')).toHaveAttribute('data-spoken','Who gets this letter? Please deliver to 12 Hill Road.');
  await expect(picture).not.toHaveAccessibleName(/Letter at/);
  await page.getByRole('button',{name:'Reveal answer'}).click();
  await expect(picture).toHaveAccessibleName(/Letter at Tara/);
});

test('picnic narration reads the clue without the solution',async({page})=>{
  await useLocalVoice(page);
  await page.goto('/?junior=1');
  for(const name of ['Classroom','Story World'])await page.getByRole('button',{name,exact:true}).click();
  await page.getByRole('button',{name:/My picnic bag/}).click();
  await page.getByRole('button',{name:'Read aloud'}).click();
  await expect(page.locator('body')).toHaveAttribute('data-spoken','What does Mira need? I need a drink.');
  const basket=page.getByRole('list',{name:'Packing order'});
  await expect(basket.getByRole('img')).toHaveCount(0);
  await page.getByRole('button',{name:'Reveal answer'}).click();
  await expect(basket.getByRole('img',{name:'cup'})).toBeVisible();
});


// Enumerate pickup and drop orders. Between stops a straight ride is always shortest.
function liftRoutes(v:LiftVisual){
  const routes:{moves:number;end:number;buttons:string[]}[]=[];
  function visit(floor:number,state:string[],moves:number,buttons:string[]){
    if(state.every(s=>s==='done')){routes.push({moves,end:floor,buttons});return;}
    const load=v.crates.reduce((sum,c,i)=>sum+(state[i]==='cab'?c.wt??1:0),0);
    const used=new Set<string>();
    for(const [i,c] of v.crates.entries()){
      if(state[i]==='done')continue;
      const pickup=state[i]==='wait';
      if(pickup&&load+(c.wt??1)>v.cap)continue;
      const dest=pickup?c.from:c.to;
      const action=pickup?'Load':'Drop';
      // The board loads the first eligible crate at each stop.
      if(used.has(dest+action))continue;
      used.add(dest+action);
      const next=[...state];
      next[i]=pickup?'cab':'done';
      const distance=Math.abs(dest-floor);
      visit(dest,next,moves+distance,[...buttons,...Array(distance).fill(dest>floor?'Up':'Down'),action]);
    }
  }
  visit(v.start,v.crates.map(c=>c.loaded?'cab':'wait'),0,[]);
  return routes;
}

test('poster narration reads only the request before reveal',async({page})=>{
  await useLocalVoice(page);
  await page.goto('/?junior=1');
  for(const name of ['Classroom','Story World'])await page.getByRole('button',{name,exact:true}).click();
  await page.getByRole('button',{name:/Picture signs/}).click();
  await page.getByRole('button',{name:'Read aloud'}).click();
  await expect(page.locator('body')).toHaveAttribute('data-spoken','Which sign fits? Name it and give its sound.');
  await expect(page.locator('.jr-posters figure')).not.toContainText('Meow');
  await page.getByRole('button',{name:'Reveal answer'}).click();
  await expect(page.locator('.jr-posters figure')).toContainText('Meow');
});

test('Pip narration reads the line without performing it',async({page})=>{
  await useLocalVoice(page);
  await page.goto('/?junior=1');
  for(const name of ['Classroom','Story World'])await page.getByRole('button',{name,exact:true}).click();
  await page.getByRole('button',{name:/Pip takes the stage/}).click();
  await page.getByRole('button',{name:'Read aloud'}).click();
  await expect(page.locator('body')).toHaveAttribute('data-spoken','What should Pip do? Pip jumps up.');
  await expect(page.locator('.jr-acting svg')).toHaveAccessibleName('Pip is ready');
  await page.getByRole('button',{name:'Reveal answer'}).click();
  await expect(page.locator('.jr-acting svg')).toHaveAccessibleName(actions.hop);
});

// Dijkstra over crate placements. Picking up and releasing are free, arrows cost one move.
function cranePlan(v:CraneVisual){
 const travel=(x:number,y:number,h:number)=>x===y?h:Math.abs(x-y)+2*Math.max(1,h,...v.obs.slice(Math.min(x,y)-1,Math.max(x,y)))-h;
 const todo=[{x:v.startX,h:Number(v.startH),bays:v.crates.map(c=>c.from),actions:[] as [number,number][],cost:0}],seen=new Set();
 while(todo.length){
  todo.sort((a,b)=>b.cost-a.cost);
  const {x,h,bays,actions,cost}=todo.pop()!;
  const key=[x,h,...bays].join();
  if(seen.has(key))continue;
  seen.add(key);
  if(bays.every((b,i)=>b===v.crates[i].to))return {cost,actions};
  for(const [i,from] of bays.entries()){
    if(from===v.crates[i].to)continue;
    for(let to=1;to<=v.cols;to++){
      if(v.obs[to-1]||bays.includes(to))continue;
      const next=bays.slice();next[i]=to;
      const held=!actions.length&&v.crates[i].held;
      const moves=held?travel(x,to,h):travel(x,from,h)+travel(from,to,0);
      todo.push({x:to,h:0,bays:next,actions:[...actions,[from,to]],cost:cost+moves});
    }
  }
 }
}

test('editor narration reads the draft before reveal',async({page})=>{
  await useLocalVoice(page);
  await page.goto('/?junior=1');
  for(const name of ['Classroom','Story World'])await page.getByRole('button',{name,exact:true}).click();
  await page.getByRole('button',{name:/Capital letter rescue/}).click();
  await page.getByRole('button',{name:'Read aloud'}).click();
  await expect(page.locator('body')).toHaveAttribute('data-spoken','Which change fixes the line? a cat naps.');
  const line=page.locator('.jr-edits figure');
  await expect(line).toHaveAccessibleName('a cat naps.');
  await page.getByRole('button',{name:'Reveal answer'}).click();
  await expect(line).toHaveAccessibleName('A cat naps.');
});

test('kitten narration describes the strip without choosing a picture',async({page})=>{
  await useLocalVoice(page);
  await page.goto('/?junior=1');
  for(const name of ['Classroom','Story World'])await page.getByRole('button',{name,exact:true}).click();
  await page.getByRole('button',{name:/Meet Mili the kitten/}).click();
  await page.getByRole('button',{name:'Read aloud'}).click();
  await expect(page.locator('body')).toHaveAttribute('data-spoken','Where is Mili in picture 1? 1. In the basket. 2. By the tree. 3. On the bench.');
  const strip=page.locator('.jr-kitten svg');
  await expect(strip).not.toHaveAccessibleName(/Selected/);
  await page.getByRole('button',{name:'Reveal answer'}).click();
  await expect(strip).toHaveAccessibleName(/Selected 1. In the basket/);
});
