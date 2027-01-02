import {useState,useEffect,useRef} from "react";
import {Link} from "react-router-dom";
import {INONARA_LOGO} from "../lib/brand";
import {useI18n} from "../i18n";
import Orb from "../components/Orb";
import {Pause,useStill} from "../components/Motion";

import {cities,country,title,role} from "../data/cities";

const fold=t=>t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f’' -]/g,"");
function Directory({fr,select,close}){
 const ref=useRef(null),[query,search]=useState(""),[cap,filter]=useState(false);
 const matches=cities.map((city,i)=>({city,i})).filter(({city})=>(!cap||city[4])&&fold([city[1],country(city,true),country(city,false)].join(" ")).includes(fold(query)))
  .sort((a,b)=>title(a.city,fr).localeCompare(title(b.city,fr),fr?"fr":"en"));
 useEffect(()=>{
  const el=ref.current,prev=document.body.style.overflow;
  el.showModal();document.body.style.overflow="hidden";
  return ()=>{el.close();document.body.style.overflow=prev};
 },[]);
 return <dialog className="city-directory" ref={ref} onCancel={close} aria-label={fr?"Villes d’Afrique et d’Asie":"African and Asian cities"}>
  <div className="city-head">
   <button type="button" className="float-right text-gold p-2" onClick={close}>{fr?"Fermer":"Close"} ×</button>
   <h2 className="font-serif text-3xl">{fr?"Villes d’Afrique et d’Asie":"Cities of Africa and Asia"}</h2>
   <input type="search" autoFocus aria-label={fr?"Ville ou pays":"City or country"} placeholder={fr?"Ville ou pays…":"City or country…"} value={query} onChange={e=>{search(e.target.value);ref.current.scrollTop=0}}/>
   <label><input type="checkbox" checked={cap} onChange={e=>{filter(e.target.checked);ref.current.scrollTop=0}}/> {fr?"Capitales uniquement":"Capitals only"}</label>
   <span role="status"> · {matches.length}</span>
  </div>
  <div className="city-results">{matches.map(({city,i})=><button type="button" key={i} onClick={()=>{select(i);close()}}>
   <small>{country(city,fr)} · {role(city,fr)}</small>
   <strong>{title(city,fr)}</strong><em>{city[fr?5:6]}</em>
  </button>)}</div>
  {!matches.length&&<p>{fr?"Aucun résultat. Essaie le nom du pays.":"No matches. Try the country name."}</p>}
  <p className="text-sm py-4">{fr?"Les sous-titres sont des créations d’INONARA. Les repères situent les villes approximativement. Les liens ouvrent les dossiers des pays.":"The taglines are written by INONARA. Locations are approximate. Links open country dossiers."}</p>
  <a className="underline" target="_blank" rel="noreferrer" href="https://population.un.org/wup/maps">UN · World Urbanization Prospects</a> · <a className="underline" target="_blank" rel="noreferrer" href="https://www.guineaecuatorialpress.com/noticias/decreto_ley_por_el_que_se_declara_la_ciudad_de_la_paz_djibloho_capital_de_la_republica_de_guinea_ecuatorial">Guinea Ecuatorial · 1/2026</a>
 </dialog>
}
export default function Inonara(){
 const {lang,setLang}=useI18n(),fr=lang==="fr",paused=useStill();
 const [index,select]=useState(0),[missing,fail]=useState(false);
 const [open,show]=useState(false),place=cities[index];
 const change=d=>select(i=>(i+cities.length+d)%cities.length);
 return <div className="ino-gate inonara-bg" data-testid="inonara-intro">
  <div className="inonara-map" aria-hidden="true"/>
  <div className="ino-bar">
   <Pause/>
   <div data-testid="inonara-lang">{["fr","en"].map(l=><button type="button" key={l} onClick={()=>setLang(l)} aria-pressed={lang===l} data-testid={"inonara-lang-"+l}>{l.toUpperCase()}</button>)}</div>
  </div>
  <div className="ino-stage">
   <div className="ino-brand">
    <h1>{missing?"INONARA":<img data-testid="inonara-logo" alt="INONARA" src={INONARA_LOGO} onError={()=>fail(true)}/>}</h1>
    <p data-testid="inonara-tagline">{fr?"Musée numérique des cultures humaines":"Digital museum of human cultures"}</p>
   </div>
   <div className="ino-earth">
    <Orb points={cities} choose={select} lon={place[3]} lat={place[2]} paused={paused} fr={fr}/>
    <div className="ino-picker">
     <button type="button" onClick={()=>change(-1)} aria-label={fr?"Lieu précédent":"Previous place"}>←</button>
     <div aria-live="polite"><Link key={index} aria-label={title(place,fr)+" · "+(fr?"Dossier du pays":"Country dossier")} to={["ID","MY","TR","JP","CN","KR","IQ","TJ","IN","PK","IR","NP","SA","HK","LK","AM","KG","UZ","TH","PH","QA","SG"].includes(place[0])?"/asia?country="+place[0]:"/country/"+(place[0]==="GA"?"gabon":place[0].toLowerCase())}>
      <span>{country(place,fr)} · {role(place,fr)}</span>
      <strong>{title(place,fr)} ↗</strong>
      <em>{place[fr?5:6]}</em>
     </Link></div>
     <button type="button" onClick={()=>change(1)} aria-label={fr?"Lieu suivant":"Next place"}>→</button>
    </div>
    <button type="button" className="cities-open" aria-haspopup="dialog" onClick={()=>show(true)}>{fr?"Rechercher parmi les "+cities.length+" villes":"Search "+cities.length+" cities"} ⌕</button>
    {open&&<Directory fr={fr} select={select} close={()=>show(false)}/>} 
   </div>
   <div className="ino-actions">
    <Link className="ino-enter" to="/worlds" data-testid="inonara-enter">{fr?"Entrer dans le musée":"Enter the museum"} <span>→</span></Link>
    <Link to="/afroatlas">{fr?"Explorer AfroAtlas":"Explore AfroAtlas"} ↗</Link>
   </div>
  </div>
 </div>;
}
