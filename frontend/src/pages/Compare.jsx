import {reportUnavailable} from "../lib/availability";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { SmartImage } from "../components/SmartImage";
import { fetchCivilization, fetchCivilizations } from "../lib/api";
import { useI18n } from "../i18n";
import { useTranslated } from "../lib/useTranslated";
import { localizedValue } from "../lib/contentSort";

const fmt = (y, t) => (y < 0 ? `${Math.abs(y)} ${t("date.bce")}` : `${y} ${t("date.ce")}`);

const CivOption = ({ civ, lang }) => {
  const name = useTranslated(civ.name || "");
  return <option value={civ.id}>{name || localizedValue(civ.name, lang)}</option>;
};

const ComparisonBody = ({ civ, t, lang }) => {
  const name = useTranslated(civ.name || "");
  const political = useTranslated(civ.political_structure || "");
  const economy = useTranslated(civ.economy_and_trade || "");
  const knowledge = useTranslated(civ.science_and_knowledge || "");
  const art = useTranslated(civ.art_and_culture || "");
  const displayName = name || localizedValue(civ.name, lang);
  const regionKey = typeof civ.region === "string" ? civ.region : "";
  const regionLabel = regionKey ? t(`region.${regionKey}`) : localizedValue(civ.region, lang);

  return (
    <div className="mt-6 space-y-6">
      <div className="relative aspect-[4/3] overflow-hidden">
        <SmartImage src={civ.image_url} wikipediaTitle={civ.wikipedia_title} alt={displayName} wrapperClassName="absolute inset-0" className="h-full w-full object-cover" credit={civ.image_credit} sourceUrl={civ.image_source_url} />
        <div className="absolute inset-0 bg-gradient-to-t from-ebony to-transparent" />
        <div className="absolute bottom-0 left-0 p-5">
          <p className="overline">{regionLabel}</p>
          <h2 className="font-serif text-3xl text-bone mt-1">{displayName}</h2>
          <p className="text-gold text-xs uppercase tracking-[0.2em] mt-1">{fmt(civ.era_start, t)} — {fmt(civ.era_end, t)}</p>
        </div>
      </div>

      <Link className="inline-block underline text-gold" to={"/civilization/"+encodeURIComponent(civ.id)}>{lang==="fr"?"Ouvrir le dossier":"Open dossier"} · {displayName} →</Link><div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-bone/10 bg-bone/[0.025] p-4">
          <p className="overline text-[0.6rem]">{t("compare.region")}</p>
          <p className="mt-2 text-sm text-bone/80">{regionLabel}</p>
        </div>
        <div className="rounded-xl border border-bone/10 bg-bone/[0.025] p-4">
          <p className="overline text-[0.6rem]">{t("compare.duration")}</p>
          <p className="mt-2 text-sm text-bone/80">{Number.isFinite(civ.era_start) && Number.isFinite(civ.era_end) ? `${Math.abs(civ.era_end - civ.era_start)} ${t("compare.years")}` : "—"}</p>
        </div>
      </div>

      {[
        [t("compare.political"), political || localizedValue(civ.political_structure, lang)],
        [t("compare.economy"), economy || localizedValue(civ.economy_and_trade, lang)],
        [t("compare.knowledge"), knowledge || localizedValue(civ.science_and_knowledge, lang)],
        [t("compare.art"), art || localizedValue(civ.art_and_culture, lang)],
      ].map(([h, body]) => (
        <div key={h}>
          <p className="overline">{h}</p>
          <p className="text-bone/80 mt-2 font-light leading-relaxed text-sm">{body || "—"}</p>
        </div>
      ))}
    </div>
  );
};

const Column = ({ selected,civs, civ, onChange, side, t, lang }) => (
  <div className="flex-1 min-w-0" data-testid={`compare-column-${side}`}>
    <select
      disabled={!civs.length} value={selected}
      onChange={(e) => onChange(e.target.value)}
      className="w-full bg-[#12100E] border border-[#2A2421] text-bone px-4 py-3 text-sm uppercase tracking-[0.15em] focus:border-gold/60 outline-none"
      aria-label={t("compare.selectCiv")+" "+side} data-testid={`compare-select-${side}`}
    >
      <option value="">{t("compare.selectCiv")}</option>
      {civs.map((c) => <CivOption key={c.id} civ={c} lang={lang} />)}
    </select>

    {civ && <ComparisonBody civ={civ} t={t} lang={lang} />}
  </div>
);

