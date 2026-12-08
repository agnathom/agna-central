/* ============ CENTRAL (home) — feita em React ============
   Os outros módulos ainda usam template strings + innerHTML. A Central é o primeiro
   módulo em React: ela lê o mesmo estado (EQ.S) e se redesenha quando EQ.update() é chamado. */
(function(){
'use strict';
const EQ=window.EQ;
EQ.reg=function(name,v){v.name=name;EQ.views[name]=v;EQ.order.push(name)};

const html=EQ.html,{useState,useEffect,useRef,useMemo}=EQ.R,UI=EQ.UI;
const DIAS=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
const FOCUS_GOAL=4; /* meta diária de foco, em horas (usada no anel roxo) */

/* ---------- dados derivados do estado ---------- */
function compute(){
  const S=EQ.S,t=EQ.today(),dh=EQ.dayHabits(t),dt=EQ.dayTasks(t),sc=EQ.dayScore(t);
  const goalsActive=S.goals.filter(g=>g.status!=='feito').length;
  const dreamsDone=S.dreams.filter(d=>d.status==='realizado').length;
  const reading=S.books.filter(b=>b.status==='lendo').length;
  const yr=new Date().getFullYear(),readYr=S.books.filter(b=>b.status==='lido'&&(b.end||'').startsWith(yr)).length;
  const cIn=S.courses.filter(c=>c.status==='fazendo').length;
  const ik=S.ikigai,ikItems=ik.love.length+ik.good.length+ik.need.length+ik.paid.length;
  const ikFill=['passion','mission','vocation','profession','statement'].filter(k=>ik[k]).length;
  const ikPct=Math.round((Math.min(ikItems,16)/16*60)+(ikFill/5*40));
  const d=S.days[t];
  const prios=d?(d.priorities||[]).map((p,i)=>({...p,i})).filter(p=>p.t):[];
  const fToday=(S.focus.sessions||{})[t]||0;
  const fHours=Math.round(((S.prod[t]&&S.prod[t].focus)||0)*10)/10;
  const bestActive=Math.max(0,...S.habits.filter(h=>!h.archived).map(EQ.streak));
  const last7=[];for(let i=6;i>=0;i--){const k=EQ.addDays(t,-i);last7.push({l:EQ.WDS[EQ.pdate(k).getDay()],v:EQ.dayScore(k).v,full:EQ.fmt(k,{weekday:'long',day:'2-digit',month:'short'})})}
  return {S,t,dh,dt,sc,goalsActive,dreamsDone,reading,yr,readYr,cIn,ikPct,prios,fToday,fHours,bestActive,last7};
}

/* ---------- insights calculados a partir do histórico ---------- */
function insights(c){
  const out=[],t=c.t;
  const sc=[];for(let i=0;i<28;i++){const k=EQ.addDays(t,-i);sc.push({k,wd:EQ.pdate(k).getDay(),v:EQ.dayScore(k).v})}
  /* 1) melhor dia da semana */
  const by={};sc.forEach(x=>{if(x.v!=null){(by[x.wd]=by[x.wd]||[]).push(x.v)}});
  const rows=Object.entries(by).filter(([,a])=>a.length>=2).map(([wd,a])=>[+wd,a.reduce((s,v)=>s+v,0)/a.length]).sort((a,b)=>b[1]-a[1]);
  if(rows.length>=2)out.push({ic:'sun',tone:'g',txt:`Seu melhor dia é <b>${DIAS[rows[0][0]]}</b> (média ${Math.round(rows[0][1])}%).`});
  /* 2) tendência: últimos 7 dias x 7 anteriores */
  const avg=a=>{const v=a.filter(x=>x.v!=null).map(x=>x.v);return v.length>=2?v.reduce((s,n)=>s+n,0)/v.length:null};
  const a1=avg(sc.slice(0,7)),a0=avg(sc.slice(7,14));
  if(a1!=null&&a0!=null){const df=Math.round(a1-a0);out.push({ic:'prod',tone:df>=0?'g':'r',txt:df>=0?`Você está <b>+${df} pts</b> acima da semana passada.`:`Você está <b>${df} pts</b> abaixo da semana passada.`})}
  /* 3) sequência em risco */
  const risk=c.dh.list.filter(h=>!(h.log&&h.log[t])&&EQ.streak(h)>=3).sort((a,b)=>EQ.streak(b)-EQ.streak(a))[0];
  if(risk)out.push({ic:'habits',tone:'r',txt:`Não perca a sequência de <b>${EQ.esc(risk.name)}</b>: ${EQ.streak(risk)} dias seguidos.`});
  /* 4) recorde */
  const best=c.S.habits.filter(h=>!h.archived).map(h=>({h,b:EQ.bestStreak(h)})).sort((a,b)=>b.b-a.b)[0];
  if(best&&best.b>=3)out.push({ic:'dreams',tone:'g',txt:`Recorde: <b>${best.b} dias</b> em ${EQ.esc(best.h.name)}.`});
  if(!out.length)out.push({ic:'smile',tone:'g',txt:'Faça o check-in e marque hábitos por alguns dias: os insights aparecem aqui.'});
  return out.slice(0,4);
}

/* ---------- relógio com animação de virada ---------- */
function Clock(){
  const [now,setNow]=useState(new Date());
  useEffect(()=>{const id=setInterval(()=>setNow(new Date()),1000);return()=>clearInterval(id)},[]);
  const h=now.getHours(),h12=h%12||12,m=now.getMinutes();
  return html`<div class="flipwrap tilt" aria-label="Relógio">
    <div class="flipc"><span class="n rf" key=${'h'+h12}>${EQ.pad(h12)}</span><span class="s">${h<12?'AM':'PM'}</span><i class=${'colon'+(now.getSeconds()%2?' off':'')}></i></div>
    <div class="flipc"><span class="n rf" key=${'m'+m}>${EQ.pad(m)}</span><span class="s r">${now.toLocaleDateString('pt-BR',{weekday:'long'})}</span></div>
  </div>`;
}

function Stat({k,v,dec,small,d,i}){
  return html`<div class="panel stat rise" style=${{'--i':i}}><div class="k">${k}</div>
    <div class="v"><${UI.CountUp} to=${v} dec=${dec||0}/>${small?html` <small>${small}</small>`:null}</div>${d?html`<div class="d">${d}</div>`:null}</div>`;
}

/* ---------- componente principal ---------- */
function Home(){
  EQ.useStore();
  const [qShift,setQ]=useState(0);
  const c=compute(),{S,t,dh,dt,sc}=c;
  const hr=new Date().getHours(),gr=hr<5?'Boa madrugada':hr<12?'Bom dia':hr<18?'Boa tarde':'Boa noite';
  const doy=Math.floor((EQ.pdate(t)-new Date(EQ.pdate(t).getFullYear(),0,0))/864e5);
  const quote=EQ.QUOTES[(doy+qShift)%EQ.QUOTES.length];
  const ins=insights(c);

  const toggleHabit=(h,ev)=>{
    const before=EQ.dayHabits(t);
    EQ.toggleHabit(h.id,t);
    const after=EQ.dayHabits(t);
    if(after.total>0&&after.done===after.total&&before.done<after.total){
      const r=ev.currentTarget.getBoundingClientRect();EQ.confetti(r.left+r.width/2,r.top+r.height/2,90);EQ.toast('Todos os hábitos de hoje! 🔥');
    }
    EQ.update();
  };
  const togglePrio=p=>{const day=EQ.day(t);day.priorities[p.i].d=!day.priorities[p.i].d;EQ.save();EQ.update()};

  const link=(n,ttl,st)=>html`<a key=${n} href=${'#/'+n}><${UI.Ico} n=${n}/><span>${ttl}</span><small>${st}</small><em aria-hidden="true">→</em></a>`;
  const rings=[
    {label:'Hábitos',v:dh.pct||0,color:'#35f08c',text:`${dh.done}/${dh.total}`},
    {label:'Tarefas',v:dt.pct||0,color:'#5aa9ff',text:`${dt.done}/${dt.total}`},
    {label:`Foco · meta ${FOCUS_GOAL}h`,v:Math.min(100,c.fHours/FOCUS_GOAL*100),color:'#b08cff',text:c.fHours+'h'}
  ];

  return html`<div class="home">
    <p class="hello rise" style=${{'--i':0}}>${gr}, ${S.profile.name||''}</p>
    <p class="tagline rise" style=${{'--i':1}}>onde o <b>foco</b> vai, a energia <b>flui</b>;<br/>para cada minuto gasto <b>organizando</b>, uma hora é <b>ganha</b>.</p>

    <div class="grid g3 mt" style=${{alignItems:'stretch'}}>
      <section class="panel rise" style=${{'--i':2}}><div class="ph"><h3>Agora</h3><span class="sp"></span><span class="tag">${EQ.fmt(t,{day:'2-digit',month:'long'})}</span></div><${Clock}/></section>
      <section class="panel rise" style=${{'--i':3}}><div class="ph"><h3>Anéis do dia</h3><span class="sp"></span><span class="tag">toque na legenda</span></div>
        <${UI.Rings} items=${rings} center=${sc.v!=null?html`<${UI.CountUp} to=${sc.v}/>%`:'--'} sub="score de hoje"/></section>
      <section class="panel rise" style=${{'--i':4}}><div class="ph"><h3>Meu progresso</h3></div><div class="plist">
        ${link('habits','Hábitos atômicos',`${dh.done}/${dh.total} hoje`)}
        ${link('plan','Plano de ação',`${c.goalsActive} ativas`)}
        ${link('books','Lista de leitura',`${c.reading} lendo · ${c.readYr} em ${c.yr}`)}
        ${link('foco','Foco',`${c.fToday} sessões hoje`)}
        ${link('courses','Lista de cursos',`${c.cIn} em andamento`)}
        ${link('daily','Planejamento diário',`${dt.done}/${dt.total} tarefas`)}
        ${link('dreams','Quadro dos sonhos',`${c.dreamsDone}/${S.dreams.length}`)}
        ${link('ikigai','Ikigai',`${c.ikPct}%`)}
      </div></section>
    </div>

    <div class="grid g4 mt">
      <${Stat} i=${5} k="Hábitos hoje" v=${dh.done} small=${'/ '+dh.total} d=${dh.pct!=null?dh.pct+'% concluído':'nenhum agendado'}/>
      <${Stat} i=${6} k="Tarefas hoje" v=${dt.done} small=${'/ '+dt.total} d=${dt.pct!=null?dt.pct+'% concluído':'sem plano'}/>
      <${Stat} i=${7} k="Maior sequência" v=${c.bestActive} small="dias" d="hábito ativo"/>
      <${Stat} i=${8} k="Foco hoje" v=${c.fHours} dec=${1} small="h" d=${c.fToday+' sessões'}/>
    </div>

    <div class="grid g2 mt">
      <section class="panel rise" style=${{'--i':9}}><div class="ph"><h3>Hábitos de hoje</h3><span class="sp"></span><span class="tag">${dh.done}/${dh.total}</span></div>
        ${dh.list.length?dh.list.map(h=>{const on=!!(h.log&&h.log[t]);
          return html`<div key=${h.id} class=${'todo'+(on?' done':'')}><${UI.Check} on=${on} label=${'Marcar '+h.name} onClick=${e=>toggleHabit(h,e)}/><span class="t">${h.name}</span><span class="badge dim">${EQ.streak(h)} d</span></div>`})
          :html`<div class="empty"><b>Sem hábitos hoje</b>Crie hábitos na aba Hábitos.</div>`}</section>
      <section class="panel rise" style=${{'--i':10}}><div class="ph"><h3>Prioridades de hoje</h3><span class="sp"></span><a href="#/daily" class="tag">Abrir dia →</a></div>
        ${c.prios.length?c.prios.map(p=>html`<div key=${p.i} class=${'todo'+(p.d?' done':'')}><${UI.Check} on=${p.d} label=${'Concluir '+p.t} onClick=${()=>togglePrio(p)}/><span class="t">${p.t}</span></div>`)
          :html`<div class="empty"><b>Sem prioridades</b>Defina as 3 prioridades em Planejamento diário.</div>`}</section>
    </div>

    <div class="grid g21 mt">
      <section class="panel rise" style=${{'--i':11}}><div class="ph"><h3>Score · últimos 7 dias</h3><span class="sp"></span><span class="tag">passe o mouse</span></div><${UI.Line} data=${c.last7}/></section>
      <div class="col">
        <section class="panel rise" style=${{'--i':12}}><div class="ph"><h3>Insights</h3><span class="sp"></span><span class="badge">auto</span></div>
          <ul class="ins">${ins.map((x,n)=>html`<li key=${n} class=${x.tone}><${UI.Ico} n=${x.ic}/><span dangerouslySetInnerHTML=${{__html:x.txt}}></span></li>`)}</ul></section>
        <section class="panel rise" style=${{'--i':13}}><div class="ph"><h3>Frase do dia</h3><span class="sp"></span><button class="ib" onClick=${()=>setQ(n=>n+1)} aria-label="Outra frase" title="Outra frase"><${UI.Ico} n="next"/></button></div>
          <p class="quote" key=${qShift}>“${quote}”</p><div class="quote-by">Toca suas metas e planos do papel. Faça acontecer!</div>
          <div style=${{paddingTop:14}}><div class="row small mut"><span>Progresso do dia</span><span class="sp"></span><b style=${{color:'var(--tx)'}}>${sc.v!=null?sc.v+'%':'--'}</b></div><${UI.Bar} p=${sc.v||0}/></div></section>
      </div>
    </div>
  </div>`;
}

EQ.reg('home',{
  label:'Central',title:'Equilíbrio Produtivo',icon:'home',react:true,
  sub:()=>'Onde o foco vai, a energia flui.',
  render(){return '<div id="home-root"></div>'},
  mount(host){this._el=host.querySelector('#home-root');this._root=EQ.mountReact(this._el,Home)},
  unmount(){if(this._root){this._root.unmount();this._root=null;this._el=null}}
});
})();
