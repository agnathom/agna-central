/* ============ LISTA DE LEITURA ============ */
(function(){
'use strict';
const EQ=window.EQ,esc=EQ.esc;
const ST={quero:'Quero ler',lendo:'Em progresso',lido:'Lido',abandonado:'Abandonado'};
const STC={quero:'dim',lendo:'blue',lido:'fill',abandonado:'red'};
const TYPES=['Livro','E-book','Audiolivro','Artigo'];
const CATS=['Desenvolvimento pessoal','Negócios','Finanças','Ficção','Tecnologia','Biografia','Saúde','Espiritualidade','História','Outro'];
let tab='lista',fSt='todos',q='';
const find=id=>EQ.S.books.find(b=>b.id===id);
const prog=b=>b.status==='lido'?100:(b.pages?EQ.pct(b.cur||0,b.pages):0);
const stars=(n,id)=>`<span class="stars">${[1,2,3,4,5].map(i=>id?`<button class="${i<=n?'on':''}" data-a="rate" data-id="${id}" data-n="${i}" aria-label="${i} estrelas">★</button>`:`<span class="${i<=n?'on':''}">★</span>`).join('')}</span>`;
const pill=s=>`<span class="badge ${STC[s]}">${ST[s]}</span>`;

function edit(id){
  const S=EQ.S,b=id?find(id):null;
  EQ.form({title:b?'Editar livro':'Novo livro',wide:true,values:b||{status:'quero',cat:'Desenvolvimento pessoal',type:'Livro'},
    fields:[
      {k:'title',l:'Nome',t:'text',req:true},
      {k:'author',l:'Autor',t:'text'},
      {k:'type',l:'Tipo',t:'select',o:TYPES},
      {k:'cat',l:'Gênero',t:'select',o:CATS},
      {k:'status',l:'Status',t:'select',o:Object.entries(ST)},
      {k:'pages',l:'Total de páginas',t:'number',min:0},
      {k:'cur',l:'Página atual',t:'number',min:0},
      {k:'start',l:'Início da leitura',t:'date'},
      {k:'end',l:'Término',t:'date'},
      {k:'rating',l:'Nota (0–5)',t:'range',min:0,max:5,step:1,unit:'★'},
      {k:'notes',l:'Aprendizados, citações, resenha',t:'textarea',rows:4}
    ],
    onSave(v){
      if(v.pages&&v.cur>v.pages)v.cur=v.pages;
      if(v.status==='lendo'&&!v.start)v.start=EQ.today();
      if(v.status==='lido'){if(!v.end)v.end=EQ.today();if(v.pages)v.cur=v.pages}
      if(b)Object.assign(b,v);else S.books.unshift({id:EQ.uid(),created:EQ.today(),...v});
      EQ.save();EQ.rerender();
    },
    onDelete:b?()=>{S.books=S.books.filter(x=>x.id!==id);EQ.save();EQ.rerender()}:null
  });
}

function page(id){
  const b=find(id);if(!b)return;
  EQ.form({title:'Atualizar leitura',saveLabel:'Atualizar',values:{cur:b.cur||0},
    extra:`<div class="mut" style="margin:6px 0 0">${esc(b.title)}${b.pages?` · ${b.pages} páginas`:''}</div>`,
    fields:[{k:'cur',l:'Página atual',t:'number',min:0,max:b.pages||undefined}],
    onSave(v){
      b.cur=v.cur||0;if(b.pages&&b.cur>b.pages)b.cur=b.pages;
      if(b.status==='quero'){b.status='lendo';b.start=b.start||EQ.today()}
      if(b.pages&&b.cur>=b.pages){b.status='lido';b.end=EQ.today();EQ.toast('Livro concluído! 📚')}
      EQ.save();EQ.rerender();
    }});
}

function rows(list){
  return list.map(b=>{const p=prog(b);
    return `<tr class="rw" data-a="edit" data-id="${b.id}">
      <td><div class="nm">${esc(b.title)}</div>${b.author?`<div class="sb">${esc(b.author)}</div>`:''}</td>
      <td class="hm"><span class="badge pur">${esc(b.type||'Livro')}</span></td>
      <td>${pill(b.status)}</td>
      <td class="hm"><div class="pbar"><div class="bar"><i style="width:${p}%"></i></div><small>${b.pages?(b.cur||0)+'/'+b.pages:p+'%'}</small></div></td>
      <td class="hm mut">${esc(b.cat||'')}</td>
      <td class="hm">${b.status==='lido'?stars(b.rating||0,b.id):''}</td>
      <td style="text-align:right">${b.status==='lendo'||b.status==='quero'?`<button class="btn sm" data-a="page" data-id="${b.id}">Atualizar pág.</button>`:''}</td></tr>`}).join('');
}
const thead='<thead><tr><th>Nome</th><th class="hm">Tipo</th><th>Status</th><th class="hm">Progresso</th><th class="hm">Gênero</th><th class="hm">Nota</th><th></th></tr></thead>';
const table=list=>`<div class="tblwrap"><table class="tbl">${thead}<tbody>${rows(list)}</tbody></table></div>`;

EQ.reg('books',{
  label:'Leitura',title:'Lista de leitura',icon:'books',
  sub:()=>'Organize sua leitura para aprimorar seus conhecimentos',
  render(){
    const S=EQ.S,yr=new Date().getFullYear(),goal=(S.readingGoal||{})[yr]||0;
    const so={lendo:0,quero:1,lido:2,abandonado:3};
    const yrB=S.books.filter(b=>b.status==='lido'&&(b.end||'').startsWith(String(yr)));
    const list=S.books.filter(b=>(fSt==='todos'||b.status===fSt)&&(!q||(b.title+' '+(b.author||'')).toLowerCase().includes(q.toLowerCase()))).sort((a,b)=>so[a.status]-so[b.status]);
    const rated=S.books.filter(b=>b.rating>0);
    let body='';
    if(!S.books.length)body=EQ.empty('Estante vazia','Adicione os livros que quer ler ou está lendo.');
    else if(tab==='lista')body=`<div class="tools"><div class="chips"><button class="chip ${fSt==='todos'?'on':''}" data-a="fst" data-v="todos">Todos</button>${Object.entries(ST).map(([k,v])=>`<button class="chip ${fSt===k?'on':''}" data-a="fst" data-v="${k}">${v}</button>`).join('')}</div><span class="sp"></span><input type="search" data-i="q" placeholder="Buscar livro ou autor…" value="${esc(q)}" aria-label="Buscar livro"></div>${list.length?table(list):EQ.empty('Nada encontrado','Ajuste o filtro ou a busca.')}`;
    else if(tab==='genero'){const cats=[...new Set(S.books.map(b=>b.cat||'Outro'))].sort();
      body=cats.map(c=>{const l=S.books.filter(b=>(b.cat||'Outro')===c);return `<div class="group-h">${esc(c)}<em>${l.length}</em></div>${table(l)}`}).join('')}
    else if(tab==='status')body=`<div class="grid g4" style="align-items:start">${Object.entries(ST).map(([k,l])=>{const l2=S.books.filter(b=>b.status===k);
      return `<div class="kcol"><div class="kh"><span class="dot ${k==='lendo'?'fazendo':k==='lido'?'feito':''}"></span>${l}<em>${l2.length}</em></div>${l2.map(b=>`<article class="goal" data-a="edit" data-id="${b.id}"><h4>${esc(b.title)}</h4><div class="small mut">${esc(b.author||'')}</div>${b.status==='lendo'?`<div style="margin-top:8px">${EQ.bar(prog(b))}</div>`:''}</article>`).join('')||'<div class="tiny mut">Nada aqui.</div>'}</div>`}).join('')}</div>`;
    else{const tp=S.books.reduce((a,b)=>a+(b.pages||0),0),tr=S.books.reduce((a,b)=>a+(b.status==='lido'?(b.pages||0):(b.cur||0)),0);
      body=`<div class="tblwrap"><table class="tbl"><thead><tr><th>Nome</th><th>Status</th><th class="c">Total de páginas</th><th class="c">Lidas</th><th class="c">Faltam</th></tr></thead><tbody>${[...S.books].sort((a,b)=>(b.pages||0)-(a.pages||0)).map(b=>{const rd=b.status==='lido'?(b.pages||0):(b.cur||0);
        return `<tr class="rw" data-a="edit" data-id="${b.id}"><td class="nm">${esc(b.title)}</td><td>${pill(b.status)}</td><td class="c">${b.pages||'—'}</td><td class="c">${rd}</td><td class="c">${b.pages?Math.max(0,b.pages-rd):'—'}</td></tr>`}).join('')}</tbody><tfoot><tr><td colspan="2">Total</td><td class="c">${tp}</td><td class="c">${tr}</td><td class="c">${Math.max(0,tp-tr)}</td></tr></tfoot></table></div>`}
    return `
    <div class="grid g4 mb">
      <div class="panel stat" style="display:flex;gap:14px;align-items:center"><div style="width:64px;flex:none">${EQ.reactor(goal?EQ.pct(yrB.length,goal):null,{bare:true})}</div><div><div class="k">Meta ${yr}</div><div class="v">${yrB.length}<small>/${goal||'—'}</small></div><div class="d"><a href="#" data-a="goal">${goal?'Alterar meta':'Definir meta'}</a></div></div></div>
      <div class="panel stat"><div class="k">Em progresso</div><div class="v">${S.books.filter(b=>b.status==='lendo').length}</div></div>
      <div class="panel stat"><div class="k">Páginas em ${yr}</div><div class="v">${yrB.reduce((a,b)=>a+(b.pages||0),0)}</div></div>
      <div class="panel stat"><div class="k">Nota média</div><div class="v">${rated.length?(EQ.avg(rated.map(b=>b.rating))).toFixed(1):'--'}<small> ★</small></div></div>
    </div>
    <div class="tabs">${[['lista','Lista'],['genero','Gênero'],['status','Status'],['paginas','Total de páginas']].map(([k,l])=>`<button class="${tab===k?'on':''}" data-a="tab" data-t="${k}">${l}</button>`).join('')}<span class="sp"></span><button class="btn primary sm" data-a="new" style="align-self:center">+ Novo livro</button></div>
    ${body}`;
  },
  act:{
    tab(d){tab=d.t;EQ.rerender()},
    new(){edit()},edit(d){edit(d.id)},page(d){page(d.id)},fst(d){fSt=d.v;EQ.rerender()},
    rate(d){const b=find(d.id);if(!b)return;b.rating=b.rating===+d.n?0:+d.n;EQ.save();EQ.rerender()},
    goal(d,el,e){e.preventDefault();const yr=new Date().getFullYear();
      EQ.form({title:`Meta de leitura ${yr}`,values:{n:(EQ.S.readingGoal||{})[yr]||''},fields:[{k:'n',l:'Quantos livros quer ler neste ano?',t:'number',min:0,max:999}],
        onSave(v){EQ.S.readingGoal=EQ.S.readingGoal||{};EQ.S.readingGoal[yr]=v.n||0;EQ.save();EQ.rerender()}})}
  },
  inp:{q(el){q=el.value;EQ.rerender();const i=document.querySelector('[data-i="q"]');if(i){i.focus();i.setSelectionRange(q.length,q.length)}}}
});
})();
