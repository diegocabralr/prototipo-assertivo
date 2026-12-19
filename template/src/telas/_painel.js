/* Side sheet "Configurar protótipo" (núcleo). API das abas: PAINEL.md, na raiz do projeto.
   As abas ficam em _painelx-estado.js, _painelx-cenarios.js e _painelx-telas.js. Este arquivo não conhece o conteúdo delas. */
(()=>{ // escopo próprio: nada daqui vaza para o global (sem function solta dentro de bloco)
const ABAS=[],AVULSOS=[],LS=PROJETO.id+'-sheet',SW=408;
let ST={aberto:false,aba:'estado',q:'',abertos:new Set(),apres:false};
try{const g=JSON.parse(localStorage.getItem(LS)||'{}');ST.aberto=!!g.aberto;ST.aba=g.aba||ST.aba;ST.abertos=new Set(g.abertos||[]);}catch{}
const salvaSt=()=>{try{localStorage.setItem(LS,JSON.stringify({aberto:ST.aberto,aba:ST.aba,abertos:[...ST.abertos]}));}catch{}};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const mac=/Mac|iPhone|iPad/.test(navigator.platform||navigator.userAgent);
const aba=id=>ABAS.find(a=>a.id===id)||ABAS[0];
const seguro=(f,d)=>{try{return f();}catch(e){console.warn('Painel:',e);return d;}};

/* ---------- Contexto da tela aberta ---------- */
function pn_contexto(){const s=stack.at(-1);let num=null;if(s&&typeof FIGMA!=='undefined'){for(const [n,f] of Object.entries(FIGMA)){const nome=Array.isArray(f)?(Array.isArray(f[0])?f.at(-1)[0]:f[0]):f?.telas?(typeof f.telas==='function'?null:f.telas.at(-1)?.[0]):null;if(nome===s.n){num=+n;break;}}}return{tela:s?.n||null,p:s?.p||{},num};}
const assina=()=>{const s=stack.at(-1);return s?s.n+':'+stack.length:'';};

/* ---------- Helpers de HTML (DS) ---------- */
const ui={esc,
  seg:(k,r,L,v,o={})=>`<div class="pn-opc${o.alt?' alt':''}${L.reduce((n,x)=>n+String(x[1]).length,0)>24||L.length>3?' col':''}"><span class="pn-rot">${esc(r)}</span><div class="pn-seg" role="group" aria-label="${esc(r)}">${L.map(([x,l])=>`<button data-pk="${esc(k)}" data-pv="${esc(x)}" aria-pressed="${String(x)===String(v)}">${esc(l)}</button>`).join('')}</div></div>`,
  sw:(k,r,on,o={})=>`<div class="pn-opc${o.alt?' alt':''}"><span class="pn-rot">${esc(r)}${o.sub?`<small>${esc(o.sub)}</small>`:''}</span><button class="pn-sw" role="switch" aria-checked="${!!on}" aria-label="${esc(r)}" data-pk="${esc(k)}" data-pv="${on?0:1}"><i></i></button></div>`,
  sel:(k,r,L,v,o={})=>`<label class="pn-opc${o.alt?' alt':''}"><span class="pn-rot">${esc(r)}</span><span class="pn-sel"><select data-pk="${esc(k)}" aria-label="${esc(r)}">${L.map(([x,l])=>`<option value="${esc(x)}"${String(x)===String(v)?' selected':''}>${esc(l)}</option>`).join('')}</select>${ic('seta-baixo','',16)}</span></label>`,
  sec:(id,tit,html,o={})=>`<details class="pn-sec" data-sec="${esc(id)}"${(ST.abertos.has(id)||o.aberto||o.destaque)&&!(ST.fechou?.has(id))?' open':''}><summary><span>${esc(tit)}</span>${o.destaque?'<em class="pn-ag">Tela atual</em>':''}${o.n!=null?`<b class="pn-n">${o.n}</b>`:''}${ic('seta-baixo','pn-cv',16)}</summary><div class="pn-sc">${html}</div></details>`,
  linha:(tit,o={})=>`<button class="pn-li${o.alt?' alt':''}${o.marcado?' on':''}" ${o.attrs||''}><span class="pn-lt">${esc(tit)}${o.sub?`<small>${esc(o.sub)}</small>`:''}</span>${o.num!=null&&o.num!==''?`<b class="pn-num">${esc(o.num)}</b>`:''}${o.marcado?`<span class="pn-ok">${CHK}</span>`:''}</button>`,
  chip:t=>`<span class="pn-chip">${esc(t)}</span>`,
  vazio:t=>`<p class="pn-vazio">${esc(t)}</p>`};

/* ---------- API ---------- */
const PAINEL={ui,registrarAba(a){const i=ABAS.findIndex(x=>x.id===a.id);if(i>=0)ABAS.splice(i,1);ABAS.push({ordem:9,...a});ABAS.sort((x,y)=>x.ordem-y.ordem);},
  registrarItem(it){AVULSOS.push(it);},contexto:pn_contexto,abre:pn_abre,fecha:pn_fecha,redesenha:pn_redesenha,focaBusca:pn_focaBusca,apresentar:pn_apresentar,aberta:()=>ST.aberto,ESTADO:ST};
window.PAINEL=PAINEL;

/* ---------- Busca ---------- */
function pn_todosItens(){const L=[];ABAS.forEach(a=>seguro(()=>a.itens?.()||[],[]).forEach(i=>L.push({...i,aba:a.id})));AVULSOS.forEach(i=>L.push(i));return L;}
const feno=i=>norm([i.titulo,i.sub,i.fluxo,i.num,i.palavras,i.id].flat().filter(Boolean).join(' '));
function pn_busca(q){const T=norm(q).split(/\s+/).filter(Boolean);if(!T.length)return[];return pn_todosItens().filter(i=>{const h=feno(i);return T.every(w=>h.includes(w));});}

/* ---------- Alterados ---------- */
const alterados=()=>ABAS.flatMap(a=>seguro(()=>a.alterados?.()||[],[]).map(x=>({...x,aba:a.id})));
function pn_restaurar(){ABAS.forEach(a=>seguro(()=>a.restaurar?.()));if(typeof tudo==='function')seguro(()=>tudo());pn_redesenha();}

/* ---------- Desenho ---------- */
const IC={apres:'<svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.5 10S4.500 4.500 10 4.500 18.500 10 18.500 10 15.500 15.500 10 15.500 1.500 10 1.500 10z"/><circle cx="10" cy="10" r="2.500"/></svg>'};
function pn_rotaAbas(){return ABAS.map(a=>{const n=seguro(()=>a.contagem?.(),null);return`<button role="tab" id="pn-t-${a.id}" data-pn="aba" data-v="${a.id}" aria-selected="${a.id===ST.aba}" aria-controls="pn-corpo">${esc(a.titulo)}${n!=null?`<b>${n}</b>`:''}</button>`;}).join('');}
function pn_resultados(){const R=pn_busca(ST.q);if(!R.length)return ui.vazio(`Nada encontrado para “${ST.q.trim()}”. Tente o número do Figma, o nome da tela ou do fluxo.`);
  const por={};R.forEach(i=>(por[i.aba]??=[]).push(i));window.__pnR=R;
  return `<p class="pn-cont">${R.length} ${R.length===1?'resultado':'resultados'}</p>`+ABAS.filter(a=>por[a.id]).map(a=>`<h4 class="pn-gh">${esc(a.titulo)}</h4>`+por[a.id].slice(0,60).map(i=>ui.linha(i.titulo,{sub:[i.fluxo,i.sub].filter(Boolean).join(' · '),num:i.num,marcado:seguro(()=>i.marcado?.(),false),attrs:`data-pn="item" data-v="${R.indexOf(i)}"`})).join('')).join('');}
function pn_esqueleto(){
  const u=typeof UF!=='undefined'&&UF;
  $('#panel').innerHTML=`<header class="pn-h"><h2 id="cfgt">${t('Configurar protótipo')}</h2><button class="pn-ib" data-pn="apres" title="${t('Modo apresentação')} (P)" aria-label="${t('Modo apresentação')}">${IC.apres}</button><button class="pn-ib" data-pn="fecha" aria-label="${t('Fechar')}">${ic('fechar','',20)}</button></header>
  <div class="pn-bu"><span class="pn-bl">${ic('buscar','',20)}</span><input id="pn-q" type="search" autocomplete="off" spellcheck="false" placeholder="${t('Buscar tela, cenário ou ajuste')}" aria-label="${t('Buscar')}"><kbd>${mac?'⌘K':'Ctrl K'}</kbd><button class="pn-x" data-pn="limpa" aria-label="${t('Limpar busca')}">${ic('fechar','',14)}</button></div>
  <div class="pn-tabs" role="tablist"></div><div class="pn-sel-bar" id="pn-barra"></div>
  <div class="pn-corpo" id="pn-corpo" role="tabpanel"></div>
  <footer class="pn-f">${PROJETO.idiomas.length>1?`<select data-pn="lang" aria-label="${t('Idioma')}">${PROJETO.idiomas.map(l=>`<option value="${l}"${l===LANG?' selected':''}>${l.toUpperCase()}</option>`).join('')}</select>`:''}${u?`<button data-pn="uf">${t('Ver user flow')}</button>`:''}<button data-pn="areas" aria-pressed="false">${t('Mostrar áreas de toque')}</button><button data-pn="reset">${t('Recomeçar')}</button></footer>
  <small class="pn-rdp">${t(PROJETO.aviso)}</small>`;
  $('#pn-q').value=ST.q;
}
function pn_redesenha(){
  const P=$('#panel');if(!P)return;if(!$('#pn-corpo',P))pn_esqueleto();
  const cor=$('#pn-corpo'),f=document.activeElement,fk=f&&cor.contains(f)?(f.dataset.pk?`[data-pk="${f.dataset.pk}"]${f.dataset.pv!=null&&f.tagName==='BUTTON'?`[data-pv="${f.dataset.pv}"]`:''}`:f.closest('summary')?`[data-sec="${f.closest('details').dataset.sec}"] summary`:''):'',y=cor.scrollTop;
  const bq=ST.q.trim().length>0,a=aba(ST.aba),ctx=pn_contexto();
  $('.pn-tabs',P).innerHTML=pn_rotaAbas();$('.pn-tabs',P).classList.toggle('mudo',bq);
  const N=alterados();$('#pn-barra').innerHTML=N.length?`<span class="pn-badge"><i></i>${N.length} ${N.length===1?t('ajuste ativo'):t('ajustes ativos')}</span><button data-pn="restaura">${t('Restaurar padrão')}</button>`:'';
  $('#pn-barra').title=N.map(x=>x.rotulo).join(' · ');
  cor.setAttribute('aria-labelledby','pn-t-'+(a?.id||''));
  cor.innerHTML=bq?pn_resultados():a?seguro(()=>a.desenha({ctx,abertos:ST.abertos}),'<p class="pn-vazio">Erro ao desenhar esta aba.</p>'):ui.vazio('Nenhuma aba registrada.');
  cor.scrollTop=y;if(fk)$(fk,cor)?.focus({preventScroll:true});
  const b=$('#cfg'),n=t('Configurar protótipo');if(b){if(!b.dataset.ok||b.dataset.n!==String(N.length)||b.dataset.l!==n){b.dataset.ok=1;b.dataset.n=N.length;b.dataset.l=n;b.innerHTML=ic('config','',20)+`<span>${n}</span>`+(N.length?`<b class="pn-cfn" aria-label="${N.length}">${N.length}</b>`:'');}}
  const ar=$('[data-pn=areas]',P);if(ar)ar.setAttribute('aria-pressed',document.body.classList.contains('hot'));
}

/* ---------- Abrir, fechar, apresentar ---------- */
function pn_ajusta(){let n=0;const f=()=>{fit();if(++n<16)requestAnimationFrame(f);};requestAnimationFrame(f);}
function pn_abre(id){if(id&&ABAS.some(a=>a.id===id)){ST.aba=id;}ST.aberto=true;if(ST.apres)pn_apresentar(false);document.body.classList.add('sheet');$('#panel').classList.add('open');$('#cfg').setAttribute('aria-expanded',true);$('#panel').removeAttribute('inert');pn_redesenha();salvaSt();pn_ajusta();}
function pn_fecha(){const P=$('#panel'),teveFoco=P.contains(document.activeElement);ST.aberto=false;document.body.classList.remove('sheet');P.classList.remove('open');$('#cfg').setAttribute('aria-expanded',false);P.setAttribute('inert','');if(teveFoco)$('#cfg').focus({preventScroll:true});salvaSt();pn_ajusta();}
function pn_focaBusca(){if(!ST.aberto)pn_abre();requestAnimationFrame(()=>{const q=$('#pn-q');q?.focus({preventScroll:true});q?.select();});}
function pn_apresentar(on=!ST.apres){ST.apres=on;document.body.classList.toggle('apres',on);if(on){const era=ST.aberto;ST.voltar=era;if(era)pn_fecha();$('#pn-sai')?.remove();const b=document.createElement('button');b.id='pn-sai';b.type='button';b.textContent=t('Sair da apresentação');b.onclick=()=>pn_apresentar(false);document.body.append(b);pn_ajusta();}else{$('#pn-sai')?.remove();if(ST.voltar)pn_abre();pn_ajusta();}}
// abreCfg/cfgAberta continuam existindo para o motor e os testes
window.abreCfg=o=>{o?pn_abre():pn_fecha();};window.cfgAberta=()=>ST.aberto;

/* ---------- Eventos ---------- */
const P=$('#panel');
P.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.pn){const f=d.pn;
    if(f==='aba'){ST.aba=d.v;ST.q='';$('#pn-q').value='';salvaSt();pn_redesenha();}
    else if(f==='fecha')pn_fecha();else if(f==='apres')pn_apresentar(true);else if(f==='limpa'){ST.q='';$('#pn-q').value='';pn_redesenha();$('#pn-q').focus();}
    else if(f==='restaura')pn_restaurar();
    else if(f==='item'){const i=window.__pnR?.[+d.v];if(i){seguro(()=>i.acao?.());if(i.navega&&document.body.classList.contains('m'))pn_fecha();pn_redesenha();}}
    else if(f==='uf'){pn_fecha();UF.modo(true);}else if(f==='areas'){document.body.classList.toggle('hot');pn_redesenha();}
    else if(f==='reset'){feitos.clear();pn_restaurar();pn_fecha();recomeca();guarda();}
    return;}
  const a=aba(ST.aba);if(a?.clique&&!ST.q.trim()){seguro(()=>a.clique(b,e));pn_redesenha();}});
