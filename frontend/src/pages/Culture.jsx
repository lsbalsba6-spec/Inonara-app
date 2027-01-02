import StoryFinder from "../components/StoryFinder";
import {countryExhibits} from "../data/countryExhibits";
import {reportUnavailable} from "../lib/availability";
import ArchivePanel from "../components/ArchivePanel";
import CultureVisual,{MapKey} from "../components/CultureVisual";
import {labels,cultureMatches,catalogue} from "../data/cultureIndex";
import Study from "../components/Study";
import { EditorialCollection, EditorialTopicPage, hasEditorialTopic } from "../components/EditorialCollection";

import { useEffect, useState, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { fetchCulture } from "../lib/api";
import { useI18n } from "../i18n";
import { localizedValue, searchableText, sortAlphabetically } from "../lib/contentSort";
import { SmartImage } from "../components/SmartImage";
import { Translated } from "../lib/useTranslated";

const categories = ["all",...Object.keys(labels)];

const CATEGORY_COPY = {
  en: { all: "All", food: "Food", music: "Music", clothing: "Clothing", language: "Language", ritual: "Ritual", proverbs: "Proverbs", spiritual: "Spirituality" },
  fr: { all: "Tout", food: "Cuisine", music: "Musique", clothing: "Vêtements", language: "Langues", ritual: "Rituels", proverbs: "Proverbes", spiritual: "Spiritualité" },
};

const Culture = () => {
  const { t, lang } = useI18n();
  const [catalog, setItems] = useState(catalogue);
  const items=useMemo(()=>[...countryExhibits,...catalog],[catalog]);
  const [limit,setLimit]=useState(18);
  const [cat, setCat] = useState("all");
  const [searchParams,setParams] = useSearchParams();
  const imagesOnly=searchParams.get("images")==="1";
  useEffect(()=>{
    if(window.location.hash==="#catalogue")document.getElementById("catalogue")?.scrollIntoView();
  },[]);
  const [query, setQuery] = useState(() => searchParams.get("q") || "");
  useEffect(() => { fetchCulture().then(setItems).catch(reportUnavailable); }, []);
  useEffect(() => { setQuery(searchParams.get("q") || ""); }, [searchParams]);

  const filtered = useMemo(() => {
    const needle = searchableText(query).trim();
    const base = cat === "all" ? items : items.filter((i) => i.category === cat);
    return sortAlphabetically(base.filter((i) => {
      if(imagesOnly&&!i.photo&&!i.image_url)return false;
      if(i.original)return cultureMatches(i,needle);
      const haystack = searchableText(i.title, i.blurb, i.region, i.category);
      return !needle || haystack.includes(needle);
    }), "title", lang);
  }, [items, cat, query, lang, imagesOnly]);

  const regions = useMemo(() => {
    const unique = new Set(items.map((i) => searchableText(i.region)).filter(Boolean));
    return unique.size;
  }, [items]);
  const illustrated = useMemo(() => items.filter((i) => i.photo || i.image_url).length, [items]);
  const categoryCopy = {...CATEGORY_COPY[lang],...Object.fromEntries(Object.entries(labels).map(([k,v])=>[k,v[lang==="fr"?0:1]]))};

  if(hasEditorialTopic("culture",searchParams.get("topic")))return <EditorialTopicPage module="culture" id={searchParams.get("topic")}/>;
  return (
    <div className="pt-32 pb-24 max-w-[1600px] mx-auto px-6 md:px-10" data-testid="culture-page">
      <p className="overline">{t("page.culture.overline")}</p>
      <h1 className="font-serif text-5xl md:text-6xl text-bone mt-3 tracking-tight" data-testid="culture-title">{t("page.culture.title")}</h1>
      <p className="text-bone/70 max-w-2xl mt-6 font-light">{t("page.culture.lead")}</p>
      <div className="mt-6 text-bone"><label>{lang==="fr"?"Rechercher dans le catalogue, les récits du monde et les archives du pays sélectionné":"Search the catalogue, worldwide stories and selected country archives"}<input value={query} onChange={(event) => {const q=event.target.value;setLimit(18);setQuery(q);const next=new URLSearchParams(searchParams);next.delete("archive");if(q)next.set("q",q);else next.delete("q");setParams(next,{replace:true})}} placeholder={t("culture.search.placeholder")} aria-label={t("culture.search.placeholder")} type="search" className="mt-2 w-full rounded-xl border border-bone/15 bg-ebony px-4 py-3 text-sm text-bone outline-none placeholder:text-bone/35 focus:border-gold/50" /></label>
        <a className="inline-block underline text-gold mt-4" href="#catalogue">{lang==="fr"?"Voir le catalogue":"View catalogue"} ({filtered.length}) ↓</a></div>
      <StoryFinder lang={lang} query={query}/>
      <div tabIndex={-1} id="country-archives" className="scroll-mt-28"><ArchivePanel/></div>
      <MapKey/>
      <Study collection="culture" query={query}/>
      <EditorialCollection module="culture" query={query}/>


      {items.length>0&&<section className="mt-10 grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-gold/20 bg-gold/[0.05] p-5">
          <p className="overline text-gold">{t("culture.corpus.label")}</p>
          <p className="mt-2 font-serif text-3xl text-bone">{items.length}</p>
          <p className="mt-1 text-xs text-bone/50">{t("culture.corpus.copy")}</p>
        </div>
        <div className="rounded-xl border border-bone/10 bg-bone/[0.025] p-5">
          <p className="overline">{t("culture.coverage.label")}</p>
          <p className="mt-2 font-serif text-3xl text-bone">{regions}</p>
          <p className="mt-1 text-xs text-bone/50">{t("culture.coverage.copy")}</p>
        </div>
        <div className="rounded-xl border border-bone/10 bg-bone/[0.025] p-5">
          <p className="overline">{t("culture.visual.label")}</p>
          <p className="mt-2 font-serif text-3xl text-bone">{illustrated}</p>
          <p className="mt-1 text-xs text-bone/50">{lang==="fr"?"entrées illustrées · les autres proposent une carte ou un document écrit":"illustrated entries · other records feature maps or texts"}</p>
        </div>
      </section>}

      <section id="catalogue" className="scroll-mt-28 mt-10 rounded-2xl border border-bone/10 bg-bone/[0.02] p-5">
        <h2 className="font-serif text-3xl text-bone">{lang==="fr"?"Catalogue culturel":"Culture catalogue"}</h2>
        <label className="inline-flex items-center gap-3 text-gold py-4 cursor-pointer"><input type="checkbox" className="w-5 h-5" checked={imagesOnly} onChange={e=>{const next=new URLSearchParams(searchParams);if(e.target.checked)next.set("images","1");else next.delete("images");setLimit(18);setParams(next,{replace:true})}}/>{lang==="fr"?"Uniquement les notices illustrées":"Illustrated records only"} · {illustrated}</label>
        <div className="flex flex-wrap gap-2 mt-4" data-testid="culture-filters">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {setLimit(18);setCat(c)}}
              aria-pressed={cat === c}
              className={`px-4 py-2 text-xs uppercase tracking-[0.2em] border transition-colors ${
                cat === c ? "bg-gold text-ebony border-gold" : "border-[#2A2421] text-bone/70 hover:border-gold/50"
              }`}
              data-testid={`culture-filter-${c}`}
            >
              {categoryCopy[c] || c}
            </button>
          ))}
        </div>
        <p role="status" className="mt-4 text-sm text-bone/80">{filtered.length} {filtered.length > 1 ? t("culture.results.many") : t("culture.results.one")}</p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
        {filtered.slice(0,limit).map((i, index) => {
          const title = localizedValue(i.title, lang);
          const credit = localizedValue(i.image_credit, lang);
          const wikipediaTitle = localizedValue(i.wikipedia_title, lang) || i.wikipedia_title;
          return (
            <div key={i.id || `${searchableText(i.title) || "culture"}-${index}`} className="museum-card overflow-hidden" data-testid={`culture-item-${i.id}`}>
              {i.original?<CultureVisual item={i} lang={lang}/>:<SmartImage src={i.image_url} wikipediaTitle={wikipediaTitle} alt={title} wrapperClassName="aspect-[16/10]" className="h-full w-full object-cover transition duration-700 hover:scale-105" credit={credit} sourceUrl={i.image_source_url} />}
              <div className="p-7">
                <p className="overline text-[0.65rem]"><span>{categoryCopy[i.category] || i.category}</span> · <Translated>{i.region || ""}</Translated></p>
                <Translated as="h3" className="font-serif text-2xl text-bone mt-3">{i.title || ""}</Translated>
                <Translated as="p" className="text-bone/75 mt-3 font-light leading-relaxed text-sm">{i.blurb || ""}</Translated>
                {i.country&&<Link to={"/country/"+i.country.toLowerCase()} className="block text-gold mt-4 underline">{lang==="fr"?"Explorer le pays":"Explore country"} →</Link>}
                {i.refs?<details className="mt-4"><summary>{lang==="fr"?"Sources":"References"} ({i.refs.length})</summary>{i.refs.map(([label,url])=><a key={url} href={url} target="_blank" rel="noreferrer" className="block underline text-gold">{label} ↗</a>)}</details>:i.url&&<a href={i.url} target="_blank" rel="noreferrer" className="mt-4 block break-words text-sm text-gold underline">{lang==="fr"?"À consulter":"Further reading"} · {i.reference} ↗</a>}
                {(credit || i.image_source_url) && (
                  <div className="mt-5 border-t border-bone/10 pt-3 text-[11px] text-bone/45">
                    {credit && <p>{t("culture.image.credit")} : {credit}</p>}
                    {i.image_source_url && <a href={i.image_source_url} target="_blank" rel="noreferrer" className="mt-2 inline-flex text-gold/80 underline underline-offset-2">{t("culture.image.rights")}</a>}
                  </div>
                )}
              </div>
            </div>
          );
        })}
        {items.length>0&&filtered.length === 0 && <p className="text-bone/50">{lang==="fr"?"Aucun résultat dans le catalogue. Les archives du pays ont leurs propres résultats.":"No catalogue matches. Country archives have separate results."} <a className="underline text-gold" href="#country-archives">{lang==="fr"?"Voir les archives":"View archives"} ↑</a></p>}
      </div>
      {limit<filtered.length&&<button type="button" className="my-6 rounded-full border border-gold p-3 text-gold" onClick={()=>setLimit(n=>n+18)}>{lang==="fr"?"Afficher la suite":"Show more"} · {filtered.length-limit}</button>}
    </div>
  );
};

export default Culture;

