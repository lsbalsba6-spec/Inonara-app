import readings from "../data/documentReadings.json";
import registry from "../data/diasporaIndex.json";
import profiles from "../data/archiveProfiles.json";
const relatedCodes=new Set(Object.values(registry).filter(r=>!r.origins&&r.code).map(r=>r.code));
function Coverage({code,lang}){
 const labels=lang==="fr"?["Hors index des archives","Archives avec récit","Archives sans récit","Archives statistiques"]:["Outside archive index","Archives with a story","Records without a story","Statistical archives"];
 return <small className="block text-xs text-bone/75">{labels[profiles[code]||0]}{readings[code]&&(lang==="fr"?" · Lecture documentaire":" · Documentary reading")}{relatedCodes.has(code)&&(lang==="fr"?" · Fiche associée":" · Related profile")}</small>;
}
import CountryFlag from "../components/CountryFlag";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { fetchCountries, fetchCountryDossiers } from "../lib/api";
import { DOSSIERS } from "../data/editorialDossiers";
import { slugify } from "./CountryDetail";
import { mergeCountryRegistry, AFRICAN_CODES } from "../data/countryIndex";
import { FRENCH_COUNTRY_NAMES } from "../data/africa-regions";
import { useI18n } from "../i18n";
import { localizedValue } from "../lib/contentSort";

export function displayCountryName(country, lang = "fr", dossier = null) {
  if (!country || typeof country !== "object") return lang === "fr" ? "Pays inconnu" : "Unknown country";
  const dossierName = localizedValue(dossier?.name, lang);
  const registryName = lang==="fr"?new Intl.DisplayNames(["fr"],{type:"region"}).of(country.iso2):localizedValue(country.display_name ?? country.name, lang);
  return dossierName || (lang === "fr" ? FRENCH_COUNTRY_NAMES[country.iso2] : "") || registryName || country.iso2 || (lang === "fr" ? "Pays inconnu" : "Unknown country");
}

export function buildCountrySlug(country, dossierByIso = new Map()) {
  if (!country || typeof country !== "object") return "";
  const dossier = dossierByIso.get(country.iso2);
  if(country.iso2==="US")return "united-states";
  if(country.iso2==="GA")return "gabon";
  const canonical={CM:"cameroon",CG:"republic-of-the-congo",CD:"democratic-republic-of-the-congo",AO:"angola",GQ:"equatorial-guinea"};
  if(canonical[country.iso2])return canonical[country.iso2];
  return dossier?.slug || slugify(dossier?.name || country.display_name || country.name || country.iso2 || "");
}

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