const ReadingNote = ({ left, right, t, lang }) => {
  const leftName = useTranslated(left?.name || "");
  const rightName = useTranslated(right?.name || "");
  if (!left || !right) return null;
  const displayLeft = leftName || localizedValue(left.name, lang);
  const displayRight = rightName || localizedValue(right.name, lang);

  const starts=[left.era_start,right.era_start],ends=[left.era_end,right.era_end];const dates=[...starts,...ends].every(Number.isFinite);const min=dates?Math.min(...starts):0,max=dates?Math.max(...ends):1;
  const overlap=dates?Math.max(0,Math.min(...ends)-Math.max(...starts)):0;
  return (
    <section className="mt-8 rounded-2xl border border-gold/15 bg-gold/[0.03] p-5">
      <p className="overline text-gold">{t("compare.reading.label")}</p>
      <p className="mt-2 text-sm leading-6 text-bone/65">
        {t("compare.reading.copy").replace("{left}", displayLeft).replace("{right}", displayRight)}
      </p>
      {dates&&<div className="mt-5 space-y-3"><p className="text-xs text-bone/60">{lang==="fr"?"Repères chronologiques des fiches ; coexistence possible, non preuve de contact.":"Dossier date ranges; overlap is not proof of contact."}</p>{[left,right].map((c,i)=><div key={i}><p className="text-sm text-bone mb-1">{i?displayRight:displayLeft} · {c.era_start} — {c.era_end}</p><div className="h-4 bg-bone/10 rounded relative"><div className="absolute h-full rounded" style={{left:((c.era_start-min)/(max-min||1)*100)+"%",width:(Math.max(1,c.era_end-c.era_start)/(max-min||1)*100)+"%",background:i?"#70a99f":"#d4ab59"}}/></div></div>)}<p className="text-sm text-gold">{lang==="fr"?"Chevauchement des périodes indiquées : ":"Overlap of stated periods: "}{overlap} {lang==="fr"?"ans":"years"}</p></div>}
      {lang==="en"&&["mali","songhai"].every(id=>[left.id,right.id].includes(id))&&<div className="mt-7 space-y-4"><h3 className="text-2xl font-serif text-gold">Mali and Songhai · continuity and change</h3><p>Both polities relied in part on the same Sahelian trade networks. Resources and trading towns offer points of continuity, while rulers and forms of political control changed. Compare the roles of merchants, local populations, rulers and centres of learning.</p><p>Accounts of Mansa Musa and gold cannot establish a ranking of imperial wealth. Consider how the sources were produced, which units they use and which periods they describe.</p><a className="underline" href="https://www.metmuseum.org/essays/the-trans-saharan-gold-trade-7th-14th-century">Metropolitan Museum · The Trans-Saharan Gold Trade ↗</a></div>}
      {["mali","songhai"].every(id=>[left.id,right.id].includes(id))&&lang==="fr"&&<div lang="fr" className="mt-7 space-y-4 text-bone/80 leading-relaxed"><h3 className="font-serif text-2xl text-gold">Mali et Songhaï : continuité et transformations</h3><p>Le Mali et le Songhaï se développent dans des configurations politiques différentes, autour de réseaux marchands sahéliens en partie communs. Les ressources et les villes du commerce transsaharien constituent une continuité ; la succession des dominations et les formes de contrôle politique varient. Il faut distinguer le rôle des souverains, les activités des marchands, les institutions savantes et les populations locales.</p><p>La représentation du Mali à travers Mansa Musa et l’or ne doit pas servir de classement de richesse entre empires. Les documents ne décrivent pas toujours les mêmes unités et les mêmes périodes. Une comparaison rigoureuse examine aussi les conditions de production des sources.</p><Link className="text-gold underline" to="/civilization/mali">Dossier Mali →</Link> · <Link className="text-gold underline" to="/civilization/songhai">Dossier Songhaï →</Link><p className="text-xs"><a className="underline" href="https://www.metmuseum.org/essays/the-trans-saharan-gold-trade-7th-14th-century" target="_blank" rel="noreferrer">Metropolitan Museum — recherches sur les échanges transsahariens</a></p></div>}
    </section>
  );
};

