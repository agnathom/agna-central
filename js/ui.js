/* ============ UI (React): componentes reutilizáveis + paleta de comandos ============
   Sem build: usamos React direto do navegador e "htm", que permite escrever JSX-like
   com template strings:  html`<div class="x">${valor}</div>`   */
(function(){
'use strict';
const EQ=window.EQ,React=window.React,ReactDOM=window.ReactDOM;
const {useState,useEffect,useRef,useMemo,useCallback}=React;
const html=window.htm.bind(React.createElement);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
EQ.html=html;EQ.R={useState,useEffect,useRef,useMemo,useCallback};

/* ---------- "store": avisa o React quando o estado EQ.S muda ---------- */
const subs=new Set();
EQ.update=()=>subs.forEach(f=>f());
function useStore(){
  const [,set]=useState(0);
  useEffect(()=>{const f=()=>set(n=>n+1);subs.add(f);return()=>subs.delete(f)},[]);
}
EQ.useStore=useStore;

/* ---------- montagem ---------- */
EQ.mountReact=function(host,Comp){
  const root=ReactDOM.createRoot(host);root.render(html`<${Comp}/>`);return root;
};

/* ---------- número que "conta" até o valor ---------- */
function CountUp({to,dec=0,dur=900}){
  const [v,setV]=useState(reduce?to:0);
  const from=useRef(reduce?to:0);
  useEffect(()=>{
    if(reduce){setV(to);return}
    const a=from.current,b=+to||0,t0=performance.now();let raf;
    const step=now=>{
      const p=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-p,3);
      const cur=a+(b-a)*e;from.current=cur;setV(cur);
      if(p<1)raf=requestAnimationFrame(step);
    };
    raf=requestAnimationFrame(step);return()=>cancelAnimationFrame(raf);
  },[to]);
  return html`<span>${dec?v.toFixed(dec).replace('.',','):Math.round(v)}</span>`;
}

/* ---------- barra de progresso animada ---------- */
function Bar({p}){
  const [w,setW]=useState(0);
  useEffect(()=>{const id=requestAnimationFrame(()=>setW(Math.max(0,Math.min(100,p||0))));return()=>cancelAnimationFrame(id)},[p]);
  return html`<div class="bar"><i style=${{width:w+'%'}}></i></div>`;
}

/* ---------- anéis de atividade (estilo Apple Watch) ---------- */
function Rings({items,center,sub}){
  const [hi,setHi]=useState(-1);
  const [on,setOn]=useState(false);
  useEffect(()=>{const id=setTimeout(()=>setOn(true),60);return()=>clearTimeout(id)},[]);
  const S=200,c=S/2,sw=13,gap=5;
  return html`<div class="rings">
    <div class="rings-svg">
      <svg viewBox=${`0 0 ${S} ${S}`} role="img" aria-label="Anéis de progresso do dia">
        ${items.map((it,i)=>{
          const r=c-sw/2-4-i*(sw+gap),len=2*Math.PI*r,p=on?Math.max(0,Math.min(1,(it.v||0)/100)):0;
          return html`<g key=${i} class=${'ring '+(hi===i?'hi':hi>=0?'lo':'')}>
            <circle cx=${c} cy=${c} r=${r} class="rt" stroke-width=${sw}/>
            <circle cx=${c} cy=${c} r=${r} class="rp" stroke-width=${sw} stroke=${it.color} stroke-opacity=${p>0?1:0} stroke-dasharray=${len} stroke-dashoffset=${len*(1-p)} transform=${`rotate(-90 ${c} ${c})`} style=${{transitionDelay:(i*120)+'ms'}}/>
          </g>`})}
      </svg>
      <div class="rings-c"><b>${center}</b><small>${sub}</small></div>
    </div>
    <ul class="rings-l">
      ${items.map((it,i)=>html`<li key=${i} onMouseEnter=${()=>setHi(i)} onMouseLeave=${()=>setHi(-1)} onFocus=${()=>setHi(i)} onBlur=${()=>setHi(-1)} tabIndex="0">
        <i style=${{background:it.color}}></i><span>${it.label}</span><b>${it.text}</b></li>`)}
    </ul>
  </div>`;
}

/* ---------- gráfico de linha interativo (desenha o traço + tooltip) ---------- */
function smooth(pts){
  if(pts.length<2)return '';
  let d=`M${pts[0][0]},${pts[0][1]}`;
  for(let i=0;i<pts.length-1;i++){
    const p0=pts[i-1]||pts[i],p1=pts[i],p2=pts[i+1],p3=pts[i+2]||p2,t=.18;
    d+=` C${p1[0]+(p2[0]-p0[0])*t},${p1[1]+(p2[1]-p0[1])*t} ${p2[0]-(p3[0]-p1[0])*t},${p2[1]-(p3[1]-p1[1])*t} ${p2[0]},${p2[1]}`;
  }
  return d;
}
function Line({data,unit='%',max=100}){
  const W=600,H=200,pl=30,pr=14,pt=14,pb=26;
  const [hi,setHi]=useState(null);
  const ref=useRef(null);
  const n=data.length;
  const xs=i=>pl+(n<2?0:i*(W-pl-pr)/(n-1)),ys=v=>pt+(H-pt-pb)*(1-(v||0)/max);
  const pts=data.map((d,i)=>[xs(i),ys(d.v)]);
  const line=smooth(pts),area=line+` L${xs(n-1)},${H-pb} L${xs(0)},${H-pb} Z`;
  const onMove=e=>{
    const r=ref.current.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W;
    let b=0,bd=1e9;pts.forEach((p,i)=>{const d=Math.abs(p[0]-x);if(d<bd){bd=d;b=i}});setHi(b);
  };
  const h=hi!=null?data[hi]:null;
  return html`<div class="lc" onPointerMove=${onMove} onPointerLeave=${()=>setHi(null)}>
    <svg ref=${ref} viewBox=${`0 0 ${W} ${H}`} role="img" aria-label="Score dos últimos dias">
      <defs><linearGradient id="lcg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#35f08c" stop-opacity=".32"/><stop offset="1" stop-color="#35f08c" stop-opacity="0"/></linearGradient></defs>
      ${[0,50,100].map(g=>html`<g key=${g}><line x1=${pl} x2=${W-pr} y1=${ys(g*max/100)} y2=${ys(g*max/100)} class="gl"/><text x=${pl-6} y=${ys(g*max/100)+4} text-anchor="end" class="ax">${g*max/100}</text></g>`)}
      <path d=${area} fill="url(#lcg)" class="la"/>
      <path d=${line} pathLength="1" class="ll"/>
      ${hi!=null&&html`<line x1=${pts[hi][0]} x2=${pts[hi][0]} y1=${pt} y2=${H-pb} class="cur"/>`}
      ${pts.map((p,i)=>html`<g key=${i}><circle cx=${p[0]} cy=${p[1]} r=${hi===i?6:3.5} class=${'dot'+(hi===i?' on':'')}/><text x=${p[0]} y=${H-8} text-anchor="middle" class="ax">${data[i].l}</text></g>`)}
    </svg>
    ${h&&html`<div class="tip" style=${{left:(pts[hi][0]/W*100)+'%',top:(pts[hi][1]/H*100)+'%'}}><b>${h.v!=null?h.v+unit:'--'}</b><span>${h.full||h.l}</span></div>`}
  </div>`;
}

/* ---------- check animado ---------- */
function Check({on,onClick,label}){
  return html`<button class=${'ck '+(on?'on pop':'')} onClick=${onClick} aria-pressed=${!!on} aria-label=${label}>
    <svg viewBox="0 0 24 24" dangerouslySetInnerHTML=${{__html:EQ.IC.check}}></svg></button>`;
}

/* ---------- ícone a partir do EQ.IC ---------- */
function Ico({n}){return html`<svg viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML=${{__html:EQ.IC[n]||''}}></svg>`}

EQ.UI={CountUp,Bar,Rings,Line,Check,Ico};

/* =====================================================================
   PALETA DE COMANDOS  (Ctrl/⌘ + K  ou  "/")
   ===================================================================== */
function norm(s){return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'')}
function Palette(){
  const [open,setOpen]=useState(false);
  const [q,setQ]=useState('');
  const [i,setI]=useState(0);
  const inp=useRef(null);
  useEffect(()=>{
    const key=e=>{
      const tag=(e.target.tagName||'').toLowerCase(),typing=tag==='input'||tag==='textarea'||tag==='select'||e.target.isContentEditable;
      if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();setOpen(o=>!o);return}
      if(e.key==='/'&&!typing&&!e.ctrlKey&&!e.metaKey){e.preventDefault();setOpen(true)}
    };
    const ev=()=>setOpen(true);
    addEventListener('keydown',key);addEventListener('eq:palette',ev);
    return()=>{removeEventListener('keydown',key);removeEventListener('eq:palette',ev)};
  },[]);
  useEffect(()=>{if(open){setQ('');setI(0);setTimeout(()=>inp.current&&inp.current.focus(),20)}},[open]);

  const items=useMemo(()=>{
    if(!open)return [];
    const go=h=>()=>{location.hash='#/'+h};
    const nav=Object.keys(EQ.views).map(n=>({k:'Ir para',t:EQ.views[n].label,ic:EQ.views[n].icon,run:go(n)}));
    const act=[
      {k:'Ação',t:'Iniciar sessão de foco',ic:'foco',run:go('foco')},
      {k:'Ação',t:'Planejar o dia de hoje',ic:'daily',run:go('daily')},
      {k:'Ação',t:'Fazer check-in de produtividade',ic:'prod',run:go('prod')},
      {k:'Ação',t:'Exportar backup (JSON)',ic:'dl',run:()=>EQ.exportData&&EQ.exportData()},
      {k:'Ação',t:'Comemorar 🎉',ic:'smile',run:()=>EQ.confetti&&EQ.confetti()},
    ];
    const all=[...act,...nav];
    const nq=norm(q.trim());
    return nq?all.filter(x=>nq.split(/\s+/).every(w=>norm(x.t+' '+x.k).includes(w))):all;
  },[open,q]);

  useEffect(()=>{if(i>=items.length)setI(0)},[items.length]);
  const run=it=>{setOpen(false);if(it)setTimeout(it.run,10)};
  const onKey=e=>{
    if(e.key==='Escape'){setOpen(false)}
    else if(e.key==='ArrowDown'){e.preventDefault();setI(x=>Math.min(items.length-1,x+1))}
    else if(e.key==='ArrowUp'){e.preventDefault();setI(x=>Math.max(0,x-1))}
    else if(e.key==='Enter'){e.preventDefault();run(items[i])}
  };
  useEffect(()=>{const el=document.querySelector('.cmd li.on');if(el&&el.scrollIntoView)el.scrollIntoView({block:'nearest'})},[i,open]);
  if(!open)return null;
  return html`<div class="cmd-bg" onMouseDown=${e=>{if(e.target===e.currentTarget)setOpen(false)}}>
    <div class="cmd" role="dialog" aria-modal="true" aria-label="Paleta de comandos" onKeyDown=${onKey}>
      <div class="cmd-in"><${Ico} n="next"/><input ref=${inp} value=${q} onChange=${e=>{setQ(e.target.value);setI(0)}} placeholder="Digite um comando ou módulo…" aria-label="Buscar comando"/><kbd>esc</kbd></div>
      <ul role="listbox">
        ${items.length?items.map((it,n)=>html`<li key=${it.k+it.t} role="option" aria-selected=${n===i} class=${n===i?'on':''} onMouseMove=${()=>setI(n)} onClick=${()=>run(it)}>
          <${Ico} n=${it.ic}/><span>${it.t}</span><small>${it.k}</small></li>`)
          :html`<li class="none">Nada encontrado para “${q}”</li>`}
      </ul>
      <div class="cmd-ft"><span><kbd>↑</kbd><kbd>↓</kbd> navegar</span><span><kbd>↵</kbd> abrir</span><span><kbd>ctrl</kbd><kbd>K</kbd> abrir/fechar</span></div>
    </div></div>`;
}
EQ.initPalette=function(){
  const host=document.getElementById('cmdk');if(!host)return;
  ReactDOM.createRoot(host).render(html`<${Palette}/>`);
};
})();
