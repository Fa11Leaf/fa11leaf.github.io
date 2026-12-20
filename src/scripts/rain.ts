import {circleEntry,type Circle,type Point} from '../lib/rain-geometry';
export type Drop={x:number;y:number;vx:number;vy:number;length:number;alpha:number;near:boolean};
type Splash={x:number;y:number;vx:number;vy:number;life:number};
export type RainOptions={
 mask?:(drop:Drop)=>boolean;
 recycle?:(drop:Drop)=>void;
 update?:(drop:Drop,dt:number,circle:Circle)=>boolean;
 impact?:(drop:Drop,hit:Point,circle:Circle,splash:(hit:Point)=>void)=>void;
};
export function createRain(canvas:HTMLCanvasElement,options:RainOptions={}){
 const ctx=canvas.getContext('2d');if(!ctx)return ()=>{};
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(any-pointer: fine)');
 const circle:Circle={x:0,y:0,r:12,active:false};
 let width=0,height=0,raf=0,last=0,previous=0,disposed=false,dark=false;
 let drops:Drop[]=[],splashes:Splash[]=[];
 function makeDrop(initial=false):Drop {const near=Math.random()<.38;return {x:Math.random()*(width+100)-50,y:initial?Math.random()*height:-30-Math.random()*height*.2,vx:near?35:19,vy:near?410+Math.random()*120:240+Math.random()*90,length:near?14:9,alpha:near?.65:.34,near};}
 function recycle(d:Drop){options.recycle?.(d);Object.assign(d,makeDrop());}
 function splash(hit:Point){for(let i=0;i<4&&splashes.length<96;i++)splashes.push({x:hit.x,y:hit.y,vx:(i-1.5)*45+(Math.random()-.5)*25,vy:-45-Math.random()*45,life:.4});}
 function resize(){const bounds=canvas.getBoundingClientRect();width=bounds.width;height=bounds.height;const dpr=Math.min(devicePixelRatio||1,1.5,Math.sqrt(3000000/(width*height)));canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx!.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);drops=Array.from({length:Math.max(90,Math.min(560,Math.round(width*height/2500)))},()=>makeDrop(true));splashes=[];}
 function color(){dark=document.documentElement.dataset.theme==='dark';}
 function clipCircle(){ctx!.beginPath();ctx!.rect(0,0,width,height);ctx!.moveTo(circle.x+circle.r,circle.y);ctx!.arc(circle.x,circle.y,circle.r,0,Math.PI*2,true);ctx!.clip('evenodd');}
 function line(d:Drop){const speed=Math.hypot(d.vx,d.vy)||1;ctx!.globalAlpha=d.alpha;ctx!.lineWidth=d.near?1.3:.85;ctx!.beginPath();ctx!.moveTo(d.x,d.y);ctx!.lineTo(d.x-d.vx/speed*d.length,d.y-d.vy/speed*d.length);ctx!.stroke();}
 function frame(time:number){
  raf=requestAnimationFrame(frame);if(time-last<1000/30)return;last=time;
  const dt=previous?Math.min((time-previous)/1000,.05):1/30;previous=time;
  ctx!.clearRect(0,0,width,height);ctx!.strokeStyle=dark?'#d9e1e8':'#414e5c';ctx!.lineCap='round';
  for(const d of drops){const old={x:d.x,y:d.y};if(!options.update?.(d,dt,circle)){d.x+=d.vx*dt;d.y+=d.vy*dt;const hit=circleEntry(old,d,circle);if(hit){if(options.impact)options.impact(d,hit,circle,splash);else splash(hit);}}
   if(d.y>height+40||d.x>width+60||d.x< -100)recycle(d);
  }
  // Draw continuous far rain first; masked rain second. The physical rain continues below the circle.
  for(const masked of [false,true]){ctx!.save();if(masked&&circle.active)clipCircle();for(const d of drops)if((options.mask?.(d)??true)===masked)line(d);ctx!.restore();}
  ctx!.save();if(circle.active)clipCircle();for(const s of splashes){s.life-=dt;s.vy+=260*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;ctx!.globalAlpha=Math.max(0,s.life/.4)*.9;ctx!.lineWidth=1.3;ctx!.beginPath();ctx!.moveTo(s.x,s.y);ctx!.lineTo(s.x-s.vx*.014,s.y-s.vy*.014);ctx!.stroke();}splashes=splashes.filter(s=>s.life>0);ctx!.restore();
  if(circle.active){ctx!.globalAlpha=dark?.68:.6;ctx!.lineWidth=1.3;ctx!.beginPath();ctx!.arc(circle.x,circle.y,circle.r,0,Math.PI*2);ctx!.stroke();}ctx!.globalAlpha=1;
 }
 function sync(){cancelAnimationFrame(raf);raf=0;last=previous=0;if(disposed)return;if(document.hidden||reduced.matches){canvas.dataset.rainState='paused';ctx!.clearRect(0,0,width,height);}else{canvas.dataset.rainState='running';raf=requestAnimationFrame(frame);}}
 function move(e:PointerEvent){if(e.pointerType!=='mouse'||!fine.matches||reduced.matches)return;// Pointer coordinates use the arrow tip; offset toward the visible arrow body.
 const bounds=canvas.getBoundingClientRect();circle.x=e.clientX-bounds.left+6;circle.y=e.clientY-bounds.top+9;circle.active=true;}
 function leave(e:PointerEvent){if(!e.relatedTarget)circle.active=false;}
 function blur(){circle.active=false;}
 function pageHide(){cancelAnimationFrame(raf);}
 function pointerMode(){circle.active=false;}
 window.addEventListener('pointermove',move,{passive:true});window.addEventListener('pointerout',leave,{passive:true});window.addEventListener('blur',blur);window.addEventListener('resize',resize,{passive:true});
 window.addEventListener('pagehide',pageHide);window.addEventListener('pageshow',sync);document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);fine.addEventListener('change',pointerMode);
 const observer=new MutationObserver(color);observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});color();resize();sync();
 return ()=>{disposed=true;cancelAnimationFrame(raf);observer.disconnect();window.removeEventListener('pointermove',move);window.removeEventListener('pointerout',leave);window.removeEventListener('blur',blur);window.removeEventListener('resize',resize);window.removeEventListener('pagehide',pageHide);window.removeEventListener('pageshow',sync);document.removeEventListener('visibilitychange',sync);reduced.removeEventListener('change',sync);fine.removeEventListener('change',pointerMode);};
}
const main=document.querySelector<HTMLCanvasElement>('canvas[data-rain="mask"]');if(main)createRain(main);
