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
  fetchPlateTectonics,
  fetchPilotV3,
} from "../lib/api";
import { Slider } from "../components/ui/slider";
import { useI18n } from "../i18n";
import { useTranslated } from "../lib/useTranslated";
import WorldMap from "../components/WorldMap";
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
  const [plateEpochs, setPlateEpochs] = useState([]);
  const [sliderPos, setSliderPos] = useState(yearToSlider(-70000));
  const [playing,setPlaying]=useState(false);
  useEffect(()=>{if(!playing)return;const start=performance.now();const initial=sliderPos;let frame;let last=0;const tick=now=>{if(now-last>65){last=now;const next=Math.min(SLIDER_MAX,Math.round(initial+(now-start)*(SLIDER_MAX-SLIDER_MIN)/36000));setSliderPos(next);if(next>=SLIDER_MAX){setPlaying(false);return;}}frame=requestAnimationFrame(tick);};frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame);/* capture starting position once when playback starts */
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[playing]);
  const [activeRoutes, setActiveRoutes] = useState({});
  const [showDiasporaRoutesList, setShowDiasporaRoutesList] = useState(false);
  const [showLegendPanel, setShowLegendPanel] = useState(false);
  const [showPlaces, setShowPlaces] = useState(true);
  const [showDiaspora, setShowDiaspora] = useState(true);
  const [showPolities, setShowPolities] = useState(true);
  const [project, setProject] = useState(null);
  const [geoProject, setGeoProject] = useState(null);
  const [routeProjection,setRouteProjection]=useState(null);
  const [scientific,setScientific]=useState(null);
  const [scienceStatus,setScienceStatus]=useState("");
  const [sciencePending,setSciencePending]=useState(false);
  const [zoomScale, setZoomScale] = useState(1);
  const [selected, setSelected] = useState(null);
  const [pilotV3Data, setPilotV3Data] = useState(null);
  const [selectedPilotV3Marker, setSelectedPilotV3Marker] = useState(null);

  useEffect(() => {
    fetchCivilizations().then(setCivs).catch(() => {});
    fetchPlaces().then(setPlaces).catch(() => {});
    fetchDiaspora().then(setDiaspora).catch(() => {});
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
        .catch(() => {});
    } else {
      fetchHistoricalPolities().then(setPolities).catch(() => {});
    }
    fetchPaleoGeography().then(setPaleo).catch(() => {});
    fetchPlateTectonics().then(setPlateEpochs).catch(() => {});
    fetchRoutes().then((r) => {
      setRoutes(r);
      setActiveRoutes(Object.fromEntries(r.map((x) => [x.id, true])));
    }).catch(() => {});
    // PR pilote 3: additive overlay, OFF by default, opt-in via ?pilotV3=1.
    // Fetching this never affects v1/v2 historical-polities rendering above.
    if (isPilotV3Enabled()) {
      fetchPilotV3().then(setPilotV3Data).catch(() => {});
    }
  }, []);

  const year = useMemo(() => sliderToYear(sliderPos), [sliderPos]);
  const mode = useMemo(() => modeForYear(year), [year]);

  const onProjectionReady = useCallback((fn) => setProject(() => fn), []);
  const onRouteProjectionReady=useCallback(fn=>setRouteProjection(()=>fn),[]);
  const onGeoProjectionReady = useCallback((fn) => setGeoProject(() => fn), []);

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
    () => routes.filter((r) => year >= (r.era_start ?? -Infinity) && year <= (r.era_end ?? Infinity)),
    [routes, year]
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

  const currentEpoch = useMemo(() => {
    if(mode!=="geological")return null;
    const fallback=[
      {era_mya:-300,fusion_factor:1,name:{fr:"Pangée",en:"Pangaea"},summary:{fr:"Supercontinent ; représentation schématique.",en:"Supercontinent; schematic view."}},
      {era_mya:-200,fusion_factor:0.92,name:{fr:"Fragmentation",en:"Breakup"},summary:{fr:"Début de l’ouverture progressive des océans.",en:"Progressive ocean opening."}},
      {era_mya:-100,fusion_factor:0.45,name:{fr:"Crétacé",en:"Cretaceous"},summary:{fr:"Les continents poursuivent leur déplacement.",en:"Continents continue moving."}},
      {era_mya:-66,fusion_factor:0.20,name:{fr:"Fin du Crétacé",en:"End of the Cretaceous"},summary:{fr:"Extinction des dinosaures non aviens.",en:"Non-avian dinosaur extinction."}},
      {era_mya:0,fusion_factor:0,name:{fr:"Configuration contemporaine",en:"Modern configuration"},summary:{fr:"Les plaques continuent de bouger.",en:"Plates continue moving."}}
    ];
    const valid=(Array.isArray(plateEpochs)?plateEpochs:[]).filter(e=>Number.isFinite(Number(e.era_mya))&&Number.isFinite(Number(e.fusion_factor)));
    const epochs=(valid.length>=2?valid:fallback).map(e=>({...e,time:-Math.abs(Number(e.era_mya))*1e6})).sort((a,b)=>a.time-b.time);
    let lo=epochs[0],hi=epochs[epochs.length-1];
    for(let i=0;i<epochs.length-1;i++){if(year>=epochs[i].time&&year<=epochs[i+1].time){lo=epochs[i];hi=epochs[i+1];break;}}
    const ratio=Math.max(0,Math.min(1,(year-lo.time)/(hi.time-lo.time||1)));
    const nearest=ratio<.5?lo:hi;
    return {...nearest,labels:nearest.labels||[],sources:nearest.sources||["USGS — What was Pangea?"],fusion_factor:Number(lo.fusion_factor)+(Number(hi.fusion_factor)-Number(lo.fusion_factor))*ratio};
  }, [mode, plateEpochs, year]);

  const scientificAge=Math.max(0,Math.round(-year/1000000));
  const activeScience=mode==="geological"&&scientific?.age===scientificAge?scientific.data:null;
  async function loadScientific(){
    if(sciencePending)return;
    setPlaying(false);setSciencePending(true);setScienceStatus("");
    try{
      const response=await fetch("https://gws.gplates.org/reconstruct/coastlines/?time="+scientificAge+"&model=MULLER2022",{signal:AbortSignal.timeout(20000)});
      if(!response.ok)throw Error("HTTP "+response.status);
      const data=await response.json();
      if(data?.type!=="FeatureCollection"||!Array.isArray(data.features)||!data.features.length)throw Error("No features");
      setScientific({age:scientificAge,data});
      setScienceStatus("ready");
    }catch{setScienceStatus("error");}finally{setSciencePending(false);}
  }
  const toPolyPoints = (coords) => {
    if (!project) return "";
    return coords
      .map(([lat, lon]) => project(lat, lon))
      .filter(Boolean)
      .map(([x, y]) => `${x},${y}`)
      .join(" ");
  };

  return (
    <div className="pt-[72px] h-screen h-[100dvh] flex flex-col" data-testid="atlas-page">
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
      {/* Current era indicator */}
      <div className="absolute top-[84px] left-1/2 -translate-x-1/2 z-[500] glass px-6 py-2 rounded-full" data-testid="atlas-era-indicator">
        <p className="font-serif text-gold text-sm md:text-base whitespace-nowrap">{eraLabel(year, lang)}</p>
      </div>

      {/* Map */}
      <div className="flex-1 relative min-h-0">
        <div className="absolute bottom-3 left-3 z-[500] glass rounded-lg border border-gold/20 px-3 py-2 max-w-[250px]" data-testid="equal-earth-badge">
          <p className="text-[0.6rem] uppercase tracking-[0.18em] text-gold">{lang === "fr" ? "Projection Equal Earth" : "Equal Earth projection"}</p>
          <p className="mt-1 text-[0.65rem] leading-4 text-bone/55">{t("atlas.equalEarth.copy")}</p>
        </div>
        <WorldMap
          variant="atlas" modernBorders={mode==="historical"&&year>=1900} scientificData={activeScience} onRouteProjectionReady={onRouteProjectionReady}
          onProjectionReady={onProjectionReady}
          onGeoProjectionReady={onGeoProjectionReady}
          onZoomChange={setZoomScale}
          highlightAfrica={mode !== "geological"}
          geoFusion={mode === "geological" && currentEpoch ? currentEpoch.fusion_factor : null}
        >
          {/* Geological mode: labels anchored to their drifting plate group */}
          {mode === "geological" && !activeScience && currentEpoch && geoProject && currentEpoch.labels.map((l, index) => {
            const p = geoProject(l.group || "Africa", l.lat, l.lon);
            if (!p) return null;
            return (
              <LocalizedText
                key={`${l.lat}-${l.lon}-${index}`}
                as="text"
                value={l.text}
                x={p[0]}
                y={p[1]}
                fontSize={l.size}
                fill={ATLAS_COLORS.textBone}
                textAnchor="middle"
                style={{ fontFamily: "serif", letterSpacing: "0.05em", pointerEvents: "none" }}
              />
            );
          })}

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
        <aside className="hidden lg:block absolute top-6 left-6 z-[400] glass w-[320px] max-h-[70vh] overflow-y-auto" data-testid="atlas-side-panel">
          {mode === "historical" && (
            <>
              <div className="p-5 border-b border-[#2A2421]">
                <p className="overline">{t("atlas.activeIn").replace("{era}", eraLabel(year, lang))}</p>
                <p className="font-serif text-2xl text-bone mt-2">{t("atlas.civsCount").replace("{n}", visibleCivs.length)}</p>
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
                {visibleCivs.length === 0 && <li className="p-5 text-bone/60 text-sm">{t("atlas.empty")}</li>}
              </ul>
            </>
          )}

          {mode === "prehistoric" && (
            <>
              <div className="p-5 border-b border-[#2A2421]">
                <p className="overline">{eraLabel(year, lang)}</p>
                <p className="font-serif text-xl text-bone mt-2">{t("atlas.prehistoric.title")}</p>
                <p className="text-bone/60 text-xs mt-2 leading-relaxed">
                  {t("atlas.prehistoric.copy")}
                </p>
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

          {mode === "geological" && currentEpoch && (
            <>
              <div className="p-5 border-b border-[#2A2421]">
                <p className="overline"><LocalizedText value={currentEpoch.era_label} /></p>
                <p className="font-serif text-xl text-bone mt-2"><LocalizedText value={currentEpoch.name} /></p>
                <p className="text-bone/60 text-xs mt-2 leading-relaxed"><LocalizedText value={currentEpoch.summary} /></p>
                <p className="text-bone/40 text-[0.65rem] mt-3 italic leading-relaxed">
                  {t("atlas.geological.disclaimer")}
                </p>
              </div>
              <div className="p-5 border-t border-[#2A2421]">
                <p className="text-bone/40 text-[0.65rem] italic leading-relaxed">{t("atlas.sources")} : <LocalizedSourceList values={currentEpoch.sources || []} /></p>
              </div>
            </>
          )}
        </aside>

        {/* Legend toggle — always visible, on mobile too (previously the
            legend itself was hidden below the md breakpoint, meaning it
            never appeared on phones at all). */}
        <button
          onClick={() => setShowLegendPanel((v) => !v)}
          className="absolute bottom-10 right-6 z-[401] glass px-3 py-2 text-[0.65rem] uppercase tracking-[0.15em] text-gold"
          data-testid="legend-toggle-button"
          aria-expanded={showLegendPanel}
        >
          {showLegendPanel ? t("atlas.legend.hide") : t("atlas.legend.show")}
        </button>

        {/* Legend — content adapts to the active mode (geological /
            prehistoric / historical), since lines and points appear in all
            three, not just "historical". */}
        {showLegendPanel && (
          <div className="absolute bottom-24 right-6 z-[400] glass p-4 max-h-[60vh] overflow-y-auto w-[85vw] max-w-xs" data-testid="route-legend">
            <p className="overline mb-3">{t("atlas.layers")}</p>

            {mode === "geological" && (
              <div className="space-y-2">
                <p className="text-bone/80 text-xs">
                  {t("atlas.pangea.copy")}
                </p>
                <div className="flex items-center gap-3">
                  <span className="w-6 h-[2px]" style={{ background: ATLAS_COLORS.landAfricaBorder }} />
                  <span className="text-bone/80 text-xs">{t("atlas.landmass")}</span>
                </div>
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
                {routes.filter((r) => !r.id.startsWith("diaspora-") && activeRoutes[r.id] !== false).length > 0 && (
                  <p className="text-bone/60 text-[0.65rem] mb-1">{t("atlas.activeMigrationRoutes")}</p>
                )}
                {routes.filter((r) => !r.id.startsWith("diaspora-")).map((r) => (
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
                {routes.filter((r) => !r.id.startsWith("diaspora-")).map((r) => (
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

                {routes.some((r) => r.id.startsWith("diaspora-")) && (
                  <div className="mt-2">
                    <button
                      onClick={() => setShowDiasporaRoutesList((v) => !v)}
                      className="flex items-center justify-between w-full text-left"
                      data-testid="toggle-diaspora-routes-section"
                      aria-expanded={showDiasporaRoutesList}
                    >
                      <span className="text-bone/60 text-xs uppercase tracking-wider">
                        {t("atlas.diasporaRoutes").replace("{n}", routes.filter((r) => r.id.startsWith("diaspora-")).length)}
                      </span>
                      <span className="text-bone/40 text-xs" aria-hidden="true">{showDiasporaRoutesList ? "▾" : "▸"}</span>
                    </button>
                    {showDiasporaRoutesList && (
                      <div className="max-h-48 overflow-y-auto mt-2 pr-1 space-y-1.5">
                        {routes.filter((r) => r.id.startsWith("diaspora-")).map((r) => (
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
              {selected.kind === "paleo" && t("atlas.kind.paleo")}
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
              <LocalizedExcerpt value={selected.summary || selected.blurb || ""} />
            </p>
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

      {/* Unified timeline bar — one continuous non-linear slider, Pangaea to today */}
      <div className="glass border-t border-gold/20 px-6 md:px-10 py-5" data-testid="atlas-timeline">
        <div className="max-w-[1600px] mx-auto">
          <div className="flex items-center justify-between gap-3 mb-3">
            <button type="button" className="rounded-full px-4 py-2 border border-gold/40 text-xs text-gold" onClick={()=>{if(playing)setPlaying(false);else {if(sliderPos>=SLIDER_MAX){setSliderPos(SLIDER_MIN);}setPlaying(true);}}}>{playing?(lang==="fr"?"Ⅱ Pause":"Ⅱ Pause"):(lang==="fr"?"▶ Animer le temps":"▶ Animate time")}</button>
            {mode==="geological"&&<div className="flex items-center flex-wrap justify-end gap-2">
              <button type="button" disabled={sciencePending} onClick={loadScientific} className="border border-gold/40 px-3 py-2 text-xs text-gold rounded-full disabled:opacity-50">{sciencePending?(lang==="fr"?"Chargement du modèle…":"Loading model…"):(lang==="fr"?"Carte scientifique · "+scientificAge+" Ma":"Scientific map · "+scientificAge+" Ma")}</button>
              <a href={activeScience?"https://doi.org/10.5194/se-13-1127-2022":"https://www.usgs.gov/faqs/what-was-pangea"} target="_blank" rel="noreferrer" className="text-[10px] text-bone/65 underline">{activeScience?"Müller et al. (2022) / GPlates":(lang==="fr"?"Animation schématique":"Schematic animation")}</a>
            </div>}

          </div>
          {mode==="geological"&&scienceStatus==="error"&&<p role="status" className="text-xs text-bone/70 mb-2">{lang==="fr"?"Le service GPlates n’a pas répondu ; affichage schématique conservé.":"GPlates did not respond; schematic retained."}</p>}
          {activeScience&&<p className="text-xs text-bone/70 mb-2">{lang==="fr"?"Contours continentaux actuels reconstruits selon le modèle tectonique : ni bathymétrie ni littoraux anciens exacts.":"Modern coastlines reconstructed by the tectonic model; not exact ancient shorelines or bathymetry."}</p>}
          <Slider
            value={[sliderPos]}
            min={SLIDER_MIN}
            max={SLIDER_MAX}
            step={1}
            onValueChange={(v) => { setPlaying(false); setSliderPos(v[0]); setSelected(null); }}
            data-testid="timeline-slider"
          />
          <div className="relative mt-3 h-12">
            {MILESTONES.map((m, i) => (
              <button
                key={m.year}
                onClick={() => jumpToYear(m.year)}
                className="absolute -translate-x-1/2 text-[9px] md:text-[10px] uppercase tracking-[0.15em] text-bone/40 hover:text-gold transition-colors whitespace-nowrap"
                style={{
                  left: `${Math.min(97, (yearToSlider(m.year) / SLIDER_MAX) * 100)}%`,
                  top: i % 2 === 0 ? 0 : 16,
                }}
                data-testid={`milestone-${m.year}`}
              >
                {m.label[lang] || m.label.en}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Atlas;
