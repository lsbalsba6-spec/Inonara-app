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
import places from "../data/asiaSelection.json";
import {COUNTRY_PLACES} from "../data/thematicPlaces";

export default function Asia(){
 const {lang,setLang}=useI18n(),fr=lang==="fr";
 const names=new Intl.DisplayNames([lang],{type:"region"});
 const [params,change]=useSearchParams();
 const code=params.get("country")||"IN";
 const choose=country=>{search("");change({country})};
 const [query,search]=useState("");
 const fold=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
 const entries=places.filter(p=>fold([names.of(p.code),p.en,p.bodyEn,p.fr,p.body,p.source,...cityPoints(p.code).flatMap(c=>[c.name.fr,c.name.en])].join(" ")).includes(fold(query.trim()))).sort((a,b)=>names.of(a.code).localeCompare(names.of(b.code),lang));
 const current=entries.find(p=>p.code===code)||entries[0];
 const group=routes.find(r=>r[2].includes(current?.code))||routes[2];
 return <div className="min-h-screen bg-[#101e1a] text-bone px-5 py-10 sm:px-12">
 <div className="max-w-6xl mx-auto">
 <nav className="flex justify-between text-gold mb-14"><Link to="/worlds">← INONARA</Link><button onClick={()=>setLang(fr?"en":"fr")}>{fr?"English":"Français"}</button></nav>
 <p className="overline">{places.length}{fr?" escales · 4 parcours":" stops · 4 tours"}</p>
 <h1 className="font-serif text-6xl sm:text-8xl my-5">Asia Atlas</h1>
 <p className="max-w-2xl text-lg">{fr?"Des cours du Deccan aux commerces de Hong Kong, des récits de présences africaines et de liens avec l’Afrique. Les villes situent le territoire. Seules les étapes attestées sont mentionnées dans les textes.":"From the courts of the Deccan to Hong Kong shops, explore African lives and connections with Africa. Cities provide geographical context. The text identifies documented locations."}</p>
 <nav className="flex flex-wrap gap-2 mt-6" aria-label={fr?"Parcours":"Tours"}>{routes.map(r=><button type="button" key={r[1]} className="border border-gold/40 rounded-full px-4 py-2 text-gold" onClick={()=>choose(r[2][0])}>{r[fr?0:1]} · {r[2].length}</button>)}</nav>
 <div className="grid grid-cols-1 lg:grid-cols-[16rem_minmax(0,1fr)] gap-8 mt-10">
 <section className="min-w-0"><label>{fr?"Chercher un lieu, une personne":"Find a place or person"}<input type="search" className="block w-full mt-2 mb-4 p-3 bg-black/20 border border-gold/40 rounded" value={query} onChange={e=>search(e.target.value)}/></label>
 <div className="flex gap-2 overflow-auto lg:flex-col lg:max-h-[34rem]">{entries.map(p=><button className={"p-3 rounded text-left shrink-0 "+(p===current?"bg-gold text-black":"border border-bone/15")} key={p.code} aria-pressed={p===current} onClick={()=>choose(p.code)}>{names.of(p.code)}</button>)}</div></section>
 {current?<article className="min-w-0"><p className="overline text-gold">{names.of(current.code)}</p>
 <h2 aria-live="polite" className="font-serif text-4xl my-5">{fr?current.fr:current.en}</h2>
 <p className="leading-8 mb-4">{fr?current.body:current.bodyEn}</p>
 <a className="block underline text-gold mb-6" target="_blank" rel="noreferrer" href={current.url}>{current.source} ↗</a>
 <div className="mb-6"><p className="text-sm text-gold">{group[fr?0:1]}</p><div className="flex gap-x-4 gap-y-2 flex-wrap mt-2">{group[2].map(k=><button key={k} type="button" onClick={()=>choose(k)} className={k===current.code?"text-gold underline":"text-bone"}>{names.of(k)}</button>)}</div></div>
 <CountryShapeMap key={current.code} dossier={{iso2:current.code,name:names.of(current.code)}} places={current.code==="IN"?COUNTRY_PLACES.IN:cityPoints(current.code)} compact/>
 <div className="flex flex-wrap my-6 gap-6 text-gold underline"><Link to={"/country/"+current.code.toLowerCase()}>{fr?"Fiche du territoire":"Territory profile"} →</Link>{atlas[current.code]&&<Link to={"/culture?country="+current.code}>Archives →</Link>}</div></article>:<p role="status">{fr?"Aucune escale trouvée.":"No matching stops."}</p>}
 </div></div></div>
}
