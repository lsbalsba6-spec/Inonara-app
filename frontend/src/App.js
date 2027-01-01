import Motion from "./components/Motion";
import "./motion.css";
import "@/App.css";
import { BrowserRouter, Routes, Route, Link, Navigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import AskAtlasFab from "@/components/AskAtlasFab";
import Landing from "@/pages/Landing";
import Atlas from "@/pages/Atlas";
import Civilizations from "@/pages/Civilizations";
import CivilizationDetail from "@/pages/CivilizationDetail";
import { StoriesList, StoryDetail } from "@/pages/Stories";
import Compare from "@/pages/Compare";
import Culture from "@/pages/Culture";
import ModulePage from "@/pages/ModulePage";
import AskPage from "@/pages/AskPage";
import SearchPage from "@/pages/SearchPage";
import Journey from "@/pages/Journey";
import { DiasporaList, DiasporaDetail } from "@/pages/Diaspora";
import CountryDetail from "@/pages/CountryDetail";
import CountriesList from "@/pages/CountriesList";
import { EthnicGroupsList, EthnicGroupDetail } from "@/pages/EthnicGroups";
import { FiguresList, FigureDetail } from "@/pages/Figures";
import Timeline from "@/pages/Timeline";
import PlaceDetail from "@/pages/PlaceDetail";
import Inonara from "@/pages/Inonara";
import Asia from "./pages/Asia";
import Worlds from "@/pages/Worlds";
import { I18nProvider, useI18n } from "@/i18n";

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
        <Routes>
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
        </Routes>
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