P.addEventListener('change',e=>{const el=e.target;if(el.dataset.pn==='lang'){idioma(el.value);return;}if(!el.matches('select,input[data-pk]'))return;const a=aba(ST.aba);if(a?.clique){seguro(()=>a.clique(el,e));pn_redesenha();}});
P.addEventListener('click',e=>{const sm=e.target.closest('summary');if(!sm)return;const d=sm.parentElement,id=d.dataset.sec;if(!id)return;if(d.open){ST.abertos.delete(id);(ST.fechou??=new Set()).add(id);}else{ST.abertos.add(id);ST.fechou?.delete(id);}salvaSt();});
P.addEventListener('input',e=>{if(e.target.id==='pn-q'){ST.q=e.target.value;pn_redesenha();}});
P.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.stopPropagation();if(ST.q){ST.q='';$('#pn-q').value='';pn_redesenha();}else pn_fecha();}
  else if(e.key==='Enter'&&e.target.id==='pn-q'){const r=$('#pn-corpo .pn-li');r?.click();}
  else if(e.key==='ArrowDown'&&e.target.id==='pn-q'){$('#pn-corpo .pn-li, #pn-corpo summary, #pn-corpo button')?.focus();e.preventDefault();}
  else if((e.key==='ArrowRight'||e.key==='ArrowLeft')&&e.target.matches('[role=tab]')){const T=[...$$('.pn-tabs [role=tab]',P)],i=T.indexOf(e.target)+(e.key==='ArrowRight'?1:-1);const n=T[(i+T.length)%T.length];n.click();$('#pn-t-'+n.dataset.v)?.focus();e.preventDefault();}});
