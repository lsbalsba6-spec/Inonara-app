import { Link } from "react-router-dom";
import { useMemo, useState } from "react";
import { CircleMarker, GeoJSON, Popup, Tooltip, useMap, useMapEvents } from "react-leaflet";
import { geoBounds } from "d3-geo";
import { feature } from "topojson-client";
import isoNumeric from "../data/iso-numeric.json";
import worldTopo from "../data/world-countries-50m.json";
import InonaraLeafletMap, { ZoomAwareLabel } from "./InonaraLeafletMap";
import { localizedValue } from "../lib/contentSort";
import { useI18n } from "../i18n";

const COUNTRY_META = {
  US: { numeric: "840", bounds: [[18.8, -179.9], [71.6, -66.5]], center: [39.5, -98.5] },
  GQ: { numeric: "226", bounds: [[-1.65, 5.4], [3.95, 11.55]], center: [1.55, 9.6] },
  GA: { numeric: "266", bounds: [[-4.1, 8.3], [2.4, 14.7]], center: [-0.75, 11.7] },
  NA: { numeric: "516", bounds: [[-29.3, 11.4], [-16.7, 25.5]], center: [-22.1, 17.1] },
  BW: { numeric: "072", bounds: [[-27.2, 19.7], [-17.6, 29.5]], center: [-22.2, 24.7] },
  ZA: { numeric: "710", bounds: [[-35.2, 16.0], [-22.0, 33.2]], center: [-29.0, 24.0] },
  LS: { numeric: "426", bounds: [[-30.8, 27.0], [-28.5, 29.6]], center: [-29.6, 28.2] },
  SZ: { numeric: "748", bounds: [[-27.4, 30.7], [-25.6, 32.2]], center: [-26.5, 31.5] },
  ZW: { numeric: "716", bounds: [[-22.5, 25.0], [-15.4, 33.2]], center: [-19.0, 29.2] },
  ZM: { numeric: "894", bounds: [[-18.3, 21.8], [-8.0, 33.8]], center: [-13.4, 27.8] },
  MZ: { numeric: "508", bounds: [[-27.3, 30.0], [-10.3, 41.2]], center: [-18.7, 35.5] },
  MW: { numeric: "454", bounds: [[-17.2, 32.5], [-9.2, 36.0]], center: [-13.3, 34.3] },
  AO: { numeric: "024", bounds: [[-18.2, 11.3], [-4.2, 24.2]], center: [-12.3, 17.5] },
};

const KIND_STYLE = {
  capital: { color: "#17384a", fillColor: "#17384a", radius: 7 },
  city: { color: "#2F80A3", fillColor: "#ffffff", radius: 5 },
  heritage: { color: "#9A6A2F", fillColor: "#D4AF37", radius: 6 },
  "natural-heritage": { color: "#4F8A67", fillColor: "#9CC5A1", radius: 6 },
  region: { color: "#6A7880", fillColor: "#ffffff", radius: 5 },
  river: { color: "#2F80A3", fillColor: "#8BC5DD", radius: 4 },
  mountain: { color: "#7A6A58", fillColor: "#D7C6AA", radius: 5 },
  community: {color:"#8d42a0",fillColor:"#d6b4e5",radius:5},
  coast: {color:"#237f85",fillColor:"#a1d6d3",radius:5},
};

let countryFeatures;
const derivedMeta = new Map();
export function getCountryFeature(iso2) {
  const code = String(iso2 || "").toUpperCase();
  const numeric = COUNTRY_META[code]?.numeric || isoNumeric[code];
  if (!numeric) return null;
  countryFeatures ||= new Map(feature(worldTopo, worldTopo.objects.countries).features.map(item => [String(item.id).padStart(3, "0"), item]));
  return countryFeatures.get(numeric) || null;
}

export function getCountryMapMeta(iso2) {
  const code = String(iso2 || "").toUpperCase();
  if (COUNTRY_META[code]) return COUNTRY_META[code];
  if (derivedMeta.has(code)) return derivedMeta.get(code);
  const outline = getCountryFeature(code);
  if (!outline) return null;
  const [[west, south], [east, north]] = geoBounds(outline);
  // Do not display a misleading cropped territory across the date line.
  if (![west, south, east, north].every(Number.isFinite)) return null;
  if(east<=west || east-west>180){const meta={numeric:isoNumeric[code],bounds:[[south,-180],[north,180]],center:null};derivedMeta.set(code,meta);return meta;}
  const meta = { numeric: isoNumeric[code], bounds: [[south, west], [north, east]], center: [(south+north)/2, (west+east)/2] };
  derivedMeta.set(code, meta);
  return meta;
}

