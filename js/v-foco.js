/* ============ FOCO (pomodoro) ============ */
(function(){
'use strict';
const EQ=window.EQ,esc=EQ.esc;
const MODES={focus:'Foco',short:'Pausa curta',long:'Pausa longa'};
const F=()=>EQ.S.focus;
const dur=m=>(F().cfg[m]||25)*60000;
const running=()=>!!F().endAt;
const remaining=()=>{const f=F();return f.endAt?Math.max(0,f.endAt-Date.now()):(f.left!=null?f.left:dur(f.mode))};
const mmss=ms=>{const s=Math.ceil(ms/1000);return EQ.pad(Math.floor(s/60))+':'+EQ.pad(s%60)};
const C=2*Math.PI*104;

function beep(){
  try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;const c=new A();
    [0,.22,.44].forEach(t=>{const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=880;o.connect(g);g.connect(c.destination);
      g.gain.setValueAtTime(.0001,c.currentTime+t);g.gain.exponentialRampToValueAtTime(.25,c.currentTime+t+.02);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+t+.18);
      o.start(c.currentTime+t);o.stop(c.currentTime+t+.2)});setTimeout(()=>c.close&&c.close(),1200)}catch(e){}
}
function complete(){
  const f=F(),t=EQ.today();
  if(f.mode==='focus'){
    f.sessions[t]=(f.sessions[t]||0)+1;
    f.log.push({d:t,min:f.cfg.focus,task:f.task||'',ts:Date.now()});if(f.log.length>300)f.log.splice(0,f.log.length-300);
    const p=EQ.S.prod[t]=EQ.S.prod[t]||{};p.focus=Math.round(((p.focus||0)+f.cfg.focus/60)*100)/100;
    f.mode=f.sessions[t]%4===0?'long':'short';EQ.toast('Sessão de foco concluída! Hora da pausa.');
  }else{f.mode='focus';EQ.toast('Pausa terminou. Bora focar!')}
  f.endAt=null;f.left=null;EQ.save();beep();
  document.title='Equilíbrio Produtivo';
  if(EQ.cur&&EQ.cur.name==='foco')EQ.rerender();
}
EQ.focusTick=function(){
  const f=EQ.S.focus;if(!f||!f.endAt)return;
  if(Date.now()>=f.endAt){complete();return}
  const rem=remaining();
  document.title=mmss(rem)+' · '+MODES[f.mode];
  const t=document.getElementById('ftime');if(t)t.textContent=mmss(rem);
  const r=document.getElementById('fprog');if(r)r.setAttribute('stroke-dasharray',`${C*(1-rem/dur(f.mode))} ${C}`);
};

function todayStats(){
  const f=F(),t=EQ.today();
  const min=f.log.filter(x=>x.d===t).reduce((a,x)=>a+x.min,0);
  let wk=0;for(let i=0;i<7;i++)wk+=(f.sessions[EQ.addDays(t,-i)]||0);
  return{n:f.sessions[t]||0,min,wk};
}

EQ.reg('foco',{
  label:'Foco',title:'Foco',icon:'foco',
  sub:()=>'Sessões de foco profundo com pausas',
  render(){
    const f=F(),rem=remaining(),run=running(),st=todayStats();
    const prog=1-rem/dur(f.mode);
    const hist=f.log.slice(-8).reverse();
    return `<div class="fwrap">
      <section class="panel" style="text-align:center">
        <div class="seg2" style="margin:0 auto">${Object.entries(MODES).map(([k,l])=>`<button class="${f.mode===k?'on':''}" data-a="mode" data-m="${k}">${l}</button>`).join('')}</div>
        <div class="fring"><svg viewBox="-115 -115 230 230" fill="none"><circle r="104" stroke="rgba(255,255,255,.08)" stroke-width="9"/>
          <circle id="fprog" r="104" stroke="${f.mode==='focus'?'#35f08c':'#5aa9ff'}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${C*prog} ${C}" transform="rotate(-90)"/></svg>
          <div class="ft"><b id="ftime">${mmss(rem)}</b><span>${f.mode==='focus'?(run?'Focando…':'Pronto para focar'):(run?'Descansando…':'Hora de descansar')}</span></div></div>
        <div class="row" style="justify-content:center;margin-top:18px">
          <button class="btn primary" data-a="toggle" style="min-width:130px;padding:11px 20px">${run?'Pausar':(f.left!=null?'Continuar':'Iniciar')}</button>
          <button class="btn" data-a="reset">Reiniciar</button><button class="btn ghost" data-a="skip">Pular</button></div>
        <div style="max-width:380px;margin:18px auto 0;text-align:left"><label class="fl" style="margin-top:0">No que vou focar?</label>
          <input type="text" data-c="ftask" value="${esc(f.task||'')}" placeholder="Ex.: Montar a página de vendas" maxlength="80"></div>
      </section>
      <div class="grid" style="gap:14px">
        <div class="grid g3" style="gap:12px">
          <div class="panel stat"><div class="k">Sessões hoje</div><div class="v">${st.n}</div></div>
          <div class="panel stat"><div class="k">Minutos hoje</div><div class="v">${st.min}</div></div>
          <div class="panel stat"><div class="k">Sessões 7 dias</div><div class="v">${st.wk}</div></div>
        </div>
        ${EQ.panel('Durações (minutos)',`<div class="grid g3" style="gap:10px">${['focus','short','long'].map(m=>`<div><label class="fl" style="margin-top:0">${MODES[m]}</label><input type="number" min="1" max="180" data-c="fcfg" data-k="${m}" value="${f.cfg[m]}" inputmode="numeric"></div>`).join('')}</div><div class="tiny mut" style="margin-top:8px">Cada sessão de foco concluída soma horas no seu registro de produtividade do dia. A cada 4 sessões vem uma pausa longa.</div>`)}
        ${EQ.panel('Últimas sessões',hist.length?hist.map(x=>`<div class="todo"><span class="mut small" style="min-width:64px">${EQ.fmt(x.d)}</span><span class="t">${esc(x.task||'Sem descrição')}</span><span class="badge">${x.min} min</span></div>`).join(''):EQ.empty('Nenhuma sessão ainda','Inicie o cronômetro para registrar.'))}
      </div></div>`;
  },
  act:{
    mode(d){const f=F();if(running()&&!(f.mode===d.m))f.endAt=null;f.mode=d.m;f.left=null;EQ.save();EQ.rerender()},
    toggle(){const f=F();
      if(running()){f.left=remaining();f.endAt=null;document.title='Equilíbrio Produtivo'}
      else{f.endAt=Date.now()+remaining();f.left=null}
      EQ.save();EQ.rerender()},
    reset(){const f=F();f.endAt=null;f.left=null;EQ.save();document.title='Equilíbrio Produtivo';EQ.rerender()},
    skip(){const f=F();f.endAt=null;f.left=null;f.mode=f.mode==='focus'?'short':'focus';EQ.save();document.title='Equilíbrio Produtivo';EQ.rerender()}
  },
  chg:{
    ftask(el){F().task=el.value.trim();EQ.save()},
    fcfg(el){const v=Math.max(1,Math.min(180,Math.round(+el.value||0)));F().cfg[el.dataset.k]=v;
      if(!running())F().left=null;EQ.save();EQ.rerender()}
  }
});
})();
