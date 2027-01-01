import HeightMesh from "./HeightMesh";
import {useEffect,useRef,useState} from "react";

// Load WebGL and elevation tiles only at the visitor's request.
export default function TerrainView({center,focus,bounds,fr,name,places,view}){
 const node=useRef(null);
 const [mesh,setMesh]=useState(false);
 const [status,setStatus]=useState("loading");
 const lat=view?view.lat:focus&&!focus.reset?focus.lat:center[0];
 const lon=view?view.lon:focus&&!focus.reset?focus.lon:center[1];
 const zoom=view?Math.max(2,view.zoom-1):focus&&!focus.reset?11:Math.max(4,Math.min(13,Math.log2(220/Math.max(.01,bounds[1][1]-bounds[0][1]))+1.5));
 useEffect(()=>{
   if(mesh)return;
   let active=true,map,observer;
   setStatus("loading");
   const timeout=setTimeout(()=>{if(active)setStatus(s=>s==="loading"?"slow":s)},11000);
   async function mount(){
    if(!document.getElementById("terrain-css")){
      const link=document.createElement("link");
      link.id="terrain-css";link.rel="stylesheet";link.href="https://unpkg.com/maplibre-gl@6.23.1/dist/maplibre-gl.css";
      document.head.appendChild(link);
    }
    const gl=await import(/* webpackIgnore: true */ "https://unpkg.com/maplibre-gl@6.23.1/dist/maplibre-gl.mjs");
    if(!active)return;
    const elevation={type:"raster-dem",url:"https://tiles.mapterhorn.com/tilejson.json"};
    map=new gl.Map({container:node.current,center:[lon,lat],zoom,pitch:48,maxPitch:72,maxZoom:17,
      style:{version:8,sources:{
        base:{type:"raster",tiles:["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],tileSize:256,maxzoom:19,attribution:"© OpenStreetMap contributors"},
        heights:elevation,shade:{...elevation}
      },layers:[
        {id:"base",source:"base",type:"raster",paint:{"raster-saturation":-.13,"raster-contrast":.08}},
        {id:"shade",source:"shade",type:"hillshade",paint:{"hillshade-shadow-color":"#273d33","hillshade-highlight-color":"#ffe2af","hillshade-exaggeration":.52}}
      ],terrain:{source:"heights",exaggeration:1.25},sky:{}}
    });
    map.addControl(new gl.NavigationControl({visualizePitch:true}));
    map.on("load",()=>{if(active)setStatus(s=>s==="error"?s:"ready")});
    map.on("error",()=>{if(active)setStatus("error")});
    if(typeof ResizeObserver!=="undefined"){observer=new ResizeObserver(()=>map.resize());observer.observe(node.current)}
   }
   mount().catch(()=>{if(active)setStatus("error")});
   return ()=>{active=false;clearTimeout(timeout);observer?.disconnect();map?.remove()};
 },[lat,lon,zoom,mesh]);
 useEffect(()=>{if(status==="slow"||status==="error")setMesh(true)},[status]);
 if(mesh)return <HeightMesh places={places} lat={lat} lon={lon} zoom={zoom} fr={fr} name={name}/>;
 return <div>
   <div ref={node} aria-label={name+" · 3D"} className="relative w-full h-[440px] overflow-hidden bg-[#102322]"/>
   {status!=="ready"&&<p role="status" className="p-3 text-bone">{status==="loading"?(fr?"Chargement du relief…":"Loading terrain…"):(fr?"Relief indisponible ou incomplet. Revenez à « Carte et calques ».":"Terrain unavailable or incomplete. Switch to Map and overlays.")}</p>}
   <button className="text-gold underline p-2" onClick={()=>setMesh(true)}>{fr?"Relief sans WebGL":"Terrain without WebGL"}</button>
   <p className="text-xs text-bone/85 mt-2">{fr?"Relief amplifié ×1,25 · zoomer pour explorer":"Terrain scaled ×1.25 · zoom to explore"} · <a className="underline" href="https://mapterhorn.com/attribution/">Mapterhorn</a> · <a className="underline" href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a></p>
 </div>
}