function normalizePlace(place = {}) {
  const coordinates = Array.isArray(place.coordinates) ? place.coordinates : null;
  const lon = Number(place.lon ?? place.longitude ?? coordinates?.[0]);
  const lat = Number(place.lat ?? place.latitude ?? coordinates?.[1]);
  return { ...place, lon, lat, displayName: place.name || place.label || place.title || "" };
}

function PlaceMarker({ permanent, detailZoom, label, href, ...props }) {
  const map = useMap();
  const [zoom, setZoom] = useState(map.getZoom());
  useMapEvents({ zoomend: event => setZoom(event.target.getZoom()) });
  const visible = permanent || zoom >= detailZoom;
  return <CircleMarker {...props}>
    <Tooltip key={visible ? "label" : "hover"} permanent={visible} direction="top" offset={[0,-5]}>{label}</Tooltip>
    <Popup><strong>{label}</strong>{href && <p><Link to={href}>Voir le dossier / Open dossier →</Link></p>}</Popup>
  </CircleMarker>;
}

export default function CountryShapeMap({
  dossier,
  places = [],
  compact = false,
  className,
  showCountryLabel = true,
  boundsOverride,
  minZoom,
  children,
  scrollWheelZoom = false,
}) {
  const { lang } = useI18n();
  const [hidden,setHidden]=useState({});
  const iso2 = dossier?.iso2;
  const meta = getCountryMapMeta(iso2);
  const outline = useMemo(() => getCountryFeature(iso2), [iso2]);
  const countryName = localizedValue(dossier?.name || dossier?.country, lang) || dossier?.country || "";
  const normalizedPlaces = places.map(normalizePlace).filter((place) => Number.isFinite(place.lon) && Number.isFinite(place.lat));

  if (!meta) return null;

  const layers={community:["Communautés","Communities"],capital:["Capitales","Capitals"],city:["Villes","Cities"],region:["Régions","Regions"],river:["Eaux","Water"],mountain:["Relief","Relief"],coast:["Littoral","Coast"],heritage:["Patrimoine","Heritage"],"natural-heritage":["Nature","Nature"]};
  return (<div>
    <div className="flex flex-wrap gap-2 mb-3">{["borders",...new Set(normalizedPlaces.map(p=>p.kind||"city"))].map(k=><button key={k} aria-pressed={!hidden[k]} onClick={()=>setHidden(h=>({...h,[k]:!h[k]}))} className={"rounded-full border px-3 py-1.5 text-xs "+(hidden[k]?"border-bone/10 text-bone/40":"border-gold/30 text-gold")}>{k==="borders"?(lang==="fr"?"Frontière":"Boundary"):(layers[k]?.[lang==="fr"?0:1]||k)}</button>)}</div>
    <InonaraLeafletMap
      key={iso2}
      bounds={boundsOverride || meta.bounds}
      scrollWheelZoom={scrollWheelZoom}
      minZoom={minZoom ?? ((meta.bounds[1][1] - meta.bounds[0][1] > 45) ? 1 : (compact ? 3 : 4))}
      maxZoom={12}
      ariaLabel={countryName}
      className={className || (compact ? "h-[300px] w-full md:h-[360px]" : "h-[560px] w-full md:h-[680px]")}
    >
      {outline && !hidden.borders && (
        <GeoJSON
          data={outline}
          style={{ color: "#17384a", weight: compact ? 3 : 4, fillColor: "#7EB7D1", fillOpacity: compact ? 0.18 : 0.18 }}
        />
      )}

      {showCountryLabel && meta.center && countryName && (
        <ZoomAwareLabel position={meta.center} minZoom={compact ? 3 : 4} maxZoom={iso2 === "GA" ? 5 : 7} priority="primary">
          {countryName}
        </ZoomAwareLabel>
      )}

      {normalizedPlaces.filter(p=>!hidden[p.kind||"city"]).map((place, index) => {
        const style = KIND_STYLE[place.kind] || KIND_STYLE.city;
        const label = localizedValue(place.displayName, lang);
        const permanent = place.kind === "capital";
        const detailZoom = place.minZoom ?? (place.kind === "heritage" ? 7 : 8);
        return (
          <PlaceMarker
            key={place.id || `${label}-${index}`}
            permanent={permanent} detailZoom={detailZoom} label={label} href={place.href}
            center={[place.lat, place.lon]}
            radius={style.radius}
            pathOptions={{ color: style.color, fillColor: style.fillColor, fillOpacity: 0.95, weight: 2 }}
          >
          </PlaceMarker>
        );
      })}

      {children}
    </InonaraLeafletMap>
    <p className="text-xs text-bone/50 mt-2">{lang==="fr"?"Le fond OpenStreetMap affiche progressivement régions, villes, routes, cours d’eau et localités. Les couches thématiques correspondent aux repères documentés disponibles.":"OpenStreetMap progressively displays regions, cities, routes, watercourses and localities. Thematic layers show available documented reference points."}</p></div>
  );
}

