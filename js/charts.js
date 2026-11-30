/* ============ CHARTS: SVG feito à mão (sem libs, funciona offline) ============ */
(function(){
'use strict';
const EQ=window.EQ,esc=EQ.esc;
let uidn=0;

EQ.lineChart=function(pts,{max=100,min=0,unit='',h=220,ticks=4,label=''}={}){
  const W=600,H=h,L=36,R=12,T=14,B=28,iw=W-L-R,ih=H-T-B,n=pts.length,gid='ag'+(++uidn);
  const X=i=>L+(n<=1?iw/2:i/(n-1)*iw),Y=v=>T+ih-(v-min)/(max-min||1)*ih;
  let g='';
  for(let i=0;i<=ticks;i++){const v=min+(max-min)*i/ticks,y=Y(v);
    g+=`<line class="gl" x1="${L}" x2="${W-R}" y1="${y}" y2="${y}"/><text x="${L-6}" y="${y+4}" text-anchor="end">${Math.round(v*10)/10}</text>`}
  const step=Math.ceil(n/8);let xl='';
  pts.forEach((p,i)=>{if(i%step===0||i===n-1)xl+=`<text x="${X(i)}" y="${H-8}" text-anchor="middle">${esc(p.l)}</text>`});
  let segs=[],cur=[];
  pts.forEach((p,i)=>{if(p.v==null){if(cur.length)segs.push(cur);cur=[]}else cur.push([X(i),Y(p.v)])});
  if(cur.length)segs.push(cur);
  let paths='',area='';
  segs.forEach(s=>{
    if(s.length>1){
      paths+=`<polyline class="ln" points="${s.map(p=>p.join(',')).join(' ')}"/>`;
      area+=`<polygon class="ar" points="${s[0][0]},${T+ih} ${s.map(p=>p.join(',')).join(' ')} ${s[s.length-1][0]},${T+ih}"/>`;
    }
  });
  let dots='';
  pts.forEach((p,i)=>{if(p.v!=null)dots+=`<circle class="dt" cx="${X(i)}" cy="${Y(p.v)}" r="${n>20?2.6:3.6}"><title>${esc(p.l)}: ${Math.round(p.v*10)/10}${unit}</title></circle>`});
  if(!segs.length)g+=`<text x="${W/2}" y="${H/2}" text-anchor="middle" style="font-size:13px">sem dados no período</text>`;
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#35f08c" stop-opacity=".35"/><stop offset="1" stop-color="#35f08c" stop-opacity="0"/></linearGradient></defs>
  <style>#${gid}-s .ar{fill:url(#${gid})}</style><g id="${gid}-s">${g}${area}${paths}${dots}${xl}</g></svg>`;
};

EQ.barChart=function(pts,{max,unit='',h=200,ticks=4,label=''}={}){
  const W=600,H=h,L=36,R=12,T=14,B=28,iw=W-L-R,ih=H-T-B,n=pts.length;
  const mx=max||Math.max(1,...pts.map(p=>p.v||0))*1.15,bw=iw/n;
  let g='';
  for(let i=0;i<=ticks;i++){const v=mx*i/ticks,y=T+ih-ih*i/ticks;
    g+=`<line class="gl" x1="${L}" x2="${W-R}" y1="${y}" y2="${y}"/><text x="${L-6}" y="${y+4}" text-anchor="end">${Math.round(v*10)/10}</text>`}
  const step=Math.ceil(n/10);let b='';
  pts.forEach((p,i)=>{
    const v=p.v||0,bh=v/mx*ih,x=L+i*bw+bw*.18,w=bw*.64;
    if(v>0)b+=`<rect class="bg-bar" x="${x}" y="${T+ih-bh}" width="${w}" height="${bh}"><title>${esc(p.l)}: ${Math.round(v*10)/10}${unit}</title></rect>`;
    else b+=`<rect x="${x}" y="${T+ih-2}" width="${w}" height="2" fill="rgba(0,255,156,.2)"/>`;
    if(i%step===0||i===n-1)b+=`<text x="${L+i*bw+bw/2}" y="${H-8}" text-anchor="middle">${esc(p.l)}</text>`;
  });
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">${g}${b}</svg>`;
};

/* anel de progresso limpo */
EQ.reactor=function(p,{label='',sub='',bare=false}={}){
  const r=72,c=2*Math.PI*r,v=p==null?0:EQ.clamp(p,0,100);
  const txt=bare?'':`<text y="${label?4:12}" text-anchor="middle" fill="#f1f4f1" style="font:700 40px Inter,system-ui,sans-serif;letter-spacing:-.02em">${p==null?'--':v}<tspan style="font-size:17px;fill:#8e9690;font-weight:500">${p==null?'':'%'}</tspan></text>
  ${label?`<text y="-30" text-anchor="middle" fill="#8e9690" style="font:500 12px Inter,system-ui,sans-serif">${esc(label)}</text>`:''}
  ${sub?`<text y="30" text-anchor="middle" fill="#8e9690" style="font:500 11.5px Inter,system-ui,sans-serif">${esc(sub)}</text>`:''}`;
  return `<svg class="ring" viewBox="-90 -90 180 180" role="img" aria-label="${esc(label)} ${p==null?'sem dados':v+'%'}" fill="none">
  <circle r="${r}" stroke="rgba(255,255,255,.08)" stroke-width="12"/>
  <circle r="${r}" stroke="#35f08c" stroke-width="12" stroke-linecap="round" stroke-dasharray="${c*v/100} ${c}" transform="rotate(-90)" style="transition:stroke-dasharray .8s"/>${txt}</svg>`;
};

/* heatmap estilo "contribuições" */
EQ.heat=function(fn,weeks=12){
  const t=EQ.today(),dow=EQ.pdate(t).getDay();
  const start=EQ.addDays(t,-(weeks-1)*7-dow);let h='';
  for(let i=0;i<weeks*7;i++){
    const k=EQ.addDays(start,i);
    if(k>t){h+=`<i class="fut" title="${k}"></i>`;continue}
    const v=fn(k);let c='';
    if(v!=null&&v>0)c=v>=100?'l4':v>=67?'l3':v>=34?'l2':'l1';
    h+=`<i class="${c}" title="${EQ.fmt(k,{day:'2-digit',month:'short'})}${v!=null?': '+Math.round(v)+'%':''}"></i>`;
  }
  return `<div class="heat" style="grid-template-columns:repeat(${weeks},1fr)">${h}</div>`;
};
})();
