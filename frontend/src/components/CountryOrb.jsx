import {useEffect,useRef} from "react";
import {geoOrthographic,geoPath,geoGraticule10,geoDistance} from "d3-geo";
import {feature} from "topojson-client";
import atlas from "world-atlas/land-110m.json";

const land=feature(atlas,atlas.objects.land);
const grid=geoGraticule10();
const tau=Math.PI*2;
const wrap=a=>((a+540)%360+360)%360-180;

// Project the geographic sphere at the camera angle. Only the near hemisphere is visible.
export default function Orb({lon,lat,paused,decorative=false,fr,points,choose,cameraScale=1,highlight,style}){
 const ref=useRef(null),view=useRef({lon,lat,paused,cameraScale,revision:0});
 useEffect(()=>{view.current={lon,lat,paused,cameraScale,revision:view.current.revision+1}},[lon,lat,paused,cameraScale]);
 useEffect(()=>{
  const canvas=ref.current,ctx=canvas.getContext("2d");
  if(!ctx)return;
  const projection=geoOrthographic().translate([300,300]).scale(231).precision(.65);
  const path=geoPath(projection,ctx);
  let x=view.current.lon,y=view.current.lat,magnification=view.current.cameraScale,dx=0,dy=0,drag=null,phase=0,frame=0,last=0,revision=-1;
  const circle=(a,b,r)=>{ctx.beginPath();ctx.arc(a,b,r,0,tau)};
  let pins=[],tap=null;
  function draw(){
   ctx.clearRect(0,0,600,600);
   ctx.save();ctx.translate(300,300);ctx.scale(magnification,magnification);ctx.translate(-300,-300);
   projection.rotate([-x,-y]);
   const light=ctx.createRadialGradient(195,138,20,300,300,237);
   light.addColorStop(0,"#496359");light.addColorStop(.58,"#163432");light.addColorStop(1,"#081516");
   ctx.fillStyle=light;circle(300,300,231);ctx.fill();
   const metal=ctx.createLinearGradient(90,110,440,515);
   metal.addColorStop(0,"#715536");metal.addColorStop(.33,"#e0bc79");metal.addColorStop(.66,"#a3733e");metal.addColorStop(1,"#46331e");
   ctx.beginPath();path(land);ctx.fillStyle=metal;ctx.fill();ctx.strokeStyle="#f1ca8180";ctx.lineWidth=.8;ctx.stroke();
   if(highlight){ctx.beginPath();path(highlight);ctx.fillStyle="#eac17488";ctx.fill();ctx.strokeStyle="#fff0c9";ctx.lineWidth=1.2/magnification;ctx.stroke();}
   ctx.beginPath();path(grid);ctx.strokeStyle="#ffe7bd47";ctx.lineWidth=.65;ctx.stroke();
   const shade=ctx.createRadialGradient(232,182,73,284,281,256);
   shade.addColorStop(0,"#ffd99309");shade.addColorStop(.68,"#0c090428");shade.addColorStop(.96,"#090503cc");shade.addColorStop(1,"#bd89424d");
   circle(300,300,231);ctx.fillStyle=shade;ctx.fill();ctx.strokeStyle="#f6cc83";ctx.lineWidth=1.2;ctx.stroke();
   ctx.save();ctx.translate(300,300);ctx.rotate(phase*.08);
   for(let i=0;i<120;i++){
    ctx.rotate(tau/120);ctx.beginPath();ctx.moveTo(0,245);ctx.lineTo(0,i%10?249:258);ctx.strokeStyle=i%10?"#dcb57480":"#ebc889";ctx.stroke();
   }
   circle(0,0,265);ctx.strokeStyle="#e5b16b50";ctx.stroke();ctx.restore();
   // An inclined orbit passes behind the sphere on its far side.
   ctx.save();ctx.translate(300,300);ctx.rotate(-.43);
   ctx.beginPath();ctx.ellipse(0,0,297,82,0,-.7,Math.PI+.7);ctx.lineWidth=1;ctx.strokeStyle="#f2d59499";ctx.stroke();
   const a=phase*.58+.68;
   if(Math.sin(a)>0||Math.abs(Math.cos(a))>.78){
    ctx.shadowColor="#ffd273";ctx.shadowBlur=14;circle(297*Math.cos(a),82*Math.sin(a),4);ctx.fillStyle="#ffedc5";ctx.fill();
   }
   ctx.restore();
   if(points){
    pins=[];
    points.forEach((city,i)=>{
     if(geoDistance([x,y],[city[3],city[2]])>1.5)return;
     const [a,b]=projection([city[3],city[2]]);
     pins.push([a,b,i]);
     circle(a,b,city[4]?3.1:2.1);
     ctx.fillStyle=city[4]?"#fff1c8":"#ffc56a";ctx.fill();
     ctx.strokeStyle="#402708";ctx.lineWidth=1;ctx.stroke();
    });
   }
   const target=[view.current.lon,view.current.lat];
   if(!decorative&&geoDistance([x,y],target)<1.55){
    const [u,v]=projection(target);
    circle(u,v,13+Math.sin(phase*3)*3);ctx.strokeStyle="#fff1d3";ctx.lineWidth=1.5;ctx.stroke();
    circle(u,v,6);ctx.fillStyle="#fff6d8";ctx.fill();ctx.strokeStyle="#382009";ctx.stroke();
   }
   ctx.restore();
  }
  function tick(now){
   frame=0;
   if(document.hidden)return;
   const v=view.current,dt=Math.min(60,now-last);
   if(dt>=40||revision!==v.revision){
    if(revision!==v.revision){dx=dy=phase=0;revision=v.revision}
    last=now;
    if(!v.paused&&!drag&&v.cameraScale===1)phase+=dt/1000;
    magnification+=(v.cameraScale-magnification)*(v.paused?1:.16);
    const k=v.paused||drag?1:.14;
    x=wrap(x+wrap(v.lon+dx+(v.paused?0:Math.sin(phase*.47)*12*(v.cameraScale===1?1:0))-x)*k);
    y+=(Math.max(-80,Math.min(80,v.lat+dy+(v.paused?0:Math.sin(phase*.35)*5*(v.cameraScale===1?1:0))))-y)*k;
    draw();
   }
   if(!v.paused||drag)wake();
  }
  function wake(){if(!frame)frame=requestAnimationFrame(tick)}
  const resize=()=>{canvas.width=canvas.height=Math.max(300,Math.min(1200,Math.round(canvas.clientWidth*window.devicePixelRatio)));ctx.setTransform(canvas.width/600,0,0,canvas.width/600,0,0);draw()};
  const observer=new ResizeObserver(resize);observer.observe(canvas);
  const down=e=>{tap=drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);wake()};
  const move=e=>{if(!drag)return;dx=wrap(dx+(drag[0]-e.clientX)*180/canvas.clientWidth);dy=Math.min(110,Math.max(-110,dy+(e.clientY-drag[1])*150/canvas.clientWidth));drag=[e.clientX,e.clientY]};
  canvas.onpointerup=e=>{if(!tap||!choose||Math.hypot(tap[0]-e.clientX,tap[1]-e.clientY)>6)return;const rect=canvas.getBoundingClientRect();let best=15,hit=-1;for(const [a,b,i] of pins){const d=Math.hypot(e.clientX-rect.left-a*rect.width/600,e.clientY-rect.top-b*rect.height/600);if(d<best){best=d;hit=i}}if(hit>=0)choose(hit)};
  const end=()=>{drag=null;last=-100;wake()};
  const key=e=>{if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home"].includes(e.key))return;e.preventDefault();
   if(e.key==="Home")dx=dy=0;
   else if(e.key==="ArrowLeft"||e.key==="ArrowRight")dx+=e.key==="ArrowLeft"?-12:12;
   else dy+=e.key==="ArrowUp"?10:-10;
   last=-100;wake()};
  const refresh=()=>{last=-100;wake()};
  if(!decorative){canvas.onpointerdown=down;canvas.onpointermove=move;canvas.onlostpointercapture=end;canvas.onkeydown=key}
  canvas.onviewchange=refresh;
  document.addEventListener("visibilitychange",refresh);resize();wake();
  return ()=>{cancelAnimationFrame(frame);observer.disconnect();document.removeEventListener("visibilitychange",refresh);canvas.onpointerup=canvas.onpointerdown=canvas.onpointermove=canvas.onlostpointercapture=canvas.onkeydown=canvas.onviewchange=null};
 },[decorative,points,choose,highlight]);
 useEffect(()=>{ref.current.onviewchange?.()},[lon,lat,paused,cameraScale]);
 return <canvas className="ino-orb" style={style} width="600" height="600" ref={ref} tabIndex={decorative?-1:0} aria-hidden={decorative} role="img"
  aria-label={fr?"Globe terrestre. Glisse ou utilise les flèches. Début pour recentrer.":"Earth. Drag or use arrow keys. Home to recenter."}/>;
}
