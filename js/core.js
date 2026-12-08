/* ============ CORE: estado, utilidades, UI helpers ============ */
(function(){
'use strict';
const KEY='eqp.hud.v1';
const EQ=window.EQ={views:{},order:[],cur:null,ver:'2.1.0'};

/* ---------- estado ---------- */
const DEF=()=>({v:1,hlog:{},focus:{cfg:{focus:25,short:5,long:15},mode:'focus',endAt:null,left:null,task:'',sessions:{},log:[]},profile:{name:'Thom'},vision:'',dreams:[],habits:[],prod:{},goals:[],courses:[],books:[],readingGoal:{},days:{},
  ikigai:{love:[],good:[],need:[],paid:[],passion:'',mission:'',vocation:'',profession:'',statement:''}});
let S=DEF(), memOnly=false;
function load(){
  try{const r=localStorage.getItem(KEY);
    if(r){const p=JSON.parse(r);S=Object.assign(DEF(),p);S.ikigai=Object.assign(DEF().ikigai,p.ikigai||{});S.profile=Object.assign(DEF().profile,p.profile||{});S.focus=Object.assign(DEF().focus,p.focus||{});}
  }catch(e){memOnly=true;S=DEF();}
}
function save(){
  try{localStorage.setItem(KEY,JSON.stringify(S));return true}
  catch(e){toast('Armazenamento cheio ou bloqueado. Exporte um backup em Config.','err');return false}
}
load();
Object.defineProperty(EQ,'S',{get:()=>S,set:v=>{S=v}});
EQ.save=save;EQ.KEY=KEY;EQ.def=DEF;

/* ---------- utilidades ---------- */
const pad=n=>String(n).padStart(2,'0');
const dkey=(d=new Date())=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const pdate=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const addDays=(k,n)=>{const d=pdate(k);d.setDate(d.getDate()+n);return dkey(d)};
const diffDays=(a,b)=>Math.round((pdate(a)-pdate(b))/864e5);
const today=()=>dkey();
const fmt=(k,o)=>k?pdate(k).toLocaleDateString('pt-BR',o||{day:'2-digit',month:'short'}).replace('.',''):'';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-4);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const pct=(a,b)=>b>0?Math.round(a/b*100):0;
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
const WD=['D','S','T','Q','Q','S','S'];
const WDN=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
const WDS=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
Object.assign(EQ,{pad,dkey,pdate,addDays,diffDays,today,fmt,esc,uid,clamp,pct,avg,WD,WDN,WDS});

/* ---------- ícones ---------- */
const IC={
home:'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
dreams:'<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/>',
habits:'<circle cx="12" cy="12" r="1.8"/><ellipse cx="12" cy="12" rx="9" ry="3.8"/><ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(120 12 12)"/>',
prod:'<path d="M3 3v18h18"/><path d="M7 15l4-5 3 3 5-7"/>',
plan:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
courses:'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5"/><path d="M22 9v6"/>',
books:'<path d="M4 4h6a3 3 0 013 3v13a2 2 0 00-2-2H4z"/><path d="M20 4h-6a3 3 0 00-3 3v13a2 2 0 012-2h7z"/>',
daily:'<rect x="3" y="5" width="18" height="16"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M8 14h2M12 14h2M8 17.5h2"/>',
ikigai:'<circle cx="12" cy="8.5" r="4.8"/><circle cx="8" cy="14.5" r="4.8"/><circle cx="16" cy="14.5" r="4.8"/>',
settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
plus:'<path d="M12 5v14M5 12h14"/>',edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
left:'<path d="M15 5l-7 7 7 7"/>',right:'<path d="M9 5l7 7-7 7"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',
next:'<path d="M5 12h14M13 6l6 6-6 6"/>',link:'<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
dl:'<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',ul:'<path d="M12 15V3M7 8l5-5 5 5M4 20h16"/>',
foco:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',moon:'<path d="M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z"/>',smile:'<circle cx="12" cy="12" r="9"/><path d="M8 14c1 1.5 2.5 2.2 4 2.2s3-.7 4-2.2M9 9.5h.01M15 9.5h.01"/>',phone:'<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',img:'<rect x="3" y="4" width="18" height="16"/><circle cx="9" cy="10" r="2"/><path d="M3 18l6-5 4 3 3-3 5 4"/>'
};
const icon=(n,cls='')=>`<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true">${IC[n]||''}</svg>`;
Object.assign(EQ,{IC,icon});
EQ.ckBtn=(on,act,data='',cls='')=>`<button class="ck ${on?'on':''} ${cls}" data-a="${act}" ${data} aria-pressed="${!!on}">${icon('check')}</button>`;
EQ.bar=(p,seg)=>`<div class="bar ${seg?'seg':''}"><i style="width:${clamp(p,0,100)}%"></i></div>`;
EQ.empty=(t,s)=>{t=String(t||'');t=t.charAt(0)+t.slice(1).toLowerCase();return `<div class="empty"><b>${esc(t)}</b>${esc(s||'')}</div>`};
EQ.panel=(title,body,{tag='',cls='',act=''}={})=>`<section class="panel ${cls}"><div class="ph"><h3>${esc(title)}</h3><span class="sp"></span>${tag?`<span class="tag">${tag}</span>`:''}${act}</div>${body}</section>`;

/* ---------- toast ---------- */
function toast(msg,type){
  const t=document.createElement('div');t.className='tst'+(type==='err'?' err':'');t.textContent=msg;
  const box=document.getElementById('toast');box.appendChild(t);
  setTimeout(()=>{t.style.transition='.3s';t.style.opacity=0;setTimeout(()=>t.remove(),320)},2600);
}
EQ.toast=toast;

/* ---------- modal ---------- */
let modalCleanup=null;
function openModal(html,{wide=false,onMount,onClose}={}){
  const m=document.getElementById('modal');
  m.innerHTML=`<div class="mbox ${wide?'wide':''}">${html}</div>`;
  m.classList.add('on');document.body.style.overflow='hidden';
  modalCleanup=onClose||null;
  m.onmousedown=e=>{if(e.target===m)closeModal()};
  if(onMount)onMount(m.firstElementChild);
  return m.firstElementChild;
}
function closeModal(){
  const m=document.getElementById('modal');
  if(!m.classList.contains('on'))return;
  m.classList.remove('on');m.innerHTML='';document.body.style.overflow='';
  const c=modalCleanup;modalCleanup=null;if(c)c();
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
EQ.openModal=openModal;EQ.closeModal=closeModal;

EQ.confirm=function(msg,okLabel='Confirmar'){
  return new Promise(res=>{
    let done=false;const fin=v=>{if(done)return;done=true;res(v)};
    const box=openModal(`<h3 class="mtitle">Confirmar</h3><p style="margin:10px 0 0;font-size:18px">${esc(msg)}</p>
      <div class="mactions"><span class="sp"></span><button class="btn ghost" data-n>Cancelar</button><button class="btn danger" data-y>${esc(okLabel)}</button></div>`,
      {onClose:()=>fin(false)});
    box.querySelector('[data-n]').onclick=()=>closeModal();
    box.querySelector('[data-y]').onclick=()=>{fin(true);closeModal()};
  });
};

/* ---------- imagem ---------- */
EQ.imgResize=function(file,max=640,q=.72){
  return new Promise((res,rej)=>{
    const r=new FileReader();
    r.onerror=()=>rej(new Error('leitura'));
    r.onload=()=>{const im=new Image();
      im.onerror=()=>rej(new Error('imagem'));
      im.onload=()=>{const s=Math.min(1,max/Math.max(im.width,im.height));
        const c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);
        c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',q))};
      im.src=r.result};
    r.readAsDataURL(file);
  });
};

/* ---------- formulário em modal ---------- */
function optHTML(o,val){
  return o.map(x=>{const v=Array.isArray(x)?x[0]:x,l=Array.isArray(x)?x[1]:x;
    return `<option value="${esc(v)}" ${String(val)===String(v)?'selected':''}>${esc(l)}</option>`}).join('');
}
function fieldHTML(f,val){
  const id='ff_'+f.k;let h='';
  const lab=f.l?`<label class="fl" for="${id}">${esc(f.l)}${f.req?' *':''}</label>`:'';
  const v=val==null?(f.def!=null?f.def:''):val;
  switch(f.t){
    case 'textarea':h=`${lab}<textarea id="${id}" name="${f.k}" rows="${f.rows||3}" placeholder="${esc(f.ph||'')}">${esc(v)}</textarea>`;break;
    case 'select':h=`${lab}<select id="${id}" name="${f.k}">${optHTML(f.o,v)}</select>`;break;
    case 'number':h=`${lab}<input id="${id}" type="number" name="${f.k}" value="${esc(v)}" min="${f.min??''}" max="${f.max??''}" step="${f.step||1}" inputmode="decimal" placeholder="${esc(f.ph||'')}">`;break;
    case 'date':h=`${lab}<input id="${id}" type="date" name="${f.k}" value="${esc(v)}">`;break;
    case 'time':h=`${lab}<input id="${id}" type="time" name="${f.k}" value="${esc(v)}">`;break;
    case 'url':h=`${lab}<input id="${id}" type="url" name="${f.k}" value="${esc(v)}" placeholder="${esc(f.ph||'https://')}">`;break;
    case 'range':h=`${lab}<div class="row"><input id="${id}" type="range" name="${f.k}" min="${f.min||0}" max="${f.max||100}" step="${f.step||1}" value="${esc(v===''?0:v)}" style="flex:1"><b class="mono" data-out="${f.k}" style="min-width:48px;text-align:right;color:var(--g)">${esc(v===''?0:v)}${f.unit||''}</b></div>`;break;
    case 'days':{const sel=Array.isArray(val)?val:(f.def||[0,1,2,3,4,5,6]);
      h=`${lab}<div class="daysel">${[1,2,3,4,5,6,0].map(d=>`<label><input type="checkbox" name="${f.k}" value="${d}" ${sel.includes(d)?'checked':''}><span>${WDS[d]}</span></label>`).join('')}</div>`;break}
    case 'tags':{const sel=Array.isArray(val)?val:[];const extra=sel.filter(x=>!f.o.includes(x));
      h=`${lab}<div class="tagsel">${f.o.map(t=>`<label><input type="checkbox" name="${f.k}" value="${esc(t)}" ${sel.includes(t)?'checked':''}><span>${esc(t)}</span></label>`).join('')}</div><input type="text" name="${f.k}__extra" value="${esc(extra.join(', '))}" placeholder="Outras tags, separadas por vírgula" style="margin-top:8px">`;break}
    case 'image':h=`${lab}<div class="imgup"><img class="${v?'has':''}" src="${esc(v)}" alt=""><div style="flex:1;min-width:0"><input type="file" accept="image/*" data-img="${f.k}"><input type="hidden" name="${f.k}" value=""><div class="tiny mut" style="margin-top:4px">A imagem é reduzida e salva só neste aparelho.</div>${v?`<button type="button" class="btn sm ghost" data-rmimg="${f.k}" style="margin-top:6px">Remover imagem</button>`:''}</div></div>`;break;
    default:h=`${lab}<input id="${id}" type="text" name="${f.k}" value="${esc(v)}" placeholder="${esc(f.ph||'')}" autocomplete="off">`;
  }
  return `<div class="fld" data-f="${f.k}">${h}</div>`;
}
EQ.form=function({title,fields,values={},onSave,onDelete,saveLabel='Salvar',wide=false,extra=''}){
  const html=`<form novalidate><h3 class="mtitle">${esc(title)}</h3>${extra}${fields.map(f=>fieldHTML(f,values[f.k])).join('')}
    <div class="mactions">${onDelete?'<button type="button" class="btn danger" data-del>Excluir</button>':''}<span class="sp"></span>
    <button type="button" class="btn ghost" data-cancel>Cancelar</button><button type="submit" class="btn primary">${esc(saveLabel)}</button></div></form>`;
  const box=openModal(html,{wide});
  const f=box.querySelector('form');
  const imgs={};
  f.querySelectorAll('input[type=range]').forEach(r=>r.addEventListener('input',()=>{
    const o=f.querySelector(`[data-out="${r.name}"]`);const fd=fields.find(x=>x.k===r.name);if(o)o.textContent=r.value+(fd&&fd.unit||'')}));
  f.querySelectorAll('[data-img]').forEach(inp=>inp.addEventListener('change',async()=>{
    const file=inp.files[0];if(!file)return;
    try{const d=await EQ.imgResize(file);imgs[inp.dataset.img]=d;const im=inp.closest('.imgup').querySelector('img');im.src=d;im.classList.add('has')}
    catch(e){toast('Não consegui ler essa imagem','err')}}));
  f.querySelectorAll('[data-rmimg]').forEach(b=>b.addEventListener('click',()=>{
    imgs[b.dataset.rmimg]='';const im=b.closest('.imgup').querySelector('img');im.removeAttribute('src');im.classList.remove('has');b.remove()}));
  f.querySelector('[data-cancel]').onclick=closeModal;
  if(onDelete)f.querySelector('[data-del]').onclick=async()=>{if(await EQ.confirm('Excluir este item? Não dá para desfazer.','Excluir')){onDelete();closeModal()}};
  f.addEventListener('submit',e=>{
    e.preventDefault();const out={};
    for(const fd of fields){
      if(fd.t==='days'){out[fd.k]=[...f.querySelectorAll(`[name="${fd.k}"]:checked`)].map(x=>+x.value);continue}
      if(fd.t==='tags'){const ch=[...f.querySelectorAll(`[name="${fd.k}"]:checked`)].map(x=>x.value);
        const ex=(f.querySelector(`[name="${fd.k}__extra"]`).value||'').split(',').map(x=>x.trim()).filter(Boolean);
        out[fd.k]=[...new Set([...ch,...ex])];continue}
      if(fd.t==='image'){out[fd.k]=fd.k in imgs?imgs[fd.k]:(values[fd.k]||'');continue}
      const el=f.querySelector(`[name="${fd.k}"]`);let v=el?el.value:'';
      if(fd.t==='number'||fd.t==='range')v=v===''?null:+v;else v=String(v).trim();
      if(fd.req&&(v===''||v==null)){el.focus();toast(`Preencha: ${fd.l}`,'err');return}
      out[fd.k]=v;
    }
    if(onSave&&onSave(out)===false)return;
    /* se o onSave abriu outro modal (ex.: detalhe da meta), não fecha */
    if(document.getElementById('modal').firstElementChild===box)closeModal();
  });
  const first=f.querySelector('input[type=text],textarea');if(first&&!values[fields[0].k])setTimeout(()=>first.focus(),60);
  return box;
};

/* ---------- lógica compartilhada: hábitos / dia / score ---------- */
EQ.habitSched=(h,k)=>h.days.includes(pdate(k).getDay())&&k>=(h.created||'0000');
EQ.dayHabits=k=>{
  const hs=S.habits.filter(h=>!h.archived&&EQ.habitSched(h,k));
  const done=hs.filter(h=>h.log&&h.log[k]).length;
  return{total:hs.length,done,pct:hs.length?Math.round(done/hs.length*100):null,list:hs};
};
EQ.dayTasks=k=>{
  const d=S.days[k];if(!d)return{total:0,done:0,pct:null};
  const pr=(d.priorities||[]).filter(p=>p.t);const ts=d.tasks||[];
  const total=pr.length+ts.length,done=pr.filter(p=>p.d).length+ts.filter(t=>t.d).length;
  return{total,done,pct:total?Math.round(done/total*100):null};
};
EQ.dayScore=k=>{
  const p=S.prod[k];
  if(p&&p.score!=null&&p.score!=='')return{v:p.score*10,manual:true};
  const parts=[EQ.dayHabits(k).pct,EQ.dayTasks(k).pct].filter(x=>x!=null);
  return parts.length?{v:Math.round(avg(parts)),manual:false}:{v:null,manual:false};
};
EQ.streak=h=>{
  const t=today();let n=0;
  for(let i=0;i<800;i++){const k=addDays(t,-i);
    if(k<(h.created||'0000')&&!(h.log&&h.log[k]))break;
    if(!h.days.includes(pdate(k).getDay()))continue;
    if(h.log&&h.log[k])n++;else if(i===0)continue;else break;}
  return n;
};
EQ.bestStreak=h=>{
  const keys=Object.keys(h.log||{}).filter(k=>h.log[k]).sort();
  const start=[h.created,keys[0]].filter(Boolean).sort()[0];if(!start)return 0;
  const t=today();let cur=0,best=0;
  for(let k=start;k<=t;k=addDays(k,1)){
    if(!h.days.includes(pdate(k).getDay()))continue;
    if(h.log&&h.log[k]){cur++;best=Math.max(best,cur)}else if(k!==t)cur=0;}
  return best;
};
EQ.habitRate=(h,days=30)=>{
  const t=today();let s=0,d=0;
  for(let i=0;i<days;i++){const k=addDays(t,-i);if(!EQ.habitSched(h,k))continue;if(k===t&&!(h.log&&h.log[k]))continue;s++;if(h.log&&h.log[k])d++}
  return s?Math.round(d/s*100):0;
};

EQ.QUOTES=['Pequenas ações repetidas todos os dias constroem a pessoa que você quer ser.','Clareza antes de velocidade: saiba o próximo passo e dê só ele.','Você não precisa de motivação, precisa de um sistema simples.','Consistência vence intensidade. Faça pouco, mas faça hoje.','Foco é dizer não para o bom e sim para o essencial.','Cada hábito cumprido é um voto na pessoa que você está se tornando.','O progresso é silencioso. Registre para enxergar.','Comece pequeno, comece agora, ajuste no caminho.','Organizar a vida é organizar as prioridades. O resto é ruído.','Descanso também é produtividade. Equilíbrio é o objetivo.','Um dia bom é feito de três coisas bem feitas, não de trinta pela metade.','Sua meta precisa caber na sua agenda de hoje.','Disciplina é lembrar o que você quer, mesmo quando não está com vontade.','O melhor momento para planejar é antes de precisar correr.'];

/* ---------- exportar / importar ---------- */
EQ.exportData=()=>{
  const b=new Blob([JSON.stringify(S,null,2)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=`equilibrio-backup-${today()}.json`;
  document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);
};
EQ.importData=async file=>{
  try{const p=JSON.parse(await file.text());
    if(!p||typeof p!=='object'||!Array.isArray(p.habits)||!Array.isArray(p.dreams))throw 0;
    if(!await EQ.confirm('Importar vai SUBSTITUIR todos os dados atuais por este backup.','IMPORTAR'))return false;
    S=Object.assign(DEF(),p);S.ikigai=Object.assign(DEF().ikigai,p.ikigai||{});save();return true;
  }catch(e){toast('Arquivo de backup inválido','err');return false}
};
EQ.memOnly=()=>memOnly;
})();
