/* Conversa com IA ("chat":true em projeto.json).

   O que é para editar em cada projeto: V.chat, logo abaixo, e chat.css. A aparência daqui é neutra e precisa ficar igual à referência.
   O resto é comportamento: pergunta sobe, resposta chega em etapas, histórico, falhas e anel guia.

   Cada resposta: pensando → texto com o skeleton do componente → componente → próximo passo. Cenários: ver references/conversa.md da skill. */

// Vem de "textosChat", em projeto.json. atalhos: ids de cenários em botões na tela vazia, só se a referência tiver
const CHAT={saudacao:'Como posso ajudar?',vazio:'Escreva sua pergunta',sabe:'',atalhos:[],xVoltaAoInicio:false,falhas:false,...PROJETO.textosChat};

let CH=null;              // conversa aberta: {cid, ti, turnos, txt, el}
let HIST=[];              // conversas com pelo menos uma pergunta, da mais nova para a mais antiga
let NT=0,NC=0;            // último número de turno e de conversa

opcao('ritmo','Ritmo da resposta',[['real','Real'],['rapido','Rápido']],{salva:true});
if(CHAT.falhas)opcao('conexao','Conexão',[['normal','Normal'],['falha','Falha nos dados'],['offline','Sem internet']]);

const perg=c=>val(c.q);

/* ---------- Tela (editar) ---------- */
V.chat=()=>`
  <div class="cv sy"><div class="tur" role="log" aria-live="polite"></div></div>
  <div class="sau">
    ${ic('brilho','',32)}<h1>${t(CHAT.saudacao)}</h1>
    ${CHAT.atalhos.length?`<div class="ini">${CHAT.atalhos.filter(i=>CENAS[i]).map(i=>`<button data-a="pergunta" data-v="${i}">${t(CENAS[i].l)}</button>`).join('')}</div>`:''}
  </div>
  <header class="top">
    <button class="ic" data-a="fechaChat" aria-label="${t('Fechar')}">${ic('fechar')}</button><b></b>
    <button class="ic" data-a="abreHist" aria-label="${t('Histórico de conversas')}">${ic('historico')}</button>
  </header>
  <footer class="rod" data-rodape>
    <div class="cmp" data-ultimo data-a="foca">
      <textarea rows="1" data-tec="proprio" inputmode="none" enterkeyhint="send" spellcheck="false" autocomplete="off" placeholder="${t(CHAT.vazio)}" aria-label="${t(CHAT.vazio)}"></textarea>
      <button class="ic env" data-a="enviar" aria-label="${t('Enviar')}" aria-disabled="true">${ic('enviar','',20)}</button>
    </div>
  </footer>`;
// Sem botão de enviar na referência? Tire o .env daqui: o teclado desenhado tem a tecla "enviar", e o anel passa a apontar para ela.

M.chat=s=>{
  if(!CH)novaConversa();
  CH.el=s.el;cheio();
  const ta=$('textarea',s.el);ta.value=CH.txt||'';
  ta.addEventListener('input',()=>{CH.txt=ta.value;mede();});
  ta.addEventListener('mousedown',e=>{if(document.activeElement!==ta)e.preventDefault();});       // o teclado abre no fim do toque: antes, o campo subiria e o clique cairia fora dele
  ta.addEventListener('focus',()=>tecOn());
  ta.addEventListener('keydown',e=>{
    e.stopPropagation();
    if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();A.enviar();}
    if(e.key==='Escape')padOff();
  });
  CH.turnos.forEach(k=>{k.el=noTurno(k);$('.tur',s.el).append(k.el);completo(k);});
  alinha();mede();
  // recarregar ou abrir do histórico mostra a última pergunta, e não a primeira
  if(CH.turnos.length)$('.cv',s.el).scrollTop=CH.turnos.at(-1).el.offsetTop-margens().a;
  s.fit=alinha;
  s.up=()=>{const y=$('.cv',s.el).scrollTop;CH.txt=$('textarea',s.el).value;s.el.innerHTML=V.chat();M.chat(s);$('.cv',s.el).scrollTop=y;};
};

/* ---------- Medidas: lidas do CSS, nunca repetidas aqui ---------- */
const cheio=()=>CH.el.classList.toggle('conv',CH.turnos.length>0);

// o campo cresce até quatro linhas
function mede(){
  const ta=$('textarea',CH.el),linha=parseFloat(getComputedStyle(ta).lineHeight)||20;
  ta.style.height=linha+'px';
  const h=Math.min(linha*4,ta.scrollHeight);
  ta.style.height=h+'px';$('.cmp',CH.el).style.height=h>linha+2?h+24+'px':'';
  $('.env',CH.el)?.setAttribute('aria-disabled',String(!ta.value.trim()));
}

