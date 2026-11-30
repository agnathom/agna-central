/* ============ CENTRAL (home) ============ */
(function(){
'use strict';
const EQ=window.EQ,esc=EQ.esc;
EQ.reg=function(name,v){v.name=name;EQ.views[name]=v;EQ.order.push(name)};
let qShift=0;

EQ.reg('home',{
  label:'Central',title:'Equilíbrio Produtivo',icon:'home',
  sub:()=>'Onde o foco vai, a energia flui.',
  render(){
    const S=EQ.S,t=EQ.today(),dh=EQ.dayHabits(t),dt=EQ.dayTasks(t),sc=EQ.dayScore(t);
    const hr=new Date().getHours(),gr=hr<5?'Boa madrugada':hr<12?'Bom dia':hr<18?'Boa tarde':'Boa noite';
    const doy=Math.floor((EQ.pdate(t)-new Date(EQ.pdate(t).getFullYear(),0,0))/864e5);
    const quote=EQ.QUOTES[(doy+qShift)%EQ.QUOTES.length];
    const bestActive=Math.max(0,...S.habits.filter(h=>!h.archived).map(EQ.streak));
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
    const last7=[];for(let i=6;i>=0;i--){const k=EQ.addDays(t,-i);last7.push({l:EQ.WDS[EQ.pdate(k).getDay()],v:EQ.dayScore(k).v})}
    const now=new Date(),h12=now.getHours()%12||12;
    const stat=(k,v,s,dd)=>`<div class="panel stat"><div class="k">${k}</div><div class="v">${v}${s?` <small>${s}</small>`:''}</div>${dd?`<div class="d">${dd}</div>`:''}</div>`;
    const link=(n,ttl,st)=>`<a href="#/${n}">${EQ.icon(n==='foco'?'foco':n)}<span>${ttl}</span><small>${st}</small></a>`;

    return `
    <p class="hello">${gr}, ${esc(S.profile.name||'')}</p>
    <p class="tagline">onde o <b>foco</b> vai, a energia <b>flui</b>;<br>para cada minuto gasto <b>organizando</b>, uma hora é <b>ganha</b>.</p>

    <div class="grid g3 mt" style="align-items:stretch">
      <section class="panel"><div class="ph"><h3>Agora</h3><span class="sp"></span><span class="tag">${EQ.fmt(t,{day:'2-digit',month:'long'})}</span></div>
        <div class="flipwrap" aria-label="Relógio">
          <div class="flipc"><span class="n flip-h">${EQ.pad(h12)}</span><span class="s flip-ap">${now.getHours()<12?'AM':'PM'}</span></div>
          <div class="flipc"><span class="n flip-m">${EQ.pad(now.getMinutes())}</span><span class="s r flip-wd">${now.toLocaleDateString('pt-BR',{weekday:'long'})}</span></div>
        </div></section>
      <section class="panel" style="display:flex;flex-direction:column"><div class="ph"><h3>Frase do dia</h3><span class="sp"></span><button class="ib" data-a="nq" aria-label="Outra frase" title="Outra frase">${EQ.icon('next')}</button></div>
        <p class="quote">“${esc(quote)}”</p><div class="quote-by">Toca suas metas e planos do papel. Faça acontecer!</div>
        <div style="margin-top:auto;padding-top:16px"><div class="row small mut"><span>Progresso do dia</span><span class="sp"></span><b style="color:var(--tx)">${sc.v!=null?sc.v+'%':'--'}</b></div>${EQ.bar(sc.v||0)}</div></section>
      <section class="panel"><div class="ph"><h3>Meu progresso</h3></div><div class="plist">
        ${link('habits','Hábitos atômicos',`${dh.done}/${dh.total} hoje`)}
        ${link('plan','Plano de ação',`${goalsActive} ativas`)}
        ${link('books','Lista de leitura',`${reading} lendo · ${readYr} em ${yr}`)}
        ${link('foco','Foco',`${fToday} sessões hoje`)}
        ${link('courses','Lista de cursos',`${cIn} em andamento`)}
        ${link('daily','Planejamento diário',`${dt.done}/${dt.total} tarefas`)}
        ${link('dreams','Quadro dos sonhos',`${dreamsDone}/${S.dreams.length}`)}
        ${link('ikigai','Ikigai',`${ikPct}%`)}
      </div></section>
    </div>

    <div class="grid g4 mt">
      ${stat('Hábitos hoje',`${dh.done}/${dh.total}`,'',dh.pct!=null?dh.pct+'% concluído':'nenhum agendado')}
      ${stat('Tarefas hoje',`${dt.done}/${dt.total}`,'',dt.pct!=null?dt.pct+'% concluído':'sem plano')}
      ${stat('Maior sequência',bestActive,'dias','hábito ativo')}
      ${stat('Foco hoje',Math.round(((S.prod[t]&&S.prod[t].focus)||0)*10)/10,'h',fToday+' sessões')}
    </div>

    <div class="grid g2 mt">
      ${EQ.panel('Hábitos de hoje',dh.list.length?dh.list.map(h=>`<div class="todo ${h.log&&h.log[t]?'done':''}">${EQ.ckBtn(h.log&&h.log[t],'hhab',`data-id="${h.id}"`)}<span class="t">${esc(h.name)}</span><span class="badge dim">${EQ.streak(h)} d</span></div>`).join(''):EQ.empty('Sem hábitos hoje','Crie hábitos na aba Hábitos.'),{tag:`${dh.done}/${dh.total}`})}
      ${EQ.panel('Prioridades de hoje',prios.length?prios.map(p=>`<div class="todo ${p.d?'done':''}">${EQ.ckBtn(p.d,'hprio',`data-i="${p.i}"`)}<span class="t">${esc(p.t)}</span></div>`).join(''):EQ.empty('Sem prioridades','Defina as 3 prioridades em Planejamento diário.'),{tag:`<a href="#/daily">Abrir dia →</a>`})}
    </div>
    <div class="mt">${EQ.panel('Score · últimos 7 dias',EQ.lineChart(last7,{max:100,unit:'%',h:190,label:'Score dos últimos 7 dias'}),{tag:'0–100'})}</div>`;
  },
  act:{
    hhab(d){EQ.toggleHabit(d.id,EQ.today());EQ.rerender()},
    hprio(d){const day=EQ.day(EQ.today());day.priorities[+d.i].d=!day.priorities[+d.i].d;EQ.save();EQ.rerender()},
    nq(){qShift++;EQ.rerender()}
  }
});
})();
