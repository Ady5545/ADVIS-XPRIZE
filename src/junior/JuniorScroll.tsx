import {useLayoutEffect,useRef} from 'react';
import {ScrollSprite} from './ScrollSprite';
import './juniorScroll.css';
import './discoveryMotion.css';

export function JuniorScroll(){
  const track=useRef<HTMLDivElement>(null);
  const sparks=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{
    const rail=track.current!, sky=sparks.current!;
    const root=rail.parentElement!;
    const header=root.querySelector('header')!;
    const main=root.querySelector('main')!;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let limit=0,offset=0,remainder=0,rest=0;
    function sync(){
      const progress=limit?Math.min(1,Math.max(0,root.scrollTop/limit)):0;
      rail.style.setProperty('--progress',String(progress));
      rail.setAttribute('aria-valuenow',String(Math.round(progress*100)));
      root.classList.toggle('jr-scrolled',root.scrollTop>1);
    }
    function onScroll(){
      sync();
      if(reduced.matches||root.classList.contains('jr-classroom'))return;
      rail.classList.add('jr-flying');
      clearTimeout(rest);
      rest=window.setTimeout(()=>rail.classList.remove('jr-flying'),200);
    }
    function measure(){
      root.style.setProperty('--jr-nav-height',header.offsetHeight+'px');
      limit=Math.max(0,root.scrollHeight-root.clientHeight);
      rail.hidden=!limit;
      sync();
    }
    const observer=new ResizeObserver(measure);
    for(const item of [header,main,root])observer.observe(item);
    measure();
    function wheel(e:WheelEvent){
      if(!limit||e.defaultPrevented||!e.cancelable||e.ctrlKey||e.metaKey||e.shiftKey||Math.abs(e.deltaX)>=Math.abs(e.deltaY))return;
      for(let el=e.target as HTMLElement;el&&el!==root;el=el.parentElement!){
        if(el.scrollHeight>el.clientHeight&&/auto|scroll/.test(getComputedStyle(el).overflowY))return;
      }
      const unit=e.deltaMode===1?18:e.deltaMode===2?root.clientHeight:1;
      const delta=e.deltaY*unit*.55+remainder;
      remainder=delta-Math.trunc(delta);
      e.preventDefault();
      root.scrollTop+=Math.trunc(delta);
    }
    function seek(e:PointerEvent){
      const rect=rail.getBoundingClientRect();
      root.scrollTop=(e.clientY-rect.top-offset-24)/Math.max(1,rect.height-48)*limit;
    }
    function start(e:PointerEvent){
      if(!e.isPrimary||e.button!==0)return;
      const thumb=rail.firstElementChild!.getBoundingClientRect();
      offset=e.clientY>=thumb.top&&e.clientY<=thumb.bottom?e.clientY-thumb.top-24:0;
      rail.setPointerCapture(e.pointerId);
      seek(e);
    }
    function move(e:PointerEvent){if(rail.hasPointerCapture(e.pointerId))seek(e)}
    function key(e:KeyboardEvent){
      const page=Math.max(44,root.clientHeight-header.offsetHeight-16);
      const distances:Record<string,number>={Home:-limit,End:limit,PageUp:-page,PageDown:page,ArrowDown:44,ArrowUp:-44};
      if(typeof distances[e.key]!=='number')return;
      e.preventDefault();
      root.scrollTop+=distances[e.key];
    }
    function celebrate(e:MouseEvent){
      if(reduced.matches||root.classList.contains('jr-classroom'))return;
      const button=(e.target as Element).closest('.jr-destination,.jr-lesson,.jr-grades button,.jr-continue,.jr-brand,.jr-up-art');
      if(!button)return;
      const box=button.getBoundingClientRect();
      const x=e.detail?e.clientX:box.left+box.width/2;
      const y=e.detail?e.clientY:box.top+box.height/2;
      sky.replaceChildren();
      const colours=['#ffb51b','#fb5184','#29bfaf','#7846d9'];
      for(let i=0;i<9;i++){
        const dot=document.createElement('i');
        dot.style.cssText='left:'+x+'px;top:'+y+'px;background:'+colours[i%4];
        sky.append(dot);
        const angle=(i+Math.random()*.5)*Math.PI*2/9;
        const r=38+Math.random()*50;
        const path='translate('+Math.cos(angle)*r+'px,'+(Math.sin(angle)*r-16)+'px)';
        const anim=dot.animate([{transform:'scale(.3)'},{transform:path+' rotate(75deg)',opacity:1,offset:.65},
          {transform:path+' translateY(15px) rotate(110deg) scale(.35)',opacity:0}],{duration:550+Math.random()*220,easing:'ease-out'});
        anim.onfinish=()=>dot.remove();
      }
    }
    root.addEventListener('click',celebrate);
    root.addEventListener('wheel',wheel,{passive:false});
    root.addEventListener('scroll',onScroll);
    rail.addEventListener('pointerdown',start);
    rail.addEventListener('pointermove',move);
    rail.addEventListener('keydown',key);
    return ()=>{
      observer.disconnect();
      clearTimeout(rest);
      root.removeEventListener('click',celebrate);
      root.removeEventListener('wheel',wheel);
      root.removeEventListener('scroll',onScroll);
      rail.removeEventListener('pointerdown',start);
      rail.removeEventListener('pointermove',move);
      rail.removeEventListener('keydown',key);
      root.style.removeProperty('--jr-nav-height');
      root.classList.remove('jr-scrolled');
    };
  },[]);
  return <>
    <div ref={track} className="jr-vine" role="scrollbar" aria-label="Page scroll" aria-controls="jr-page"
      aria-orientation="vertical" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0} tabIndex={0}>
      <span><ScrollSprite/></span>
    </div>
    <div className="jr-sparks" aria-hidden="true" ref={sparks}/>
  </>;
}