// a = onde começa a primeira pergunta; b = espaço embaixo, sem contar o teclado
let MB=136;
function margens(){
  const c=getComputedStyle($('.cv',CH.el));
  if(!CH.el.classList.contains('dig'))MB=parseFloat(c.paddingBottom);
  return{a:parseFloat(c.paddingTop),b:MB};
}

// O último turno ocupa a altura livre: a pergunta nova sobe até o lugar da primeira
function alinha(){
  const L=CH?.turnos;if(!L?.length)return;const m=margens();
  L.forEach((k,i)=>{k.el.style.minHeight=i===L.length-1?H-m.a-m.b+'px':'';});
}

function rolaAte(y,ms=480){
  const cv=$('.cv',CH.el),a=cv.scrollTop,m=cv.scrollHeight-cv.clientHeight;
  y=Math.max(0,Math.min(m,y));CH.rola?.();
  if(Math.abs(y-a)<1)return;
  CH.rola=tween(a,y,ms,v=>{cv.scrollTop=v;},()=>{CH.rola=null;});
}
// quem toca na tela assume a rolagem
['wheel','touchstart','pointerdown'].forEach(n=>scr.addEventListener(n,()=>{CH?.rola?.();},{passive:true}));

function tecOn(){
  const ta=$('textarea',CH.el);
  if(document.activeElement!==ta)return ta.focus({preventScroll:true});
  padOn({el:$('.cmp',CH.el),tipo:'txt',campo:ta,envia:()=>A.enviar(),abre:o=>CH.el.classList.toggle('dig',o)});
}
A.foca=()=>tecOn();

/* ---------- Conversa ---------- */
const deixa=()=>CH?.turnos.forEach(k=>{k.morto=true;});          // respostas em andamento param de escrever na tela
LIMPA.push(deixa);

function novaConversa(){deixa();return CH={cid:++NC,ti:'',turnos:[],txt:'',el:null};}

function mostraConversa(c){
  deixa();c.turnos.forEach(k=>{k.morto=false;});
  const e=CH?.el;CH=c;
  if(tela()?.n==='chat'){CH.el=e;tela().el.innerHTML=V.chat();M.chat(tela());}
  salva();
}

const turnoDe=id=>CH?.turnos.filter(k=>k.id===id).at(-1);          // último turno de um cenário nesta conversa

A.enviar=()=>{const x=$('textarea',CH.el).value.trim();if(x)envia(x);};
A.pergunta=v=>{const[id,q]=v.split('|');envia(q||perg(CENAS[id]),id);};       // data-v="id" ou "id|pergunta"

/* Com id, vai direto ao cenário. Sem id, o texto e o fim da conversa decidem (conduz.js). */
function envia(txt,id){
  if(CH.turnos.at(-1)?.fase==='pensa')return;
  const digitada=!id;let usa=txt;
  if(digitada)[id,usa]=conduz(txt);
  const c=CENAS[id],k={n:++NT,id,q:txt,info:info(usa,txt),fase:'pensa'};
  c.faz?.(k.info);                                                 // muda os dados uma vez, aqui: fechar o chat no meio não perde a ação
  k.s=c.ini?.(k.info)||{};
  if(!CH.turnos.length){CH.ti=txt;HIST.unshift(CH);}

  const ta=$('textarea',CH.el);ta.value='';CH.txt='';
  CH.turnos.push(k);k.el=noTurno(k);$('.tur',CH.el).append(k.el);
  mede();cheio();padOff();alinha();
  an($('.bub',k.el),[{opacity:0,transform:'translateY(48px) scale(.96)'},{opacity:1,transform:'none'}],420);
  rolaAte(k.el.offsetTop-margens().a);

  // o anel espera a resposta. Pergunta digitada fora do roteiro encerra o cenário guiado
  if(G?.envio&&G.id===id)G={id,p:c.guia||[],i:0,para:true,turno:k.n};
  else if(G&&!digitada){G.para=true;G.turno=k.n;}
  else G=null;
  responde(k);salva();return k;
}

const noTurno=k=>{
  const e=document.createElement('section');e.className='turno';e.dataset.n=k.n;
  e.innerHTML=`<div class="perg"><div class="bub"><p>${esc(k.q)}</p></div></div><div class="resp"></div>`;
  return e;
};

