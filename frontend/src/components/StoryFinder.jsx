import {useState} from "react";
import {useSearchParams} from "react-router-dom";
import stories from "../data/archiveStories.json";
const fold=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
export default function StoryFinder({lang,query}){
 const [params,change]=useSearchParams();
 const [expanded,setExpanded]=useState(false);
 const fr=lang==="fr",needle=fold(query.trim());
 const names=new Intl.DisplayNames([lang],{type:"region"});
 const hits=Object.entries(stories).filter(([code,v])=>!needle||fold([...v.fr,...v.en,names.of(code)].join(" ")).includes(needle)).sort(([a],[b])=>names.of(a).localeCompare(names.of(b),lang));
 function show(code){
   const next=new URLSearchParams(params);
   next.set("country",code);next.set("archive","");change(next);
   requestAnimationFrame(()=>document.getElementById("country-archives")?.focus());
 }
 return <section className="mt-5 rounded-xl border border-gold/30 px-5 py-3 text-bone">
  <button className="text-left w-full py-2" type="button" aria-expanded={!!needle||expanded} onClick={()=>setExpanded(!expanded)} disabled={!!needle}>
   <span role="status">{fr?"Récits d’archives · Tous les pays":"Archive stories · All countries"} ({hits.length})</span> {!needle&&(expanded?"−":"+")}
  </button>
  {(needle||expanded)&&<div className="grid sm:grid-cols-2 gap-3 max-h-80 overflow-auto">
  {hits.map(([code,v])=><button className="text-left p-3 hover:bg-gold/10 border-t border-gold/30" key={code} type="button" onClick={()=>show(code)}><span className="text-gold">{names.of(code)} → </span>{v[lang][0]}</button>)}
  </div>}
 </section>;
}