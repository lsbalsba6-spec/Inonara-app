import ArchiveFigure from "../components/ArchiveFigure";
import {MUSEUM_STORIES, MUSEUM_PHOTOS, NEW_STORY_POINTS} from "../data/museumVisuals";
import {DOSSIERS} from "../data/editorialDossiers";
import ThematicMap from "../components/ThematicMap";
import EditorialDossier from "../components/EditorialDossier";
import { STORY_POINTS } from "../data/thematicPlaces";
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchStories, fetchStory } from "../lib/api";
import { ArrowLeft, BookOpen, Volume2 } from "lucide-react";
import { useI18n } from "../i18n";
import { localizedValue, searchableText, sortAlphabetically } from "../lib/contentSort";
import { SmartImage } from "../components/SmartImage";
import localStories from "../data/localStories.json";
import { MemoryTrail, MemoryTrailsList, MEMORY_TRAILS, findMemoryTrails } from "../components/MemoryTrails";
import { Translated } from "../lib/useTranslated";

// Explicit starting periods for the original seed corpus. Negative = BCE.
// Period order is distinct from geographic grouping of the map-based stories.
const NEW_STORY_ENTRIES=MUSEUM_STORIES.map(s=>({...s, title:{fr:s.title_fr,en:s.title}, summary:{fr:s.summary_fr,en:s.summary}, era:{fr:s.era_fr,en:s.era}, image_url:MUSEUM_PHOTOS[s.photo].src}));
const mergeStories=(remote=[])=>[...new Map([...localStories,...remote,...NEW_STORY_ENTRIES].map(s=>[s.id,s])).values()];
const SEED_START = {
  "out-of-africa": -70000, "peopling-of-the-americas-story": -20000,
  "austronesian-expansion-story": -3000, "bantu-expansion-story": -1500,
  "islamic-conquest-maghreb-story": 647, "trans-saharan-trade-story": 700,
  "mansa-musa-hajj": 1324, "middle-passage": 1500,
  "how-jazz-was-born": 1890, "great-migration-us-story": 1916,
};
function storyStart(story) {
  const numeric = story?.era_start ?? story?.year;
  if (typeof numeric === "number" && Number.isFinite(numeric)) return numeric;
  if (Object.prototype.hasOwnProperty.call(SEED_START,story.id)) return SEED_START[story.id];
  const label = localizedValue(story.era,"en").replace(/(?<=\d)[,\s](?=\d{3}\b)/g,"");
  const century = label.match(/(\d{1,2})(?:st|nd|rd|th|e|ème)\b/i);
  const number = label.match(/-?\d+/);
  if (!number) return Number.POSITIVE_INFINITY;
  const bce = /\b(?:BCE|BC)\b|av\.?\s*(?:J|notre)/i.test(label);
  if (century) return bce ? -Number(century[1])*100 : (Number(century[1])-1)*100;
  const value = Number(number[0]);
  return bce ? -Math.abs(value) : value;
}