export default function CountriesList() {
  const { t, lang } = useI18n();
  const [countries, setCountries] = useState([]);
  const [dossiers, setDossiers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [warning, setWarning] = useState("");
  const collator = useMemo(() => new Intl.Collator(lang === "fr" ? "fr" : "en", { sensitivity: "base" }), [lang]);

  useEffect(() => {
    let cancelled = false;

    Promise.allSettled([fetchCountries(), fetchCountryDossiers()]).then(([countryResult, dossierResult]) => {
      if (cancelled) return;

      const nextCountries = countryResult.status === "fulfilled" ? asArray(countryResult.value) : [];
      const nextDossiers = dossierResult.status === "fulfilled" ? asArray(dossierResult.value) : [];

      setCountries(nextCountries);
      setDossiers(nextDossiers);
      setLoading(false);

      if (countryResult.status === "rejected") {
        setWarning(t("countries.warning.list"));
      } else if (dossierResult.status === "rejected") {
        setWarning(t("countries.warning.dossiers"));
      }
    });

    return () => {
      cancelled = true;
    };
  }, [t]);

  const validCountries = useMemo(
    () => mergeCountryRegistry(countries),
    [countries],
  );
  const validDossiers = useMemo(
    () => dossiers.filter((dossier) => dossier && typeof dossier === "object" && dossier.iso2),
    [dossiers],
  );

  const dossierByIso = useMemo(() => new Map(validDossiers.map(c => [c.iso2,c])), [validDossiers]);
  const filtered = validCountries.filter(c => {
    const hay = [displayCountryName(c,lang,dossierByIso.get(c.iso2)),localizedValue(c.name,"en"),c.iso2,...(DOSSIERS[c.iso2]?.points||[]).flatMap(p=>[p.name.fr,p.name.en])].join(" ").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
    return hay.includes(query.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase());
  }).sort((a,b)=>collator.compare(displayCountryName(a,lang,dossierByIso.get(a.iso2)),displayCountryName(b,lang,dossierByIso.get(b.iso2))));
  const separate=new Set(["EH","SH","YT","RE"]);
  const groups = [
    {id:"africa", title:lang==="fr"?"Pays d’Afrique":"African countries", entries:filtered.filter(c=>AFRICAN_CODES.has(c.iso2)&&!separate.has(c.iso2))},
    {id:"territories", title:lang==="fr"?"Autres territoires et espaces à statut particulier":"Other territories and areas with special status",entries:filtered.filter(c=>separate.has(c.iso2))},
    {id:"world", title:lang==="fr"?"Diasporas dans le monde · Pays et territoires":"World diasporas · Countries and territories", entries:filtered.filter(c=>!AFRICAN_CODES.has(c.iso2))}
  ];

  return (
    <div className="pt-[100px] pb-20 px-6 max-w-5xl mx-auto">
      <h1 className="font-serif text-4xl text-bone mb-2">{t("countries.title")}</h1>
      <p className="text-bone/60 mb-6 max-w-3xl">
        {t("countries.copy")}
      </p>

      {warning && (
        <div className="mb-8 rounded border border-gold/30 bg-gold/5 px-4 py-3 text-sm text-bone/75" role="status">
          {warning}
        </div>
      )}

      <input value={query} onChange={e=>setQuery(e.target.value)} aria-label={lang==="fr"?"Rechercher un pays":"Find a country"} placeholder={lang==="fr"?"Pays, territoire ou lieu du parcours…":"Country, territory or featured place…"} className="w-full max-w-xl mb-8 rounded border border-gold/30 bg-bone/5 px-4 py-3 text-bone"/>
      <p className="text-xs text-bone/55 mb-6">{lang==="fr"?"Répertoire géographique mondial. La présence d'un territoire dans l'index ne signifie pas que sa diaspora est déjà documentée.":"Worldwide geographic index. Inclusion does not imply a documented diaspora."} {loading && (lang==="fr"?"Chargement des dossiers existants…":"Loading existing dossiers…")}</p>
      <div className="space-y-12">{groups.filter(group=>group.entries.length).map(group=><section key={group.id} aria-labelledby={group.id}>
        <h2 id={group.id} className="font-serif text-3xl text-gold mb-4">{group.title} <span className="text-bone/50 text-sm">({group.entries.length})</span></h2>
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-2">{group.entries.map(country=>{
          const dossier=dossierByIso.get(country.iso2);
          return <Link key={country.iso2} to={"/country/"+buildCountrySlug(country,dossierByIso)} className="flex items-center justify-between gap-3 border border-bone/10 rounded px-3 py-3 text-bone/75 hover:border-gold/40 hover:text-gold"><span className="flex items-center gap-3"><CountryFlag iso2={country.iso2} className="text-2xl"/><span>{displayCountryName(country,lang,dossier)}<Coverage code={country.iso2} lang={lang}/></span></span>{(dossier||Boolean(DOSSIERS[country.iso2]))&&<span className="text-[10px] uppercase text-gold">{DOSSIERS[country.iso2]?.points?(lang==="fr"?"2 lieux":"2 places"):t("countries.dossier")}</span>}</Link>
        })}</div>
      </section>)}</div>

    </div>
  );
}