/* ---------- Resposta ---------- */
const esp=ms=>new Promise(f=>later(f,RM?Math.min(ms,200):ms*(CFG.ritmo==='rapido'?.3:1)));

const partes=k=>{
  const c=CENAS[k.id],f=val(c.fala,k.s,k.info),p=c.prox&&val(c.prox,k.s,k.info);
  return{fala:f?`<p class="fal">${rico(f)}</p>`:'',prox:p?`<p class="fal prx">${rico(p)}</p>`:''};
};

// o que os toques do componente recebem
const ctx=k=>({
  k,s:k.s,info:k.info,
  get el(){return $('.crt',k.el);},
  up:(p,o)=>mudaTurno(k,p,o),                                      // muda o estado do componente e redesenha só ele
  diz:(nome,dado)=>diz(k,[nome,dado]),                             // acrescenta uma fala no mesmo turno
  pergunta:(id,q)=>envia(q||perg(CENAS[id]),id),                   // continua a conversa em outro cenário
});

function poeCard(k,cr){const c=CENAS[k.id];cr.innerHTML=c.card(k.s,k.info);c.liga?.(cr,k.s,ctx(k));}

async function responde(k){
  const c=CENAS[k.id],r=$('.resp',k.el),vez=k.vz=(k.vz||0)+1;
  const vivo=()=>!k.morto&&k.vz===vez&&k.el.isConnected;

  if(CFG.conexao==='offline'){k.erro='Sem internet. Sua pergunta não foi enviada.';await esp(350);if(vivo())falhou(k);return;}
  r.innerHTML=`<div class="pen" role="status">${ic('brilho','',16)}<span>${val(c.pensa||'Pensando…',k.s,k.info)}</span></div>`;
  await esp(1000);if(!vivo())return;
  if(CFG.conexao==='falha'){k.erro='Não consegui buscar seus dados agora. Nada foi alterado.';return falhou(k);}

  const p=partes(k);k.fase='texto';
  an(r.firstElementChild,[{opacity:1},{opacity:0}],120,{fill:'forwards'});
  await esp(110);if(!vivo())return;
  r.innerHTML=p.fala;revela($('.fal',r));

  if(c.card){
    // o componente é montado escondido para o skeleton ter a mesma altura: a tela não pula
    const cr=document.createElement('div');cr.className='crt'+(c.nu?' nu':'');
    cr.style.cssText='position:absolute;visibility:hidden;left:0;right:0';r.append(cr);poeCard(k,cr);
    const sk=esqueleto(cr);r.append(sk);an(sk,[{opacity:0},{opacity:1}],260,{delay:160});
    await esp(1100);if(!vivo())return;
    cr.style.cssText='';r.insertBefore(cr,sk);
    sk.classList.add('sai');sk.style.top=cr.offsetTop+'px';
    an(sk,[{opacity:1},{opacity:0}],240,{fill:'forwards'}).onfinish=()=>sk.remove();
    an(cr,[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],400);
    await esp(280);if(!vivo())return;
  }else await esp(400);

  r.insertAdjacentHTML('beforeend',p.prox);const x=$('.prx',r);if(x)revela(x);
  k.fase='fim';salva();
  if(G?.turno===k.n){G.para=false;G.novo=true;if(!G.p[G.i])conclui();}
  else if(!c.oculto){feitos.add(k.id);guarda();}
  painel();guiaTick();
}

const htmlFalha=k=>`<p class="fal">${t(k.erro)}</p><button class="tnt" data-a="denovo" data-v="${k.n}">${t('Tentar novamente')}${ic('recarregar','',16)}</button>`;
function falhou(k){k.fase='falha';$('.resp',k.el).innerHTML=htmlFalha(k);G=null;salva();}
A.denovo=n=>{const k=CH.turnos.find(x=>x.n==n);CFG.conexao='normal';painel();k.fase='pensa';responde(k);};

// Turno já respondido, sem animação: recarregar, trocar o idioma, abrir do histórico
function completo(k){
  const c=CENAS[k.id],r=$('.resp',k.el);k.vz=(k.vz||0)+1;
  if(k.fase==='falha'){r.innerHTML=htmlFalha(k);return;}
  const p=partes(k);
  r.innerHTML=p.fala+(c.card?`<div class="crt${c.nu?' nu':''}"></div>`:'')+p.prox;
  if(c.card)poeCard(k,$('.crt',r));
  (k.extra||[]).forEach(([nome,dado])=>r.insertAdjacentHTML('beforeend',`<div class="ext">${FALAS[nome](dado)}</div>`));
  k.fase='fim';
}

