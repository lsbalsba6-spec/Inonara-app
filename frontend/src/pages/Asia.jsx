import {useSearchParams} from "react-router-dom";
import {cities,title} from "../data/cities";
import atlas from "../data/atlasIndex.json";
const cityPoints=code=>cities.filter(c=>c[0]===code).map(c=>({id:"guide-"+c[1],lat:c[2],lon:c[3],name:{fr:title(c,true),en:title(c,false)},kind:c[4]?"capital":"city"}));
const routes=[
 ["Commerce et ports","Trade and ports",["CN","HK","TH","IQ","IR"]],
 ["Études et métiers","Study and work",["MY","PH","AM","KG","TJ","NP"]],
 ["Mémoire et pouvoir","Memory and power",["IN","JP","QA","SA"]],
 ["Voix et sociabilités","Voices and community",["TR","PK","KR","SG","LK"]]
];
import {useState} from "react";
import {Link} from "react-router-dom";
import {useI18n} from "../i18n";
import CountryShapeMap from "../components/CountryShapeMap";
import connections from "../data/asiaSelection.json";
import {COUNTRY_PLACES} from "../data/thematicPlaces";

import asiaAtlas from "../data/asiaAtlas.json";
const {history:societies, migrations}=asiaAtlas;

const sections=[
 ["history","Peuples et territoires","Peoples and places",societies],
 ["diasporas","Diasporas asiatiques","Asian diasporas",migrations],
 ["connections","Regards croisés · Afrique et Asie","Encounters · Africa and Asia",connections]
];

