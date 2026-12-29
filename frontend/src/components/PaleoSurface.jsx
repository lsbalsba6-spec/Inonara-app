import { useEffect, useRef } from "react";
import { geoEqualEarth, geoPath } from "d3-geo";
import DATA from "../data/paleoDem300.json";

// Source: Scotese & Wright (2018), PALEOMAP PaleoDEMs, CC BY 4.0.
// Six elevation bands encoded by tobiowo/wandering-earth (data/paleo.js);
// selected 0–300 Ma frames, reprojected and recolored for Inonara.
// These are model estimates on a 1-degree grid, sampled every 5 Ma.
export const PALEO_COLORS = ["#173d57","#3d8b99","#9caf85","#c0b078","#b87950","#f0dfb8"];
const RGB=PALEO_COLORS.map(hex=>[parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16)]);
const W=900,H=464;
let lookup;
const cache=new Map();
function pixelLookup(){
  if(lookup)return lookup;
  const projection=geoEqualEarth().fitSize([W,H],{type:"Sphere"});
  const [a,b]=geoPath(projection).bounds({type:"Sphere"});
  const result=new Int32Array(W*H).fill(-1);
  for(let y=Math.max(0,Math.floor(a[1]));y<Math.min(H,Math.ceil(b[1]));y++)for(let x=0;x<W;x++){
    const q=projection.invert([x+.5,y+.5]);
    if(!q||!Number.isFinite(q[0])||Math.abs(q[0])>180||Math.abs(q[1])>90)continue;
    const projected=projection(q);
    if(Math.abs(projected[0]-x-.5)>1||Math.abs(projected[1]-y-.5)>1)continue;
    const col=((Math.round(q[0]+180)%DATA.w)+DATA.w)%DATA.w;
    const row=Math.min(DATA.h-1,Math.max(0,Math.round(90-q[1])));
    result[y*W+x]=row*DATA.w+col;
  }
  lookup=result;return lookup;
}
function renderFrame(age){
  if(cache.has(age)){const c=cache.get(age);cache.delete(age);cache.set(age,c);return c;}
  const rec=DATA.frames.find(f=>f[0]===age);
  if(!rec)return null;
  const rle=atob(rec[1]),grid=new Uint8Array(DATA.w*DATA.h);
  let position=0;
  for(let j=0;j<rle.length;j+=2){
    const count=rle.charCodeAt(j);grid.fill(rle.charCodeAt(j+1),position,position+count);position+=count;
  }
  const canvas=document.createElement("canvas");canvas.width=W;canvas.height=H;
  const ctx=canvas.getContext("2d");const raster=ctx.createImageData(W,H);const lut=pixelLookup();
  for(let i=0;i<lut.length;i++){
    if(lut[i]<0)continue;
    const [r,g,b]=RGB[grid[lut[i]]]; const o=i*4;
    raster.data[o]=r;raster.data[o+1]=g;raster.data[o+2]=b;raster.data[o+3]=255;
  }
  ctx.putImageData(raster,0,0);cache.set(age,canvas);
  if(cache.size>7)cache.delete(cache.keys().next().value);
  return canvas;
}
export function paleoBracket(age){
  const n=Math.max(0,Math.min(300,Number(age)||0));const younger=Math.floor(n/5)*5,older=Math.min(300,younger+5);
  return {younger,older,t:older===younger?0:(n-younger)/(older-younger)};
}
export default function PaleoSurface({age,width,height}){
  const canvasRef=useRef(null);
  const ratio=Math.min(width/W,height/H);
  const rw=W*ratio,rh=H*ratio;
  const {younger,older,t}=paleoBracket(age);
  useEffect(()=>{
    const canvas=canvasRef.current;if(!canvas)return;
    const ctx=canvas.getContext("2d");if(!ctx)return;
    const a=renderFrame(younger);if(!a)return;
    ctx.clearRect(0,0,W,H);ctx.globalAlpha=1;ctx.drawImage(a,0,0);
    if(t>0&&older!==younger){const b=renderFrame(older);if(b){ctx.globalAlpha=t;ctx.drawImage(b,0,0);ctx.globalAlpha=1;}}
  },[younger,older,t]);
  return <foreignObject x={(width-rw)/2} y={(height-rh)/2} width={rw} height={rh} pointerEvents="none">
    <canvas ref={canvasRef} width={W} height={H} style={{width:"100%",height:"100%",display:"block"}} data-testid="paleo-dem-surface" aria-label="PALEOMAP paleo-elevation model"/>
  </foreignObject>;
}
