/* ============ IKIGAI ============ */
(function(){
'use strict';
const EQ=window.EQ,esc=EQ.esc;
let foc=null;
const LISTS={
  love:{t:'Aquilo que você ama',q:'O que te faz perder a noção do tempo? O que você faria de graça?',ph:'Ex.: criar conteúdo, cozinhar, treinar…'},
  good:{t:'Aquilo em que você é bom',q:'Quais habilidades e talentos as pessoas elogiam em você?',ph:'Ex.: comunicação, organização, vender…'},
  need:{t:'Aquilo que o mundo precisa',q:'Que problemas você gostaria de ajudar a resolver?',ph:'Ex.: mais acesso a renda, saúde, informação…'},
  paid:{t:'Aquilo pelo que você pode ser pago',q:'O que as pessoas já pagam ou pagariam para você fazer?',ph:'Ex.: delivery, criação de sites, consultoria…'}
};
const REFL=[
  ['passion','Paixão','O que você ama + no que é bom','Sinto prazer e competência, mas falta propósito ou retorno?'],
  ['mission','Missão','O que você ama + o que o mundo precisa','Sinto propósito, mas talvez falte renda ou habilidade?'],
  ['vocation','Vocação','O que o mundo precisa + pelo que pode ser pago','Há demanda e retorno, mas será que me realiza?'],
  ['profession','Profissão','No que é bom + pelo que pode ser pago','Sou competente e pago, mas me sinto vazio?']
];
const find=k=>EQ.S.ikigai[k];

function venn(){
  const I=EQ.S.ikigai,n=k=>I[k].length+(I[k].length===1?' item':' itens');
  const c=(k,x,y,col)=>`<circle class="c ${foc===k?'f':''}" cx="${x}" cy="${y}" r="112" fill="${col}" data-a="ikf" data-k="${k}"/>`;
  return `<svg class="ikv" viewBox="0 0 500 500" role="img" aria-label="Diagrama Ikigai">
    ${c('love',250,165,'#e9b730')}${c('need',335,250,'#25b99b')}${c('paid',250,335,'#4a8fe0')}${c('good',165,250,'#e8566a')}
    <text class="t1" x="250" y="96">Aquilo que</text><text class="t1" x="250" y="113">você <tspan font-weight="800">ama</tspan></text><text class="t2" x="250" y="130">${n('love')}</text>
    <text class="t1" x="408" y="236">Aquilo que</text><text class="t1" x="408" y="253">o mundo</text><text class="t1" x="408" y="270" font-weight="800">precisa</text><text class="t2" x="408" y="287">${n('need')}</text>
    <text class="t1" x="250" y="378">Aquilo pelo que</text><text class="t1" x="250" y="395">você pode</text><text class="t1" x="250" y="412" font-weight="800">ser pago</text><text class="t2" x="250" y="429">${n('paid')}</text>
    <text class="t1" x="94" y="236">Aquilo em</text><text class="t1" x="94" y="253">que você</text><text class="t1" x="94" y="270" font-weight="800">é bom</text><text class="t2" x="94" y="287">${n('good')}</text>
    <text class="t3" x="207" y="212">Paixão</text><text class="t3" x="293" y="212">Missão</text>
    <text class="t3" x="293" y="296">Vocação</text><text class="t3" x="207" y="296">Profissão</text>
    <text class="t3" x="250" y="258" style="font-size:15px;font-weight:800">Ikigai</text>
  </svg>`;
}

function listPanel(k){
  const L=LISTS[k],arr=find(k);
  return `<section class="panel ikl ${foc===k?'f':''}" id="ikl-${k}"><div class="ph"><h3>${L.t}</h3><span class="sp"></span><span class="tag">${arr.length}</span></div>
    <div class="tiny mut" style="margin-bottom:8px">${L.q}</div>
    ${arr.map((x,i)=>`<div class="pill"><span>${esc(x)}</span><button class="ib" style="width:26px;height:26px" data-a="ikdel" data-k="${k}" data-i="${i}" aria-label="Remover">${EQ.icon('x')}</button></div>`).join('')}
    <div class="ikadd"><input type="text" data-enter="ikadd" data-k="${k}" placeholder="${esc(L.ph)}" autocomplete="off"><button class="btn" data-a="ikadd" data-k="${k}">Adicionar</button></div></section>`;
}

EQ.reg('ikigai',{
  label:'Ikigai',title:'Ikigai',icon:'ikigai',
  sub:()=>'Conecte sua paixão, missão e profissão para o equilíbrio',
  render(){
    const I=EQ.S.ikigai,items=I.love.length+I.good.length+I.need.length+I.paid.length;
    const fill=['passion','mission','vocation','profession','statement'].filter(k=>I[k]).length;
    const pctDone=Math.round(Math.min(items,16)/16*60+fill/5*40);
    return `
    <div class="grid g3 mb">
      <div class="panel stat"><div class="k">Itens mapeados</div><div class="v">${items}</div></div>
      <div class="panel stat"><div class="k">Reflexões</div><div class="v">${fill}<small>/5</small></div></div>
      <div class="panel stat"><div class="k">Mapa completo</div><div class="v">${pctDone}<small>%</small></div>${EQ.bar(pctDone)}</div>
    </div>
    ${I.statement?`<section class="panel mb"><div class="ph"><h3>Meu ikigai</h3></div><div class="statement">“${esc(I.statement)}”</div></section>`:''}
    <div class="ik">
      <section class="panel"><div class="ph"><h3>Diagrama</h3><span class="sp"></span><span class="tag">Toque num círculo</span></div>${venn()}</section>
      <div class="grid" style="align-content:start;grid-template-columns:1fr">${['love','good','need','paid'].map(listPanel).join('')}</div>
    </div>
    <div class="grid g2 mt">${REFL.map(([k,t,s,q])=>EQ.panel(t,`<div class="tiny mut" style="margin-bottom:6px">${s}. ${q}</div><textarea data-c="ikt" data-f="${k}" rows="3" placeholder="Escreva o que você percebe aqui…">${esc(I[k]||'')}</textarea>`)).join('')}</div>
    <div class="mt">${EQ.panel('Declaração do meu Ikigai',`<div class="tiny mut" style="margin-bottom:6px">Junte tudo em uma frase: o que você faz, para quem, e por que isso te sustenta e te realiza.</div><textarea data-c="ikt" data-f="statement" rows="3" placeholder="Meu ikigai é…">${esc(I.statement||'')}</textarea>`,{tag:'Centro do diagrama'})}</div>`;
  },
  act:{
    ikf(d){foc=foc===d.k?null:d.k;EQ.rerender();const el=document.getElementById('ikl-'+d.k);if(el&&foc)el.scrollIntoView({behavior:'smooth',block:'center'})},
    ikadd(d){const i=document.querySelector(`input[data-enter="ikadd"][data-k="${d.k}"]`);if(!i||!i.value.trim()){if(i)i.focus();return}
      find(d.k).push(i.value.trim());EQ.save();EQ.rerender();
      const n=document.querySelector(`input[data-enter="ikadd"][data-k="${d.k}"]`);if(n)n.focus()},
    ikdel(d){find(d.k).splice(+d.i,1);EQ.save();EQ.rerender()}
  },
  chg:{ikt(el){EQ.S.ikigai[el.dataset.f]=el.value.trim();EQ.save()}}
});
})();
