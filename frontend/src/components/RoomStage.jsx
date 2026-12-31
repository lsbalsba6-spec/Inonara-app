import {useState,useRef} from "react";
import {Link} from "react-router-dom";
import {useI18n} from "../i18n";
import {ERA_EXHIBITS,MUSEUM_PHOTOS} from "../data/museumVisuals";

const hooks={
 origins:["Que raconte un fragment de crâne ?","What can a skull fragment tell us?"],
 civilizations:["Comment un royaume laisse-t-il sa trace ?","How does a kingdom leave its mark?"],
 dispersal:["Que peut révéler un quai enfoui ?","What can a buried wharf reveal?"],
 diaspora:["Que garde-t-on d’un lieu après le départ ?","What stays with us when we leave a place?"],
 impact:["Comment un son traverse-t-il les frontières ?","How does a sound cross borders?"],
 knowledge:["Qui a gardé les manuscrits en vie ?","Who kept the manuscripts alive?"],
 culture:["Qui mène la danse dans le cercle ?","Who leads the dance in the circle?"],
 migration:["Comment un port relie-t-il deux continents ?","How does one port connect two continents?"]
};
export default function RoomStage({items,images}){
 const {lang}=useI18n(),fr=lang==="fr";
 const [id,select]=useState(null),[bad,fail]=useState({}),start=useRef(null);
 const i=Math.max(0,items.findIndex(m=>m.id===id)),m=items[i];
 if(!m)return null;
 const exhibit=ERA_EXHIBITS[m.id],photo=MUSEUM_PHOTOS[exhibit?.photo];
 const move=d=>select(items[(i+d+items.length)%items.length].id);
 const text=v=>typeof v==="string"?v:v?.[lang]||v?.en;
 return <div className="room-stage">
  <div className="room-tabs" aria-label={fr?"Choisir une salle":"Choose a room"} role="group">
   {items.map((item,k)=><button type="button" key={item.id} aria-pressed={i===k} onClick={()=>select(item.id)}
     onKeyDown={e=>{if(!["ArrowRight","ArrowLeft","ArrowUp","ArrowDown"].includes(e.key))return;e.preventDefault();
     const next=(k+(["ArrowRight","ArrowDown"].includes(e.key)?1:-1)+items.length)%items.length;
     e.currentTarget.parentElement.children[next].focus();select(items[next].id)}}>
    <small>{String(k+1).padStart(2,"0")}</small>{text(item.title)}</button>)}
  </div>
  <div className="room-scene" onTouchStart={e=>{start.current=e.touches[0]}} onTouchEnd={e=>{
    const a=start.current,b=e.changedTouches[0];if(!a||!b)return;
    const dx=b.clientX-a.clientX;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(b.clientY-a.clientY)*2)move(dx<0?1:-1)
  }}>
   <div className="room-controls">
    <button type="button" aria-label={fr?"Salle précédente":"Previous room"} onClick={()=>move(-1)}>←</button>
    <span>{i+1} / {items.length}</span>
    <button type="button" aria-label={fr?"Salle suivante":"Next room"} onClick={()=>move(1)}>→</button>
   </div>
   <div className="room-frame" key={m.id} aria-live="polite">
    {!bad[m.id]&&<img alt={photo?.caption||text(m.title)} src={photo?.src||images[m.id]} loading="lazy" decoding="async" onError={()=>fail(old=>({...old,[m.id]:true}))}/>}
    <div className="room-rings" aria-hidden="true"><i/><i/><i/></div>
    <div className="room-copy">
     <p className="overline">{text(m.era)}</p>
     <h3>{text(m.title)}</h3>
     <p className="room-hook">{hooks[m.id]?.[fr?0:1]}</p>
     <p>{text(m.subtitle)}</p>
     <Link className="room-entry" data-testid={"module-card-"+m.id} to={"/module/"+m.id}>{fr?"Entrer dans la salle":"Enter gallery"} →</Link>
     {photo&&!bad[m.id]&&<small>{photo.credit} · {photo.license}</small>}
    </div>
   </div>
  </div>
  <nav className="room-links" key={"links-"+m.id} aria-label={fr?"Explorer cette salle":"Explore this gallery"}>
   {exhibit?.links.map(([href,f,e])=><Link key={href} to={href}>{fr?f:e} ↗</Link>)}
  </nav>
 </div>
}