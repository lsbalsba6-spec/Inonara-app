import {MUSEUM_PHOTOS,MUSEUM_DETAIL_MAPS} from "../data/museumVisuals";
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
