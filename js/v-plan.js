/* ============ PLANO DE AÇÃO ============ */
(function(){
'use strict';
const EQ=window.EQ,esc=EQ.esc;
const TAGS=['Produtividade','Marketing','Estudo','Audiovisual','Programação','Vida social','Crescimento','Saúde','Financeiro','Espiritual'];
const STS=[['afazer','Começar'],['fazendo','Em progresso'],['feito','Concluído']];
const PR={alta:'Alta',media:'Média',baixa:'Baixa'};
const PO={alta:0,media:1,baixa:2};
let tab='ideias';

const prog=g=>g.status==='feito'?100:(g.steps&&g.steps.length?EQ.pct(g.steps.filter(s=>s.d).length,g.steps.length):0);
const find=id=>EQ.S.goals.find(g=>g.id===id);
const tagsOf=g=>g.tags&&g.tags.length?g.tags:(g.area?[g.area]:[]);
const allTags=()=>[...new Set([...TAGS,...EQ.S.goals.flatMap(tagsOf)])];
const tagCls=t=>{let h=0;for(const c of t)h=(h*31+c.charCodeAt(0))%6;return 'c'+h};
const tagRow=g=>`<div class="tagsrow">${tagsOf(g).map(t=>`<span class="tg ${tagCls(t)}">${esc(t)}</span>`).join('')}</div>`;
function dl(g){
  if(!g.deadline||g.status==='feito')return '';
  const n=EQ.diffDays(g.deadline,EQ.today());
  return n<0?`<span class="badge red">atrasada ${-n}d</span>`:n===0?'<span class="badge fill">vence hoje</span>':`<span class="badge dim">${n}d</span>`;
}

function edit(id){
  const S=EQ.S,g=id?find(id):null;
  EQ.form({title:g?'Editar meta':'Nova meta',wide:true,values:g?{...g,tags:tagsOf(g)}:{priority:'media',status:'afazer',tags:[]},
    fields:[
      {k:'icon',l:'Ícone (emoji, opcional)',t:'text',ph:'🚀'},
      {k:'title',l:'Meta (específica e clara)',t:'text',req:true,ph:'Ex.: Lançar meu curso'},
      {k:'tags',l:'Categorias',t:'tags',o:allTags()},
      {k:'priority',l:'Prioridade',t:'select',o:Object.entries(PR)},
      {k:'deadline',l:'Prazo',t:'date'},
      {k:'metric',l:'Como vou medir?',t:'text',ph:'Ex.: faturamento, nº de aulas, kg…'},
      {k:'why',l:'Por que essa meta importa?',t:'textarea',rows:2},
      {k:'status',l:'Situação',t:'select',o:STS}
    ],
    onSave(v){
      if(g){Object.assign(g,v);delete g.area;EQ.save();EQ.rerender();detail(g.id)}
      else{const n={id:EQ.uid(),created:EQ.today(),steps:[],...v};S.goals.push(n);EQ.save();EQ.rerender();detail(n.id)}
    },
    onDelete:g?()=>{S.goals=S.goals.filter(x=>x.id!==id);EQ.save();EQ.rerender()}:null
  });
}

function detail(id,focusInput){
  const g=find(id);if(!g)return;
  const p=prog(g);
  EQ.openModal(`<h3 class="mtitle">${g.icon?esc(g.icon)+' ':''}${esc(g.title)}</h3>
    <div class="row" style="margin:6px 0 10px">${tagRow(g)}<span class="badge dim"><i class="pr ${g.priority}"></i>${PR[g.priority]}</span>${dl(g)}${g.deadline?`<span class="tiny mut">até ${EQ.fmt(g.deadline,{day:'2-digit',month:'short',year:'numeric'})}</span>`:''}</div>
    ${g.metric?`<div class="small"><span class="mut">Medida:</span> ${esc(g.metric)}</div>`:''}
    ${g.why?`<div class="small" style="margin-top:4px"><span class="mut">Por quê:</span> ${esc(g.why)}</div>`:''}
    <div class="row" style="margin:14px 0 8px"><div style="flex:1">${EQ.bar(p)}</div><b>${p}%</b></div>
    <div class="chips" style="margin-bottom:6px">${STS.map(([k,l])=>`<button class="chip ${g.status===k?'on':''}" data-a="gstat" data-id="${g.id}" data-v="${k}">${l}</button>`).join('')}</div>
    <label class="fl">Etapas (${(g.steps||[]).filter(s=>s.d).length}/${(g.steps||[]).length})</label>
    <div>${(g.steps||[]).map(s=>`<div class="step ${s.d?'done':''}">${EQ.ckBtn(s.d,'sstep',`data-id="${g.id}" data-s="${s.id}"`,'sm')}<span class="t">${esc(s.t)}${s.due?` <span class="badge dim">${EQ.fmt(s.due)}</span>`:''}</span><button class="ib" data-a="dstep" data-id="${g.id}" data-s="${s.id}" aria-label="Remover etapa">${EQ.icon('x')}</button></div>`).join('')||'<div class="mut small">Quebre a meta em passos pequenos e concretos.</div>'}</div>
    <div class="ikadd"><input type="text" id="newstep" data-enter="astep" data-id="${g.id}" placeholder="Nova etapa…" autocomplete="off"><input type="date" id="newdue" style="max-width:150px" aria-label="Prazo da etapa"><button class="btn" data-a="astep" data-id="${g.id}">Adicionar</button></div>
    <div class="mactions"><button class="btn danger sm" data-a="gdel" data-id="${g.id}">Excluir</button><span class="sp"></span><button class="btn ghost" data-a="closeM">Fechar</button><button class="btn primary" data-a="gedit" data-id="${g.id}">Editar dados</button></div>`,{wide:true});
  if(focusInput){const i=document.getElementById('newstep');if(i)i.focus()}
}

function card(g){
  const p=prog(g);
  return `<article class="goal" data-a="gopen" data-id="${g.id}">
    <div class="row tiny mut"><span><i class="pr ${g.priority}"></i>${PR[g.priority]}</span><span class="sp"></span>${dl(g)}</div>
    <h4>${g.icon?esc(g.icon)+' ':''}${esc(g.title)}</h4>${tagRow(g)}
    <div style="margin-top:10px">${EQ.bar(p)}</div>
    <div class="row tiny mut" style="margin-top:6px"><span>${(g.steps||[]).filter(s=>s.d).length}/${(g.steps||[]).length} etapas</span><span class="sp"></span><span>${p}%</span>${g.status!=='feito'?`<button class="ib" style="width:26px;height:26px" data-a="gnext" data-id="${g.id}" title="Avançar situação">${EQ.icon('next')}</button>`:''}</div></article>`;
}
const sortG=(a,b)=>PO[a.priority]-PO[b.priority]||(a.deadline||'9999').localeCompare(b.deadline||'9999');

EQ.reg('plan',{
  label:'Plano de ação',title:'Plano de ação',icon:'plan',
  sub:()=>'Defina suas metas e tome ação com clareza',
  render(){
    const S=EQ.S,t=EQ.today(),act=S.goals.filter(g=>g.status!=='feito');
    const open=[];act.forEach(g=>(g.steps||[]).forEach(s=>{if(!s.d)open.push({g,s})}));
    const late=act.filter(g=>g.deadline&&g.deadline<t).length;
    open.sort((a,b)=>(a.s.due||a.g.deadline||'9999').localeCompare(b.s.due||b.g.deadline||'9999'));
    const col=([k,l])=>{const gs=S.goals.filter(g=>g.status===k).sort(sortG);
      return `<div class="kcol"><div class="kh"><span class="dot ${k}"></span>${l}<em>${gs.length}</em></div>${gs.map(card).join('')||'<div class="tiny mut" style="padding:6px 2px">Nada aqui.</div>'}</div>`};
    const tg=allTags().filter(x=>S.goals.some(g=>tagsOf(g).includes(x)));
    const noTag=S.goals.filter(g=>!tagsOf(g).length);
    const byTag=tg.map(x=>{const gs=S.goals.filter(g=>tagsOf(g).includes(x)).sort(sortG);
      return `<div class="group-h"><span class="tg ${tagCls(x)}">${esc(x)}</span><em>${gs.length}</em></div><div class="grid g3">${gs.map(card).join('')}</div>`}).join('')+
      (noTag.length?`<div class="group-h">Sem categoria<em>${noTag.length}</em></div><div class="grid g3">${noTag.map(card).join('')}</div>`:'');
    return `
    <div class="grid g4 mb">
      <div class="panel stat"><div class="k">Metas ativas</div><div class="v">${act.length}</div></div>
      <div class="panel stat"><div class="k">Concluídas</div><div class="v">${S.goals.length-act.length}</div></div>
      <div class="panel stat"><div class="k">Etapas pendentes</div><div class="v">${open.length}</div></div>
      <div class="panel stat"><div class="k">Atrasadas</div><div class="v" ${late?'style="color:var(--danger)"':''}>${late}</div></div>
    </div>
    <div class="tabs"><button class="${tab==='ideias'?'on':''}" data-a="tab" data-t="ideias">Ideias</button><button class="${tab==='categorias'?'on':''}" data-a="tab" data-t="categorias">Categorias</button><span class="sp"></span><button class="btn primary sm" data-a="new" style="align-self:center">+ Nova página</button></div>
    ${!S.goals.length?EQ.empty('Sem metas','Crie uma meta, defina categorias e quebre em etapas.'):tab==='ideias'?`<div class="kan">${STS.map(col).join('')}</div>`:byTag}
    <div class="mt">${EQ.panel('Próximas ações',open.length?open.slice(0,8).map(({g,s})=>`<div class="todo">${EQ.ckBtn(false,'qstep',`data-id="${g.id}" data-s="${s.id}"`,'sm')}<span class="t">${esc(s.t)} <span class="mut small">· ${esc(g.title)}</span></span>${s.due?`<span class="badge ${s.due<t?'red':'dim'}">${EQ.fmt(s.due)}</span>`:''}</div>`).join(''):EQ.empty('Nada pendente','Adicione etapas nas suas metas.'),{tag:'ordenado por prazo'})}</div>`;
  },
  act:{
    tab(d){tab=d.t;EQ.rerender()},
    new(){edit()},gopen(d){detail(d.id)},closeM(){EQ.closeModal()},
    gedit(d){EQ.closeModal();edit(d.id)},
    gdel:async d=>{if(await EQ.confirm('Excluir esta meta e todas as etapas?','Excluir')){EQ.S.goals=EQ.S.goals.filter(g=>g.id!==d.id);EQ.save();EQ.closeModal();EQ.rerender()}},
    gnext(d){const g=find(d.id);if(!g)return;g.status=g.status==='afazer'?'fazendo':'feito';EQ.save();EQ.rerender()},
    gstat(d){const g=find(d.id);if(!g)return;g.status=d.v;EQ.save();EQ.rerender();detail(g.id)},
    sstep(d){const g=find(d.id),s=g&&g.steps.find(x=>x.id===d.s);if(!s)return;s.d=!s.d;EQ.save();EQ.rerender();detail(g.id)},
    qstep(d){const g=find(d.id),s=g&&g.steps.find(x=>x.id===d.s);if(!s)return;s.d=true;EQ.save();EQ.rerender()},
    dstep(d){const g=find(d.id);if(!g)return;g.steps=g.steps.filter(x=>x.id!==d.s);EQ.save();EQ.rerender();detail(g.id)},
    astep(d){const g=find(d.id),i=document.getElementById('newstep'),due=document.getElementById('newdue');
      if(!g||!i||!i.value.trim()){if(i)i.focus();return}
      g.steps=g.steps||[];g.steps.push({id:EQ.uid(),t:i.value.trim(),d:false,due:due&&due.value||''});
      if(g.status==='feito')g.status='fazendo';
      EQ.save();EQ.rerender();detail(g.id,true)}
  }
});
})();
