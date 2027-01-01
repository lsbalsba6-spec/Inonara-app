import {useEffect,useRef,useState} from "react";

// Orthographic software renderer. Heights in metres from Terrarium PNG.
export function mercator(lat,lon,z){
 const n=2**z,rad=Math.max(-85,Math.min(85,lat))*Math.PI/180;
 return [(lon+180)*n/360,(1-Math.asinh(Math.tan(rad))/Math.PI)*n/2];
}
async function sample(lat,lon,z,signal){
 const [x,y]=mercator(lat,lon,z),n=2**z;
 const left=Math.floor(x-.5),top=Math.floor(y-.5);
 const buf=document.createElement("canvas");buf.width=buf.height=512;
 const c=buf.getContext("2d",{willReadFrequently:true});
 await Promise.all([0,1,2,3].map(async i=>{
   const u=left+i%2,v=top+Math.floor(i/2);
   const res=await fetch("https://s3.amazonaws.com/elevation-tiles-prod/terrarium/"+z+"/"+((u%n+n)%n)+"/"+Math.min(n-1,Math.max(v,0))+".png",{signal});
   if(!res.ok)throw Error("elevation unavailable");
   const img=await createImageBitmap(await res.blob(),{colorSpaceConversion:"none"});
   c.drawImage(img,(i%2)*256,Math.floor(i/2)*256);img.close();
 }));
 const pixels=c.getImageData(Math.round((x-left)*256)-128,Math.round((y-top)*256)-128,256,256).data;
 const heights=new Float32Array(256*256);
 for(let i=0;i<heights.length;i++)heights[i]=pixels[4*i]*256+pixels[4*i+1]+pixels[4*i+2]/256-32768;
 return heights;
}
export function drawTerrain(c,h,tilt,labels=[]){
 const sea="#16505a",cos=Math.cos(tilt),sin=Math.sin(tilt);
 c.fillStyle="#102323";c.fillRect(0,0,900,520);
 const height=(x,y)=>{
   const i=y*256+x;
   return Math.max(0,x&&y&&x<255&&y<255?(4*h[i]+h[i-1]+h[i+1]+h[i-256]+h[i+256])/8:h[i]);
 };
 let max=1;for(const e of h)if(e>max)max=e;
 const project=(x,y)=>[450+(x-128)*3.43,305+(y-128)*1.65*cos-height(x,y)*104*sin/max];
 for(let y=0;y<254;y+=2){
  for(let x=0;x<254;x+=2){
   const a=height(x,y),b=height(x+2,y),d=height(x,y+2);
   const light=Math.max(-16,Math.min(20,(b+d-2*a)*156/max));
   const f=a/max;
   c.fillStyle=a===0?sea:"hsl("+(151-113*f)+",32%,"+(26+43*f+light)+"%)";
   c.beginPath();c.moveTo(...project(x,y));c.lineTo(...project(x+2,y));c.lineTo(...project(x+2,y+2));c.lineTo(...project(x,y+2));c.closePath();
   c.fill();c.strokeStyle=c.fillStyle;c.lineWidth=.8;c.stroke();
  }
 }
 const [cx,cy]=project(128,128);c.fillStyle="#ffda8f";c.beginPath();c.arc(cx,cy,5,0,Math.PI*2);c.fill();
 const used=[];
 c.font="600 19px system-ui";
 c.textAlign="center";
 c.lineJoin="round";
 for(const [x,y,label] of labels){
   if(x<4||x>250||y<4||y>250||!label)continue;
   const [u,v]=project(x,y),w=c.measureText(label).width/2+7;
   const left=Math.min(894-w,Math.max(w+6,u));
   if(used.some(([sx,sy,sw])=>Math.abs(sx-left)<sw+w&&Math.abs(sy-v)<35))continue;
   used.push([left,v,w]);
   c.fillStyle="#ffe4a6";c.beginPath();c.arc(u,v,4,0,Math.PI*2);c.fill();
   c.lineWidth=5;c.strokeStyle="#102323";c.strokeText(label,left,v-10);c.fillText(label,left,v-10);
 }
 return Math.round(max);
}
export default function HeightMesh({lat,lon,zoom,fr,name,places}){
 const canvas=useRef(null);
 const [tilt,setTilt]=useState(.83),[offset,setOffset]=useState(0),[h,setH]=useState(null),[failed,setFailed]=useState(false);
 const z=Math.min(13,Math.max(2,Math.round(zoom-1)+offset));
 useEffect(()=>{
  const ctrl=new AbortController();
  setH(null);setFailed(false);
  sample(lat,lon,z,ctrl.signal).then(data=>{if(!ctrl.signal.aborted)setH(data)}).catch(()=>{if(!ctrl.signal.aborted)setFailed(true)});
  return ()=>ctrl.abort();
 },[lat,lon,z]);
 useEffect(()=>{
  if(!h||!canvas.current)return;
  const [x,y]=mercator(lat,lon,z);
  const labels=places.map(p=>{
    const [a,b]=mercator(p.lat,p.lon,z);
    return [128+Math.round(256*(a-x)),128+Math.round(256*(b-y)),p.label];
  });
  drawTerrain(canvas.current.getContext("2d"),h,tilt,labels);
 },[h,tilt,lat,lon,z,places]);
 return <section className="p-3 bg-[#102323] text-bone">
 <h3 className="font-serif text-xl">{name} · {fr?"Modèle du relief":"Terrain model"}</h3>
 {failed?<p role="status">{fr?"Altitude indisponible. La carte détaillée reste accessible ci-dessous.":"Elevation unavailable. The detailed map remains available below."}</p>:!h?<p role="status">{fr?"Lecture des altitudes…":"Reading elevations…"}</p>:<>
 <canvas width="900" height="520" ref={canvas} className="mx-auto w-full max-w-3xl" role="img" aria-label={name+" · "+lat.toFixed(2)+", "+lon.toFixed(2)}/>
 <div className="flex flex-wrap gap-4"><label>{fr?"Inclinaison":"Tilt"} <input type="range" min="0" max="1.22" step="0.03" value={tilt} onChange={e=>setTilt(Number(e.target.value))}/></label>
 <button disabled={z<=2} onClick={()=>setOffset(v=>v-1)}>− Zoom</button><button disabled={z>=13} onClick={()=>setOffset(v=>v+1)}>+ Zoom</button></div>
 <p className="text-sm">{fr?"Nord en haut · hauteurs amplifiées selon la vue · centre":"North up · heights exaggerated to fit · centre"} {lat.toFixed(2)}°, {lon.toFixed(2)}°</p>
 </>}
 <a className="text-xs underline" href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">Mapzen · Terrain Tiles · AWS Open Data</a>
 </section>
}
