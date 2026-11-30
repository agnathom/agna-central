/* ============ HÁBITOS ATÔMICOS ============ */
(function(){
'use strict';
const EQ=window.EQ,esc=EQ.esc;
const TIMES={manha:'Manhã',tarde:'Tarde',noite:'Noite',qualquer:'Qualquer hora'};
const TORD={manha:0,tarde:1,noite:2,qualquer:3};
const SONO=['','Ruim','Regular','Bom','Muito bom'];
const HUMOR=['','Péssimo','Ruim','Normal','Bom','Ótimo'];
let tab='dia',sel=null,range=14;
const selK=()=>sel||EQ.today();
const DROP='<svg viewBox="0 0 24 24"><path d="M12 2.5c3.6 4.3 6.5 7.7 6.5 11.3A6.5 6.5 0 0112 20.3a6.5 6.5 0 01-6.5-6.5C5.5 10.2 8.4 6.8 12 2.5z"/></svg>';

EQ.toggleHabit=function(id,k){
  const h=EQ.S.habits.find(x=>x.id===id);if(!h||k>EQ.today())return;
  h.log=h.log||{};if(h.log[k])delete h.log[k];else h.log[k]=1;EQ.save();
};
const hl=k=>EQ.S.hlog[k]||{};
const hlw=k=>EQ.S.hlog[k]=EQ.S.hlog[k]||{};

function edit(id){
  const S=EQ.S,h=id?S.habits.find(x=>x.id===id):null;
  EQ.form({title:h?'Editar hábito':'Novo hábito',wide:true,values:h||{days:[0,1,2,3,4,5,6],time:'qualquer'},
    fields:[
      {k:'name',l:'Hábito',t:'text',req:true,ph:'Ex.: Ler 10 páginas'},
      {k:'identity',l:'Identidade: “Eu sou alguém que…”',t:'text',ph:'Ex.: lê todos os dias'},
      {k:'cue',l:'1ª lei · Torne óbvio (gatilho)',t:'text',ph:'Depois de tomar café, eu…'},
      {k:'craving',l:'2ª lei · Torne atraente',t:'text',ph:'Vou ouvir minha playlist favorita enquanto…'},
      {k:'easy',l:'3ª lei · Torne fácil (versão de 2 minutos)',t:'text',ph:'Ler 1 página'},
      {k:'reward',l:'4ª lei · Torne satisfatório (recompensa)',t:'text',ph:'Marcar no painel e curtir um café'},
      {k:'time',l:'Período',t:'select',o:Object.entries(TIMES)},
      {k:'days',l:'Dias da semana',t:'days'}
    ],
    onSave(v){
      if(!v.days.length){EQ.toast('Escolha pelo menos um dia','err');return false}
      if(h)Object.assign(h,v);else S.habits.push({id:EQ.uid(),created:EQ.today(),log:{},...v});
      EQ.save();EQ.rerender();
    },
    onDelete:h?()=>{S.habits=S.habits.filter(x=>x.id!==id);EQ.save();EQ.rerender()}:null
  });
}

function detail(id){
  const h=EQ.S.habits.find(x=>x.id===id);if(!h)return;
  const total=Object.keys(h.log||{}).length;
  const law=(n,t,v)=>v?`<div class="pill"><span><b style="color:var(--g)">${n}</b> · <span class="mut">${t}:</span> ${esc(v)}</span></div>`:'';
  EQ.openModal(`<h3 class="mtitle">${esc(h.name)}</h3>
    ${h.identity?`<p class="mut" style="margin:2px 0 12px">Eu sou alguém que ${esc(h.identity)}</p>`:''}
    <div class="grid g4" style="margin-bottom:14px">
      <div class="panel stat"><div class="k">Sequência</div><div class="v">${EQ.streak(h)}<small> d</small></div></div>
      <div class="panel stat"><div class="k">Recorde</div><div class="v">${EQ.bestStreak(h)}<small> d</small></div></div>
      <div class="panel stat"><div class="k">Taxa 30d</div><div class="v">${EQ.habitRate(h,30)}<small>%</small></div></div>
      <div class="panel stat"><div class="k">Check-ins</div><div class="v">${total}</div></div>
    </div>
    ${EQ.heat(k=>EQ.habitSched(h,k)?(h.log&&h.log[k]?100:0):null,16)}
    <div style="margin-top:14px">${law('1','Óbvio',h.cue)}${law('2','Atraente',h.craving)}${law('3','Fácil',h.easy)}${law('4','Satisfatório',h.reward)}</div>
    <div class="mactions"><button class="btn danger sm" data-a="arch" data-id="${h.id}">Arquivar</button><span class="sp"></span>
    <button class="btn ghost" data-a="closeM">Fechar</button><button class="btn primary" data-a="edit" data-id="${h.id}">Editar</button></div>`,{wide:true});
}

/* ---------- abas ---------- */
function tabDia(){
  const k=selK(),isT=k===EQ.today(),m=hl(k),dh=EQ.dayHabits(k),dd=EQ.pdate(k);
  const drops=[1,2,3,4].map(n=>`<button class="drop ${n<=(m.water||0)?'on':''}" data-a="water" data-n="${n}" aria-label="${n} L de água">${DROP}</button>`).join('');
  const opt=(arr,v)=>arr.map((l,i)=>`<option value="${i||''}" ${(+v||0)===i?'selected':''}>${l||'—'}</option>`).join('');
  return `<div class="dnav mb"><button class="ib" data-a="dprev" aria-label="Dia anterior">${EQ.icon('left')}</button>
      <div class="dt">${EQ.WDN[dd.getDay()]}<small>${EQ.fmt(k,{day:'2-digit',month:'long',year:'numeric'})}${isT?' · hoje':''}</small></div>
      <button class="ib" data-a="dnext" aria-label="Próximo dia">${EQ.icon('right')}</button>
      ${isT?'':'<button class="btn sm ghost" data-a="hoje">Hoje</button>'}<span class="sp"></span>
      <button class="btn primary sm" data-a="hoje">+ Novo dia</button></div>
    <div class="grid g2" style="align-items:start">
      ${EQ.panel('Como foi o dia',`<div class="props">
        <label>${EQ.icon('daily')}Data</label><div><input type="date" data-c="hdate" value="${k}" max="${EQ.today()}"></div>
        <label>${EQ.icon('sun')}Acordei às</label><div><input type="time" data-c="hf" data-f="wake" value="${esc(m.wake||'')}"></div>
        <label>${EQ.icon('moon')}Sono</label><div><select data-c="hf" data-f="sleep">${opt(SONO,m.sleep)}</select></div>
        <label>${EQ.icon('smile')}Humor</label><div><select data-c="hf" data-f="mood">${opt(HUMOR,m.mood)}</select></div>
        <label>${EQ.icon('dreams')}Água (💧 = 1 L)</label><div class="drops">${drops}</div>
        <label>${EQ.icon('phone')}Horas de celular</label><div><input type="number" data-c="hf" data-f="phone" min="0" max="24" step="0.5" inputmode="decimal" value="${m.phone??''}" placeholder="0"></div>
        <label>${EQ.icon('check')}Progresso</label><div><div class="row"><div style="flex:1">${EQ.bar(dh.pct||0)}</div><b>${dh.pct!=null?dh.pct:0}</b></div></div>
      </div>`)}
      ${EQ.panel('Checklist de hábitos',dh.list.length?[...dh.list].sort((a,b)=>(TORD[a.time]??3)-(TORD[b.time]??3)).map(h=>`<div class="todo ${h.log&&h.log[k]?'done':''}">${EQ.ckBtn(h.log&&h.log[k],'tog',`data-id="${h.id}" data-k="${k}"`)}<span class="t" data-a="detail" data-id="${h.id}" style="cursor:pointer">${esc(h.name)}</span><span class="badge dim">${EQ.streak(h)} d</span></div>`).join(''):EQ.empty('Nenhum hábito neste dia','Crie ou ajuste hábitos na aba Hábitos.'),{tag:`${dh.done}/${dh.total}`})}
    </div>`;
}

function tabTabela(){
  const S=EQ.S,t=EQ.today(),hs=S.habits.filter(h=>!h.archived);
  const keys=[];for(let i=0;i<range;i++)keys.push(EQ.addDays(t,-i));
  const head=hs.map(h=>`<th class="c" title="${esc(h.name)}"><span class="hn">${esc(h.name)}</span></th>`).join('');
  const rows=keys.map(k=>{const m=hl(k),dh=EQ.dayHabits(k);
    return `<tr><td class="rw" data-a="open" data-k="${k}" style="cursor:pointer;white-space:nowrap"><span class="nm">${EQ.fmt(k,{day:'2-digit',month:'short'})}</span> <span class="sb">${EQ.WDS[EQ.pdate(k).getDay()]}</span></td>
      <td class="hm">${esc(m.wake||'—')}</td><td class="hm">${m.sleep?SONO[m.sleep]:'—'}</td><td class="hm">${m.mood?HUMOR[m.mood]:'—'}</td><td class="hm c">${m.water?m.water+' L':'—'}</td><td class="hm c">${m.phone!=null?m.phone+' h':'—'}</td>
      ${hs.map(h=>EQ.habitSched(h,k)?`<td class="c">${EQ.ckBtn(h.log&&h.log[k],'tog',`data-id="${h.id}" data-k="${k}"`,'sm')}</td>`:'<td class="c mut">–</td>').join('')}
      <td class="c"><b>${dh.pct!=null?dh.pct+'%':'—'}</b></td></tr>`}).join('');
  return `<div class="row mb"><span class="small mut">Período</span><div class="seg2">${[7,14,30].map(n=>`<button class="${range===n?'on':''}" data-a="range" data-n="${n}">${n} dias</button>`).join('')}</div></div>
    ${hs.length?`<div class="tblwrap"><table class="tbl"><thead><tr><th>Data</th><th class="hm">Acordei</th><th class="hm">Sono</th><th class="hm">Humor</th><th class="hm c">Água</th><th class="hm c">Celular</th>${head}<th class="c">Progresso</th></tr></thead><tbody>${rows}</tbody></table></div>`:EQ.empty('Nenhum hábito','Crie hábitos na aba Hábitos.')}`;
}

function tabGraficos(){
  const t=EQ.today(),keys=[];for(let i=range-1;i>=0;i--)keys.push(EQ.addDays(t,-i));
  const L=k=>EQ.fmt(k,{day:'2-digit',month:'2-digit'});
  const blue=h=>h.replace('class="chart"','class="chart blue"');
  const prog=keys.map(k=>({l:L(k),v:EQ.dayHabits(k).pct}));
  const water=keys.map(k=>({l:L(k),v:hl(k).water||0}));
  const phone=keys.map(k=>({l:L(k),v:hl(k).phone||0}));
  const mood=keys.map(k=>({l:L(k),v:hl(k).mood||null}));
  const sleep=keys.map(k=>({l:L(k),v:hl(k).sleep||null}));
  return `<div class="row mb"><span class="small mut">Período</span><div class="seg2">${[7,14,30,90].map(n=>`<button class="${range===n?'on':''}" data-a="range" data-n="${n}">${n} dias</button>`).join('')}</div></div>
    <div class="grid g2">
      ${EQ.panel('Progresso dos hábitos',EQ.lineChart(prog,{max:100,unit:'%',label:'Progresso dos hábitos'}),{tag:'%'})}
      ${EQ.panel('Água',blue(EQ.barChart(water,{max:4,unit:' L',ticks:4,label:'Água por dia'})),{tag:'litros'})}
      ${EQ.panel('Horas de celular',EQ.barChart(phone,{unit:' h',label:'Horas de celular'}),{tag:'horas'})}
      ${EQ.panel('Humor',EQ.lineChart(mood,{min:0,max:5,ticks:5,label:'Humor'}),{tag:'1 péssimo · 5 ótimo'})}
      ${EQ.panel('Sono',EQ.lineChart(sleep,{min:0,max:4,ticks:4,label:'Sono'}),{tag:'1 ruim · 4 muito bom'})}
      ${EQ.panel('Consistência · 12 semanas',EQ.heat(k=>EQ.dayHabits(k).pct,12),{tag:'% de hábitos por dia'})}
    </div>`;
}

function tabGerenciar(){
  const S=EQ.S,t=EQ.today(),all=S.habits.filter(h=>!h.archived);
  const sorted=[...all].sort((a,b)=>(TORD[a.time]??3)-(TORD[b.time]??3)||a.name.localeCompare(b.name));
  const week=[];for(let i=6;i>=0;i--)week.push(EQ.addDays(t,-i));
  const items=sorted.map(h=>{
    const sched=EQ.habitSched(h,t),on=h.log&&h.log[t];
    return `<article class="panel habit ${sched?'':'off'}">
      <div class="ckwrap">${EQ.ckBtn(on,'tog',`data-id="${h.id}" data-k="${t}"`)}</div>
      <div style="min-width:0">
        <div class="nm" data-a="detail" data-id="${h.id}" style="cursor:pointer">${esc(h.name)} <span class="badge dim">${TIMES[h.time]||''}</span></div>
        ${h.identity?`<div class="id">Eu sou alguém que ${esc(h.identity)}</div>`:''}
        <div class="weekstrip">${week.map(k=>{const s=EQ.habitSched(h,k),d=h.log&&h.log[k];
          return `<button class="wd ${d?'on':''} ${k===t?'today':''} ${!s&&!d?'skip':''}" data-a="tog" data-id="${h.id}" data-k="${k}" title="${EQ.fmt(k,{weekday:'long',day:'2-digit',month:'short'})}"><small>${EQ.WD[EQ.pdate(k).getDay()]}</small><i></i></button>`}).join('')}</div>
      </div>
      <div class="flame" data-a="detail" data-id="${h.id}" style="cursor:pointer">${EQ.streak(h)}<small>seq.</small></div>
      <button class="ib" data-a="edit" data-id="${h.id}" aria-label="Editar" style="grid-column:auto">${EQ.icon('edit')}</button>
    </article>`}).join('');
  return `<div class="tools"><span class="small mut">Toque nos quadrados para marcar dias anteriores</span><span class="sp"></span><button class="btn primary" data-a="new">+ Novo hábito</button></div>
    <div class="grid" style="gap:12px">${items||EQ.empty('Nenhum hábito','Comece com 1 ou 2 hábitos pequenos. A versão de 2 minutos vale.')}</div>
    <div class="mt">${EQ.panel('As 4 leis dos hábitos',`<div class="grid g2" style="gap:8px"><div class="pill"><span><b style="color:var(--g)">1</b> Torne <b>óbvio</b>: defina o gatilho.</span></div><div class="pill"><span><b style="color:var(--g)">2</b> Torne <b>atraente</b>: associe a algo bom.</span></div><div class="pill"><span><b style="color:var(--g)">3</b> Torne <b>fácil</b>: comece com 2 minutos.</span></div><div class="pill"><span><b style="color:var(--g)">4</b> Torne <b>satisfatório</b>: celebre e registre.</span></div></div>`)}</div>
    ${S.habits.some(h=>h.archived)?`<div class="mt tiny mut">${S.habits.filter(h=>h.archived).length} hábito(s) arquivado(s) · <a href="#" data-a="unarch">restaurar todos</a></div>`:''}`;
}

EQ.reg('habits',{
  label:'Hábitos',title:'Hábitos atômicos',icon:'habits',
  sub:()=>'Pequenos hábitos que geram grandes resultados',
  render(){
    const S=EQ.S,t=EQ.today(),all=S.habits.filter(h=>!h.archived),dh=EQ.dayHabits(t);
    const best=Math.max(0,...all.map(EQ.streak));
    const rate=all.length?Math.round(EQ.avg(all.map(h=>EQ.habitRate(h,30)))):0;
    const body=tab==='dia'?tabDia():tab==='tabela'?tabTabela():tab==='graficos'?tabGraficos():tabGerenciar();
    return `<div class="grid g4 mb">
      <div class="panel stat"><div class="k">Hoje</div><div class="v">${dh.done}<small>/${dh.total}</small></div><div class="d">${dh.pct!=null?dh.pct+'% concluído':'nenhum agendado'}</div></div>
      <div class="panel stat"><div class="k">Maior sequência</div><div class="v">${best}<small> dias</small></div></div>
      <div class="panel stat"><div class="k">Taxa 30 dias</div><div class="v">${rate}<small>%</small></div></div>
      <div class="panel stat"><div class="k">Hábitos ativos</div><div class="v">${all.length}</div></div>
    </div>
    <div class="tabs">${[['dia','Dia'],['tabela','Tabela'],['graficos','Gráficos'],['gerenciar','Hábitos']].map(([k,l])=>`<button class="${tab===k?'on':''}" data-a="tab" data-t="${k}">${l}</button>`).join('')}</div>
    ${body}`;
  },
  act:{
    tab(d){tab=d.t;EQ.rerender()},range(d){range=+d.n;EQ.rerender()},
    new(){edit()},edit(d){EQ.closeModal();edit(d.id)},detail(d){detail(d.id)},closeM(){EQ.closeModal()},
    open(d){sel=d.k;tab='dia';EQ.rerender();window.scrollTo(0,0)},
    dprev(){sel=EQ.addDays(selK(),-1);EQ.rerender()},
    dnext(){const n=EQ.addDays(selK(),1);if(n<=EQ.today()){sel=n;EQ.rerender()}},
    hoje(){sel=null;EQ.rerender()},
    tog(d){EQ.toggleHabit(d.id,d.k);EQ.rerender()},
    water(d){const m=hlw(selK()),n=+d.n;m.water=m.water===n?n-1:n;EQ.save();EQ.rerender()},
    arch(d){const h=EQ.S.habits.find(x=>x.id===d.id);if(h){h.archived=true;EQ.save();EQ.closeModal();EQ.rerender()}},
    unarch(d,el,e){e.preventDefault();EQ.S.habits.forEach(h=>delete h.archived);EQ.save();EQ.rerender()}
  },
  chg:{
    hdate(el){if(el.value&&el.value<=EQ.today()){sel=el.value;EQ.rerender()}},
    hf(el){const m=hlw(selK()),f=el.dataset.f;
      if(f==='wake')m.wake=el.value;else if(f==='phone')m.phone=el.value===''?null:+el.value;else m[f]=+el.value||0;
      EQ.save()}
  }
});
})();