/* Muda o estado do componente: só o que mudou se anima, e a altura acompanha.
   c.muda(el,s,antes,x) anima por conta própria e devolve true. o.texto: troca também o próximo passo. */
function mudaTurno(k,p,o={}){
  const c=CENAS[k.id],cr=k.el&&$('.crt',k.el),antes={...k.s};
  Object.assign(k.s,p);salva();if(!cr)return;
  if(c.muda?.(cr,k.s,antes,ctx(k))!==true){
    const h0=cr.offsetHeight,sc=$$('.sx',cr).map(x=>x.scrollLeft),v=[...cr.children].map(x=>x.outerHTML);
    poeCard(k,cr);
    $$('.sx',cr).forEach((x,i)=>{if(sc[i])x.scrollLeft=sc[i];});
    const h1=cr.offsetHeight;
    if(h0!==h1)an(cr,[{height:h0+'px',overflow:'hidden'},{height:h1+'px',overflow:'hidden'}],340);
    [...cr.children].forEach((x,i)=>{if(x.outerHTML!==v[i]&&!$('.chs',x))an(x,[{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'none'}],280);});
  }
  if(o.texto){const q=partes(k),f=$('.prx',k.el);if(f&&q.prox){f.outerHTML=q.prox;revela($('.prx',k.el));}}
}

// Toque dentro do componente: data-a="cc" data-v="acao:valor" chama toca.acao(valor,x,botao)
A.cc=(v,b)=>{
  const k=CH.turnos.find(x=>x.n==b.closest('.turno').dataset.n),i=v.indexOf(':'),n=i<0?v:v.slice(0,i);
  CENAS[k.id].toca?.[n]?.(i<0?'':v.slice(i+1),ctx(k),b);
};
const filtro=(nome,L,on)=>chips('cc',L.map(([v,l])=>[nome+':'+v,l]),nome+':'+on);        // filtro dentro do componente: chama toca[nome](valor)

/* Fala extra no mesmo turno. FALAS.nome=dado=>html e x.diz('nome',dado). O dado é salvo e o HTML é refeito a partir dele. */
const FALAS={};
function diz(k,h){
  (k.extra??=[]).push(h);salva();
  const r=$('.resp',k.el),e=document.createElement('div');e.className='ext';e.innerHTML=FALAS[h[0]](h[1]);r.append(e);
  an(e,[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],380);
  // mostra a fala inteira; se não couber, mostra o começo dela
  const m=margens(),y=r.offsetTop+e.offsetTop;
  rolaAte(Math.max($('.cv',CH.el).scrollTop,Math.min(y-m.a,y+e.offsetHeight-(H-m.b))));
}

// Texto que chega por palavras
function revela(p){
  if(RM||!p)return;
  let i=0;const w=document.createTreeWalker(p,4),L=[];while(w.nextNode())L.push(w.currentNode);
  L.forEach(n=>{
    const f=document.createDocumentFragment();
    n.data.split(/( +)/).forEach(x=>{
      if(!x.trim())return f.append(x);
      const s=document.createElement('span');s.className='pal';s.style.animationDelay=i++*(CFG.ritmo==='rapido'?6:18)+'ms';s.textContent=x;f.append(s);
    });
    n.replaceWith(f);
  });
}

// Skeleton feito do próprio componente: cada texto vira uma barra, cada bloco vira um bloco (data-sk marca um bloco)
function esqueleto(cr){
  const o=cr.getBoundingClientRect(),B=[];
  const poe=(r,h,raio)=>{
    const w=r.width/K;if(w<3||r.height<1)return;
    const y=(r.top-o.top)/K+(r.height/K-h)/2;
    B.push(`<i style="left:${((r.left-o.left)/K).toFixed(1)}px;top:${y.toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;border-radius:${raio}"></i>`);
  };
  const anda=n=>{for(const x of n.childNodes){
    if(x.nodeType===3){
      if(!x.data.trim())continue;
      const g=document.createRange();g.selectNodeContents(x);const fs=parseFloat(getComputedStyle(n).fontSize);
      [...g.getClientRects()].forEach(r=>poe(r,fs*.79,'4px'));
    }else if(x.nodeType===1){
      if(x.matches('[data-sk],.chip,.bt,.tag,.logo,svg,canvas,img')){const r=x.getBoundingClientRect(),b=getComputedStyle(x).borderRadius;poe(r,r.height/K,b==='0px'?'4px':b);}
      else anda(x);
    }
  }};
  anda(cr);
  const e=document.createElement('div');e.className='skl'+(cr.classList.contains('nu')?' nu':'');e.setAttribute('aria-hidden','true');
  e.style.height=o.height/K+'px';e.innerHTML=B.join('')+'<u></u>';return e;
}

