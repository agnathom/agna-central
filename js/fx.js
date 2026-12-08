/* ============ FX: efeitos visuais em JavaScript puro (canvas + eventos) ============
   1) rede de partículas no fundo   2) holofote que segue o mouse nos cards
   3) inclinação 3D (tilt)          4) confete
   Tudo respeita "reduzir movimento" do sistema e pausa quando a aba está oculta. */
(function(){
'use strict';
const EQ=window.EQ;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse=matchMedia('(pointer: coarse)').matches;

/* ---------- 1) partículas ---------- */
function particles(){
  const cv=document.createElement('canvas');cv.id='fx';cv.setAttribute('aria-hidden','true');
  document.body.prepend(cv);
  const ctx=cv.getContext('2d');
  let W=0,H=0,dpr=1,pts=[],raf=0;
  const mouse={x:-999,y:-999};
  function size(){
    dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;
    cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    const n=Math.min(coarse?28:55,Math.round(W*H/24000));
    pts=Array.from({length:n},()=>({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.28,vy:(Math.random()-.5)*.28,r:Math.random()*1.3+.5}));
  }
  function frame(){
    ctx.clearRect(0,0,W,H);
    for(const p of pts){
      p.x+=p.vx;p.y+=p.vy;
      if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1;
      /* o mouse atrai de leve */
      const dx=mouse.x-p.x,dy=mouse.y-p.y,d2=dx*dx+dy*dy;
      if(d2<22500){p.x+=dx*.0018;p.y+=dy*.0018}
    }
    const L=130;
    for(let i=0;i<pts.length;i++){
      const a=pts[i];
      ctx.fillStyle='rgba(53,240,140,.55)';ctx.beginPath();ctx.arc(a.x,a.y,a.r,0,6.283);ctx.fill();
      for(let j=i+1;j<pts.length;j++){
        const b=pts[j],dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy);
        if(d<L){ctx.strokeStyle='rgba(53,240,140,'+((1-d/L)*.16).toFixed(3)+')';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}
      }
      const dm=Math.hypot(a.x-mouse.x,a.y-mouse.y);
      if(dm<150){ctx.strokeStyle='rgba(123,247,180,'+((1-dm/150)*.35).toFixed(3)+')';ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(mouse.x,mouse.y);ctx.stroke()}
    }
    raf=requestAnimationFrame(frame);
  }
  function start(){if(!raf&&!document.hidden)raf=requestAnimationFrame(frame)}
  function stop(){cancelAnimationFrame(raf);raf=0}
  size();start();
  addEventListener('resize',()=>{size()});
  addEventListener('pointermove',e=>{mouse.x=e.clientX;mouse.y=e.clientY},{passive:true});
  addEventListener('pointerleave',()=>{mouse.x=mouse.y=-999});
  document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
}

/* ---------- 2) holofote nos cards + 3) tilt ---------- */
function pointerFx(){
  let raf=0,last=null;
  document.addEventListener('pointermove',e=>{
    last=e;if(raf)return;
    raf=requestAnimationFrame(()=>{
      raf=0;const t=last.target;if(!t||!t.closest)return;
      const card=t.closest('.panel,.kcard,.dcard');
      if(card){const r=card.getBoundingClientRect();card.style.setProperty('--mx',(last.clientX-r.left)+'px');card.style.setProperty('--my',(last.clientY-r.top)+'px')}
      const tl=t.closest('.tilt');
      if(tl&&!reduce&&!coarse){const r=tl.getBoundingClientRect(),x=(last.clientX-r.left)/r.width-.5,y=(last.clientY-r.top)/r.height-.5;
        tl.style.transform=`perspective(700px) rotateX(${(-y*7).toFixed(2)}deg) rotateY(${(x*9).toFixed(2)}deg)`}
    });
  },{passive:true});
  document.addEventListener('pointerout',e=>{const tl=e.target.closest&&e.target.closest('.tilt');if(tl&&!tl.contains(e.relatedTarget))tl.style.transform=''},{passive:true});
}

/* ---------- 4) confete ---------- */
EQ.confetti=function(x,y,n=70){
  if(reduce)return;
  const cv=document.createElement('canvas');cv.className='confetti';cv.setAttribute('aria-hidden','true');
  const dpr=Math.min(devicePixelRatio||1,2);cv.width=innerWidth*dpr;cv.height=innerHeight*dpr;
  document.body.appendChild(cv);const ctx=cv.getContext('2d');ctx.scale(dpr,dpr);
  if(x==null){x=innerWidth/2;y=innerHeight/3}
  const cols=['#35f08c','#7bf7b4','#f1f4f1','#5aa9ff','#b08cff','#ffd166'];
  const ps=Array.from({length:n},()=>{const a=Math.random()*6.283,v=Math.random()*9+4;
    return{x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-5,w:Math.random()*7+4,h:Math.random()*4+3,r:Math.random()*6.28,vr:(Math.random()-.5)*.4,c:cols[(Math.random()*cols.length)|0]}});
  let t0=performance.now();
  (function f(now){
    const dt=Math.min(32,now-t0)/16;t0=now;ctx.clearRect(0,0,innerWidth,innerHeight);let alive=0;
    for(const p of ps){
      p.vy+=.28*dt;p.vx*=.992;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;
      if(p.y<innerHeight+20){alive++;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.r);ctx.fillStyle=p.c;ctx.globalAlpha=Math.max(0,Math.min(1,1-(p.y-innerHeight*.6)/(innerHeight*.5)));ctx.fillRect(-p.w/2,-p.h/2,p.w,p.h);ctx.restore()}
    }
    if(alive)requestAnimationFrame(f);else cv.remove();
  })(t0);
};

if(!reduce)particles();
pointerFx();
})();
