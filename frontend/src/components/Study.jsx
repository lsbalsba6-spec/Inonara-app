import {useState} from "react";
import {Link} from "react-router-dom";
import {useI18n} from "../i18n";
import {studies} from "../data/journeys";

const groups={
 people:["aka","garifuna","agadez","moore"],
 culture:["gnawa","kente","maloya","aka"],
 civilizations:["zimbabwe","kongo","aksum","mapungubwe"],
 diaspora:["moore","garifuna","maloya","morne"]
};
export default function Study({room,iso,collection,query}){
 const {lang}=useI18n(),fr=lang==="fr",l=fr?0:1;
 const [choice,select]=useState(null);
 const pool=collection?groups[collection].map(key=>studies.find(s=>s.id===key)).filter(Boolean):studies.filter(d=>iso?d.iso===iso:room&&d.room===room);
 const normalize=value=>value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
 const list=query?pool.filter(d=>normalize([...d.route,...d.name,...d.body,...d.ask,...d.answer].join(" ")).includes(normalize(query.trim()))):pool;
 const d=list.find(s=>s.id===choice)||list[0];
 if(!d)return null;
 return <section className="my-8 p-5 md:p-8 border border-gold/30 rounded-xl bg-[#21160f] text-bone" aria-label={fr?"À la loupe":"Closer look"}>
  <p className="overline text-gold">{fr?"À la loupe":"Closer look"}</p>
  {list.length>1&&<div className="flex flex-wrap gap-2 my-4">{list.map(s=><button type="button" key={s.id} aria-pressed={s===d} onClick={()=>select(s.id)} className={"px-4 py-3 rounded-full border border-gold/40 text-sm transition-colors hover:border-gold "+(s===d?"bg-gold text-black":"text-bone")}>{s.route[l]}</button>)}</div>}
  <article className="room-arrival max-w-3xl" key={d.name[0]} aria-live="polite">
   <p className="mt-4 text-gold">{d.route[l]}</p>
   <h2 className="font-serif text-3xl my-3">{d.name[l]}</h2>
   <p className="leading-relaxed">{d.body[l]}</p>
   <details className="my-4 border-y border-gold/20"><summary className="cursor-pointer text-gold py-4">{d.ask[l]}</summary>
    <p className="pb-5 leading-relaxed">{d.answer[l]}</p>
   </details>
   <div className="flex flex-wrap gap-4 text-sm leading-relaxed">
    {!iso&&d.iso&&<Link className="text-gold underline" to={d.to}>{fr?"Découvrir le pays":"Explore the country"} →</Link>}
    {room!==d.room&&!(collection==="people"&&d.room==="people")&&<Link className="text-gold underline" to={d.room==="people"?"/people":"/module/"+d.room}>{fr?"Explorer le thème":"Explore the theme"} →</Link>}
    {(d.sources||[[d.source,d.url]]).map(([name,url])=><a key={url} className="underline" href={url} target="_blank" rel="noreferrer">{name} ↗</a>)}
   </div>
  </article>
 </section>;
}
