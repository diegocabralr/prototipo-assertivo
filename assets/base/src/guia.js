/* Painel "Configurar protótipo", cenários guiados pelo anel e início. Não precisa ser alterado: grupos e textos vêm de projeto.json. */
const feitos=new Set();let G=null;
const doGrupo=g=>Object.values(CENAS).filter(c=>!c.oculto&&c.grupo===g).sort((a,b)=>a.id.localeCompare(b.id));
const todos=()=>PROJETO.grupos.flatMap(([g])=>doGrupo(g));

/* O cenário começa na pilha de c.telas, com os dados de c.estado, e o anel segue c.guia. Cenário com pergunta (c.q) e sem telas começa no chat, com a pergunta digitada. */
function guiar(id){
  const c=CENAS[id];abreCfg(false);limpa();if(c.estado)c.estado(S);
  if(c.q&&!c.telas&&typeof guiaChat==='function')return guiaChat(c);
  monta(copia(typeof c.telas==='function'?c.telas():c.telas));G={id,p:c.guia||[],i:0,novo:true};if(!G.p.length)conclui();painel();later(guiaTick,60);salva();
}
function conclui(){if(!G)return;feitos.add(G.id);G=null;guarda();}
function marca(id){if(G?.id===id){G=null;painel();guiaTick();}else guiar(id);}
// o toque no alvo avança o caminho, menos quando o próprio toque é ignorado: tela em transição ou botão desligado
scr.addEventListener('click',e=>{if(!G||G.para||G.envio||!G.p.length||performance.now()<trava||e.target.closest('[aria-disabled=true]'))return;if(e.target.closest(comAspas(G.p[G.i]))){G.i++;G.novo=true;if(G.i>=G.p.length)conclui();painel();later(guiaTick,60);}},true);
const comAspas=s=>s.replace(/=([^"'\]]+)\]/g,'="$1"]');          // [data-v=1] e [data-v=v:ano] só valem com aspas
const alvoGuia=()=>{if(!G||G.para||!G.p.length)return null;const q=comAspas(G.p[G.i]),R=TS&&$(q,TS)?TS:PAD&&!SH&&$(q,$('#pad'))?$('#pad'):SH?$('#layer'):base();return $$(q,R).filter(x=>!x.closest('[inert]')&&x.getBoundingClientRect().width).at(-1)||null;};
// o que está na frente do alvo: cabeçalho, rodapé, teclado
const coberto=al=>{const r=al.getBoundingClientRect(),x=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!x&&!al.contains(x)&&!x.contains(al);};
function guiaTick(){
  const e=$('#gd');if(!G||d||performance.now()<trava){e.classList.remove('on');return;}
  const al=alvoGuia();if(!al){e.classList.remove('on');return;}
  if(G.novo){G.novo=false;const c=al.closest('.sy'),r=al.getBoundingClientRect(),q=scr.getBoundingClientRect(),y=(r.top+r.height/2-q.top)/K,x=al.closest('.sx');if(c&&(y<130||y>H-170||coberto(al)))tween(c.scrollTop,c.scrollTop+y-H/2,360,v=>{c.scrollTop=v;});if(x)centra(x,al.closest('.sx>*')||al);}
  if(!visivel(al)||coberto(al)){e.classList.remove('on');return;}
  const r=al.getBoundingClientRect(),s=scr.getBoundingClientRect();e.style.width=r.width/K+'px';e.style.height=r.height/K+'px';e.style.transform=`translate(${(r.left-s.left)/K}px,${(r.top-s.top)/K}px)`;const b=getComputedStyle(al).borderRadius;e.style.borderRadius=b==='0px'?'16px':b;e.classList.add('on');
}
setInterval(guiaTick,200);

/* ---------- Painel ---------- */
const cfgAberta=()=>$('#panel').classList.contains('open');
function abreCfg(o){$('#panel').classList.toggle('open',o);$('#cfg').setAttribute('aria-expanded',o);if(!o&&$('#panel').contains(document.activeElement))$('#cfg').focus({preventScroll:true});}
const seg=(k,n,L,on)=>`<div class="opc"><span>${t(n)}</span><div class="seg" role="group" aria-label="${t(n)}">${L.map(([v,l])=>`<button data-k="${k}" data-v="${v}" aria-pressed="${on===v}">${k==='idioma'?l:t(l)}</button>`).join('')}</div></div>`;
function painel(){
  const P=$('#panel'),f=document.activeElement,y=P.scrollTop,q=P.contains(f)&&(f.dataset.g?`[data-g="${f.dataset.g}"]`:f.dataset.k?`[data-k="${f.dataset.k}"][data-v="${f.dataset.v}"]`:'');
  P.innerHTML=`<div class="cfh"><h2 id="cfgt">${t('Configurar protótipo')}</h2><button data-c="fechar" aria-label="${t('Fechar')}">${ic('fechar','',22)}</button></div>
  ${PROJETO.idiomas.length>1?seg('idioma','Idioma',PROJETO.idiomas.map(l=>[l,l.toUpperCase()]),LANG):''}
  ${OPCOES.map(o=>seg(o.k,o.l,o.v,CFG[o.k])).join('')}
  <div class="ctl"><button data-c="areas" aria-pressed="${document.body.classList.contains('hot')}">${t('Mostrar áreas de toque')}</button><button data-c="reset">${t('Recomeçar')}</button></div>
  <p>${t('O que você faz aqui fica salvo só neste navegador. Recomeçar apaga tudo.')}</p>
  <div class="tit"><h3>${t('Cenários para experimentar')}</h3><span>${t('{a} de {b} vistos',{a:todos().filter(c=>feitos.has(c.id)).length,b:todos().length})}</span></div>
  <p>${t('Escolha um cenário e siga o anel na tela.')}</p>
  ${PROJETO.grupos.filter(([g])=>doGrupo(g).length).map(([g,l])=>`<h4>${t(l)}</h4><ul class="tasks">${doGrupo(g).map(c=>`<li><button role="checkbox" data-g="${c.id}" aria-checked="${G?.id===c.id?'mixed':feitos.has(c.id)}"><i>${CHK}</i><span>${t(c.l)}<small>${val(c.d||c.q)}</small></span></button></li>`).join('')}</ul>`).join('')}
  <small class="rdp">${t(PROJETO.aviso)}</small>`;
  const b=$('#cfg'),n=t('Configurar protótipo');if(b.textContent!==n)b.innerHTML=ic('config','',20)+`<span>${n}</span>`;
  P.scrollTop=y;if(q)$('#panel '+q)?.focus({preventScroll:true});
}
$('#panel').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const f=b.dataset;
  if(f.g)marca(f.g);else if(f.k==='idioma')idioma(f.v);else if(f.k){const o=OPCOES.find(x=>x.k===f.k);CFG[f.k]=f.v;guarda();painel();o.muda?.(f.v);}
  else if(f.c==='fechar')abreCfg(false);else if(f.c==='areas'){document.body.classList.toggle('hot');painel();}else if(f.c==='reset'){feitos.clear();OPCOES.forEach(o=>{if(!o.salva)CFG[o.k]=o.v[0][0];});abreCfg(false);recomeca();guarda();}});
$('#cfg').onclick=()=>abreCfg(!cfgAberta());
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#panel,#cfg'))abreCfg(false);});
const tituloPag=()=>{const n=t(PROJETO.nome);document.documentElement.lang=local();document.title=n;$('#page').setAttribute('aria-label',n);};
function idioma(l){if(LANG===l)return;LANG=l;tituloPag();padOff();fechaToast();if(SH)closeSheet();tudo();painel();fit();guarda();salva();}
function guarda(){try{localStorage.setItem(PROJETO.id+'-painel',JSON.stringify({l:LANG,f:[...feitos],c:Object.fromEntries(OPCOES.filter(o=>o.salva).map(o=>[o.k,CFG[o.k]]))}));}catch{}}

/* ---------- Início ---------- */
function limpa(){timers.forEach(clearTimeout);timers.clear();padOff();TS?.remove();TS=null;TP?.remove();TP=null;SH=null;$('#layer').innerHTML='';G=null;trava=0;LIMPA.forEach(f=>f());}
// O que a pessoa muda em uma tela não pode alterar o começo do cenário, que é usado de novo
const copia=L=>{try{return structuredClone(L);}catch{return L;}};
// Monta a pilha sem animação: monta([['home'],['detalhe',{id:1}]]). Com uma tela só, serve para trocar de aba: A.aba=v=>monta([[v]])
function monta(L=[[PROJETO.inicio]]){
  stack.splice(0).forEach(s=>{s.off?.();s.el.remove();});
  for(const [n,p,dir='x',org] of L){const s=cria(n,p);s.dir=dir;s.org=org;const a=tela();if(a){a.el.style.visibility='hidden';a.el.inert=true;}$('#stack').append(s.el);stack.push(s);M[n]?.(s);}
  painel();guiaTick();
}
// Abre uma tela do Figma pelo número de figma/mapa.txt. Usado pelos testes e por foto.mjs
function abreFigma(n){const f=FIGMA[n];if(!f||typeof f==='string')return false;limpa();const o=!Array.isArray(f)?f:{telas:Array.isArray(f[0])?f:f[0]===PROJETO.inicio?[f]:[[PROJETO.inicio],f]};o.estado?.(S);monta(copia(typeof o.telas==='function'?o.telas():o.telas));o.faz?.();return true;}
function recomeca(){limpa();S=estado0();Object.values(GUARDA).forEach(g=>g.zera?.());monta();salvaJa();}

doKit({'Configurar protótipo':['Configure prototype','Configurar prototipo'],'Idioma':['Language','Idioma'],'Mostrar áreas de toque':['Show tap areas','Mostrar áreas táctiles'],'Recomeçar':['Start over','Empezar de nuevo'],
  'O que você faz aqui fica salvo só neste navegador. Recomeçar apaga tudo.':['What you do here is saved only in this browser. Start over deletes everything.','Lo que haces aquí se guarda solo en este navegador. Empezar de nuevo borra todo.'],'Cenários para experimentar':['Scenarios to try','Escenarios para probar'],'{a} de {b} vistos':['{a} of {b} seen','{a} de {b} vistos'],
  'Escolha um cenário e siga o anel na tela.':['Pick a scenario and follow the ring on the screen.','Elige un escenario y sigue el anillo en la pantalla.'],'Protótipo de estudo. Os dados são fictícios e nada é enviado.':['Study prototype. The data is fictional and nothing is sent.','Prototipo de estudio. Los datos son ficticios y no se envía nada.']});
try{const g=JSON.parse(localStorage.getItem(PROJETO.id+'-painel')||'{}');if(PROJETO.idiomas.includes(g.l))LANG=g.l;OPCOES.forEach(o=>{if(o.salva&&o.v.some(([v])=>v===g.c?.[o.k]))CFG[o.k]=g.c[o.k];});(g.f||[]).forEach(i=>CENAS[i]&&feitos.add(i));}catch{}
PRONTO=true;tituloPag();abre();fit();addEventListener('resize',fit);visualViewport?.addEventListener('resize',fit);
document.fonts?.ready.then(fit);
