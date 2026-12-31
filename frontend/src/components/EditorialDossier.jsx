import {placePhoto} from "../data/placePhotos";
import { useState, useEffect } from "react";
import ArchiveFigure from "./ArchiveFigure";
import { MUSEUM_PHOTOS, RESEARCH_POINTS } from "../data/museumVisuals";
import ThematicMap from "./ThematicMap";
import { Link } from "react-router-dom";
import { useI18n } from "../i18n";
import { DOSSIERS } from "../data/editorialDossiers";
const archiveImages={
 "CM":{"src":"https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8a/Sultanat_de_Foumban.JPG/1280px-Sultanat_de_Foumban.JPG","page":"https://commons.wikimedia.org/wiki/File:Sultanat_de_Foumban.JPG","caption":"Palais du sultan de Foumban, Cameroun — Njiderma, photographie publiée sur Wikimedia Commons","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0/"},
 "CG":{"src":"https://upload.wikimedia.org/wikipedia/commons/3/3b/Site_de_la_route_des_esclaves_st%C3%A8le_de_Loango_01.jpg","page":"https://commons.wikimedia.org/wiki/File:Site_de_la_route_des_esclaves_st%C3%A8le_de_Loango_01.jpg","caption":"Monument mémoriel de Loango, République du Congo — Detsed1 (2024)","license":"CC0 1.0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/"},
 "CD":{"src":"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/da/Planche_de_m%C3%A9moire_(lukasa).jpg/500px-Planche_de_m%C3%A9moire_(lukasa).jpg","page":"https://commons.wikimedia.org/wiki/File:Planche_de_m%C3%A9moire_(lukasa).jpg","caption":"Planche de mémoire (lukasa), tradition luba — photographie Zythème, Wikimedia Commons","license":"CC0 1.0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/"},
 "AO":{"src":"https://upload.wikimedia.org/wikipedia/commons/9/99/Christening_of_Njinga.png","page":"https://commons.wikimedia.org/wiki/File:Christening_of_Njinga.png","caption":"Baptême de Njinga à Luanda, illustration publiée en 1687 par Giovanni Antonio Cavazzi. Représentation historique, non photographie de l’événement.","license":"Domaine public","licenseUrl":"https://creativecommons.org/publicdomain/mark/1.0/"},
 "GQ":{"src":"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/17/Santa_Isabel_Malabo_20131224_140118.jpg/500px-Santa_Isabel_Malabo_20131224_140118.jpg","page":"https://commons.wikimedia.org/wiki/File:Santa_Isabel_Malabo_20131224_140118.jpg","caption":"Cathédrale Santa Isabel, Malabo, Bioko — Denis Barthel, 24 décembre 2013","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0/"},
 "vili":{"src":"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3f/Nkisi_Vili_Loango_Coast_III_C_531_Berlin_Beyond_Compare_03052018_3.jpg/960px-Nkisi_Vili_Loango_Coast_III_C_531_Berlin_Beyond_Compare_03052018_3.jpg","page":"https://commons.wikimedia.org/wiki/File:Nkisi_Vili_Loango_Coast_III_C_531_Berlin_Beyond_Compare_03052018_3.jpg","caption":"Nkisi vili de la côte de Loango, XIXe siècle, inventaire III C 531, Ethnologisches Museum de Berlin — Vassil, photographie 2018","license":"CC0 1.0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/"},
 "njinga-mbandi":{"src":"https://upload.wikimedia.org/wikipedia/commons/9/99/Christening_of_Njinga.png","page":"https://commons.wikimedia.org/wiki/File:Christening_of_Njinga.png","caption":"Baptême de Njinga à Luanda, illustration publiée en 1687 par Giovanni Antonio Cavazzi. Représentation historique, non photographie de l’événement.","license":"Domaine public","licenseUrl":"https://creativecommons.org/publicdomain/mark/1.0/"},

 GA:{src:"https://upload.wikimedia.org/wikipedia/commons/d/d0/Gabon_banner_Lop%C3%A9_National_Park.jpg",page:"https://commons.wikimedia.org/wiki/File:Gabon_banner_Lop%C3%A9_National_Park.jpg",caption:"Panorama du parc national de la Lopé — FX, adaptation Jjtkk",license:"CC BY 2.0",licenseUrl:"https://creativecommons.org/licenses/by/2.0/"},
 mali:{src:"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ea/Catalan_Atlas_BNF_Sheet_6_Mansa_Musa.jpg/1280px-Catalan_Atlas_BNF_Sheet_6_Mansa_Musa.jpg",page:"https://commons.wikimedia.org/wiki/File:Catalan_Atlas_BNF_Sheet_6_Mansa_Musa.jpg",caption:"Mansa Musa dans l’Atlas catalan (1375), détail — Bibliothèque nationale de France",license:"Domaine public",licenseUrl:"https://creativecommons.org/publicdomain/mark/1.0/"},
 "rosa-parks":{src:"https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/Rosaparks_fingerprints.jpg/500px-Rosaparks_fingerprints.jpg",page:"https://commons.wikimedia.org/wiki/File:Rosaparks_fingerprints.jpg",caption:"Fiche d’empreintes de Rosa Parks, 1955 — National Archives, NAID 641627",license:"Domaine public (États-Unis)",licenseUrl:"https://creativecommons.org/publicdomain/mark/1.0/"}
};
archiveImages["lope-story"]=archiveImages.GA;
archiveImages["parks-story"]=archiveImages["rosa-parks"];
archiveImages["mansa-story"]=archiveImages.mali;
const englishCaptions={
  "CM": "Sultan’s palace in Foumban, Cameroon — photograph by Njiderma, Wikimedia Commons",
  "CG": "Loango memorial, Republic of the Congo — Detsed1 (2024)",
  "CD": "Luba memory board (lukasa) — photograph by Zythème, Wikimedia Commons",
  "AO": "Njinga’s baptism in Luanda, illustrated in a work published by Giovanni Antonio Cavazzi in 1687. An artist’s interpretation of the event.",
  "GQ": "Santa Isabel Cathedral, Malabo, Bioko — Denis Barthel, 24 December 2013",
  "valongo": "Remains of Valongo Wharf, Rio de Janeiro",
  "capoeira": "Capoeira circle in Salvador, Bahia, 20 November 2019",
  "jazz": "Louis Armstrong in concert in Amsterdam, 7 February 1959",
  "great": "The Arthur family in Chicago, 30 August 1920"
};
const CHAPTER_PHOTOS={BR:{0:"valongo",2:"capoeira"},US:{2:"great",4:"jazz"},"african-american":{1:"great",2:"jazz"},"great-migration-story":{1:"great"}};
function RichText({text}){
 return text.split(/(\[[^\]]+\]\((?:https:\/\/|\/)[^)]+\)|\*\*[^*]+\*\*)/g).map((part,i)=>{
  const m=part.match(/^\[([^\]]+)\]\(((?:https:\/\/|\/)[^)]+)\)$/);
  if(m&&m[2].startsWith("https://"))return <a key={i} href={m[2]} target="_blank" rel="noreferrer" className="font-semibold text-gold underline underline-offset-4">{m[1]}</a>;
  if(part.startsWith("**")&&part.endsWith("**"))return <strong key={i} className="font-semibold text-gold">{part.slice(2,-2)}</strong>;
  return m?<Link key={i} to={m[2]} className="font-semibold text-gold underline underline-offset-4 hover:text-bone">{m[1]}</Link>:part;
 });
}
function ReferenceList({refs}){
 return <ol className="space-y-4 mt-4">{refs.map(([label,url,meta])=><li key={url} className="border-l border-gold/25 pl-3">
  {meta?<><p className="text-xs uppercase tracking-wider text-gold/80">{meta[0]}</p><a href={url} target="_blank" rel="noreferrer" className="block text-bone/90 font-medium underline underline-offset-4 hover:text-gold">{meta[2]}</a><p className="text-xs leading-relaxed text-bone/65 mt-1">{meta[1]} · {meta[3]}{meta[4]?" · "+meta[4]:""}</p></>:<a href={url} target="_blank" rel="noreferrer" className="underline underline-offset-4">{label}</a>}
 </li>)}</ol>
}
// Each stop combines an ISO country code with a zero-based chapter index.
const dialogues = [
 ["DZ0","SO0","Quels indices permettent de distinguer la faune d’un paysage des animaux que les artistes ont choisi de représenter ?","How can we distinguish the animals that lived in a landscape from those artists chose to depict?"],
 ["BF0","SZ0","Quelles traces permettent de distinguer la production de métal de la collecte de pigments ?","What evidence distinguishes metal production from pigment gathering?"],
 ["BI0","RW0","Comment raconter une cour royale à travers le son d’un tambour ou la reconstitution d’un palais ?","How can a drum’s sound or a reconstructed palace tell the story of a royal court?"],
 ["KM1","CI0","Que révèle un plan de ville sur les familles qui y vivent ? Quelles relations restent invisibles ?","What can a city plan tell us about the families living there? Which relationships remain invisible?"],
 ["DJ0","NA1","Où va l’eau quand elle quitte le lac ? Comment arrive-t-elle sur les dunes ?","Where does water go when it leaves the lake? How does it reach the dunes?"],
 ["EG1","SD0","Quels repères du paysage aident à situer les temples et les sépultures ?","Which landmarks help locate temples and burial sites?"],
 ["ER1","LY0","Du quai à l’intérieur des terres, quelles étapes du transport peut-on documenter ?","From the waterfront to the hinterland, which stages of transport can we document?"],
 ["ET0","ZM1","Pourquoi un assemblage en bois peut-il traverser les millénaires ? Compare ses conditions de conservation à celles des stèles.","How can joined timbers survive for millennia? Compare their preservation with that of stone stelae."],
 ["GN0","LR1","Que change le fait d’observer une montagne de bas en haut, puis une forêt du sol à la canopée ?","How does the scale change when we look up a mountain and then from forest floor to canopy?"],
 ["GW1","MU1","Comment un mémorial et un lieu de refuge transmettent-ils la mémoire de l’esclavage ?","How do a memorial and a place of refuge preserve memories of slavery?"],
 ["LS0","MG0","Comment la hauteur d’un site sert-elle la défense ou la mémoire du pouvoir royal ?","How can high ground support defence or preserve memories of royal power?"],
 ["MW0","NG1","Que perd-on si l’on regarde une peinture ou une sculpture sans voir le lieu où elle se trouve ?","What do we miss when we see a painting or sculpture without its surroundings?"],
 ["ML0","NE0","Comment les crues et les échanges caravaniers ont-ils influencé le choix des lieux où bâtir ?","How did floods and caravan trade influence where people built their homes?"],
 ["MR1","MA1","Du quartier à la route caravanière, à quelle échelle peut-on comprendre un ksar ?","From a neighbourhood to a caravan route, at what scale can we understand a ksar?"],
 ["SC0","SS1","Où tracer la limite entre terre et eau autour d’une lagune et dans une plaine inondable ?","Where would you draw the line between land and water around a lagoon and on a floodplain?"],
 ["TN1","UG0","Quels espaces découvre-t-on en partant de la mosquée de Tunis ou du tombeau royal de Kasubi ?","Which spaces come into view when you start at the mosque in Tunis or the royal tombs at Kasubi?"]
];

