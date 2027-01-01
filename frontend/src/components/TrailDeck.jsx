import {useState,useRef,useMemo} from "react";
import {Link} from "react-router-dom";
import {geoOrthographic,geoPath,geoGraticule10} from "d3-geo";
import {feature} from "topojson-client";
import atlas from "world-atlas/land-110m.json";
import {useI18n} from "../i18n";
import {journeys} from "../data/journeys";
import {dialogues} from "../data/dialogues";
import {placePairs} from "../data/placePairs";
import {placePhoto} from "../data/placePhotos";
import {MUSEUM_PHOTOS} from "../data/museumVisuals";

const categories={all:["Tous","All"],origins:["Origines","Origins"],exchange:["Échanges","Exchange"],forced:["Traites et esclavage","Slave trades and slavery"],migration:["Migrations","Migration"],diaspora:["Diasporas","Diasporas"],culture:["Cultures","Cultures"],pair:["Regards croisés","Side by side"]};
const land=feature(atlas,atlas.objects.land);
function MapArt({x,y}){
 const path=useMemo(()=>geoPath(geoOrthographic().rotate([-x,-y]).scale(179).translate([300,171])),[x,y]);
 return <svg viewBox="0 0 600 320" className="voyage-map" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
  <circle cx="300" cy="171" r="179" fill="#192b28" stroke="#ad8051"/>
  <path d={path(land)} fill="#aa8050" stroke="#f4cb82" strokeWidth=".6"/>
  <path d={path(geoGraticule10())} fill="none" stroke="#fff1d1" opacity=".27" strokeWidth=".5"/>
  {[191,201,221,243].map(r=><circle key={r} cx="300" cy="171" r={r} strokeDasharray={r%3?"1 4":"20 5"} stroke="#dbaf6f" opacity=".5" fill="none"/>)}
 </svg>
}
function Cover({item,fr,photo}){
 const [failed,fail]=useState(false);
 const l=fr?0:1;
 return <>
  <MapArt x={item.x} y={item.y}/>
  {photo&&!failed&&<img src={photo.src} loading="lazy" decoding="async" alt={photo.caption} onError={()=>fail(true)}/>}
  <span><small>{item.route[l]}</small><strong>{item.name[l]} ↗</strong></span>
 </>;
}
function comparisons(fr){
 const region=new Intl.DisplayNames([fr?"fr":"en"],{type:"region"});
 return dialogues.map(([a,b,q,en])=>{
  const id=a.slice(0,2),other=b.slice(0,2);
  const pts=[a,b].map(k=>placePairs[k.slice(0,2)].points[+k[2]]);
  const route=region.of(id)+" × "+region.of(other);
  const name=lang=>pts.map(p=>p.name[lang]).join(" · ");
  return {tag:"pair",name:[name("fr"),name("en")],route:[route,route],ask:[q,en],photo:pts[0].id,x:pts[0].lon,y:pts[0].lat,
   to:"/country/"+(id==="ML"?"mali":id.toLowerCase()),sources:[a,b].flatMap(k=>placePairs[k.slice(0,2)].chapters[+k[2]].sources)};
 });
}
export default function TrailDeck(){
 const {lang}=useI18n(),fr=lang==="fr",l=fr?0:1;
 const [tag,filter]=useState("all"),[index,set]=useState(0),start=useRef(null),swiped=useRef(false);
 const all=useMemo(()=>{
  const pairs=comparisons(fr);
  return [journeys[3],journeys[5],journeys[6],...journeys.filter((_,i)=>![3,5,6].includes(i)),pairs[12],pairs[5],pairs[0],...pairs.filter((_,i)=>![12,5,0].includes(i))];
 },[fr]);
 const list=tag==="all"?all:all.filter(d=>d.tag===tag);
 const count=list.length,active=list[index];
 const photo=d=>placePhoto(d.photo,fr)||MUSEUM_PHOTOS[d.photo];
 const move=delta=>set(i=>(i+delta+count)%count);
 const slide=(item,side)=><Link key={item.to+"-"+item.name[0]+"-"+(count===2?side:"")} to={item.to} className={side===0?"ino-current":side<0?"ino-prev":"ino-next"}
   aria-label={(side?(fr?"Afficher ":"Show "):(fr?"Explorer ":"Explore "))+item.name[l]} onClick={e=>{
    if(swiped.current&&e.detail){e.preventDefault();swiped.current=false;return}
    if(side){e.preventDefault();move(side)}
   }}><Cover item={item} fr={fr} photo={photo(item)}/></Link>;
 return <section className="ino-deck" id="voyages" aria-label={fr?"Voyages et circulations":"Journeys and movements"}>
  <p className="overline">AfroAtlas · {journeys.length} {fr?"récits":"stories"} · {dialogues.length} {fr?"comparaisons":"comparisons"}</p>
  <h2 className="font-serif text-4xl md:text-5xl mt-3 text-bone">{fr?"Voyages et circulations":"Journeys and movements"}</h2>
  <div className="trail-filters">{Object.entries(categories).map(([k,n])=><button type="button" key={k} aria-pressed={k===tag} onClick={()=>{filter(k);set(0)}}>{n[l]}</button>)}</div>
  <select value={index} aria-label={fr?"Choisir un parcours":"Choose a journey"} onChange={e=>set(+e.target.value)}>
   {list.map((d,i)=><option key={i} value={i}>{i+1} · {d.name[l]} — {d.route[l]}</option>)}
  </select>
  <div className="ino-stack" onPointerDown={()=>{swiped.current=false}} onTouchStart={e=>{start.current=e.touches[0]}} onTouchEnd={e=>{
   const a=start.current,b=e.changedTouches[0];if(!a||!b)return;
   const dx=b.clientX-a.clientX;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(b.clientY-a.clientY)*2){swiped.current=true;move(dx<0?1:-1)}
  }} onKeyDown={e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();move(e.key==="ArrowLeft"?-1:1)}}}>
   {[-1,0,1].map(side=>slide(list[(index+side+count)%count],side))}
  </div>
  <div className="ino-picker"><button type="button" onClick={()=>move(-1)} aria-label={fr?"Voyage précédent":"Previous journey"}>←</button>
   <div aria-live="polite">{index+1} / {count} · {categories[active.tag][l]}<span className="sr-only"> {active.name[l]}</span></div>
   <button type="button" onClick={()=>move(1)} aria-label={fr?"Voyage suivant":"Next journey"}>→</button>
  </div>
  <article key={active.name[0]} className="trail-reading">
   {active.date&&<p className="overline">{active.date==="~ 6 000 – 4 000"?(fr?"Débuts il y a 6 000 à 4 000 ans":"Began 6,000 to 4,000 years ago"):/^[XIV–]+$/.test(active.date)?(fr?"Siècles · ":"Centuries · ")+active.date:active.date}</p>}
   <h3 className="font-serif text-3xl mt-2">{active.name[l]}</h3>
   {active.body&&<p className="mt-3 text-bone/90">{active.body[l]}</p>}
   {active.answer?<details className="my-4"><summary className="text-gold cursor-pointer py-3">{active.ask[l]}</summary><p className="pb-4">{active.answer[l]}</p></details>:<p className="my-4 text-gold">{active.ask[l]}</p>}
   <Link className="underline underline-offset-4" to={active.to}>{active.tag==="pair"?(fr?"Ouvrir les quatre lieux":"Explore all four places"):(fr?"Prolonger la visite":"Continue exploring")} →</Link>
   <details><summary>{fr?"Sources et crédits":"Sources and credits"}</summary>
    {(active.sources||[[active.source,active.url]]).map(([name,url],i)=><p key={i}><a href={url} target="_blank" rel="noreferrer">{name}</a></p>)}
    {photo(active)&&<p><a target="_blank" rel="noreferrer" href={photo(active).page}>{photo(active).caption} · {photo(active).credit}</a> · <a target="_blank" rel="noreferrer" href={photo(active).licenseUrl}>{photo(active).license}</a></p>}
    <p>{fr?"Globe de situation · Natural Earth. Le cadrage indique une région, sans reconstituer de trajet.":"Locator globe · Natural Earth. The view shows a region, without reconstructing a route."}</p>
   </details>
  </article>
 </section>;
}