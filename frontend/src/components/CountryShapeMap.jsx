import { Link } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { CircleMarker, GeoJSON, Popup, Tooltip, useMap, useMapEvents } from "react-leaflet";
import { geoBounds, geoCentroid } from "d3-geo";
import { feature } from "topojson-client";
import isoNumeric from "../data/iso-numeric.json";
import worldTopo from "../data/world-countries-50m.json";
import InonaraLeafletMap, { ZoomAwareLabel } from "./InonaraLeafletMap";
import { localizedValue } from "../lib/contentSort";
import { useI18n } from "../i18n";
import TerrainView from "./TerrainView";
import GlobeJourney from "./GlobeJourney";
import { useStill } from "./Motion";
import { GABON_PLACES } from "../data/memoryPlaces";
import { COUNTRY_PLACES } from "../data/thematicPlaces";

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

// Camera windows only, never substitute these for administrative boundaries.
// Geographic reference: https://developers.google.com/public-data/docs/canonical/countries_csv
const windows={
 BQ:[12.18,-68.27,.29],BV:[-54.423,3.413,.12],CC:[-12.16,96.87,.3],CX:[-10.45,105.69,.24],
 GI:[36.14,-5.35,.05],GP:[16.2,-61.55,.56],GF:[3.94,-53.12,2.3],MQ:[14.64,-61.02,.41],
 YT:[-12.83,45.16,.32],RE:[-21.11,55.54,.42],SJ:[77.55,23.67,5],TK:[-8.97,-171.86,1.1],
 TV:[-7.11,177.65,3.1],UM:[28.21,-177.37,.15],FJ:[-17,179,4],KI:[-2,-168,15],
 RU:[61,105,29],NZ:[-41,174,8],AQ:[-75,0,13],FR:[46.22,2.21,5.8],NO:[65,14,8]
};
for(const [code,[lat,lon,span]] of Object.entries(windows)){
 const width=Math.min(90,span/Math.max(.25,Math.cos(lat*Math.PI/180)));
 COUNTRY_META[code]={numeric:isoNumeric[code],center:[lat,lon],bounds:[[Math.max(-85,lat-span),lon-width],[Math.min(85,lat+span),lon+width]],windowOnly:true};
}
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

// Warm mineral ink, deep water, and natural vegetation — independent of the source basemap.
const CINEMATIC_KIND_STYLE = {
  capital: {color:"#f9d89a",fillColor:"#f2ca81",radius:7},
  city: {color:"#dfc087",fillColor:"#203f37",radius:5},
  heritage: {color:"#f4ca7b",fillColor:"#ba7b36",radius:6},
  "natural-heritage": {color:"#a5cc91",fillColor:"#3e694a",radius:6},
  region: {color:"#e0c79a",fillColor:"#3e4939",radius:5},
  river: {color:"#83c8bc",fillColor:"#3a928f",radius:5},
  mountain: {color:"#dbc393",fillColor:"#886b3e",radius:5},
  community: {color:"#d3b1cb",fillColor:"#65485f",radius:5},
  coast: {color:"#8cd1c4",fillColor:"#2d6b65",radius:5},
};

// Provincial seats documented by the Gabonese Ministry of the Interior.
const GABON_PROVINCES = {
  libreville: "Estuaire",
  franceville: "Haut-Ogooué",
  lambarene: "Moyen-Ogooué",
  mouila: "Ngounié",
  tchibanga: "Nyanga",
  makokou: "Ogooué-Ivindo",
  koulamoutou: "Ogooué-Lolo",
  "port-gentil": "Ogooué-Maritime",
  oyem: "Woleu-Ntem",
};
const fold = value => String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();

// Natural Earth is appropriate at national scale but not for street-level
// coastlines. At detailed zoom let the higher-resolution basemap take over.
function PilotOutline({ outline, enabled, compact, focus, cinematic }) {
  const map = useMap();
  const [zoom, setZoom] = useState(map.getZoom());
  const events = useMemo(() => ({ zoomend: event => setZoom(event.target.getZoom()), zoom: event => setZoom(z => (z < 9) === (event.target.getZoom() < 9) ? z : event.target.getZoom()) }), []);
  useMapEvents(events);
  useEffect(() => { setZoom(map.getZoom()); }, [map, focus]);
  if (!enabled || !outline || zoom >= 9) return null;
  return <GeoJSON data={outline} style={cinematic ? {color:"#eed19a",weight:compact?1.7:2.2,fillColor:"#e0b46d",fillOpacity:0.045,className:"inonara-gold-outline"} : {color:"#17384a",weight:compact?2:3,fillColor:"#7EB7D1",fillOpacity:0.09}} />;
}

