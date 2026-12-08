/* ============ MAIN: roteador, nav, eventos, PWA ============ */
(function(){
'use strict';
const EQ=window.EQ,$=s=>document.querySelector(s);
const view=$('#view');
const GROUPS=[['Visão geral',['home','prod']],['Rotina',['habits','foco','daily']],['Metas e sonhos',['plan','dreams','ikigai']],['Aprendizado',['courses','books']],['Sistema',['settings']]];

/* ---------- nav ---------- */
function buildNav(){
  const link=n=>{const v=EQ.views[n];return v?`<a class="nv" href="#/${n}" data-n="${n}">${EQ.icon(v.icon)}<span>${v.label}</span></a>`:''};
  $('#nav').innerHTML=`<div class="brand"><div class="lg">${EQ.icon('plan')}</div><div><b>Equilíbrio Produtivo</b><small>v${EQ.ver}</small></div></div>`+
    GROUPS.map(([g,items])=>`<div class="ng">${g}</div>`+items.map(link).join('')).join('')+
    `<div class="spacer"></div><div class="foot" id="navfoot"></div>`;
}

/* ---------- roteador ---------- */
let curName=null;
function routeName(){const n=(location.hash.replace(/^#\/?/,'')||'home').split(/[/?]/)[0];return EQ.views[n]?n:'home'}
let mounted=null;
function paint(){
  const v=EQ.cur;
  /* módulo React já montado: só avisa o React (mantém as animações) */
  if(v.react&&mounted===v&&v._el&&view.contains(v._el)){EQ.update();return}
  if(mounted&&mounted.unmount){mounted.unmount()}mounted=null;
  try{view.innerHTML=v.render();if(v.mount)v.mount(view);mounted=v}
  catch(err){console.error(err);view.innerHTML=`<div class="empty"><b>Erro no módulo</b>${EQ.esc(err.message)}</div>`}
}
function go(){
  const n=routeName(),changed=n!==curName;curName=n;EQ.cur=EQ.views[n];
  document.querySelectorAll('.nv').forEach(a=>a.classList.toggle('on',a.dataset.n===n));
  $('#ttl').textContent=EQ.cur.title;
  const s=EQ.cur.sub?EQ.cur.sub():'';
  $('#sub').textContent=s||new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'2-digit',month:'long'});
  EQ.closeModal();paint();
  if(changed){window.scrollTo(0,0);view.style.animation='none';void view.offsetWidth;view.style.animation=''}
  const a=document.querySelector('.nv.on');if(a&&a.scrollIntoView)a.scrollIntoView({block:'nearest',inline:'center'});
}
EQ.rerender=function(){const y=window.scrollY;paint();window.scrollTo(0,y)};
window.addEventListener('hashchange',go);

/* ---------- eventos delegados ---------- */
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-a]');if(!el||!EQ.cur||!EQ.cur.act)return;
  const fn=EQ.cur.act[el.dataset.a];if(!fn)return;
  if(el.tagName==='A'&&el.getAttribute('href')==='#')e.preventDefault();
  fn(el.dataset,el,e);
});
document.addEventListener('change',e=>{
  const el=e.target.closest('[data-c]');if(!el||!EQ.cur||!EQ.cur.chg)return;
  const fn=EQ.cur.chg[el.dataset.c];if(fn)fn(el,e);
});
document.addEventListener('input',e=>{
  const el=e.target.closest('[data-i]');if(!el||!EQ.cur||!EQ.cur.inp)return;
  const fn=EQ.cur.inp[el.dataset.i];if(fn)fn(el,e);
});
document.addEventListener('keydown',e=>{
  if(e.key!=='Enter'||e.isComposing)return;
  const el=e.target.closest('[data-enter]');if(!el||!EQ.cur||!EQ.cur.act)return;
  const fn=EQ.cur.act[el.dataset.enter];if(fn){e.preventDefault();fn(el.dataset,el,e)}
});

/* ---------- relógio ---------- */
function tick(){
  const d=new Date(),h12=d.getHours()%12||12;
  $('#clock b').textContent=EQ.pad(d.getHours())+':'+EQ.pad(d.getMinutes());
  $('#clock span').textContent=d.toLocaleDateString('pt-BR',{weekday:'short',day:'2-digit',month:'short'}).replace(/\./g,'');
  const set=(sel,t)=>{const e=$(sel);if(e&&e.textContent!==t)e.textContent=t};
  set('.flip-h',EQ.pad(h12));set('.flip-m',EQ.pad(d.getMinutes()));set('.flip-ap',d.getHours()<12?'AM':'PM');
  set('.flip-wd',d.toLocaleDateString('pt-BR',{weekday:'long'}));
  const f=$('#navfoot');if(f)f.textContent=(EQ.S.profile.name||'Usuário')+' · dados neste aparelho';
}
EQ.tick=tick;

/* ---------- PWA ---------- */
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();EQ.installEvt=e;if(EQ.cur&&EQ.cur.name==='settings')EQ.rerender()});
window.addEventListener('appinstalled',()=>{EQ.installEvt=null;EQ.toast('App instalado!')});
if('serviceWorker' in navigator&&location.protocol.startsWith('http')){
  window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
}

buildNav();if(EQ.initPalette)EQ.initPalette();var cb=document.getElementById('cmdbtn');if(cb)cb.onclick=()=>window.dispatchEvent(new Event('eq:palette'));tick();setInterval(tick,15000);
if(EQ.focusTick)setInterval(EQ.focusTick,500);
go();
})();
