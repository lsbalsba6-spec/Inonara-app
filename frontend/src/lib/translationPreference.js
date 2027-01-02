import {useSyncExternalStore} from "react";
const key="inonara.translation";
const listeners=new Set();
function read(){
 try{return window.localStorage.getItem(key)!=="off"}catch{return false}
}
let enabled=read();
function subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn)}
function update(value){
 enabled=value;
 listeners.forEach(fn=>fn());
}
if(typeof window!=="undefined")window.addEventListener("storage",e=>{if(e.key===key||e.key===null)update(read())});
export const mayTranslate=()=>enabled;
export const useTranslationPreference=()=>useSyncExternalStore(subscribe,mayTranslate,()=>false);
export function setTranslationPreference(value){
 update(value);
 try{window.localStorage.setItem(key,value?"on":"off")}catch{/* Keep the choice in this tab. */}
}
