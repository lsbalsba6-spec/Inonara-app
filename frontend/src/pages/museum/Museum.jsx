import React,{useEffect,useMemo,useRef,useState} from 'react';
import {Link,useSearchParams} from 'react-router-dom';
import {geoEqualEarth,geoMercator,geoPath,geoGraticule10,geoInterpolate} from 'd3-geo';
import {feature} from 'topojson-client';
import topology from 'world-atlas/countries-110m.json';
import regionalTopology from 'world-atlas/countries-50m.json';
import {entries,modules,places,sources,timelines} from './data';
import './museum.css';
const world=feature(topology,topology.objects.countries).features;
const regionalIds=new Set(['266','840','120','178','226','180','024','124','484','044','192']);
const detailed=feature(regionalTopology,regionalTopology.objects.countries).features.filter(f=>regionalIds.has(f.id));
const ids={gabon:'266',usa:'840'};
const centers={gabon:[11.76,-0.6],usa:[-98.5,38.5]};
const labels={world:'Monde',gabon:'Gabon',usa:'États-Unis'};
const byId=Object.fromEntries(entries.map(e=>[e.id,e]));
const moduleLinks={
  gabon:['/country/gabon','Consulter le dossier pays dans AfroAtlas'],
  usa:['/countries','Explorer les dossiers pays'],
  'afro-us':['/diaspora?q=United%20States','Explorer les communautés de la diaspora'],
  rosa:['/figures?q=Rosa%20Parks','Rechercher Rosa Parks dans les personnalités'],
  'soul-food':['/culture?q=soul%20food','Explorer les traditions culinaires'],
  lope:['/country/gabon','Revenir au dossier Gabon'],
  montgomery:['/timeline?q=Rosa%20Parks','Explorer la chronologie des droits civiques'],
  ogooue:['/country/gabon','Revenir au dossier Gabon']
};
const fullCountry=(key)=>detailed.find(f=>f.id===ids[key]);
const contiguous=()=>{const f=fullCountry('usa');return {...f,geometry:{type:'MultiPolygon',coordinates:f.geometry.coordinates.filter(p=>p[0].some(([lon,lat])=>lon>-125&&lon<-66&&lat>24&&lat<50))}}};
function Rich({value,go}) {
return <>{value.split(/(\[\[[^\]]+\]\])/g).map((part,i)=>{const m=part.match(/^\[\[([^|]+)\|(.+)\]\]$/);return m?<button key={i} className="term" onClick={()=>go(m[1])}>{m[2]} <span aria-hidden="true">↗</span></button>:part})}</>;
}
function Map({region,setRegion,year,go}){
const [zoom,setZoom]=useState(1),[pan,setPan]=useState([0,0]);const svg=useRef(null),drag=useRef(null),moved=useRef(false);
useEffect(()=>{setZoom(1);setPan([0,0]);},[region]);
const W=900,H=500;
const projection=useMemo(()=>region==='world'?geoEqualEarth().fitExtent([[24,24],[W-24,H-24]],{type:'Sphere'}):geoMercator().fitExtent([[98,55],[W-98,H-55]],region==='usa'?contiguous():fullCountry(region)),[region]);
const path=useMemo(()=>geoPath(projection),[projection]);
const land=useMemo(()=> (region==='world'?world:detailed.filter(f=>(region==='gabon'?['266','120','178','226','180','024']:['840','124','484','044','192']).includes(f.id))).map(f=>({f,d:path(f)||''})),[region,path]);
const graticule=useMemo(()=>path(geoGraticule10()),[path]);
const markers=region==='world'?Object.keys(centers).map(id=>({id,name:labels[id],coords:centers[id],detail:id})):places.filter(p=>p.country===region&&zoom>=p.level&&(year>= (p.year||0)||region==='gabon'));
const route=region==='usa'&&year>=1957?geoInterpolate(places.find(p=>p.id==='montgomery').coords,places.find(p=>p.id==='detroit').coords):null;
const routeFeature=route?{type:'LineString',coordinates:Array.from({length:31},(_,i)=>route(i/30))}:null;
function adjust(n){setZoom(v=>Math.max(1,Math.min(4,Number((v+n).toFixed(2)))));}
function select(id){if(moved.current)return;go(id);}
const markerXY=(p)=>{let [x,y]=projection(p.coords);return [((x-W/2)*zoom+W/2+pan[0]),((y-H/2)*zoom+H/2+pan[1])]};
return <section className="mapcard" aria-label="Carte interactive">
<div className="maptop"><div className="maptabs">{Object.entries(labels).map(([k,v])=><button key={k} className={region===k?'selected':''} aria-pressed={region===k} onClick={()=>setRegion(k)}>{v}</button>)}</div><span className="map-tag">FOND CONTEMPORAIN</span></div>
<div className="mapview"><svg ref={svg} viewBox="0 0 900 500" style={{touchAction:zoom>1?'none':'pan-y'}} aria-label={'Carte : '+labels[region]} onPointerDown={e=>{if(e.target.closest('[role=button]'))return;moved.current=false;drag.current={x:e.clientX,y:e.clientY,pan};if(zoom>1)svg.current.setPointerCapture(e.pointerId)}} onPointerMove={e=>{if(!drag.current||zoom<=1)return;const d=drag.current,s=900/svg.current.getBoundingClientRect().width;const dx=(e.clientX-d.x)*s,dy=(e.clientY-d.y)*s;if(Math.abs(dx)+Math.abs(dy)>4){moved.current=true;setPan([Math.max(-1200,Math.min(1200,d.pan[0]+dx)),Math.max(-900,Math.min(900,d.pan[1]+dy))])}}} onPointerUp={()=>{drag.current=null;setTimeout(()=>moved.current=false,40)}} onPointerCancel={()=>drag.current=null}>
<defs><radialGradient id="ocean"><stop stopColor="#28443d"/><stop offset="1" stopColor="#172c2a"/></radialGradient></defs>
<rect width={W} height={H} fill="url(#ocean)"/>
<g transform={`translate(${W/2+pan[0]} ${H/2+pan[1]}) scale(${zoom}) translate(${-W/2} ${-H/2})`}>
<path d={graticule} fill="none" stroke="#79978b" strokeOpacity=".22" strokeWidth={.65/zoom}/>
{land.map(({f,d})=>{const key=Object.keys(ids).find(k=>ids[k]===f.id);const emphasis=key&&(region==='world'||region===key);return <path key={f.id||f.properties.name} d={d} fill={emphasis?(key==='gabon'?'#9ca98a':'#d0b77b'):'#52675b'} stroke="#85927d" strokeWidth={.65/zoom} className={key?'country-shape':''} onClick={key?()=>select(key):undefined} onPointerDown={undefined}/>})}
{routeFeature&&<path d={path(routeFeature)} fill="none" stroke="#edc97e" strokeWidth={2.2/zoom} strokeDasharray={`${7/zoom} ${5/zoom}`}/>}
</g>
{markers.map(p=>{const [x,y]=markerXY(p);if(!Number.isFinite(x)||x<0||x>W||y<0||y>H)return null;return <g className="map-pin" role="button" aria-label={'Ouvrir '+p.name} tabIndex={0} key={p.id} onClick={()=>select(p.detail)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select(p.detail)}}} transform={`translate(${x} ${y})`}><circle r="10" fill="#d4b775" opacity=".27"/><circle r="4.3" fill="#f3d996" stroke="#172c2a" strokeWidth="1.5"/><text x="12" y="4" paintOrder="stroke" stroke="#182d29" strokeWidth="4" fill="#fff5da" fontSize="13" fontWeight="600">{p.name}</text></g>})}
<g transform="translate(840 54)" opacity=".8"><path d="M0 -21 L-7 8 L0 4 L7 8 Z" fill="#d1b782"/><text textAnchor="middle" y="-27" fill="#e2d2b3" fontSize="11">N</text></g></svg>
<div className="mapcontrols"><button aria-label="Zoom avant" onClick={()=>adjust(.5)}>+</button><button aria-label="Zoom arrière" onClick={()=>adjust(-.5)}>−</button><button aria-label="Recentrer" onClick={()=>{setZoom(1);setPan([0,0])}}>⌖</button></div>
<div className="mapcaption"><span>×{zoom.toFixed(1)} · {labels[region]}</span><span>{region==='usa'&&year>=1957?'– – Trajet schématique, 1957':'● Repères documentaires'}</span></div>
</div>
<div className="mapbottom"><span>Zoomez pour révéler les localités. Glissez pour déplacer la carte.</span><a href={sources.geo[1]} target="_blank" rel="noreferrer">Natural Earth ↗</a></div>
</section>
}
export default function Museum(){
const [params,setParams]=useSearchParams();
const id=byId[params.get('dossier')]?params.get('dossier'):'gabon';
const [region,setRegion]=useState(()=>byId[id].country),[yearIndex,setYearIndex]=useState(timelines.length-1),[filter,setFilter]=useState('Tous'),[query,setQuery]=useState('');
const article=useRef(null), pendingFocus=useRef(false);
useEffect(()=>{setRegion(byId[id].country);if(pendingFocus.current){pendingFocus.current=false;article.current?.focus({preventScroll:true});article.current?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});}},[id]);
function go(next){if(!byId[next])return;setRegion(byId[next].country);if(next===id){article.current?.focus({preventScroll:true});article.current?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});return;}pendingFocus.current=true;setParams({dossier:next},{preventScrollReset:true});}
const entry=byId[id],event=timelines[yearIndex];
const normalize=(value)=>value.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase();
const results=entries.filter(e=>(filter==='Tous'||e.module===filter)&&normalize([e.title,e.region,e.subtitle,e.module].join(' ')).includes(normalize(query)));
return <div className="inonara-museum" lang="fr" data-testid="museum-page">
<header className="museum-header"><Link className="wordmark" to="/afroatlas">INONARA<span>AFRO ATLAS</span></Link><nav aria-label="Navigation du musée"><a href="#atlas">Explorer</a><a href="#collection">Collections</a><Link to="/atlas">Atlas mondial ↗</Link></nav></header>
<div id="museum-top">
<section className="intro"><div className="intro-copy"><p className="eyebrow"><span className="gold-dot"/> MUSÉE NUMÉRIQUE · PARCOURS PILOTE</p><h1>Les mémoires<br/> <em>en mouvement.</em></h1><p className="intro-text">Traverser les territoires, lire les histoires, retrouver les liens entre les peuples et leurs héritages.</p></div><div className="intro-side"><p>AFRIQUE & DIASPORAS</p><span>Deux territoires pilotes</span><div className="intro-rule"/><a href="#atlas" className="gold-link">Entrer dans l’atlas ↓</a></div></section>
<section className="exploration" id="atlas"><div className="section-head"><div><p className="eyebrow">CARTOGRAPHIE</p><h2>Un territoire,<br/><em>plusieurs mémoires.</em></h2></div><p>Choisissez une région, un lieu ou une époque. Les dossiers s'ouvrent dans le même parcours.</p></div>
<div className="experience"><div className="atlas-column"><Map region={region} setRegion={setRegion} year={event.year} go={go}/>
<section className="timeline"><div className="timeline-head"><div><p className="eyebrow">CHRONOLOGIE PILOTE · ÉTATS-UNIS</p><h3>{event.label} <em>{event.title}</em></h3></div><button className="quiet" onClick={()=>go(event.entry)}>Lire le dossier ↗</button></div><p>{event.body}</p><input aria-label="Époque du récit" type="range" min="0" max={timelines.length-1} step="1" value={yearIndex} onChange={e=>{setYearIndex(+e.target.value);setRegion('usa');}}/><div className="ticks">{timelines.map((t,i)=><button key={t.year} onClick={()=>{setYearIndex(i);setRegion('usa')}} className={i===yearIndex?'active':''}>{t.label}</button>)}</div><p className="small-note">La frise sélectionne des repères historiques sur un fond géographique actuel. Les frontières anciennes et les déplacements géologiques ne sont pas reconstitués dans ce prototype.</p></section></div>
<article ref={article} className="dossier" key={entry.id} tabIndex="-1"><div className="dossier-top"><span className="kicker">{entry.module} · {entry.region}</span><span className="small-note">DOSSIER PILOTE</span></div><h2>{entry.title}</h2><p className="subtitle">{entry.subtitle}</p><div className="dossier-rule"/><p className="lead">{entry.intro}</p>{entry.sections.map(([title,body])=><section key={title}><h3>{title}</h3><p><Rich value={body} go={go}/></p></section>)}<div className="related"><p className="eyebrow">CONTINUER L’EXPLORATION</p>{entry.relations.map(next=><button key={next} onClick={()=>go(next)}><span><small>{byId[next].module}</small>{byId[next].title}</span>↗</button>)}</div><Link className="related-module" to={moduleLinks[id][0]}>{moduleLinks[id][1]} ↗</Link><details><summary>Sources documentaires ({entry.sources.length})</summary><ul>{entry.sources.map(k=><li key={k}><a href={sources[k][1]} target="_blank" rel="noreferrer">{sources[k][0]} ↗</a></li>)}</ul></details></article></div></section>
<section id="collection" className="collection"><div className="section-head"><div><p className="eyebrow">COLLECTIONS</p><h2>Des archives<br/><em>qui se répondent.</em></h2></div><label className="search"><span>Rechercher un dossier</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Gabon, Rosa Parks, culture…"/></label></div><div className="filters" aria-label="Modules des collections">{modules.map(m=><button className={m===filter?'selected':''} aria-pressed={m===filter} key={m} onClick={()=>setFilter(m)}>{m}<span>{m==='Tous'?entries.length:entries.filter(e=>e.module===m).length}</span></button>)}</div><div className="collection-grid">{results.map(e=><button key={e.id} onClick={()=>go(e.id)} className="archive-card" style={{'--accent':e.color}}><span className="archive-meta">{e.module} <span>{e.region}</span></span><div className="archive-center"><strong>{e.title}</strong><em>{e.subtitle}</em></div><span className="archive-footer">Ouvrir le dossier <span>↗</span></span></button>)}</div>{!results.length&&<div className="empty"><p>{query?'Aucun dossier correspondant.':'Ce module attend ses premiers dossiers documentés dans le musée.'}</p>{!query&&filter==='Peuples'&&<Link to="/people">Explorer les peuples dans AfroAtlas ↗</Link>}{!query&&filter==='Civilisations'&&<Link to="/civilizations">Explorer les civilisations dans AfroAtlas ↗</Link>}</div>}</section>
</div><footer><div><strong>INONARA</strong><span>Une exploration de la mémoire, des cultures et des territoires.</span></div><p>Parcours pilote · données partielles</p><Link to="/afroatlas">Retour à AfroAtlas ↗</Link></footer>
</div>}