export default function Asia(){
 const {lang,setLang}=useI18n(),fr=lang==="fr";
 const names=new Intl.DisplayNames([lang],{type:"region"});
 const [params,change]=useSearchParams();
 const [section,,,places]=sections.find(row=>row[0]===params.get("section"))||sections[0];
 const shared=section==="connections", home=section==="history";
 const code=params.get("country")?.toUpperCase()||places[0].code;
 const choose=country=>{search("");change({section,country})};
 const [query,search]=useState("");
 const fold=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
 const entries=places.filter(p=>fold([names.of(p.code),p.origin&&names.of(p.origin),p.en,p.bodyEn,p.fr,p.body,p.source,...cityPoints(p.code).flatMap(c=>[c.name.fr,c.name.en])].join(" ")).includes(fold(query.trim()))).sort((a,b)=>names.of(a.code).localeCompare(names.of(b.code),lang));
 const current=entries.find(p=>p.code===code)||entries[0];
 const group=routes.find(r=>r[2].includes(current?.code))||routes[2];
 return <div className="min-h-screen bg-[#101e1a] text-bone px-5 py-10 sm:px-12">
 <div className="max-w-6xl mx-auto">
 <nav className="flex justify-between text-gold mb-14"><Link to="/worlds">← INONARA</Link><button onClick={()=>setLang(fr?"en":"fr")}>{fr?"English":"Français"}</button></nav>
 <p className="overline">{fr?"INONARA · Asie":"INONARA · Asia"}</p>
 <h1 className="font-serif text-6xl sm:text-8xl my-5">Asia Atlas</h1>
 <p className="max-w-2xl text-lg">{fr?"Des premiers peuplements aux sociétés d’aujourd’hui, explorez l’Asie par ses habitants, puis suivez leurs migrations à travers le monde.":"Explore Asia through its people, from early settlement to contemporary societies, then trace their migrations around the world."}</p>
 <nav className="flex flex-wrap gap-2 my-6" aria-label="Asia Atlas">{sections.map(([key,f,e,items])=><button type="button" aria-pressed={section===key} key={key} className={"rounded-full px-4 py-2 "+(section===key?"bg-gold text-black":"border border-gold/40 text-gold")} onClick={()=>{search("");change({section:key})}}>{fr?f:e} · {items.length}</button>)}</nav>
 {home?<details className="border-y border-gold/30 py-4 max-w-3xl"><summary className="cursor-pointer text-gold">{fr?"Avant les frontières · Comment lire ces histoires ?":"Before borders · How to read these histories"}</summary>
 <p className="mt-4 leading-7">{fr?"Homo sapiens apparaît en Afrique il y a environ 300 000 ans. D’autres espèces humaines vivaient déjà en Asie. Les noms de pays actuels servent à localiser les sites. Pour chaque territoire, cette première sélection éclaire un moment de son histoire.":"Homo sapiens emerged in Africa around 300,000 years ago. Other human species already lived in Asia. Present-day names help locate sites. This first selection explores one moment in each territory’s history."}</p>
 <a href="https://humanorigins.si.edu/evidence/human-fossils/species/homo-sapiens" target="_blank" rel="noreferrer" className="underline text-gold">Smithsonian · Homo sapiens ↗</a></details>:shared?<p>{fr?"Ces récits de présences africaines en Asie sont partagés avec Afro Atlas.":"These stories of African lives in Asia are shared with Afro Atlas."} <Link className="text-gold underline" to="/afroatlas">Afro Atlas →</Link></p>:<p>{fr?"Choisissez un pays d’accueil pour découvrir une histoire de migration. La carte situe la destination.":"Choose a destination to explore a migration story. The map shows the destination."}</p>}
 {shared&&<nav className="flex flex-wrap gap-2 mt-6" aria-label={fr?"Parcours":"Tours"}>{routes.map(r=><button type="button" key={r[1]} className="border border-gold/40 rounded-full px-4 py-2 text-gold" onClick={()=>choose(r[2][0])}>{r[fr?0:1]} · {r[2].length}</button>)}</nav>}
 <div className="grid grid-cols-1 lg:grid-cols-[16rem_minmax(0,1fr)] gap-8 mt-10">
 <section className="min-w-0"><label>{fr?"Chercher un lieu, une personne":"Find a place or person"}<input type="search" className="block w-full mt-2 mb-4 p-3 bg-black/20 border border-gold/40 rounded" value={query} onChange={e=>search(e.target.value)}/></label>
 <div className="flex gap-2 overflow-auto lg:flex-col lg:max-h-[34rem]">{entries.map(p=><button className={"p-3 rounded text-left shrink-0 "+(p===current?"bg-gold text-black":"border border-bone/15")} key={p.code} aria-pressed={p===current} onClick={()=>choose(p.code)}>{names.of(p.code)}</button>)}</div></section>
 {current?<article className="min-w-0"><p className="overline text-gold">{names.of(current.code)}</p>
 <h2 aria-live="polite" className="font-serif text-4xl my-5">{fr?current.fr:current.en}</h2>
 <p className="leading-8 mb-4 whitespace-pre-line">{fr?current.body:current.bodyEn}</p>
 <a className="block underline text-gold mb-6" target="_blank" rel="noreferrer" href={current.url}>{current.source} ↗</a>
 {current.extra&&<a className="block underline text-gold mb-6" target="_blank" rel="noreferrer" href={current.extra.url}>{current.extra.source} ↗</a>}
 {shared&&<div className="mb-6"><p className="text-sm text-gold">{group[fr?0:1]}</p><div className="flex gap-x-4 gap-y-2 flex-wrap mt-2">{group[2].map(k=><button key={k} type="button" onClick={()=>choose(k)} className={k===current.code?"text-gold underline":"text-bone"}>{names.of(k)}</button>)}</div></div>}
 <div className="flex flex-wrap gap-4 mb-5 text-gold underline">
 {home&&["IN","PK"].includes(current.code)&&<button onClick={()=>choose(current.code==="IN"?"PK":"IN")}>{fr?"Civilisation de l’Indus":"Indus civilisation"} · {current.code==="IN"?"Mohenjo Daro":"Dholavira"} →</button>}
 {home&&migrations.filter(m=>m.origin===current.code||m.code===current.code).map(m=><button key={m.code} onClick={()=>{search("");change({section:"diasporas",country:m.code})}}>{fr?m.fr:m.en} →</button>)}
 {!home&&<button onClick={()=>{search("");change({section:"history",country:current.origin||current.code})}}>Asia Atlas · {names.of(current.origin||current.code)} →</button>}
 </div>
 <CountryShapeMap key={current.code} dossier={{iso2:current.code,name:names.of(current.code)}} places={shared&&current.code==="IN"?COUNTRY_PLACES.IN:cityPoints(current.code)} compact/>
 {shared&&<div className="flex flex-wrap my-6 gap-6 text-gold underline"><Link to={"/country/"+current.code.toLowerCase()}>{fr?"Afro Atlas · Fiche du territoire":"Afro Atlas · Territory profile"} →</Link>{atlas[current.code]&&<Link to={"/culture?country="+current.code}>Archives →</Link>}</div>}</article>:<p role="status">{fr?"Aucune escale trouvée.":"No matching stops."}</p>}
 </div></div></div>
}
