import EditorialDossier from "./EditorialDossier";
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, MapPin } from "lucide-react";
import { CircleMarker, Polyline, Popup, Tooltip } from "react-leaflet";
import { useI18n } from "../i18n";
import { localizedValue, searchableText } from "../lib/contentSort";
import InonaraLeafletMap from "./InonaraLeafletMap";
import CountryShapeMap from "./CountryShapeMap";
import { GABON_PLACES } from "../data/memoryPlaces";

const bi = (fr, en) => ({fr, en});
const unesco = ["UNESCO — Ecosystem and Relict Cultural Landscape of Lopé-Okanda", "https://whc.unesco.org/en/list/1147/"];
const parks = ["Library of Congress — Rosa Parks: In Her Own Words", "https://www.loc.gov/exhibitions/rosa-parks-in-her-own-words/"];
const detroit = ["Library of Congress — Detroit 1957 and Beyond", "https://www.loc.gov/exhibitions/rosa-parks-in-her-own-words/detroit-1957-and-beyond/all-objects"];
export const MEMORY_TRAILS = {
  "memoire-lope-okanda": {
    region: bi("Afrique · Afrique centrale", "Africa · Central Africa"), country: "Gabon",
    title: bi("Sur les traces de l’Ogooué", "Following the Ogooué valley"),
    summary: bi("Lire le paysage de Lopé-Okanda à travers l’archéologie, les forêts et les mémoires humaines.", "Read the Lopé-Okanda landscape through archaeology, forests and human memory."),
    chapters: [
      [bi("Une vallée, des mémoires", "A valley of memories"), bi("Le paysage de Lopé-Okanda associe forêts tropicales et savanes. Les indices archéologiques permettent d’étudier les populations qui ont vécu dans la région bien avant la formation du Gabon moderne.", "The Lopé-Okanda landscape combines tropical forests and savannahs. Archaeological evidence helps reconstruct human presence in the region long before modern Gabon.")],
      [bi("Un corridor ancien", "An ancient corridor"), bi("L’UNESCO identifie la vallée de l’Ogooué comme un corridor ancien de mobilité. Les vestiges du Néolithique, du travail du fer et l’art rupestre en documentent différents horizons. La carte situe le patrimoine ; elle ne reconstitue pas le tracé exact de déplacements anciens.", "UNESCO identifies the Ogooué valley as an ancient mobility corridor. Neolithic remains, evidence of ironworking and rock art document different periods. The map locates the heritage; it does not reconstruct exact ancient routes.")],
    ],
    sources: [unesco],
  },
  "rosa-parks-montgomery-detroit": {
    region: bi("Diasporas · Amérique du Nord", "Diasporas · North America"), country: bi("États-Unis", "United States"),
    title: bi("Rosa Parks : de Montgomery à Detroit", "Rosa Parks: from Montgomery to Detroit"),
    summary: bi("Suivre une trajectoire personnelle dans l’histoire du mouvement afro-américain pour les droits civiques.", "Follow a personal trajectory in the history of the African American civil rights movement."),
    chapters: [
      [bi("Une mobilisation collective", "A collective movement"), bi("L’arrestation de Rosa Parks en décembre 1955 s’inscrit dans une longue histoire d’organisation contre la ségrégation. Le boycott des bus de Montgomery devient une étape majeure du mouvement pour les droits civiques.", "Rosa Parks’s arrest in December 1955 belongs to a long history of organizing against segregation. The Montgomery bus boycott became a major milestone in the civil rights movement.")],
      [bi("Une vie au-delà de Montgomery", "A life beyond Montgomery"), bi("Installée à Detroit en 1957, Rosa Parks poursuit son militantisme. Elle participe à la marche sur Washington en 1963. Son parcours est indissociable des communautés et des luttes qu’elle a rejointes.", "After moving to Detroit in 1957, Rosa Parks continued her activism. She attended the March on Washington in 1963. Her trajectory is inseparable from the communities and struggles she joined.")],
    ],
    sources: [parks, detroit],
  }
};
export function findMemoryTrails(query = "") {
  const needle = query.trim().normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  return Object.entries(MEMORY_TRAILS).filter(([, entry]) => !needle || searchableText(entry.title, entry.summary, entry.region, entry.country).normalize("NFD").replace(/[\u0300-\u036f]/g,"").includes(needle));
}
export function MemoryTrailsList({ query = "" }) {
  const { lang } = useI18n();
  const items = findMemoryTrails(query);
  if (!items.length) return null;
  return <section className="mt-10">
    <p className="overline">{lang === "fr" ? "Parcours cartographiques" : "Map-based stories"}</p>
    <div className="space-y-6 mt-5">
      {items.map(([id, entry]) => <section key={id}>
        <h2 className="font-serif text-xl text-bone mb-3">{localizedValue(entry.region,lang)} / {localizedValue(entry.country,lang)}</h2>
        <Link to={"/story/" + id} className="museum-card group flex items-start gap-5 p-7 md:p-8 transition hover:border-gold/40">
          <MapPin className="text-gold shrink-0 mt-1" size={22} />
          <div className="flex-1"><h3 className="font-serif text-3xl text-bone group-hover:text-gold transition-colors">{localizedValue(entry.title,lang)}</h3>
            <p className="text-bone/70 mt-3 font-light leading-relaxed">{localizedValue(entry.summary,lang)}</p></div>
          <ArrowRight className="text-gold shrink-0 mt-2" size={18} />
        </Link>
      </section>)}
    </div>
  </section>;
}
const US_BOUNDS = [[29.7,-92.7],[44.5,-72.4]];
const MONTGOMERY = [32.37,-86.3], DETROIT = [42.33,-83.05], WASHINGTON = [38.91,-77.04];
const STEPS = [
  {year:1955, title:bi("Montgomery", "Montgomery"), body:bi("Le boycott des bus de Montgomery devient un moment majeur des luttes contre la ségrégation.", "The Montgomery bus boycott becomes a major moment in the struggle against segregation."), pos:MONTGOMERY},
  {year:1957, title:bi("Installation à Detroit", "Moving to Detroit"), body:bi("Rosa Parks et sa famille quittent Montgomery pour Detroit. Le trait est un lien schématique, non un itinéraire exact.", "Rosa Parks and her family leave Montgomery for Detroit. The line is a schematic connection, not an exact route."), pos:DETROIT},
  {year:1963, title:bi("Marche sur Washington", "March on Washington"), body:bi("Rosa Parks participe à la marche pour l’emploi et la liberté, à Washington.", "Rosa Parks participates in the March on Washington for Jobs and Freedom."), pos:WASHINGTON},
];
function ParksMap() {
  const {lang} = useI18n();
  const [step, setStep] = useState(0);
  const event = STEPS[step];
  return <div>
    <InonaraLeafletMap bounds={US_BOUNDS} minZoom={2} maxZoom={10} scrollWheelZoom={false} ariaLabel={lang === "fr" ? "États-Unis : parcours de Rosa Parks, partie orientale du pays" : "United States: Rosa Parks’s trajectory in the eastern part of the country"} className="w-full h-[350px] md:h-[500px]">
      {step >= 1 && <Polyline positions={[MONTGOMERY,DETROIT]} pathOptions={{color:"#9A6A2F",weight:3,dashArray:"8 7"}} />}
      {STEPS.slice(0,step+1).map((e,i)=><CircleMarker key={e.year} center={e.pos} radius={i===step?9:5} pathOptions={{ color:"#77551E",fillColor:i===step?"#D4AF37":"#ffffff",fillOpacity:1,weight:2 }}>
        <Tooltip permanent direction="top" offset={[0,-7]}>{localizedValue(e.title,lang)}</Tooltip><Popup>{e.year} · {localizedValue(e.title,lang)}</Popup>
      </CircleMarker>)}
    </InonaraLeafletMap>
    <div className="mt-5 grid grid-cols-3 gap-2">
      {STEPS.map((e,i)=><button type="button" key={e.year} onClick={()=>setStep(i)} aria-pressed={i===step} className={`border py-3 px-2 text-sm transition ${i===step?"border-gold bg-gold/10 text-gold":"border-bone/15 text-bone/65 hover:border-gold/40"}`}>{e.year}</button>)}
    </div>
    <div className="mt-4"><label htmlFor="parks-chronology" className="text-xs text-bone/65">{lang==="fr"?"Faire défiler les étapes":"Explore the timeline"}</label>
      <input id="parks-chronology" type="range" min="0" max={STEPS.length-1} step="1" value={step} onChange={e=>setStep(Number(e.target.value))} className="w-full accent-[#D4AF37]" aria-valuetext={String(event.year)} />
    </div>
    <div aria-live="polite" className="border-l border-gold/50 pl-5 mt-5"><p className="overline">{event.year}</p><h3 className="font-serif text-2xl text-bone mt-2">{localizedValue(event.title,lang)}</h3><p className="text-bone/70 leading-relaxed mt-2">{localizedValue(event.body,lang)}</p></div>
    <p className="text-xs text-bone/50 mt-4">{lang==="fr"?"Géographie contemporaine · région orientale des États-Unis · déplacement schématique documenté.":"Contemporary geography · eastern United States · documented schematic movement."}</p>
  </div>;
}
export function MemoryTrail({ id }) {
  const {lang,t} = useI18n();
  const entry = MEMORY_TRAILS[id];
  const gabon = id === "memoire-lope-okanda";
  return <div className="pt-32 pb-24 max-w-3xl mx-auto px-6" data-testid="memory-trail">
    <Link to="/stories" className="text-bone/60 hover:text-gold text-xs uppercase tracking-[0.2em] flex items-center gap-2"><ArrowLeft size={14} />{t("common.back.stories")}</Link>
    <p className="overline mt-10">{localizedValue(entry.region,lang)} · {localizedValue(entry.country,lang)}</p>
    <h1 className="font-serif text-5xl text-bone mt-3 leading-tight">{localizedValue(entry.title,lang)}</h1>
    <p className="text-bone/70 mt-6 text-lg font-light leading-relaxed">{localizedValue(entry.summary,lang)}</p>
    <section className="mt-10">
      <h2 className="font-serif text-3xl text-bone mb-4">{gabon ? (lang==="fr"?"Le territoire de Lopé-Okanda":"The Lopé-Okanda landscape") : (lang==="fr"?"Une trajectoire dans l’est des États-Unis":"A trajectory in the eastern United States")}</h2>
      {gabon ? <><CountryShapeMap dossier={{iso2:"GA",name:"Gabon"}} places={GABON_PLACES.filter(p=>["libreville","lope-okanda","lambarene","port-gentil"].includes(p.id))} compact /><p className="text-xs text-bone/55 mt-3">{lang==="fr"?"Localisation indicative du site UNESCO ; frontière contemporaine.":"Indicative location of the UNESCO property; contemporary boundary."}</p></> : <ParksMap/>}
    </section>
    <div className="mt-16 space-y-14">{entry.chapters.map(([title,body],i)=><article key={i} className="animate-fade-up"><p className="overline">{t("story.chapter")} {i+1}</p><h2 className="font-serif text-3xl text-bone mt-3">{localizedValue(title,lang)}</h2><p className="text-bone/80 mt-5 text-lg font-light leading-relaxed">{localizedValue(body,lang)}</p></article>)}</div>
    <EditorialDossier dossierId={gabon?"lope-story":"parks-story"}/>
    <section className="mt-12 grid gap-4 md:grid-cols-2">
      {gabon ? <Link to="/country/gabon" className="museum-card p-5 text-gold hover:border-gold/50">{lang==="fr"?"Pays · Gabon":"Country · Gabon"} →</Link> : <>
        <Link to="/figure/rosa-parks" className="museum-card p-5 text-gold hover:border-gold/50">{lang==="fr"?"Figures · Rosa Parks":"Figures · Rosa Parks"} →</Link>
        <Link to="/diaspora/african-american" className="museum-card p-5 text-gold hover:border-gold/50">{lang==="fr"?"Diaspora · Afro-Américains":"Diaspora · African Americans"} →</Link>
      </>}
      <Link to="/atlas" className="museum-card p-5 text-gold hover:border-gold/50">{lang==="fr"?"Explorer l’atlas mondial":"Explore the world atlas"} →</Link>
    </section>
    <section className="mt-16 border-t border-[#2A2421] pt-10"><p className="overline">{t("common.sources")}</p><ul className="list-disc pl-5 space-y-2 mt-4 text-bone/70">{entry.sources.map(([label,url])=><li key={url}><a href={url} target="_blank" rel="noreferrer" className="text-gold hover:underline">{label}</a></li>)}</ul></section>
  </div>;
}

