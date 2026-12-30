import {MUSEUM_PHOTOS,MUSEUM_DETAIL_MAPS} from "../data/museumVisuals";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useI18n } from "../i18n";
import { DOSSIERS } from "../data/editorialDossiers";
import { EDITORIAL_MAPS } from "../data/thematicPlaces";
import EditorialDossier from "./EditorialDossier";
import ThematicMap from "./ThematicMap";

const MODULES={
 people:{title:["Peuples","Peoples"],topics:["fang","vili","myene","punu","swahili-coast","mijikenda","batammariba"]},
 civilizations:{title:["Civilisations","Civilizations"],topics:["kingdom-kongo","mali","egypt","lunda-empire"]},
 figures:{title:["Personnalités","Figures"],topics:["njinga-mbandi","rosa-parks","louis-armstrong","abbas-ibn-firnas"]},
 culture:{title:["Culture","Culture"],topics:["congolese-rumba","soul-food","capoeira"]},
 diaspora:{title:["Diasporas","Diasporas"],topics:["african-american","fernandinos","trelawny-freetown","windrush","melbourne","deccan","ernestina","aguda"]},
};
const KEYWORDS={
 aguda:"Agoudas Brésil Brazil diaspora afro-brésilienne Bahia Ouidah Benin Porto-Novo Olufade Antonio Bernardino",
 batammariba:"Togo Bénin Koutammakou Tamberma Takienta Sikien Litammari Ditammari",
 ernestina:"Cap-Vert Cabo Verde Cape Verde New Bedford Massachusetts USA États-Unis Henrique Mendes",
 myene:"Gabon Port-Gentil Lambaréné Mpongwe Orungu Galwa Adyumba Enenga Nkomi Libreville Oréniga",punu:"Pounou Gabon Congo yipunu Mouila Divenié Mayumba Mukudj",
 "swahili-coast":"Kenya Tanzania Tanzanie Zanzibar Lamu Kilwa kiswahili",mijikenda:"Kenya kayas Kambi", "trelawny-freetown":"Sierra Leone Canada Jamaïque Jamaica Nova Scotia Halifax Afrique Amériques Africa Americas",deccan:"Asie Asia Inde India Sidi Malik Ambar",windrush:"Europe Britain UK Caraïbes Caribbean Tilbury",melbourne:"Océanie Oceania Sudan Soudan Australia Australie Kenya Ethiopia Éthiopie",
 egypt:"Égypte ancienne Ancient Egypt Nile Nil Giza Gizeh", "lunda-empire":"Lunda empire Angola RDC Congo Zambie", "louis-armstrong":"Louis Armstrong jazz trompette", "abbas-ibn-firnas":"Abbas ibn Firnas Cordoue Cordoba al Andalus aviation", capoeira:"Capoeira Brésil Brazil Bahia Salvador roda",
 "vili":"Congo Brazzaville Loango Kouilou Kongo Gabon",
 "fang":"Gabon Cameroun Guinée équatoriale Afrique centrale",
 "kingdom-kongo":"Kongo Congo Brazzaville Kinshasa Angola Mbanza Kongo royaume kingdom",
 "mali":"Empire Mali Mansa Musa",
 "njinga-mbandi":"Njinga Nzinga Jinga reine Angola Ndongo Matamba Queen",
 "rosa-parks":"Rosa Parks États-Unis United States Montgomery",
 "congolese-rumba":"Rumba Congo Kinshasa Brazzaville music dance musique danse",
 "soul-food":"Soul food cuisine United States États-Unis",
 "african-american":"Afro-American Afro-américains diaspora États-Unis United States",
 "fernandinos":"Fernandino Bioko Guinée équatoriale Equatorial Guinea pichi Freetown Sierra Leone",
};
const normalize=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
export const hasEditorialTopic=(module,id)=>Boolean(MODULES[module]?.topics.includes(id)&&DOSSIERS[id]);
export function EditorialCollection({module,query=""}){
 const {lang}=useI18n();const fr=lang==="fr",m=MODULES[module];if(!m)return null;
 const q=normalize(query).trim();
 const topics=m.topics.filter(id=>DOSSIERS[id]&&(!q||normalize([DOSSIERS[id].title,DOSSIERS[id].en,KEYWORDS[id]].join(" ")).includes(q)))
  .sort((a,b)=>(fr?DOSSIERS[a].title:DOSSIERS[a].en).localeCompare(fr?DOSSIERS[b].title:DOSSIERS[b].en,fr?"fr":"en"));
 if(!topics.length)return null;
 if(module==="diaspora")return <Constellation topics={[...new Set(topics)]} fr={fr}/>;
 return <section className="mt-9" aria-label={fr?"Dossiers documentaires":"Research dossiers"}>
  <h2 className="font-serif text-2xl text-bone mb-4">{fr?"Dossiers documentaires":"Research dossiers"}</h2>
  <div className="grid gap-4 sm:grid-cols-2">{topics.map(id=><Link key={id} to={"/"+module+"?topic="+id} className="museum-card block p-5 group hover:border-gold/50 transition-colors">{DOSSIERS[id].chapters.find(ch=>ch.photo)?.photo&&<img src={MUSEUM_PHOTOS[DOSSIERS[id].chapters.find(ch=>ch.photo).photo]?.src} alt={MUSEUM_PHOTOS[DOSSIERS[id].chapters.find(ch=>ch.photo).photo]?.caption||""} loading="lazy" className="w-full aspect-[16/9] object-contain bg-[#14110e] mb-3 rounded"/>}<h3 className="font-serif text-2xl text-bone group-hover:text-gold">{fr?DOSSIERS[id].title:DOSSIERS[id].en}</h3><p className="mt-2 text-xs text-bone/60">{DOSSIERS[id].chapters.length} {fr?"chapitres · Sources bibliographiques":"chapters · Bibliography"}</p><span className="inline-block mt-4 text-xs text-gold">{fr?"Explorer le dossier":"Explore dossier"} →</span></Link>)}</div>
 </section>
}
export function EditorialTopicPage({module,id}){
 const {lang}=useI18n();const fr=lang==="fr",d=DOSSIERS[id],m=MODULES[module],map=EDITORIAL_MAPS[id]||MUSEUM_DETAIL_MAPS[id];
 if(!d||!m)return null;
 const notes={
  vili:fr?"Repères régionaux sur la côte de Loango et du Chiloango. Les points ne définissent pas un territoire vili exclusif, ni des villages précisément inventoriés.":"Regional reference points; no exclusive ethnic boundaries or comprehensive village inventory.",
  "kingdom-kongo":fr?"Repères historiques et villes modernes sur un fond contemporain. Aucune frontière ancienne n’est affirmée au moyen de cette carte.":"Historical sites and modern reference cities; no ancient borders are asserted.",
  "njinga-mbandi":fr?"Repères géographiques indicatifs : la région de Malanje ne désigne pas une capitale historique certaine.":"Indicative geographic reference points; Malanje is not asserted as a historical capital.",
  "congolese-rumba":fr?"Les deux villes sont des repères de la circulation culturelle. La carte ne représente pas tous les lieux ni les itinéraires des artistes.":"The two cities are cultural reference points, not an exhaustive route map.",
  fernandinos:fr?"Schéma des connexions Freetown–Bioko décrites par Kofi Yakpo (2013), sans itinéraire de navire ni trajet individuel exact.":"Schematic connections described by Kofi Yakpo (2013), not an exact ship route or individual journey.",
 };
 return <main className="pt-[110px] pb-20 max-w-4xl mx-auto px-6" data-testid={"topic-"+id}>
   <Link to={"/"+module} className="text-gold text-xs uppercase tracking-widest">← {m.title[fr?0:1]}</Link>
   <p className="overline mt-6">{fr?"Dossier documentaire":"Research dossier"}</p>
   <h1 className="font-serif text-4xl md:text-5xl text-bone mt-3">{fr?d.title:d.en}</h1>
   {map&&<ThematicMap key={id} title={fr?"Carte des repères documentés":"Documented reference map"} points={map.points} routes={map.routes||[]} note={notes[id]} />}
   <EditorialDossier dossierId={id} hideHeader/>
 </main>
}

