/* ============ CONFIGURAÇÕES ============ */
(function(){
'use strict';
const EQ=window.EQ,esc=EQ.esc;

function usage(){
  try{const r=localStorage.getItem(EQ.KEY)||'';return Math.round(r.length/1024)}catch(e){return 0}
}

EQ.reg('settings',{
  label:'Config',title:'Configurações',icon:'settings',
  sub:()=>'Dados, backup e instalação',
  render(){
    const S=EQ.S;
    const count=[['Sonhos',S.dreams.length],['Hábitos',S.habits.length],['Metas',S.goals.length],['Cursos',S.courses.length],['Livros',S.books.length],['Dias planejados',Object.keys(S.days).length],['Registros de produtividade',Object.keys(S.prod).length]];
    return `<div class="grid g2" style="align-items:start">
      ${EQ.panel('Perfil',`<label class="fl" style="margin-top:0">Seu nome</label><input type="text" data-c="name" value="${esc(S.profile.name||'')}" maxlength="30" placeholder="Como devo te chamar?">`)}
      ${EQ.panel('Instalar como app',`<p class="small mut" style="margin:0 0 12px">Instale na tela inicial para abrir em tela cheia e usar offline.</p>
        <button class="btn primary" data-a="install" ${EQ.installEvt?'':'disabled style="opacity:.5"'}>Instalar app</button>
        <p class="tiny mut" style="margin:10px 0 0">${EQ.installEvt?'Pronto para instalar.':'No iPhone: Compartilhar → Adicionar à Tela de Início. No Android/Chrome: menu ⋮ → Instalar app.'}</p>`)}
      ${EQ.panel('Backup dos dados',`<p class="small mut" style="margin:0 0 12px">Seus dados ficam <b>somente neste aparelho/navegador</b>. Exporte um backup de vez em quando e use-o para levar tudo para outro aparelho.</p>
        <div class="row"><button class="btn" data-a="export">${EQ.icon('dl','')} Exportar</button>
        <label class="btn" style="cursor:pointer">Importar<input type="file" accept="application/json,.json" data-c="import" hidden></label></div>
        <p class="tiny mono mut" style="margin:12px 0 0">Uso: ~${usage()} KB de ~5000 KB${EQ.memOnly()?' · atenção: armazenamento bloqueado, dados não serão salvos':''}</p>`)}
      ${EQ.panel('Resumo dos dados',count.map(([k,v])=>`<div class="todo"><span class="t">${k}</span><b class="mono" style="color:var(--g)">${v}</b></div>`).join(''))}
    </div>
    <div class="mt">${EQ.panel('Zona de risco',`<p class="small mut" style="margin:0 0 12px">Apaga tudo permanentemente deste aparelho. Exporte um backup antes.</p><button class="btn danger" data-a="reset">Apagar todos os dados</button>`)}</div>
    <p class="tiny mut mt" style="text-align:center">Equilíbrio Produtivo · v${EQ.ver}</p>`;
  },
  act:{
    export(){EQ.exportData();EQ.toast('Backup exportado')},
    async install(){const e=EQ.installEvt;if(!e)return;e.prompt();await e.userChoice;EQ.installEvt=null;EQ.rerender()},
    async reset(){if(await EQ.confirm('Apagar todos os dados deste aparelho? Isso não pode ser desfeito.','Apagar tudo')){
      EQ.S=EQ.def();EQ.save();EQ.toast('Dados apagados');EQ.rerender()}}
  },
  chg:{
    name(el){EQ.S.profile.name=el.value.trim();EQ.save();EQ.toast('Nome salvo')},
    async import(el){const f=el.files[0];if(!f)return;if(await EQ.importData(f)){EQ.toast('Backup importado');EQ.rerender()}el.value=''}
  }
});
})();
