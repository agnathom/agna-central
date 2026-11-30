/* ============ QUADRO DOS SONHOS ============ */
(function(){
'use strict';
const EQ=window.EQ,esc=EQ.esc;
const CATS=['Pessoal','Carreira','Financeiro','Saúde','Relacionamentos','Viagens','Aprendizado','Lazer','Espiritual'];
const ST={sonhando:'Sonhando',realizando:'Realizando',realizado:'Realizado'};
let fCat='todos',fSt='todos';

function edit(id){
  const S=EQ.S,d=id?S.dreams.find(x=>x.id===id):null;
  EQ.form({title:d?'Editar sonho':'Novo sonho',values:d||{cat:'Pessoal',status:'sonhando',progress:0},
    fields:[
      {k:'title',l:'Qual é o sonho?',t:'text',req:true,ph:'Ex.: Morar perto do mar'},
      {k:'cat',l:'Categoria',t:'select',o:CATS},
      {k:'img',l:'Imagem de inspiração',t:'image'},
      {k:'desc',l:'Por que isso importa? / Como vai ser',t:'textarea',rows:3},
      {k:'deadline',l:'Prazo (opcional)',t:'date'},
      {k:'status',l:'Situação',t:'select',o:Object.entries(ST)},
      {k:'progress',l:'Progresso',t:'range',min:0,max:100,step:5,unit:'%'}
    ],
    onSave(v){
      if(v.status==='realizado')v.progress=100;
      else if(v.progress>=100){v.status='realizado'}
      if(v.status==='realizado'&&!(d&&d.doneAt))v.doneAt=EQ.today();
      if(d)Object.assign(d,v);else S.dreams.unshift({id:EQ.uid(),created:EQ.today(),...v});
      EQ.save();EQ.rerender();
    },
    onDelete:d?()=>{S.dreams=S.dreams.filter(x=>x.id!==id);EQ.save();EQ.rerender()}:null
  });
}

EQ.reg('dreams',{
  label:'Sonhos',title:'Quadro dos Sonhos',icon:'dreams',
  sub:()=>'Visualize seus objetivos e transforme-os em realidade',
  render(){
    const S=EQ.S,list=S.dreams.filter(d=>(fCat==='todos'||d.cat===fCat)&&(fSt==='todos'||d.status===fSt));
    const done=S.dreams.filter(d=>d.status==='realizado').length;
    const usedCats=[...new Set(S.dreams.map(d=>d.cat))];
    const stat=(k,v,s)=>`<div class="panel stat"><div class="k">${k}</div><div class="v">${v}${s?` <small>${s}</small>`:''}</div></div>`;
    const cards=list.map(d=>{
      const left=d.deadline?EQ.diffDays(d.deadline,EQ.today()):null;
      const ltxt=left==null?'':left<0?`<span class="badge dim">atrasado ${-left}d</span>`:left===0?'<span class="badge fill">hoje</span>':`<span class="badge dim">${left}d restantes</span>`;
      return `<article class="dream ${d.status==='realizado'?'done':''}" data-a="edit" data-id="${d.id}">
        <div class="im">${d.img?`<img src="${esc(d.img)}" alt="${esc(d.title)}" loading="lazy">`:EQ.icon('dreams','ph-i')}</div>
        <div class="body"><div class="row" style="margin-bottom:6px"><span class="badge">${esc(d.cat)}</span>${d.status!=='realizado'?ltxt:''}<span class="sp"></span>
          <button class="ib" data-a="togdone" data-id="${d.id}" title="${d.status==='realizado'?'Reabrir':'Marcar como realizado'}">${EQ.icon('check')}</button></div>
        <h4>${esc(d.title)}</h4>
        ${d.desc?`<p class="mut small" style="margin:0 0 8px">${esc(d.desc)}</p>`:''}
        ${EQ.bar(d.progress||0)}
        <div class="row tiny mut" style="margin-top:6px"><span>${ST[d.status]||''}</span><span class="sp"></span><span>${d.progress||0}%${d.deadline?' · '+EQ.fmt(d.deadline,{day:'2-digit',month:'short',year:'2-digit'}):''}</span></div></div>
      </article>`}).join('');
    return `
    <div class="grid g3 mb">
      ${stat('Sonhos',S.dreams.length)}${stat('Realizados',done,'de '+S.dreams.length)}${stat('Em andamento',S.dreams.filter(d=>d.status==='realizando').length)}
    </div>
    ${EQ.panel('Minha visão de futuro',`<textarea data-c="vision" rows="3" placeholder="Descreva em 2–3 frases a vida que você está construindo…">${esc(S.vision||'')}</textarea>`,{cls:'mb'})}
    <div class="tools">
      <div class="chips">
        <button class="chip ${fCat==='todos'?'on':''}" data-a="fcat" data-v="todos">Todos</button>
        ${usedCats.map(c=>`<button class="chip ${fCat===c?'on':''}" data-a="fcat" data-v="${esc(c)}">${esc(c)}</button>`).join('')}
      </div><span class="sp"></span>
      <select data-c="fst" style="width:auto"><option value="todos">Todas as situações</option>${Object.entries(ST).map(([k,v])=>`<option value="${k}" ${fSt===k?'selected':''}>${v}</option>`).join('')}</select>
      <button class="btn primary" data-a="new">+ Novo sonho</button>
    </div>
    ${list.length?`<div class="board">${cards}</div>`:EQ.empty(S.dreams.length?'Nenhum sonho nesse filtro':'Quadro vazio','Adicione seu primeiro sonho com uma imagem que te inspire.')}`;
  },
  act:{
    new(){edit()},edit(d){edit(d.id)},
    fcat(d){fCat=d.v;EQ.rerender()},
    togdone(d){const x=EQ.S.dreams.find(z=>z.id===d.id);if(!x)return;
      if(x.status==='realizado'){x.status='realizando';x.progress=Math.min(x.progress,90);delete x.doneAt}
      else{x.status='realizado';x.progress=100;x.doneAt=EQ.today();EQ.toast('Sonho realizado! Missão cumprida.')}
      EQ.save();EQ.rerender()}
  },
  chg:{
    vision(el){EQ.S.vision=el.value.trim();EQ.save()},
    fst(el){fSt=el.value;EQ.rerender()}
  }
});
})();
