import {collectionPhoto} from "../data/collectionPhoto";
import ArchiveFigure from "./ArchiveFigure";
import {placePhoto} from "../data/placePhotos";
import {useState} from "react";
import {geoEquirectangular,geoPath,geoGraticule10} from "d3-geo";
import {feature} from "topojson-client";
import atlas from "world-atlas/land-110m.json";
import {MUSEUM_PHOTOS} from "../data/museumVisuals";
const projection=geoEquirectangular().scale(360/Math.PI).translate([360,180]);
const path=geoPath(projection);
const land=path(feature(atlas,atlas.objects.land)),grid=path(geoGraticule10());
export function MapKey(){
 return <svg width="0" height="0" aria-hidden="true" className="absolute"><defs><g id="culture-world">
 <path d={land} fill="#926c44" stroke="#f8d48f" strokeWidth=".55"/>
 <path d={grid} stroke="#eeddb6" opacity=".22" fill="none" strokeWidth=".7"/></g></defs></svg>;
}
export default function CultureVisual({item,lang}){
 const [failed,fail]=useState(false),[zoom,toggle]=useState(false);
 const fr=lang==="fr",photo=MUSEUM_PHOTOS[item.photo]||placePhoto(item.photo,fr);
 const exhibit=collectionPhoto(item.photo,fr);
 if(exhibit)return <div className="px-3"><ArchiveFigure compact photo={exhibit}/></div>;
 if(photo&&!failed)return <figure className="relative"><img className="aspect-[2/1] w-full object-cover" alt={photo.caption} src={photo.src} loading="lazy" decoding="async" onError={()=>fail(true)}/>
 <figcaption className="bg-black/80 text-bone text-xs px-3 py-2">{photo.caption} · <a className="underline" href={photo.page} target="_blank" rel="noreferrer">{photo.credit}</a> · <a className="underline" href={photo.licenseUrl} target="_blank" rel="noreferrer">{photo.license}</a></figcaption></figure>;
 if(!Number.isFinite(item.x)||!Number.isFinite(item.y))return <p className="p-4 bg-[#102322] text-gold">{item.region[lang]} · {fr?"Document écrit":"Written record"}</p>;
 const [x,y]=projection([item.x,item.y]);
 return <button type="button" className="relative block w-full bg-[#102322] text-bone overflow-hidden" aria-pressed={zoom} onClick={()=>toggle(!zoom)} aria-label={(fr?"Zoom sur la carte de situation · ":"Locator map zoom · ")+item.region[lang]+" · "+item.title[lang]}>
 <svg viewBox="0 0 720 360" aria-hidden="true" className="w-full">
 <g style={{transformOrigin:"0 0",transform:zoom?"translate("+(360-x*2.7)+"px,"+(180-y*2.7)+"px) scale(2.7)":"none"}} className="motion-safe:transition-transform duration-500">
 <use href="#culture-world"/>
 <circle cx={x} cy={y} r="11" stroke="#ffe0a2" strokeWidth="2" fill="#331b11"/>
 <circle cx={x} cy={y} r="5" fill="#fff1ba"/></g></svg>
 <span className="absolute top-2 right-2 rounded-full bg-black/75 w-9 h-9 text-xl grid place-items-center">{zoom?"−":"+"}</span>
 <span className="absolute bottom-0 left-0 bg-black/80 text-xs px-3 py-2">{fr?"Repère régional":"Regional locator"} · Natural Earth</span></button>;
}