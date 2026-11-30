/* ============ PLANEJAMENTO DIÁRIO ============ */
(function(){
'use strict';
const EQ=window.EQ,esc=EQ.esc;
let sel=null;
const selK=()=>sel||EQ.today();
const MOODS=['😞','🙁','😐','🙂','😄'];
const HOURS=[];for(let h=5;h<=23;h++)HOURS.push(EQ.pad(h));

const blank=()=>({priorities:[{t:'',d:false},{t:'',d:false},{t:'',d:false}],tasks:[],blocks:{},water:0,mood:0,gratitude:'',notes:'',rv1:'',rv2:'',rv3:''});
EQ.day=k=>{
  const D=EQ.S.days;if(!D[k])D[k]=blank();const d=D[k],b=blank();
  for(const key in b)if(d[key]==null)d[key]=b[key];
  while(d.priorities.length<3)d.priorities.push({t:'',d:false});
  return d;
};

function render(){
  const k=selK(),isT=k===EQ.today(),d=EQ.S.days[k]||blank(),dt=EQ.dayTasks(k),dh=EQ.dayHabits(k);
  const nowH=EQ.pad(new Date().getHours());
  const tasks=[...(d.tasks||[])].sort((a,b)=>(a.time||'99:99').localeCompare(b.time||'99:99'));
  const dd=EQ.pdate(k);
  const nav=`<div class="dnav mb"><button class="ib" data-a="prev" aria-label="Dia anterior">${EQ.icon('left')}</button>
    <div class="dt">${EQ.WDN[dd.getDay()]}<small>${EQ.fmt(k,{day:'2-digit',month:'long',year:'numeric'}) }${isT?' · hoje':''}</small></div>
    <button class="ib" data-a="next" aria-label="Próximo dia">${EQ.icon('right')}</button>
    ${isT?'':'<button class="btn sm ghost" data-a="hoje">Hoje</button>'}<span class="sp"></span>
    <button class="btn sm" data-a="carry" title="Trazer tarefas pendentes do dia anterior">↩ Pendentes de ontem</button></div>
    <div class="row mb"><div style="flex:1">${EQ.bar(dt.pct||0,true)}</div><span class="mono small" style="color:var(--g)">${dt.done}/${dt.total} tarefas${dh.total?` · ${dh.done}/${dh.total} hábitos`:''}</span></div>`;

  const prios=EQ.panel('Top 3 prioridades',d.priorities.map((p,i)=>`<div class="todo ${p.d?'done':''}">${EQ.ckBtn(p.d,'pcheck',`data-i="${i}"`)}<span class="mono" style="color:var(--g)">${i+1}</span><input type="text" data-c="prio" data-i="${i}" value="${esc(p.t)}" placeholder="${['A coisa mais importante do dia','Segunda prioridade','Terceira prioridade'][i]}" aria-label="Prioridade ${i+1}"></div>`).join(''),{tag:'foco'});

  const tk=EQ.panel('Tarefas',`<div class="ikadd" style="margin:0 0 10px"><input type="text" id="newtask" data-enter="atask" placeholder="Nova tarefa…" autocomplete="off"><input type="time" id="newtime" style="max-width:118px" aria-label="Horário"><button class="btn" data-a="atask">Adicionar</button></div>
    ${tasks.length?tasks.map(t=>`<div class="todo ${t.d?'done':''}">${EQ.ckBtn(t.d,'tcheck',`data-id="${t.id}"`)}<span class="t">${t.time?`<span class="mono" style="color:var(--g)">${esc(t.time)}</span> `:''}${esc(t.t)}</span>
      <button class="ib" data-a="ttom" data-id="${t.id}" title="Mover para amanhã" aria-label="Mover para amanhã">${EQ.icon('next')}</button>
      <button class="ib" data-a="tdel" data-id="${t.id}" title="Excluir" aria-label="Excluir">${EQ.icon('x')}</button></div>`).join(''):'<div class="mut small">Nenhuma tarefa ainda.</div>'}`,{tag:`${(d.tasks||[]).filter(t=>t.d).length}/${(d.tasks||[]).length}`});

  const hb=EQ.panel('Hábitos do dia',dh.list.length?dh.list.map(h=>`<div class="todo ${h.log&&h.log[k]?'done':''}">${EQ.ckBtn(h.log&&h.log[k],'hab',`data-id="${h.id}"`)}<span class="t">${esc(h.name)}</span></div>`).join(''):'<div class="mut small">Nenhum hábito agendado para este dia.</div>',{tag:`${dh.done}/${dh.total}`});

  const agenda=EQ.panel('Agenda por horário',HOURS.map(h=>`<div class="slot ${isT&&h===nowH?'now':''}"><b>${h}:00</b><input type="text" data-c="blk" data-h="${h}" value="${esc(d.blocks[h]||'')}" placeholder="—" aria-label="Compromisso das ${h}h"></div>`).join(''),{tag:'blocos de tempo'});

  const vit=EQ.panel('Água & humor',`<label class="fl" style="margin-top:0">Água · ${d.water||0}/8 copos</label>
    <div class="row" style="gap:6px">${[1,2,3,4,5,6,7,8].map(n=>`<button class="glass ${n<=(d.water||0)?'on':''}" data-a="water" data-n="${n}" aria-label="${n} copos"></button>`).join('')}</div>
    <label class="fl">Como foi o dia?</label><div class="moods">${MOODS.map((m,i)=>`<button class="${d.mood===i+1?'on':''}" data-a="mood" data-n="${i+1}" aria-label="Humor ${i+1}">${m}</button>`).join('')}</div>`);

  const txt=EQ.panel('Gratidão & anotações',`<label class="fl" style="margin-top:0">Pelo que sou grato hoje</label><textarea data-c="txt" data-f="gratitude" rows="2">${esc(d.gratitude)}</textarea>
    <label class="fl">Anotações livres</label><textarea data-c="txt" data-f="notes" rows="3">${esc(d.notes)}</textarea>`);

  const rv=EQ.panel('Revisão do dia',`<label class="fl" style="margin-top:0">O que deu certo?</label><textarea data-c="txt" data-f="rv1" rows="2">${esc(d.rv1)}</textarea>
    <label class="fl">O que posso melhorar?</label><textarea data-c="txt" data-f="rv2" rows="2">${esc(d.rv2)}</textarea>
    <label class="fl">Foco de amanhã</label><textarea data-c="txt" data-f="rv3" rows="2">${esc(d.rv3)}</textarea>`,{tag:'fechamento'});

  return `${nav}<div class="grid g2" style="align-items:start"><div class="grid" style="gap:16px">${prios}${tk}${hb}${vit}</div><div class="grid" style="gap:16px">${agenda}${txt}${rv}</div></div>`;
}

EQ.reg('daily',{
  label:'Dia a Dia',title:'Planejamento Diário',icon:'daily',
  sub:()=>'Planeje suas tarefas e maximize seu tempo',
  render,
  act:{
    prev(){sel=EQ.addDays(selK(),-1);EQ.rerender()},next(){sel=EQ.addDays(selK(),1);EQ.rerender()},hoje(){sel=null;EQ.rerender()},
    pcheck(d){const x=EQ.day(selK()).priorities[+d.i];if(!x.t){EQ.toast('Escreva a prioridade primeiro','err');return}x.d=!x.d;EQ.save();EQ.rerender()},
    tcheck(d){const t=EQ.day(selK()).tasks.find(x=>x.id===d.id);if(t){t.d=!t.d;EQ.save();EQ.rerender()}},
    tdel(d){const day=EQ.day(selK());day.tasks=day.tasks.filter(x=>x.id!==d.id);EQ.save();EQ.rerender()},
    ttom(d){const day=EQ.day(selK()),t=day.tasks.find(x=>x.id===d.id);if(!t)return;
      day.tasks=day.tasks.filter(x=>x.id!==d.id);EQ.day(EQ.addDays(selK(),1)).tasks.push({...t,d:false});EQ.save();EQ.rerender();EQ.toast('Movida para amanhã')},
    atask(){const i=document.getElementById('newtask'),tm=document.getElementById('newtime');
      if(!i||!i.value.trim()){if(i)i.focus();return}
      EQ.day(selK()).tasks.push({id:EQ.uid(),t:i.value.trim(),time:tm.value||'',d:false});EQ.save();EQ.rerender();
      const n=document.getElementById('newtask');if(n)n.focus()},
    hab(d){EQ.toggleHabit(d.id,selK());EQ.rerender()},
    water(d){const day=EQ.day(selK()),n=+d.n;day.water=day.water===n?n-1:n;EQ.save();EQ.rerender()},
    mood(d){const day=EQ.day(selK()),n=+d.n;day.mood=day.mood===n?0:n;EQ.save();EQ.rerender()},
    carry(){const prev=EQ.S.days[EQ.addDays(selK(),-1)];
      if(!prev){EQ.toast('Sem plano no dia anterior','err');return}
      const day=EQ.day(selK());let n=0;
      const add=t=>{if(!day.tasks.some(x=>x.t===t)){day.tasks.push({id:EQ.uid(),t,time:'',d:false});n++}};
      (prev.tasks||[]).filter(t=>!t.d).forEach(t=>add(t.t));
      (prev.priorities||[]).filter(p=>p.t&&!p.d).forEach(p=>add(p.t));
      EQ.save();EQ.rerender();EQ.toast(n?`${n} pendência(s) trazida(s)`:'Nada pendente para trazer')}
  },
  chg:{
    prio(el){const x=EQ.day(selK()).priorities[+el.dataset.i];x.t=el.value.trim();if(!x.t){x.d=false;const c=el.closest('.todo');if(c)c.classList.remove('done')}EQ.save()},
    blk(el){const d=EQ.day(selK());if(el.value.trim())d.blocks[el.dataset.h]=el.value.trim();else delete d.blocks[el.dataset.h];EQ.save()},
    txt(el){EQ.day(selK())[el.dataset.f]=el.value.trim();EQ.save()}
  }
});
})();
