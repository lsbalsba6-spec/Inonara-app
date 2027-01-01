import Motion from "./components/Motion";
import "./motion.css";
import "@/App.css";
import { BrowserRouter, Routes, Route, Link, Navigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import AskAtlasFab from "@/components/AskAtlasFab";
import { I18nProvider, useI18n } from "@/i18n";

import {Component,lazy,Suspense} from "react";
const Landing=lazy(()=>import("@/pages/Landing"));
const Atlas=lazy(()=>import("@/pages/Atlas"));
const Civilizations=lazy(()=>import("@/pages/Civilizations"));
const CivilizationDetail=lazy(()=>import("@/pages/CivilizationDetail"));
const StoriesList=lazy(()=>import("@/pages/Stories").then(m=>({default:m.StoriesList})));
const StoryDetail=lazy(()=>import("@/pages/Stories").then(m=>({default:m.StoryDetail})));
const Compare=lazy(()=>import("@/pages/Compare"));
const Culture=lazy(()=>import("@/pages/Culture"));
const ModulePage=lazy(()=>import("@/pages/ModulePage"));
const AskPage=lazy(()=>import("@/pages/AskPage"));
const SearchPage=lazy(()=>import("@/pages/SearchPage"));
const Journey=lazy(()=>import("@/pages/Journey"));
const DiasporaList=lazy(()=>import("@/pages/Diaspora").then(m=>({default:m.DiasporaList})));
const DiasporaDetail=lazy(()=>import("@/pages/Diaspora").then(m=>({default:m.DiasporaDetail})));
const CountryDetail=lazy(()=>import("@/pages/CountryDetail"));
const CountriesList=lazy(()=>import("@/pages/CountriesList"));
const EthnicGroupsList=lazy(()=>import("@/pages/EthnicGroups").then(m=>({default:m.EthnicGroupsList})));
const EthnicGroupDetail=lazy(()=>import("@/pages/EthnicGroups").then(m=>({default:m.EthnicGroupDetail})));
const FiguresList=lazy(()=>import("@/pages/Figures").then(m=>({default:m.FiguresList})));
const FigureDetail=lazy(()=>import("@/pages/Figures").then(m=>({default:m.FigureDetail})));
const Timeline=lazy(()=>import("@/pages/Timeline"));
const PlaceDetail=lazy(()=>import("@/pages/PlaceDetail"));
const Inonara=lazy(()=>import("@/pages/Inonara"));
const Asia=lazy(()=>import("./pages/Asia"));
const Worlds=lazy(()=>import("@/pages/Worlds"));
class PageBoundary extends Component {
 state={error:false};
 static getDerivedStateFromError(){return {error:true}}
 render(){
  if(!this.state.error)return this.props.children;
  return <section className="pt-40 px-8 pb-24 text-bone" role="alert">
   <h1>{this.props.fr?"La page n’a pas pu s’ouvrir.":"Unable to open this page."}</h1>
   <button className="underline text-gold py-4" onClick={()=>window.location.reload()}>{this.props.fr?"Réessayer":"Retry"}</button>
   <Link className="block underline" to="/countries">{this.props.fr?"Répertoire des pays":"Country directory"}</Link>
  </section>
 }
}
function Availability(){
  const {lang}=useI18n();
  const [failed,setFailed]=useState(false);
  useEffect(()=>{
    const notify=()=>setFailed(true);
    window.addEventListener("museum-unavailable",notify);
    return ()=>window.removeEventListener("museum-unavailable",notify);
  },[]);
  if(!failed)return null;
  return <aside role="status" className="fixed inset-x-4 bottom-5 z-[9998] mx-auto max-w-xl rounded-lg border border-gold bg-ebony p-4 text-bone shadow-xl">
    {lang==="fr"?"Chargement incomplet. Certaines collections peuvent manquer.":"Some collections could not load. Results may be incomplete."}
    <button className="mx-3 underline" onClick={()=>window.location.reload()}>{lang==="fr"?"Réessayer":"Retry"}</button>
    <button className="underline" onClick={()=>setFailed(false)}>{lang==="fr"?"Fermer":"Close"}</button>
  </aside>;
}

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => {
    const handler = (e) => {
      const t = e.target;
      if (t?.tagName === "IMG" && t.alt && !t.closest(".leaflet-container")) {
        t.alt = (document.documentElement.lang==="fr"?"Image indisponible · ":"Image unavailable · ")+t.alt;
      }
    };
    document.addEventListener("error", handler, true);
    return () => document.removeEventListener("error", handler, true);
  }, []);
  return null;
};

/**
 * Conditional shell — the AfroAtlas chrome (header / footer / Ask FAB) only
 * mounts inside the AfroAtlas world. The INONARA gateway pages ("/" and
 * "/worlds") render edge-to-edge without the AfroAtlas chrome.
 */
const INONARA_ONLY_PATHS = ["/", "/worlds", "/asia"];

