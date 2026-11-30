/* ============ LISTA DE CURSOS ============ */
(function(){
'use strict';
const EQ=window.EQ,esc=EQ.esc;
const ST={quero:'Quero fazer',fazendo:'Em progresso',pausado:'Pausado',concluido:'Concluído'};
const STC={quero:'dim',fazendo:'blue',pausado:'dim',concluido:'fill'};
const PRI={alta:'Alta',media:'Média',baixa:'Baixa'};
const TYPES=['Curso','Workshop','Mentoria','Certificação','Aula avulsa'];
const CATS=['Tecnologia','Negócios','Marketing','Idiomas','Saúde','Finanças','Criatividade','Desenvolvimento pessoal','Outro'];
let tab='lista',fSt='todos',q='';
const find=id=>EQ.S.courses.find(c=>c.id===id);
const prog=c=>c.status==='concluido'?100:(c.total?EQ.pct(c.done||0,c.total):0);
const pill=s=>`<span class="badge ${STC[s]}">${ST[s]}</span>`;

function edit(id){
  const S=EQ.S,c=id?find(id):null;
  EQ.form({title:c?'Editar curso':'Novo curso',wide:true,values:c||{status:'quero',prio:'media',cat:'Tecnologia',type:'Curso',done:0},
    fields:[
      {k:'name',l:'Nome',t:'text',req:true,ph:'Ex.: Copywriting para iniciantes'},
      {k:'platform',l:'Plataforma / instrutor',t:'text',ph:'Udemy, Alura, YouTube…'},
      {k:'link',l:'Link',t:'url'},
      {k:'type',l:'Tipo',t:'select',o:TYPES},
      {k:'cat',l:'Gênero',t:'select',o:CATS},
      {k:'status',l:'Status',t:'select',o:Object.entries(ST)},
      {k:'prio',l:'Prioridade',t:'select',o:Object.entries(PRI)},
      {k:'done',l:'Aulas concluídas',t:'number',min:0},
      {k:'total',l:'Total de aulas',t:'number',min:0},
      {k:'hours',l:'Carga horária (h)',t:'number',min:0,step:.5},
      {k:'notes',l:'Anotações / por que fazer',t:'textarea',rows:3},
      {k:'cert',l:'Certificado',t:'select',o:[['','Não aplicável'],['pendente','Pendente'],['emitido','Emitido']]}
    ],
    onSave(v){
      if(v.total&&v.done>v.total)v.done=v.total;
      if(v.status==='concluido'&&!(c&&c.end))v.end=EQ.today();
      if(c)Object.assign(c,v);else S.courses.unshift({id:EQ.uid(),created:EQ.today(),...v});
      EQ.save();EQ.rerender();
    },
    onDelete:c?()=>{S.courses=S.courses.filter(x=>x.id!==id);EQ.save();EQ.rerender()}:null
  });
}

function rows(list){
  return list.map(c=>{const p=prog(c);
    return `<tr class="rw" data-a="edit" data-id="${c.id}">
      <td><div class="nm">${esc(c.name)}</div><div class="sb">${[c.platform,c.hours?c.hours+' h':''].filter(Boolean).map(esc).join(' · ')}</div></td>
      <td class="hm"><span class="badge pur">${esc(c.type||'Curso')}</span></td>
      <td>${pill(c.status)}</td>
      <td class="hm"><div class="pbar"><div class="bar"><i style="width:${p}%"></i></div><small>${c.total?(c.done||0)+'/'+c.total:p+'%'}</small></div></td>
      <td class="hm mut">${esc(c.cat||'')}</td>
      <td class="hm"><span class="badge dim">${PRI[c.prio||'media']}</span></td>
      <td style="text-align:right;white-space:nowrap">${c.status!=='concluido'?`<button class="btn sm" data-a="plus" data-id="${c.id}">+1 aula</button>`:''}${c.link?` <a class="btn sm ghost" data-a="noop" href="${esc(c.link)}" target="_blank" rel="noopener noreferrer">Abrir</a>`:''}</td></tr>`}).join('');
}
const thead='<thead><tr><th>Nome</th><th class="hm">Tipo</th><th>Status</th><th class="hm">Progresso</th><th class="hm">Gênero</th><th class="hm">Prioridade</th><th></th></tr></thead>';
const table=list=>`<div class="tblwrap"><table class="tbl">${thead}<tbody>${rows(list)}</tbody></table></div>`;

EQ.reg('courses',{
  label:'Cursos',title:'Lista de cursos',icon:'courses',
  sub:()=>'Organize e acesse cursos relevantes para seu crescimento',
  render(){
    const S=EQ.S,po={alta:0,media:1,baixa:2},so={fazendo:0,quero:1,pausado:2,concluido:3};
    const list=S.courses.filter(c=>(fSt==='todos'||c.status===fSt)&&(!q||(c.name+' '+(c.platform||'')+' '+(c.cat||'')).toLowerCase().includes(q.toLowerCase())))
      .sort((a,b)=>so[a.status]-so[b.status]||po[a.prio||'media']-po[b.prio||'media']);
    const hrs=S.courses.filter(c=>c.status==='concluido').reduce((a,c)=>a+(c.hours||0),0);
    const cnt=k=>S.courses.filter(c=>c.status===k).length;
    let body='';
    if(!S.courses.length)body=EQ.empty('Lista vazia','Adicione cursos que você quer fazer ou já está fazendo.');
    else if(tab==='lista')body=`<div class="tools"><div class="chips"><button class="chip ${fSt==='todos'?'on':''}" data-a="fst" data-v="todos">Todos</button>${Object.entries(ST).map(([k,v])=>`<button class="chip ${fSt===k?'on':''}" data-a="fst" data-v="${k}">${v}</button>`).join('')}</div><span class="sp"></span><input type="search" data-i="q" placeholder="Buscar curso…" value="${esc(q)}" aria-label="Buscar curso"></div>${list.length?table(list):EQ.empty('Nada encontrado','Ajuste o filtro ou a busca.')}`;
    else if(tab==='genero'){const cats=[...new Set(S.courses.map(c=>c.cat||'Outro'))].sort();
      body=cats.map(c=>{const l=S.courses.filter(x=>(x.cat||'Outro')===c);return `<div class="group-h">${esc(c)}<em>${l.length}</em></div>${table(l)}`}).join('')}
    else body=`<div class="grid g4" style="align-items:start">${Object.entries(ST).map(([k,l])=>{const l2=S.courses.filter(c=>c.status===k);
      return `<div class="kcol"><div class="kh"><span class="dot ${k==='fazendo'?'fazendo':k==='concluido'?'feito':''}"></span>${l}<em>${l2.length}</em></div>${l2.map(c=>`<article class="goal" data-a="edit" data-id="${c.id}"><h4>${esc(c.name)}</h4><div class="small mut">${esc(c.platform||'')}</div>${c.status==='fazendo'?`<div style="margin-top:8px">${EQ.bar(prog(c))}</div>`:''}</article>`).join('')||'<div class="tiny mut">Nada aqui.</div>'}</div>`}).join('')}</div>`;
    return `
    <div class="grid g4 mb">
      <div class="panel stat"><div class="k">Total</div><div class="v">${S.courses.length}</div></div>
      <div class="panel stat"><div class="k">Em progresso</div><div class="v">${cnt('fazendo')}</div></div>
      <div class="panel stat"><div class="k">Concluídos</div><div class="v">${cnt('concluido')}</div></div>
      <div class="panel stat"><div class="k">Horas estudadas</div><div class="v">${Math.round(hrs*10)/10}<small> h</small></div><div class="d">em cursos concluídos</div></div>
    </div>
    <div class="tabs">${[['lista','Lista'],['genero','Gênero'],['status','Status']].map(([k,l])=>`<button class="${tab===k?'on':''}" data-a="tab" data-t="${k}">${l}</button>`).join('')}<span class="sp"></span><button class="btn primary sm" data-a="new" style="align-self:center">+ Novo curso</button></div>
    ${body}`;
  },
  act:{
    tab(d){tab=d.t;EQ.rerender()},
    new(){edit()},edit(d){edit(d.id)},fst(d){fSt=d.v;EQ.rerender()},
    plus(d){const c=find(d.id);if(!c)return;
      c.done=(c.done||0)+1;if(c.status==='quero'||c.status==='pausado')c.status='fazendo';
      if(c.total&&c.done>=c.total){c.done=c.total;c.status='concluido';c.end=EQ.today();EQ.toast('Curso concluído! 🎓')}
      EQ.save();EQ.rerender()}
  },
  inp:{q(el){q=el.value;EQ.rerender();const i=document.querySelector('[data-i="q"]');if(i){i.focus();i.setSelectionRange(q.length,q.length)}}}
});
})();
