import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useI18n } from "../i18n";
import { fetchFiguresTimeline } from "../lib/api";
import { searchableText, localizedValue } from "../lib/contentSort";


import { MUSEUM_PHOTOS } from "../data/museumVisuals";

const stops = [
 [-196,"civilizations?topic=egypt","rosetta","Égypte · Le décret de la pierre de Rosette","Egypt · The Rosetta Stone decree","Pourquoi le même décret figure-t-il dans trois écritures ?","Why does one decree appear in three scripts?"],
 [1324,"civilizations?topic=mali",null,"Mansa Musa au Caire","Mansa Musa in Cairo","Le pèlerinage du souverain du Mali révèle les liens entre le Sahel et la vallée du Nil.","The pilgrimage of Mali’s ruler reveals connections between the Sahel and the Nile Valley."],
 [1581,"figures?topic=njinga-mbandi",null,"Naissance de Njinga Mbandi","Birth of Njinga Mbandi","Suivre la trajectoire politique de la future reine du Ndongo et du Matamba.","Follow the political career of the future queen of Ndongo and Matamba.","queens"],
 [1679,"country/south-africa",null,"Le Cap · Construction du Slave Lodge","Cape Town · Building the Slave Lodge","Qui la Compagnie néerlandaise des Indes orientales enfermait-elle ici ?","Who did the Dutch East India Company confine here?"],
 [1796,"diaspora?topic=trelawny-freetown",null,"Jamaïque · La déportation des Marrons de Trelawny Town","Jamaica · Deportation of the Trelawny Town Maroons","Des pétitions éclairent les conditions de leur exil en Nouvelle-Écosse.","Petitions shed light on the conditions of exile in Nova Scotia."],
 [1803,"diaspora?topic=trelawny-freetown","freetown","Sierra Leone · Une vue de Freetown","Sierra Leone · A view of Freetown","Ce que la gravure montre de la ville et ce que les familles racontent dans leurs pétitions.","Compare the town in the print with families’ accounts in their petitions."],
 [1840,"diaspora?topic=aguda",null,"De Bahia à Ouidah","From Bahia to Ouidah","Olufade et son fils Bernardino arrivent à Ouidah. Comment leurs expériences diffèrent-elles ?","Olufade and his son Bernardino arrive in Ouidah. How do their experiences differ?"],
 [1901,"figures?topic=louis-armstrong",null,"Naissance de Louis Armstrong","Birth of Louis Armstrong","Découvrir les mondes musicaux de La Nouvelle-Orléans.","Explore the musical worlds of New Orleans.","artists"],
 [1948,"diaspora?topic=windrush",null,"Tilbury · L’Empire Windrush","Tilbury · The Empire Windrush","La liste indique le 21 juin. Pourquoi commémorer le 22 ?","The list says 21 June. Why is the arrival commemorated on the 22nd?"],
 [1949,"diaspora?topic=ernestina","ship","L’Ernestina immatriculée au Cap-Vert","Ernestina’s Cape Verde registration","Henrique Mendes immatricule la goélette au Cap-Vert. La photographie date de 2013.","Henrique Mendes registers the schooner in Cape Verde. The photograph dates from 2013."],
 [1955,"figures?topic=rosa-parks",null,"Rosa Parks à Montgomery","Rosa Parks in Montgomery","Au-delà du refus de céder sa place, découvrir les réseaux militants qui portent le boycott.","Beyond her refusal to give up her seat, explore the networks behind the bus boycott.","civil_rights"],
 [1959,"figures?topic=louis-armstrong","jazz","Louis Armstrong à Amsterdam","Louis Armstrong in Amsterdam","Un concert photographié le 7 février témoigne des circulations internationales du jazz.","A concert photographed on 7 February traces the international reach of jazz.","artists"],
 [1986,"diaspora?topic=melbourne",null,"Nyabana Riek quitte le sud du Soudan","Nyabana Riek leaves southern Sudan","Elle a neuf ans. Que nous apprennent les objets conservés à Melbourne sur son parcours ?","She is nine. What can objects preserved in Melbourne tell us about her journey?"],
 [2014,"culture?topic=capoeira","capoeira","Brésil · La roda de capoeira","Brazil · The capoeira circle","L’UNESCO inscrit la roda sur la Liste représentative du patrimoine culturel immatériel.","UNESCO adds the circle to its Representative List of Intangible Cultural Heritage."],
 [2021,"culture?topic=congolese-rumba",null,"La rumba congolaise à l’UNESCO","Congolese rumba at UNESCO","Une inscription commune relie les scènes musicales de Kinshasa et de Brazzaville.","A shared inscription connects the music scenes of Kinshasa and Brazzaville."]
].map(([year,path,photo,fr,en,a,b,category="events"])=>({year,id:"edition-"+year,link:"/"+path,photo,name:{fr,en},summary:{fr:a,en:b},category}));

