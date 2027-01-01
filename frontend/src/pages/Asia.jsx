import {useState} from "react";
import {Link} from "react-router-dom";
import {useI18n} from "../i18n";
import CountryShapeMap from "../components/CountryShapeMap";
import places from "../data/asiaSelection.json";
import {COUNTRY_PLACES} from "../data/thematicPlaces";

export default function Asia(){
 const {lang,setLang}=useI18n(),fr=lang==="fr";
 const names=new Intl.DisplayNames([lang],{type:"region"});
 const [code,choose]=useState("IN");
 const [query,search]=useState("");
 const fold=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
 const entries=places.filter(p=>fold([names.of(p.code),p.en,p.bodyEn,p.fr,p.body,p.source].join(" ")).includes(fold(query.trim()))).sort((a,b)=>names.of(a.code).localeCompare(names.of(b.code),lang));
 const current=entries.find(p=>p.code===code)||entries[0];
 return <div className="min-h-screen bg-[#101e1a] text-bone px-5 py-10 sm:px-12">
 <div className="max-w-6xl mx-auto">
 <nav className="flex justify-between text-gold mb-14"><Link to="/worlds">← INONARA</Link><button onClick={()=>setLang(fr?"en":"fr")}>{fr?"English":"Français"}</button></nav>
 <p className="overline">{fr?"Première sélection · 9 escales":"First selection · 9 stops"}</p>
 <h1 className="font-serif text-6xl sm:text-8xl my-5">Asia Atlas</h1>
 <p className="max-w-2xl text-lg">{fr?"Des cours du Deccan aux commerces de Hong Kong, neuf récits de présences africaines en Asie. Chaque escale ouvre un document et une carte.":"From the courts of the Deccan to Hong Kong shops, nine accounts of African lives in Asia. Each stop opens a document and a map."}</p>
 <div className="grid lg:grid-cols-[16rem_1fr] gap-8 mt-10">
 <section><label>{fr?"Chercher un lieu, une personne":"Find a place or person"}<input type="search" className="block w-full mt-2 mb-4 p-3 bg-black/20 border border-gold/40 rounded" value={query} onChange={e=>search(e.target.value)}/></label>
 <div className="flex gap-2 overflow-auto lg:flex-col">{entries.map(p=><button className={"p-3 rounded text-left shrink-0 "+(p===current?"bg-gold text-black":"border border-bone/15")} key={p.code} aria-pressed={p===current} onClick={()=>choose(p.code)}>{names.of(p.code)}</button>)}</div></section>
 {current?<article className="min-w-0"><p className="overline text-gold">{names.of(current.code)}</p>
 <h2 aria-live="polite" className="font-serif text-4xl my-5">{fr?current.fr:current.en}</h2>
 <p className="leading-8 mb-4">{fr?current.body:current.bodyEn}</p>
 <a className="block underline text-gold mb-6" target="_blank" rel="noreferrer" href={current.url}>{current.source} ↗</a>
 <CountryShapeMap dossier={{iso2:current.code,name:names.of(current.code)}} places={COUNTRY_PLACES[current.code]||[]} compact/>
 <div className="flex flex-wrap my-6 gap-6 text-gold underline"><Link to={"/country/"+current.code.toLowerCase()}>{fr?"Fiche du territoire":"Territory profile"} →</Link><Link to={"/culture?country="+current.code}>{fr?"Archives":"Archives"} →</Link></div></article>:<p role="status">{fr?"Aucune escale trouvée.":"No matching stops."}</p>}
 </div></div></div>
}