const labels={aguda:"Ouidah",fernandinos:"Bioko","trelawny-freetown":"Freetown",windrush:"Tilbury",melbourne:"Melbourne",deccan:"Deccan",ernestina:"Ernestina","african-american":"USA"};
const positions=[[19,12],[75,12],[18,37],[82,37],[18,63],[82,63],[25,88],[74,88]];
function Constellation({topics,fr}){
 const [chosen,setChosen]=useState("trelawny-freetown");
 const [plain,setPlain]=useState(false);
 const current=topics.includes(chosen)?chosen:topics[0];
 const d=DOSSIERS[current];
 const title=id=>fr?DOSSIERS[id].title:DOSSIERS[id].en;
 return <section className="mt-5 text-bone">
 <div className="flex justify-between items-center gap-2"><h2 className="font-serif text-2xl">{fr?"Dossiers":"Research dossiers"} · {topics.length}</h2>
 <button className="text-gold text-sm py-3" onClick={()=>setPlain(!plain)}>{plain?(fr?"Réseau":"Network"):(fr?"Liste":"List")}</button></div>
 {plain?topics.map(id=><Link key={id} className="block border-b border-bone/15 py-4 hover:text-gold" to={"/diaspora?topic="+id}>{title(id)} ↗</Link>):
 <div className="grid md:grid-cols-2 bg-[#0b1017] border border-bone/15 rounded-2xl overflow-hidden">
 <div className="relative h-64 md:h-80" style={{background:"radial-gradient(ellipse,#344c61 0%,#111e2c 24%,#080c12 74%)"}}>
 <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full" aria-hidden="true">
 {Array.from({length:94},(_,i)=><circle key={i} cx={(i*37.41)%100} cy={(i*i*3.77)%100} r={i%3===0?.34:.17} fill="#b9ddff" opacity=".55"/>)}
 {topics.map((id,i)=>{const [x,y]=positions[i];return <g key={id} stroke={id===current?"#ffe09b":"#abd8ff"} fill="none">{[-6,0,6].map(a=><path key={a} d={"M50 50 Q"+(x+a)+" 50 "+x+" "+y} strokeWidth={id===current?.35:.18} opacity={a?.42:1}/>)}</g>})}
 <circle cx="50" cy="50" r="7" stroke="#e6c482" strokeWidth=".3" fill="#121821"/><circle cx="50" cy="50" r="2" fill="#ffe2aa"/>
 </svg>
 {topics.map((id,i)=><button key={id} aria-label={title(id)} aria-pressed={id===current} onClick={()=>setChosen(id)} style={{left:positions[i][0]+"%",top:positions[i][1]+"%",transform:"translate(-50%,-50%)"}} className="absolute py-3 text-xs"><span className={"px-2 py-1 rounded-full border transition-colors "+(id===current?"bg-[#f6dc9a] text-black border-gold":"border-white/30 bg-[#101b28] text-white")}>{labels[id]}</span></button>)}
 </div>
 <div className="p-5 self-center" aria-live="polite">
 <p className="text-xs text-bone/70">{fr?"Choisis un point pour ouvrir son dossier.":"Select a node to preview a dossier."}</p>
 <h3 className="font-serif text-2xl mt-3">{title(current)}</h3>
 <p className="text-bone/75 text-sm mt-3">{d.chapters.map(c=>fr?c.title:c.titleEn).filter(Boolean).join(" · ")}</p>
 <Link to={"/diaspora?topic="+current} className="inline-block text-gold pt-4">{fr?"Lire le dossier":"Read dossier"} →</Link></div></div>}
 </section>
}
