import { EditorialCollection, EditorialTopicPage, hasEditorialTopic } from "../components/EditorialCollection";
import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import ThematicMap from "../components/ThematicMap";
import EditorialDossier from "../components/EditorialDossier";
import { COUNTRY_PLACES } from "../data/thematicPlaces";
import { ArrowLeft } from "lucide-react";
import { fetchDiaspora, fetchDiasporaOne, fetchRoutes } from "../lib/api";
import { useTranslated } from "../lib/useTranslated";
import { useI18n } from "../i18n";
import { localizedValue, searchableText, sortAlphabetically } from "../lib/contentSort";
import { SmartImage } from "../components/SmartImage";

const displayValue = (value, lang) => localizedValue(value, lang) || "";
const ANCESTRY_RESEARCH_ID = "ancient-cold-adaptation-greenland";
const isAncestryResearch = (entry) => entry?.id === ANCESTRY_RESEARCH_ID;
const stableKey = (value, lang, fallback) => searchableText(displayValue(value, lang)) || fallback;

const TranslatedText = ({ value, className }) => {
  const { lang } = useI18n();
  const translated = useTranslated(value || "");
  const display = translated || displayValue(value, lang);
  if (!display) return null;
  return <span className={className}>{display}</span>;
};

const TranslatedParagraph = ({ value, className }) => {
  const { lang } = useI18n();
  const translated = useTranslated(value || "");
  const display = translated || displayValue(value, lang);
  if (!display) return null;
  return <p className={className}>{display}</p>;
};

const translatedRegion = (t, region, lang) => {
  if (!region) return "";
  if (typeof region === "string") {
    const translated = t(`region.${region}`);
    return translated === `region.${region}` ? region : translated;
  }
  return displayValue(region, lang);
};

