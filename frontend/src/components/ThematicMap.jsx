import { useMemo, useState } from "react";
import { CircleMarker, Polyline, Popup, Tooltip, useMap, useMapEvents } from "react-leaflet";
import { Link } from "react-router-dom";
import InonaraLeafletMap from "./InonaraLeafletMap";
import { useI18n } from "../i18n";
import { localizedValue } from "../lib/contentSort";
const styles={ community:"#8d42a0",origin:"#168a70",settlement:"#ca7023",heritage:"#a57418",exchange:"#287baf",reference:"#536c7d",story:"#b15238",capital:"#bb8c27",forced:"#b2403e",voluntary:"#258c69",mixed:"#a8751d",route:"#356eab" };
const labels={community:["Communautés","Communities"],origin:["Origines","Origins"],settlement:["Implantations","Settlements"],heritage:["Patrimoine","Heritage"],exchange:["Échanges","Exchange"],reference:["Repères","Reference points"],story:["Étapes du récit","Story locations"],capital:["Capitales","Capitals"],forced:["Migrations forcées","Forced migration"],voluntary:["Migrations volontaires","Voluntary migration"],mixed:["Migrations mixtes","Mixed migration"],route:["Itinéraires documentés","Documented routes"]};
const valid=(v)=>Array.isArray(v)&&v.length>=2&&v.slice(0,2).every(x=>x!=null&&Number.isFinite(Number(x)))&&Math.abs(Number(v[0]))<=90&&Math.abs(Number(v[1]))<=180;
function Mark({point, label, active}) {
 const map=useMap(); const [zoom,setZoom]=useState(map.getZoom());
 useMapEvents({zoomend:e=>setZoom(e.target.getZoom())});
 const color=styles[point.kind]||styles.reference;
 const visible=active||zoom>=(point.minZoom??6);
 return <CircleMarker center={[Number(point.lat),Number(point.lon)]} radius={active?9:5} pathOptions={{color,fillColor:color,fillOpacity:.9,weight:active?4:2}}>
  <Tooltip key={String(visible)} permanent={visible} direction="top">{label}</Tooltip>
  <Popup><strong>{label}</strong>{point.description&&<p>{point.description}</p>}{point.href&&<p><Link to={point.href}>Voir le dossier / Open dossier →</Link></p>}</Popup>
 </CircleMarker>
}
const EMPTY_ROUTES=[];
export default function ThematicMap({title,points=[],routes=EMPTY_ROUTES,focus=null,note,temporal=false}) {
 const {lang}=useI18n(); const fr=lang==="fr";
 const safePoints=useMemo(()=>points.filter(p=>valid([p.lat,p.lon])),[points]);
 const safeRoutes=useMemo(()=>routes.filter(r=>Array.isArray(r.points)&&r.points.length>=2&&r.points.every(valid)),[routes]);
 const years=useMemo(()=>[...new Set(safePoints.map(p=>p.year).filter(Number.isFinite))].sort((a,b)=>a-b),[safePoints]);
 const [year,setYear]=useState(null);const [hidden,setHidden]=useState({});
 const kinds=[...new Set([...safePoints.map(p=>p.kind||"reference"),...safeRoutes.map(r=>r.kind||"route")])];
 const bounds=useMemo(()=>{
   const all=focus&&valid([focus.lat,focus.lon])?[[focus.lat,focus.lon]]:[...safePoints.map(p=>[p.lat,p.lon]),...safeRoutes.flatMap(r=>r.points)];
   if(!all.length)return null;
   const ys=all.map(p=>Number(p[0])),xs=all.map(p=>Number(p[1]));
   if(all.length===1&&focus?.span){const r=focus.span;return [[ys[0]-r,xs[0]-r*1.5],[ys[0]+r,xs[0]+r*1.5]];}
   if(all.length===1)return [[Math.max(-80,ys[0]-2),Math.max(-180,xs[0]-3)],[Math.min(80,ys[0]+2),Math.min(180,xs[0]+3)]];
   return [[Math.max(-80,Math.min(...ys)-.45),Math.max(-180,Math.min(...xs)-.45)],[Math.min(80,Math.max(...ys)+.45),Math.min(180,Math.max(...xs)+.45)]];
 },[safePoints,safeRoutes,focus]);
 if(!bounds)return <section className="border border-gold/20 rounded-xl p-5"><h2 className="font-serif text-2xl text-bone">{title}</h2><p className="text-sm text-bone/60 mt-3">{fr?"La carte locale reste à documenter : aucun point suffisamment renseigné n'est disponible.":"Local map awaiting documented coordinates."}</p></section>;
 return <section className="my-8" aria-label={title}>
  <h2 className="font-serif text-3xl text-bone mb-3">{title}</h2>
  <div className="flex flex-wrap gap-2 mb-3">{kinds.map(k=><button type="button" key={k} aria-pressed={!hidden[k]} onClick={()=>setHidden(h=>({...h,[k]:!h[k]}))} className={"rounded-full border px-3 py-2 text-xs "+(hidden[k]?"border-bone/10 text-bone/40":"border-gold/40 text-bone")}><span style={{color:styles[k]||styles.reference}}>● </span>{labels[k]?.[fr?0:1]||k}</button>)}</div>
  {temporal&&years.length>1&&<div className="flex flex-wrap gap-2 mb-3">{[null,...years].map(y=><button key={String(y)} aria-pressed={year===y} className={"rounded border px-3 py-2 text-xs "+(year===y?"border-gold text-gold":"border-bone/20 text-bone/65")} onClick={()=>setYear(y)}>{y??(fr?"Toutes les périodes":"All periods")}</button>)}</div>}
  <InonaraLeafletMap bounds={bounds} minZoom={1} maxZoom={13} scrollWheelZoom={false} ariaLabel={title} className="w-full h-[340px] md:h-[465px]">
    {safeRoutes.filter(r=>!hidden[r.kind||"route"]).map(r=><Polyline key={r.id} positions={r.points} pathOptions={{color:styles[r.kind]||styles.route,weight:3,dashArray:"6 6",opacity:.9}}><Popup>{localizedValue(r.name,lang)}<br/>{fr?"Tracé indicatif, non itinéraire exact.":"Indicative route, not exact itinerary."}</Popup></Polyline>)}
    {safePoints.filter(p=>!hidden[p.kind||"reference"]&&(year===null||p.year==null||p.year<=year)).map((p,i)=><Mark key={p.id||i} point={p} active={focus?.id===p.id} label={localizedValue(p.name,lang)}/>)}
  </InonaraLeafletMap>
  <p className="text-xs leading-relaxed text-bone/55 mt-3">{note||(fr?"Fond géographique contemporain. Points indicatifs ; les lignes ne constituent pas des frontières historiques. Zoomez pour révéler les localités.":"Contemporary base map. Indicative points; lines are not historical boundaries. Zoom to reveal localities.")}</p>
 </section>
}
