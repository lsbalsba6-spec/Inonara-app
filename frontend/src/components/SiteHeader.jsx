import { Link, NavLink } from "react-router-dom";
import { useEffect,useRef,useState } from "react";
import { Menu, X } from "lucide-react";
import {Pause,useStill} from "./Motion";
import Orb from "./Orb";
import HeaderSearch from "./HeaderSearch";
import LanguageToggle from "./LanguageToggle";
import { useI18n } from "../i18n";
import { AFROATLAS_LOGO } from "../lib/brand";

const links = [
  { to: "/afroatlas", key: "nav.home" },
  { to: "/atlas", key: "nav.atlas" },
  { to: "/journey", key: "nav.journey" },
  { to: "/civilizations", key: "nav.civilizations" },
  { to: "/figures", key: "nav.figures" },
  { to: "/timeline", key: "nav.timeline" },
  { to: "/countries", key: "nav.countries" },
  { to: "/diaspora", key: "nav.diaspora" },
  { to: "/people", key: "nav.peoples" },
  { to: "/stories", key: "nav.stories" },
  { to: "/culture", key: "nav.culture" },
  { to: "/ask", key: "nav.ask" },
];


export const SiteHeader=()=>{
 const {t,lang}=useI18n(),fr=lang==="fr";
 const [open,setOpen]=useState(false),[selected,select]=useState(0);
 const menu=useRef(null),paused=useStill();
 useEffect(()=>{
  if(!open)return;
  const el=menu.current,old=document.body.style.overflow;
  el.showModal();document.body.style.overflow="hidden";
  return ()=>{el.close();document.body.style.overflow=old};
 },[open]);
 const close=()=>setOpen(false);
 const routes=[...links,{to:"/compare",key:"compare"}];
 const label=l=>l.key==="compare"?(fr?"Comparer":"Compare"):t(l.key);
 return <>
  <header className="fixed top-0 inset-x-0 z-50 glass" data-testid="site-header">
   <div className="ino-head">
    <Link to="/afroatlas" data-testid="logo-link" aria-label={fr?"AfroAtlas — accueil":"AfroAtlas — home"}><img src={AFROATLAS_LOGO} alt="AfroAtlas" data-testid="brand-logo"/></Link>
    <nav aria-label={fr?"Accès rapide":"Quick links"}>{[1,6,8,3,7,9].map(i=><NavLink key={i} to={links[i].to} data-testid={"nav-"+links[i].key.split(".")[1]}>{label(links[i])}</NavLink>)}</nav>
    <div className="ino-tools"><HeaderSearch/><div className="ino-lang"><LanguageToggle/></div>
     <button className="ino-toggle" type="button" aria-expanded={open} aria-haspopup="dialog" data-testid="mobile-menu-toggle" onClick={()=>setOpen(true)}><Menu size={19}/> Menu</button>
    </div>
   </div>
  </header>
  {open&&<dialog ref={menu} className="ino-menu" aria-label={fr?"Explorer le musée":"Explore the museum"} onCancel={close}>
   <div className="ino-menu-top">
    <Link to="/" onClick={close}>INONARA</Link><Pause/><LanguageToggle/>
    <button className="ino-toggle" type="button" onClick={close} aria-label={fr?"Fermer le menu":"Close menu"}><X size={20}/></button>
   </div>
   <div className="ino-hall">
    <div className="ino-compass" aria-hidden="true">
     <Orb lon={selected*27-10} lat={8} decorative paused={paused} fr={fr}/>
     <span key={selected}>{label(routes[selected])}</span>
    </div>
    <nav aria-label={fr?"Salles du musée":"Museum galleries"}>
     {routes.map((l,i)=><NavLink to={l.to} key={l.to} onPointerEnter={()=>select(i)} onFocus={()=>select(i)} onClick={close} style={{"--order":i}} data-testid={"mobile-nav-"+l.key.split(".").pop()}>
      <small>{String(i+1).padStart(2,"0")}</small>{label(l)}<span aria-hidden="true">↗</span>
     </NavLink>)}
    </nav>
   </div>
   <div className="ino-shortcuts">
    <Link to="/worlds" onClick={close}>← {fr?"Les univers":"Worlds"}</Link>
    <Link to="/search" onClick={close}>{fr?"Rechercher":"Search"} ↗</Link>
    <Link to="/country/mali" onClick={close}>Mali × Niger ↗</Link>
    <Link to="/country/eg" onClick={close}>{fr?"Égypte × Soudan":"Egypt × Sudan"} ↗</Link>
    <Link to="/country/dz" onClick={close}>{fr?"Algérie × Somalie":"Algeria × Somalia"} ↗</Link>
   </div>
  </dialog>}
 </>;
};
export default SiteHeader;
