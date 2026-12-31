import {placePhoto} from "../data/placePhotos";
import ArchiveFigure from "./ArchiveFigure";
import {useEffect,useRef,useState,useMemo} from "react";
import {geoOrthographic,geoPath,geoGraticule10,geoDistance} from "d3-geo";
import {feature} from "topojson-client";
import atlas from "world-atlas/countries-110m.json";

const land=feature(atlas,atlas.objects.countries);
const grid=geoGraticule10();
const gold="#e9c985";
const button="rounded-full border border-gold/40 text-gold px-4 py-2 text-sm min-h-[44px] hover:bg-gold/10";
const clamp=(v,n)=>Math.max(-n,Math.min(n,v));

export function project(stops,center){
 const projection=geoOrthographic().translate([200,200]).scale(184).rotate([-center[0],-center[1]]).precision(.6);
 const path=geoPath(projection);
 const pins=stops.map(({lon,lat},i)=>{
   const [x,y]=projection([lon,lat]);
   return {x,y,left:i%2?343:57,top:i<2?76:324,visible:geoDistance(center,[lon,lat])<Math.PI/2};
 });
 return {pins,outline:path(land),mesh:path(grid)};
}

function Globe({stops,active,choose,fr}){
 const drag=useRef(null),frame=useRef(0),delta=useRef(0);
 useEffect(()=>()=>cancelAnimationFrame(frame.current),[]);
 const home=active<4?[stops[active].lon,stops[active].lat]:[18,4];
 const [offset,setOffset]=useState([0,0]);
 const cx=home[0]+offset[0],cy=clamp(home[1]+offset[1],80);
 const {pins,outline,mesh}=useMemo(()=>project(stops,[cx,cy]),[stops,cx,cy]);
 const rotate=(x,y)=>setOffset(([a,b])=>[a+x,clamp(b+y,90)]);
 return <div className="relative mx-auto w-full" style={{maxWidth:"min(42vh,460px)",minWidth:0}}>
  <svg viewBox="0 0 400 400" className="block w-full cursor-grab active:cursor-grabbing" style={{touchAction:"pan-y"}} aria-hidden="true"
    onPointerDown={e=>{drag.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId)}}
    onPointerMove={e=>{if(drag.current!==null){delta.current+=(drag.current-e.clientX)*.45;drag.current=e.clientX;if(!frame.current)frame.current=requestAnimationFrame(()=>{rotate(delta.current,0);delta.current=0;frame.current=0})}}}
    onLostPointerCapture={()=>{drag.current=null}}>
   <defs>
    <radialGradient id="inoSea" cx=".35" cy=".28" r=".75"><stop stopColor="#20565a"/><stop offset="1" stopColor="#071718"/></radialGradient>
    <radialGradient id="inoShade" cx=".38" cy=".35" r=".65"><stop offset=".45" stopOpacity="0"/><stop offset="1" stopOpacity=".7"/></radialGradient>
   </defs>
   <circle cx="200" cy="200" r="196" fill="none" stroke={gold} strokeDasharray="1 6" opacity=".65"/>
   <circle cx="200" cy="200" r="184" fill="url(#inoSea)" stroke={gold}/>
   <path d={outline} fill="#998660" stroke="#413f30" strokeWidth=".55"/>
   <path d={mesh} fill="none" stroke="#ffffea" strokeOpacity=".22" strokeWidth=".6"/>
   <circle cx="200" cy="200" r="184" fill="url(#inoShade)"/>
   {pins.map(({x,y,left,top,visible},i)=>visible&&<g key={i}>
    <path d={`M${x},${y} L${left},${top}`} stroke={i===active?"white":gold} strokeWidth={i===active?2:1}/>
    <circle cx={x} cy={y} r={i===active?6:3} fill={gold} stroke="#14110e"/>
    {i===active&&<circle cx={x} cy={y} r="13" fill="none" stroke="white"/>}
   </g>)}
  </svg>
  {pins.map(({left,top,visible},i)=><button key={i} type="button" aria-label={stops[i].label} aria-pressed={i===active} onClick={()=>{setOffset([0,0]);choose(i)}} className="absolute rounded-full border font-serif text-lg" style={{left:left/4+"%",top:top/4+"%",transform:"translate(-50%,-50%)",width:44,height:44,borderColor:gold,background:active===i?gold:"#101e1c",color:active===i?"#100f0d":gold,opacity:visible?1:.75}}>{i+1}</button>)}
  <div className="flex justify-center gap-2">
   <button type="button" className={button} aria-label={fr?"Tourner à gauche":"Rotate left"} onClick={()=>rotate(-15,0)}>↶</button>
   <button type="button" className={button} onClick={()=>setOffset([0,0])}>{fr?"Recentrer":"Recenter"}</button>
   <button type="button" className={button} aria-label={fr?"Tourner à droite":"Rotate right"} onClick={()=>rotate(15,0)}>↷</button>
  </div>
 </div>
}

