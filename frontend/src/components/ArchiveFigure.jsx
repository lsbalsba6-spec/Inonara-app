import {useRef,useState} from "react";
import {useI18n} from "../i18n";
import {Maximize2,X} from "lucide-react";
export default function ArchiveFigure({photo,compact=false}){
 const {lang}=useI18n(),fr=lang==="fr"; const dialog=useRef(null);const [failed,setFailed]=useState(false);
 if(!photo)return null;
 const caption=[photo.caption,photo.credit].filter(Boolean).join(" · ");
 return <figure className="rounded-xl overflow-hidden border border-bone/10 bg-[#17130f] my-6" data-testid="archive-figure">
  {!failed?<button type="button" className="relative group block w-full text-left bg-[#100e0c]" aria-label={fr?"Agrandir : "+photo.caption:"Enlarge: "+photo.caption} onClick={()=>dialog.current?.showModal()}>
    <img loading="lazy" decoding="async" src={photo.src} onError={e=>{if(photo.full&&e.currentTarget.src!==photo.full)e.currentTarget.src=photo.full;else setFailed(true)}} alt={photo.caption} className={"w-full object-contain "+(compact?"max-h-[290px]":"max-h-[480px]")}/>
    <span className="absolute bottom-3 right-3 rounded-full bg-ebony/90 text-gold p-3 border border-gold/40"><Maximize2 size={18}/></span>
  </button>:<a className="block p-6 text-gold underline" href={photo.page} target="_blank" rel="noreferrer">{fr?"Consulter le document original":"View original document"}</a>}
  <figcaption className="text-xs leading-relaxed text-bone/70 p-4">{caption} · <a className="text-gold underline" href={photo.page} target="_blank" rel="noreferrer">{fr?"Notice originale":"Original record"}</a> · <a className="underline" href={photo.licenseUrl} target="_blank" rel="noreferrer">{photo.license}</a> · {fr?"Affichage du fichier de référence":"Reference file display"}</figcaption>
  <dialog ref={dialog} onClick={e=>{if(e.target===dialog.current)dialog.current.close();}} className="bg-[#100e0c] text-bone border border-gold/30 rounded-xl w-[min(96vw,1100px)] max-h-[92vh] p-4 backdrop:bg-black/85">
   <div className="flex justify-end mb-2"><button autoFocus className="inline-flex items-center gap-2 px-3 py-2 rounded border border-gold/30 text-gold" onClick={()=>dialog.current?.close()}><X size={18}/>{fr?"Fermer":"Close"}</button></div>
   <img src={photo.full||photo.src} alt={photo.caption} loading="lazy" className="w-full max-h-[66vh] object-contain"/>
   <p className="text-sm mt-3">{caption} · <a href={photo.page} target="_blank" rel="noreferrer" className="text-gold underline">{fr?"Notice":"Record"}</a> · <a href={photo.licenseUrl} target="_blank" rel="noreferrer" className="underline">{photo.license}</a></p>
  </dialog>
 </figure>
}
