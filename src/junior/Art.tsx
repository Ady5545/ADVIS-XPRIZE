import './daytrip.css';
import { ShelfBoard } from './ShelfBoard';
import { Frog, HopBoard } from './HopBoard';
import { ChartBoard } from './ChartBoard';
import { PlaceBoard } from './PlaceBoard';
import { WordBoard } from './WordBoard';
import { BlocksBoard } from './BlocksBoard';
import { FlipbookBoard } from './FlipbookBoard';
import { ClueBoard } from './ClueBoard';
import { RobotBoard } from './RobotBoard';
import { RhythmBoard } from './RhythmBoard';
import { WeatherBoard, SkySymbol } from './WeatherBoard';
import { InventBoard } from './InventBoard';
import { CreativeBoard } from './CreativeBoard';
import { WorkshopArt } from './WorkshopArt';
import { MeasureBoard } from './MeasureBoard';
import { HabitatBoard } from './HabitatBoard';
import { SentenceBoard } from './SentenceBoard';
import { ClockBoard, Dial } from './ClockBoard';
import { Butterfly } from './Butterfly';
import { LifeBoard } from './LifeBoard';
import { ExploreBoard } from './ExploreBoard';
import { ScienceBoard } from './ScienceBoard';
import { ShopBoard } from './ShopBoard';
import { SharingBoard } from './SharingBoard';
import type { GuideMood } from '../brand/Guide';
import { YoungQuark } from './YoungQuark';
import React, { lazy, Suspense, useState } from 'react';
import type { Token, Visual } from './learning.mts';