function useCivilization(id){
 const [record,set]=useState(null);
 useEffect(()=>{
   let current=true;
   set(null);
   if(id)fetchCivilization(id).then(data=>{if(current)set({id,data})}).catch(()=>{if(current)reportUnavailable()});
   return ()=>{current=false};
 },[id]);
 return record?.id===id?record.data:null;
}
const Compare = () => {
  const { t, lang } = useI18n();
  const [civs, setCivs] = useState([]);
  const [params,change]=useSearchParams();
  const safe=(key,fallback)=>{const value=params.get(key);return value!==null&&/^[a-zA-Z0-9_-]*$/.test(value)?value:fallback};
  const leftId=safe("left","mali"),rightId=safe("right","songhai");
  const choose=key=>value=>{const next=new URLSearchParams(params);next.set(key,value);change(next)};
  const left=useCivilization(leftId),right=useCivilization(rightId);
  const [phase,phaseChange]=useState("loading");
  useEffect(() => {
    let active=true;
    fetchCivilizations().then(data=>{
      if(active){setCivs(data);phaseChange("ready")}
    }).catch(()=>{if(active){phaseChange("failed");reportUnavailable()}});
    return ()=>{active=false};
  }, []);
  const progress=phase==="loading"?(lang==="fr"?"Chargement des civilisations…":"Loading civilizations…"):(lang==="fr"?"Liste indisponible":"List unavailable");
  return (
    <div className="pt-32 pb-24 max-w-[1600px] mx-auto px-6 md:px-10" data-testid="compare-page">
      <p className="overline">{t("page.compare.overline")}</p>
      <h1 className="font-serif text-5xl md:text-6xl text-bone mt-3 tracking-tight" data-testid="compare-title">{t("page.compare.title")}</h1>
      <p className="text-bone/70 max-w-2xl mt-6 font-light">{t("page.compare.lead")}</p>

      <section className="mt-10 grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-gold/20 bg-gold/[0.05] p-5">
          <p className="overline text-gold">{t("compare.corpus.label")}</p>
          <p className="mt-2 font-serif text-3xl text-bone">{phase==="ready"?civs.length:<span className="text-base" role="status">{progress}</span>}</p>
          <p className="mt-1 text-xs text-bone/50">{phase==="ready"?t("compare.corpus.copy"):""}</p>
        </div>
        <Link to="/timeline" className="rounded-xl border border-bone/10 bg-bone/[0.025] p-5 transition hover:border-gold/40">
          <p className="overline">{t("compare.time.label")}</p><p className="mt-2 font-serif text-xl text-bone">{t("compare.time.title")}</p>
          <p className="mt-1 text-xs text-bone/50">{t("compare.time.copy")}</p>
        </Link>
        <Link to="/atlas" className="rounded-xl border border-bone/10 bg-bone/[0.025] p-5 transition hover:border-gold/40">
          <p className="overline">{t("compare.space.label")}</p><p className="mt-2 font-serif text-xl text-bone">{t("compare.space.title")}</p>
          <p className="mt-1 text-xs text-bone/50">{t("compare.space.copy")}</p>
        </Link>
      </section>

      <ReadingNote left={left} right={right} t={t} lang={lang} />

      <div className="flex flex-col lg:flex-row gap-10 mt-10">
        <Column civs={civs} civ={left} selected={leftId} onChange={choose("left")} side="left" t={t} lang={lang} />
        <div className="hidden lg:block w-px bg-[#2A2421]" />
        <Column civs={civs} civ={right} selected={rightId} onChange={choose("right")} side="right" t={t} lang={lang} />
      </div>
    </div>
  );
};

export default Compare;