export default function Journey({cards,fr,question,close,RichText,ReferenceList}){
 const lang=fr?"fr":"en";
 const modal=useRef(null),article=useRef(null),panel=useRef(null),touch=useRef(null);
 const [answer,setAnswer]=useState(null);
 const [active,setActive]=useState(0);
 const [seen,setSeen]=useState([0]);
 const stops=cards.flatMap(({country,dossier})=>dossier.points.map((p,i)=>({...p,country,label:p.name[lang],chapter:dossier.chapters[i]})));
 const current=stops[active];
 const clue=cards[Math.floor(active/2)]?.dossier.clue;
 const choose=i=>{
   if(i<0||i>4)return;
   setAnswer(null);setActive(i);
   if(i<4)setSeen(s=>s.includes(i)?s:[...s,i]);
   if(panel.current)panel.current.scrollTop=0;
   if(i===4)requestAnimationFrame(()=>article.current?.scrollIntoView({block:"start"}));
 };
 useEffect(()=>{
   const el=modal.current,old=document.body.style.overflow;
   el.showModal();
   document.body.style.overflow="hidden";
   return ()=>{el.close();document.body.style.overflow=old};
 },[]);
 const read=c=><>
  <h3 className="font-serif text-2xl md:text-3xl mt-2">{fr?c.title:c.titleEn}</h3>
  {(fr?c.body:c.bodyEn).map((text,i)=><p key={i} className="mt-4 leading-7 text-bone/90"><RichText text={text}/></p>)}
  <div className="text-sm text-gold"><ReferenceList refs={c.sources}/></div>
 </>;
 return <dialog ref={modal} lang={lang} aria-label={fr?"Voyage entre quatre lieux":"Journey through four places"} onCancel={close}
   onKeyDown={e=>{if(e.altKey||e.ctrlKey||e.metaKey)return;if(["ArrowLeft","ArrowRight"].includes(e.key)){e.preventDefault();choose(active+(e.key==="ArrowRight"?1:-1))}}}
   style={{margin:0,padding:0,width:"100%",height:"100%",maxWidth:"100%",maxHeight:"100%",background:"radial-gradient(ellipse at 24% 40%,#183330,#0d1212 57%,#110f0d)",color:"#f7f1e4"}}>
  <style>{`.inoJourney button:focus-visible,.inoJourney a:focus-visible{outline:3px solid white;outline-offset:2px}
   @media (prefers-reduced-motion:no-preference){.inoEnter{animation:inoReveal .36s ease-out both}}
   @keyframes inoReveal{from{opacity:.35;transform:translateX(16px)}to{opacity:1;transform:none}}`}</style>
  <div className="inoJourney flex flex-col h-full mx-auto" style={{maxWidth:1200}}>
   <div className="flex shrink-0 items-center justify-between gap-2 px-4 py-2 border-b border-gold/20">
    <span className="font-serif text-gold">INONARA · {active+1} / 5</span>
    <button type="button" className={button} onClick={close}>{fr?"Fermer":"Close"} ×</button>
   </div>
   <div ref={panel} className="flex-1 overflow-y-auto min-h-0" style={{overscrollBehavior:"contain"}}>
    <div className="grid md:grid-cols-2 items-center gap-5 md:gap-10 min-h-full px-4 py-4 md:p-10">
     <div className="min-w-0">
      <button type="button" className="block md:hidden text-center w-full text-gold font-serif text-xl pb-2" onClick={()=>article.current?.scrollIntoView({block:"start"})}>{current?current.label:(fr?"Regards croisés":"Side by side")} · {fr?"Lire":"Read"} ↓</button>
      <Globe key={active} {...{stops,active,choose,fr}}/>
      <p className="text-center text-xs text-bone/70 mt-3">{fr?"Fais tourner le globe ou choisis un numéro.":"Drag the globe or choose a number."}</p>
      <div className="grid grid-cols-2 gap-2 mt-4">{stops.map((p,i)=><button key={p.id} type="button" aria-pressed={i===active} onClick={()=>choose(i)}
       className={"text-left p-2 text-sm border rounded-lg min-h-[44px] "+(active===i?"bg-gold/10 border-gold text-gold":"border-bone/20")}>
       {i+1} · {p.label} {seen.includes(i)?"✓":""}</button>)}</div>
      <p className="text-xs text-bone/60 mt-3">{fr?"Positions approximatives · Frontières actuelles simplifiées":"Approximate locations · Simplified modern borders"} · Natural Earth</p>
     </div>
     <div ref={article} key={active} aria-live="polite" className="inoEnter min-w-0 pb-6" style={{overflowWrap:"anywhere",touchAction:"pan-y"}}
      onTouchStart={e=>{touch.current=e.touches[0]}}
      onTouchEnd={e=>{const a=touch.current,b=e.changedTouches[0];if(!a||!b)return;const dx=b.clientX-a.clientX;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(b.clientY-a.clientY)*2)choose(active+(dx<0?1:-1))}}>
      {current?<><p className="text-gold text-sm tracking-widest uppercase">{current.country}</p>
       <h2 className="font-serif text-4xl md:text-5xl mt-2 mb-6">{current.label}</h2>
       <ArchiveFigure key={current.id} compact photo={placePhoto(current.id,fr)}/>
       {read(current.chapter)}
       {clue&&<div className="mt-6 border-t border-gold/30 pt-4">
        <p>{clue[lang]}</p>
        <div className="flex flex-wrap gap-2 my-3">{cards[Math.floor(active/2)].dossier.points.map((p,i)=><button type="button" key={p.id} className={button} aria-pressed={i===answer} onClick={()=>setAnswer(i)}>{p.name[lang]}</button>)}</div>
        {answer!==null&&<p role="status" className="text-gold">{answer===clue.target?(fr?"Bien vu !":"Correct!"):(fr?"Regarde l’autre lieu de ce pays.":"Look at the other place in this country.")}</p>}
       </div>}
       </>:<><h2 className="font-serif text-3xl text-gold">{fr?"Regards croisés":"Side by side"}</h2>
        <p className="text-xl mt-4">{question}</p>
        {cards.map(c=><details key={c.iso} className="border-t border-gold/30 mt-5 py-3"><summary className="cursor-pointer text-gold">{c.country} · {c.place}</summary><ArchiveFigure compact photo={placePhoto(c.dossier.points[c.dossier.chapters.indexOf(c.chapter)]?.id,fr)}/>{read(c.chapter)}</details>)}</>}
     </div>
    </div>
   </div>
   <div className="flex shrink-0 items-center justify-between gap-2 border-t border-gold/20 p-3" style={{paddingBottom:"max(12px,env(safe-area-inset-bottom))"}}>
    <button type="button" className={button+" disabled:opacity-40"} disabled={active===0} aria-label={fr?"Étape précédente":"Previous step"} onClick={()=>choose(active-1)}>←</button>
    <span className="text-sm text-bone/80" role="status">{seen.length}/4 {fr?"lieux vus":"visited"}</span>
    <button type="button" className={button} onClick={()=>active===4?close():choose(active+1)}>{active===4?(fr?"Au dossier":"Back to dossier"):active===3?(fr?"Comparer":"Compare"):(fr?"Suite":"Next")} →</button>
   </div>
  </div>
 </dialog>
}