function PositionReporter({update}){
 const map=useMap();
 useEffect(()=>{
  let timer;
  function sync(){
   clearTimeout(timer);
   timer=setTimeout(()=>{
    const {lat,lng}=map.getCenter();
    update({lat,lon:lng,zoom:map.getZoom()});
   },380);
  }
  sync();
  map.on("moveend",sync);
  return ()=>{clearTimeout(timer);map.off("moveend",sync)};
 },[map,update]);
 return null;
}
function MapFocus({ focus, bounds }) {
  const map = useMap();
  const still = useStill();
  useEffect(() => {
    if (!focus) return;
    map.stop();
    if (focus.reset) {
      if (still) map.fitBounds(bounds, { padding: [28,28], animate: false });
      else map.flyToBounds(bounds, {padding:[28,28], duration:0.95});
    } else if (still) map.setView([focus.lat, focus.lon], 10, {animate:false});
    else map.flyTo([focus.lat, focus.lon], 10, {duration:1.15});
  }, [focus, bounds, map, still]);
  return null;
}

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

// Only show markers inside the current frame. Leave space for the text of neighbouring labels.
function Gazetteer({places,hidden,focus,lang}){
 const map=useMap();
 const [,refresh]=useState(0);
 useMapEvents({moveend:()=>refresh(n=>n+1)});
 if(!Number.isFinite(map.getZoom()))return null;
 const z=map.getZoom(),bounds=map.getBounds(),taken=[],pins=[];
 for(const p of places){
   const selected=p.id===focus?.id;
   if(hidden[p.kind]||(!selected&&z<p.minZoom)||!bounds.contains([p.lat,p.lon]))continue;
   const {x,y}=map.latLngToContainerPoint([p.lat,p.lon]);
   if(!selected&&taken.some(([a,b])=>Math.abs(x-a)<132&&Math.abs(y-b)<48))continue;
   taken.push([x,y]);
   const color=p.kind==="river"?"#77dfff":p.kind==="region"?"#ffce76":"#fff2d8";
   pins.push(<CircleMarker key={p.id} center={[p.lat,p.lon]} radius={selected?6:3.5} pathOptions={{color:"#132b26",weight:1.3,fillColor:color,fillOpacity:1}}>
     <Tooltip permanent direction="top" offset={[0,-4]}>{localizedValue(p.displayName,lang)}</Tooltip>
   </CircleMarker>);
   if(pins.length===24)break;
 }
 return <>{pins}</>;
}
function PlaceMarker({ permanent, detailZoom, label, href, ...props }) {
  const map = useMap();
  const [zoom, setZoom] = useState(map.getZoom());
  const events = useMemo(() => ({ zoomend: event => setZoom(event.target.getZoom()) }), []);
  useMapEvents(events);
  const visible = permanent || zoom >= detailZoom;
  return <CircleMarker {...props}>
    <Tooltip key={visible ? "label" : "hover"} permanent={visible} direction="top" offset={[0,-5]}>{label}</Tooltip>
    <Popup><strong>{label}</strong>{href && <p><Link to={href}>Voir le dossier / Open dossier →</Link></p>}</Popup>
  </CircleMarker>;
}

