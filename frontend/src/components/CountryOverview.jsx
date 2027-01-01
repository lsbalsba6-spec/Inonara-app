import { useI18n } from "../i18n";
import { useTranslated } from "../lib/useTranslated";
import { localizedText, localizedValue } from "../lib/contentSort";
import CountryShapeMap from "./CountryShapeMap";

const COPY = {
  en: {
    country: "Country",
    identity: "Country profile",
    atGlance: "{country} at a glance",
    flagAlt: "Flag of {country}",
    nationalFlag: "National flag",
    coatAlt: "Coat of arms of {country}",
    nationalCoat: "National coat of arms",
    sourceLicense: "Source and license",
    visualMarkers: "First visual references",
    references: "Reference sources",
    map: "Country map",
    mapHint: "Interactive country outline. Zoom to reveal more geographic detail.",
    author: "Author",
    license: "License",
    source: "Source",
    viewSource: "View source and rights information",
  },
  fr: {
    country: "Pays",
    identity: "Carte d’identité",
    atGlance: "{country} en un regard",
    flagAlt: "Drapeau du {country}",
    nationalFlag: "Drapeau national",
    coatAlt: "Armoiries du {country}",
    nationalCoat: "Armoiries nationales",
    sourceLicense: "Source et licence",
    visualMarkers: "Premiers repères visuels",
    references: "Sources de référence",
    map: "Carte du pays",
    mapHint: "Contour interactif du pays. Zoomez pour faire apparaître davantage de détails géographiques.",
    author: "Auteur",
    license: "Licence",
    source: "Source",
    viewSource: "Voir la source et les informations de droits",
  },
};

function flagEmoji(iso2) {
  const code = String(iso2 || "").toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) return "🏳️";
  return String.fromCodePoint(...[...code].map((char) => 127397 + char.charCodeAt(0)));
}

function Translated({ text, as: Tag = "span", className = "" }) {
  const translated = useTranslated(text || "");
  return <Tag className={className}>{translated || localizedText(text)}</Tag>;
}

function TranslatedImage({ src, alt, className = "" }) {
  const translatedAlt = useTranslated(alt || "");
  return <img src={src} alt={translatedAlt || localizedText(alt)} className={className} />;
}

function FactCard({ label, value }) {
  return (
    <div className="rounded-xl border border-bone/10 bg-bone/[0.025] p-4">
      <Translated text={label} as="p" className="text-[10px] uppercase tracking-[0.18em] text-bone/40" />
      <Translated text={value} as="p" className="mt-2 text-sm leading-relaxed text-bone/85" />
    </div>
  );
}

function SourcePublisher({ value }) {
  const translated = useTranslated(value || "");
  return translated || localizedText(value);
}

function MediaMetadataValue({ value }) {
  const { lang } = useI18n();
  const translated = useTranslated(value || "");
  if (!value) return null;
  return translated || localizedValue(value, lang) || localizedText(value);
}

