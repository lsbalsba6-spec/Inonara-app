import {useEffect,useState} from "react";
import {useLocation} from "react-router-dom";
import {useI18n} from "../i18n";
export function useStill(){
 const [still,update]=useState(()=>document.documentElement.dataset.motion==="off"||matchMedia("(prefers-reduced-motion: reduce)").matches);
 useEffect(()=>{
  const media=matchMedia("(prefers-reduced-motion: reduce)");
  function sync(){
   let saved=false;
   try{saved=localStorage.getItem("ino-pause")==="yes"}catch{}
   const value=media.matches||saved;
   document.documentElement.dataset.motion=value?"off":"on";update(value);
  }
  sync();media.addEventListener("change",sync);window.addEventListener("ino-motion",sync);
  return ()=>{media.removeEventListener("change",sync);window.removeEventListener("ino-motion",sync)};
 },[]);
 return still;
}
export function Pause(){
 const still=useStill(),fr=useI18n().lang==="fr";
 return <button type="button" className="ino-pause" aria-pressed={still} onClick={()=>{
   try{localStorage.setItem("ino-pause",still?"no":"yes")}catch{}
   window.dispatchEvent(new Event("ino-motion"));
 }} disabled={matchMedia("(prefers-reduced-motion: reduce)").matches}>
 {still?(fr?"Mouvement réduit":"Reduced motion"):(fr?"Ⅱ  Pause":"Ⅱ  Pause")}</button>;
}
export default function Motion(){
 const {pathname}=useLocation(),still=useStill();
 useEffect(()=>{
  if(still)return;
  const main=document.querySelector("main");
  const lead=main?.querySelector("h1");
  const intro=lead?.animate?.([{opacity:0,transform:"perspective(850px) rotateX(-15deg) translateY(18px)"},{opacity:1,transform:"none"}],{duration:570,easing:"ease-out"});
  const selector="main :is(a.museum-card,a.inonara-card,a.group,a.border,button.border,[data-testid='archive-figure'] > button)";
  let current;
  const clear=()=>{current?.style.removeProperty("--ix");current?.style.removeProperty("--iy");current=null};
  function tilt(e){
   if(e.pointerType!=="mouse")return;
   const node=e.target.closest?.(selector);
   if(current!==node)clear();
   if(!node||node.closest(".leaflet-container,dialog"))return;
   current=node;const r=node.getBoundingClientRect();
   node.style.setProperty("--ix",(e.clientX-r.left)/r.width*9-4.5+"deg");
   node.style.setProperty("--iy",4-(e.clientY-r.top)/r.height*8+"deg");
  }
  document.addEventListener("pointermove",tilt);window.addEventListener("blur",clear);
  return ()=>{intro?.cancel();clear();document.removeEventListener("pointermove",tilt);window.removeEventListener("blur",clear)};
 },[pathname,still]);
 return null;
}