export default function CountryShapeMap(props){return <CountryScene key={props.dossier?.iso2} {...props}/>}
function CountryScene({
  dossier,
  places = [],
  compact = false,
  className,
  showCountryLabel = true,
  boundsOverride,
  minZoom,
  children,
  scrollWheelZoom = false,
  animateGlobe = true,
}) {
  const { lang } = useI18n();
  const [hidden,setHidden]=useState({});
  const [focus, setFocus] = useState(null);
  const [query, setQuery] = useState("");
  const [provinceChoice, setProvinceChoice] = useState("");
  const [cinematic, setCinematic] = useState(true);
  const iso2 = dossier?.iso2;
  const meta = getCountryMapMeta(iso2);
  const outline = useMemo(() => getCountryFeature(iso2), [iso2]);
  const countryName = localizedValue(dossier?.name || dossier?.country, lang) || dossier?.country || "";
  const [view,updateView]=useState(null);
  const [terrain,setTerrain]=useState(false);
  const pilot = animateGlobe && !boundsOverride && !children;
  const gabon=pilot && iso2==="GA";
  const focusCenter=meta?.center || (outline?geoCentroid(outline).reverse():[0,0]);
  const mapPlaces = gabon ? [...new Map([...GABON_PLACES, ...(COUNTRY_PLACES.GA || []), ...places].map((place,index)=>[place.id || index,place])).values()] : places;
  const normalizedPlaces = mapPlaces.map(normalizePlace).filter((place) => Number.isFinite(place.lon) && Number.isFinite(place.lat));
  const [index,setIndex]=useState(null);
  const [attempt,retry]=useState(0);
  useEffect(()=>{
    if(!pilot)return;
    let active=true;
    import("../data/mapIndex.json").then(m=>{if(active)setIndex(m.default[iso2]||[])}).catch(()=>{if(active)setIndex(false)});
    return ()=>{active=false};
  },[pilot,iso2,attempt]);
  const additional=(index||[]).filter(([kind,n])=>!normalizedPlaces.some(p=>(kind===p.kind||(kind==="city"&&p.kind==="capital"))&&fold(localizedValue(p.displayName,lang))===fold(n)))
    .map(([kind,n,lat,lon,minZoom])=>({id:"ne-"+kind+n,name:n,displayName:n,kind,lat,lon,minZoom}));
  const catalog=[...normalizedPlaces,...additional];
  const provinces = gabon ? Object.entries(GABON_PROVINCES).map(([id,name])=>({name,place:normalizedPlaces.find(p=>p.id===id)})).filter(p=>p.place) : [];
  const searchResults = pilot && query.trim() ? catalog.filter(p=>fold(localizedValue(p.displayName,lang)+" "+(gabon&&GABON_PROVINCES[p.id]||"")).includes(fold(query.trim()))).sort((a,b)=>Number(fold(localizedValue(b.displayName,lang))===fold(query.trim()))-Number(fold(localizedValue(a.displayName,lang))===fold(query.trim()))).slice(0,8) : [];
  const reset = () => {setFocus({reset:true});setQuery("");setProvinceChoice("");};
  const go = place => {
    setHidden(h=>({...h,[place.kind||"city"]:false}));
    setFocus({lat:place.lat,lon:place.lon,id:place.id,kind:place.kind,name:localizedValue(place.displayName,lang)});
    setQuery("");
  };

  if (!meta) return null;

  const layers={community:["Communautés","Communities"],capital:["Capitales","Capitals"],city:["Villes","Cities"],region:["Régions","Regions"],river:["Eaux","Water"],mountain:["Relief","Relief"],coast:["Littoral","Coast"],heritage:["Patrimoine","Heritage"],"natural-heritage":["Nature","Nature"]};
  const detailedMap = <InonaraLeafletMap
      key={iso2}
      bounds={boundsOverride || meta.bounds}
      scrollWheelZoom={scrollWheelZoom}
      minZoom={minZoom ?? ((meta.bounds[1][1] - meta.bounds[0][1] > 45) ? 1 : (compact ? 3 : 4))}
      maxZoom={pilot ? 19 : 12}
      cinematic={pilot && cinematic}
      ariaLabel={countryName}
      className={className || (compact ? "h-[300px] w-full md:h-[360px]" : "h-[560px] w-full md:h-[680px]")}
    >
      {terrain&&<PositionReporter update={updateView}/>}
      {pilot && <MapFocus focus={focus} bounds={boundsOverride || meta.bounds} />}
      {pilot && <PilotOutline outline={outline} enabled={!hidden.borders} compact={compact} focus={focus} cinematic={cinematic} />}
      {!pilot && outline && !hidden.borders && (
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

      {pilot&&additional.length>0&&<Gazetteer places={additional.slice().sort((a,b)=>Number(b.id===focus?.id)-Number(a.id===focus?.id)||a.minZoom-b.minZoom)} focus={focus} lang={lang} hidden={hidden}/>}
      {normalizedPlaces.filter(p=>!hidden[p.kind||"city"]).map((place, index) => {
        const styles = pilot && cinematic ? CINEMATIC_KIND_STYLE : KIND_STYLE;
        const style = styles[place.kind] || styles.city;
        const name = localizedValue(place.displayName, lang);
        const label = gabon && GABON_PROVINCES[place.id] ? name+" · "+GABON_PROVINCES[place.id] : name;
        const permanent = place.kind === "capital";
        const detailZoom = pilot ? (gabon && GABON_PROVINCES[place.id] ? 7 : Math.max(8,place.minZoom ?? 8)) : place.minZoom ?? (place.kind === "heritage" ? 7 : 8);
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

      {pilot && cinematic && normalizedPlaces.filter(place=>!hidden[place.kind||"city"] && (focus && !focus.reset ? place.lat===focus.lat && place.lon===focus.lon : place.kind==="capital")).map((place,index)=>
        <CircleMarker key={"pulse-"+(place.id||index)} center={[place.lat,place.lon]} radius={12} interactive={false} pathOptions={{color:"#f2ce88",weight:1.4,fill:false,opacity:0.5,className:"inonara-living-pin"}} />
      )}
      {children}
    </InonaraLeafletMap>;
  return (<div>
    {pilot && <div className="space-y-2 mb-3">
      {catalog.length>0&&<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder={lang==="fr"?"Rechercher un lieu ou une province…":"Find a place or province…"} aria-label={lang==="fr"?"Rechercher un lieu ou une province":"Find a place or province"} className="w-full bg-ebony border border-gold/30 rounded-lg text-bone px-3 py-2 text-sm" />}
      {query.trim() && <div className="border border-bone/15 rounded-lg max-h-44 overflow-auto">
        {searchResults.length ? searchResults.map((place,index)=><button type="button" key={place.id||index} onClick={()=>go(place)} className="block text-left w-full px-3 py-2 text-sm text-bone hover:bg-gold/10">{localizedValue(place.displayName,lang)}{" · "}{layers[place.kind||"city"]?.[lang==="fr"?0:1]}{gabon&&GABON_PROVINCES[place.id]?" · "+GABON_PROVINCES[place.id]:""}</button>) : <p className="p-3 text-xs text-bone/60">{lang==="fr"?"Aucun repère indexé. Les autres localités restent accessibles en zoomant.":"No indexed location. Other localities can still be explored by zooming."}</p>}
      </div>}
      {focus?.name&&<p role="status" className="text-sm text-gold">{focus.name} · {layers[focus.kind||"city"]?.[lang==="fr"?0:1]}</p>}
      {index===false&&<button type="button" className="underline" onClick={()=>{setIndex(null);retry(n=>n+1)}}>{lang==="fr"?"Recharger les repères":"Reload map labels"}</button>}
      {gabon&&<select value={provinceChoice} onChange={e=>{setProvinceChoice(e.target.value);const item=provinces.find(p=>p.name===e.target.value);if(item)go(item.place);}} className="w-full bg-ebony border border-gold/30 rounded-lg text-bone px-3 py-2 text-sm" aria-label={lang==="fr"?"Explorer les provinces":"Explore provinces"}>
        <option value="">{lang==="fr"?"Les 9 provinces · choisir un chef-lieu":"9 provinces · choose a provincial seat"}</option>
        {provinces.map(({name,place})=><option key={name} value={name}>{name} — {localizedValue(place.displayName,lang)}</option>)}
      </select>}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button type="button" onClick={reset} className="text-xs text-gold underline">{lang==="fr"?"Recentrer la carte":"Recenter map"}</button>
        <button type="button" aria-pressed={cinematic} onClick={()=>setCinematic(v=>!v)} className="rounded-full border border-gold/30 px-3 py-1.5 text-xs text-gold">{cinematic ? (lang==="fr"?"Carte claire":"Light map") : (lang==="fr"?"Ambiance INONARA":"INONARA style")}</button>
      </div>
    </div>}
    <div><div className="flex flex-wrap gap-2 mb-3">{[...(outline?["borders"]:[]),...new Set(catalog.map(p=>p.kind||"city"))].map(k=><button key={k} aria-pressed={!hidden[k]} onClick={()=>setHidden(h=>({...h,[k]:!h[k]}))} className={"rounded-full border px-3 py-1.5 text-xs "+(hidden[k]?"border-bone/10 text-bone/40":"border-gold/30 text-gold")}>{k==="borders"?(lang==="fr"?"Frontière":"Boundary"):(layers[k]?.[lang==="fr"?0:1]||k)}</button>)}</div>
    </div>{pilot ? <GlobeJourney key={iso2} center={focusCenter} name={countryName} scale={Math.max(2,Math.min(20,105/Math.max(1,meta.bounds[1][0]-meta.bounds[0][0])))} outline={outline} onReplay={reset}>
      {terrain&&<TerrainView places={catalog.filter(p=>!hidden[p.kind||"city"]).map(p=>({...p,label:localizedValue(p.displayName,lang)}))} view={view} center={focusCenter} focus={focus} bounds={meta.bounds} fr={lang==="fr"} name={countryName} />}{detailedMap}
    </GlobeJourney> : detailedMap}
    {pilot&&<button type="button" aria-pressed={terrain} className="my-3 border border-gold/50 text-gold rounded-full px-4 py-2" onClick={()=>{updateView(null);setTerrain(!terrain)}}>{terrain?(lang==="fr"?"Fermer le relief":"Close terrain"):(lang==="fr"?"Explorer le relief 3D":"Explore 3D terrain")}</button>}
    {meta.windowOnly&&<p className="text-xs text-bone/80">{lang==="fr"?"Cadrage indicatif, certaines îles ou dépendances peuvent se trouver hors champ.":"Indicative view. Some islands or dependencies may lie outside this frame."} {iso2==="UM"?"Midway":iso2==="BQ"?"Bonaire":""}</p>}
    {pilot&&index&&<details className="text-xs text-bone/80 my-3">
      <summary className="cursor-pointer py-2">{lang==="fr"?"Repères de la carte":"Map index"} · {catalog.length}</summary>
      <p>{lang==="fr"?"Les points indiquent des localités, des positions approximatives de noms de régions et des tronçons de cours d’eau. Les découpages peuvent avoir changé. Les points ne définissent ni une frontière ni la source d’un fleuve.":"Points mark settlements, approximate regional label positions and sections of waterways. Divisions may have changed. Points do not define borders or river sources."}</p>
      <p className="my-2"><a className="underline" href="https://www.naturalearthdata.com/downloads/10m-cultural-vectors/">Natural Earth 1:10m</a> · <a className="underline" href="https://www.naturalearthdata.com/downloads/10m-physical-vectors/">Hydrographie / Hydrography</a> · <a className="underline" href="https://www.geonames.org/">GeoNames</a> (<a href="https://creativecommons.org/licenses/by/4.0/" className="underline">CC BY 4.0</a>)</p>
      <div className="max-h-48 overflow-y-auto grid grid-cols-2 gap-1">{catalog.slice().sort((a,b)=>localizedValue(a.displayName,lang).localeCompare(localizedValue(b.displayName,lang),lang)).map((p,i)=><button type="button" key={i} onClick={()=>go(p)} className="p-2 text-left hover:bg-gold/10">{localizedValue(p.displayName,lang)} · {layers[p.kind||"city"]?.[lang==="fr"?0:1]}</button>)}</div>
    </details>}
    {gabon && <p className="mt-2 text-xs text-bone/55">{lang==="fr"?"Neuf chefs-lieux repérés. Les contours administratifs, cours d’eau, villages et quartiers dépendent des données du fond cartographique.":"Nine provincial seats indexed. Administrative boundaries, rivers, villages and neighborhoods depend on the basemap data."} <a href="https://interieur.gouv.ga/decoupage-administratif/" className="underline text-gold" target="_blank" rel="noreferrer">{lang==="fr"?"Source administrative":"Administrative source"}</a></p>}
    <p className="text-xs text-bone/50 mt-2">{lang==="fr"?"Le fond OpenStreetMap affiche progressivement régions, villes, routes, cours d’eau et localités. Les couches thématiques correspondent aux repères documentés disponibles.":"OpenStreetMap progressively displays regions, cities, routes, watercourses and localities. Thematic layers show available documented reference points."}</p></div>
  );
}