export const DiasporaList = () => {
  const { t, lang } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [research, setResearch] = useState(null);
  const [query, setQuery] = useState(() => searchParams.get("q") || "");
  const [region, setRegion] = useState("all");

  useEffect(() => { fetchDiaspora().then(rows => {
    const all=Array.isArray(rows)?rows:[];
    setItems(all.filter(d=>!isAncestryResearch(d)));
    setResearch(all.find(isAncestryResearch)||null);
  }).catch(() => {}); }, []);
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

  const regions = useMemo(() => {
    const unique = new Map();
    items.map((d) => d.region).filter(Boolean).forEach((value) => {
      const key = searchableText(value);
      if (key && !unique.has(key)) unique.set(key, value);
    });
    return [...unique.values()].sort((a, b) =>
      translatedRegion(t, a, lang).localeCompare(translatedRegion(t, b, lang), lang === "en" ? "en" : "fr", { sensitivity: "base" }),
    );
  }, [items, lang, t]);

  const visible = useMemo(() => {
    const needle = searchableText(query).trim();
    const filtered = items.filter((d) => {
      const matchesRegion = region === "all" || searchableText(d.region) === searchableText(region);
      const haystack = searchableText(d.name, d.country, d.region, d.summary);
      return matchesRegion && (!needle || haystack.includes(needle));
    });
    return sortAlphabetically(filtered, "name", lang);
  }, [items, query, region, lang]);

  if(hasEditorialTopic("diaspora",searchParams.get("topic")))return <EditorialTopicPage module="diaspora" id={searchParams.get("topic")}/>;
  return (
    <div className="pt-32 pb-24 max-w-[1600px] mx-auto px-6 md:px-10" data-testid="diaspora-page">
      <p className="overline">{t("page.diaspora.overline")} · {t("nav.diaspora")}</p>
      <h1 className="font-serif text-5xl md:text-6xl text-bone mt-3 tracking-tight" data-testid="diaspora-title">{t("page.diaspora.title")}</h1>
      <p className="text-bone/70 max-w-2xl mt-6 font-light leading-relaxed">{t("page.diaspora.lead")}</p>
      <EditorialCollection module="diaspora" query={query}/>


      {items.length>0&&<section className="mt-10 grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-gold/20 bg-gold/[0.05] p-5">
          <p className="overline text-gold">{t("diaspora.corpus.label")}</p>
          <p className="mt-2 font-serif text-3xl text-bone">{items.length}</p>
          <p className="mt-1 text-xs text-bone/50">{t("diaspora.corpus.copy")}</p>
        </div>
        <div className="rounded-xl border border-bone/10 bg-bone/[0.025] p-5">
          <p className="overline">{t("diaspora.regions.label")}</p>
          <p className="mt-2 font-serif text-3xl text-bone">{regions.length}</p>
          <p className="mt-1 text-xs text-bone/50">{t("diaspora.regions.copy")}</p>
        </div>
        <Link to="/atlas" className="rounded-xl border border-bone/10 bg-bone/[0.025] p-5 transition hover:border-gold/40">
          <p className="overline">{t("diaspora.routes.label")}</p>
          <p className="mt-2 font-serif text-xl text-bone">{t("diaspora.routes.title")}</p>
          <p className="mt-1 text-xs text-bone/50">{t("diaspora.routes.copy")}</p>
        </Link>
      </section>}

      <section className="mt-10 rounded-2xl border border-bone/10 bg-bone/[0.02] p-5">
        <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
          <input value={query} onChange={handleQueryChange} aria-label={t("diaspora.search.placeholder")} placeholder={t("diaspora.search.placeholder")} className="w-full rounded-xl border border-bone/15 bg-ebony px-4 py-3 text-sm text-bone outline-none placeholder:text-bone/35 focus:border-gold/50" />
          <div className="flex gap-2 overflow-x-auto">
            <button type="button" onClick={() => setRegion("all")} aria-pressed={region === "all"} className={`whitespace-nowrap rounded-full border px-3 py-2 text-xs ${region === "all" ? "border-gold bg-gold/10 text-gold" : "border-bone/15 text-bone/60"}`}>{t("diaspora.filter.allRegions")}</button>
            {regions.map((item, index) => {
              const key = stableKey(item, lang, `region-${index}`);
              const active = region !== "all" && searchableText(region) === searchableText(item);
              return <button key={key} type="button" onClick={() => setRegion(item)} aria-pressed={active} className={`whitespace-nowrap rounded-full border px-3 py-2 text-xs ${active ? "border-gold bg-gold/10 text-gold" : "border-bone/15 text-bone/60"}`}>{translatedRegion(t, item, lang)}</button>;
            })}
          </div>
        </div>
        <p className="mt-4 text-xs text-bone/45">{visible.length} {visible.length > 1 ? t("diaspora.results.many") : t("diaspora.results.one")}</p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
        {visible.map((d, index) => {
          const name = displayValue(d.name, lang);
          const cardKey = d.id || stableKey(d.name, lang, `diaspora-${index}`);
          return (
            <Link key={cardKey} to={`/diaspora/${d.id}`} className="museum-card relative group overflow-hidden aspect-[4/5]" data-testid={`diaspora-card-${d.id}`}>
              <SmartImage src={d.image_url} wikipediaTitle={displayValue(d.wikipedia_title, lang)} alt={name} wrapperClassName="absolute inset-0" className="h-full w-full object-cover opacity-55 transition-all duration-1000 group-hover:scale-105 group-hover:opacity-75" credit={displayValue(d.image_credit, lang)} sourceUrl={d.image_source_url} />
              <div className="absolute inset-0 bg-gradient-to-t from-ebony via-ebony/70 to-ebony/10" />
              <div className="relative h-full p-7 flex flex-col justify-end">
                <p className="overline text-[0.65rem]">{translatedRegion(t, d.region, lang)}</p>
                <h3 className="font-serif text-3xl text-bone mt-3 leading-tight">{name}</h3>
                <p className="text-gold text-xs uppercase tracking-[0.2em] mt-2"><TranslatedText value={d.country} /></p>
                <TranslatedParagraph value={d.summary} className="text-bone/70 text-sm font-light mt-4 line-clamp-3" />
              </div>
            </Link>
          );
        })}
      </div>
      {!visible.length && <div className="mt-8 rounded-xl border border-bone/10 p-6 text-bone/60">{t("diaspora.empty")}</div>}
      {research&&<section className="mt-16 pt-8 border-t border-gold/20">
        <h2 className="font-serif text-3xl text-gold">{lang==="fr"?"Recherche connexe : origines et génétique":"Related research: origins and genetics"}</h2>
        <p className="text-sm text-bone/65 mt-3">{lang==="fr"?"Ces études concernent l’histoire biologique ancienne des populations humaines, et non le répertoire des communautés diasporiques.":"These studies concern ancient human population history, not the directory of diaspora communities."}</p>
        <Link to={"/diaspora/"+research.id} className="block mt-5 p-5 border border-gold/20 rounded-lg hover:border-gold/60 text-bone">{lang==="fr"?"Adaptations au froid et génétique des populations arctiques":"Cold adaptation and Arctic population genetics"} <span className="text-gold">→</span></Link>
      </section>}
    </div>
  );
};