export const StoriesList = () => {
  const { t, lang } = useI18n();
  const [stories, setStories] = useState(()=>mergeStories());
  const [sourceState, setSourceState] = useState("loading");
  const [query, setQuery] = useState("");
  useEffect(() => {
    let active = true;
    fetchStories().then(items => {
      if (!active) return;
      if (Array.isArray(items) && items.length) {
        setStories(mergeStories(items));
        setSourceState("remote");
      } else setSourceState("local");
    }).catch(() => { if (active) setSourceState("local"); });
    return () => { active = false; };
  }, []);
  const visible = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase(lang === "fr" ? "fr" : "en");
    return sortAlphabetically(stories.filter((s) => {
      const haystack = searchableText(s.title, s.summary, s.era);
      return !needle || haystack.includes(needle);
    }), "title", lang).sort((a,b)=>{const aStart=storyStart(a),bStart=storyStart(b);return aStart===bStart?0:aStart-bStart;});
  }, [stories, query, lang]);
  const illustrated = useMemo(() => stories.filter((s) => s.image_url || s.wikipedia_title).length, [stories]);
  return (
    <div className="pt-32 pb-24 max-w-[1600px] mx-auto px-6 md:px-10" data-testid="stories-page">
      <p className="overline">{t("page.stories.overline")}</p>
      <h1 className="font-serif text-5xl md:text-6xl text-bone mt-3 tracking-tight" data-testid="stories-title">{t("page.stories.title")}</h1>
      <p className="text-bone/70 max-w-2xl mt-6 font-light">{t("page.stories.lead")}</p>
      <div className="mt-5 inline-flex items-center gap-2 px-3 py-1.5 border border-gold/30 text-gold/80 text-[0.6rem] uppercase tracking-[0.22em] bg-gold/[0.04] rounded-full" data-testid="stories-narrate-banner">
        <Volume2 size={12} className="opacity-80" />
        {t("narrate.comingSoon")}
      </div>

      <section className="mt-10 grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-gold/20 bg-gold/[0.05] p-5">
          <p className="overline text-gold">{t("stories.corpus.label")}</p>
          <p className="mt-2 font-serif text-3xl text-bone">{stories.length + Object.keys(MEMORY_TRAILS).length}</p>
          <p className="mt-1 text-xs text-bone/50">{t("stories.corpus.copy")}</p>
        </div>
        <div className="rounded-xl border border-bone/10 bg-bone/[0.025] p-5">
          <p className="overline">{t("stories.illustrations.label")}</p>
          <p className="mt-2 font-serif text-3xl text-bone">{illustrated}</p>
          <p className="mt-1 text-xs text-bone/50">{t("stories.illustrations.copy")}</p>
        </div>
        <Link to="/timeline" className="rounded-xl border border-bone/10 bg-bone/[0.025] p-5 transition hover:border-gold/40">
          <p className="overline">{t("stories.context.label")}</p>
          <p className="mt-2 font-serif text-xl text-bone">{t("stories.context.title")}</p>
          <p className="mt-1 text-xs text-bone/50">{t("stories.context.copy")}</p>
        </Link>
      </section>
      {sourceState !== "remote" && <p className="mt-4 text-xs text-bone/55" role="status">{sourceState === "loading" ? (lang === "fr" ? "Synchronisation du corpus…" : "Synchronizing the story collection…") : (lang === "fr" ? "Corpus de secours : récits historiques issus des données d’origine du site." : "Fallback collection: historical stories from the site’s original data.")}</p>}
      <section className="mt-8 rounded-2xl border border-bone/10 bg-bone/[0.02] p-5">
        <input value={query} onChange={(event) => setQuery(event.target.value)} aria-label={t("stories.search.placeholder")} placeholder={t("stories.search.placeholder")} className="w-full rounded-xl border border-bone/15 bg-ebony px-4 py-3 text-sm text-bone outline-none placeholder:text-bone/35 focus:border-gold/50" />
        <p className="mt-4 text-xs text-bone/45">{visible.length + findMemoryTrails(query).length} {visible.length + findMemoryTrails(query).length > 1 ? t("stories.count.many") : t("stories.count.one")}</p>
      </section>

      <MemoryTrailsList query={query} />
      {visible.length > 0 && <h2 className="font-serif text-3xl text-bone mt-12">{lang === "fr" ? "Récits historiques · ordre chronologique" : "Historical stories · chronological order"}</h2>}
      <div className="grid md:grid-cols-2 gap-6 mt-8">
        {visible.map((s) => (
          <Link key={s.id} to={`/story/${s.id}`} data-testid={`story-card-${s.id}`} className="museum-card overflow-hidden group block">
            <SmartImage src={s.image_url} wikipediaTitle={s.wikipedia_title} alt={localizedValue(s.title,lang)} wrapperClassName="aspect-[16/9]" className="h-full w-full object-cover opacity-70 transition duration-700 group-hover:scale-105 group-hover:opacity-90" credit={s.photo?MUSEUM_PHOTOS[s.photo].credit+" · "+MUSEUM_PHOTOS[s.photo].license:localizedValue(s.image_credit, lang)} sourceUrl={s.photo?MUSEUM_PHOTOS[s.photo].page:s.image_source_url} />
            <div className="p-8">
              <div className="flex items-center gap-2 text-gold"><BookOpen size={14} /><Translated as="span" className="overline text-[0.65rem]">{s.era || ""}</Translated></div>
              <Translated as="h3" className="font-serif text-3xl text-bone mt-4 group-hover:text-gold transition-colors">{s.title || ""}</Translated>
              <Translated as="p" className="text-bone/70 mt-3 font-light leading-relaxed">{s.summary || ""}</Translated>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

const NarrateButton = () => {
  const { t } = useI18n();
  return (
    <div className="mt-5 flex items-center gap-2" data-testid="narrate-block">
      <span className="inline-flex items-center gap-2 px-3 py-1.5 border border-gold/30 text-gold/80 text-[0.6rem] uppercase tracking-[0.22em] bg-gold/[0.04] rounded-full" data-testid="narrate-coming-soon">
        <Volume2 size={12} className="opacity-80" />{t("narrate.comingSoon")}
      </span>
    </div>
  );
};

const StorySource = ({ source, lang }) => {
  if (!source) return null;
  if (typeof source === "string") return <Translated>{source}</Translated>;

  const title = localizedValue(source.title || source.name || source.label, lang);
  const publisher = localizedValue(source.publisher || source.institution || source.author, lang);
  const year = source.year || source.date;
  const url = source.url || source.source_url;
  const label = title || publisher || url;
  if (!label) return null;

  return (
    <>
      {url ? <a href={url} target="_blank" rel="noreferrer" className="text-gold hover:underline underline-offset-2">{label}</a> : <span>{label}</span>}
      {(publisher && publisher !== label) || year ? <span className="text-bone/45">{publisher && publisher !== label ? ` — ${publisher}` : ""}{year ? ` (${year})` : ""}</span> : null}
    </>
  );
};

export const StoryDetail = () => {
  const { id } = useParams();
  const newStory=NEW_STORY_ENTRIES.find(e=>e.id===id);
  return newStory?<MuseumStoryDetail key={id} story={newStory}/>:MEMORY_TRAILS[id] ? <MemoryTrail key={id} id={id} /> : <ExistingStoryDetail key={id} />;
};

const MuseumStoryDetail=({story})=>{
 const {lang}=useI18n(),fr=lang==="fr";const photo=MUSEUM_PHOTOS[story.photo];
 return <article className="pt-28 pb-20 max-w-4xl mx-auto px-6" data-testid={"museum-story-"+story.id}>
 <Link to="/stories" className="inline-flex gap-2 items-center text-gold text-xs uppercase tracking-widest"><ArrowLeft size={16}/>{fr?"Tous les récits":"All stories"}</Link>
 <p className="overline mt-6">{localizedValue(story.era,lang)}</p><h1 className="font-serif text-4xl md:text-5xl text-bone mt-3">{localizedValue(story.title,lang)}</h1>
 <p className="mt-5 text-bone/75 leading-relaxed">{localizedValue(story.summary,lang)}</p>
 <ArchiveFigure photo={photo}/>
 <EditorialDossier dossierId={story.id} narrativeCover={story.photo} hideHeader accent="#7caeae" narrativePoints={NEW_STORY_POINTS[story.id]}/>
 </article>
};
const ExistingStoryDetail = () => {
  const { t, lang } = useI18n();
  const { id } = useParams();
  const [s, setS] = useState(() => localStories.find(entry=>entry.id===id) || null);
  const [failed, setFailed] = useState(false);
  const [chapter,setChapter]=useState(0);
  useEffect(()=>{if(!s||!STORY_POINTS[id]||typeof IntersectionObserver==="undefined")return;const o=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting)setChapter(Number(e.target.dataset.narrativeIndex));},{rootMargin:"-30% 0px -45% 0px"});document.querySelectorAll("[data-narrative-index]").forEach(el=>o.observe(el));return()=>o.disconnect();},[s,id]);
  useEffect(() => {
    let active = true;
    fetchStory(id).then(entry=>{if(active && entry?.id) setS(entry); else if(active) setFailed(true);}).catch(()=>{if(active) setFailed(true);});
    return ()=>{active=false;};
  }, [id]);
  if (!s && failed) return <div className="pt-32 pb-24 max-w-3xl mx-auto px-6 text-bone/70">{lang==="fr"?"Ce récit n’est pas disponible pour le moment.":"This story is not available at the moment."} <Link className="text-gold" to="/stories">{t("common.back.stories")}</Link></div>;
  if (!s) return <div className="pt-32 text-center text-bone/40 overline">{t("common.loading")}</div>;
  const chapters = Array.isArray(s.chapters) ? s.chapters : [];
  const imageCredit = localizedValue(s.image_credit, lang);
  const extendedId=id==="mansa-musa-hajj"?"mansa-story":id==="great-migration-us-story"?"great-migration-story":id;
  const extended=Boolean(DOSSIERS[extendedId]);
  const photoKey={"out-of-africa":"origin","middle-passage":"valongo","how-jazz-was-born":"jazz","great-migration-us-story":"great"}[id];

  return (
    <div className="pt-32 pb-24 max-w-5xl mx-auto px-6" data-testid="story-detail">
      <Link to="/stories" className="text-bone/60 hover:text-gold text-xs uppercase tracking-[0.2em] flex items-center gap-2" data-testid="back-to-stories"><ArrowLeft size={14} /> {t("common.back.stories")}</Link>
      {photoKey?<ArchiveFigure photo={MUSEUM_PHOTOS[photoKey]}/>:<SmartImage src={s.image_url} wikipediaTitle={s.wikipedia_title} alt={s.title} wrapperClassName="mt-8 aspect-[16/9] rounded-2xl" className="h-full w-full object-cover" credit={imageCredit} sourceUrl={s.image_source_url} />}
      <Translated as="p" className="overline mt-8">{s.era || ""}</Translated>
      <Translated as="h1" className="font-serif text-5xl text-bone mt-3 leading-tight">{s.title || ""}</Translated>
      <Translated as="p" className="text-bone/70 mt-6 text-lg font-light leading-relaxed">{s.summary || ""}</Translated>

      <section className="mt-12 grid gap-4 md:grid-cols-3">
        <Link to="/timeline" className="rounded-xl border border-gold/20 bg-gold/[0.04] p-5 transition hover:border-gold/50"><p className="overline text-gold">{t("stories.detail.timeline.label")}</p><p className="mt-2 font-serif text-lg text-bone">{t("stories.detail.timeline.title")}</p></Link>
        <Link to="/atlas" className="rounded-xl border border-bone/10 p-5 transition hover:border-gold/40"><p className="overline">{t("stories.detail.atlas.label")}</p><p className="mt-2 font-serif text-lg text-bone">{t("stories.detail.atlas.title")}</p></Link>
        <Link to="/civilizations" className="rounded-xl border border-bone/10 p-5 transition hover:border-gold/40"><p className="overline">{t("stories.detail.contexts.label")}</p><p className="mt-2 font-serif text-lg text-bone">{t("stories.detail.contexts.title")}</p></Link>
      </section>

      {extended&&<EditorialDossier dossierId={extendedId} narrativePoints={NEW_STORY_POINTS[id]||STORY_POINTS[id]||[]} accent="#7caeae"/>}
      {extended?<details className="mt-12 border border-bone/10 rounded-xl p-5"><summary className="cursor-pointer text-gold">{lang==="fr"?"Version courte d’origine et ses chapitres":"Original short version and chapters"}</summary><div className="mt-6 space-y-6">{chapters.map((ch,i)=><article key={i}><Translated as="h3" className="font-serif text-2xl text-bone">{ch.heading||""}</Translated><Translated as="p" className="text-bone/75 leading-relaxed mt-3">{ch.body||""}</Translated></article>)}</div></details>:<div className={STORY_POINTS[id]?"lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-8 lg:items-start":""}>
      {STORY_POINTS[id]&&<div className="lg:sticky lg:top-16 bg-ebony rounded-xl mt-10 py-2"><div className="flex flex-wrap gap-2">{STORY_POINTS[id].map((p,i)=><button key={p.id} onClick={()=>{setChapter(i);document.querySelector('[data-narrative-index="'+i+'"]')?.scrollIntoView({block:"center"});}} className={"text-xs px-3 py-2 border rounded "+(chapter===i?"border-gold text-gold":"border-bone/20 text-bone/60")}>{p.name}</button>)}</div><ThematicMap title={lang==="fr"?"Carte narrative":"Narrative map"} points={STORY_POINTS[id]} focus={STORY_POINTS[id][chapter]} note={lang==="fr"?"Repères associés aux chapitres, pas un trajet exact. La carte suit le chapitre lu.":"Chapter reference locations, not exact itineraries. The map follows the chapter being read."}/></div>}
      <div className="mt-16 space-y-14">
        {chapters.map((ch, i) => (
          <article key={ch.id || i} data-testid={`chapter-${i}`} data-narrative-index={i} className="animate-fade-up" style={{ animationDelay: `${i * 100}ms` }}>
            <p className="overline">{t("story.chapter")} {i + 1}</p>
            <Translated as="h2" className="font-serif text-3xl text-bone mt-3">{ch.heading || ""}</Translated>
            <Translated as="p" className="text-bone/80 mt-5 text-lg font-light leading-relaxed">{ch.body || ""}</Translated>
            <NarrateButton />
          </article>
        ))}
      </div>

      </div>}
      {(imageCredit || s.image_source_url) && (
        <section className="mt-16 border-t border-[#2A2421] pt-10">
          <p className="overline text-gold">{t("stories.visualDocs")}</p>
          {imageCredit && <p className="mt-3 text-sm text-bone/65">{t("stories.credit")} : {imageCredit}</p>}
          {s.image_source_url && <a href={s.image_source_url} target="_blank" rel="noreferrer" className="mt-3 inline-flex text-xs text-gold underline underline-offset-2">{t("stories.visualRights")}</a>}
        </section>
      )}
      {s.sources?.length > 0 && (
        <div className="mt-20 border-t border-[#2A2421] pt-10">
          <p className="overline">{t("common.sources")}</p>
          <ul className="list-disc pl-5 space-y-2 mt-4 text-bone/70">{s.sources.map((src, index) => <li key={src?.id || src?.url || index}><StorySource source={src} lang={lang} /></li>)}</ul>
        </div>
      )}
    </div>
  );
};