$('#cfg').onclick=()=>ST.aberto?pn_fecha():pn_abre();
// ⌘K / Ctrl+K abre e foca a busca; P liga e desliga a apresentação; Esc sai dela
addEventListener('keydown',e=>{
  if((e.metaKey||e.ctrlKey)&&!e.altKey&&e.key.toLowerCase()==='k'){e.preventDefault();e.stopPropagation();pn_focaBusca();return;}
  if(e.key==='Escape'&&ST.apres){e.preventDefault();e.stopImmediatePropagation();pn_apresentar(false);return;}
  if(e.key.toLowerCase()==='p'&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!/input|textarea|select/i.test(e.target.tagName)&&!e.target.isContentEditable&&!(typeof AS!=='undefined'&&AS?.on)&&!document.body.classList.contains('uf-on'))pn_apresentar();
},true);
// o painel se atualiza quando a tela aberta muda
let sig=assina();setInterval(()=>{const s=assina();if(s!==sig){sig=s;if(ST.aberto&&!ST.q.trim())pn_redesenha();}},350);
// painel() e abreCfg() são chamados por guia.js
window.__painelRedesenha=pn_redesenha;
doKit({'Buscar tela, cenário ou ajuste':['Search screen, scenario or setting','Buscar pantalla, escenario o ajuste'],'Buscar':['Search','Buscar'],'Limpar busca':['Clear search','Borrar búsqueda'],'Modo apresentação':['Presentation mode','Modo presentación'],'Sair da apresentação':['Exit presentation','Salir de la presentación'],'ajuste ativo':['setting on','ajuste activo'],'ajustes ativos':['settings on','ajustes activos'],'Restaurar padrão':['Restore defaults','Restaurar valores']});
// abre o que estava aberto da última vez, no computador
addEventListener('load',()=>{});
if(ST.aberto)requestAnimationFrame(()=>{const m=document.body.classList.contains('m');if(m)ST.aberto=false;else pn_abre();});
})();
