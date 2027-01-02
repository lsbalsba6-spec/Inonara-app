import {useRef,useState} from "react";
import {useI18n} from "../i18n";
const control="min-h-[44px] min-w-[44px] rounded-full border border-gold/50 text-gold px-3 text-sm disabled:opacity-40";
const limit=v=>Math.min(100,Math.max(0,v));

export default function ArchiveFigure({photo,compact=false}){
 const {lang}=useI18n(),fr=lang==="fr";
 const dialog=useRef(null),drag=useRef(null);
 const [failed,setFailed]=useState(false),[fallback,setFallback]=useState(false);
 const [zoom,setZoom]=useState(1),[point,setPoint]=useState([50,50]);
 if(!photo)return null;
 const caption=[photo.caption,photo.credit].filter(Boolean).join(" · ");
 const detail=()=>{setZoom(2.5);setPoint([photo.x,photo.y])};
 const reset=()=>{setZoom(1);setPoint([50,50])};
 const move=(dx,dy)=>setPoint(([x,y])=>[limit(x+dx),limit(y+dy)]);
 const keys=e=>{
   e.stopPropagation();
   const step={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key];
   if(step&&zoom>1){e.preventDefault();move(...step)}
   if(e.key==="+")setZoom(z=>Math.min(4,z+.5));
   if(e.key==="-")setZoom(z=>Math.max(1,z-.5));
 };
 const credit=<>{caption} · <a className="text-gold underline" href={photo.page} target="_blank" rel="noreferrer">{fr?"Notice originale":"Original record"}</a> · <a className="underline" href={photo.licenseUrl} target="_blank" rel="noreferrer">{photo.license}</a>{(photo.prompt||photo.resized)&&(fr?" · Copie redimensionnée":" · Resized copy")}</>;
 return <figure className="rounded-xl overflow-hidden border border-bone/10 bg-[#17130f] my-5" data-testid="archive-figure">
  {failed&&<p role="status" className="p-4 text-gold">{fr?"Image indisponible. La notice originale reste accessible ci-dessous.":"Image unavailable. See the original record below."}</p>}
  {!failed&&<button type="button" className="relative block w-full bg-[#100e0c]" aria-label={(fr?"Examiner — ":"Examine — ")+photo.caption}
   onClick={()=>{photo.prompt?detail():reset();dialog.current?.showModal()}}>
   <span className="relative inline-block max-w-full align-middle">
    <img loading="lazy" decoding="async" src={fallback?photo.full:photo.src} onError={()=>photo.full&&!fallback?setFallback(true):setFailed(true)} alt={photo.caption} style={{display:"block",maxHeight:compact?260:480,maxWidth:"100%",width:"auto",height:"auto"}}/>
    {photo.prompt&&<span aria-hidden="true" className="absolute rounded-full border-2 border-white bg-black/50 text-white text-xl" style={{left:photo.x+"%",top:photo.y+"%",transform:"translate(-50%,-50%)",width:36,height:36,lineHeight:"30px"}}>+</span>}
   </span>
   <span className="absolute bottom-2 right-2 rounded-full bg-black/85 text-gold px-3 py-2 text-sm">{fr?"Examiner":"Examine"} ↗</span>
  </button>}
  <figcaption className="text-xs leading-relaxed text-bone/80 p-3">{credit}</figcaption>
  <dialog ref={dialog} aria-label={photo.caption} onKeyDown={keys} onCancel={e=>e.stopPropagation()}
   onTouchStart={e=>e.stopPropagation()} onTouchEnd={e=>e.stopPropagation()}
   onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}
   style={{width:"min(96vw,1100px)",maxHeight:"95dvh",margin:"auto",overscrollBehavior:"contain",background:"#100e0c",color:"#f7f1e4"}} className="border border-gold/30 rounded-xl p-3 backdrop:bg-black/90">
   <div className="flex items-center flex-wrap gap-2 mb-3">
    <button type="button" className={control} disabled={zoom<=1} aria-label={fr?"Réduire":"Zoom out"} onClick={()=>setZoom(Math.max(1,zoom-.5))}>−</button>
    <output>{zoom}×</output>
    <button type="button" className={control} disabled={zoom>=4} aria-label={fr?"Agrandir":"Zoom in"} onClick={()=>setZoom(Math.min(4,zoom+.5))}>+</button>
    <button type="button" autoFocus className={control+" ml-auto"} onClick={()=>dialog.current?.close()}>{fr?"Fermer":"Close"} ×</button>
   </div>
   <div className="text-center">
    <div tabIndex={0} role="group" aria-label={fr?"Image, déplacement avec les flèches":"Image, use arrows to pan"} className="inline-block overflow-hidden align-middle max-w-full" style={{touchAction:zoom>1?"none":"auto",cursor:zoom>1?"grab":"default"}}
     onPointerDown={e=>{if(zoom<=1)return;drag.current=[e.clientX,e.clientY];e.currentTarget.setPointerCapture(e.pointerId)}}
     onLostPointerCapture={()=>{drag.current=null}}
     onPointerMove={e=>{if(!drag.current||zoom<=1)return;const [x,y]=drag.current;
      move((x-e.clientX)*100/(e.currentTarget.clientWidth*(zoom-1)),(y-e.clientY)*100/(e.currentTarget.clientHeight*(zoom-1)));drag.current=[e.clientX,e.clientY]}}>
     <img draggable={false} src={photo.full||photo.src} onError={e=>{if(e.currentTarget.getAttribute("src")!==photo.src)e.currentTarget.src=photo.src}} alt={photo.caption} loading="lazy" style={{display:"block",maxWidth:"100%",maxHeight:"55dvh",width:"auto",height:"auto",transform:"scale("+zoom+")",transformOrigin:point[0]+"% "+point[1]+"%"}}/>
    </div>
   </div>
   <div className="flex flex-wrap gap-2 mt-3">
    <button type="button" className={control} onClick={reset}>{fr?"Vue entière":"Full view"}</button>
    {photo.prompt&&<button type="button" className={control} onClick={detail}>{fr?"Voir le détail":"Show detail"}</button>}
   </div>
   {photo.prompt&&<p className="mt-3 text-gold">{photo.prompt}</p>}
   <p className="text-xs text-bone/80 mt-3">{fr?"Après agrandissement, fais glisser l’image ou utilise les flèches.":"After zooming in, drag the image or use the arrow keys."}</p>
   <p className="text-sm mt-3">{credit}</p>
  </dialog>
 </figure>
}