export function CountryOverview({ dossier, sourceMap = new Map() }) {
  const { lang } = useI18n();
  const copy = COPY[lang] || COPY.en;
  const presentation = dossier?.presentation || {};
  const countryName = dossier?.name?.[lang] || dossier?.name?.fr || dossier?.name?.en || dossier?.country || copy.country;
  const facts = presentation.facts || [];
  const gallery = (dossier?.media_gallery || []).filter((item) => item.image_url).slice(0, 3);
  const overviewSources = (dossier?.overview?.sources || [])
    .map((id) => sourceMap.get(id))
    .filter(Boolean);
  const mapPlaces = dossier?.territory_v8?.places || dossier?.map_visuals?.territory_places || [];

  return (
    <div className="space-y-10">
      <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-2xl border border-gold/20 bg-gradient-to-br from-gold/[0.08] via-bone/[0.025] to-transparent p-6 md:p-8">
          <p className="overline text-gold">{copy.identity}</p>
          <h2 className="mt-3 font-serif text-3xl text-bone md:text-4xl">
            {presentation.heading ? <Translated text={presentation.heading} /> : copy.atGlance.replace("{country}", countryName)}
          </h2>
          <Translated text={dossier?.overview?.summary} as="p" className="mt-4 max-w-3xl text-base leading-8 text-bone/75" />
          {facts.length > 0 && (
            <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {facts.map((item, index) => (
                <FactCard key={item.id || `${localizedText(item.label)}-${index}`} label={item.label} value={item.value} />
              ))}
            </div>
          )}
        </div>

        <div className="grid gap-4">
          <figure className="flex min-h-[190px] flex-col items-center justify-center rounded-2xl border border-bone/10 bg-bone/[0.025] p-5">
            {presentation.flag_url ? (
              <img
                src={presentation.flag_url}
                alt={copy.flagAlt.replace("{country}", countryName)}
                className="w-full max-w-[300px] rounded-md shadow-2xl"
              />
            ) : (
              <div role="img" aria-label={copy.flagAlt.replace("{country}", countryName)} className="text-[7rem] leading-none drop-shadow-2xl">
                {flagEmoji(dossier?.iso2)}
              </div>
            )}
            <figcaption className="mt-3 text-center">
              <p className="font-serif text-lg text-bone">{copy.nationalFlag}</p>
              {presentation.flag_source && (
                <a href={presentation.flag_source} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs text-gold/80 underline">
                  {copy.sourceLicense}
                </a>
              )}
            </figcaption>
          </figure>

          <figure className="overflow-hidden rounded-2xl border border-bone/10 bg-bone/[0.025] p-3">
            <CountryShapeMap dossier={dossier} places={mapPlaces} compact animateGlobe={dossier?.iso2 === "GA"} className="h-[300px] w-full" />
            <figcaption className="px-2 pb-2 pt-3">
              <p className="font-serif text-lg text-bone">{copy.map}</p>
              <p className="mt-1 text-xs leading-relaxed text-bone/45">{copy.mapHint}</p>
            </figcaption>
          </figure>

          {presentation.coat_url && (
            <figure className="flex min-h-[230px] flex-col items-center justify-center rounded-2xl border border-bone/10 bg-bone/[0.025] p-6">
              <img
                src={presentation.coat_url}
                alt={copy.coatAlt.replace("{country}", countryName)}
                className="max-h-44 w-auto"
              />
              <figcaption className="mt-4 text-center">
                <p className="font-serif text-xl text-bone">{copy.nationalCoat}</p>
                {presentation.coat_caption && <Translated text={presentation.coat_caption} as="p" className="mt-1 text-xs text-bone/45" />}
                {presentation.coat_source && (
                  <a href={presentation.coat_source} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs text-gold/80 underline">
                    {copy.sourceLicense}
                  </a>
                )}
              </figcaption>
            </figure>
          )}
        </div>
      </section>

      {gallery.length > 0 && (
        <section>
          <p className="overline text-gold">{copy.visualMarkers}</p>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {gallery.map((item) => (
              <figure key={item.id} className="overflow-hidden rounded-xl border border-bone/10 bg-bone/[0.02]">
                <TranslatedImage src={item.image_url} alt={item.alt || item.title} className="h-56 w-full object-cover" />
                <figcaption className="p-4">
                  <Translated text={item.title} as="p" className="font-serif text-lg text-bone" />
                  {item.caption && <Translated text={item.caption} as="p" className="mt-1 text-xs text-bone/50" />}
                  {(item.author || item.license || item.source_name || item.provenance) && (
                    <div className="mt-3 space-y-1 border-t border-bone/10 pt-3 text-[11px] leading-relaxed text-bone/40">
                      {item.author && <p>{copy.author}: <MediaMetadataValue value={item.author} /></p>}
                      {item.license && <p>{copy.license}: <MediaMetadataValue value={item.license} /></p>}
                      {(item.source_name || item.provenance) && <p>{copy.source}: <MediaMetadataValue value={item.source_name || item.provenance} /></p>}
                    </div>
                  )}
                  {item.source_page && (
                    <a href={item.source_page} target="_blank" rel="noreferrer" className="mt-3 inline-flex text-xs text-gold/85 underline underline-offset-2">
                      {copy.viewSource}
                    </a>
                  )}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {(presentation.source_links?.length > 0 || overviewSources.length > 0) && (
        <section className="rounded-2xl border border-bone/10 bg-bone/[0.02] p-6">
          <p className="overline text-gold">{copy.references}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            {(presentation.source_links || []).map((link) => (
              <a key={link.url} href={link.url} target="_blank" rel="noreferrer" className="rounded-full border border-gold/30 px-4 py-2 text-xs text-gold">
                <Translated text={link.label} />
              </a>
            ))}
            {overviewSources.slice(0, 4).map((source) => (
              <a key={source.id} href={source.url} target="_blank" rel="noreferrer" className="rounded-full border border-bone/15 px-4 py-2 text-xs text-bone/65">
                <SourcePublisher value={source.publisher} />
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default CountryOverview;
