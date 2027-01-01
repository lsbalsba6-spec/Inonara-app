import registryById from "../data/diasporaIndex.json";
import {reportUnavailable} from "../lib/availability";
import { useEffect, useState, useMemo, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  fetchCivilizations,
  fetchRoutes,
  fetchPlaces,
  fetchDiaspora,
  fetchHistoricalPolities,
  fetchHistoricalEntitiesV2,
  fetchPaleoGeography,
  fetchPilotV3,
} from "../lib/api";
import { Slider } from "../components/ui/slider";
import { useI18n } from "../i18n";
import { useTranslated } from "../lib/useTranslated";
import WorldMap from "../components/WorldMap";
import { PALEO_COLORS, paleoBracket } from "../components/PaleoSurface";
import { SLIDER_MIN, SLIDER_MAX, sliderToYear, yearToSlider, modeForYear, eraLabel } from "../lib/timeScale";
import { ATLAS_COLORS } from "../lib/designTokens";
import { getHistoricalDataSource, isPilotV3Enabled } from "../lib/featureFlags";
import DevDataSourceIndicator from "../components/DevDataSourceIndicator";
import { adaptHistoricalEntitiesToLegacyShape } from "../lib/historicalEntityAdapter";
import { buildPilotV3Markers, buildFangProcessDisplay } from "../lib/pilotV3Adapter";
import { getMigrationVisualStyle, selectNonOverlappingLabels } from "../lib/atlasDisplay";
import PilotV3InfoPanel from "../components/PilotV3InfoPanel";

// Milestone markers shown along the non-linear slider track, so users stay
// oriented even though early (geological) time is heavily compressed.
// Visual distinction by migration type: forced (solid, thick — a chattel/
// coerced displacement), voluntary (fine dotted — a matter of individual
// choice, even under hardship), mixed (dash-dot — a route carrying both),
// conquest (long dashes — military/political expansion, not a personal
// migration decision at all). See PR: "difference between forced and
// voluntary migration, varying honestly by period per the data found."
const CURRENT_YEAR = new Date().getFullYear();
const MILESTONES = [
  { year: -300000000, label: { fr: "Pangée", en: "Pangaea" } },
  { year: -250000000, label: { fr: "250 Ma", en: "250 Ma" } },
  { year: -200000000, label: { fr: "Fragmentation", en: "Breakup" } },
  { year: -100000000, label: { fr: "Crétacé", en: "Cretaceous" } },
  { year: -66000000, label: { fr: "Fin des dinosaures", en: "End of the dinosaurs" } },
  { year: -300000, label: { fr: "Homo sapiens", en: "Homo sapiens" } },
  { year: -70000, label: { fr: "Sortie d'Afrique", en: "Out of Africa" } },
  { year: -3500, label: { fr: "Civilisations", en: "Civilizations" } },
  { year: 1885, label: { fr: "Colonisation", en: "Colonization" } },
  { year: 1960, label: { fr: "Indépendances", en: "Independences" } },
  { year: CURRENT_YEAR, label: { fr: "Aujourd'hui", en: "Today" } },
];

const rawText = (value) => {
  if (value === null || value === undefined) return "";
  if (typeof value === "string" || typeof value === "number") return String(value);
  if (typeof value === "object" && !Array.isArray(value)) {
    return value.en || value.fr || value.text || value.name || value.title || "";
  }
  return "";
};

const sourceValue = (source) => {
  if (!source || typeof source !== "object" || Array.isArray(source)) return source;
  return source.title || source.name || source.label || source.publisher || source;
};

function LocalizedText({ value, as: As = "span", fallback = "", ...props }) {
  const translated = useTranslated(value);
  return <As {...props}>{translated || fallback || rawText(value)}</As>;
}

function LocalizedExcerpt({ value, max = 220 }) {
  const translated = useTranslated(value);
  const text = translated || rawText(value);
  return <>{text.slice(0, max)}{text.length > max ? "…" : ""}</>;
}

function LocalizedSourceList({ values = [] }) {
  return (
    <>
      {values.map((source, index) => (
        <span key={`${rawText(sourceValue(source))}-${index}`}>
          {index > 0 ? " · " : ""}
          <LocalizedText value={sourceValue(source)} />
        </span>
      ))}
    </>
  );
}

function AtlasMapLabel({ label, zoomScale }) {
  const translated = useTranslated(label.value ?? label.text);
  return (
    <text
      x={label.x}
      y={label.y}
      fontSize={label.fontSizePx / zoomScale}
      fill={ATLAS_COLORS.textBone}
      textAnchor="middle"
      opacity={label.opacity}
      paintOrder="stroke"
      stroke={ATLAS_COLORS.ocean}
      strokeWidth={3 / zoomScale}
      strokeLinejoin="round"
      style={{ fontFamily: "serif", pointerEvents: "none" }}
    >
      {translated || label.text}
    </text>
  );
}

