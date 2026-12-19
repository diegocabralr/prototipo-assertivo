/* Camada de métricas do protótipo (Mapa de métricas do Figma → eventos do GA4).
   - Dados: _met-dados.js (gerado por tools/metricas-gerar.mjs) e _met-mapa.js (tela do protótipo → screen_name).
   - Etiquetas sobre os elementos que disparam evento, screen_view no topo da tela, console no estilo DebugView (aba Métricas do painel).
   - track() é o ponto único de saída. MET.destino fica vazio: nada é enviado. Para ligar o GA4 depois:
       MET.destino=(nome,params)=>gtag('event',nome,params);                (propriedade de teste, nunca a de produção)
   - Sitemap (user flow): contagem de eventos em cada tela e o evento em cada seta, só com as métricas ligadas. */
(()=>{ // escopo próprio: funções daqui não vazam para o global
const LS=PROJETO.id+'-met',D=MET_DADOS,MAPA=MET_MAPA,ALIAS=MET_ALIAS;
const ST={on:false,log:[],feitos:new Set(),vistos:new Set(),semFolha:new Set(),q:''};
try{ST.on=!!JSON.parse(localStorage.getItem(LS)||'{}').on;}catch{}
const salva=()=>{try{localStorage.setItem(LS,JSON.stringify({on:ST.on}));}catch{}};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const slug=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const SLUG=/^[a-z0-9][a-z0-9._-]*$/;

/* ---------- Dados ---------- */
const snDe=s=>{if(!s)return null;const m=MAPA[s.n];return typeof m==='function'?m(s.p||{}):m||null;};
const suf=(c,sn)=>c.id.startsWith(sn+'_')?c.id.slice(sn.length+1):c.id;
const nEventos=sn=>{const t=D[sn];return t?1+t.cliques.length+t.jornada.length:0;};   // 1 = screen_view
const telaDoFigma=n=>{const f=typeof FIGMA!=='undefined'?FIGMA[n]:null;return Array.isArray(f)?(Array.isArray(f[0])?f.at(-1)[0]:f[0]):f?.telas&&typeof f.telas!=='function'?f.telas.at(-1)?.[0]:null;};
const snDoFigma=n=>{const v=telaDoFigma(n);return v?MAPA[v]||null:null;};

/* ---------- Parâmetros ---------- */
// Valor que o protótipo sabe: literal único, ou opção escolhida pelo toque. O resto aparece como a lista do mapa.
function valor(v,ctx={}){
  if(!Array.isArray(v))return{t:String(v),ok:true};
  if(v.length===1)return SLUG.test(v[0])?{t:v[0],ok:true}:{t:'‹'+v[0]+'›',ok:false};
  const h=v.find(x=>x===ctx.slug||x===ctx.v);return h?{t:h,ok:true}:{t:'['+v.join(' | ')+']',ok:false};
}
const params=(o,ctx)=>Object.entries(o||{}).map(([k,v])=>({k,...valor(v,ctx)}));

/* ---------- Ponto único de saída ---------- */
const CONT=new Map();   // screen_name → quantas vezes o screen_view disparou nesta sessão (usado pelo funil)
let seq=0;
function track(nome,ps,meta={}){
  const e={i:++seq,t:Date.now(),nome,sn:meta.sn||null,params:ps||[],tipo:meta.tipo||'',id:meta.id||null};
  ST.log.unshift(e);if(ST.log.length>150)ST.log.length=150;
  if(e.id)ST.feitos.add(e.id);
  if(e.tipo==='view'&&e.sn)CONT.set(e.sn,(CONT.get(e.sn)||0)+1);
  if(typeof MET.destino==='function'){try{MET.destino(nome,Object.fromEntries(e.params.map(p=>[p.k,p.t])));}catch(x){console.warn('MET.destino:',x);}}
  pisca(e);agenda();return e;
}
const MET={track,dados:D,mapa:MAPA,destino:null,snDe,snDoFigma,nEventos,casa:(b,sn)=>casa(b,sn),cont:CONT,secoes:[],aoClicar:null,aoMarcarMapa:null,redesenha:()=>agenda(),
  liga:on=>{ST.on=on;salva();aplica();agenda();},ligado:()=>ST.on,log:()=>ST.log.slice()};
window.MET=MET;

/* ---------- screen_view ---------- */
let ultima='';
/* Sheets: o mapa tem telas próprias para elas (nome com “(sheet)”). A folha aberta é reconhecida pelo título e dispara o screen_view dela. */
let folha=null,folhaEl=null;
const FOLHAS=Object.values(D).filter(t=>!Object.values(MAPA).includes(t.sn)&&!/^tour_/.test(t.sn)).map(t=>({sn:t.sn,k:slug(String(t.nome).replace(/\(sheet\)/i,''))})).filter(f=>f.k.length>=6);
const tituloFolha=el=>{const h=$('.shc h1,.shc h2,.shc h3,.shc .tt,.shc b',el);return h?slug(h.textContent):'';};
function folhaSn(k,base){
  if(!k)return null;if(typeof MET_FOLHAS!=='undefined'&&MET_FOLHAS[k]&&D[MET_FOLHAS[k]])return MET_FOLHAS[k];const c=FOLHAS.filter(f=>f.k===k||(Math.min(f.k.length,k.length)>=10&&(f.k.startsWith(k)||k.startsWith(f.k))));
  const dom=String(base||'').split('_')[0];return (c.find(f=>f.sn.startsWith(dom+'_'))||c[0]||{}).sn||null;
}
function vistaFolha(){
  const el=typeof SH!=='undefined'&&SH?SH.el:null;if(el===folhaEl)return;
  const antes=folha;folhaEl=el;folha=null;
  if(el){const base=snDe(stack.at(-1)),k=tituloFolha(el),sn=folhaSn(k,base);
    if(k&&!sn)ST.semFolha.add(k);
    if(sn){folha={sn,el};atual={s:stack.at(-1),sn,folha:true};ST.q='';emiteView(sn,{estado:'folha'});}}
  else if(antes){const sn=snDe(stack.at(-1));atual={s:stack.at(-1),sn};if(sn&&D[sn])marcaTopo(sn,[{k:'screen_name',t:sn,ok:true}]);agenda();}
}
function emiteView(sn,o={}){
  const t=D[sn],v=t.views[0]||{params:{}};
  const ps=[{k:'screen_name',t:sn,ok:true},...(t.journey?[{k:'journey',t:t.journey,ok:true}]:[]),...params(v.params)];
  track('screen_view',ps,{sn,tipo:'view',id:sn+'#view'});
  t.jornada.filter(j=>!j.apos).forEach(j=>track(j.ev,[{k:'screen_name',t:sn,ok:true},...params(j.params)],{sn,tipo:'jornada',id:sn+'#'+j.ev}));
  marcaTopo(sn,ps);
}
function vista(){
  vistaFolha();if(folha)return;
  const s=stack.at(-1),sn=snDe(s);if(!s)return;
  const chave=s.n+'|'+JSON.stringify(s.p||{})+'|'+stack.length;if(chave===ultima)return;ultima=chave;
  atual={s,sn};ST.q='';
  if(!sn||!D[sn]){marcaTopo(null);agenda();return;}
  emiteView(sn);
}
let atual={s:null,sn:null};

/* ---------- Etiquetas sobre os elementos ---------- */
const SEM={tipos:'botao|icone|link|card|aba|filtro|campo|item-lista'};
const interativos=el=>$$('[data-a]:not([data-a=nd])',el).filter(b=>b.offsetWidth>6&&b.offsetHeight>6&&!b.closest('[inert]')&&!b.closest('.met-ign'));
const toks=s=>String(s||'').split('-').filter(Boolean);
const camel=a=>{const w=String(a).replace(/([a-z0-9])([A-Z])/g,'$1 $2').toLowerCase().split(' ').filter(Boolean);if(w.length>1&&w[0].length<=3)w.shift();return w;};
const pref=(x,y)=>x.length>=3&&y.length>=3&&(y.startsWith(x)||x.startsWith(y));
function casa(b,sn){
  const t=D[sn];if(!t)return null;const a=b.dataset.a;
  const txt=slug(b.getAttribute('aria-label')||b.textContent||'');
  const por=f=>t.cliques.find(c=>f(suf(c,sn),c));
  const al=ALIAS[sn]?.[a+'|'+b.dataset.v]||ALIAS[sn]?.[a];if(al){const e=por(s=>s===al);if(e)return e;}
  if(a==='aba')return por(s=>s==='barra-inferior')||null;
  if(a==='back'||a==='fecha'||a==='close'||a==='sheetClose')return por(s=>s==='voltar')||por(s=>s==='fechar')||null;
  if(txt){const e=por(s=>s===txt);if(e)return e;}
  // pontua cada clique: palavras da ação (camelCase) e do texto do botão que aparecem no id do evento
  const wa=camel(a),wt=toks(txt).slice(0,6);let melhor=null,pt=0;
  for(const c of t.cliques){const S=toks(suf(c,sn));let p=0;
    wa.forEach(w=>{if(S.some(x=>pref(w,x)))p+=1.5;});wt.forEach(w=>{if(S.includes(w))p+=1;});
    p-=S.length*.05;if(p>pt+1e-9){pt=p;melhor=c;}}
  return pt>=1.4?melhor:null;
}
function ctxClique(b){return{slug:slug(b.getAttribute('aria-label')||b.textContent||''),v:b.dataset.v};}
const nomeEv=c=>c?c.tipo+' · '+suf(c,atual.sn):'';
let OV=null;
function overlay(){if(OV&&OV.isConnected)return OV;OV=document.createElement('div');OV.id='met-ov';OV.setAttribute('aria-hidden','true');scr.append(OV);return OV;}
let chips=new Map();
function quadro(){
  raf=0;if(!ST.on){if(OV)OV.replaceChildren();chips.clear();return;}
  const s=stack.at(-1),sn=folha?folha.sn:snDe(s),o=overlay(),q=scr.getBoundingClientRect(),fe=new Set();
  const topo=document.getElementById('met-sv');
  if(!s||!sn||!D[sn]){o.replaceChildren();chips.clear();return;}
  const els=interativos(folha?folha.el:s.el).slice(0,90),vistos=new Set();
  els.forEach((b,i)=>{
    const c=casa(b,sn),r=b.getBoundingClientRect(),x=(r.left-q.left)/K,y=(r.top-q.top)/K;
    if(r.bottom<q.top||r.top>q.bottom)return;
    const cx=r.left+r.width/2,cy=Math.min(r.bottom-2,Math.max(r.top+2,r.top+r.height/2)),top=document.elementFromPoint(cx,cy);
    if(top&&!b.contains(top)&&!top.contains(b)&&!top.closest('#met-ov'))return;
    const key=(c?c.id:'?'+i);let ch=chips.get(b);
    if(!ch){ch=document.createElement('i');ch.className='met-ch';chips.set(b,ch);o.append(ch);}
    const rot=c?nomeEv(c):'sem evento';
    if(ch.dataset.r!==rot){ch.dataset.r=rot;ch.textContent=rot;}
    ch.classList.toggle('sem',!c);ch.classList.toggle('feito',!!c&&ST.feitos.has(c.id));
    ch.style.transform=`translate(${Math.max(2,Math.min(LW-60,x))}px,${Math.max(2,y-9)}px)`;
    b.classList.add('met-el');b.classList.toggle('met-sem',!c);b.dataset.metId=c?c.id:'';vistos.add(b);
  });
  for(const [b,ch] of chips)if(!vistos.has(b)){ch.remove();chips.delete(b);b.classList?.remove('met-el','met-sem');}
  atual.visiveis=new Set([...vistos].map(b=>b.dataset.metId).filter(Boolean));
  atual.semEvento=[...vistos].filter(b=>!b.dataset.metId).map(b=>(b.getAttribute('aria-label')||b.textContent||b.dataset.a).trim().replace(/\s+/g,' ').slice(0,40));
  raf=requestAnimationFrame(quadro);
}
let raf=0;
function aplica(){document.body.classList.toggle('met-on',ST.on);
  if(ST.on){if(!raf)raf=requestAnimationFrame(quadro);ultima='';vista();}
  else{cancelAnimationFrame(raf);raf=0;if(OV)OV.replaceChildren();chips.clear();$$('.met-el').forEach(b=>b.classList.remove('met-el','met-sem'));}
  ufMarca();}

/* ---------- screen_view no topo ---------- */
function marcaTopo(sn,ps){
  let b=document.getElementById('met-sv');if(!b){b=document.createElement('div');b.id='met-sv';b.setAttribute('aria-hidden','true');scr.append(b);}
  b.innerHTML=sn?`<b>screen_view</b> ${esc(sn)}${ps?.length>1?` <span>${esc(ps.filter(p=>p.k!=='screen_name').map(p=>p.k+'='+p.t).join(' · '))}</span>`:''}`:'<b>sem mapa</b> esta tela não está no Mapa de métricas';
  b.classList.toggle('sem',!sn);
}
function pisca(e){const b=document.getElementById('met-sv');if(!b||!ST.on)return;b.classList.remove('flash');void b.offsetWidth;b.classList.add('flash');}

/* ---------- Toque: dispara o evento ---------- */
scr.addEventListener('click',e=>{
  if(noclick)return;const b=e.target.closest('[data-a]');if(!b||b.dataset.a==='nd'||b.getAttribute('aria-disabled')==='true')return;
  const s=stack.at(-1),sn=folha&&b.closest('.sht')?folha.sn:snDe(s);if(!sn||!D[sn])return;const c=casa(b,sn);if(!c)return;
  const cx=ctxClique(b);
  track('select_content',[{k:'content_id',t:c.id,ok:true},{k:'content_type',t:c.tipo,ok:true},{k:'screen_name',t:sn,ok:true},...params(c.params,cx)],{sn,tipo:'clique',id:c.id});
  D[sn].jornada.filter(j=>j.apos===c.id).forEach(j=>track(j.ev,[{k:'screen_name',t:sn,ok:true},...params(j.params,cx)],{sn,tipo:'jornada',id:sn+'#'+j.ev}));
},true);
setInterval(vista,150);

/* ---------- Painel: aba Métricas ---------- */
const hora=t=>new Date(t).toLocaleTimeString('pt-BR',{hour12:false});
let tmr=0;function agenda(){if(tmr)return;tmr=setTimeout(()=>{tmr=0;if(window.PAINEL?.aberta()&&PAINEL.ESTADO.aba==='metricas'&&!PAINEL.ESTADO.q.trim())PAINEL.redesenha();},120);}
const stat=(c,sn)=>ST.feitos.has(c.id)?'feito':atual.visiveis?.has(c.id)?'vis':'prev';
const RT={feito:'disparado',vis:'na tela',prev:'previsto'};
function aba(ctx){
  const ui=PAINEL.ui,sn=atual.sn,t=sn&&D[sn];let h='';
  h+=ui.sw('on','Mostrar métricas no protótipo',ST.on,{sub:'Etiquetas nos elementos, screen_view no topo e contagem no user flow'});
  if(!t)h+=ui.vazio(atual.s?'Esta tela não está no Mapa de métricas.':'Abra uma tela para ver os eventos dela.');
  else{
    const prev=1+t.cliques.length+t.jornada.length,feitos=[...ST.feitos].filter(i=>i.startsWith(sn+'_')||i.startsWith(sn+'#')).length;
    const L=[`<div class="mt-l">${ui.chip('screen_view')}<span class="mt-id">${esc(sn)}</span><b>${ST.feitos.has(sn+'#view')?'disparado':'previsto'}</b></div>`];
    t.cliques.forEach(c=>L.push(`<div class="mt-l ${stat(c,sn)}">${ui.chip(c.tipo)}<span class="mt-id">${esc(suf(c,sn))}</span><b>${RT[stat(c,sn)]}</b></div>`));
    t.jornada.forEach(j=>L.push(`<div class="mt-l ${ST.feitos.has(sn+'#'+j.ev)?'feito':'prev'}">${ui.chip('jornada')}<span class="mt-id">${esc(j.ev)}</span><b>${ST.feitos.has(sn+'#'+j.ev)?'disparado':'previsto'}</b></div>`));
    const sem=ST.on&&atual.semEvento?.length?`<p class="mt-aviso"><b>No protótipo, sem evento no mapa (${atual.semEvento.length}):</b> ${esc([...new Set(atual.semEvento)].slice(0,8).join(' · '))}</p>`:'';
    const ocultos=ST.on&&atual.visiveis?t.cliques.filter(c=>!atual.visiveis.has(c.id)).length:null;
    h+=ui.sec('mt-tela','Tela atual',`<p class="mt-res">${esc(t.nome)} · ${feitos} de ${prev} eventos disparados nesta sessão${ocultos?` · ${ocultos} previstos sem elemento visível agora (outro estado, rolagem ou não codado)`:''}</p>${L.join('')}${sem}${t.erros[0]?.error_code?`<p class="mt-res">Erros previstos: ${esc([].concat(t.erros[0].error_code).join(', '))}</p>`:''}`,{aberto:true,destaque:true,n:prev});
  }
  for(const f of MET.secoes){try{h+=f(ui)||'';}catch(x){console.warn('MET.secoes:',x);}}
  const log=ST.log;
  h+=ui.sec('mt-log','Console de eventos',`<div class="mt-bar"><button data-pn-mt="limpa">Limpar</button><span>${log.length} eventos · mais recente no topo</span></div>`+(log.length?log.slice(0,60).map(e=>`<div class="mt-ev"><div><b>${esc(e.nome)}</b><time>${hora(e.t)}</time></div><p>${e.params.map(p=>`<span class="${p.ok?'':'nd'}"><i>${esc(p.k)}</i> ${esc(p.t)}</span>`).join('')}</p></div>`).join(''):ui.vazio('Nenhum evento ainda. Navegue pelo protótipo.')),{aberto:true,n:log.length});
  const mapeadas=new Set(Object.values(MAPA).filter(x=>D[x])),todas=Object.keys(D),fora=todas.filter(x=>!mapeadas.has(x));
  const totEv=todas.reduce((n,x)=>n+nEventos(x),0),cobEv=[...mapeadas].reduce((n,x)=>n+nEventos(x),0);
  h+=ui.sec('mt-cob','Cobertura do mapa',`<p class="mt-res">${mapeadas.size} de ${todas.length} telas do mapa existem no protótipo (${cobEv} de ${totEv} eventos). As ${fora.length} restantes não têm tela codada ou são estados soltos (as folhas são reconhecidas pelo título e disparam o screen_view delas ao abrir${ST.semFolha.size?'; folhas abertas sem correspondência: '+[...ST.semFolha].map(esc).join(', '):''}):</p><p class="mt-fora">${fora.map(x=>`<span>${esc(x)}</span>`).join('')}</p>`,{n:fora.length});
  h+=ui.sec('mt-ga4','Ligar ao GA4',`<p class="mt-res">Nada é enviado. Todo evento passa por <code>MET.track()</code>; para o disparo real, defina <code>MET.destino=(nome,params)=>gtag('event',nome,params)</code> com a propriedade de teste do GA4 e acompanhe no DebugView.</p>`);
  return h;
}
PAINEL.registrarAba({id:'metricas',titulo:'Métricas',ordem:4,
  contagem:()=>ST.on?ST.log.length:null,
  desenha:aba,
  clique:(el)=>{const d=el.dataset;if(d.pk==='on'){MET.liga(d.pv==='1');}else if(d.pnMt==='limpa'){ST.log.length=0;ST.feitos.clear();CONT.clear();agenda();}else if(String(d.pnMt).startsWith('x:')){MET.aoClicar?.(d.pnMt.slice(2),el);}},
  itens:()=>[{id:'met-ligar',titulo:'Ligar ou desligar as métricas',sub:'Etiquetas de eventos nos elementos',fluxo:'Métricas',palavras:'analytics ga4 eventos tag debugview',marcado:()=>ST.on,acao:()=>MET.liga(!ST.on)}],
  alterados:()=>ST.on?[{rotulo:'Métricas ligadas'}]:[],
  restaurar:()=>{ST.on=false;salva();aplica();}});

/* ---------- Sitemap (user flow): contagem por tela e evento nas setas ---------- */
function ufMarca(){
  const R=document.getElementById('uf');if(!R)return;R.classList.toggle('met-on',ST.on);
  if(!document.getElementById('met-uf-b')){const top=$('#uf-top',R);if(top){const b=document.createElement('button');b.id='met-uf-b';b.className='uf-b';b.setAttribute('aria-pressed','false');b.textContent='Só telas sem métricas';b.title='Escurece as telas que já têm evento no mapa';
    b.onclick=()=>{const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);R.classList.toggle('met-sem',on);};(top.querySelector('#uf-es')?.parentElement||top).append(b);}}
  $$('.uf-n',R).forEach(n=>{const m=(n.getAttribute('aria-label')||'').match(/tela (\d+):/);if(!m)return;
    const sn=snDoFigma(+m[1]),tt=$('.tt',n);if(!tt)return;let g=$('.met-ub',tt);
    const ev=sn?nEventos(sn):0,txt=sn?`${ev} ${ev===1?'evento':'eventos'}`:'sem métricas';
    if(!g){g=document.createElement('span');g.className='met-ub';tt.append(g);}
    if(g.textContent!==txt)g.textContent=txt;g.title=sn?sn:'Esta tela não está no Mapa de métricas';n.classList.toggle('met-nosn',!sn);});
  const at=$('.uf-n.at',R),m=(at?.getAttribute('aria-label')||'').match(/tela (\d+):/),sn=m&&snDoFigma(+m[1]),t=sn&&D[sn];
  try{MET.aoMarcarMapa?.(R);}catch(x){console.warn('MET.aoMarcarMapa:',x);}
  $$('.uf-lb',R).forEach(l=>{if(l.dataset.met)return;l.dataset.met=1;if(!t)return;const s=slug(l.textContent.replace(/^[^:]*:\s*/,''));
    const c=t.cliques.find(c=>{const x=suf(c,sn);return x===s||(s.length>=5&&(x.includes(s)||s.includes(x)));});if(c){const e=document.createElement('em');e.className='met-ue';e.textContent=' · '+c.tipo+' '+suf(c,sn);l.append(e);}});
}
new MutationObserver(()=>{if(ufT)return;ufT=setTimeout(()=>{ufT=0;ufMarca();},80);}).observe(document.body,{childList:true,subtree:true});
let ufT=0;
addEventListener('load',()=>{aplica();vista();});
})();