const names: Record<Token,string> = {cookie:'biscuit',kitten:'Mili the kitten',moon:'Moon',maze:'marble maze',bouquet:'flower bouquet',bus:'school bus',eraser:'eraser',river:'river valley',crane:'toy crane',dancer:'dancer',pegboard:'pegboard',dictionary:'dictionary',chick:'chick',beacon:'lighthouse',camera:'camera',dispenser:'marble machine',clapper:'clapperboard',sponge:'sponge',pulley:'belt drive',origami:'paper bird',ticket:'ride ticket',poster:'poster',bell:'bell',lockgate:'canal lock',roller:'ink roller',pouch:'token bag',letter:'letter',windsock:'windsock',sorter:'sorting machine',vase:'clay pot',jug:'juice jug',quill:'feather pen',ice:'ice cube',lift:'cargo lift',puppet:'puppet',basket:'picnic basket',planter:'flower bed',ramp:'car ramp',paw:'paw print',mosaic:'mosaic',song:'musical notes',calendar:'calendar',boat:'sailboat',storybook:'story book',lamp:'light bulb',train:'toy train',pixels:'pixel heart',balance:'balance beam',loom:'loom',shelf:'picture shelf',frog:'frog',magnet:'magnet',bubble:'speech bubbles',chart:'garden chart',pipe:'water pipe',easel:'easel',sunflower:'yellow flower',letters:'letter tiles',abacus:'abacus',map:'map',pen:'pen',hat:'hat',cat:'cat',pan:'pan',cup:'cup',lens:'magnifying glass',film:'flipbook',cubes:'toy blocks',weather:'weather diary',robot:'robot',drum:'drum',tools:'toolbox',palette:'paint palette',ruler:'ruler',habitat:'pond',clock:'clock',flock4:'four butterflies',flock8:'eight butterflies',flock12:'twelve butterflies',butterfly:'butterfly',egg:'egg on a leaf',chrysalis:'chrysalis',caterpillar:'caterpillar',body:'human body',island:'island',lever:'lever',torch:'torch', cloud:'rain cloud', globe:'Earth', coin:'rupee coin',pizza:'pizza',mango:'mango',apple:'apple',star:'star',circle:'circle',triangle:'triangle',leaf:'leaf',seed:'seed',water:'watering can',sprout:'sprout',flower:'flower',bird:'bird',sun:'sun',book:'book'};
export function Art({token}: {token:Token}) {
  let shape: React.ReactNode;
  switch(token) {
    case 'flock4':
    case 'flock8':
    case 'flock12': {
      const rows = {flock4:1,flock8:2,flock12:3}[token];
      shape=Array.from({length:rows*4},(_,i)=>
        <g key={i} transform={`translate(${i%4*24} ${36-(rows-1)*14+Math.floor(i/4)*28}) scale(.25)`}>
          <Butterfly blue={token==='flock8'||(token==='flock12' && i>=4)}/>
        </g>);
      break;
    }
    case 'shelf':
      shape=<><rect x="9" y="9" width="78" height="78" rx="7" fill="#fff2c6" stroke="#a35432" strokeWidth="7"/>
        <path d="M10 48H86" stroke="#a35432" strokeWidth="6"/>
        <path d="M21 43V17H31V43M36 43V23H46V43" fill="#5650d4"/>
        <circle cx="65" cy="31" r="12" fill="#ff597b"/><path d="M19 77L34 54L49 77Z" fill="#238976"/>
        <rect x="54" y="56" width="21" height="21" rx="4" fill="#f4ac1a"/></>;
      break;
    case 'balance':
      shape=<g stroke="#203c6c" strokeWidth="4" strokeLinejoin="round">
        <path d="M29 82L48 45L67 82Z" fill="#f9ae22"/><path d="M6 46H90" strokeWidth="8" strokeLinecap="round"/>
        {[12,60].map(x=><rect key={x} x={x} y="17" width="24" height="24" rx="6" fill={x===12?'#ff7866':'#64e0dc'}/>)}
      </g>;break;
    case 'lamp':
      shape=<g stroke="#68453c" strokeWidth="4" strokeLinecap="round">
        <path d="M35 69Q34 61 27 53A28 28 0 1 1 69 53Q62 61 61 69Z" fill="#ffda40"/>
        <path d="M45 68L38 43L48 50L58 43L51 68M36 78H60M41 86H55M8 25L14 29M88 25L82 29" fill="none"/>
      </g>;break;
    case 'train':
      shape=<g stroke="#253b63" strokeWidth="4" strokeLinejoin="round">
        <path d="M13 68V43H47V14H82V68Z" fill="#ff7666"/><path d="M20 43V23H34V43M56 24H73V43H56Z" fill="#84e7ff"/>
        <path d="M7 65H88V74H7Z" fill="#ffc741"/>
        {[25,66].map(x=><circle key={x} cx={x} cy="76" r="11" fill="#6082cc"/>)}
      </g>;break;
    case 'cookie':
      shape=<g fill="#74382c"><circle cx="48" cy="48" r="40" fill="#ffb34c" stroke="#74382c" strokeWidth="5"/>
        <path d="M18 45Q20 20 48 17" stroke="#ffe8a0" strokeWidth="7" fill="none"/>
        {[[32,36],[58,26],[47,52],[28,63],[62,67],[70,43]].map(([x,y])=><circle key={x} cx={x} cy={y} r="6"/>)}</g>;break;
    case 'kitten':
      shape=<g stroke="#4b3058" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
        <path d="M11 46L14 10L36 25Q48 20 60 25L82 10L85 46C88 94 8 94 11 46Z" fill="#ffb14a"/>
        <path d="M35 43V49M61 43V49M44 57L48 61L52 57M5 61L25 56M91 61L71 56M48 23V31" fill="none"/></g>;break;
    case 'moon':
      shape=<g><circle cx="48" cy="48" r="44" fill="#253d79"/><path d="M54 15A34 34 0 1 0 81 60Q43 65 54 15" fill="#ffe46f"/>
        <path d="M69 20L72 30L82 33L72 36L69 46L66 36L56 33L66 30Z" fill="white"/></g>;break;
    case 'maze':
      shape=<g stroke="#352752" strokeWidth="5" strokeLinejoin="round"><rect x="8" y="8" width="80" height="80" rx="8" fill="#60e3c8"/>
        <path d="M8 37H37V60H61V88M63 8V33H88" fill="none"/><circle cx="24" cy="73" r="9" fill="#ff8769"/><path d="M22 9V23H40" fill="none"/></g>;break;
    case 'bouquet':
      shape=<g stroke="#533251" strokeWidth="4"><path d="M47 78L19 38L76 38L48 78V20" fill="#54c692"/>
        {[[23,38],[72,38],[48,22]].map(([x,y],i)=><g key={x}><circle cx={x} cy={y} r="17" fill={['#ff807d','#bf90f6','#ffce45'][i]}/><circle cx={x} cy={y} r="6" fill="#fffde8"/></g>)}
        <path d="M24 55L70 55L61 87H33Z" fill="#4ec3fb"/></g>;break;
    case 'bus':
      shape=<g stroke="#452452" strokeWidth="4"><rect x="6" y="19" width="84" height="52" rx="9" fill="#ffce51"/>
        {[15,39,63].map(x=><rect key={x} x={x} y="27" width="18" height="20" rx="4" fill="#c3f4ff"/>)}
        <path d="M9 56H88" stroke="#dc5537" strokeWidth="6"/>{[25,71].map(x=><circle key={x} cx={x} cy="71" r="10" fill="#654f92"/>)}</g>;break;
    case 'eraser':
      shape=<g stroke="#4d285b" strokeWidth="5" strokeLinejoin="round"><path d="M10 57L53 11Q59 5 66 11L85 30Q91 37 85 43L46 83H32L10 63Z" fill="#fd829b"/>
        <path d="M27 39L47 18L79 50L59 70Z" fill="#64d9da"/><path d="M42 83H90"/></g>;break;
    case 'river':
      shape=<g stroke="#313c56" strokeWidth="4" strokeLinejoin="round"><path d="M5 54L29 15L51 45L68 25L92 54V83H5Z" fill="#7ad691"/>
        <path d="M43 47Q78 55 51 63T75 84H18Q2 71 34 62T43 47" fill="#4ac8fb"/><path d="M18 33L29 15L41 32L32 30L25 36Z" fill="#fff"/></g>;break;
    case 'crane':
      shape=<g stroke="#433163" strokeWidth="4" strokeLinejoin="round"><path d="M17 84V12H31V84ZM7 19H90V32H7Z" fill="#ffc445"/>
        <path d="M67 33V54M10 85H40M18 35L31 49L18 65L31 80" fill="none"/><rect x="52" y="52" width="30" height="28" rx="3" fill="#fa805d"/><path d="M54 53L80 78M80 53L54 78"/></g>;break;
    case 'dancer':
      shape=<g stroke="#453063" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round"><path d="M45 61L33 87M51 61L76 77L81 71M45 38L19 28L11 11M51 38L75 40L86 27" fill="none"/>
        <path d="M39 33H56L57 47L72 63Q48 74 23 63L39 47Z" fill="#ef699d"/><circle cx="47" cy="19" r="13" fill="#ffbc78"/></g>;break;
    case 'pegboard':
      shape=<g stroke="#353166" strokeWidth="4"><rect x="7" y="7" width="82" height="82" rx="13" fill="#127176"/><path d="M24 72L48 24L72 72Z" stroke="#fbd358" fill="none" strokeWidth="6"/>
        {Array.from({length:9},(_,i)=><circle key={i} cx={24+i%3*24} cy={24+Math.floor(i/3)*24} r="6" strokeWidth="2" fill="#fff"/>)}</g>;break;
    case 'dictionary':
      shape=<g stroke="#443264" strokeWidth="4"><rect x="15" y="8" width="66" height="80" rx="9" fill="#ff9476"/><path d="M79 72H26Q10 80 26 87H79Z" fill="#fffad6"/>
        <path d="M29 9V70M39 56L52 25L66 56M45 44H60" fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/></g>;break;
    case 'chick':
      shape=<g stroke="#572d52" strokeWidth="4"><path d="M46 15Q32 -1 27 10L35 21" fill="#ffa432"/><circle cx="46" cy="46" r="31" fill="#ffd45e"/>
        <circle cx="54" cy="37" r="4"/><path d="M68 38L90 49L68 54Z" fill="#ff8955"/><path d="M10 54L30 66L46 52L62 66L83 54Q78 88 47 88Q17 88 10 54Z" fill="#fff5db"/></g>;break;
    case 'beacon':
      shape=<g stroke="#49335a" strokeWidth="4" strokeLinejoin="round"><path d="M35 37H61L71 85H25Z" fill="#fff8da"/><path d="M33 51H63L66 67H30Z" fill="#fb6964"/>
        <rect x="32" y="22" width="32" height="19" fill="#ffdd48"/><path d="M26 22L48 6L70 22Z" fill="#fd785c"/><path d="M7 23L24 31L7 39M89 23L72 31L89 39" fill="#ffd35d" stroke="none"/></g>;break;
    case 'camera':
      shape=<g stroke="#443263" strokeWidth="5"><path d="M28 28L35 14H61L67 28" fill="#ffba5d"/><rect x="6" y="25" width="84" height="54" rx="10" fill="#ff837d"/>
        <circle cx="48" cy="52" r="20" fill="#bcf7fc"/><circle cx="48" cy="52" r="10" fill="#388bca"/><circle cx="45" cy="48" r="4" fill="white" stroke="none"/></g>;break;
    case 'dispenser':
      shape=<g stroke="#4d305e" strokeWidth="4" strokeLinejoin="round"><path d="M25 54H71L80 86H16Z" fill="#ff7586"/><circle cx="48" cy="35" r="29" fill="#cefaff"/>
        {[[33,40],[52,46],[62,30],[41,24]].map(([x,y],i)=><circle key={x} cx={x} cy={y} r="8" fill={['#f97991','#ffcf3f','#61e1bf','#7c96ff'][i]} strokeWidth="3"/>)}
        <path d="M38 74H58" strokeWidth="8" strokeLinecap="round"/></g>;break;
    case 'clapper':
      shape=<g stroke="#3e265f" strokeWidth="4" strokeLinejoin="round"><rect x="11" y="34" width="74" height="51" fill="#6041aa" rx="6"/><path d="M10 23L81 5L85 20L14 38Z" fill="#ffcf4e"/><path d="M23 24L32 30M44 19L53 25M65 14L74 20" strokeWidth="7"/><path d="M39 46L62 59L39 74Z" fill="#fff6c2" stroke="none"/></g>;break;
    case 'sponge':
      shape=<g stroke="#713a53" strokeWidth="4"><path d="M9 37Q9 27 21 27H76Q87 27 87 38V70Q87 80 77 80H19Q9 80 9 70Z" fill="#f88837"/><rect x="9" y="17" width="78" height="49" rx="12" fill="#ffda56"/><path d="M25 33h5M48 49h4M65 30h3M24 52h1M71 49h1" stroke="#aa552a" strokeLinecap="round" strokeWidth="8"/></g>;break;
    case 'pulley':
      shape=<g stroke="#332959" strokeWidth="4"><path d="M21 33L62 13A24 24 0 0 1 81 57L40 79A25 25 0 0 1 21 33Z" fill="#9de7e7"/><circle cx="30" cy="56" r="21" fill="#ffcb44"/><circle cx="68" cy="35" r="16" fill="#f57985"/><path d="M30 56L18 46M68 35L76 27" strokeWidth="6" strokeLinecap="round"/></g>;break;
    case 'origami':
      shape=<g stroke="#3f366b" strokeWidth="4" strokeLinejoin="round"><path d="M6 47L42 56L79 17L90 34L78 31L64 68L34 78Z" fill="#ff96a2"/><path d="M34 78L22 12L65 63Z" fill="#ffcc52"/><path d="M34 78L46 50L65 63Z" fill="#fa7b56"/></g>;break;
    case 'ticket':
      shape=<g transform="rotate(-16 48 48)" stroke="#442d67" strokeWidth="4" strokeLinejoin="round"><path d="M8 19H88V37A11 11 0 0 0 88 59V77H8V59A11 11 0 0 0 8 37Z" fill="#ffcb5a"/><path d="M64 20V76" strokeDasharray="5 4"/><path d="M40 30L45 42L58 43L48 52L51 65L40 58L29 65L32 52L22 43L35 42Z" fill="#fa7085" strokeWidth="3"/></g>;break;
    case 'poster':
      shape=<g stroke="#452d70" strokeWidth="4" strokeLinecap="round"><rect x="14" y="12" width="68" height="75" rx="7" fill="#fff0ba"/><path d="M28 61H68M33 73H63" /><circle cx="48" cy="37" r="13" fill="#fe7e64"/><path d="M36 11H60" stroke="#078379" strokeWidth="11"/></g>;break;
    case 'bell':
      shape=<g stroke="#572f53" strokeWidth="4" strokeLinecap="round"><circle cx="48" cy="74" r="12" fill="#fa7869"/><circle cx="48" cy="16" r="8" fill="#ffbe3d"/><path d="M15 70Q26 60 25 43C24 9 72 9 71 43Q70 60 81 70Z" fill="#ffcb3f"/><path d="M14 31L10 42M82 31L86 42M34 47Q34 33 43 32" fill="none"/></g>;break;
    case 'lockgate':
      shape=<g stroke="#403669" strokeWidth="4" strokeLinejoin="round"><path d="M6 63H41V45H90V83H6Z" fill="#5cd6e9"/><path d="M38 22H51V83H38Z" fill="#ffd05b"/><path d="M55 32H89L83 44H62Z" fill="#f97966"/><path d="M70 31V8L87 26H70" fill="white"/><path d="M10 73H32M58 56H79M67 68H84" stroke="white"/></g>;break;
    case 'roller':
      shape=<g stroke="#392964" strokeWidth="5" strokeLinejoin="round"><path d="M70 27H87V49L45 58V71" fill="none"/><rect x="9" y="12" width="67" height="30" rx="9" fill="#f6748e"/><rect x="36" y="59" width="18" height="29" rx="6" fill="#4ed6bb"/><path d="M19 21H57" stroke="white" strokeLinecap="round"/></g>;break;
    case 'pouch':
      shape=<g stroke="#613961" strokeWidth="4" strokeLinejoin="round"><path d="M24 9Q48 19 72 9L62 29Q110 86 64 87H32Q-14 86 34 29Z" fill="#ffb451"/>
        <path d="M28 29H68" strokeWidth="7" strokeLinecap="round"/><circle cx="48" cy="60" r="21" fill="#fff2c7"/>
        <path d="M48 44L53 54L64 55L55 63L58 74L48 69L38 74L41 63L32 55L43 54Z" fill="#ff718a" strokeWidth="2"/></g>;break;
    case 'letter':
      shape=<g stroke="#443665" strokeWidth="5" strokeLinejoin="round"><rect x="6" y="20" width="84" height="58" rx="8" fill="#fff4c0"/>
        <path d="M9 26L48 55L87 26M9 72L37 47M87 72L59 47" fill="none"/><circle cx="48" cy="54" r="11" fill="#ff7587"/></g>;break;
    case 'windsock':
      shape=<g stroke="#343566" strokeWidth="4" strokeLinejoin="round"><path d="M16 88V15L38 36L16 57" fill="none"/><circle cx="16" cy="12" r="6" fill="#ffca37"/>
        <path d="M32 14L90 33V54L32 57Z" fill="#ff6868"/><path d="M48 22V54M70 28V53" stroke="white" strokeWidth="9"/></g>;break;
    case 'sorter':
      shape=<g stroke="#383167" strokeWidth="4" strokeLinejoin="round"><rect x="7" y="52" width="82" height="24" rx="12" fill="#56d2ce"/>
        {[20,48,76].map(x=><circle key={x} cx={x} cy="64" r="6" fill="white"/>)}
        <path d="M9 45L24 17L39 45Z" fill="#ffbf3b"/><rect x="51" y="19" width="26" height="26" rx="3" fill="#f97686"/></g>;break;
    case 'vase':
      shape=<g stroke="#623655" strokeWidth="4" strokeLinejoin="round"><path d="M24 12H72Q55 30 73 43Q89 62 64 86H32Q7 62 23 43Q41 30 24 12Z" fill="#f58e54"/>
        <ellipse cx="48" cy="12" rx="24" ry="6" fill="#ffc883"/><path d="M18 53H78V67H18Z" fill="#37c6cc"/><path d="M23 64L35 56L48 64L61 56L73 64" stroke="white" fill="none"/></g>;break;
    case 'jug':
      shape=<g stroke="#4c305f" strokeWidth="5" strokeLinejoin="round"><path d="M58 27H83Q98 62 58 64Z" fill="#bff5fe"/>
        <path d="M5 12H68V78Q68 86 60 86H26Q18 86 18 78V30Z" fill="#e5ffff"/>
        <path d="M21 40H65V78Q65 83 60 83H26Q21 83 21 78Z" fill="#ffac32" stroke="none"/>
        <path d="M52 28H66M52 48H66M52 68H66"/></g>;break;
    case 'quill':
      shape=<g stroke="#4d2865" strokeWidth="5" strokeLinejoin="round"><path d="M23 73Q15 10 84 8L78 36L59 43L72 47Q60 70 23 73Z" fill="#71e3ce"/>
        <path d="M68 25L10 86H66" strokeLinecap="round" fill="none"/></g>;break;
    case 'ice':
      shape=<g stroke="#25466f" strokeWidth="4" strokeLinejoin="round"><path d="M12 23L50 8L85 22L47 39Z" fill="#e4fcff"/>
        <path d="M12 23L47 39V88L12 72Z" fill="#70deef"/><path d="M47 39L85 22V71L47 88Z" fill="#4299d9"/>
        <path d="M21 44L35 59M23 58L30 66" stroke="white" strokeLinecap="round"/></g>;break;
    case 'lift':
      shape=<g stroke="#3a2659" strokeWidth="5" strokeLinejoin="round"><path d="M14 87V10H82V87M48 10V35" fill="none"/>
        <rect x="24" y="35" width="48" height="46" rx="5" fill="#ffc551"/>
        <path d="M48 67V46M36 57L48 45L60 57" fill="none"/></g>;break;
    case 'puppet':
      shape=<g stroke="#4a2653" strokeWidth="4" strokeLinejoin="round"><path d="M15 12H81M27 12L17 69M69 12L79 69" fill="none"/>
        <path d="M17 69Q48 44 79 69M29 88L38 58H58L67 88Z" fill="#f35a7e"/>
        <circle cx="48" cy="41" r="21" fill="#ffcc87"/><path d="M36 38H42M54 38H60M41 48Q48 56 55 48" fill="none"/>
        <path d="M26 31Q37 0 64 24L71 34L47 27Z" fill="#38bda2"/></g>;break;
    case 'basket':
      shape=<g stroke="#6e3c38" strokeWidth="5" strokeLinejoin="round"><path d="M21 48C21 0 75 0 75 48" fill="none"/>
        <path d="M9 39H87L77 84H19Z" fill="#ffc568"/>
        <path d="M15 54H81M17 69H79M32 45L36 82M49 45V82M67 45L63 82" stroke="#d87836" strokeWidth="4"/>
        <path d="M6 36H90V47H6Z" fill="#f76181"/></g>;break;
    case 'planter':
      shape=<g stroke="#673047" strokeWidth="3">
        {[22,48,74].map((x,i)=><g key={x} transform={'translate('+x+' '+(i===1?20:32)+')'}>
          <path d="M0 38V0M0 29Q-13 30 -14 16Q-1 14 0 29" fill="#6dcc58"/>
          {[-8,8].map(y=><ellipse key={y} cy={y} rx="11" ry="10" fill={i===1?'#ffc537':'#ff7799'}/>)}
          <circle r="7" fill="#fff3ac"/>
        </g>)}
        <path d="M9 58H87L78 87H18Z" fill="#e77b41"/><rect x="6" y="55" width="84" height="11" rx="4" fill="#ffa663"/>
      </g>;break;
    case 'ramp':
      shape=<g stroke="#35295e" strokeWidth="4" strokeLinejoin="round"><path d="M6 41L90 83H6Z" fill="#ffba4b"/>
        <g transform="translate(43 30) rotate(26)"><path d="M-29 8V-7H-19L-11 -20H9L17 -6H29V8Z" fill="#ff6376"/>
          <path d="M-12 -6L-7 -14H5L11 -6Z" fill="#d4fbff"/>
          {[-17,17].map(x=><circle key={x} cx={x} cy="9" r="8" fill="#63cdda"/>)}</g></g>;break;
    case 'paw':
      shape=<g stroke="#522559" strokeWidth="4" fill="#ff9954"><path d="M17 72C17 58 36 40 48 40S79 58 79 72Q78 91 60 84Q48 78 36 84Q17 91 17 72" />
        {[15,36,60,81].map((x,i)=><ellipse key={x} cx={x} cy={i===0||i===3?39:20} rx="10" ry="14"/>)}</g>;break;
    case 'mosaic':
      shape=<>{['#ed5784','#ffbd40','#38bda2','#6f64cc'].map((fill,i)=><path key={i} transform={'rotate('+90*i+' 48 48)'} d="M48 48L6 6H48L90 48Z" stroke="white" strokeWidth="3" fill={fill}/>)}</>;break;
    case 'song':
      shape=<g stroke="#41256c" strokeWidth="5"><path d="M32 68V23L79 11V57M32 37L79 25V11L32 23Z" fill="#fe6290"/>
        <ellipse cx="21" cy="71" rx="14" ry="11" fill="#2ad2b7"/><ellipse cx="68" cy="60" rx="14" ry="11" fill="#ffc841"/></g>;break;
    case 'calendar':
      shape=<><rect x="9" y="16" width="78" height="69" rx="12" fill="#fff5cc" stroke="#432f65" strokeWidth="5"/>
        <path d="M11 31H85" stroke="#eb587c" strokeWidth="19"/><path d="M26 9V26M70 9V26" stroke="#432f65" strokeWidth="7" strokeLinecap="round"/>
        {[24,48,72].map(x=><path key={x} d={'M'+x+' 52v22'} stroke={x===48?'#da4283':'#179290'} strokeWidth="12" strokeDasharray="8 6"/>)}</>;break;
    case 'boat':
      shape=<g stroke="#302859" strokeWidth="4" strokeLinejoin="round"><path d="M7 57H89L73 78H24Z" fill="#ff8057"/>
        <path d="M44 6V49H11Z" fill="#4ad1cf"/><path d="M53 16V49H82Z" fill="#ffcc49"/><path d="M6 83Q19 71 33 83T60 83T90 83" fill="none" stroke="#1383cd" strokeWidth="7"/></g>;break;
    case 'storybook':
      shape=<><path d="M6 24Q26 16 48 32Q70 16 90 24V79Q64 73 48 84Q32 73 6 79Z" fill="#ffebbd" stroke="#703b94" strokeWidth="6"/>
        <path d="M48 32V83" stroke="#703b94" strokeWidth="4"/><path d="M27 28L32 42L45 43L35 52L38 65L27 58L15 65L18 52L9 43L22 42Z" fill="#ff9238"/>
        <path d="M57 42H81M57 53H76M57 64H80" stroke="#207e89" strokeWidth="5"/></>;break;
    case 'pixels':
      shape=<>{['01010','11111','11111','01110','00100'].map((line,r)=>[...line].map((bit,c)=>bit==='1'&&<rect key={c} x={6+c*17} y={6+r*17} width="15" height="15" rx="3" fill={r<2?'#fc5682':'#b52679'}/>))}</>;break;
    case 'loom':
      shape=<><rect x="11" y="6" width="74" height="84" rx="8" fill="#ffeac8" stroke="#93532c" strokeWidth="6"/>
        {[20,36,52,68].map(x=><path key={x} d={'M'+x+' 9V87'} stroke="#5354ce" strokeWidth="9"/>)}
        {[21,39,57,75].map((y,i)=><path key={y} d={'M13 '+y+'H83'} stroke={i%2?'#16b79e':'#fa687c'} strokeWidth="12" strokeDasharray="22 10" strokeDashoffset={i%2?16:0}/>)}</>;break;
    case 'frog':shape=<Frog/>;break;
    case 'magnet':
      shape=<><path d="M23 10V54A25 25 0 0 0 73 54V10" fill="none" stroke="#293452" strokeWidth="26"/>
        <path d="M23 12V54A25 25 0 0 0 73 54V12" fill="none" stroke="#ff5768" strokeWidth="18"/>
        <path d="M48 79A25 25 0 0 0 73 54V12" fill="none" stroke="#3674de" strokeWidth="18"/>
        <path d="M23 12V29M73 12V29" stroke="#e2f4ff" strokeWidth="18"/>
        <path d="M49 8L38 27H48L43 44L58 21H48L54 8Z" fill="#ffbd21" stroke="#9c5516" strokeWidth="2"/></>;
      break;
    case 'bubble':
      shape=<g stroke="#462969" strokeWidth="4" strokeLinejoin="round">
        <path d="M43 36H74Q90 36 90 52V61Q90 73 79 76L84 88L63 77H43Q29 77 29 61V52Q29 36 43 36Z" fill="#ffba54"/>
        <path d="M23 9H54Q72 9 72 27V37Q72 54 54 54H33L13 67L17 53Q6 50 6 37V26Q6 9 23 9Z" fill="#93eaff"/>
        <path d="M25 32H25M39 32H39M53 32H53" strokeWidth="8" strokeLinecap="round"/>
      </g>;
      break;
    case 'chart':
      shape=<><rect x="6" y="9" width="84" height="78" rx="16" fill="#fff7d4" stroke="#43347e" strokeWidth="4"/>
        {[26,48,36].map((h,i)=><rect key={i} x={16+23*i} y={72-h} width="17" height={h} rx="5" fill={['#ff5470','#1ba797','#8956d7'][i]}/>)}
        <path d="M14 73H82" stroke="#43347e" strokeWidth="4" strokeLinecap="round"/></>;
      break;
    case 'pipe':
      shape=<><path d="M14 24H43Q68 24 68 49V57" fill="none" stroke="#243864" strokeWidth="26"/>
        <path d="M14 24H43Q68 24 68 49V57" fill="none" stroke="#37c1bd" strokeWidth="19"/>
        <path d="M21 18H43Q60 18 69 34" fill="none" stroke="#bdfbff" strokeWidth="4"/>
        <g fill="#6ee5bc" stroke="#243864" strokeWidth="3"><rect x="6" y="8" width="13" height="32" rx="4"/><rect x="51" y="48" width="34" height="12" rx="4"/></g>
        <path d="M68 66Q50 89 68 90Q86 89 68 66Z" fill="#39b9fa" stroke="#255ea6" strokeWidth="3"/></>;
      break;
    case 'easel':
      shape=<><path d="M21 89L48 7L75 89M48 58V81" fill="none" stroke="#894736" strokeWidth="8" strokeLinecap="round"/>
        <rect x="9" y="16" width="78" height="52" rx="6" fill="#bff5ff" stroke="#48316c" strokeWidth="4"/>
        <circle cx="65" cy="32" r="10" fill="#ffad1f"/>
        <path d="M11 56L33 29L60 66H11Z" fill="#8056cd"/><path d="M11 55Q27 45 50 55Q69 45 85 47V66H11Z" fill="#36ba80"/>
        <path d="M6 69H90" stroke="#b75534" strokeWidth="7" strokeLinecap="round"/></>;
      break;
    case 'letters':
      shape=<>{['A','B','C'].map((letter,i)=><g key={letter} transform={['translate(28 5)','translate(7 47)','translate(49 47)'][i]}>
        <rect width="39" height="39" rx="8" fill={['#ffbb5a','#61e6cc','#ff90c7'][i]} stroke="#38225d" strokeWidth="3"/>
        <text x="20" y="29" textAnchor="middle" fontSize="26" fontWeight="900" fill="#38225d">{letter}</text>
      </g>)}</>;
      break;
    case 'pen':
      shape=<g transform="rotate(43 48 48)" stroke="#293565" strokeWidth="3" strokeLinejoin="round">
        <rect x="38" y="6" width="20" height="59" rx="5" fill="#31bcff"/>
        <path d="M40 65L48 89L56 65Z" fill="#ffdc73"/><path d="M48 75V88M38 34H58M58 13H64V30" fill="none"/>
      </g>;
      break;
    case 'hat':
      shape=<g stroke="#69325d" strokeWidth="3">
        <ellipse cx="48" cy="65" rx="43" ry="14" fill="#ffb332"/>
        <path d="M19 60L26 28Q49 14 70 28L78 60Q47 74 19 60Z" fill="#ffe075"/>
        <path d="M21 49Q49 61 75 49L78 60Q49 74 19 60Z" fill="#ef5990"/>
      </g>;
      break;
    case 'cat':
      shape=<g stroke="#50275b" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M13 49L12 12L33 26Q46 20 63 26L85 12L83 52C88 94 8 94 13 49Z" fill="#ffba52"/>
        <path d="M31 44v5M65 44v5M8 55l18 4M8 68l18-5M88 55l-18 4M88 68l-18-5M39 66q5 5 9-5q4 10 9 5" fill="none"/>
        <path d="M43 55h10l-5 6Z" fill="#ff7c9c"/>
      </g>;
      break;
    case 'cup':
      shape=<g stroke="#213761" strokeWidth="4">
        <path d="M65 35Q96 24 89 48Q86 62 64 60" fill="none"/>
        <path d="M10 25H70L65 72Q40 88 15 72Z" fill="#65e5ed"/>
        <ellipse cx="40" cy="25" rx="30" ry="9" fill="#fff6dc"/>
        <path d="M16 52Q40 63 65 52" stroke="#fff" fill="none"/>
      </g>;
      break;
    case 'pan':
      shape=<g stroke="#292850" strokeWidth="4">
        <path d="M53 47L84 23" strokeWidth="13" strokeLinecap="round"/>
        <path d="M5 50V61C6 87 71 87 72 61V50" fill="#e94a57"/>
        <ellipse cx="38" cy="50" rx="33" ry="16" fill="#7686a6"/>
      </g>;
      break;
    case 'abacus':
      shape=<g stroke="#573054" strokeWidth="3">
        <rect x="7" y="10" width="82" height="76" rx="6" fill="#ffd383"/>
        <rect x="15" y="17" width="66" height="62" fill="#fff6d0"/>
        {[28,48,68].map((y,i)=><g key={y}>
          <path d={'M15 '+y+'H81'}/>
          {[0,1,2,3].map(n=><ellipse key={n} cx={22+13*n+(n>i?12:0)} cy={y} rx="6" ry="8" fill={['#ff598d','#6cdfe7','#91db51'][i]}/>)}
        </g>)}
      </g>;
      break;
    case 'map':
      shape=<g stroke="#274062" strokeWidth="3" strokeLinejoin="round">
        <path d="M6 25L34 16L61 25L90 16V75L61 84L34 75L6 84Z" fill="#b0f69c"/>
        <path d="M34 16V75M61 25V84M6 53Q35 36 57 60T90 52" fill="none"/>
        <path d="M47 59Q15 17 47 12Q79 17 47 59Z" fill="#ff5764"/>
        <circle cx="47" cy="28" r="6" fill="white"/>
      </g>;
      break;
    case 'lens':
      shape=<g stroke="#342454" strokeWidth="4">
        <path d="M53 63L78 89Q92 93 89 77L64 52Z" fill="#ff9960"/>
        <circle cx="37" cy="36" r="30" fill="#ffdf61"/>
        <circle cx="37" cy="36" r="22" fill="#8be7ff"/>
        <path d="M23 36Q24 24 36 23" fill="none" stroke="white" strokeLinecap="round"/>
      </g>;
      break;
    case 'film':
      shape=<g stroke="#362055" strokeWidth="3" strokeLinejoin="round">
        <rect x="7" y="12" width="74" height="62" rx="6" fill="#53dec2" transform="rotate(-10 44 43)"/>
        <rect x="15" y="18" width="75" height="63" rx="7" fill="#fff0a5"/>
        <path d="M43 35L43 66L69 50Z" fill="#fa6b74"/>
        <path d="M24 26V73" strokeDasharray="5 6" strokeWidth="6"/>
      </g>;
      break;
    case 'cubes':
      shape=<g stroke="#282454" strokeWidth="3" strokeLinejoin="round">
        {[[8,39,'#ff7958'],[48,39,'#54d4ec'],[28,8,'#ffd652']].map(([x,y,fill])=>
          <g key={x} transform={'translate('+x+' '+y+')'}>
            <path d="M0 11L20 0L40 11V35L20 47L0 35Z" fill={String(fill)}/>
            <path d="M20 22L40 11V35L20 47Z" fill="#402962" fillOpacity=".24"/>
            <path d="M0 11L20 22L40 11L20 0Z" fill="#fff" fillOpacity=".38"/>
          </g>)}
      </g>;
      break;
    case 'weather': shape=<><g transform="translate(33 -2) scale(.67)"><SkySymbol sky="Sunny"/></g>
      <g transform="translate(-3 17) scale(.88)"><SkySymbol sky="Rainy"/></g></>; break;
    case 'robot': shape=<g stroke="#2e2959" strokeWidth="4" strokeLinecap="round">
      <path d="M48 24V10M8 43V60M88 43V60"/><circle cx="48" cy="9" r="6" fill="#ffcf32"/>
      <rect x="11" y="22" width="74" height="58" rx="15" fill="#42dacf"/>
      <rect x="21" y="33" width="54" height="28" rx="12" fill="#302660"/>
      <path d="M36 44v7M60 44v7" stroke="#fff788" strokeWidth="6"/><path d="M39 70h18"/>
    </g>; break;
    case 'drum': shape=<g stroke="#48245a" strokeWidth="3" strokeLinejoin="round">
      <path d="M9 37V73C9 93 87 93 87 73V37Z" fill="#f25676"/>
      <path d="M12 44L23 81L39 53L55 85L71 49L82 79" fill="none" stroke="#ffe252" strokeWidth="5"/>
      <ellipse cx="48" cy="37" rx="39" ry="14" fill="#ffefbe"/>
      <path d="M12 5L39 35M83 5L57 35" strokeWidth="6" strokeLinecap="round"/>
      <circle cx="39" cy="35" r="6" fill="#71dbea"/><circle cx="57" cy="35" r="6" fill="#71dbea"/>
    </g>; break;
    case 'palette':
    case 'tools': shape=<WorkshopArt token={token}/>; break;
    case 'ruler':
      shape=<g transform="rotate(-33 48 48)" stroke="#58336c" strokeWidth="3">
        <rect x="4" y="29" width="88" height="38" rx="6" fill="#ffbf35"/>
        <rect x="6" y="31" width="84" height="25" rx="4" fill="#fff091" stroke="none"/>
        {Array.from({length:11},(_,i)=><path key={i} d={'M'+(13+7*i)+' 30v'+(i%2?8:16)}/>)}
        <circle cx="16" cy="56" r="4" fill="white" strokeWidth="2"/>
      </g>;
      break;
    case 'habitat':
      shape=<g strokeWidth="3" strokeLinejoin="round">
        <circle cx="48" cy="48" r="43" fill="#a6f1ff"/>
        <circle cx="62" cy="26" r="14" fill="#ffcf3b"/>
        <path d="M5 49Q31 18 63 54Q80 43 91 49Q87 90 48 91Q9 89 5 49" fill="#7dd45b"/>
        <ellipse cx="48" cy="66" rx="41" ry="19" fill="#28bbed" stroke="#264e92"/>
        <path d="M33 53V19M22 58V31" stroke="#256033"/>
        <path d="M33 27V15M22 39V27" stroke="#9a492c" strokeWidth="8" strokeLinecap="round"/>
        <path d="M45 67L32 59V76L45 69Q64 87 75 68Q65 49 45 67Z" fill="#ffb238" stroke="#793437"/>
        <circle cx="65" cy="66" r="2.5" fill="#292050"/>
      </g>;
      break;
    case 'clock': shape=<Dial minutes={610}/>; break;
    case 'butterfly': shape=<Butterfly/>; break;
    case 'egg':
      shape=<g stroke="#176346" strokeWidth="3"><path fill="#8ce053" d="M9 73Q6 14 87 18Q80 86 9 73Z"/><path d="M5 80L74 28"/><ellipse cx="44" cy="43" rx="14" ry="17" fill="#fffbc1"/></g>;
      break;
    case 'chrysalis':
      shape=<g stroke="#22563c" strokeWidth="4" fill="#92dd66"><path d="M12 20L82 10M48 16V27"/><path d="M48 23Q83 67 48 86Q16 62 48 23Z"/><path fill="none" d="M34 49Q49 59 62 49M33 60Q49 70 62 60"/></g>;
      break;
    case 'caterpillar':
      shape=<g stroke="#22452b" strokeWidth="3" fill="#a2e644">
        {[0,1,2,3].map(i=><circle key={i} cx={16+i*15} cy={59-(i%2)*8} r="13"/>)}
        <path d="M66 35L60 18M78 35L85 18"/><circle cx="72" cy="45" r="18"/>
        <path d="M65 39v5M78 39v5M66 50q6 7 12 0" fill="none"/>
      </g>;
      break;
    case 'body':
      shape=<g strokeWidth="3" strokeLinejoin="round">
        <circle cx="48" cy="19" r="14" stroke="#824b36" fill="#e7a880"/>
        <path d="M24 86V60L14 77L6 70L20 41Q25 34 38 34Q48 42 58 34Q71 34 76 41L90 70L82 77L72 60V86Z" stroke="#235679" fill="#89d6e8"/>
        <path d="M48 40V51M48 51L38 60M48 51L58 60" fill="none" stroke="#235679"/>
        <path d="M42 50Q31 46 29 69Q30 76 43 69ZM54 50Q65 46 67 69Q66 76 53 69Z" fill="#ffd0c6" stroke="#aa4153"/>
        <path d="M48 62C39 53 34 67 48 76C62 67 57 53 48 62Z" fill="#eb5167" stroke="#993647"/>
      </g>;
      break;
    case 'island':
      shape=<g strokeWidth="3" strokeLinecap="round">
        <circle cx="69" cy="25" r="15" fill="#ffda74" stroke="#b57931"/>
        <ellipse cx="48" cy="69" rx="43" ry="18" fill="#71cdf1" stroke="#2c779b"/>
        <path d="M14 65Q42 35 82 66Q51 83 14 65Z" fill="#ffe4a3" stroke="#a27443"/>
        <path d="M48 58Q46 40 34 29" fill="none" stroke="#975331" strokeWidth="7"/>
        <path d="M33 26Q18 7 8 32Q20 25 30 30Q14 34 23 48L35 32L52 44Q55 34 41 28L59 21Q48 9 33 26Z" fill="#67bf73" stroke="#28654b"/>
      </g>;
      break;
    case 'lever':
      shape=<g strokeWidth="3" strokeLinejoin="round">
        <path d="M31 78L48 49L65 78Z" fill="#f9ba52" stroke="#9a5a20"/>
        <g transform="rotate(-18 48 48)">
          <rect x="5" y="43" width="86" height="11" rx="4" fill="#6db6da" stroke="#225177"/>
          <rect x="10" y="21" width="22" height="22" rx="3" fill="#ed8774" stroke="#9a473e"/>
        </g>
        <path d="M77 5V27M67 17L77 27L87 17" stroke="#285373" strokeLinecap="round" fill="none"/>
        <circle cx="48" cy="49" r="5" fill="#fff8e8" stroke="#285373"/>
      </g>;
      break;
    case 'torch':
      shape=<g transform="rotate(36 48 48)" stroke="#28516b" strokeWidth="3" strokeLinejoin="round">
        <path d="M35 28L21 7H75L61 28" fill="#ffdb77" stroke="none"/>
        <rect x="36" y="36" width="24" height="53" rx="7" fill="#74c3d0"/>
        <path d="M26 25H70V37L60 48H36L26 37Z" fill="#4581a4"/>
        <path d="M27 27H69" stroke="#fff0ae" strokeWidth="5"/>
        <rect x="44" y="54" width="8" height="15" rx="4" fill="#fba757"/>
      </g>;
      break;
    case 'cloud':
      shape=<>
        <path d="M23 58A16 16 0 0 1 23 26A25 25 0 0 1 71 30A14 14 0 1 1 73 58Z" fill="#f7fcff" stroke="#437797" strokeWidth="4"/>
        {[28,50,72].map(x=><path key={x} d="M0 0Q-13 20 0 20Q13 20 0 0" transform={'translate('+x+' 65) rotate(15)'} fill="#409bc8"/>)}
      </>;
      break;
    case 'globe':
      shape=<>
        <circle cx="48" cy="48" r="40" fill="#74c9ef" stroke="#28597a" strokeWidth="3"/>
        <path d="M13 33Q20 14 42 10L48 23L35 32L39 42L23 47Z M25 52L44 49L55 60L43 69L38 83L29 70Z M56 11Q80 17 85 38L68 32L56 45L49 33Z M72 47L85 52Q81 71 65 81L57 62Z" fill="#97d677" stroke="#377661" strokeWidth="2"/>
        <path d="M48 8A40 40 0 0 1 48 88Q73 48 48 8" fill="#1d3d64" opacity=".52"/>
      </>;
      break;
    case 'coin':
      shape=<>
        <circle cx="48" cy="51" r="39" fill="#b87425"/>
        <circle cx="48" cy="46" r="39" fill="#ffdb72" stroke="#94531f" strokeWidth="3"/>
        <circle cx="48" cy="46" r="31" fill="none" stroke="#d99028" strokeWidth="3" strokeDasharray="4 3"/>
        <path d="M35 29H62M35 39H62M40 29C58 29 58 50 40 50H36L54 67" stroke="#80401c" strokeWidth="5" strokeLinecap="round" fill="none"/>
      </>;
      break;
    case 'pizza':
      shape=<>
        <circle cx="48" cy="48" r="40" fill="#ffdb80" stroke="#b46730" strokeWidth="6"/>
        {[0,90,180,270].map(angle=><g key={angle} transform={'rotate('+angle+' 48 48)'}>
          <path d="M48 48V9" stroke="#92552d" strokeWidth="3"/>
          <circle cx="64" cy="32" r="7" fill="#ba4331"/>
          <path d="M55 22Q70 16 67 21Q65 27 55 22" fill="#387650"/>
        </g>)}
      </>;
      break;
    case 'mango': shape=<><path d="M42 17C65 13 79 33 70 54 63 74 41 84 26 69 9 52 20 23 42 17Z" fill="#ffb52f" stroke="#b85b24" strokeWidth="3"/><path d="M45 19Q48 5 66 7Q63 20 45 19" fill="#359465"/><path d="M32 29Q20 45 28 55" stroke="#ffe39e" strokeWidth="5" strokeLinecap="round" fill="none"/></>;break;
    case 'apple': shape=<><path d="M44 22C20 7 9 35 19 59 27 78 40 77 48 70 62 82 80 62 79 40 78 20 61 11 48 22Z" fill="#ef655d" stroke="#b84045" strokeWidth="3"/><path d="M48 23Q43 8 55 6" fill="none" stroke="#74483c" strokeWidth="5"/><path d="M50 16Q59 1 74 10Q65 23 50 16" fill="#39936b"/></>;break;
    case 'star': shape=<path d="M48 9 60 34 87 38 67 58 72 85 48 72 24 85 29 58 9 38 36 34Z" fill="#ffcb55" stroke="#bf7827" strokeWidth="3" strokeLinejoin="round"/>;break;
    case 'circle': shape=<circle cx="48" cy="48" r="34" fill="#80c9f4" stroke="#3375ae" strokeWidth="4"/>;break;
    case 'triangle': shape=<path d="M48 11 86 80 10 80Z" fill="#bd9df5" stroke="#7557b5" strokeWidth="4" strokeLinejoin="round"/>;break;
    case 'leaf': shape=<><path d="M14 69Q10 11 83 12Q88 81 25 79Z" fill="#74c99b" stroke="#277c55" strokeWidth="3"/><path d="M15 88Q38 59 67 29M37 62 32 38M51 47 70 48" stroke="#277c55" strokeWidth="4" fill="none" strokeLinecap="round"/></>;break;
    case 'seed':shape=<><path d="M10 70Q48 46 86 70V84H10Z" fill="#d9a474"/><ellipse cx="48" cy="55" rx="17" ry="11" transform="rotate(-27 48 55)" fill="#a35c39"/><path d="M44 50 55 58" stroke="#f0c49b" strokeWidth="3"/></>;break;
    case 'water':shape=<><path d="M32 35H68V74H32Z" fill="#7bc8e8" stroke="#397ca7" strokeWidth="3"/><path d="M68 42Q94 42 82 63L68 63M32 57 9 39 15 30 35 47" fill="none" stroke="#397ca7" strokeWidth="6" strokeLinejoin="round"/><path d="M10 20 6 13M19 19 20 10M28 25 34 18" stroke="#45aee0" strokeWidth="4" strokeLinecap="round"/></>;break;
    case 'sprout':shape=<><path d="M10 73Q48 53 86 73V86H10Z" fill="#d9a474"/><path d="M48 73V34" stroke="#32845b" strokeWidth="5" strokeLinecap="round"/><path d="M48 49Q18 51 14 22Q43 19 48 49M48 37Q51 8 82 13Q79 42 48 37" fill="#69c68c" stroke="#32845b" strokeWidth="2"/></>;break;
    case 'sunflower':
    case 'flower':shape=<><path d="M48 87V44M48 70Q32 51 19 64Q28 79 48 75M48 65Q67 46 78 58Q68 77 48 73" fill="#75c795" stroke="#35835c" strokeWidth="4"/>{[0,60,120,180,240,300].map(a=><ellipse key={a} cx="48" cy="17" rx="11" ry="15" fill={token==='sunflower'?'#ffc519':'#f38db8'} transform={'rotate('+a+' 48 37)'}/>)}<circle cx="48" cy="37" r="13" fill={token==='sunflower'?'#804522':'#ffd660'}/></>;break;
    case 'bird':shape=<><path d="M16 53 5 42 25 43Q36 21 59 30Q70 14 84 27Q92 42 77 49Q78 72 48 74 26 72 16 53" fill="#83b5ef" stroke="#4d76b0" strokeWidth="3"/><path d="M38 48Q63 43 59 61Q41 70 38 48" fill="#4d76b0"/><circle cx="77" cy="34" r="3" fill="#223249"/><path d="M85 38 95 44 84 45" fill="#ffb954"/><path d="M43 74V84M57 74V84" stroke="#b97836" strokeWidth="3"/></>;break;
    case 'sun':shape=<><circle cx="48" cy="48" r="25" fill="#ffd260" stroke="#db9539" strokeWidth="3"/>{[0,45,90,135,180,225,270,315].map(a=><path key={a} d="M48 7V16" stroke="#db9539" strokeWidth="5" strokeLinecap="round" transform={'rotate('+a+' 48 48)'}/>)}</>;break;
    case 'book':shape=<><path d="M8 22Q29 16 48 29Q67 16 88 22V75Q66 69 48 83Q29 69 8 75Z" fill="#fff8dd" stroke="#8161b3" strokeWidth="4" strokeLinejoin="round"/><path d="M48 29V83M19 37Q31 35 39 42M19 49Q31 47 39 54M57 42Q66 35 78 37M57 54Q66 47 78 49" stroke="#8161b3" strokeWidth="3" fill="none" strokeLinecap="round"/></>;break;
  }
  return <svg className="jr-art" viewBox="0 0 96 96" role="img" aria-label={names[token]}>{shape}</svg>;
}
export function Mascot({ mood = 'welcome', compact = false }: { mood?: GuideMood; compact?: boolean }) {
  return <YoungQuark mood={mood} compact={compact}/>;
}
// These larger SVG boards load on first use and stay in the Junior offline pack.
const MapBoard=lazy(()=>import('./MapBoard').then(m=>({default:m.MapBoard})));
const PipeBoard=lazy(()=>import('./PipeBoard').then(m=>({default:m.PipeBoard})));
const MagnetBoard=lazy(()=>import('./MagnetBoard').then(m=>({default:m.MagnetBoard})));
const TrainBoard=lazy(()=>import('./TrainBoard').then(m=>({default:m.TrainBoard})));
const LightBoard=lazy(()=>import('./LightBoard').then(m=>({default:m.LightBoard})));
const DialBoard=lazy(()=>import('./DialBoard').then(m=>({default:m.DialBoard})));
const SpellingBoard=lazy(()=>import('./SpellingBoard').then(m=>({default:m.SpellingBoard})));
const SeedBoard=lazy(()=>import('./SeedBoard').then(m=>({default:m.SeedBoard})));
const BridgeBoard=lazy(()=>import('./BridgeBoard').then(m=>({default:m.BridgeBoard})));
const KiteBoard=lazy(()=>import('./KiteBoard').then(m=>({default:m.KiteBoard})));
const PyramidBoard=lazy(()=>import('./PyramidBoard').then(m=>({default:m.PyramidBoard})));
const PondBoard=lazy(()=>import('./PondBoard').then(m=>({default:m.PondBoard})));
const WheelBoard=lazy(()=>import('./WheelBoard').then(m=>({default:m.WheelBoard})));
const GlassBoard=lazy(()=>import('./GlassBoard').then(m=>({default:m.GlassBoard})));
const CookieBoard=lazy(()=>import('./CookieBoard').then(m=>({default:m.CookieBoard})));
const KittenBoard=lazy(()=>import('./KittenBoard').then(m=>({default:m.KittenBoard})));
const MoonBoard=lazy(()=>import('./MoonBoard').then(m=>({default:m.MoonBoard})));
const MazeBoard=lazy(()=>import('./MazeBoard').then(m=>({default:m.MazeBoard})));
const BouquetBoard=lazy(()=>import('./BouquetBoard').then(m=>({default:m.BouquetBoard})));
const BusBoard=lazy(()=>import('./BusBoard').then(m=>({default:m.BusBoard})));
const EditBoard=lazy(()=>import('./EditBoard').then(m=>({default:m.EditBoard})));
const RiverBoard=lazy(()=>import('./RiverBoard').then(m=>({default:m.RiverBoard})));
const CraneBoard=lazy(()=>import('./CraneBoard').then(m=>({default:m.CraneBoard})));
const DanceBoard=lazy(()=>import('./DanceBoard').then(m=>({default:m.DanceBoard})));
const PegBoard=lazy(()=>import('./PegBoard').then(m=>({default:m.PegBoard})));
const DictionaryBoard=lazy(()=>import('./DictionaryBoard').then(m=>({default:m.DictionaryBoard})));
const CycleBoard=lazy(()=>import('./CycleBoard').then(m=>({default:m.CycleBoard})));
const SignalBoard=lazy(()=>import('./SignalBoard').then(m=>({default:m.SignalBoard})));
const FramingBoard=lazy(()=>import('./FramingBoard').then(m=>({default:m.FramingBoard})));
const MarbleBoard=lazy(()=>import('./MarbleBoard').then(m=>({default:m.MarbleBoard})));
const ActingBoard=lazy(()=>import('./ActingBoard').then(m=>({default:m.ActingBoard})));
const MaterialBoard=lazy(()=>import('./MaterialBoard').then(m=>({default:m.MaterialBoard})));
const BeltBoard=lazy(()=>import('./BeltBoard').then(m=>({default:m.BeltBoard})));
const FoldBoard=lazy(()=>import('./FoldBoard').then(m=>({default:m.FoldBoard})));
const TicketBoard=lazy(()=>import('./TicketBoard').then(m=>({default:m.TicketBoard})));
const PosterBoard=lazy(()=>import('./PosterBoard').then(m=>({default:m.PosterBoard})));
const SoundBoard=lazy(()=>import('./SoundBoard').then(m=>({default:m.SoundBoard})));
const LockBoard=lazy(()=>import('./LockBoard').then(m=>({default:m.LockBoard})));
const PrintBoard=lazy(()=>import('./PrintBoard').then(m=>({default:m.PrintBoard})));
const ChanceBoard=lazy(()=>import('./ChanceBoard').then(m=>({default:m.ChanceBoard})));
const MailBoard=lazy(()=>import('./MailBoard').then(m=>({default:m.MailBoard})));
const WindBoard=lazy(()=>import('./WindBoard').then(m=>({default:m.WindBoard})));
const SorterBoard=lazy(()=>import('./SorterBoard').then(m=>({default:m.SorterBoard})));
const PotBoard=lazy(()=>import('./PotBoard').then(m=>({default:m.PotBoard})));
const JuiceBoard=lazy(()=>import('./JuiceBoard').then(m=>({default:m.JuiceBoard})));
const PoemBoard=lazy(()=>import('./PoemBoard').then(m=>({default:m.PoemBoard})));
const StateBoard=lazy(()=>import('./StateBoard').then(m=>({default:m.StateBoard})));
const LiftBoard=lazy(()=>import('./LiftBoard').then(m=>({default:m.LiftBoard})));
const PuppetBoard=lazy(()=>import('./PuppetBoard').then(m=>({default:m.PuppetBoard})));
const PlotBoard=lazy(()=>import('./PlotBoard').then(m=>({default:m.PlotBoard})));
const RampBoard=lazy(()=>import('./RampBoard').then(m=>({default:m.RampBoard})));
const TrackBoard=lazy(()=>import('./TrackBoard').then(m=>({default:m.TrackBoard})));
const TileBoard=lazy(()=>import('./TileBoard').then(m=>({default:m.TileBoard})));
const PicnicBoard=lazy(()=>import('./PicnicBoard').then(m=>({default:m.PicnicBoard})));
const MelodyBoard=lazy(()=>import('./MelodyBoard').then(m=>({default:m.MelodyBoard})));
const CalendarBoard=lazy(()=>import('./CalendarBoard').then(m=>({default:m.CalendarBoard})));
const FloatBoard=lazy(()=>import('./FloatBoard').then(m=>({default:m.FloatBoard})));
const EndingBoard=lazy(()=>import('./EndingBoard').then(m=>({default:m.EndingBoard})));
const PixelBoard=lazy(()=>import('./PixelBoard').then(m=>({default:m.PixelBoard})));
const WeaveBoard=lazy(()=>import('./WeaveBoard').then(m=>({default:m.WeaveBoard})));
const BalanceBoard=lazy(()=>import('./BalanceBoard').then(m=>({default:m.BalanceBoard})));
const ComicBoard=lazy(()=>import('./ComicBoard').then(m=>({default:m.ComicBoard})));
const SceneBoard=lazy(()=>import('./SceneBoard').then(m=>({default:m.SceneBoard})));