const Atlas = () => {
  const { t, lang } = useI18n();
  const [civs, setCivs] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [places, setPlaces] = useState([]);
  const [diaspora, setDiaspora] = useState([]);
  const [polities, setPolities] = useState([]);
  const [paleo, setPaleo] = useState([]);
  const [sliderPos, setSliderPos] = useState(SLIDER_MIN);
  const [playing,setPlaying]=useState(false);
  useEffect(()=>{if(!playing)return;const start=performance.now();const initial=sliderPos;let frame;let last=0;const tick=now=>{if(now-last>65){last=now;const next=Math.min(SLIDER_MAX,Math.round(initial+(now-start)*(SLIDER_MAX-SLIDER_MIN)/52000));setSliderPos(next);if(next>=SLIDER_MAX){setPlaying(false);return;}}frame=requestAnimationFrame(tick);};frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame);/* capture starting position once when playback starts */
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[playing]);
  const [activeRoutes, setActiveRoutes] = useState({});
  const [showDiasporaRoutesList, setShowDiasporaRoutesList] = useState(false);
  const [showLegendPanel, setShowLegendPanel] = useState(false);
  const [showPlaces, setShowPlaces] = useState(true);
  const [showDiaspora, setShowDiaspora] = useState(true);
  const [showPolities, setShowPolities] = useState(true);
  const [project, setProject] = useState(null);
  const [routeProjection,setRouteProjection]=useState(null);
  const [zoomScale, setZoomScale] = useState(1);
  const [selected, setSelected] = useState(null);
  const [pilotV3Data, setPilotV3Data] = useState(null);
  const [selectedPilotV3Marker, setSelectedPilotV3Marker] = useState(null);

  useEffect(() => {
    fetchCivilizations().then(setCivs).catch(reportUnavailable);
    fetchPlaces().then(setPlaces).catch(reportUnavailable);
    // Genetic ancestry of humanity is not a diaspora community in the historical sense.
    // Keep the underlying research entry available, but never turn it into a migration pin.
    fetchDiaspora().then(rows=>setDiaspora(rows.filter(d=>!registryById[d.id]?.origins))).catch(reportUnavailable);
    // PR3: feature-flagged data source (?historicalDataSource=v2 in the URL).
    // v1 (default): fetch the original, already-shipped shape directly.
    // v2 (opt-in): fetch the migrated HistoricalEntity schema and adapt it
    // back to the exact same shape via lib/historicalEntityAdapter.js — the
    // rest of this component and WorldMap.jsx render it identically either
    // way, since the adapter's whole job is to make v2 indistinguishable
    // from v1 at the rendering boundary.
    if (getHistoricalDataSource() === "v2") {
      fetchHistoricalEntitiesV2()
        .then((entities) => setPolities(adaptHistoricalEntitiesToLegacyShape(entities)))
        .catch(reportUnavailable);
    } else {
      fetchHistoricalPolities().then(setPolities).catch(reportUnavailable);
    }
    fetchPaleoGeography().then(setPaleo).catch(reportUnavailable);
    fetchRoutes().then((r) => {
      const documentedRoutes=r.filter(x=>!registryById[x.diaspora_id]?.origins&&!/ancient-cold-adaptation|southern-route-|melanesian-admixture-|semang-batek|maniq-thailand|ancient-migration-corridor/.test(String(x.id)));
      setRoutes(documentedRoutes);
      setActiveRoutes(Object.fromEntries(documentedRoutes.map((x) => [x.id, true])));
    }).catch(reportUnavailable);
    // PR pilote 3: additive overlay, OFF by default, opt-in via ?pilotV3=1.
    // Fetching this never affects v1/v2 historical-polities rendering above.
    if (isPilotV3Enabled()) {
      fetchPilotV3().then(setPilotV3Data).catch(reportUnavailable);
    }
  }, []);

  const year = useMemo(() => sliderToYear(sliderPos), [sliderPos]);
  const mode = useMemo(() => modeForYear(year), [year]);

  const onProjectionReady = useCallback((fn) => setProject(() => fn), []);
  const onRouteProjectionReady=useCallback(fn=>setRouteProjection(()=>fn),[]);

  const jumpToYear = (y) => {
    setPlaying(false);
    setSliderPos(yearToSlider(y));
    setSelected(null);
  };

  const pilotV3Markers = useMemo(
    () => (pilotV3Data ? buildPilotV3Markers(pilotV3Data.entities, year) : []),
    [pilotV3Data, year]
  );
  const pilotV3FangProcess = useMemo(() => {
    if (!pilotV3Data) return null;
    const proc = pilotV3Data.entities.find((e) => e.category === "Process" && e.processType === "migration");
    return buildFangProcessDisplay(proc);
  }, [pilotV3Data]);

  const visibleCivs = useMemo(
    () => (mode === "historical" ? civs.filter((c) => year >= c.era_start && year <= c.era_end) : []),
    [civs, year, mode]
  );
  const visiblePolities = useMemo(
    () => (mode === "historical" ? polities.filter((p) => year >= p.era_start && year <= p.era_end) : []),
    [polities, year, mode]
  );
  const visiblePaleo = useMemo(
    () => (mode === "prehistoric" ? paleo.filter((p) => year >= p.era_start && year <= p.era_end) : []),
    [paleo, year, mode]
  );
  const visibleRoutes = useMemo(
    () => routes.filter((r) => {
      // Auto-derived diaspora routes describe historical communities, not prehistoric
      // dispersal. In prehistory only explicitly documented dispersal routes may render.
      if(mode==="prehistoric"&&(r.diaspora_id||String(r.id).startsWith("diaspora-")))return false;
      return year >= (r.era_start ?? -Infinity) && year <= (r.era_end ?? Infinity);
    }),
    [routes, year, mode]
  );

  const visibleHistoricalLabels = useMemo(() => {
    if (mode !== "historical" || !project) return [];
    const candidates = [];

    if (showPolities) {
      for (const polity of visiblePolities) {
        const coords = project(polity.coords[0], polity.coords[1]);
        if (!coords) continue;
        const importance = Number(polity.radius_km || 0);
        const minimumImportance = zoomScale < 1.5 ? 900 : zoomScale < 2.5 ? 420 : zoomScale < 4 ? 160 : 0;
        if (importance < minimumImportance) continue;
        const markerRadius = Math.max(1.2, Math.max(4, Math.min(14, importance / 90)) / zoomScale);
        candidates.push({
          id: `polity-${polity.id}`,
          text: rawText(polity.name),
          value: polity.name,
          x: coords[0],
          y: coords[1] - markerRadius - (7 / zoomScale),
          fontSizePx: zoomScale < 2 ? 11 : 10,
          priority: 3000 + importance,
          opacity: 1,
        });
      }
    }

    for (const marker of pilotV3Markers) {
      const coords = project(marker.coords[0], marker.coords[1]);
      if (!coords) continue;
      candidates.push({
        id: `pilot-${marker.id}`,
        text: rawText(marker.primaryName.value),
        value: marker.primaryName.value,
        x: coords[0],
        y: coords[1] - Math.max(4, 10 / zoomScale) - (7 / zoomScale),
        fontSizePx: 10,
        priority: 4500,
        opacity: marker.style.opacity,
      });
    }

    candidates.sort((a, b) => b.priority - a.priority || a.text.localeCompare(b.text));
    return selectNonOverlappingLabels(candidates, zoomScale, { paddingPx: 7 });
  }, [mode, project, showPolities, visiblePolities, pilotV3Markers, zoomScale]);

  const paleoAge = Math.max(0, -year / 1000000);
  // Match the narrative to the selected period, not to the closest legacy
  // schematic epoch. The reconstruction itself is independent of these texts.
  const geoNarrative = paleoAge >= 250 ? {
    title: {fr:"La Pangée se rassemble",en:"Pangaea assembles"},
    text: {fr:"À la fin du Paléozoïque, la plupart des terres émergées se réunissent progressivement. Les futures Afrique, Amériques et Eurasie appartiennent à un ensemble continental entouré par le vaste océan Panthalassa. La carte restitue une estimation des mers et des reliefs de cette époque, sans frontières modernes.",en:"In the late Paleozoic, most land progressively gathered into one supercontinent. The future Africa, Americas and Eurasia were part of this landmass surrounded by the vast Panthalassa Ocean. The map estimates ancient seas and terrain, without modern borders."},
    source:"https://www.usgs.gov/faqs/what-was-pangea"
  } : paleoAge >= 201 ? {
    title:{fr:"Le supercontinent au Trias",en:"The supercontinent in the Triassic"},
    text:{fr:"La Pangée réunit encore l’essentiel des terres. Le golfe de la Téthys s’étend entre des masses continentales. Les premiers dinosaures apparaissent au cours du Trias ; aucun humain n’existe à cette époque.",en:"Pangaea still contains most land. The Tethys sea extends between continental masses. The first dinosaurs appear during the Triassic; humans do not yet exist."},
    source:"https://www.usgs.gov/faqs/what-was-pangea"
  } : paleoAge >= 100 ? {
    title:{fr:"L’ouverture progressive des océans",en:"The oceans begin to open"},
    text:{fr:"À partir de la fin du Trias et du début du Jurassique, des zones de rift s’élargissent. L’Atlantique commence à se former entre les fragments de la Pangée. L’Afrique et l’Amérique du Sud continuent leur séparation au Crétacé, sur des millions d’années.",en:"From the late Triassic and early Jurassic, rifts widen. The Atlantic begins to form between fragments of Pangaea. Africa and South America continue separating during the Cretaceous over millions of years."},
    source:"https://www.usgs.gov/faqs/what-was-pangea"
  } : paleoAge > 66 ? {
    title:{fr:"Le monde du Crétacé",en:"The Cretaceous world"},
    text:{fr:"Les océans et les continents se rapprochent peu à peu de leur configuration actuelle. De vastes mers recouvrent certaines régions aujourd’hui émergées. Les couleurs indiquent les classes d’altitude estimées, non des pays ni des biomes.",en:"Oceans and continents gradually approach their present configuration. Broad seas cover some regions that are now dry land. Colors indicate estimated elevation classes, not countries or biomes."},
    source:"https://doi.org/10.5281/zenodo.5460860"
  } : paleoAge >= 60 ? {
    title:{fr:"La fin du Crétacé",en:"The end of the Cretaceous"},
    text:{fr:"Vers 66 millions d’années, l’impact d’un astéroïde provoque une crise écologique majeure. Les dinosaures non aviens disparaissent ; les oiseaux survivent. Les continents continuent ensuite de se déplacer, et les mammifères se diversifient.",en:"Around 66 million years ago, an asteroid impact triggers a major ecological crisis. Non-avian dinosaurs disappear; birds survive. Continents keep moving and mammals diversify."},
    source:"https://naturalhistory.si.edu/education/teaching-resources/paleontology/extinction-over-time"
  } : {
    title:{fr:"Vers le monde contemporain",en:"Towards the modern world"},
    text:{fr:"Au Cénozoïque, les plaques poursuivent leurs déplacements. Bien avant les premiers Homo sapiens, les grands continents ont une disposition proche de celle d’aujourd’hui. Les cartes de ce modèle sont espacées de cinq millions d’années et ne représentent pas les détails des glaciations récentes.",en:"During the Cenozoic, plates continue moving. Long before Homo sapiens, the major continents were arranged much as they are today. This model is sampled every five million years and does not show the details of recent glaciations."},
    source:"https://doi.org/10.5281/zenodo.5460860"
  };
  const originNarrative = {
    title:{fr:"Homo sapiens : des origines africaines",en:"Homo sapiens: African origins"},
    text:{fr:"Des fossiles datés d’environ 300 000 ans à Jebel Irhoud, au Maroc, comptent parmi les plus anciennes traces connues de notre espèce. D’autres découvertes en Afrique suggèrent une histoire complexe de populations réparties sur le continent. Ce repère n’est ni un lieu d’origine unique ni une frontière ethnique : c’est un site documenté.",en:"Fossils dated to around 300,000 years ago at Jebel Irhoud in Morocco are among the earliest known evidence of our species. Other African discoveries suggest a complex history of populations across the continent. This marker is a documented site, not a single birthplace or ethnic boundary."},
    source:"https://humanorigins.si.edu/research/whats-hot-human-origins/our-species-arose-least-300000-years-ago"
  };
  const originSite = {kind:"paleo",id:"jebel-irhoud-fossils",name:"Jebel Irhoud",coords:[31.899,-8.865],summary:originNarrative.text,sources:["Smithsonian Human Origins Program (2017)"],source:originNarrative.source,color:"#f3cf75"};
  const isOrigins = mode === "prehistoric" && year < -70000;
  const bracket = paleoBracket(paleoAge);
  const exactFrame = bracket.t < 0.0001 || bracket.t > 0.9999;
  const frameLabel = exactFrame ? (bracket.t > .9999 ? bracket.older : bracket.younger) + " Ma" : bracket.older + "–" + bracket.younger + " Ma";
  const paleoTitle = geoNarrative.title;
  const paleoCaption = lang==="fr" ? "Modèle de reliefs et d’océans, sans frontières modernes. Les transitions entre les reconstructions de 5 Ma sont interpolées visuellement." : "Elevation and ocean model without modern borders. Transitions between 5 Ma reconstructions are visual interpolations.";
  const toPolyPoints = (coords) => {
    if (!project) return "";
    return coords
      .map(([lat, lon]) => project(lat, lon))
      .filter(Boolean)
      .map(([x, y]) => `${x},${y}`)
      .join(" ");
  };

  return (
    <div className="pt-[72px] min-h-[100svh] lg:h-[100dvh] flex flex-col" data-testid="atlas-page"><h1 className="sr-only">{lang==="fr"?"Atlas historique interactif":"Interactive historical atlas"}</h1>
      <DevDataSourceIndicator />
      {isPilotV3Enabled() && (
        <div
          className="fixed top-[90px] right-2 z-[600] text-[0.6rem] px-2 py-1 rounded bg-black/70 text-gold font-mono"
          data-testid="pilot-v3-active-indicator"
        >
          {lang === "fr" ? "Prototype v3 actif (Gabon/Afrique centrale)" : "Prototype v3 active (Gabon/Central Africa)"}
        </div>
      )}
      {mode === "historical" && pilotV3FangProcess && (
        <div
          className="fixed bottom-4 right-2 z-[600] glass rounded-lg p-3 max-w-[220px] text-[0.65rem]"
          data-testid="pilot-v3-fang-process-banner"
        >
          <p className="text-gold mb-1"><LocalizedText value={pilotV3FangProcess.label} /></p>
          {pilotV3FangProcess.phases.map((phase, i) => (
            <p key={i} className="text-bone/70 mb-1">
              • <LocalizedText value={phase.label} /> (<LocalizedText value={phase.period} />)
            </p>
          ))}
          <p className="text-amber-400/80 mt-1">⚠ <LocalizedText value={pilotV3FangProcess.warningNote} /></p>
        </div>
      )}
      {selectedPilotV3Marker && (
        <PilotV3InfoPanel marker={selectedPilotV3Marker} onClose={() => setSelectedPilotV3Marker(null)} />
      )}
      {/* Keep the date in normal flow so the mobile header never obscures it. */}
      <div className="bg-[#0d171a] border-b border-gold/20 px-4 py-3 text-center" data-testid="atlas-era-indicator">
        <p className="font-serif text-gold text-lg md:text-xl">{eraLabel(year, lang)}</p>
        {mode==="geological"&&<p className="text-[11px] text-bone/70 mt-1">{paleoTitle[lang] || paleoTitle.en} · {lang==="fr"?"Modèle":"Model"} {frameLabel}</p>}
        {mode==="prehistoric"&&<p className="text-[11px] text-bone/70 mt-1">{lang==="fr"?"Préhistoire · littoraux actuels à titre de repère, déplacements approximatifs":"Prehistory · modern coastlines for reference, approximate movements"}</p>}
      </div>

      {/* Map */}
      <div className="relative h-[clamp(245px,42svh,400px)] lg:flex-1 lg:h-auto lg:min-h-[300px] bg-[#173d57]">
        <div className="hidden sm:block absolute bottom-3 left-3 z-[500] glass rounded-lg border border-gold/20 px-3 py-2 max-w-[250px]" data-testid="equal-earth-badge">
          <p className="text-[0.6rem] uppercase tracking-[0.18em] text-gold">{lang === "fr" ? "Projection Equal Earth" : "Equal Earth projection"}</p>
          <p className="mt-1 text-[0.65rem] leading-4 text-bone/55">{t("atlas.equalEarth.copy")}</p>
        </div>
        <WorldMap
          variant="atlas" modernBorders={mode==="historical"&&year>=1900} paleoAge={mode==="geological"?paleoAge:null} onRouteProjectionReady={onRouteProjectionReady}
          onProjectionReady={onProjectionReady}
          onZoomChange={setZoomScale}
          highlightAfrica={mode !== "geological"}
          geoFusion={null}
        >
          {/* A dated fossil locality, not a claim that one village was the cradle of all humanity. */}
          {mode==="prehistoric"&&project&&(()=>{
            const point=project(...originSite.coords); if(!point)return null;
            const r=6/Math.sqrt(zoomScale);
            return <g role="button" tabIndex={0} aria-label={lang==="fr"?"Jebel Irhoud, site fossilifère":"Jebel Irhoud fossil site"} onClick={()=>setSelected(originSite)} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();setSelected(originSite);}}} style={{cursor:"pointer"}} data-testid="origin-jebel-irhoud">
              <circle cx={point[0]} cy={point[1]} r={Math.max(12/zoomScale,r)} fill="transparent"/>
              <circle cx={point[0]} cy={point[1]} r={r} fill="#f3cf75" stroke="#152b35" strokeWidth={1.5/zoomScale}/>
              <text x={point[0]+9/zoomScale} y={point[1]-9/zoomScale} fontSize={12/zoomScale} fill="#f5ead4" stroke="#163d50" strokeWidth={3/zoomScale} paintOrder="stroke" pointerEvents="none">Jebel Irhoud</text>
            </g>;
          })()}
          {/* Prehistoric mode: land bridges */}
          {mode === "prehistoric" && project && visiblePaleo.map((p) => (
            <polygon
              key={p.id}
              points={toPolyPoints(p.polygon)}
              fill={p.color}
              fillOpacity={0.22}
              stroke={p.color}
              strokeWidth={1}
              strokeDasharray="3 3"
              onClick={() => setSelected({ kind: "paleo", ...p })}
              style={{ cursor: "pointer" }}
            />
          ))}

          {/* Migration routes — shown in prehistoric AND historical modes,
              filtered by year. Now clickable: a wider invisible stroke
              underneath handles the tap (a thin dashed polyline is hard to
              hit precisely on mobile), and clicking opens the same detail
              panel used for other markers. */}
          {mode !== "geological" && routeProjection && visibleRoutes.map((r) => {
            if (activeRoutes[r.id] === false) return null;
            const isSelected = selected?.kind === "route" && selected?.id === r.id;
            const migrationStyle = getMigrationVisualStyle(r.migration_type);
            return (
              <g key={r.id} onClick={() => setSelected({ kind: "route", ...r })} style={{ cursor: "pointer" }}>
                <path
                  d={routeProjection(r.points)}
                  fill="none"
                  stroke="transparent"
                  strokeWidth={18}
                />
                {isSelected && (
                  <path
                    d={routeProjection(r.points)}
                    fill="none"
                    stroke="#F5F5F0"
                    strokeWidth={5}
                    opacity={0.5}
                    style={{ pointerEvents: "none" }}
                  />
                )}
                <path
                  d={routeProjection(r.points)}
                  fill="none"
                  stroke={migrationStyle.color}
                  strokeWidth={(isSelected ? migrationStyle.width + 1 : migrationStyle.width) / Math.max(1, Math.sqrt(zoomScale))}
                  strokeDasharray={migrationStyle.dasharray}
                  opacity={isSelected ? 1 : 0.88}
                  style={{ pointerEvents: "none" }}
                />
              </g>
            );
          })}

          {/* Historical mode: empires, civs, places, diaspora, pilot v3.
              FIX: shapes and labels are now rendered in TWO SEPARATE passes
              — all circles/shapes first, then ALL text labels afterward —
              so a later-drawn marker's circle can never cover an
              earlier-drawn marker's name label (a real z-order bug: SVG
              draws later elements on top of earlier ones, and with many
              overlapping entities, labels were sometimes hidden behind
              other points). */}
          {mode === "historical" && showPolities && project && visiblePolities.map((p) => {
            const c = project(p.coords[0], p.coords[1]);
            if (!c) return null;
            const r = Math.max(1.2, Math.max(4, Math.min(14, p.radius_km / 90)) / zoomScale);
            return (
              <g key={p.id} onClick={() => setSelected({ kind: "polity", ...p })} style={{ cursor: "pointer" }}>
                <circle cx={c[0]} cy={c[1]} r={Math.max(12, r)} fill="transparent" />
                <circle cx={c[0]} cy={c[1]} r={r} fill={p.color} fillOpacity={0.14} stroke={p.color} strokeWidth={1.3 / zoomScale} strokeDasharray="4 3" style={{ pointerEvents: "none" }} />
              </g>
            );
          })}

          {mode === "historical" && project && pilotV3Markers.map((marker) => {
            const c = project(marker.coords[0], marker.coords[1]);
            if (!c) return null;
            const size = Math.max(4, 10 / zoomScale);
            const { style } = marker;
            return (
              <g
                key={marker.id}
                onClick={() => setSelectedPilotV3Marker(marker)}
                style={{ cursor: "pointer" }}
                data-testid={`pilot-v3-marker-${marker.id}`}
              >
                <circle cx={c[0]} cy={c[1]} r={Math.max(10, 16 / zoomScale)} fill="transparent" />
                <rect
                  x={c[0] - size / 2}
                  y={c[1] - size / 2}
                  width={size}
                  height={size}
                  transform={`rotate(45 ${c[0]} ${c[1]})`}
                  fill="none"
                  stroke={ATLAS_COLORS.gold}
                  strokeWidth={1.5 / zoomScale}
                  strokeOpacity={style.opacity}
                  strokeDasharray={style.dash === "dotted" ? "2 2" : style.dash === "dashed" ? "5 3" : undefined}
                />
                {style.warningBadge && (
                  <circle cx={c[0] + size / 2 + 2} cy={c[1] - size / 2 - 2} r={3 / zoomScale} fill={ATLAS_COLORS.deepRed} />
                )}
              </g>
            );
          })}

          {mode === "historical" && project && visibleCivs.map((c) => {
            const p = project(c.coords[0], c.coords[1]);
            if (!p) return null;
            return (
              <g key={c.id} onClick={() => setSelected({ kind: "civ", ...c })} style={{ cursor: "pointer" }}>
                <circle cx={p[0]} cy={p[1]} r={12} fill="transparent" />
                <circle cx={p[0]} cy={p[1]} r={Math.max(1.5, 6 / zoomScale)} fill={ATLAS_COLORS.gold} stroke={ATLAS_COLORS.gold} strokeWidth={Math.max(0.5, 2 / zoomScale)} fillOpacity={0.9} style={{ pointerEvents: "none" }} />
              </g>
            );
          })}

          {mode === "historical" && showPlaces && project && places.map((p) => {
            const pt = project(p.coords[0], p.coords[1]);
            if (!pt) return null;
            return (
              <g key={p.id} onClick={() => setSelected({ kind: "place", ...p })} style={{ cursor: "pointer" }}>
                <circle cx={pt[0]} cy={pt[1]} r={12} fill="transparent" />
                <circle cx={pt[0]} cy={pt[1]} r={Math.max(0.8, 3 / zoomScale)} fill={ATLAS_COLORS.amber} stroke={ATLAS_COLORS.amber} strokeWidth={Math.max(0.3, 1.2 / zoomScale)} fillOpacity={0.9} style={{ pointerEvents: "none" }} />
              </g>
            );
          })}

          {mode === "historical" && showDiaspora && project && diaspora.map((d) => {
            const pt = project(d.coords[0], d.coords[1]);
            if (!pt) return null;
            return (
              <g key={d.id} onClick={() => setSelected({ kind: "diaspora", ...d })} style={{ cursor: "pointer" }}>
                <circle cx={pt[0]} cy={pt[1]} r={12} fill="transparent" />
                <circle cx={pt[0]} cy={pt[1]} r={Math.max(1, 4 / zoomScale)} fill={ATLAS_COLORS.deepRed} stroke={ATLAS_COLORS.deepRed} strokeWidth={Math.max(0.3, 1.2 / zoomScale)} fillOpacity={0.9} style={{ pointerEvents: "none" }} />
              </g>
            );
          })}

          {/* LABELS PASS — collision-filtered in screen space. */}
          {mode === "historical" && visibleHistoricalLabels.map((label) => (
            <AtlasMapLabel key={`label-${label.id}`} label={label} zoomScale={zoomScale} />
          ))}

          {/* SELECTED-MARKER HIGHLIGHT — a pulsing bright ring around
              whichever point is currently open in the detail panel, so it's
              always clear which marker the displayed info belongs to.
              Rendered last (on top of everything) and re-projects the
              selected entity's own coords, so it works for any marker type. */}
          {mode === "historical" && project && selected && selected.coords && (
            (() => {
              const c = project(selected.coords[0], selected.coords[1]);
              if (!c) return null;
              return (
                <g style={{ pointerEvents: "none" }} data-testid="selected-marker-highlight">
                  <circle cx={c[0]} cy={c[1]} r={10 / zoomScale} fill="none" stroke="#F5F5F0" strokeWidth={2 / zoomScale} opacity={0.95}>
                    <animate attributeName="r" values={`${7 / zoomScale};${13 / zoomScale};${7 / zoomScale}`} dur="1.4s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.95;0.4;0.95" dur="1.4s" repeatCount="indefinite" />
                  </circle>
                  <circle cx={c[0]} cy={c[1]} r={3 / zoomScale} fill="#F5F5F0" opacity={0.95} />
                </g>
              );
            })()
          )}

          {mode === "historical" && project && selectedPilotV3Marker && (
            (() => {
              const c = project(selectedPilotV3Marker.coords[0], selectedPilotV3Marker.coords[1]);
              if (!c) return null;
              return (
                <g style={{ pointerEvents: "none" }} data-testid="selected-pilot-v3-highlight">
                  <circle cx={c[0]} cy={c[1]} r={10 / zoomScale} fill="none" stroke="#F5F5F0" strokeWidth={2 / zoomScale} opacity={0.95}>
                    <animate attributeName="r" values={`${7 / zoomScale};${13 / zoomScale};${7 / zoomScale}`} dur="1.4s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.95;0.4;0.95" dur="1.4s" repeatCount="indefinite" />
                  </circle>
                </g>
              );
            })()
          )}
        </WorldMap>

        {/* Side panel */}
        <aside className="hidden xl:block absolute top-3 left-3 z-[400] glass w-[260px] max-h-[70%] overflow-y-auto" data-testid="atlas-side-panel">
          {mode === "historical" && (
            <>
              <div className="p-5 border-b border-[#2A2421]">
                <p className="overline">{t("atlas.activeIn").replace("{era}", eraLabel(year, lang))}</p>
                <p className="font-serif text-2xl text-bone mt-2">{year===CURRENT_YEAR?(lang==="fr"?"Communautés actuelles":"Today's communities"):t("atlas.civsCount").replace("{n}", visibleCivs.length)}</p>
                {year===CURRENT_YEAR&&<p className="text-bone/70 text-xs mt-2">{diaspora.length} {lang==="fr"?"communautés répertoriées · ":"listed communities · "}{places.length} {lang==="fr"?"lieux de mémoire répertoriés":"listed heritage places"}</p>}
                {visiblePolities.length > 0 && (
                  <p className="text-bone/50 text-xs mt-1">{t("atlas.politiesCount").replace("{n}", visiblePolities.length)}</p>
                )}
              </div>
              <ul className="divide-y divide-[#2A2421]">
                {visibleCivs.map((c) => (
                  <li key={c.id}>
                    <Link to={`/civilization/${c.id}`} className="block px-5 py-4 hover:bg-[#1A1614] transition-colors group" data-testid={`atlas-civ-${c.id}`}>
                      <p className="font-serif text-lg text-bone group-hover:text-gold transition-colors"><LocalizedText value={c.name} /></p>
                      <p className="text-bone/60 text-xs uppercase tracking-[0.15em] mt-1">{t(`region.${c.region}`)}</p>
                    </Link>
                  </li>
                ))}
                {year===CURRENT_YEAR?<li className="p-5 text-sm"><Link to="/diaspora" className="text-gold underline">{lang==="fr"?"Explorer le répertoire des diasporas":"Explore the diaspora directory"}</Link></li>:visibleCivs.length===0&&<li className="p-5 text-bone/60 text-sm">{lang==="fr"?"Aucune civilisation renseignée dans le corpus pour cette date.":"No civilization is catalogued for this date."}</li>}
              </ul>
            </>
          )}

          {mode === "prehistoric" && (
            <>
              <div className="p-5 border-b border-[#2A2421]">
                <p className="overline">{eraLabel(year, lang)}</p>
                <p className="font-serif text-xl text-bone mt-2">{isOrigins?originNarrative.title[lang]:t("atlas.prehistoric.title")}</p>
                <p className="text-bone/60 text-xs mt-2 leading-relaxed">{isOrigins?originNarrative.text[lang]:t("atlas.prehistoric.copy")}</p>
                <button type="button" onClick={()=>setSelected(originSite)} className="mt-3 text-left text-gold text-xs underline">Jebel Irhoud</button>
                <a href={originNarrative.source} target="_blank" rel="noreferrer" className="block text-xs mt-2 text-bone/60 underline">Smithsonian Human Origins</a>
              </div>
              <ul className="divide-y divide-[#2A2421]">
                {visiblePaleo.map((p) => (
                  <li key={p.id} className="px-5 py-4 cursor-pointer" onClick={() => setSelected({ kind: "paleo", ...p })}>
                    <p className="font-serif text-base text-bone"><LocalizedText value={p.name} /></p>
                    <p className="text-bone/60 text-xs mt-1 leading-relaxed"><LocalizedText value={p.summary} /></p>
                  </li>
                ))}
                {visiblePaleo.length === 0 && <li className="p-5 text-bone/60 text-sm">{t("atlas.prehistoric.empty")}</li>}
              </ul>
            </>
          )}

          {mode === "geological" && (
            <>
              <div className="p-5 border-b border-[#2A2421]">
                <p className="overline">{eraLabel(year,lang)}</p>
                <p className="font-serif text-xl text-bone mt-2">{geoNarrative.title[lang]}</p>
                <p className="text-bone/75 text-xs mt-2 leading-relaxed">{geoNarrative.text[lang]}</p>
                <a href={geoNarrative.source} target="_blank" rel="noreferrer" className="block text-xs mt-2 text-gold underline">{lang==="fr"?"Source du récit":"Narrative source"}</a>
                <p className="text-bone/40 text-[0.65rem] mt-3 italic leading-relaxed">
                  {paleoCaption}
                </p>
              </div>
              <div className="p-5 border-t border-[#2A2421]">
                <p className="text-bone/60 text-[0.65rem] leading-relaxed">{t("atlas.sources")} : <a className="underline" href="https://doi.org/10.5281/zenodo.5460860" target="_blank" rel="noreferrer">Scotese &amp; Wright (2018), PALEOMAP PaleoDEMs</a> · CC BY 4.0 · 1°</p>
              </div>
            </>
          )}
        </aside>

        {/* Legend toggle — always visible, on mobile too (previously the
            legend itself was hidden below the md breakpoint, meaning it
            never appeared on phones at all). */}
        <button
          onClick={() => setShowLegendPanel((v) => !v)}
          className="absolute bottom-3 right-3 z-[401] glass px-3 py-2 text-[0.65rem] uppercase tracking-[0.15em] text-gold"
          data-testid="legend-toggle-button"
          aria-expanded={showLegendPanel}
        >
          {showLegendPanel ? t("atlas.legend.hide") : t("atlas.legend.show")}
        </button>

        {/* Legend — content adapts to the active mode (geological /
            prehistoric / historical), since lines and points appear in all
            three, not just "historical". */}
        {showLegendPanel && (
          <div className="absolute bottom-14 right-3 z-[400] glass p-4 max-h-[80%] overflow-y-auto w-[85vw] max-w-xs" data-testid="route-legend">
            <p className="overline mb-3">{t("atlas.layers")}</p>

            {mode === "geological" && (
              <div className="space-y-2">
                {(lang==="fr"?["Océans profonds","Mers peu profondes","Basses terres","Terres élevées","Montagnes","Très hautes altitudes"]:["Deep oceans","Shallow seas","Lowlands","Uplands","Mountains","High elevations"]).map((label,i)=><div key={label} className="flex items-center gap-3"><span className="w-5 h-3 rounded-sm" style={{background:PALEO_COLORS[i]}}/><span className="text-bone/90 text-xs">{label}</span></div>)}
                <p className="text-bone/60 text-xs">{paleoCaption}</p>
              </div>
            )}

            {mode === "prehistoric" && (
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <span className="w-3 h-3 rounded-sm" style={{ background: ATLAS_COLORS.amber, opacity: 0.5 }} />
                  <span className="text-bone/80 text-xs">
                    {lang === "fr" ? "Ponts terrestres (zone approximative, mer basse)" : "Land bridges (approximate area, low sea level)"}
                  </span>
                </div>
                <div className="h-px bg-[#2A2421] my-2" />
                {visibleRoutes.filter((r) => !r.id.startsWith("diaspora-") && activeRoutes[r.id] !== false).length > 0 && (
                  <p className="text-bone/60 text-[0.65rem] mb-1">{t("atlas.activeMigrationRoutes")}</p>
                )}
                {visibleRoutes.filter((r) => !r.id.startsWith("diaspora-")).map((r) => (
                  <label key={r.id} className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={activeRoutes[r.id] !== false}
                      onChange={(e) => setActiveRoutes((s) => ({ ...s, [r.id]: e.target.checked }))}
                      className="accent-gold"
                      data-testid={`route-toggle-${r.id}`}
                    />
                    <span className="w-6 h-[2px]" style={{ background: getMigrationVisualStyle(r.migration_type).color }} />
                    <span className="text-bone/80 text-xs"><LocalizedText value={r.name} /></span>
                  </label>
                ))}
              </div>
            )}

            {mode === "historical" && (
              <div className="space-y-2">
                <p className="text-bone/60 text-[0.65rem] uppercase tracking-wider mb-1">{t("atlas.migrationStyles")}</p>
                <div className="flex items-center gap-3">
                  <span className="w-6 h-[2px]" style={{ background: "#7B2D26" }} />
                  <span className="text-bone/80 text-xs">{t("atlas.migration.forced")}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-6 h-[2px]" style={{ background: "#4ade80", borderTop: "2px dotted #4ade80", height: 0 }} />
                  <span className="text-bone/80 text-xs">{t("atlas.migration.voluntary")}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-6" style={{ borderTop: `2px dashed ${ATLAS_COLORS.amber}` }} />
                  <span className="text-bone/80 text-xs">{t("atlas.migration.mixed")}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-6" style={{ borderTop: "2px dashed #9CA3AF" }} />
                  <span className="text-bone/80 text-xs">{t("atlas.migration.conquest")}</span>
                </div>
                <div className="h-px bg-[#2A2421] my-2" />
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={showPolities} onChange={(e) => setShowPolities(e.target.checked)} className="accent-gold" data-testid="toggle-polities" />
                  <span className="w-2 h-2 rounded-full border border-dashed" style={{ borderColor: ATLAS_COLORS.gold }} />
                  <span className="text-bone/80 text-xs">{t("atlas.polities")}</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={showPlaces} onChange={(e) => setShowPlaces(e.target.checked)} className="accent-gold" data-testid="toggle-places" />
                  <span className="w-2 h-2 rounded-full" style={{ background: ATLAS_COLORS.amber }} />
                  <span className="text-bone/80 text-xs">{t("atlas.heritagePlaces")}</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={showDiaspora} onChange={(e) => setShowDiaspora(e.target.checked)} className="accent-gold" data-testid="toggle-diaspora" />
                  <span className="w-2 h-2 rounded-full" style={{ background: ATLAS_COLORS.deepRed }} />
                  <span className="text-bone/80 text-xs">{t("atlas.diasporaCommunities")}</span>
                </label>
                <div className="h-px bg-[#2A2421] my-2" />
                {visibleRoutes.filter((r) => !r.id.startsWith("diaspora-")).map((r) => (
                  <label key={r.id} className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={activeRoutes[r.id] !== false}
                      onChange={(e) => setActiveRoutes((s) => ({ ...s, [r.id]: e.target.checked }))}
                      className="accent-gold"
                      data-testid={`route-toggle-${r.id}`}
                    />
                    <span className="w-6 h-[2px]" style={{ background: getMigrationVisualStyle(r.migration_type).color }} />
                    <span className="text-bone/80 text-xs"><LocalizedText value={r.name} /></span>
                  </label>
                ))}

                {visibleRoutes.some((r) => r.id.startsWith("diaspora-")) && (
                  <div className="mt-2">
                    <button
                      onClick={() => setShowDiasporaRoutesList((v) => !v)}
                      className="flex items-center justify-between w-full text-left"
                      data-testid="toggle-diaspora-routes-section"
                      aria-expanded={showDiasporaRoutesList}
                    >
                      <span className="text-bone/60 text-xs uppercase tracking-wider">
                        {t("atlas.diasporaRoutes").replace("{n}", visibleRoutes.filter((r) => r.id.startsWith("diaspora-")).length)}
                      </span>
                      <span className="text-bone/40 text-xs" aria-hidden="true">{showDiasporaRoutesList ? "▾" : "▸"}</span>
                    </button>
                    {showDiasporaRoutesList && (
                      <div className="max-h-48 overflow-y-auto mt-2 pr-1 space-y-1.5">
                        {visibleRoutes.filter((r) => r.id.startsWith("diaspora-")).map((r) => (
                          <label key={r.id} className="flex items-center gap-3 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={activeRoutes[r.id] !== false}
                              onChange={(e) => setActiveRoutes((s) => ({ ...s, [r.id]: e.target.checked }))}
                              className="accent-gold"
                              data-testid={`route-toggle-${r.id}`}
                            />
                            <span className="w-6 h-[2px] shrink-0" style={{ background: r.color }} />
                            <span className="text-bone/80 text-[0.65rem] leading-tight"><LocalizedText value={r.name} /></span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Selected marker detail card */}
        {selected && (
          <div className="absolute bottom-28 left-1/2 -translate-x-1/2 z-[600] glass w-[92%] max-w-[420px] p-5" data-testid="marker-detail-card">
            <button
              onClick={() => setSelected(null)}
              className="absolute top-3 right-4 text-bone/50 hover:text-bone text-lg"
              data-testid="close-detail"
              aria-label={lang === "fr" ? "Fermer les détails" : "Close details"}
            >×</button>
            <p className="overline text-[0.6rem]" style={{ color: selected.color || ATLAS_COLORS.gold }}>
              {selected.kind === "civ" && `${t("atlas.kind.civ")} · ${t(`region.${selected.region}`)}`}
              {selected.kind === "place" && <><LocalizedText value={selected.type} /> · <LocalizedText value={selected.era} /></>}
              {selected.kind === "diaspora" && `Diaspora · ${t(`region.${selected.region}`)}`}
              {selected.kind === "polity" && t("atlas.kind.polity")}
              {selected.kind==="paleo"&&(selected.id==="jebel-irhoud-fossils"?(lang==="fr"?"Site fossilifère documenté":"Documented fossil site"):t("atlas.kind.paleo"))}
              {selected.kind === "route" && t("atlas.kind.route")}
            </p>
            <p className="font-serif text-xl text-bone mt-1"><LocalizedText value={selected.name} /></p>
            {selected.kind === "route" && (
              <p className="text-bone/70 text-sm mt-2"><LocalizedText value={selected.era} /></p>
            )}
            {selected.kind === "route" && selected.migration_type && (
              <span
                className="inline-block mt-2 text-[0.6rem] uppercase tracking-wider px-2 py-0.5 rounded-full border"
                style={{
                  borderColor: { forced: "#7B2D26", voluntary: "#4ade80", mixed: ATLAS_COLORS.amber, conquest: "#9CA3AF" }[selected.migration_type] || "#9CA3AF",
                  color: { forced: "#7B2D26", voluntary: "#4ade80", mixed: ATLAS_COLORS.amber, conquest: "#9CA3AF" }[selected.migration_type] || "#9CA3AF",
                }}
              >
                {{ forced: t("atlas.migration.forced"), voluntary: t("atlas.migration.voluntary"), mixed: t("atlas.migration.mixed"), conquest: t("atlas.migration.conquest") }[selected.migration_type]}
              </span>
            )}
            <p className="text-bone/70 text-sm mt-2 leading-relaxed">
              {selected.id==="jebel-irhoud-fossils"?<LocalizedText value={selected.summary}/>:<LocalizedExcerpt value={selected.summary || selected.blurb || ""} />}
            </p>
            {selected.source&&<a href={selected.source} target="_blank" rel="noreferrer" className="block mt-3 text-xs text-gold underline">{lang==="fr"?"Lire la source scientifique":"Read the scientific source"}</a>}
            {selected.sources && (
              <p className="text-bone/40 text-[0.65rem] mt-3 italic leading-relaxed">{t("atlas.sources")} : <LocalizedSourceList values={selected.sources} /></p>
            )}
            {selected.kind === "civ" && (
              <Link to={`/civilization/${selected.id}`} className="inline-block mt-3 uppercase tracking-[0.18em] text-[0.65rem] text-gold">{t("atlas.openDeepDive")}</Link>
            )}
            {selected.kind === "place" && (
              <Link to={`/place/${selected.id}`} className="inline-block mt-3 uppercase tracking-[0.18em] text-[0.65rem] text-gold">{t("atlas.openDeepDive")}</Link>
            )}
            {selected.kind === "diaspora" && (
              <Link to={`/diaspora/${selected.id}`} className="inline-block mt-3 uppercase tracking-[0.18em] text-[0.65rem] text-gold">{t("atlas.visitCommunity")}</Link>
            )}
            {selected.kind === "route" && selected.diaspora_id && (
              <Link to={`/diaspora/${selected.diaspora_id}`} className="inline-block mt-3 uppercase tracking-[0.18em] text-[0.65rem] text-gold">
                {t("atlas.moreMigration")}
              </Link>
            )}
            {selected.kind === "route" && !selected.diaspora_id && selected.story_id && (
              <Link to={`/story/${selected.story_id}`} className="inline-block mt-3 uppercase tracking-[0.18em] text-[0.65rem] text-gold">
                {t("atlas.readStory")}
              </Link>
            )}
          </div>
        )}
      </div>

      {/* The time slider stays continuous; milestone buttons are a separate
          wrapping grid rather than overlapping absolute labels on the track. */}
      <div className="glass border-t border-gold/20 px-4 md:px-8 py-4 shrink-0" data-testid="atlas-timeline">
        <div className="max-w-[1600px] mx-auto">
          <div className="flex items-center justify-between gap-2 mb-4">
            <button type="button" className="rounded-full shrink-0 px-4 py-2 border border-gold/60 text-xs text-gold" onClick={()=>{if(playing)setPlaying(false);else {if(sliderPos>=SLIDER_MAX){setSliderPos(SLIDER_MIN);}setPlaying(true);}}}>{playing?"Ⅱ Pause":(lang==="fr"?"▶ Animer le temps":"▶ Animate time")}</button>
            <span className="text-xs text-bone/70 text-right">{lang==="fr"?"300 Ma → aujourd’hui":"300 Ma → today"}</span>
          </div>
          <Slider value={[sliderPos]} min={SLIDER_MIN} max={SLIDER_MAX} step={1} aria-label={lang==="fr"?"Époque historique":"Historical period"} onValueChange={(v)=>{setPlaying(false);setSliderPos(v[0]);setSelected(null);}} data-testid="timeline-slider"/>
          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-11 gap-1.5 mt-4">
            {MILESTONES.map(m=><button type="button" key={m.year}
              className={"min-h-[36px] px-2 py-1.5 rounded border text-[11px] leading-tight text-center transition-colors "+(sliderPos===yearToSlider(m.year)?"bg-gold/15 border-gold/80 text-gold":"border-white/10 text-bone/70 hover:border-gold/40")}
              aria-pressed={sliderPos===yearToSlider(m.year)} onClick={()=>jumpToYear(m.year)} data-testid={`milestone-${m.year}`}>{m.label[lang]||m.label.en}</button>)}
          </div>
          {mode==="geological"&&<div className="mt-4 flex flex-wrap items-center gap-2 text-[11px] text-bone/65">
             <span className="text-gold">{lang==="fr"?"Reconstruction paléogéographique":"Paleogeographic reconstruction"}</span>
             <a className="underline" href="https://doi.org/10.5281/zenodo.5460860" target="_blank" rel="noreferrer">PALEOMAP · Scotese &amp; Wright (2018) · CC BY 4.0</a>
             <p className="basis-full">{paleoCaption} {lang==="fr"?"Résolution : 1° ; estimations, pas des observations directes.":"Resolution: 1°; estimates rather than direct observations."}</p>
          </div>}
          {mode==="geological"&&<section className="mt-4 py-3 border-t border-gold/20 xl:hidden">
            <h2 className="font-serif text-lg text-gold">{geoNarrative.title[lang]}</h2>
            <p className="mt-2 text-sm leading-relaxed text-bone/80">{geoNarrative.text[lang]}</p>
            <a className="block mt-2 text-xs text-gold underline" href={geoNarrative.source} target="_blank" rel="noreferrer">{lang==="fr"?"Source du récit":"Narrative source"}</a>
          </section>}
          {mode==="prehistoric"&&<section className="mt-4 py-3 border-t border-gold/20 xl:hidden">
            <h2 className="font-serif text-lg text-gold">{isOrigins?originNarrative.title[lang]:t("atlas.prehistoric.title")}</h2>
            <p className="mt-2 text-sm leading-relaxed text-bone/80">{isOrigins?originNarrative.text[lang]:t("atlas.prehistoric.copy")}</p>
            <button type="button" className="text-xs mt-3 text-gold underline" onClick={()=>{setSelected(originSite);document.querySelector('[data-testid="world-map-container"]')?.scrollIntoView({block:"center",behavior:"smooth"});}}>Jebel Irhoud</button>
            <a className="block mt-2 text-xs text-bone/60 underline" href={originNarrative.source} target="_blank" rel="noreferrer">Smithsonian Human Origins</a>
          </section>}
        </div>
      </div>
    </div>
  );
};

export default Atlas;