/* ---------- Abrir, fechar e histórico ---------- */
// data-a="abreChat" abre uma conversa nova. Com data-v="o", nasce do botão tocado; sem valor, sobe
A.abreChat=(v,b)=>{novaConversa();push('chat',{},v==='o'?'o':'y',b);};
// data-a="abrePergunta" data-v="id" (ou "id|pergunta") abre o chat já perguntando: cartão, aviso ou atalho de outra tela
A.abrePergunta=(v,b)=>{novaConversa();push('chat',{},'o',b);later(()=>A.pergunta(v),RM?30:CIRC+30);};
// o X sai do chat, e a conversa fica no histórico. Com "xVoltaAoInicio":true, o primeiro X volta à tela vazia e o segundo sai
A.fechaChat=()=>{padOff();if(CHAT.xVoltaAoInicio&&CH.turnos.length)mostraConversa(novaConversa());else pop();};

A.abreHist=()=>{
  padOff();
  const L=HIST.map(c=>`<button class="li" data-a="abreConversa" data-v="${c.cid}"><span class="g"><b class="ell">${esc(c.ti)}</b><small>${t(c.turnos.length===1?'1 pergunta':'{n} perguntas',{n:c.turnos.length})}</small></span></button>`).join('');
  sheet(`<h2>${t('Conversas')}</h2>${L?`<div>${L}</div>`:`<p class="lab">${t('Suas conversas aparecem aqui.')}</p>`}`);
};
A.abreConversa=v=>closeSheet(()=>mostraConversa(HIST.find(c=>c.cid==v)));

GUARDA.chat={
  tira:()=>({HIST,NT,NC,ab:CH&&HIST.includes(CH)?CH.cid:0}),
  zera:()=>{HIST=[];CH=null;NT=NC=0;},
  poe:g=>{
    HIST=g.HIST.filter(c=>c.turnos.length&&c.turnos.every(k=>CENAS[k.id]));NT=g.NT;NC=g.NC;
    HIST.forEach(c=>{c.txt='';c.turnos.forEach(k=>{if(k.fase!=='falha')k.fase='fim';});});
    CH=HIST.find(c=>c.cid===g.ab)||null;
  },
};

// Cenário escolhido no painel: conversa nova, pergunta digitada e o anel em enviar
function guiaChat(c){
  CH=null;monta([[PROJETO.inicio],['chat',{},'y']]);
  G={id:c.id,p:[$('.env',CH.el)?'.env':'[data-a=tcEnviar]'],i:0,para:true,envio:true};painel();
  later(()=>{
    tecOn();
    const q=perg(c),ta=$('textarea',CH.el),n=CFG.ritmo==='rapido'?6:Math.max(1,Math.round(q.length/34));let i=0;
    const passo=()=>{
      if(G?.id!==c.id)return;
      i=Math.min(q.length,i+n);ta.value=q.slice(0,i);ta.dispatchEvent(new Event('input'));
      if(i<q.length)later(passo,34);else{G.para=false;guiaTick();}
    };
    passo();
  },RM?50:420);
}

doKit({
  'Como posso ajudar?':['How can I help?','¿Cómo puedo ayudar?'],'Escreva sua pergunta':['Type your question','Escribe tu pregunta'],'Enviar':['Send','Enviar'],'Pensando…':['Thinking…','Pensando…'],
  'Histórico de conversas':['Chat history','Historial de chats'],'Conversas':['Chats','Chats'],'Suas conversas aparecem aqui.':['Your chats show up here.','Tus chats aparecen aquí.'],'1 pergunta':['1 question','1 pregunta'],'{n} perguntas':['{n} questions','{n} preguntas'],
  'Tentar novamente':['Try again','Reintentar'],'Sem internet. Sua pergunta não foi enviada.':['No internet. Your question was not sent.','Sin internet. Tu pregunta no se envió.'],'Não consegui buscar seus dados agora. Nada foi alterado.':['I could not load your data right now. Nothing was changed.','No pude cargar tus datos ahora. No se cambió nada.'],
  'Ritmo da resposta':['Response pace','Ritmo de respuesta'],'Real':['Real','Real'],'Rápido':['Fast','Rápido'],'Conexão':['Connection','Conexión'],'Normal':['Normal','Normal'],'Falha nos dados':['Data failure','Fallo en los datos'],'Sem internet':['Offline','Sin internet'],
});