const fmtYear = (y, t) => (y < 0 ? `${Math.abs(y)} ${t("date.bce")}` : `${y} ${t("date.ce")}`);

const Timeline = () => {
  const { t, lang } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();
  const fr=lang==="fr";
  const [extra,setExtra]=useState([]);
  const [selected,select]=useState("");
  const [category,setCategory]=useState("all");
  const [simple,setSimple]=useState(false);
  const touch=useRef(null);
  useEffect(()=>{fetchFiguresTimeline().then(data=>{
    const rows=Array.isArray(data)?data:data?.figures||data?.items;
    if(Array.isArray(rows))setExtra(rows.filter(f=>f?.id&&f.name&&f.year!=null&&Number.isFinite(+f.year)).map(f=>({...f,year:+f.year,category:f.category||"events"})));
  }).catch(()=>setExtra([]))},[]);
  const [query, setQuery] = useState(() => searchParams.get("q") || "");
  const [era, setEra] = useState("all");
  useEffect(() => {
    const urlQuery = searchParams.get("q") || "";
    setQuery((current) => (current === urlQuery ? current : urlQuery));
  }, [searchParams]);

  const handleQueryChange = (event) => {
    const value = event.target.value;
    setQuery(value);
    const next = new URLSearchParams(searchParams);
    if (value.trim()) next.set("q", value);
    else next.delete("q");
    setSearchParams(next, { replace: true });
  };

  const eraOptions = [
    ["all", t("timeline.era.all")],
    ["ancient", t("timeline.era.ancient")],
    ["medieval", t("timeline.era.medieval")],
    ["early-modern", t("timeline.era.earlyModern")],
    ["modern", t("timeline.era.modern")],
    ["contemporary", t("timeline.era.contemporary")],
  ];

  const matchesEra = (year) => {
    if (era === "ancient") return year < 500;
    if (era === "medieval") return year >= 500 && year < 1500;
    if (era === "early-modern") return year >= 1500 && year < 1800;
    if (era === "modern") return year >= 1800 && year < 1950;
    if (era === "contemporary") return year >= 1950;
    return true;
  };


  const norm=(...v)=>searchableText(...v).normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim();
  const figures=[...new Map([...extra,...stops].map(f=>[f.id,f])).values()].sort((a,b)=>a.year-b.year);
  const label=c=>c==="events"?t("timeline.events"):t("figures."+c);
  const list=figures.filter(f=>matchesEra(f.year)&&(category==="all"||category===f.category)&&norm(f.name,f.year,f.region,f.summary,f.era,label(f.category)).includes(norm(query)));
  const idx=Math.max(0,list.findIndex(f=>f.id===selected));
  const active=list[idx],photo=MUSEUM_PHOTOS[active?.photo];
  const move=i=>select(list[(i+list.length)%list.length]?.id);
  const field="rounded-xl border border-bone/20 bg-[#14110e] px-3 py-3 text-sm text-bone min-w-0 w-full";
  return <div className="pt-24 pb-16 max-w-5xl mx-auto px-5 text-bone" data-testid="timeline-page">
    <p className="overline text-gold">INONARA · {fr?"Chronologie":"Timeline"}</p>
    <h1 className="font-serif text-4xl md:text-6xl my-4" data-testid="timeline-title">{t("page.timeline.title")}</h1>
    <div className="grid gap-2 grid-cols-2 md:grid-cols-4">
     <input type="search" className={field+" col-span-2"} value={query} onChange={handleQueryChange} aria-label={t("timeline.search.placeholder")} placeholder={t("timeline.search.placeholder")}/>
     <select className={field} aria-label={fr?"Période":"Period"} value={era} onChange={e=>setEra(e.target.value)}>{eraOptions.map(([k,l])=><option key={k} value={k}>{l}</option>)}</select>
     <select className={field} aria-label={fr?"Catégorie":"Category"} value={category} onChange={e=>setCategory(e.target.value)}><option value="all">{fr?"Tous les thèmes":"All themes"}</option>{[...new Set(figures.map(f=>f.category))].map(c=><option key={c} value={c}>{label(c)}</option>)}</select>
    </div>
    <div className="flex items-center justify-between text-sm py-3"><span>{list.length} {fr?(list.length===1?"repère":"repères"):(list.length===1?"entry":"entries")}</span><button className="text-gold py-2" onClick={()=>setSimple(!simple)}>{simple?(fr?"Vue immersive":"Immersive view"):(fr?"Liste légère":"Text view")}</button></div>
    {!active?<div role="status">{fr?"Aucun résultat.":"No results."} <button className="text-gold p-3" onClick={()=>{setCategory("all");setEra("all");handleQueryChange({target:{value:""}})}}>{fr?"Tout afficher":"Show all"}</button></div>:!simple&&<>
    <article style={{background:"radial-gradient(ellipse at 50% 25%,#644629,#191410 60%,#0e0b09)",touchAction:"pan-y pinch-zoom"}} className="relative overflow-hidden rounded-2xl border border-gold/30 text-center px-4 py-6"
     onTouchStart={e=>{touch.current=e.touches[0]}} onTouchEnd={e=>{const a=touch.current,b=e.changedTouches[0];if(a&&Math.abs(a.clientX-b.clientX)>55&&Math.abs(a.clientY-b.clientY)<40)move(idx+(a.clientX>b.clientX?1:-1));touch.current=null}}>
      {photo&&<img key={photo.src} src={photo.src} alt="" className="absolute inset-0 w-full h-full object-cover opacity-25" onError={e=>e.currentTarget.hidden=true}/>}
      <div className="relative">
      <div className="flex items-center justify-center gap-5">
       {[-1,0,1].map(n=>n?<button key={n} disabled={list.length===1} className="w-12 h-12 border rounded-full border-gold/60 bg-black/50 text-2xl" aria-label={n<0?(fr?"Précédent":"Previous"):(fr?"Suivant":"Next")} onClick={()=>move(idx+n)}>{n<0?"←":"→"}</button>:<span key={n} className="grid place-items-center rounded-full w-32 h-32 bg-black/70 text-gold border border-gold ring-1 ring-offset-4 ring-offset-transparent ring-gold/40 font-serif text-2xl">{fmtYear(active.year,t)}</span>)}
      </div>
      <div aria-live="polite" className="max-w-xl mx-auto"><h2 className="font-serif text-3xl mt-6">{localizedValue(active.name,lang)}</h2>
      <p className="mt-3 text-sm leading-relaxed">{localizedValue(active.summary,lang)}</p></div>
      <Link to={active.link||"/figure/"+active.id} className="inline-block py-4 text-gold">{fr?"Découvrir":"Explore"} →</Link>
      {photo&&<p className="text-xs"><a className="underline" href={photo.page}>{photo.credit}</a> · <a href={photo.licenseUrl}>{photo.license}</a></p>}
      </div>
    </article>
    <div className="flex gap-4 my-4 items-center"><input type="range" min="0" max={list.length-1} value={idx} onChange={e=>move(+e.target.value)} aria-label={fr?"Parcourir les repères":"Browse entries"} aria-valuetext={fmtYear(active.year,t)} className="w-full h-10 accent-[#d4af37]"/><span className="text-sm whitespace-nowrap">{idx+1} / {list.length}</span></div></>}
    <div className="max-h-96 overflow-auto">{list.map(f=><Link className="grid grid-cols-[6rem_1fr] border-t border-bone/15 py-4 hover:text-gold" key={f.id} to={f.link||"/figure/"+f.id}><span className="text-gold">{fmtYear(f.year,t)}</span>{localizedValue(f.name,lang)}</Link>)}</div>
    <Link className="inline-block text-gold mt-6" to="/atlas">{t("timeline.space.title")} →</Link>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <Link to="/civilizations" className="rounded-xl border border-bone/10 p-5 hover:border-gold/40 transition">
          <p className="overline">{t("timeline.link.civilizations.label")}</p><p className="mt-2 font-serif text-lg text-bone">{t("timeline.link.civilizations.title")}</p>
        </Link>
        <Link to="/people" className="rounded-xl border border-bone/10 p-5 hover:border-gold/40 transition">
          <p className="overline">{t("timeline.link.peoples.label")}</p><p className="mt-2 font-serif text-lg text-bone">{t("timeline.link.peoples.title")}</p>
        </Link>
        <Link to="/diaspora" className="rounded-xl border border-bone/10 p-5 hover:border-gold/40 transition">
          <p className="overline">{t("timeline.link.diaspora.label")}</p><p className="mt-2 font-serif text-lg text-bone">{t("timeline.link.diaspora.title")}</p>
        </Link>
      </div>
    </div>;

};

export default Timeline;
