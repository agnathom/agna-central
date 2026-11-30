/* ============ GRÁFICO DE PRODUTIVIDADE ============ */
(function(){
'use strict';
const EQ=window.EQ,esc=EQ.esc;
let range=14,sel=null;
const selDate=()=>sel||EQ.today();

function rangeKeys(n,endBack=0){
  const t=EQ.addDays(EQ.today(),-endBack),a=[];for(let i=n-1;i>=0;i--)a.push(EQ.addDays(t,-i));return a;
}
function lbl(k,n){return n<=14?EQ.fmt(k,{day:'2-digit',month:'2-digit'}):EQ.fmt(k,{day:'2-digit',month:'short'})}

function checkin(){
  const k=selDate(),p=EQ.S.prod[k]||{},dh=EQ.dayHabits(k),dt=EQ.dayTasks(k),sc=EQ.dayScore(k);
  const en=[1,2,3,4,5].map(n=>`<button class="chip ${p.energy===n?'on':''}" data-a="energy" data-n="${n}" style="min-width:40px;text-align:center">${n}</button>`).join('');
  return `<div class="grid g2" style="gap:20px">
    <div>
      <label class="fl" style="margin-top:0">Dia do registro</label>
      <div class="row"><button class="ib" data-a="dprev" aria-label="Dia anterior">${EQ.icon('left')}</button>
        <input type="date" data-c="pdate" value="${k}" max="${EQ.today()}" style="flex:1">
        <button class="ib" data-a="dnext" aria-label="Próximo dia">${EQ.icon('right')}</button></div>
      <label class="fl">Horas de foco profundo</label>
      <input type="number" data-c="pf" data-f="focus" min="0" max="24" step="0.5" inputmode="decimal" value="${p.focus??''}" placeholder="0">
      <label class="fl">Tarefas concluídas <span class="mut">(auto: ${dt.done})</span></label>
      <input type="number" data-c="pf" data-f="tasks" min="0" max="999" inputmode="numeric" value="${p.tasks??''}" placeholder="${dt.done}">
    </div>
    <div>
      <label class="fl" style="margin-top:0">Nota do dia · <b data-out="score" style="color:var(--g)">${p.score!=null?p.score:'auto'}</b></label>
      <input type="range" min="0" max="10" step="1" value="${p.score||0}" data-c="pf" data-i="rng" data-f="score">
      <div class="tiny mono mut">0 = usar score automático (hábitos + tarefas)</div>
      <label class="fl">Energia</label><div class="chips">${en}</div>
      <label class="fl">Observação</label>
      <textarea data-c="pf" data-f="note" rows="2" placeholder="O que ajudou ou atrapalhou hoje?">${esc(p.note||'')}</textarea>
    </div>
  </div>
  <div class="row mt" style="padding-top:12px;border-top:1px solid var(--line2)">
    <span class="small"><span class="mut">Score do dia</span> <b style="color:var(--g);font-size:20px" id="pscore">${sc.v!=null?sc.v+'%':'--'}</b> <span class="mut">${sc.manual?'(manual)':'(automático)'}</span></span>
    <span class="sp"></span>
    <span class="mono tiny mut">Hábitos ${dh.pct!=null?dh.pct+'%':'—'} · Tarefas ${dt.pct!=null?dt.pct+'%':'—'}</span></div>`;
}

function charts(){
  const keys=rangeKeys(range),prev=rangeKeys(range,range);
  const sc=keys.map(k=>({l:lbl(k,range),v:EQ.dayScore(k).v}));
  const hp=keys.map(k=>({l:lbl(k,range),v:EQ.dayHabits(k).pct}));
  const fc=keys.map(k=>({l:lbl(k,range),v:(EQ.S.prod[k]&&EQ.S.prod[k].focus)||0}));
  const vals=sc.map(p=>p.v).filter(v=>v!=null),pv=prev.map(k=>EQ.dayScore(k).v).filter(v=>v!=null);
  const mean=vals.length?Math.round(EQ.avg(vals)):null,pm=pv.length?EQ.avg(pv):null;
  const trend=mean!=null&&pm!=null?Math.round(mean-pm):null;
  const hours=fc.reduce((a,p)=>a+p.v,0);
  let bestK=null,bestV=-1;keys.forEach(k=>{const v=EQ.dayScore(k).v;if(v!=null&&v>bestV){bestV=v;bestK=k}});
  const wsum=Array(7).fill(0),wcnt=Array(7).fill(0);
  keys.forEach(k=>{const v=EQ.dayScore(k).v;if(v!=null){const d=EQ.pdate(k).getDay();wsum[d]+=v;wcnt[d]++}});
  const wk=[1,2,3,4,5,6,0].map(d=>({l:EQ.WDS[d],v:wcnt[d]?Math.round(wsum[d]/wcnt[d]):0}));
  const tasks=keys.reduce((a,k)=>{const p=EQ.S.prod[k];return a+((p&&p.tasks!=null)?p.tasks:EQ.dayTasks(k).done)},0);
  const stat=(k,v,d)=>`<div class="panel stat"><div class="k">${k}</div><div class="v">${v}</div>${d?`<div class="d">${d}</div>`:''}</div>`;
  const recent=Object.keys(EQ.S.prod).filter(k=>{const p=EQ.S.prod[k];return p&&(p.focus!=null||p.score!=null||p.note||p.tasks!=null||p.energy)}).sort().reverse().slice(0,6);
  return `
  <div class="grid g4 mb">
    ${stat('Score médio',mean!=null?mean+'<small>%</small>':'--',trend!=null?(trend>=0?'▲ +':'▼ ')+trend+' pts vs período anterior':'sem comparação')}
    ${stat('Horas de foco',(Math.round(hours*10)/10)+'<small> h</small>',range+' dias')}
    ${stat('Tarefas feitas',tasks,range+' dias')}
    ${stat('Melhor dia',bestK?bestV+'<small>%</small>':'--',bestK?EQ.fmt(bestK,{weekday:'short',day:'2-digit',month:'short'}):'')}
  </div>
  <div class="grid g2">
    ${EQ.panel('Score de produtividade',EQ.lineChart(sc,{max:100,unit:'%',label:'Score de produtividade'}),{tag:'0–100'})}
    ${EQ.panel('Horas de foco',EQ.barChart(fc,{unit:'h',label:'Horas de foco por dia'}),{tag:'horas/dia'})}
    ${EQ.panel('Hábitos concluídos',EQ.lineChart(hp,{max:100,unit:'%',label:'Hábitos concluídos por dia'}),{tag:'%'})}
    ${EQ.panel('Média por dia da semana',EQ.barChart(wk,{max:100,unit:'%',label:'Score médio por dia da semana'}),{tag:'melhor dia = seu pico'})}
  </div>
  <div class="grid g2 mt">
    ${EQ.panel('Mapa de calor · 12 semanas',EQ.heat(k=>EQ.dayScore(k).v,12),{tag:'score diário'})}
    ${EQ.panel('Registros recentes',recent.length?recent.map(k=>{const p=EQ.S.prod[k];return `<div class="todo" data-a="pick" data-k="${k}" style="cursor:pointer"><span class="mono" style="color:var(--g);min-width:62px">${EQ.fmt(k,{day:'2-digit',month:'short'})}</span><span class="t small">${p.focus!=null?p.focus+'h foco · ':''}${p.score!=null?'nota '+p.score+' · ':''}${p.energy?'energia '+p.energy+' · ':''}${esc((p.note||'').slice(0,60))}</span>${EQ.icon('edit','')}</div>`}).join(''):EQ.empty('Sem registros','Preencha o check-in de hoje.'))}
  </div>`;
}

function refreshCharts(){
  const c=document.getElementById('prodCharts');if(c)c.innerHTML=charts();
  const s=document.getElementById('pscore');
  if(s){const v=EQ.dayScore(selDate()).v;s.textContent=v!=null?v+'%':'--'}
}

EQ.reg('prod',{
  label:'Produtividade',title:'Gráfico de Produtividade',icon:'prod',
  sub:()=>'Visualize e acompanhe o aumento da sua produtividade',
  render(){
    return `${EQ.panel('Check-in de produtividade',`<div id="pcheck">${checkin()}</div>`,{cls:'mb',tag:EQ.fmt(selDate(),{weekday:'long',day:'2-digit',month:'long'})})}
    <div class="row mb"><span class="small mut">Período</span>
      <div class="seg2">${[7,14,30,90].map(n=>`<button class="${range===n?'on':''}" data-a="range" data-n="${n}">${n}D</button>`).join('')}</div></div>
    <div id="prodCharts">${charts()}</div>`;
  },
  act:{
    range(d){range=+d.n;EQ.rerender()},
    dprev(){sel=EQ.addDays(selDate(),-1);EQ.rerender()},
    dnext(){const n=EQ.addDays(selDate(),1);if(n<=EQ.today()){sel=n;EQ.rerender()}},
    pick(d){sel=d.k;EQ.rerender();window.scrollTo({top:0,behavior:'smooth'})},
    energy(d){const k=selDate(),p=EQ.S.prod[k]=EQ.S.prod[k]||{};p.energy=p.energy===+d.n?null:+d.n;EQ.save();EQ.rerender()}
  },
  chg:{
    pdate(el){if(el.value&&el.value<=EQ.today()){sel=el.value;EQ.rerender()}},
    pf(el){
      const k=selDate(),p=EQ.S.prod[k]=EQ.S.prod[k]||{},f=el.dataset.f;let v=el.value;
      if(f==='note')p.note=v.trim();
      else if(f==='score'){const n=+v;p.score=n>0?n:null}
      else p[f]=v===''?null:+v;
      EQ.save();
      const o=document.querySelector('[data-out="score"]');if(o)o.textContent=p.score!=null?p.score:'auto';
      refreshCharts();
    }
  },
  inp:{rng(el){const o=document.querySelector('[data-out="score"]');if(o)o.textContent=+el.value>0?el.value:'auto'}}
});
})();
