import {reportUnavailable} from "../lib/availability";
import {labels as cultureLabels} from "../data/cultureIndex";
import Study from "../components/Study";
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { fetchModules, fetchCivilizations, fetchStories, fetchCulture } from "../lib/api";
import { useI18n } from "../i18n";
import { localizedValue } from "../lib/contentSort";
import localStories from "../data/localStories.json";
import EditorialDossier from "../components/EditorialDossier";
import ArchiveFigure from "../components/ArchiveFigure";
import { ERA_EXHIBITS, MUSEUM_PHOTOS } from "../data/museumVisuals";
const MODULE_STORIES={origins:["out-of-africa"],dispersal:["bantu-expansion-story","out-of-africa"],diaspora:["middle-passage","great-migration-us-story"],civilizations:["mansa-musa-hajj","trans-saharan-trade-story"],culture:["how-jazz-was-born"],impact:["great-migration-us-story","how-jazz-was-born"]};
const FALLBACK={origins:["Origines humaines","Human origins"],civilizations:["Civilisations","Civilizations"],dispersal:["Circulations anciennes","Ancient dispersal"],diaspora:["Diasporas","Diasporas"],impact:["Héritages et influences","Legacy and impact"],culture:["Cultures","Cultures"],knowledge:["Savoirs","Knowledge"],migration:["Migrations","Migration"]};

const ModulePage = () => {
  const { t,lang } = useI18n();
  const { id } = useParams();
  const [mod, setMod] = useState(null);
  const [civs, setCivs] = useState([]);
  const [stories, setStories] = useState([]);
  const [culture, setCulture] = useState([]);

  useEffect(() => {
    fetchModules().then((all) => setMod(all.find((m) => m.id === id) || null)).catch(reportUnavailable);
    fetchCivilizations().then(setCivs).catch(reportUnavailable);
    fetchStories().then(setStories).catch(reportUnavailable);
    fetchCulture().then(setCulture).catch(reportUnavailable);
  }, [id]);

  const current=mod?.id===id?mod:{title:FALLBACK[id]?.[lang==="fr"?0:1]||id,era:"",blurb:""};
  const exhibit=ERA_EXHIBITS[id];
  const fr=lang==="fr";
  const storyIds=MODULE_STORIES[id]||[];
  const moduleStories=[...new Map([...localStories,...stories].map(s=>[s.id,s])).values()].filter(s=>storyIds.includes(s.id)||s.module_id===id);

  const showCivs = id === "civilizations" && civs.length>0;
  const showStories = moduleStories.length>0;
  const showCulture = ["culture", "impact"].includes(id)&&culture.length>0;

  return (
    <div className="pt-32 pb-24 max-w-[1600px] mx-auto px-6 md:px-10" data-testid={`module-page-${id}`}>
      <p className="overline">{localizedValue(current.era,lang)}</p>
      <h1 className="font-serif text-5xl md:text-7xl text-bone mt-3 tracking-tight leading-[0.95]">{localizedValue(current.title,lang)}</h1>
      <p className="text-bone/80 max-w-3xl mt-8 text-lg md:text-xl font-light leading-relaxed">{localizedValue(current.blurb,lang)}</p>
      {current.tone_note && (
        <p className="overline mt-8 text-gold/80">Note: {localizedValue(current.tone_note,lang)}</p>
      )}

      {exhibit&&<>
       <div key={id} className="room-arrival grid lg:grid-cols-[1.15fr_1fr] gap-6 items-start mt-8">
         <ArchiveFigure photo={MUSEUM_PHOTOS[exhibit.photo]} key={id}/>
         <div className="p-5 border border-bone/10 rounded-xl mt-6 bg-[#17130f]" style={{borderTopColor:exhibit.accent}}>
           <h2 className="font-serif text-2xl text-bone">{fr?"À découvrir dans cette salle":"Explore this gallery"}</h2>
           <div className="room-directions mt-4 grid gap-2">{exhibit.links.map(([href,f,e])=><Link key={href} to={href} className="block border-b border-bone/10 py-3 text-bone hover:text-gold" style={{borderLeft:"2px solid "+exhibit.accent,paddingLeft:12}}>{fr?f:e} <span className="text-gold"> →</span></Link>)}</div>
         </div>
       </div>
       <Study key={"study-"+id} room={id}/>
       <EditorialDossier key={id} dossierId={exhibit.dossier} accent={exhibit.accent}/>
      </>}
      {id==="diaspora"&&<nav className="flex flex-wrap gap-3 mt-8"><Link className="text-gold underline" to="/countries">{fr?"Pays et territoires":"Countries and territories"}</Link><Link className="text-gold underline" to="/diaspora">{fr?"Communautés diasporiques":"Diaspora communities"}</Link><Link className="text-gold underline" to="/people">{fr?"Peuples":"Peoples"}</Link></nav>}
      {showCivs && (
        <div className="mt-16">
          <p className="overline">{t("module.featuredCivilizations")}</p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
            {civs.map((c) => (
              <Link key={c.id} to={`/civilization/${c.id}`} className="museum-card p-6 group" data-testid={`module-civ-${c.id}`}>
                <p className="overline text-[0.65rem]">{t(`region.${c.region}`)}</p>
                <h3 className="font-serif text-2xl text-bone mt-2 group-hover:text-gold transition-colors">{localizedValue(c.name,lang)}</h3>
                <p className="text-bone/70 text-sm mt-3 line-clamp-2 font-light">{localizedValue(c.summary,lang)}</p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {showStories && (
        <div className="mt-16">
          <p className="overline">{t("module.storiesFromEra")}</p>
          <div className="grid md:grid-cols-2 gap-6 mt-6">
            {moduleStories.map((s) => (
              <Link key={s.id} to={`/story/${s.id}`} className="museum-card p-6 group" data-testid={`module-story-${s.id}`}>
                <p className="overline text-[0.65rem]">{localizedValue(s.era,lang)}</p>
                <h3 className="font-serif text-2xl text-bone mt-2 group-hover:text-gold transition-colors">{localizedValue(s.title,lang)}</h3>
                <p className="text-bone/70 text-sm mt-3 line-clamp-2 font-light">{localizedValue(s.summary,lang)}</p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {showCulture && (
        <div className="mt-16">
          <p className="overline">{t("module.cultureLibrary")}</p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
            {culture.map((i) => (
              <Link to={"/culture?q="+encodeURIComponent(localizedValue(i.title,lang))} key={i.id} className="museum-card p-6" data-testid={`module-culture-${i.id}`}>
                <p className="overline text-[0.65rem]">{cultureLabels[i.category]?.[lang==="fr"?0:1]||localizedValue(i.category,lang)} · {localizedValue(i.region,lang)}</p>
                <h3 className="font-serif text-xl text-bone mt-2">{localizedValue(i.title,lang)}</h3>
                <p className="text-bone/70 text-sm mt-3 line-clamp-2 font-light">{localizedValue(i.blurb,lang)}</p>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="mt-16 flex gap-4 flex-wrap">
        <Link to="/atlas" className="px-6 py-3 bg-gold text-ebony text-xs uppercase tracking-[0.25em] hover:bg-bone transition-colors" data-testid="module-cta-atlas">Open the Atlas</Link>
        <Link to="/ask" className="px-6 py-3 border border-gold/40 text-gold text-xs uppercase tracking-[0.25em] hover:bg-gold hover:text-ebony transition-colors" data-testid="module-cta-ask">Ask Atlas about this</Link>
      </div>
    </div>
  );
};

export default ModulePage;