const Shell = () => {
  const { pathname } = useLocation();
  const {lang}=useI18n();
  const fr=lang==="fr";
  useEffect(()=>{
    const main=document.getElementById("museum-content");
    const meta=(key,value)=>{
      const attr=key.startsWith("og:")?"property":"name";
      let el=document.head.querySelector("meta["+attr+"='"+key+"']");
      if(!el){el=document.createElement("meta");el.setAttribute(attr,key);document.head.appendChild(el)}
      el.content=value;
    };
    const canonical=document.querySelector("link[rel='canonical']")||document.createElement("link");
    canonical.rel="canonical";
    canonical.href="https://www.inonara.com"+pathname;
    if(!canonical.parentNode)document.head.appendChild(canonical);
    meta("og:url",canonical.href);
    const update=()=>{
      const heading=main.querySelector("h1")?.textContent?.trim().replace(/\s+/g," ");
      document.title=heading&&!/^inonara$/i.test(heading)?heading+" · INONARA":fr?"INONARA — Atlas des cultures humaines":"INONARA — Atlas of human cultures";
      meta("og:title",document.title);
      const unavailable=/^(Page introuvable|Page not found|Page not yet available|Page indisponible)/i.test(heading||"");
      meta("robots",unavailable?"noindex,follow":"index,follow");
      const summary=(heading?heading+" · ":"")+(fr?"Explorer les territoires, les récits et les sources du musée numérique INONARA.":"Explore places, stories and sources in the INONARA digital museum.");
      meta("description",summary);
      meta("og:description",summary);
    };
    update();
    const observer=new MutationObserver(changes=>{if(changes.some(e=>e.target.parentElement?.closest("h1")||e.target.matches?.("h1")||[...e.addedNodes,...e.removedNodes].some(n=>n.matches?.("h1")||n.querySelector?.("h1"))))update()});
    observer.observe(main,{childList:true,subtree:true,characterData:true});
    return ()=>observer.disconnect();
  },[pathname,fr]);
  const isInonara = INONARA_ONLY_PATHS.includes(pathname);
  return (
    <>
      <a className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[9999] focus:bg-black focus:text-white focus:p-4" href="#museum-content">{fr?"Aller au contenu":"Skip to content"}</a>
      <Availability key={pathname}/>{!isInonara && <SiteHeader />}
      <main id="museum-content" tabIndex={-1}>
        <PageBoundary fr={fr} key={pathname}><Suspense fallback={<p role="status" className="pt-40 px-8 pb-24 text-bone">{fr?"Ouverture de la page…":"Opening page…"}</p>}><Routes>
          {/* INONARA gateway */}
          <Route path="/" element={<Inonara />} />
          <Route path="/asia" element={<Asia />} />
          <Route path="/worlds" element={<Worlds />} />
          {/* AfroAtlas world — original landing now lives at /afroatlas */}
          <Route path="/afroatlas" element={<Landing />} />
          {/* All existing AfroAtlas inner routes — unchanged */}
          <Route path="/atlas" element={<Atlas />} />
          <Route path="/civilizations" element={<Civilizations />} />
          <Route path="/civilization/:id" element={<CivilizationDetail />} />
          <Route path="/museum" element={<Navigate to="/stories" replace />} />
          <Route path="/stories" element={<StoriesList />} />
          <Route path="/story/:id" element={<StoryDetail />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/culture" element={<Culture />} />
          <Route path="/module/:id" element={<ModulePage />} />
          <Route path="/ask" element={<AskPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/journey" element={<Journey />} />
          <Route path="/diaspora" element={<DiasporaList />} />
          <Route path="/diaspora/:id" element={<DiasporaDetail />} />
          <Route path="/country/:id" element={<CountryDetail />} />
          <Route path="/countries" element={<CountriesList />} />
          <Route path="/people" element={<EthnicGroupsList />} />
          <Route path="/people/:id" element={<EthnicGroupDetail />} />
          <Route path="/figures" element={<FiguresList />} />
          <Route path="/figure/:id" element={<FigureDetail /> } />
          <Route path="/timeline" element={<Timeline />} />
          <Route path="/place/:id" element={<PlaceDetail />} />
          <Route path="*" element={<section className="px-8 pt-40 pb-24 text-bone"><h1 className="font-serif text-4xl">{fr?"Page introuvable":"Page not found"}</h1><Link className="block mt-8 text-gold underline" to="/afroatlas">{fr?"Retour à Afro Atlas":"Back to Afro Atlas"}</Link></section>} />
        </Routes></Suspense></PageBoundary>
      </main>
      {!isInonara && <SiteFooter />}
      {!isInonara && pathname!=="/atlas" && <AskAtlasFab />}
    </>
  );
};

function App() {
  return (
    <I18nProvider>
    <div className="App grain">
      <BrowserRouter>
        <ScrollToTop /><Motion />
        <Shell />
      </BrowserRouter>
    </div>
    </I18nProvider>
  );
}

export default App;

