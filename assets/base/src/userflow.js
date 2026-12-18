/* Modo "User flow": mostra o protótipo inteiro como um mapa de telas ligadas, ao vivo.
   Lê as mesmas telas e ligações que o protótipo usa e segue a tela aberta. O celular de verdade vai para o painel
   da direita: tocar nele navega o protótipo e o mapa acompanha; clicar numa tela do mapa abre essa tela no celular.

   const uf=UserFlow.monta({
     telas,          // {n:{n,nome,img,w,h,folha,ligas:[{para,el,espera,acao}]}}: o mesmo formato do rascunho
     inicio,         // número da tela inicial
     nome,           // nome do protótipo
     atual(),        // número da tela aberta agora
     caminho(),      // números das telas percorridas, em ordem
     abre(n),        // abre a tela n no protótipo
     celular,        // elemento do celular, que é levado para o painel no modo user flow
     escala(k),      // aplica a escala k ao celular
     volta(), recomeca(), ajusta()  // ações do protótipo; ajusta() devolve o tamanho normal ao sair
   });
   uf.marca()  // chame sempre que a tela mudar
   uf.modo(true|false) */
(function(){
const CSS=`
#uf-tg{position:fixed;right:16px;top:16px;z-index:60;display:flex;gap:2px;padding:3px;border-radius:20px;background:rgba(20,20,22,.88);backdrop-filter:blur(8px);box-shadow:0 4px 16px rgba(0,0,0,.18)}
#uf-tg button{height:32px;padding:0 14px;border:0;border-radius:16px;background:none;color:#B9B9C2;font:500 13px/1 system-ui,-apple-system,'Segoe UI',sans-serif;cursor:pointer;display:flex;align-items:center;gap:6px}
#uf-tg button[aria-pressed=true]{background:#fff;color:#111}
#uf-tg svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.8}
#uf{position:fixed;inset:0;z-index:50;background:#0C0C0E;color:#ECECF1;font:13px/18px system-ui,-apple-system,'Segoe UI',sans-serif;display:none;overflow:hidden}
#uf.on{display:block}body.uf-on{overflow:hidden}
#uf-top{position:absolute;left:0;right:0;top:0;height:56px;display:flex;align-items:center;gap:12px;padding:0 16px 0 20px;border-bottom:1px solid #1F1F24;background:#0F0F12;z-index:4}
#uf-top h1{font-size:14px;font-weight:600;white-space:nowrap;color:#fff}
#uf-crumb{flex:1;min-width:0;display:flex;align-items:center;gap:6px;overflow:hidden;white-space:nowrap;mask-image:linear-gradient(90deg,transparent 0,#000 24px);padding-left:24px}
#uf-top #uf-tg{position:static;transform:none;box-shadow:none;background:#1A1A1F;flex:none}#uf-top #uf-tg button{color:#9A9AA4}#uf-top #uf-tg button[aria-pressed=true]{background:#2E2E36;color:#fff}
#uf-crumb button{border:0;background:none;color:#8C8C96;font:inherit;font-size:12px;cursor:pointer;padding:2px 0}#uf-crumb button:last-of-type{color:#fff;font-weight:600}
#uf-crumb i{color:#4A4A52;font-style:normal}
.uf-b{height:30px;padding:0 12px;border:1px solid #2A2A31;border-radius:8px;background:#16161A;color:#D9D9E0;font:500 12px/1 system-ui,-apple-system,'Segoe UI',sans-serif;cursor:pointer;white-space:nowrap}
.uf-b:hover{background:#1E1E23}.uf-b.pri{background:#6D4AFF;border-color:#6D4AFF;color:#fff;letter-spacing:.04em;text-transform:uppercase;font-size:11px}
.uf-b[aria-pressed=true]{border-color:#6D4AFF;color:#fff}
#uf-vp{position:absolute;left:0;top:56px;bottom:0;right:420px;overflow:hidden;cursor:grab;touch-action:none;background-color:#0C0C0E;background-image:radial-gradient(#2A2A30 1.1px,transparent 1.2px)}
#uf-vp.g{cursor:grabbing}
#uf-w{position:absolute;left:0;top:0;transform-origin:0 0}
#uf-sv{position:absolute;left:0;top:0;overflow:visible;pointer-events:none}
#uf-sv path{fill:none;stroke:#5A5A63;stroke-width:1.4;opacity:.55;transition:opacity .2s,stroke .2s}
#uf-sv path.bk{stroke-dasharray:4 5;opacity:.25}#uf.semvolta #uf-sv path.bk,#uf.semvolta .uf-lb.bk{display:none}
#uf-sv path.lg{stroke:#F2F2F5;opacity:.95;stroke-width:1.8}
#uf-sv path.pc{stroke:#8B6BFF;opacity:1;stroke-width:2.6}
#uf-sv path.dm{opacity:.12}
.uf-n{position:absolute;width:180px;cursor:pointer;transition:opacity .2s}
.uf-n .tt{font-size:11px;line-height:14px;font-weight:600;color:#D8D8DE;margin-bottom:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:center}
.uf-n .tt b{color:#6E6E78;font-weight:500;margin-right:4px}
.uf-n .cd{position:relative;width:180px;border-radius:16px;overflow:hidden;background:#1A1A1F;box-shadow:0 0 0 1px #2A2A31,0 6px 20px rgba(0,0,0,.45);transition:box-shadow .2s,transform .2s}
.uf-n img{display:block;width:100%;height:100%;object-fit:cover;object-position:top}
.uf-n.fl .cd{box-shadow:0 0 0 1px #4C4C57,0 6px 20px rgba(0,0,0,.45);outline:1px dashed #6E6E78;outline-offset:4px}
.uf-n .tag{position:absolute;left:8px;top:8px;padding:2px 6px;border-radius:6px;background:rgba(12,12,14,.8);color:#C8C8D0;font-size:10px;line-height:14px}
.uf-n:hover .cd{box-shadow:0 0 0 2px #8C8C96,0 8px 24px rgba(0,0,0,.5)}
.uf-n.vi .cd{box-shadow:0 0 0 2px #5B45C9,0 6px 20px rgba(0,0,0,.45)}
.uf-n.at .cd{box-shadow:0 0 0 3px #8B6BFF,0 0 0 9px rgba(139,107,255,.22),0 10px 32px rgba(0,0,0,.6);transform:scale(1.03)}
.uf-n.at .tt{color:#fff}
.uf-n .aq{display:none;position:absolute;left:50%;bottom:-30px;transform:translateX(-50%);padding:3px 8px;border-radius:10px;background:#6D4AFF;color:#fff;font-size:10px;line-height:14px;font-weight:600;letter-spacing:.04em;white-space:nowrap}
.uf-n.at .aq{display:block}
.uf-n.dm{opacity:.55}
.uf-n:focus-visible{outline:none}.uf-n:focus-visible .cd{box-shadow:0 0 0 3px #fff}
.uf-lb{position:absolute;transform:translate(-50%,-50%);padding:3px 8px;border-radius:8px;background:#1C1C21;border:1px solid #33333B;color:#E2E2E8;font-size:10px;line-height:14px;white-space:nowrap;pointer-events:none;max-width:220px;overflow:hidden;text-overflow:ellipsis}
.uf-lb.pc{border-color:#6D4AFF}
.uf-band{position:absolute;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#6E6E78}
#uf-pn{position:absolute;right:0;top:56px;bottom:0;width:420px;border-left:1px solid #1F1F24;background:#111114;display:flex;flex-direction:column}
#uf-ph{padding:16px 20px 8px}#uf-ph small{display:block;color:#7C7C86;font-size:11px;letter-spacing:.06em;text-transform:uppercase}#uf-ph h2{font-size:16px;line-height:22px;margin-top:2px;color:#fff}
#uf-cel{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:8px;overflow:hidden}
#uf-ac{display:flex;gap:8px;padding:0 20px 8px;justify-content:center}
#uf-sai{padding:4px 20px 16px;height:200px;flex:none;overflow:auto;border-top:1px solid #1F1F24}
#uf-sai h3{font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#7C7C86;margin:12px 0 6px;font-weight:600}
#uf-sai button{display:flex;width:100%;gap:8px;align-items:baseline;text-align:left;border:0;background:none;color:#D9D9E0;font:inherit;padding:5px 0;cursor:pointer}
#uf-sai button:hover span{color:#fff;text-decoration:underline}#uf-sai em{font-style:normal;color:#7C7C86;flex:none;max-width:45%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#uf-mm{position:absolute;left:16px;bottom:16px;width:220px;height:120px;border-radius:10px;background:rgba(18,18,22,.92);border:1px solid #26262C;overflow:hidden;cursor:pointer;z-index:2}
#uf-mm i{position:absolute;background:#3A3A42;border-radius:1px}#uf-mm i.at{background:#8B6BFF}#uf-mm i.vi{background:#5B45C9}
#uf-mm b{position:absolute;border:1px solid #8C8C96;border-radius:2px}
#uf-zm{position:absolute;right:436px;bottom:16px;display:flex;gap:6px;z-index:2}
#uf-lg{position:absolute;left:252px;bottom:16px;display:flex;gap:14px;align-items:center;padding:8px 12px;border-radius:10px;background:rgba(18,18,22,.92);border:1px solid #26262C;color:#9A9AA4;font-size:11px;z-index:2}
#uf-lg span{display:inline-block;width:18px;border-top:2px solid #5A5A63;vertical-align:middle;margin-right:5px}
@media(max-width:900px){#uf-vp{right:0;bottom:46%}#uf-pn{left:0;width:auto;top:54%;border-left:0;border-top:1px solid #1F1F24}#uf-zm{right:16px;bottom:calc(46% + 16px)}#uf-mm,#uf-lg,#uf-sai{display:none}#uf-crumb{display:none}}
@media(prefers-reduced-motion:reduce){#uf *{transition:none!important}}`;
const IC={proto:'<svg viewBox="0 0 16 16"><rect x="4.5" y="1.5" width="7" height="13" rx="1.8"/></svg>',flow:'<svg viewBox="0 0 16 16"><rect x="1.5" y="2" width="4" height="5" rx="1"/><rect x="10.5" y="9" width="4" height="5" rx="1"/><path d="M5.5 4.5h2.5a1.5 1.5 0 0 1 1.5 1.5v3.5a1.5 1.5 0 0 0 1 1.4"/></svg>'};
const NW=180,GX=150,GY=110,RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const curto=s=>String(s).replace(/^(Button Icon|Button|Input Code Group|Input|Action Buttons|Keyboard|Primary|List Item)\s*[\/"]?\s*/,'').replace(/"$/,'').replace(/^tela toda$/,'automático');

function monta(o){
  const T=o.telas,ids=Object.keys(T).map(Number).filter(n=>!isNaN(n));
  const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
  /* ---------- ligações: uma por par de telas ---------- */
  const E=new Map();
  for(const n of ids)for(const l of T[n].ligas||[]){if(typeof l.para!=='number'||!T[l.para]||l.para===n)continue;const k=n+'>'+l.para;const e=E.get(k)||{a:n,b:l.para,el:[],auto:0,l};if(l.espera)e.auto=l.espera;else e.el.push(curto(l.el));E.set(k,e);}
  const ED=[...E.values()];ED.forEach(e=>{e.el=[...new Set(e.el)];e.txt=(e.el.join(' · ')||'')+(e.auto?(e.el.length?' · ':'')+'auto '+(e.auto/1000)+'s':'');});
  const sai=n=>ED.filter(e=>e.a===n),chega=n=>ED.filter(e=>e.b===n);
  /* ---------- camadas: colunas pela distância desde o início; telas sem origem ficam em faixas abaixo ---------- */
  const col={},band={},bands=[];
  const bfs=(raiz,b,base)=>{const q=[raiz];col[raiz]=base;band[raiz]=b;const L=[raiz];while(q.length){const a=q.shift();for(const e of sai(a))if(col[e.b]===undefined){col[e.b]=col[a]+1;band[e.b]=b;q.push(e.b);L.push(e.b);}}return L;};
  bands.push(bfs(o.inicio,0,0));
  // tela sem origem: entra na coluna da tela de número anterior (variante dela no Figma), ou antes do destino
  const orfa=new Set();
  for(;;){const r=ids.filter(n=>col[n]===undefined).sort((a,b)=>a-b);if(!r.length)break;const n=r[0];orfa.add(n);
    const ant=ids.filter(m=>m<n&&col[m]!==undefined&&Math.floor(m/100)===Math.floor(n/100)).sort((a,b)=>b-a)[0];
    const alvo=sai(n).filter(e=>col[e.b]!==undefined).map(e=>col[e.b]-1);
    const c=ant!==undefined?col[ant]:alvo.length?Math.max(0,Math.min(...alvo)):0;
    bands[0].push(...bfs(n,0,c).filter(m=>m!==n||true));}
  bands.length=1;bands[0]=[...new Set(bands[0])];
  // folhas ficam logo abaixo da tela que as abre
  const alt=n=>{const t=T[n];return Math.round(NW*Math.min(812,t.folha?t.h:Math.min(t.h,(o.altura||812)))/t.w);};
  const pos={};let topo=40,maxX=0;
  bands.forEach((L,b)=>{
    const cols={};L.forEach(n=>(cols[col[n]]??=[]).push(n));
    const C=Object.keys(cols).map(Number).sort((a,b)=>a-b),row={};
    for(let it=0;it<3;it++)for(const c of C){const bc=n=>{const p=chega(n).filter(e=>row[e.a]!==undefined&&col[e.a]<c&&band[e.a]===b);return p.length?p.reduce((s,e)=>s+row[e.a],0)/p.length:(row[n]??1e3+n);};
      cols[c].sort((x,y)=>(T[x].folha?1:0)-(T[y].folha?1:0)||bc(x)-bc(y)||x-y);cols[c].forEach((n,i)=>row[n]=i);}
    let fundo=topo;
    for(const c of C){let y=topo;for(const n of cols[c]){pos[n]={x:40+c*(NW+GX),y,h:alt(n)};y+=alt(n)+GY+20;maxX=Math.max(maxX,40+c*(NW+GX)+NW);}fundo=Math.max(fundo,y);}
    bands[b]={L,y:topo};topo=fundo+60;});
  const WW=maxX+120,WH=topo+40;
  /* ---------- DOM ---------- */
  const tg=document.createElement('div');tg.id='uf-tg';tg.setAttribute('role','group');tg.setAttribute('aria-label','Visualização');
  tg.innerHTML=`<button data-m="0" aria-pressed="true">${IC.proto}Protótipo</button><button data-m="1" aria-pressed="false">${IC.flow}User flow</button>`;
  const R=document.createElement('div');R.id='uf';R.className='semvolta';R.setAttribute('aria-label','User flow do protótipo');
  R.innerHTML=`<div id="uf-top"><h1>${esc(o.nome||'Protótipo')}</h1><nav id="uf-crumb" aria-label="Caminho percorrido"></nav>
   <button class="uf-b" id="uf-bk" aria-pressed="false">Mostrar voltas</button><button class="uf-b pri" id="uf-pc">Ver caminho</button></div>
   <div id="uf-vp"><div id="uf-w"><svg id="uf-sv"></svg></div></div>
   <div id="uf-mm" aria-hidden="true"></div>
   <div id="uf-lg"><span style="border-color:#8B6BFF"></span>seu caminho<span style="border-color:#F2F2F5;margin-left:8px"></span>saídas da tela atual<span style="border-top-style:dashed;margin-left:8px"></span>voltas</div>
   <div id="uf-zm"><button class="uf-b" data-z="-" aria-label="Menos zoom">−</button><button class="uf-b" data-z="+" aria-label="Mais zoom">+</button><button class="uf-b" data-z="fit">Ver tudo</button><button class="uf-b" data-z="at">Tela atual</button></div>
   <aside id="uf-pn"><div id="uf-ph"><small>Tela atual</small><h2 id="uf-nm"></h2></div><div id="uf-cel"></div>
   <div id="uf-ac"><button class="uf-b" id="uf-vo">Voltar</button><button class="uf-b" id="uf-re">Recomeçar</button></div><div id="uf-sai"></div></aside>`;
  document.body.append(R,tg);
  const $=s=>R.querySelector(s),vp=$('#uf-vp'),w=$('#uf-w'),sv=$('#uf-sv'),mm=$('#uf-mm');
  sv.setAttribute('width',WW);sv.setAttribute('height',WH);w.style.width=WW+'px';w.style.height=WH+'px';
  bands.forEach((b,i)=>{if(!i)return;const d=document.createElement('div');d.className='uf-band';d.textContent='Sem tela de origem no Figma';const x0=Math.min(...b.L.map(n=>pos[n].x));d.style.left=x0+'px';d.style.top=(b.y-34)+'px';w.append(d);});
  const NO={};
  for(const n of ids){const t=T[n],p=pos[n],d=document.createElement('div');d.className='uf-n'+(t.folha?' fl':'');d.tabIndex=0;d.setAttribute('role','button');d.style.left=p.x+'px';d.style.top=(p.y-20)+'px';
    d.setAttribute('aria-label','Abrir tela '+n+': '+t.nome);
    d.innerHTML=`<div class="tt"><b>${n}</b>${esc(t.nome)}</div><div class="cd" style="height:${p.h}px">${t.img?`<img alt="" loading="lazy" decoding="async" src="${t.img}">`:`<div style="display:grid;place-content:center;height:100%;padding:16px;text-align:center;color:#8C8C96;font-size:14px;line-height:20px">${esc(t.nome)}</div>`}${t.folha?'<span class="tag">folha</span>':orfa.has(n)?'<span class="tag" title="Nenhuma ligação do Figma chega a esta tela">sem origem</span>':''}</div><span class="aq">Você está aqui</span>`;
    d.addEventListener('click',()=>{if(arrastou)return;o.abre(n);});d.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();o.abre(n);}});
    w.append(d);NO[n]=d;}
  const NS='http://www.w3.org/2000/svg';
  for(const e of ED){const a=pos[e.a],b=pos[e.b],p=document.createElementNS(NS,'path');let d,mx,my;
    const fw=col[e.b]>col[e.a]||(col[e.b]===col[e.a]&&band[e.b]===band[e.a]&&b.y>a.y);
    if(col[e.b]>col[e.a]){const sx=a.x+NW,sy=a.y+Math.min(a.h,300)/2,ex=b.x,ey=b.y+Math.min(b.h,300)/2,dx=Math.max(50,(ex-sx)/2);d=`M${sx} ${sy}C${sx+dx} ${sy} ${ex-dx} ${ey} ${ex} ${ey}`;mx=(sx+ex)/2;my=(sy+ey)/2;}
    else if(col[e.b]===col[e.a]){const dn=b.y>a.y,x=a.x+NW/2+(dn?-24:24),sy=dn?a.y+a.h:a.y-22,ey=dn?b.y-22:b.y+b.h;d=`M${x} ${sy}C${x} ${(sy+ey)/2} ${x} ${(sy+ey)/2} ${x} ${ey}`;mx=x;my=(sy+ey)/2;}
    else{const sx=a.x+NW*.3,sy=a.y-24,ex=b.x+NW*.7,ey=b.y-24,up=Math.min(sy,ey)-60-Math.abs(sx-ex)*.06;d=`M${sx} ${sy}C${sx} ${up} ${ex} ${up} ${ex} ${ey}`;mx=(sx+ex)/2;my=up+15;}
    p.setAttribute('d',d);p.setAttribute('marker-end','url(#uf-ar)');if(!fw)p.classList.add('bk');sv.append(p);e.p=p;e.m=[mx,my];e.fw=fw;}
  const df=document.createElementNS(NS,'defs');df.innerHTML='<marker id="uf-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1L9 5L0 9z" fill="#9A9AA4" stroke="none"/></marker>';sv.prepend(df);
  const LB=document.createElement('div');w.append(LB);
  // minimapa
  const mk=Math.min(220/WW,120/WH),MI={};for(const n of ids){const i=document.createElement('i'),p=pos[n];Object.assign(i.style,{left:p.x*mk+'px',top:p.y*mk+'px',width:Math.max(2,NW*mk)+'px',height:Math.max(3,p.h*mk)+'px'});mm.append(i);MI[n]=i;}
  const mv=document.createElement('b');mm.append(mv);
  /* ---------- câmera ---------- */
  let s=.6,tx=0,ty=0,anim=0;
  const ap=()=>{w.style.transform=`translate(${tx}px,${ty}px) scale(${s})`;const g=24*s;vp.style.backgroundSize=g+'px '+g+'px';vp.style.backgroundPosition=tx+'px '+ty+'px';
    const r=vp.getBoundingClientRect();Object.assign(mv.style,{left:-tx/s*mk+'px',top:-ty/s*mk+'px',width:r.width/s*mk+'px',height:r.height/s*mk+'px'});};
  const vai=(ns,nx,ny,ms=480)=>{cancelAnimationFrame(anim);if(RM||!ms){s=ns;tx=nx;ty=ny;return ap();}const s0=s,x0=tx,y0=ty,t0=performance.now();
    const f=t=>{const k=Math.min(1,(t-t0)/ms),e=1-Math.pow(1-k,3);s=s0+(ns-s0)*e;tx=x0+(nx-x0)*e;ty=y0+(ny-y0)*e;ap();if(k<1)anim=requestAnimationFrame(f);};anim=requestAnimationFrame(f);};
  const enquadra=(L,ms,max=1)=>{if(!L.length)return;const r=vp.getBoundingClientRect(),x0=Math.min(...L.map(n=>pos[n].x))-60,y0=Math.min(...L.map(n=>pos[n].y))-90,x1=Math.max(...L.map(n=>pos[n].x+NW))+60,y1=Math.max(...L.map(n=>pos[n].y+pos[n].h))+70;
    const ns=Math.min(max,r.width/(x1-x0),r.height/(y1-y0));vai(ns,(r.width-(x1-x0)*ns)/2-x0*ns,(r.height-(y1-y0)*ns)/2-y0*ns,ms);};
  const centra=(n,ms)=>{const r=vp.getBoundingClientRect(),p=pos[n],ns=Math.max(s,.55);vai(ns,r.width/2-(p.x+NW/2)*ns,r.height/2-(p.y+Math.min(p.h,400)/2)*ns,ms);};
  const zoom=(f,cx,cy)=>{const r=vp.getBoundingClientRect();cx??=r.width/2;cy??=r.height/2;const ns=Math.min(1.6,Math.max(.08,s*f));tx=cx-(cx-tx)*ns/s;ty=cy-(cy-ty)*ns/s;s=ns;ap();};
  vp.addEventListener('wheel',e=>{e.preventDefault();cancelAnimationFrame(anim);const r=vp.getBoundingClientRect();if(e.ctrlKey||e.metaKey)zoom(Math.exp(-e.deltaY*.01),e.clientX-r.left,e.clientY-r.top);else if(Math.abs(e.deltaX)>0&&!e.shiftKey||e.deltaMode===0&&Math.abs(e.deltaY)<40&&e.deltaY%1!==0){tx-=e.deltaX;ty-=e.deltaY;ap();}else zoom(Math.exp(-e.deltaY*.0018),e.clientX-r.left,e.clientY-r.top);},{passive:false});
  const pts=new Map();let arrastou=false,pd=0,mov=0;
  vp.addEventListener('pointerdown',e=>{pts.set(e.pointerId,[e.clientX,e.clientY]);mov=0;arrastou=false;pd=0;cancelAnimationFrame(anim);});
  addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const q=pts.get(e.pointerId);
    if(pts.size===1){const dx=e.clientX-q[0],dy=e.clientY-q[1];mov+=Math.abs(dx)+Math.abs(dy);if(mov>5){arrastou=true;vp.classList.add('g');tx+=dx;ty+=dy;ap();}}
    else{pts.set(e.pointerId,[e.clientX,e.clientY]);const [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),r=vp.getBoundingClientRect();if(pd)zoom(d/pd,(a[0]+b[0])/2-r.left,(a[1]+b[1])/2-r.top);pd=d;arrastou=true;}
    pts.set(e.pointerId,[e.clientX,e.clientY]);});
  const solta=e=>{pts.delete(e.pointerId);vp.classList.remove('g');setTimeout(()=>{if(!pts.size)arrastou=false;},0);};
  addEventListener('pointerup',solta);addEventListener('pointercancel',solta);
  mm.addEventListener('click',e=>{const r=mm.getBoundingClientRect(),v=vp.getBoundingClientRect();vai(s,v.width/2-(e.clientX-r.left)/mk*s,v.height/2-(e.clientY-r.top)/mk*s,300);});
  R.querySelector('#uf-zm').addEventListener('click',e=>{const z=e.target.closest('button')?.dataset.z;if(z==='+')zoom(1.25);else if(z==='-')zoom(.8);else if(z==='fit')enquadra(ids,450,.7);else if(z==='at')centra(o.atual(),450);});
  $('#uf-bk').onclick=e=>{const on=R.classList.toggle('semvolta');e.currentTarget.setAttribute('aria-pressed',!on);};
  $('#uf-pc').onclick=()=>enquadra([...new Set(o.caminho())],500,.9);
  $('#uf-vo').onclick=()=>o.volta();$('#uf-re').onclick=()=>o.recomeca();
  /* ---------- estado ---------- */
  let ligado=false,ultimo=null;
  function marca(){
    if(!ligado)return;const at=o.atual(),cam=o.caminho(),vis=new Set(cam),par=new Set();for(let i=1;i<cam.length;i++)par.add(cam[i-1]+'>'+cam[i]);
    const viz=new Set([at]);ED.forEach(e=>{if(e.a===at)viz.add(e.b);});
    for(const n of ids){NO[n].classList.toggle('at',n===at);NO[n].classList.toggle('vi',vis.has(n)&&n!==at);NO[n].classList.toggle('dm',!viz.has(n)&&!vis.has(n));MI[n].className=n===at?'at':vis.has(n)?'vi':'';}
    LB.replaceChildren();
    for(const e of ED){const pc=par.has(e.a+'>'+e.b),lg=e.a===at;e.p.classList.toggle('pc',pc);e.p.classList.toggle('lg',lg&&!pc);e.p.classList.toggle('dm',!pc&&!lg);
      if(lg&&e.txt){const l=document.createElement('span');l.className='uf-lb'+(pc?' pc':'')+(e.fw?'':' bk');l.textContent=e.txt;l.style.left=e.m[0]+'px';l.style.top=e.m[1]+'px';LB.append(l);}}
    LB.className='';LB.style.cssText='position:absolute;left:0;top:0';
    $('#uf-nm').textContent=at+' · '+T[at].nome;
    const cr=$('#uf-crumb');cr.replaceChildren();cam.slice(-7).forEach((n,i,a)=>{const b=document.createElement('button');b.textContent=T[n].nome;b.title=n+' · '+T[n].nome;b.onclick=()=>centra(n,400);cr.append(b);if(i<a.length-1){const x=document.createElement('i');x.textContent='›';cr.append(x);}});
    const S=$('#uf-sai'),lig=(T[at].ligas||[]);
    S.innerHTML='<h3>Para onde dá para ir</h3>';
    lig.forEach(l=>{const b=document.createElement('button'),dest=typeof l.para==='number'&&T[l.para]?l.para+' · '+T[l.para].nome:l.para==='fecha'?'fecha a folha':l.para==='volta'?'volta':'fora do protótipo';
      b.innerHTML=`<em></em><span></span>`;b.firstChild.textContent=l.espera?'auto '+l.espera/1000+'s':curto(l.el);b.lastChild.textContent='→ '+dest;
      if(typeof l.para==='number'&&T[l.para])b.onclick=()=>o.abre(l.para);else b.disabled=true;S.append(b);});
    if(!lig.length)S.insertAdjacentHTML('beforeend','<p style="color:#7C7C86">Esta tela não leva a lugar nenhum.</p>');
    if(at!==ultimo){ultimo=at;centra(at,ultimo===null?0:520);}
  }
  function celular(){o.escala(.05);const c=$('#uf-cel'),r=c.getBoundingClientRect(),[W,H]=o.tamanho;o.escala(Math.max(.2,Math.min((r.width-16)/(W+24),(r.height-16)/(H+24),1)));}
  let casa=null;
  function modo(on){if(on===ligado)return;ligado=on;R.classList.toggle('on',on);document.body.classList.toggle('uf-on',on);
    tg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.m==='1')===on));
    if(on){$('#uf-top').insertBefore(tg,$('#uf-crumb'));casa={p:o.celular.parentNode,n:o.celular.nextSibling};$('#uf-cel').append(o.celular);ultimo=null;ap();marca();celular();}
    else{document.body.append(tg);casa.p.insertBefore(o.celular,casa.n);o.ajusta();}
    try{localStorage.setItem('uf-modo',on?'1':'0');}catch{}}
  tg.addEventListener('click',e=>{const b=e.target.closest('button');if(b)modo(b.dataset.m==='1');});
  addEventListener('resize',()=>{if(ligado){celular();ap();}});
  addEventListener('keydown',e=>{if(e.key.toLowerCase()==='u'&&!e.metaKey&&!e.ctrlKey&&!/input|textarea|select/i.test(e.target.tagName))modo(!ligado);},true);
  try{if(localStorage.getItem('uf-modo')==='1'||location.search.includes('userflow'))setTimeout(()=>modo(true));}catch{}
  return{marca,modo,get ligado(){return ligado;}};
}
window.UserFlow={monta};
})();