const Block = ({ label, children }) => (
  <div>
    <p className="overline">{label}</p>
    <div className="text-bone/85 mt-3 font-light leading-relaxed">{children}</div>
  </div>
);

export const DiasporaDetail = () => {
  const { t, lang } = useI18n();
  const { id } = useParams();
  const [d, setD] = useState(null);
  const [routes,setRoutes]=useState([]);
  useEffect(()=>{fetchRoutes().then(r=>setRoutes(Array.isArray(r)?r:[])).catch(()=>{});},[]);
  useEffect(() => { fetchDiasporaOne(id).then(setD).catch(() => {}); }, [id]);

  const tSummary = useTranslated(d?.summary || "");
  const tCulture = useTranslated(d?.culture || "");
  const tStory = useTranslated(d?.story || "");
  const tModern = useTranslated(d?.modern || "");
  if (!d) return <div className="pt-32 text-center text-bone/40 overline">{t("common.loading")}</div>;
  if (isAncestryResearch(d)) return <main className="pt-32 pb-24 px-6 max-w-3xl mx-auto">
    <Link to="/diaspora" className="text-gold text-sm">← {t("common.back.diaspora")}</Link>
    <p className="overline mt-9">{lang==="fr"?"Dossier scientifique · Préhistoire":"Science dossier · Prehistory"}</p>
    <h1 className="font-serif text-4xl md:text-5xl text-bone mt-3">{lang==="fr"?"Adaptations au froid et histoire des populations arctiques":"Cold adaptation and Arctic population history"}</h1>
    <p className="mt-6 text-bone/80 leading-8">{lang==="fr"?"Des études génétiques sur des populations humaines anciennes identifient des signatures de sélection associées à l’adaptation à différents environnements. L’une d’elles explore l’hypothèse d’une phase d’adaptation après la sortie d’Afrique, avant la dispersion en Eurasie. D’autres étudient des variants chez des populations actuelles de l’Arctique et leurs relations avec l’héritage génétique d’anciens hominines.":"Genetic studies of ancient human populations identify signatures of selection associated with adaptation to different environments. One explores a possible adaptation phase after dispersal from Africa, before expansion across Eurasia. Others analyze variants in present-day Arctic populations and their relationship to archaic hominin ancestry."}</p>
    <aside className="my-8 p-5 border border-gold/35 bg-gold/5 rounded-lg">
      <h2 className="font-serif text-2xl text-gold">{lang==="fr"?"Ce que ces travaux ne démontrent pas":"What these studies do not demonstrate"}</h2>
      <p className="mt-3 text-bone/80 leading-7">{lang==="fr"?"Une similarité de signatures génétiques ne prouve pas une migration directe de l’Afrique au Groenland, encore moins une migration forcée. L’origine africaine ancienne de notre espèce ne suffit pas à classer les Inuit comme diaspora africaine historique. Cette fiche est donc distincte des routes de diaspora et ne leur attribue pas une identité culturelle.":"Similar genetic signatures do not establish a direct migration from Africa to Greenland, let alone forced migration. The ancient African origin of our species does not classify Inuit people as a historical African diaspora. This research is therefore separated from diaspora routes and does not assign them a cultural identity."}</p>
    </aside>
    <h2 className="font-serif text-2xl text-gold">{lang==="fr"?"Sources scientifiques":"Scientific sources"}</h2>
    <ul className="mt-4 space-y-4 text-sm text-bone/80">
      <li><a href="https://doi.org/10.1073/pnas.2213061120" target="_blank" rel="noreferrer" className="underline">Tobler et al. (2023), PNAS — The role of genetic selection and climatic factors in the dispersal of anatomically modern humans out of Africa.</a></li>
      <li><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5430617/" target="_blank" rel="noreferrer" className="underline">Racimo et al. (2017), Molecular Biology and Evolution — Archaic Adaptive Introgression in TBX15/WARS2.</a></li>
    </ul>
    <Link to="/atlas" className="inline-block mt-8 text-gold underline">{lang==="fr"?"Explorer l’Atlas des origines humaines":"Explore the human origins Atlas"} →</Link>
  </main>;

  const name = displayValue(d.name, lang);
  const summary = tSummary || displayValue(d.summary, lang);
  const culture = tCulture || displayValue(d.culture, lang);
  const story = tStory || displayValue(d.story, lang);
  const modern = tModern || displayValue(d.modern, lang);
  const coords = Array.isArray(d.coords) && d.coords.length >= 2 && d.coords.every((value) => Number.isFinite(Number(value)))
    ? d.coords.map(Number)
    : null;

  const documentedRoutes=routes.filter(r=>r.diaspora_id===d.id||String(r.id).startsWith("diaspora-"+d.id+"-"));
  const routeEndpoints=documentedRoutes.flatMap(r=>Array.isArray(r.points)&&r.points.length>=2?[
    {id:r.id+"-origin",name:{fr:"Départ · "+displayValue(r.name,"fr"),en:"Departure · "+displayValue(r.name,"en")},lat:r.points[0]?.[0],lon:r.points[0]?.[1],kind:"origin"},
    {id:r.id+"-arrival",name:{fr:"Arrivée · "+displayValue(r.name,"fr"),en:"Arrival · "+displayValue(r.name,"en")},lat:r.points[r.points.length-1]?.[0],lon:r.points[r.points.length-1]?.[1],kind:"settlement"}
  ]:[]);
  const renderList = (values = [], prefix) => (
    <ul className="list-disc pl-5 space-y-1">
      {(Array.isArray(values) ? values : []).map((value, index) => (
        <li key={stableKey(value, lang, `${prefix}-${index}`)}><TranslatedText value={value} /></li>
      ))}
    </ul>
  );

  return (
    <div data-testid="diaspora-detail">
      <div className="relative h-[65vh] min-h-[440px] overflow-hidden">
        <SmartImage src={d.image_url} wikipediaTitle={displayValue(d.wikipedia_title, lang)} alt={name} wrapperClassName="absolute inset-0" className="h-full w-full object-cover animate-slow-zoom" credit={displayValue(d.image_credit, lang)} sourceUrl={d.image_source_url} />
        <div className="absolute inset-0 bg-gradient-to-t from-ebony via-ebony/60 to-ebony/30" />
        <div className="relative max-w-[1600px] mx-auto px-6 md:px-10 h-full flex flex-col justify-end pb-16">
          <Link to="/diaspora" className="text-bone/60 hover:text-gold text-xs uppercase tracking-[0.2em] flex items-center gap-2 mb-6" data-testid="back-to-diaspora">
            <ArrowLeft size={14} /> {t("common.back.diaspora")}
          </Link>
          <p className="overline">{translatedRegion(t, d.region, lang)}</p>
          <h1 className="font-serif text-5xl md:text-7xl text-bone mt-3 leading-[0.95] tracking-tight">{name}</h1>
          <p className="text-gold text-sm uppercase tracking-[0.25em] mt-4"><TranslatedText value={d.country} /></p>
          {summary && <p className="text-bone/80 mt-6 max-w-2xl text-lg font-light leading-relaxed">{summary}</p>}
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-16">
        {/african[ -]american|afro[ -]american|afro[ -]americain/.test(searchableText(d.name).normalize("NFD").replace(/[\u0300-\u036f]/g,"")) && <Link to="/story/rosa-parks-montgomery-detroit" className="museum-card block p-6 mb-8 hover:border-gold/50"><p className="overline">{lang==="fr"?"Récit · Droits civiques":"Story · Civil rights"}</p><p className="font-serif text-2xl text-bone mt-2">Rosa Parks : {lang==="fr"?"de Montgomery à Detroit":"from Montgomery to Detroit"} →</p></Link>}
        <div className="grid lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2">
           <ThematicMap title={lang==="fr"?"Origines, déplacements et implantations":"Origins, movement and settlement"}
             points={[...routeEndpoints,...(coords?[{id:d.id,name:d.name,lat:coords[0],lon:coords[1],kind:"settlement"}]:[]),...(d.id==="african-american"?COUNTRY_PLACES.US.filter(p=>["montgomery","chicago","detroit","new-orleans","new-york","charleston"].includes(p.id)).map(p=>({...p,kind:"settlement"})):[])]}
             routes={documentedRoutes.map(r=>({...r,kind:r.migration_type||"route"}))} />
          </div>
          <div className="space-y-6">
            {(d.origin_routes?.length ?? 0) > 0 && <Block label={t("section.origin_routes")}>{renderList(d.origin_routes, "route")}</Block>}
            {(d.ethnicities?.length ?? 0) > 0 && <Block label={t("section.ethnic_heritage")}>{renderList(d.ethnicities, "ethnicity")}</Block>}
          </div>
        </div>

        {((d.languages?.length ?? 0) > 0 || (d.religions?.length ?? 0) > 0) && (
          <div className="grid md:grid-cols-2 gap-10 mt-16">
            {(d.languages?.length ?? 0) > 0 && <Block label={t("section.languages")}>{renderList(d.languages, "language")}</Block>}
            {(d.religions?.length ?? 0) > 0 && <Block label={t("section.religions")}>{renderList(d.religions, "religion")}</Block>}
          </div>
        )}

        <EditorialDossier dossierId={d.id==="african-american"||/african[ -]american|afro[ -]americain/i.test(searchableText(d.name).normalize("NFD").replace(/[\u0300-\u036f]/g,""))?"african-american":d.id}/>
        {culture && (
          <section className="mt-16 border-t border-[#2A2421] pt-10">
            <p className="overline">{t("section.culture")}</p>
            <h2 className="font-serif text-3xl text-bone mt-3">{t("page.diaspora.cultureHeading")}</h2>
            <p className="text-bone/85 mt-5 text-lg font-light leading-relaxed max-w-3xl">{culture}</p>
          </section>
        )}

        {story && (
          <section className="mt-16 border-t border-[#2A2421] pt-10">
            <p className="overline">{t("section.the_road")}</p>
            <h2 className="font-serif text-3xl text-bone mt-3">{t("page.diaspora.routesHeading")}</h2>
            <p className="text-bone/85 mt-5 text-lg font-light leading-relaxed max-w-3xl">{story}</p>
          </section>
        )}

        {modern && (
          <section className="mt-16 border-t border-[#2A2421] pt-10">
            <p className="overline">{t("section.today")}</p>
            <h2 className="font-serif text-3xl text-bone mt-3">{t("page.diaspora.modernHeading")}</h2>
            <p className="text-bone/85 mt-5 text-lg font-light leading-relaxed max-w-3xl">{modern}</p>
          </section>
        )}

        <section className="mt-16 grid gap-4 md:grid-cols-3">
          <Link to="/atlas" className="rounded-xl border border-gold/20 bg-gold/[0.04] p-5 transition hover:border-gold/50">
            <p className="overline text-gold">{t("diaspora.link.geo.label")}</p>
            <p className="mt-2 font-serif text-xl text-bone">{t("diaspora.link.geo.title")}</p>
            <p className="mt-2 text-xs leading-5 text-bone/50">{t("diaspora.link.geo.copy")}</p>
          </Link>
          <Link to="/people" className="rounded-xl border border-bone/10 bg-bone/[0.025] p-5 transition hover:border-gold/40">
            <p className="overline">{t("diaspora.link.heritage.label")}</p>
            <p className="mt-2 font-serif text-xl text-bone">{t("diaspora.link.heritage.title")}</p>
            <p className="mt-2 text-xs leading-5 text-bone/50">{t("diaspora.link.heritage.copy")}</p>
          </Link>
          <Link to="/culture" className="rounded-xl border border-bone/10 bg-bone/[0.025] p-5 transition hover:border-gold/40">
            <p className="overline">{t("diaspora.link.continuity.label")}</p>
            <p className="mt-2 font-serif text-xl text-bone">{t("diaspora.link.continuity.title")}</p>
            <p className="mt-2 text-xs leading-5 text-bone/50">{t("diaspora.link.continuity.copy")}</p>
          </Link>
        </section>

        {(d.image_credit || d.image_source_url) && (
          <section className="mt-10 rounded-2xl border border-bone/10 bg-bone/[0.025] p-6">
            <p className="overline text-gold">{t("diaspora.visualDocs")}</p>
            {d.image_credit && <p className="mt-3 text-sm text-bone/65">{t("diaspora.credit")} : {displayValue(d.image_credit, lang)}</p>}
            {d.image_source_url && <a href={d.image_source_url} target="_blank" rel="noreferrer" className="mt-3 inline-flex text-xs text-gold underline underline-offset-2">{t("diaspora.visualRights")}</a>}
          </section>
        )}

        {d.sources?.length > 0 && (
          <section className="mt-16 border-t border-[#2A2421] pt-10">
            <p className="overline">{t("common.sources")}</p>
            <ul className="list-disc pl-5 space-y-2 mt-4 text-bone/70">
              {d.sources.map((source, index) => <li key={stableKey(source, lang, `source-${index}`)}><TranslatedText value={source} /></li>)}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
};
