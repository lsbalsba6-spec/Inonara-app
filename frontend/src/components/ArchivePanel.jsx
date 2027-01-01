import RelatedReading from "./RelatedReading";
import {useI18n} from "../i18n";
import React, {lazy, Suspense, useState} from "react";
import {Link, useSearchParams} from "react-router-dom";
import index from "../data/atlasIndex.json";

class ArchiveBoundary extends React.Component {
 state={error:false};
 static getDerivedStateFromError(){return {error:true}}
 render(){
  if(!this.state.error)return this.props.children;
  return <p role="alert" className="my-4">{this.props.fr?"Archives indisponibles. ":"Archives unavailable. "}<button type="button" className="text-gold underline" onClick={()=>window.location.reload()}>{this.props.fr?"Recharger la page":"Reload this page"}</button></p>
 }
}
const sections = {
  africa: lazy(() => import("./CountryArchive").then(async m => {
    const data = (await import("../data/atlasAfrica.json")).default;
    return {default: props => <m.default {...props} data={data}/>};
  })),
  world: lazy(() => import("./CountryArchive").then(async m => {
    const data = (await import("../data/atlasWorld.json")).default;
    return {default: props => <m.default {...props} data={data}/>};
  }))
};
export default function ArchivePanel({iso,compact=false}){
  const {lang}=useI18n(),fr=lang==="fr";
  const regions=new Intl.DisplayNames([lang],{type:"region"});
  const name=code=>regions.of(code);
  const groups=fr?["Afrique","Autres territoires d’Afrique","Diasporas et mobilités dans le monde"]:["Africa","Other African territories","Diasporas and mobility worldwide"];
  const sorted=Object.keys(index).sort((a,b)=>name(a).localeCompare(name(b),lang));
  const [params,setParams]=useSearchParams();
  const [open,setOpen]=useState(false);
  const term=params.get("archive")??params.get("q")??"";
  const raw=compact?iso:params.get("country");
  const code=sorted.includes(raw)?raw:compact?null:"GA";
  if(!code)return compact&&iso?<><RelatedReading code={iso}/><p className="rounded-xl border border-gold/30 p-4 my-6 text-bone/85">{fr?"Aucune archive locale indexée pour ce territoire. Cette lacune documentaire ne permet pas de conclure à l’absence de communautés afro-descendantes.":"No local archive records indexed for this territory. A gap in documentation cannot establish the absence of African-descended communities."} <Link className="text-gold underline" to="/diaspora">{fr?"Parcourir les diasporas":"Explore diasporas"} →</Link></p></>:null;
  const [group,docs,language,stats]=index[code];
  const Panel=group===2?sections.world:sections.africa;
  if(compact)return <section lang={lang}><RelatedReading code={code}/><Link to={"/culture?country="+code} lang={lang} className="block my-8 border border-gold/40 rounded-xl p-5 hover:bg-gold/10">
    <span className="overline">Archives · {name(code)}</span>
    <span className="block my-2 text-bone">{docs} {fr?"notices et références":"records and references"} · {language} {fr?"points de langue":"linguistic features"} · {stats} {fr?"séries statistiques":"statistical series"}</span>
    <span className="text-gold">{fr?"Consulter les archives":"Explore archives"} →</span></Link>
    <button type="button" className="rounded-full px-4 py-2 mb-4 text-gold border border-gold/50" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?(fr?"Replier":"Collapse"):(fr?"Lire les archives sur cette page":"Read archives on this page")}</button>
    {open&&<ArchiveBoundary fr={fr} key={lang+code}><Suspense fallback={<p role="status">…</p>}><Panel key={lang+code} code={code} fr={fr} name={name} term=""/></Suspense></ArchiveBoundary>}</section>;
  return <section className="my-12 rounded-2xl border border-gold/30 bg-gold/[0.03] p-4 md:p-8 text-bone" lang={lang} aria-label={fr?"Archives par pays":"Country archives"}>
    <h2 className="font-serif text-4xl mb-3">{fr?"Archives par pays":"Country archives"}</h2>
    <p className="mb-5 text-bone/80">{fr?"Choisissez un pays pour explorer les collections. Dans le monde, certaines fiches documentent uniquement les migrations ou l’asile. Ces chiffres ne permettent pas de recenser une diaspora.":"Select a country. Some records cover migration or asylum only. These statistics cannot establish the size of a diaspora."}</p>
    <div className="grid gap-3 md:grid-cols-2">
      <label>{fr?"Pays ou territoire":"Country or territory"}<select className="block mt-1 w-full bg-[#281b12] rounded-lg p-3 border border-gold/40" value={code}
       onChange={e=>{const next=new URLSearchParams(params);next.set("country",e.target.value);setParams(next)}}>
       {groups.map((label,i)=><optgroup key={label} label={label}>{sorted.filter(k=>index[k][0]===i).map(k=><option key={k} value={k}>{name(k)}</option>)}</optgroup>)}</select></label>
      <label>{fr?"Rechercher dans les archives de ce pays":"Search this country’s archives"}<input type="search" className="block mt-1 w-full bg-[#281b12] rounded-lg p-3 border border-gold/40" placeholder={fr?"Nom, lieu, instrument, année…":"Name, place, instrument, year…"} value={term} onChange={e=>{const next=new URLSearchParams(params);next.set("archive",e.target.value);setParams(next,{replace:true})}}/></label>
    </div>
    {<RelatedReading code={code}/>}
    <ArchiveBoundary fr={fr} key={lang+code}><Suspense fallback={<p role="status">{fr?"Ouverture des archives…":"Opening archives…"}</p>}><Panel fr={fr} key={lang+":"+code+":"+term} code={code} name={name} term={term}/></Suspense></ArchiveBoundary>
  </section>;
}