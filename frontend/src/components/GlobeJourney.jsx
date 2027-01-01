import { useEffect, useRef, useState } from "react";
import Orb from "./CountryOrb";
import { useStill } from "./Motion";
import { useI18n } from "../i18n";

// The same globe as the INONARA gateway. The detailed map stays mounted
// underneath, so the handoff never discards the existing geographic layers.
export default function GlobeJourney({ outline, center, name, scale, onReplay, children }) {
  const { lang } = useI18n();
  const fr = lang === "fr";
  const still = useStill();
  const container = useRef(null);
  const [phase, setPhase] = useState(() => still ? "ready" : "waiting");

  useEffect(() => {
    if (still) {
      setPhase("ready");
      return;
    }
    if (phase !== "waiting") return;
    if (typeof IntersectionObserver === "undefined") {
      setPhase("turn");
      return;
    }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setPhase("turn");
        observer.disconnect();
      }
    }, { threshold: 0.25 });
    observer.observe(container.current);
    return () => observer.disconnect();
  }, [phase, still]);

  useEffect(() => {
    const next = { turn: ["approach", 1450], approach: ["reveal", 1350], reveal: ["ready", 750] }[phase];
    if (still || !next) return;
    const timer = window.setTimeout(() => setPhase(next[0]), next[1]);
    return () => window.clearTimeout(timer);
  }, [phase, still]);

  const active = !still && phase !== "ready";
  const approaching = phase === "approach" || phase === "reveal";
  const replay = () => {
    onReplay?.();
    if (!still) setPhase("waiting");
  };

  return (
    <div data-testid="country-globe-journey" className="space-y-2">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <span className="text-xs text-gold uppercase tracking-wider">{(fr ? "Globe terrestre" : "Earth")+" · "+name}</span>
        <div className="flex gap-2">
          {active && <button type="button" className="border border-gold/30 rounded-full px-3 py-1.5 text-xs text-gold" onClick={() => setPhase("ready")}>{fr ? "Passer l’animation" : "Skip animation"}</button>}
          {!active && <button type="button" className="border border-gold/30 rounded-full px-3 py-1.5 text-xs text-gold" onClick={replay}>{still ? (fr ? "Recentrer" : "Recenter") : (fr ? "↺ Rejouer le voyage" : "↺ Replay journey")}</button>}
        </div>
      </div>
      <div ref={container} className="relative isolate overflow-hidden rounded-xl" onFocusCapture={()=>active&&setPhase("ready")}>
        <div inert={active ? "" : undefined} aria-hidden={active || undefined}>{children}</div>
        {active && (
          <div data-testid="country-globe-intro" aria-hidden="true" className="absolute inset-0 z-[600] flex items-center justify-center overflow-hidden bg-[#101917] pointer-events-auto"
            style={{ opacity: phase === "reveal" ? 0 : 1, transition: "opacity 750ms ease-in-out" }}>
            <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at center, #51402e 0%, #142320 45%, #101917 80%)" }} />
            <div className="relative flex justify-center w-full" style={{ width: "min(100%, 360px)" }}>
              <Orb decorative fr={fr} paused={phase === "waiting"} lon={phase === "waiting" ? center[1]-78 : center[1]} lat={phase === "waiting" ? 14 : center[0]} cameraScale={approaching ? scale : 1} highlight={outline} style={{width:"100%", maxWidth:"360px",background:"none"}} />
            </div>
            <div className="absolute bottom-4 left-0 right-0 text-center px-3">
              <span className="inline-block rounded-full bg-[#121a17]/90 border border-[#a98954]/60 px-4 py-2 text-xs text-[#f0d7a4] uppercase tracking-widest">
                {name}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
