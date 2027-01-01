import {Link} from "react-router-dom";
import {useI18n} from "../i18n";
import records from "../data/diasporaIndex.json";
import readings from "../data/documentReadings.json";

export default function RelatedReading({code}){
 const {lang}=useI18n(),fr=lang==="fr";
 const related=Object.entries(records).filter(([,v])=>code&&v.code===code&&!v.origins);
 const item=readings[code];
 if(!item&&!related.length)return null;
 return <aside className="rounded-xl my-6 border border-gold/30 p-5 text-bone" lang={lang}>
   {item&&<>
     <p className="overline text-gold">{fr?"Lecture documentaire":"Documentary reading"}</p>
     <h3 className="font-serif text-3xl mt-3">{item[lang]}</h3>
     <p className="my-4 leading-relaxed">{fr?item.body:item.bodyEn}</p>
     <a className="text-gold underline break-words" href={item.url} target="_blank" rel="noopener noreferrer">{item.source} ↗</a>
   </>}
   {related.length>0&&<><p className="overline">{fr?"Fiches associées":"Related profiles"}</p>
     {related.map(([id,v])=><Link key={id} className="block text-gold underline py-2" to={"/diaspora/"+id}>{v[lang]||v.en} →</Link>)}</>}
 </aside>;
}