export function ActivityVisual({visual,paired,revealed,interactive,speakWord}: {speakWord?:(text:string)=>void;visual:Visual;paired:boolean;revealed:boolean;interactive:boolean}) {
  const [marked,setMarked]=useState<string[]>([]);
  function toggle(id:string){setMarked(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);}
  if(visual.kind==='life') return <LifeBoard visual={visual} interactive={interactive} revealed={revealed}/>;
  if(visual.kind==='explore') return <ExploreBoard visual={visual} interactive={interactive} revealed={revealed}/>;
  if(visual.kind==='science') return <ScienceBoard visual={visual} interactive={interactive} revealed={revealed}/>;
  if(visual.kind==='flipbook') return <FlipbookBoard visual={visual} interactive={interactive} revealed={revealed}/>;
  if(visual.kind==='place') return <PlaceBoard visual={visual} interactive={interactive} revealed={revealed}/>;
  const props={interactive,revealed};
  const picture=(board:React.ReactNode)=><Suspense fallback={<p role="status">Loading picture…</p>}>{board}</Suspense>;
  switch(visual.kind){
    case 'maps': return picture(<MapBoard visual={visual} {...props}/>);
    case 'pipes': return picture(<PipeBoard visual={visual} {...props}/>);
    case 'scenes': return picture(<SceneBoard visual={visual} {...props}/>);
    case 'magnets': return picture(<MagnetBoard visual={visual} {...props}/>);
    case 'light': return picture(<LightBoard visual={visual} {...props}/>);
    case 'trains': return picture(<TrainBoard visual={visual} {...props}/>);
    case 'dials': return picture(<DialBoard visual={visual} {...props}/>);
    case 'spelling': return picture(<SpellingBoard Icon={Art} visual={visual} {...props}/>);
    case 'seeds': return picture(<SeedBoard visual={visual} {...props}/>);
    case 'bridges': return picture(<BridgeBoard visual={visual} {...props}/>);
    case 'kites': return picture(<KiteBoard visual={visual} {...props}/>);
    case 'pyramids': return picture(<PyramidBoard visual={visual} {...props}/>);
    case 'meaning': return picture(<SpellingBoard Icon={Art} visual={visual} {...props}/>);
    case 'pond': return picture(<PondBoard visual={visual} {...props}/>);
    case 'wheels': return picture(<WheelBoard visual={visual} {...props}/>);
    case 'glass': return picture(<GlassBoard visual={visual} {...props}/>);
    case 'cookies': return picture(<CookieBoard visual={visual} {...props}/>);
    case 'kitten': return picture(<KittenBoard visual={visual} {...props}/>);
    case 'moon': return picture(<MoonBoard visual={visual} {...props}/>);
    case 'mazes': return picture(<MazeBoard visual={visual} {...props}/>);
    case 'bouquets': return picture(<BouquetBoard visual={visual} {...props}/>);
    case 'bus': return picture(<BusBoard visual={visual} {...props}/>);
    case 'edits': return picture(<EditBoard Icon={Art} visual={visual} {...props}/>);
    case 'rivers': return picture(<RiverBoard visual={visual} {...props}/>);
    case 'cranes': return picture(<CraneBoard visual={visual} {...props}/>);
    case 'dance': return picture(<DanceBoard visual={visual} {...props}/>);
    case 'pegs': return picture(<PegBoard visual={visual} {...props}/>);
    case 'dictionary': return picture(<DictionaryBoard visual={visual} {...props}/>);
    case 'cycles': return picture(<CycleBoard visual={visual} {...props}/>);
    case 'signals': return picture(<SignalBoard visual={visual} {...props}/>);
    case 'framing': return picture(<FramingBoard visual={visual} {...props}/>);
    case 'marbles': return picture(<MarbleBoard visual={visual} {...props}/>);
    case 'acting': return picture(<ActingBoard visual={visual} {...props}/>);
    case 'materials': return picture(<MaterialBoard visual={visual} {...props}/>);
    case 'belts': return picture(<BeltBoard visual={visual} {...props}/>);
    case 'folds': return picture(<FoldBoard visual={visual} {...props}/>);
    case 'tickets': return picture(<TicketBoard visual={visual} {...props}/>);
    case 'posters': return picture(<PosterBoard Icon={Art} visual={visual} {...props}/>);
    case 'sound': return picture(<SoundBoard visual={visual} {...props}/>);
    case 'locks': return picture(<LockBoard visual={visual} {...props}/>);
    case 'prints': return picture(<PrintBoard visual={visual} {...props}/>);
    case 'chance': return picture(<ChanceBoard visual={visual} {...props}/>);
    case 'mail': return picture(<MailBoard visual={visual} {...props}/>);
    case 'wind': return picture(<WindBoard visual={visual} {...props}/>);
    case 'sorter': return picture(<SorterBoard visual={visual} {...props}/>);
    case 'pots': return picture(<PotBoard visual={visual} {...props}/>);
    case 'juice': return picture(<JuiceBoard visual={visual} {...props}/>);
    case 'poems': return picture(<PoemBoard visual={visual} {...props} speakWord={speakWord}><Art token={visual.picture}/></PoemBoard>);
    case 'states': return picture(<StateBoard visual={visual} {...props}/>);
    case 'lifts': return picture(<LiftBoard visual={visual} {...props}/>);
    case 'puppets': return picture(<PuppetBoard visual={visual} {...props}/>);
    case 'plots': return picture(<PlotBoard visual={visual} {...props}/>);
    case 'ramps': return picture(<RampBoard visual={visual} {...props}/>);
    case 'tracks': return picture(<TrackBoard visual={visual} {...props}/>);
    case 'tiles': return picture(<TileBoard visual={visual} {...props}/>);
    case 'picnic': return picture(<PicnicBoard Icon={Art} visual={visual} {...props}/>);
    case 'melody': return picture(<MelodyBoard visual={visual} {...props}/>);
    case 'calendar': return picture(<CalendarBoard visual={visual} {...props}/>);
    case 'float': return picture(<FloatBoard visual={visual} {...props}/>);
    case 'endings': return picture(<EndingBoard visual={visual} {...props}/>);
    case 'pixels': return picture(<PixelBoard visual={visual} {...props}/>);
    case 'weave': return picture(<WeaveBoard visual={visual} {...props}/>);
    case 'balance': return picture(<BalanceBoard visual={visual} {...props}/>);
    case 'comics': return picture(<ComicBoard visual={visual} {...props}/>);
  }
  if(visual.kind==='shelf') return <ShelfBoard visual={visual} {...props} render={item=><Art token={item}/>}/>;
  if(visual.kind==='hops') return <HopBoard visual={visual} interactive={interactive} revealed={revealed}/>;
  if(visual.kind==='charts') return <ChartBoard visual={visual} interactive={interactive} revealed={revealed}/>;
  if(visual.kind==='word') return <WordBoard speakWord={speakWord} visual={visual} interactive={interactive} revealed={revealed}><Art token={visual.picture}/></WordBoard>;
  if(visual.kind==='blocks') return <BlocksBoard visual={visual} interactive={interactive} revealed={revealed}/>;
  if(visual.kind==='clues') return <ClueBoard visual={visual} interactive={interactive} revealed={revealed}
    picture={(token,text)=>{
      const time=text.match(/(\d+):(\d+)/);
      return token==='clock' && time ? <svg className="jr-art" viewBox="0 0 96 96">
        <Dial minutes={Number(time[1])*60+Number(time[2])}/>
      </svg> : <Art token={token}/>;
    }}/>;
  if(visual.kind==='robot') return <RobotBoard visual={visual} interactive={interactive} revealed={revealed}/>;
  if(visual.kind==='rhythm') return <RhythmBoard visual={visual} interactive={interactive} revealed={revealed}/>;
  if(visual.kind==='weather') return <WeatherBoard visual={visual} interactive={interactive} revealed={revealed}/>;
  if(visual.kind==='invent') return <InventBoard visual={visual} interactive={interactive} revealed={revealed}/>;
  if(visual.kind==='creative') return <CreativeBoard visual={visual} interactive={interactive} revealed={revealed}/>;
  if(visual.kind==='measure') return <MeasureBoard visual={visual} interactive={interactive} revealed={revealed}/>;
  if(visual.kind==='habitat') return <HabitatBoard visual={visual} interactive={interactive} revealed={revealed}/>;
  if(visual.kind==='sentence') return <SentenceBoard visual={visual} interactive={interactive} revealed={revealed}>
    <Art token={visual.picture}/>
  </SentenceBoard>;
  if(visual.kind==='clock') return <ClockBoard visual={visual} interactive={interactive} revealed={revealed}/>;
  if(visual.kind==='shop') return <ShopBoard visual={visual} interactive={interactive} revealed={revealed}/>;
  if(visual.kind==='sharing') return <SharingBoard visual={visual} revealed={revealed} interactive={interactive}/>;
  if(visual.kind==='story') return <ol className="jr-story">{visual.frames.map((frame,i)=><li key={i}><span className="jr-frame-number">{i+1}</span><Art token={frame.token}/><span>{frame.caption}</span></li>)}</ol>;
  if(visual.kind==='sequence') return <div className="jr-sequence" aria-label="Sequence">{visual.items.map((item,i)=><div key={i} className="jr-sequence-item">{typeof item==='number'||item==='?'?<span className="jr-number">{item}</span>:<Art token={item}/>}</div>)}</div>;
  if(paired && visual.groups.length===2){
    const [a,b]=visual.groups;
    return <div className="jr-pairs" aria-label="One-to-one matching">
      <div className="jr-pair-heading"><span>Group A</span><span>Group B</span></div>
      {Array.from({length:Math.max(a.length,b.length)},(_,i)=><div className="jr-pair" key={i}><div>{a[i]?<Art token={a[i]}/>:<span aria-label="No partner">—</span>}</div><span aria-hidden="true" className={a[i]&&b[i]?'jr-link':'jr-unpaired'}>{a[i]&&b[i]?'':'extra'}</span><div>{b[i]?<Art token={b[i]}/>:<span aria-label="No partner">—</span>}</div></div>)}
    </div>;
  }
  return <div className={'jr-groups'+(visual.groups.length===1?' jr-single':'')}>{visual.groups.map((items,i)=><div key={i} className={'jr-group'+(visual.spread&&i===1?' jr-spread':'')} role="group" aria-label={visual.labels?('Group '+visual.labels[i]):'Objects to count'}>{visual.labels&&<strong>Group {visual.labels[i]}</strong>}<div className="jr-objects">{items.map((token,j)=>{
    const id=i+':'+j, removed=Boolean(revealed&&visual.takeAway&&j>=items.length-visual.takeAway);
    const isMarked=marked.includes(id);
    return interactive&&!revealed?<button type="button" key={id} className={'jr-counter'+(isMarked?' jr-marked':'')} aria-label={'Mark '+token+' '+(j+1)+(visual.labels?' in group '+visual.labels[i]:'')} aria-pressed={isMarked} onClick={()=>toggle(id)}><Art token={token}/></button>:<div key={id} className={'jr-counter-static'+(removed?' jr-removed':'')} aria-label={removed?'Taken away':undefined}><Art token={token}/>{removed&&<span aria-hidden="true" className="jr-cross">×</span>}</div>;
  })}</div></div>)}</div>;
}