function PairedReading({id,fr,launch=false}){
 const [Journey,setJourney]=useState(null);
 const [status,setStatus]=useState("");
 const row=dialogues.find(([a,b])=>a.slice(0,2)===id||b.slice(0,2)===id);
 if(!row)return null;
 const [a,b,question,questionEn]=row;
 const stops=a.startsWith(id)?[a,b]:[b,a];
 const lang=fr?"fr":"en";
 const names=typeof Intl.DisplayNames==="function"?new Intl.DisplayNames([lang],{type:"region"}):null;
 const cards=stops.map(stop=>{
   const iso=stop.slice(0,2), index=Number(stop[2]);
   const dossier=DOSSIERS[iso];
   const place=dossier?.points?.[index]?.name?.[lang];
   const chapter=dossier?.chapters?.[index];
   if(!place||!chapter)return null;
   return {iso,dossier,place,chapter,country:names?.of(iso)||iso};
 });
 if(cards.some(c=>!c))return null;
 if(launch)return <div className="mt-5">
  <button type="button" disabled={status==="loading"} className="w-full text-left px-5 py-4 rounded-xl border border-gold/50 text-gold hover:border-gold" style={{background:"radial-gradient(ellipse at 90% 130%,#285854,#111d1d 68%)"}} onClick={async()=>{
   setStatus("loading");
   try{const module=await import("./Journey");setJourney(()=>module.default);setStatus("");}
   catch{setStatus("error");}
  }}>
   <span className="block text-xs tracking-widest uppercase">{fr?"Globe interactif · 4 lieux":"Interactive globe · 4 places"}</span>
   <span className="block font-serif text-2xl mt-1 text-bone">{cards.map(c=>c.country).join(" × ")}</span>
   <span className="block text-sm mt-2">{status==="loading"?(fr?"Chargement…":"Loading…"):(fr?"Commencer le voyage →":"Start exploring →")}</span>
  </button>
  {status==="error"&&<p role="alert">{fr?"Globe indisponible. Réessaie ou poursuis la lecture ci-dessous.":"Globe unavailable. Retry or read on below."}</p>}
  {Journey&&<Journey cards={cards} fr={fr} question={fr?question:questionEn} close={()=>setJourney(null)} RichText={RichText} ReferenceList={ReferenceList}/>}
 </div>;
 return <details className="mt-10 rounded-xl border border-gold/30 bg-gold/5 p-5 md:p-7" lang={lang}>
   <summary className="cursor-pointer text-gold">
     <span className="text-xs uppercase tracking-widest">{fr?"Regards croisés":"Side by side"}</span>
     <span className="block font-serif text-2xl mt-2">{cards.map(c=>c.country).join(" × ")}</span>
     <span className="block text-sm mt-1 text-bone/80">{cards.map(c=>c.place).join(" · ")}</span>
   </summary>
   <p className="font-serif text-xl my-6">{fr?question:questionEn}</p>
   <div className="grid gap-6 md:grid-cols-2">
    {cards.map(({iso,place,chapter,country})=><section key={iso} className="min-w-0 border-t border-gold/25 pt-4" style={{overflowWrap:"anywhere"}}>
     <p className="text-sm text-gold">{country} · {place}</p>
     <h4 className="font-serif text-xl mt-2">{fr?chapter.title:chapter.titleEn}</h4>
     {(fr?chapter.body:chapter.bodyEn).map((p,i)=><p key={i} className="mt-3 leading-7 text-bone/80"><RichText text={p}/></p>)}
     <div className="text-sm text-bone/70"><ReferenceList refs={chapter.sources}/></div>
    </section>)}
   </div>
 </details>
}
export default function EditorialDossier({dossierId,narrativeCover=false,hideHeader=false,accent="#d4af37",narrativePoints=[]}){
 const {lang}=useI18n(),fr=lang==="fr";const original=DOSSIERS[dossierId];
 const translated=original?.chapters.every(c=>c.titleEn&&c.bodyEn?.length);
 const d=!fr&&translated?{...original,chapters:original.chapters.map(c=>({...c,title:c.titleEn,body:c.bodyEn,visual:c.visualEn||c.visual}))}:original;
 const locations=RESEARCH_POINTS[dossierId];
 const [attempt,setAttempt]=useState(null);
 const [selectedPlace,setSelectedPlace]=useState(null);
 const [overview,setOverview]=useState(true);const [mode,setMode]=useState("continuous");const [chapter,setChapter]=useState(0);
 useEffect(()=>{setAttempt(null);setSelectedPlace(null);setOverview(true);setChapter(0);setMode("continuous");},[dossierId]);
 const count=d?.chapters.length||0;
 useEffect(()=>{if(mode!=="continuous"||(!narrativePoints.length&&!locations)||typeof IntersectionObserver==="undefined")return;const observer=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting)setChapter(Number(e.target.dataset.exhibitIndex));},{rootMargin:"-25% 0px -50% 0px"});document.querySelectorAll('[data-exhibit-dossier="'+dossierId+'"]').forEach(el=>observer.observe(el));return()=>observer.disconnect();},[dossierId,mode,narrativePoints.length,locations,count]);
 useEffect(()=>{if(mode==="guided")document.getElementById("dossier-"+dossierId+"-"+chapter)?.scrollIntoView({block:"start",behavior:"auto"});},[dossierId,chapter,mode]);
 if(!d)return null;
 const active=Math.max(0,Math.min(count-1,chapter));
 const localPhoto=(id,photo)=>!fr&&photo&&englishCaptions[id]?{...photo,caption:englishCaptions[id]}:photo;
 const introPhoto=localPhoto(dossierId,archiveImages[dossierId])||((dossierId==="out-of-africa")?MUSEUM_PHOTOS.origin:null);
 const move=(index)=>{setChapter(index);if(mode==="continuous")document.getElementById("dossier-"+dossierId+"-"+index)?.scrollIntoView({block:"start",behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});};
 const photoFor=(c,i)=>{
   const image=placePhoto(d.points?.[i]?.id,fr);
   if(image)return image;
   const id=c.photo||CHAPTER_PHOTOS[dossierId]?.[i];
   return narrativeCover&&c.photo===narrativeCover?null:localPhoto(id,MUSEUM_PHOTOS[id]);
 };
 const bibliography=[...new Map(d.chapters.flatMap(c=>c.sources).map(s=>[s[1],s])).values()];
 return <section className="mt-14 border-t border-gold/20 pt-10" data-testid={"editorial-"+dossierId}>
  {!hideHeader&&<><p className="overline text-gold">{d.points?(fr?"Parcours en deux lieux":"Two places to explore"):(fr?"Dossier documentaire":"Research dossier")}</p>
  <h2 className="font-serif text-4xl text-bone mt-3">{lang==="fr"?d.title:d.en}</h2></>}
  {!fr&&!translated&&<p className="text-sm text-bone/55 mt-3">This extended chapter is currently available in French; English editorial translation is pending.</p>}
  <PairedReading key={"tour-"+dossierId} id={dossierId} fr={fr} launch/>
  {introPhoto&&<ArchiveFigure key={dossierId+"-intro"} photo={introPhoto}/>}
  <div className="mt-7 border border-bone/10 rounded-xl p-4 bg-[#14110e]" style={{borderTopColor:accent}}>
   <div className="flex flex-wrap justify-between items-center gap-3"><span className="text-sm text-bone/80">{count} {fr?"chapitres":"chapters"}{mode==="guided"?" · "+(active+1)+"/"+count:""}</span><div className="flex flex-wrap gap-2">
   <button type="button" aria-pressed={mode==="continuous"} onClick={()=>setMode("continuous")} className={"rounded-full px-4 py-2 text-xs border "+(mode==="continuous"?"border-gold text-gold":"border-bone/20 text-bone/70")}>{fr?"Lecture continue":"Continuous reading"}</button>
   <button type="button" aria-pressed={mode==="guided"} onClick={()=>{setMode("guided");setChapter(0);}} className={"rounded-full px-4 py-2 text-xs border "+(mode==="guided"?"border-gold text-gold":"border-bone/20 text-bone/70")}>{fr?"Visite guidée":"Guided visit"}</button></div></div>
   {mode==="guided"&&<div className="w-full rounded-full bg-bone/10 h-1.5 mt-4" role="progressbar" aria-label={fr?"Progression du parcours":"Visit progress"} aria-valuenow={active+1} aria-valuemin={1} aria-valuemax={count}><div className="h-full rounded-full transition-[width] motion-reduce:transition-none" style={{background:accent,width:((active+1)/count*100)+"%"}}/></div>}
  </div>
  {locations&&<section className="mt-8">
   {d.clue&&<details className="mb-5 rounded-xl border border-gold/30 bg-gold/5 px-4 py-3 text-bone">
     <summary className="cursor-pointer text-gold py-2">{fr?"Jeu d’observation · Retrouve le lieu":"Observation game · Find the place"}</summary>
     <p className="font-serif text-xl my-3">{fr?d.clue.fr:d.clue.en}</p>
     <div className="flex flex-wrap gap-3">{locations.map((point,index)=>
       <button type="button" className="border border-gold/50 rounded-full px-4 py-3 text-sm hover:bg-gold/10" key={point.id} aria-pressed={attempt===index} onClick={()=>{setAttempt(index);setSelectedPlace(point.id)}}>{fr?point.name.fr:point.name.en}</button>
     )}</div>
     <div aria-live="polite">{attempt!==null&&<div className="mt-4">
       <strong className="text-gold">{attempt===d.clue.target?(fr?"Bien vu !":"Correct!"):(fr?"Essaie l’autre lieu.":"Try the other place.")}</strong>
       <p className="text-sm mt-2">{d.chapters[attempt].title}</p>
       <button type="button" className="py-3 text-gold" onClick={()=>move(attempt)}>{fr?"Lire l’explication":"Read the explanation"} →</button>
     </div>}</div>
   </details>}
   <ThematicMap key={dossierId+String(overview)} title={fr?"Lieux cités dans les archives":"Places in the records"} points={locations} temporal={dossierId==="trelawny-freetown"&&overview} focus={locations.find(p=>p.id===selectedPlace)||(overview?null:locations[Math.min(active,locations.length-1)])} note={dossierId==="oreniga"?(fr?"La carte situe la région du nkomi. Le lieu exact de la narration et le trajet du héros ne sont pas établis.":"The map locates the Nkomi language area. The exact storytelling venue and the hero’s route are unknown."):fr?"Repères approximatifs sur un fond actuel. Les dates renvoient aux événements du dossier. Les sources sont indiquées sous chaque chapitre. Aucun tracé maritime ni limite communautaire ne sont déduits de ces points.":"Approximate locations on a present-day map. Dates refer to events in this dossier. See each chapter for evidence. No sea routes or community boundaries are inferred from these points."}/>
   {locations.length>=count&&!["myene","punu","ST","GM","SN","CV","senegambia-stones","ernestina","BJ","GH","TG","batammariba","aguda"].includes(dossierId)&&<button type="button" className="text-gold text-sm border border-gold/40 rounded-full px-4 py-2" onClick={()=>{setSelectedPlace(null);setOverview(v=>!v)}}>{overview?(fr?"Centrer sur le chapitre":"Focus on chapter"):(fr?"Voir tous les lieux":"Show all places")}</button>}
   <ul className="flex flex-wrap gap-3 text-sm text-bone/75 mt-3">{selectedPlace&&<li><button type="button" className="text-gold py-2" onClick={()=>setSelectedPlace(null)}>{fr?"Vue d’ensemble":"Overview"}</button></li>}{locations.map(p=><li key={p.id}>{p.span?<button type="button" aria-pressed={selectedPlace===p.id} onClick={()=>setSelectedPlace(v=>v===p.id?null:p.id)} className={"rounded-full border px-3 py-2 "+(selectedPlace===p.id?"border-gold text-gold bg-gold/10":"border-bone/20 hover:border-gold")}>{p.name[fr?"fr":"en"]}</button>:p.name[fr?"fr":"en"]}{p.year?" · "+p.year:""}</li>)}</ul>
  </section>}
  {narrativePoints.length>0&&<ThematicMap title={fr?"Carte du récit":"Story map"} points={narrativePoints} focus={narrativePoints[Math.min(active,narrativePoints.length-1)]} note={fr?"Repères des étapes de lecture sur un fond actuel ; aucun itinéraire exact n’est affirmé.":"Chapter reference locations on a current map, not an exact itinerary."}/>}

  <nav className="mt-6 flex flex-wrap gap-2" aria-label={fr?"Chapitres":"Chapters"}>{d.chapters.map((c,i)=><button type="button" key={i} onClick={()=>move(i)} aria-current={mode==="guided"&&active===i?"step":undefined} className={"text-left rounded-full border px-3 py-2 text-xs "+(mode==="guided"&&active===i?"border-gold text-gold":"border-bone/15 text-gold/90")}>{c.title}</button>)}</nav>
  <div className="space-y-12 mt-10" lang={fr||!translated?"fr":"en"}>{d.chapters.map((c,i)=>(mode==="continuous"||i===active)&&<article key={i} id={"dossier-"+dossierId+"-"+i} data-exhibit-dossier={dossierId} data-exhibit-index={i} className="scroll-mt-24">
   <h3 className="font-serif text-2xl md:text-3xl" style={{color:accent}}>{c.title}</h3>
   {c.body.map((p,j)=><p key={j} className="text-bone/80 leading-8 mt-4"><RichText text={p}/></p>)}
   {photoFor(c,i)&&<ArchiveFigure key={dossierId+"-"+i} photo={photoFor(c,i)}/>}
   {c.visual&&<aside className="rounded-xl border border-gold/20 bg-gold/5 p-5 mt-5"><p className="overline text-gold">{c.visual.label}</p><div className="flex flex-wrap gap-3 mt-4">{c.visual.items.map((item,k)=><span key={k} className="rounded border border-gold/20 px-3 py-2 text-sm text-bone/80">{item}</span>)}</div>{c.visual.link&&<Link to={c.visual.link} className="inline-block text-gold mt-4 text-sm">{fr?"Explorer le dossier associé":"Explore the related dossier"} →</Link>}{c.visual.external&&<a href={c.visual.external} target="_blank" rel="noreferrer" className="inline-block text-gold mt-4 text-sm">{fr?"Consulter la source originale":"View the original record"} →</a>}</aside>}
   <details className="text-sm text-bone/60 mt-5"><summary className="cursor-pointer text-gold/90">{fr?"Sources du chapitre":"Chapter sources"}</summary><ReferenceList refs={c.sources}/></details>
  </article>)}</div>
  {mode==="guided"&&<div className="mt-8 flex items-center justify-between gap-3"><button type="button" disabled={active===0} className="border border-gold/30 px-4 py-3 text-gold disabled:opacity-40" onClick={()=>move(active-1)}>{fr?"← Précédent":"← Previous"}</button><button type="button" disabled={active===count-1} className="bg-gold text-ebony px-4 py-3 disabled:opacity-40" onClick={()=>move(active+1)}>{fr?"Suivant →":"Next →"}</button></div>}
  <PairedReading key={dossierId} id={dossierId} fr={fr}/>
  <section className="mt-12 border-t border-gold/20 pt-8" lang={fr?"fr":"en"} aria-label={fr?"Bibliographie":"Bibliography"}>
    <h3 className="font-serif text-2xl text-gold">{fr?"Bibliographie et ressources documentaires":"Bibliography and further reading"}</h3>
    <p className="text-sm text-bone/65 mt-3">{fr?"Les titres d’origine et liens vers les publications permettent de vérifier le récit. Les dates d’inscription patrimoniale et dates d’objets ne sont pas des dates de publication.":"Original titles link to the publications. Heritage listing and object dates differ from publication dates."}</p>
    <ReferenceList refs={bibliography}/>
  </section>
 </section>
}
