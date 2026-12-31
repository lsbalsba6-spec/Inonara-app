import {useState} from "react";
import {Link} from "react-router-dom";
import {INONARA_LOGO} from "../lib/brand";
import {useI18n} from "../i18n";
import Orb from "../components/Orb";
import {Pause,useStill} from "../components/Motion";

const places=[
 ["Gabon","Gabon",11.6,-.5,"gabon","La Lopé","Lopé"],
 ["Mali","Mali",-4.56,13.91,"mali","Djenné","Djenné"],
 ["Égypte","Egypt",32.64,25.7,"eg","Louxor","Luxor"],
 ["Algérie","Algeria",9,25.5,"dz","Tassili n’Ajjer","Tassili n’Ajjer"],
 ["Niger","Niger",7.99,16.97,"ne","Agadez","Agadez"]
];
export default function Inonara(){
 const {lang,setLang}=useI18n(),fr=lang==="fr",paused=useStill();
 const [index,select]=useState(0),[missing,fail]=useState(false);
 const place=places[index];
 const change=d=>select(i=>(i+places.length+d)%places.length);
 return <div className="ino-gate inonara-bg" data-testid="inonara-intro">
  <div className="inonara-map" aria-hidden="true"/>
  <div className="ino-bar">
   <Pause/>
   <div data-testid="inonara-lang">{["fr","en"].map(l=><button type="button" key={l} onClick={()=>setLang(l)} aria-pressed={lang===l} data-testid={"inonara-lang-"+l}>{l.toUpperCase()}</button>)}</div>
  </div>
  <div className="ino-stage">
   <div className="ino-brand">
    <h1>{missing?"INONARA":<img data-testid="inonara-logo" alt="INONARA" src={INONARA_LOGO} onError={()=>fail(true)}/>}</h1>
    <p data-testid="inonara-tagline">{fr?"Musée numérique des cultures humaines":"Digital museum of human cultures"}</p>
   </div>
   <div className="ino-earth">
    <Orb lon={place[2]} lat={place[3]} paused={paused} fr={fr}/>
    <div className="ino-picker">
     <button type="button" onClick={()=>change(-1)} aria-label={fr?"Lieu précédent":"Previous place"}>←</button>
     <div aria-live="polite"><Link key={index} to={"/country/"+place[4]}>
      <span>{place[fr?0:1]} · 0{index+1} / 05</span>
      <strong>{place[fr?5:6]} ↗</strong>
     </Link></div>
     <button type="button" onClick={()=>change(1)} aria-label={fr?"Lieu suivant":"Next place"}>→</button>
    </div>
    <small>{fr?"Fais tourner le globe · Choisis un lieu":"Spin the globe · Choose a place"}</small>
   </div>
   <div className="ino-actions">
    <Link className="ino-enter" to="/worlds" data-testid="inonara-enter">{fr?"Entrer dans le musée":"Enter the museum"} <span>→</span></Link>
    <Link to="/afroatlas">{fr?"Explorer AfroAtlas":"Explore AfroAtlas"} ↗</Link>
   </div>
  </div>
 </div>;
}
