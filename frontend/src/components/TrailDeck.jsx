import {useRef,useState} from "react";
import {Link} from "react-router-dom";
import {useI18n} from "../i18n";
import {placePhoto} from "../data/placePhotos";
const slides=[
 ["ml-0","mali","Mali × Niger","Mali × Niger","Villes de terre","Cities of earth"],
 ["eg-1","eg","Égypte × Soudan","Egypt × Sudan","Le long du Nil","Along the Nile"],
 ["so-0","so","Somalie × Algérie","Somalia × Algeria","Les animaux dans la roche","Animals on rock"]
];
export default function TrailDeck(){
 const fr=useI18n().lang==="fr",[index,set]=useState(0),start=useRef(null);
 const move=n=>set(i=>(i+n+slides.length)%slides.length);

 return <section className="ino-deck" aria-label={fr?"Voyages illustrés":"Illustrated journeys"}>
  <div className="ino-stack" onTouchStart={e=>{start.current=e.touches[0]}} onTouchEnd={e=>{
    const a=start.current,b=e.changedTouches[0];if(!a||!b)return;
    const dx=b.clientX-a.clientX;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(b.clientY-a.clientY)*2)move(dx<0?1:-1);
  }}>
   {slides.map(([id,path,frName,enName,title,en],i)=>{
    const side=(i-index+4)%3-1,p=placePhoto(id,fr);
    const contents=<><img src={p.src} alt={p.caption} loading="lazy"/><span><small>{fr?frName:enName}</small><strong>{fr?title:en} ↗</strong></span></>;
    return <Link key={id} to={"/country/"+path} className={side===0?"ino-current":side<0?"ino-prev":"ino-next"} aria-label={side===0?undefined:(fr?"Afficher ":"Show ")+(fr?frName:enName)} onClick={e=>{if(side!==0){e.preventDefault();set(i)}}}>{contents}</Link>
   })}
  </div>
  <div className="ino-picker"><button type="button" onClick={()=>move(-1)} aria-label={fr?"Voyage précédent":"Previous journey"}>←</button>
   <div aria-live="polite">{fr?"Voyages illustrés":"Illustrated journeys"} · 0{index+1} / 03<span className="sr-only"> {slides[index][fr?2:3]}</span></div>
   <button type="button" onClick={()=>move(1)} aria-label={fr?"Voyage suivant":"Next journey"}>→</button>
  </div>
  <details><summary>{fr?"Crédits des images":"Image credits"}</summary>{slides.map(([id])=>{const p=placePhoto(id,fr);return <p key={id}><a href={p.page} target="_blank" rel="noreferrer">{p.caption} · {p.credit}</a> · <a href={p.licenseUrl} target="_blank" rel="noreferrer">{p.license}</a></p>})}</details>
 </section>;
}