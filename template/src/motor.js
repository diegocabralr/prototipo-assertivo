/* Motor: escala, dedo, arraste com inércia, pilha de telas, folhas, avisos e teclado.
   Não precisa ser alterado para fazer um protótipo novo: telas entram em src/telas, cenários em src/cen. */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const scr=$('#screen'), RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const OUT='cubic-bezier(.2,.8,.2,1)',[LW,LH]=PROJETO.tela;          // largura e altura da tela no Figma
let H=LH,K=1,timers=new Set();const A={};                           // A.nome=(valor,botao,evento)=>…  é chamada por data-a="nome" data-v="valor"
const later=(f,ms)=>{const id=setTimeout(()=>{timers.delete(id);f();},window.RAPIDO?0:ms);timers.add(id);return id;};   // RAPIDO é ligado pelos testes
const cada=(ms,f)=>setInterval(()=>{if(!window.RAPIDO&&!document.hidden)f();},ms);                                      // valor que anda sozinho: cotação, cronômetro
let icK=0;const icIds=x=>{if(!x.includes(' id="'))return x;const k='_'+(++icK);return x.replace(/ id="([^"]+)"/g,' id="$1'+k+'"').replace(/url\(#([^)]+)\)/g,'url(#$1'+k+')').replace(/href="#([^"]+)"/g,'href="#$1'+k+'"');};
const ic=(n,c='',s)=>{const x=ICONES[n];if(!x){console.warn('Ícone que não existe: '+n);return '';}return icIds(`<svg class="i ${c}" ${s?`width="${s}" height="${s}"`:''} aria-hidden="true"`+x.slice(4).replace(s?/ width="[^"]*" height="[^"]*"/:/^$/,''));};
const SPIN='<svg class="spin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/></svg>';   // troque pelo carregando do DS
const CHK='<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2.5 7.3l3 3 6-6.3"/></svg>';

function fit(){
  const IW=Math.min(innerWidth,document.documentElement.clientWidth||innerWidth,visualViewport?.width||innerWidth),IH=Math.min(innerHeight,visualViewport?.height||innerHeight);
  const toque=matchMedia('(pointer:coarse)').matches,m=IW<=480||(toque&&(IW<=560||IH<=560)); // tela cheia só em celular; janela estreita no computador mantém a moldura
  document.body.classList.toggle('m',m);
  const box=$('#box'),ph=$('#phone'),PW=LW+24,PH=LH+24;
  if(m){K=IW/LW;H=Math.max(600,Math.round(IH/K));K=Math.min(K,IH/H);box.style.width=LW*K+'px';box.style.height=IH+'px';box.style.marginLeft=(IW-LW*K)/2+'px';}
  else{H=LH;K=Math.min(1.12,(innerHeight-32)/PH);const AW=$('#page').clientWidth||innerWidth,alto=(AW-PW*K)/2<$('#cfg').offsetWidth+28;document.body.classList.toggle('alto',alto);if(alto)K=Math.min(1.12,(innerHeight-92)/PH,(AW-32)/PW);box.style.width=PW*K+'px';box.style.height=PH*K+'px';box.style.marginLeft='';}
  ph.style.transform=`scale(${K})`;scr.style.height=H+'px';
  stack.forEach(s=>s.fit?.());
}

const pt=e=>{const r=scr.getBoundingClientRect();return{x:(e.clientX-r.left)/K,y:(e.clientY-r.top)/K};};

/* ---------- Dedo ---------- */
const fg=$('#finger');
addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'){fg.classList.remove('on');return;}
  document.body.classList.remove('kb');
  const p=pt(e),on=(p.x>=0&&p.y>=0&&p.x<=LW&&p.y<=H&&!!e.target.closest?.('#screen'))||!!d;
  fg.classList.toggle('on',on); if(!on)return;
  fg.style.transform=`translate(${p.x}px,${p.y}px)`;
  fg.classList.toggle('hot',!!e.target.closest?.('[data-a]:not([data-a=nd]),input,textarea,[data-drag]'));
});
document.documentElement.addEventListener('pointerleave',()=>fg.classList.remove('on'));
const ESC=[];                                                        // módulos que tratam o Esc antes da pilha: devolvem true se trataram
addEventListener('keydown',e=>{if(e.key==='Tab'){document.body.classList.add('kb');fg.classList.remove('on');}if(e.key==='Escape'){if(cfgAberta()&&document.body.classList.contains('m'))abreCfg(false);else if(PAD)padOff();else if(SH)closeSheet();else if(!ESC.some(f=>f())&&stack.length>1)A.back();}});
function onda(p){const r=document.createElement('i');r.className='rip';r.style.left=p.x+'px';r.style.top=p.y+'px';scr.append(r);setTimeout(()=>r.remove(),560);}

/* ---------- Toque e arraste ---------- */
let d=null,noclick=false,inert=0;const DRAG={};
const canS=(el,ax)=>ax==='x'?el.scrollWidth>el.clientWidth+1:el.scrollHeight>el.clientHeight+1;
function finder(n,ax){while(n&&n!==scr){if(n.classList?.contains(ax==='x'?'sx':'sy')&&canS(n,ax))return n;n=n.parentElement;}return null;}
function unpress(){if(d?.b){d.b.classList.remove('press');d.b=null;}}
scr.addEventListener('pointerdown',e=>{
  if(e.button)return;noclick=false;cancelAnimationFrame(inert);
  const p=pt(e);d={p0:p,p,tm:performance.now(),vx:0,vy:0,ax:null,t:e.target,ty:e.pointerType,h:null,sc:null};
  const b=e.target.closest('[data-a]');if(b){const bb=b;d.b=bb;bb.classList.add('press');}
  if(e.pointerType==='mouse'){fg.classList.add('down');onda(p);}
});
addEventListener('pointermove',e=>{
  if(!d)return;if(e.pointerType==='mouse'&&e.buttons===0){fim();return;}
  const p=pt(e),dx=p.x-d.p0.x,dy=p.y-d.p0.y,n=performance.now(),dtm=Math.max(1,n-d.tm);
  d.vx=.7*(p.x-d.p.x)/dtm+.3*d.vx;d.vy=.7*(p.y-d.p.y)/dtm+.3*d.vy;d.p=p;d.tm=n;
  if(!d.ax){
    if(Math.hypot(dx,dy)<7)return;
    d.ax=Math.abs(dx)>Math.abs(dy)?'x':'y';unpress();noclick=true;
    const g=d.t.closest('[data-drag]'),hd=g&&DRAG[g.dataset.drag];
    if(hd&&hd.ax===d.ax){d.h=hd;d.s=hd.start(g);}
    else if(d.ty==='mouse'){d.sc=finder(d.t,d.ax);if(d.sc){if(d.ax==='x')pega(d.sc);d.s0=d.ax==='x'?d.sc.scrollLeft:d.sc.scrollTop;}}
  }
  if(d.h)d.h.move(dx,dy,d.s);
  else if(d.sc){
    const a=d.ax==='x',w=d.s0-(a?dx:dy),mx=a?d.sc.scrollWidth-d.sc.clientWidth:d.sc.scrollHeight-d.sc.clientHeight;
    if(a)d.sc.scrollLeft=w;else d.sc.scrollTop=w;
    const ov=w<0?-w:w>mx?mx-w:0,c=a?d.sc:d.sc.firstElementChild; // nas pontas, a faixa cede um pouco
    if(c){c.style.transition='none';c.style.transform=ov?`translate${a?'X':'Y'}(${Math.sign(ov)*Math.pow(Math.abs(ov),.72)}px)`:'';d.ov=c;}
  }
});
function fim(){
  if(!d)return;fg.classList.remove('down');unpress();const q=d;d=null;
  if(performance.now()-q.tm>90)q.vx=q.vy=0;
  if(q.h)q.h.end(q.vx,q.vy,q.s);
  else if(q.sc){
    if(q.ov&&q.ov.style.transform){q.ov.style.transition='transform .45s '+OUT;q.ov.style.transform='';}
    const a=q.ax==='x';if(a&&q.sc.snp)return encaixa(q.sc,q.s0,-q.vx),void setTimeout(()=>{noclick=false;},0);
    let vl=-(a?q.vx:q.vy)*16;if(Math.abs(vl)>1){let last=performance.now();const st=n=>{const k=Math.min(3,(n-last)/16.7);last=n;if(a)q.sc.scrollLeft+=vl*k;else q.sc.scrollTop+=vl*k;vl*=Math.pow(.95,k);if(Math.abs(vl)>.25)inert=requestAnimationFrame(st);};inert=requestAnimationFrame(st);}
  }
  setTimeout(()=>{noclick=false;},0);
}
addEventListener('pointerup',fim);addEventListener('pointercancel',fim);
/* Rolagem horizontal. Nas faixas de cartões o encaixe do navegador desfazia cada passo do arraste do mouse e a faixa saltava
   de um cartão para outro; agora ele fica desligado enquanto o dedo arrasta e a faixa desliza até o cartão ao soltar. */
const temEncaixe=c=>c.snp??=getComputedStyle(c).scrollSnapType!=='none';
function pega(c){const s=temEncaixe(c);c.rl?.();if(s)c.style.scrollSnapType='none';}
const paradas=c=>{const L=[...c.children].filter(e=>e.offsetWidth),m=c.scrollWidth-c.clientWidth,x0=L[0]?.offsetLeft||0;return L.map(e=>Math.max(0,Math.min(m,e.offsetLeft-x0)));};
const perto=(L,x)=>L.reduce((m,p,i)=>Math.abs(p-x)<Math.abs(L[m]-x)?i:m,0);
function rolaX(c,x,dst=null){
  pega(c);c.dst=dst;const a=c.scrollLeft;x=Math.max(0,Math.min(c.scrollWidth-c.clientWidth,x));
  const fimR=()=>{c.rl=null;c.dst=null;if(c.snp)c.style.scrollSnapType='';};if(Math.abs(x-a)<.5)return fimR();
  const p=tween(a,x,Math.min(560,320+Math.abs(x-a)*.4),z=>{c.scrollLeft=z;},fimR);
  c.rl=livre=>{p();c.rl=null;c.dst=null;if(livre&&c.snp)c.style.scrollSnapType='';};
}
function encaixa(c,s0,v){const P=paradas(c),x=c.scrollLeft,i0=perto(P,s0);let i=perto(P,x+v*140);
  const s=Math.sign(x-s0),p=P[i0+s]; // um peteleco, ou pouco mais de um quarto do caminho, já passa para o próximo
  if(i===i0&&p!=null&&(v*s>.3||(v*s>-.1&&Math.abs(x-s0)>.28*Math.abs(p-P[i0]))))i+=s;
  if(c.ir)c.ir(i);else rolaX(c,P[i],i);}
// No toque quem encaixa é o navegador; se ele parar entre dois cartões, a faixa termina o caminho
function assenta(c,ok){let tq=0,s0=null;const q=()=>{clearTimeout(c.tm);c.tm=setTimeout(()=>{if(tq||d?.sc===c||c.rl)return q();const x=c.scrollLeft,P=paradas(c);if(Math.abs(P[perto(P,x)]-x)>1.5)encaixa(c,s0??x,0);else ok?.();s0=null;},100);};
  c.addEventListener('scroll',q);c.addEventListener('touchstart',()=>{tq=1;s0=c.scrollLeft;},{passive:true});['touchend','touchcancel'].forEach(n=>c.addEventListener(n,()=>{tq=0;q();}));}
// Cartões com marcadores: vivo(i) acompanha a rolagem; parou(i) troca o conteúdo ligado ao cartão
function pagina(c,i0,vivo,parou){let j=i0;const ve=i=>{if(i!==j){const de=j;j=i;vivo(i,de);}};
  c.addEventListener('scroll',()=>ve(c.dst??perto(paradas(c),c.scrollLeft)));assenta(c,()=>parou?.(j));
  c.ir=i=>{ve(i);rolaX(c,paradas(c)[i],i);parou?.(i);};}
const centro=(c,e)=>e.offsetLeft-c.firstElementChild.offsetLeft+(parseFloat(getComputedStyle(c).paddingLeft)||0)-(c.clientWidth-e.offsetWidth)/2;
const centra=(c,e)=>{if(c&&e)rolaX(c,centro(c,e));};
// Rolagem do próprio aparelho (toque ou trackpad) assume no meio do movimento
['wheel','touchstart'].forEach(n=>scr.addEventListener(n,e=>{if(n==='wheel'&&Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;e.target.closest?.('.sx')?.rl?.(1);},{passive:true}));
scr.addEventListener('dragstart',e=>e.preventDefault());
let trava=0;
scr.addEventListener('click',e=>{
  if(noclick){noclick=false;e.stopPropagation();e.preventDefault();return;}
  const b=e.target.closest('[data-a]');
  if(b){if(b.getAttribute('aria-disabled')==='true'||performance.now()<trava)return;A[b.dataset.a]?A[b.dataset.a](b.dataset.v,b,e):(console.warn('Ação que não existe: '+b.dataset.a),dica());setTimeout(guiaTick,30);return;}
});
const trancar=ms=>{trava=performance.now()+(RM||window.RAPIDO?0:ms);};
const tela=()=>stack.at(-1),base=()=>stack.at(-1).el;
const visivel=el=>{const r=el.getBoundingClientRect(),q=scr.getBoundingClientRect();return r.width>0&&r.bottom>q.top+8&&r.top<q.bottom-8&&r.right>q.left+4&&r.left<q.right-4;};

/* ---------- Pilha de telas ----------
   V.nome=(p,s)=>html desenha · M.nome=s=>{} liga eventos (opcional) · s.p guarda o estado da tela (só dados: ele é salvo) */
const stack=[];const V={},M={};
function cria(n,p){if(!V[n]){console.warn('Tela que não existe: '+n);n=PROJETO.inicio;p={};}const el=document.createElement('section');el.className='scr '+n;const s={n,p:p||{},el};el.innerHTML=V[n](s.p,s);return s;}
const an=(el,k,ms,o={})=>el.animate(k,{duration:RM?1:ms,easing:OUT,fill:'backwards',...o});
/* Abre uma tela. dir: 'x' entra pelo lado (avança), 'y' sobe (tarefa nova), 'o' nasce em círculo do botão passado em b. */
function push(n,p,dir='x',b){
  padOff();fechaToast();const a=tela(),s=cria(n,p);s.dir=dir;if(dir==='o'){const r=b?.getBoundingClientRect(),q=scr.getBoundingClientRect();s.org=r?[(r.left+r.width/2-q.left)/K,(r.top+r.height/2-q.top)/K]:[LW/2,H];}
  $('#stack').append(s.el);stack.push(s);M[n]?.(s);a.el.inert=true;trancar(dir==='o'?CIRC:260);
  passa(a.el,s.el,s,1,()=>{if(tela()!==a)a.el.style.visibility='hidden';});salva();return s;
}
/* A tela que sai some antes de a outra aparecer: nunca há duas telas legíveis ao mesmo tempo nem um corte entre elas.
   O lado do movimento conta a hierarquia: entrar anda para a frente (ou sobe), voltar anda para trás (ou desce). */
/* Etapas de um questionário (cadastro, perguntas em sequência): quando as duas telas têm barra de progresso ([data-etapas], com um
   filho por etapa e .on nas feitas), a tela não troca inteira. O que tem [data-fixo] (topo, barra de progresso, rodapé, fundo) fica
   parado, o segmento do progresso enche (ou esvazia, ao voltar) e só o miolo sai e entra, com 24 px de deslocamento. Sem piscar: o fundo
   da tela nova fica transparente até o fim, para o miolo antigo e o novo se cruzarem sobre o mesmo fundo. Peça pronta: etapas(n,de) em pecas.js. */
const FIXO='[data-fixo],[data-etapas],[data-fundo]',PARADO='[data-fixo],[data-etapas]';
const etapaDe=el=>el.querySelector(':scope>[data-etapas],:scope>[data-fixo]>[data-etapas]');
const miolo=el=>[...el.children].filter(c=>!c.matches(FIXO));
// o progresso anda de um segmento para o outro: o que mudou de estado enche (ou esvazia) da esquerda para a direita
function progAnda(pn,a0,a1){if(RM||pn.length<2||a0===a1)return;const de=Math.min(a0,a1),ate=Math.max(a0,a1),sobe=a1>a0;
  pn.forEach((i,k)=>{if(k<de||k>=ate)return;i.style.backgroundImage='linear-gradient(var(--txt),var(--txt))';i.style.backgroundRepeat='no-repeat';
    if(sobe)i.style.backgroundColor='color-mix(in srgb,var(--txt) 16%,transparent)';
    const q=i.animate([{backgroundSize:sobe?'0% 100%':'100% 100%'},{backgroundSize:sobe?'100% 100%':'0% 100%'}],{duration:320,delay:60,easing:'cubic-bezier(0.4,0,0.2,1)',fill:'both'});
    q.onfinish=()=>{q.cancel();i.style.cssText='';};});}
function etapa(sai,entra,s,ok){
  const E_DEC='cubic-bezier(0.05,0.7,0.1,1)',E_STD='cubic-bezier(0.4,0,0.2,1)',x=24*s;
  const pa=[...etapaDe(sai).children],pn=[...etapaDe(entra).children],on=L=>L.filter(i=>i.classList.contains('on')).length,a0=on(pa),a1=on(pn);
  // o que a tela antiga tinha de fixo já está desenhado igual na nova: some na hora, só o miolo antigo desaparece com suavidade
  // a tela de cima (a nova, ao avançar; a que sai, ao voltar) fica sem fundo para deixar ver o miolo da de baixo
  const cima=s>0?entra:sai,baixo=s>0?sai:entra;
  [...sai.children].filter(c=>c.matches(PARADO)).forEach(e=>{e.style.visibility='hidden';});
  if(s<0)[...baixo.children].filter(c=>c.matches(PARADO)).forEach(e=>{e.style.visibility='';});
  cima.style.background='transparent';const bg=cima.querySelector(':scope>[data-fundo]');if(bg)bg.style.visibility='hidden';
  if(!RM){
    miolo(sai).forEach(e=>e.animate([{opacity:1,transform:'none'},{opacity:0,transform:`translateX(${-x/2}px)`}],{duration:110,easing:'ease-in',fill:'both'}));
    miolo(entra).forEach((e,i)=>an(e,[{opacity:0,transform:`translateX(${x}px)`},{opacity:1,transform:'none'}],320,{easing:E_DEC,delay:100+Math.min(i,3)*30}));
    progAnda(pn,a0,a1);
  }
  setTimeout(()=>{cima.style.background='';if(bg)bg.style.visibility='';ok();[...sai.children].forEach(e=>{e.style.visibility='';e.getAnimations().forEach(q=>q.cancel());});},RM?0:440);
}
function passa(sai,entra,o,s,ok){const dir=o.dir,E=dir==='x'?'X':'Y',n=(dir==='x'?32:48)*s;
  [sai,entra].forEach(e=>e.getAnimations().forEach(a=>{if(!(a instanceof CSSTransition))a.cancel();}));
  if(dir==='x'&&etapaDe(sai)&&etapaDe(entra))return etapa(sai,entra,s,ok);
  if(dir==='o')return circulo(s>0?entra:sai,o.org,s,ok);
  const q=an(sai,[{opacity:1,transform:'none'},{opacity:0,transform:`translate${E}(${-n/3}px)`}],90,{easing:'ease-in',fill:'both'});q.onfinish=()=>{ok();q.cancel();};
  an(entra,[{opacity:0,transform:`translate${E}(${n}px)`},{opacity:1,transform:'none'}],300,{delay:RM?0:80});
}
/* A tela nasce do botão e volta para ele. Tempos medidos quadro a quadro em um app real: o círculo acelera até cobrir a tela,
   a tela fica opaca nos primeiros 250 ms e só então sobe o que tem data-ultimo. Fechar é o mesmo filme ao contrário. */
const CIRC=450;
function circulo(nova,[x,y],s,ok){
  const R=Math.hypot(Math.max(x,LW-x),Math.max(y,H-y)),o={direction:s>0?'normal':'reverse',fill:'both'};
  const c=an(nova,[{clipPath:`circle(0px at ${x}px ${y}px)`},{clipPath:`circle(${R}px at ${x}px ${y}px)`}],CIRC,{...o,easing:'cubic-bezier(.2,0,.6,.4)'});
  // .999 até o fim: com opacidade 1, o Chrome em tela de alta densidade pinta de cinza a volta do círculo (recorte + desfoque)
  const q=an(nova,[{opacity:0,easing:'cubic-bezier(.6,.5,.7,.9)'},{opacity:.999,offset:250/CIRC},{opacity:.999}],CIRC,{...o,easing:'linear'});
  c.onfinish=()=>{ok();c.cancel();q.cancel();};
  if(s>0)$$('[data-ultimo]',nova).forEach(e=>an(e,[{opacity:0,transform:'translateY(48px)'},{opacity:1,transform:'none'}],333,{easing:'cubic-bezier(.3,.5,.2,.7)',delay:RM?0:CIRC-16}));
}
function pop(k=1){
  padOff();const s=tela();if(stack.length<2)return;fechaToast();const tirar=stack.splice(Math.max(1,stack.length-k));const a=tela();
  tirar.forEach(x=>{x.off?.();if(x!==s)x.el.remove();});a.el.style.visibility='';a.el.inert=false;trancar(s.dir==='o'?CIRC:260);atualiza(a);s.el.inert=true;passa(s.el,a.el,s,-1,()=>s.el.remove());salva();
}
/* Abre a tela de conclusão e tira da pilha o que já foi enviado: voltar dela cai na tela de onde a tarefa começou, e não em um formulário já confirmado.
   fica = quantas telas continuam embaixo, contando a inicial */
function pushFim(n,p,dir='y',fica=1){const s=push(n,p,dir);stack.splice(fica,Math.max(0,stack.length-1-fica)).forEach(x=>{x.off?.();setTimeout(()=>x.el.remove(),RM?0:200);});return s;}
function atualiza(s){ // redesenha mantendo a rolagem
  if(s.up){s.up();return;}const ps=$$('.sy,.sx',s.el).map(x=>[x.scrollTop,x.scrollLeft]);
  // etapa de questionário na mesma tela (as perguntas mudam por muda({etapa})): só o miolo troca, o progresso anda
  const pr0=etapaDe(s.el),a0=pr0?[...pr0.children].filter(i=>i.classList.contains('on')).length:0,velho=pr0&&!RM?miolo(s.el):[];
  s.el.innerHTML=V[s.n](s.p,s);
  const pr1=velho.length&&etapaDe(s.el),a1=pr1?[...pr1.children].filter(i=>i.classList.contains('on')).length:0;
  if(pr1&&a1!==a0){const x=a1>a0?24:-24;progAnda([...pr1.children],a0,a1);
    velho.forEach(e=>{e.inert=true;e.style.pointerEvents='none';s.el.append(e);e.animate([{opacity:1,transform:'none'},{opacity:0,transform:`translateX(${-x/2}px)`}],{duration:110,easing:'ease-in',fill:'both'}).onfinish=()=>e.remove();});
    miolo(s.el).filter(e=>!velho.includes(e)).forEach((e,i)=>an(e,[{opacity:0,transform:`translateX(${x}px)`},{opacity:1,transform:'none'}],320,{easing:'cubic-bezier(0.05,0.7,0.1,1)',delay:100+Math.min(i,3)*30}));}
  $$('.sy,.sx',s.el).forEach((x,i)=>{if(ps[i]){x.scrollTop=ps[i][0];x.scrollLeft=ps[i][1];}});M[s.n]?.(s);
}
// Muda o estado da tela aberta e redesenha: muda({aba:'fotos'})
const muda=(p,s=tela())=>{Object.assign(s.p,p);atualiza(s);salva();};
const tudo=()=>stack.forEach(atualiza);
A.back=()=>pop();

/* ---------- Folha ---------- */
let SH=null;
function sheet(html,o={}){if(TS&&!o.toast)fechaToast();
  const h0=SH&&o.troca?SH.c.offsetHeight+(SH.y||0):0;if(SH)SH.el.remove(),SH=null;const el=document.createElement('div');el.className=(o.cls||'')+(o.x?' comx':'');el.innerHTML=`<div class="ov"></div><div class="sht" role="dialog" aria-modal="true" data-drag="sheet"><button class="ic" data-a="closeSheet" aria-label="${t('Fechar')}">${ic('fechar')}</button><div class="shc"><div class="grb"><i class="gb"></i></div>${html}</div></div>`;
  TP?.remove();TP=null;$('#layer').append(el);SH={el,c:$('.sht',el)};base().inert=true;if(h0){$('.ov',el).style.animation='none';an(SH.c,[{transform:`translateY(${SH.c.offsetHeight-h0}px)`},{transform:'none'}],320);$$('.shc>:not(.grb)',el).forEach(x=>an(x,[{opacity:0},{opacity:1}],240));}else an(SH.c,[{transform:'translateY(100%)'},{transform:'none'}],420);trancar(220);$('.ov',el).onclick=e=>{e.stopPropagation();if(!noclick&&performance.now()>=trava)closeSheet();};
}
function closeSheet(cb){if(PAD)padOff();if(!SH){cb?.();return;}const s=SH;SH=null;base().inert=false;s.el.inert=true;const y=s.y||0;
  an($('.ov',s.el),[{opacity:1},{opacity:0}],260,{fill:'forwards'});an(s.c,[{transform:`translateY(${y}px)`},{transform:'translateY(115%)'}],300,{fill:'forwards',easing:'cubic-bezier(.4,0,.8,.4)'}).onfinish=()=>{s.el.remove();};later(()=>cb?.(),RM?10:240);}
DRAG.sheet={ax:'y',start:()=>0,move:(x,y)=>{if(!SH)return;SH.y=y>0?y:-Math.pow(-y,.6);SH.c.style.transform=`translateY(${SH.y}px)`;},end:(a,b)=>{if(!SH)return;if((SH.y||0)>110||b>.55)closeSheet();else{const y=SH.y;SH.y=0;SH.c.style.transform='';an(SH.c,[{transform:`translateY(${y}px)`},{transform:'none'}],320);}}};
/* Folha com um campo numérico e o teclado aberto.
   o:{ti, sub, rot (rótulo do campo), val, tipo:'money'|'int', btn, ajuda:v=>texto, vale:v=>bool, ok:v=>…} */
let CP=null;const cpTxt=()=>CP.tipo==='int'?num(CP.v,0):din(CP.v);
function campo(o){CP={...o,v:o.val||0};sheet(`<h2>${o.ti}</h2>${o.sub?`<p class="lab">${o.sub}</p>`:''}<button class="box cpb" data-a="cpFoc" style="--bgf:var(--card)"><label>${o.rot}</label><b class="cpv"></b><i class="cur"></i></button><p class="fon cph"></p>${btn(o.btn||t('Concluir'),'cpOk')}`);cpVe();A.cpFoc();}
const cpVe=()=>{const e=SH?.el;if(!e||!CP)return;$('.cpv',e).textContent=cpTxt();$('.cph',e).innerHTML=CP.ajuda?.(CP.v)||'';$('[data-a=cpOk]',e).setAttribute('aria-disabled',String(!(CP.vale?CP.vale(CP.v):CP.v>0)));};
A.cpFoc=()=>{if(!PAD)padOn({el:$('.cpb',SH.el),tipo:CP.tipo==='int'?'int':'money',val:()=>CP.v,set:v=>{CP.v=v;cpVe();}});};
A.cpOk=()=>{const c=CP;closeSheet(()=>c.ok?.(c.v));};
// Se a folha fechar ou a tela mudar durante o giro, a ação não acontece: quem desistiu não pode ver o pedido feito
const gira=(b,ms,cb)=>{if(b.classList.contains('ld'))return;b.insertAdjacentHTML('beforeend',`<span class="sp">${SPIN}</span>`);void b.offsetWidth;b.classList.add('ld');b.setAttribute('aria-busy','true');trancar(ms);later(()=>{if(b.isConnected&&!b.closest('[inert]'))cb();},ms);};
// Termina o giro quando o botão continua na tela
const parou=b=>{if(!b?.isConnected)return;b.classList.remove('ld');b.removeAttribute('aria-busy');later(()=>$('.sp',b)?.remove(),300);};

/* ---------- Avisos ---------- */
let TS=null,tsT,TP=null,tpT;
// altura ocupada no pé da tela: teclado, ou o que estiver marcado com data-rodape
function pe(){if(PAD)return $('#pad').offsetHeight;const s=scr.getBoundingClientRect(),y=$$('[data-rodape]',base()).filter(visivel).map(e=>(e.getBoundingClientRect().top-s.top)/K);return y.length?H-Math.min(...y):32;}
/* Confirmação de uma ação feita, sempre no snackbar. Trocar de tela fecha o aviso: chame depois de push ou pop. o: {err:1} = não deu certo; {act:'acao',v:'valor',rot:'Ver'} = botão; {ms} = duração */
function aviso(msg,o={}){
  if(TS)TS.remove();clearTimeout(tsT);TP?.remove();TP=null;const el=document.createElement('div');el.className='tst'+(o.err?' err':'');el.setAttribute('role','status');
  el.innerHTML=`<i class="okk">${ic(o.err?'fechar':'check','',12)}</i><span class="grow">${msg}</span>${o.act?`<button class="bt p" data-a="${o.act}"${o.v!=null?` data-v="${o.v}"`:''}><span class="lb">${o.rot||t('Ver')}</span></button>`:''}<button class="x" data-a="fechaAviso" aria-label="${t('Fechar')}">${ic('fechar','',20)}</button>`;
  el.style.bottom=pe()+24+'px';scr.append(el);TS=el;an(el,[{transform:'translateY(260px)'},{transform:'none'}],460);tsT=setTimeout(fechaToast,o.ms||3800);
}
function fechaToast(){if(!TS)return;const e=TS;TS=null;clearTimeout(tsT);an(e,[{transform:'none'},{transform:'translateY(260px)'}],260,{fill:'forwards',easing:'ease-in'}).onfinish=()=>e.remove();}
// dica() só diz o que não faz parte do protótipo. data-a="nd" marca esses pontos
function dica(m){TP?.remove();clearTimeout(tpT);TP=document.createElement('div');TP.className='tip';TP.setAttribute('role','status');TP.textContent=t(m||'Esta área não faz parte do protótipo');TP.style.bottom=(TS?parseFloat(TS.style.bottom)+TS.offsetHeight:pe())+12+'px';scr.append(TP);an(TP,[{transform:'translate(-50%,16px)',opacity:0},{transform:'translate(-50%,0)',opacity:1}],240);tpT=setTimeout(()=>{TP?.remove();TP=null;},2200);}
A.closeSheet=()=>closeSheet();A.fechaAviso=()=>fechaToast();A.padOff=()=>padOff();A.nd=()=>dica();

/* ---------- Teclado desenhado (o físico funciona junto) ----------
   Campo de texto: qualquer <input> ou <textarea> dentro da tela abre o teclado sozinho ao receber foco.
   data-campo="nome" guarda o que foi digitado em s.p.nome. Número e valor: use campo({…}), acima. */
let PAD=null,MAI=false,SIM=false;
const tcl=(c,x='')=>`<button data-a="tc" data-v="${esc(c)}" tabindex="-1" ${x}>${esc(MAI?c.toUpperCase():c)}</button>`;
const letras=()=>{const L=SIM?['1234567890','-/:;()$&@"','.,?!\'%+']:['qwertyuiop','asdfghjkl','zxcvbnm'],f=r=>[...r].map(c=>tcl(c)).join('');
  return `<div class="kr">${f(L[0])}</div><div class="kr">${f(L[1])}</div><div class="kr"><button class="w f" data-a="tcMai" tabindex="-1" aria-label="${t('Maiúsculas')}">${ic('seta-cima','',20)}</button><div class="kr g1">${f(L[2])}</div><button class="w f" data-a="tc" data-v="<" tabindex="-1" aria-label="${t('Apagar')}">${ic('apagar','',20)}</button></div>
  <div class="kr"><button class="w q" data-a="tcSim" tabindex="-1">${SIM?'ABC':'123'}</button><button class="sp" data-a="tc" data-v=" " tabindex="-1">${t('espaço')}</button>${PAD?.envia?`<button class="w q" data-a="tcEnviar" tabindex="-1">${t('enviar')}</button>`:`<button class="w q" data-a="padOff" tabindex="-1">${t('concluído')}</button>`}</div>`;};
// Teclado de telefone (CPF, data, código): números com as letras embaixo, como no iPhone
const fone=()=>`<div class="g">${[['1',''],['2','ABC'],['3','DEF'],['4','GHI'],['5','JKL'],['6','MNO'],['7','PQRS'],['8','TUV'],['9','WXYZ']].map(([c,l])=>`<button data-a="tc" data-v="${c}" tabindex="-1"><span>${c}<small>${l}</small></span></button>`).join('')}<button class="n" data-a="padOff" tabindex="-1">+ * #</button><button data-a="tc" data-v="0" tabindex="-1">0</button><button class="n" data-a="tc" data-v="<" tabindex="-1" aria-label="${t('Apagar')}">${ic('apagar','',22)}</button></div>`;
const numeros=()=>`<div class="g">${[1,2,3,4,5,6,7,8,9].map(c=>`<button data-a="tc" data-v="${c}">${c}</button>`).join('')}<button class="n" data-a="padOff">${t('Concluir')}</button><button data-a="tc" data-v="0">0</button><button class="n" data-a="tc" data-v="<" aria-label="${t('Apagar')}">${ic('apagar','',22)}</button></div>`;
function padOn(o){ // o:{el, tipo:'txt'|'int'|'money', campo (txt), val, set (número), abre, done, envia (troca a tecla concluído por enviar)}
  if(PAD&&PAD.el===o.el){if(o.tipo!=='txt')padOff();return;}padOff(true);PAD=o;o.novo=true;o.el.classList.add('foc');const p=$('#pad');MAI=SIM=false;p.className=o.tipo==='txt'?'txt on':'on';p.innerHTML=o.tipo==='txt'?(o.campo.dataset.teclado==='num'?fone():letras()):numeros();if(o.campo?.dataset.teclado==='num')p.classList.add('fone');
  scr.style.setProperty('--pad',p.offsetHeight+'px');scr.classList.add('pd');fechaToast();o.abre?.(true);
  const c=o.el.closest('.sy'),y=(o.el.getBoundingClientRect().bottom-scr.getBoundingClientRect().top)/K-(H-p.offsetHeight-16);if(c&&y>0&&!o.abre)tween(c.scrollTop,c.scrollTop+y,320,v=>{c.scrollTop=v;});
}
function padOff(troca){if(!PAD)return;const o=PAD;PAD=null;o.el.classList.remove('foc');if(o.tipo==='txt')o.campo.blur();o.done?.();if(!troca){$('#pad').classList.remove('on');scr.classList.remove('pd');}o.abre?.(false);}
A.tc=c=>{const o=PAD;if(!o)return;
  if(o.tipo==='txt'){const i=o.campo,a=i.selectionStart??i.value.length,b=i.selectionEnd??a;if(MAI&&c!=='<')c=c.toUpperCase();c==='<'?i.setRangeText('',a===b?Math.max(0,a-1):a,b,'end'):i.setRangeText(c,a,b,'end');i.dispatchEvent(new Event('input',{bubbles:true}));if(MAI){MAI=false;$('#pad').innerHTML=letras();}return;}
  const m=o.tipo==='money'?CENT:1;let n=Math.round(o.val()*m).toString();if(o.novo&&c!=='<')n='0';o.novo=false;n=c==='<'?n.slice(0,-1)||'0':n+c;if(n.length>(o.tipo==='money'?9:5))return;o.set(+n/m);};
A.tcEnviar=()=>PAD?.envia?.();A.tcMai=()=>{MAI=!MAI;$('#pad').innerHTML=letras();};A.tcSim=()=>{SIM=!SIM;MAI=false;$('#pad').innerHTML=letras();};
addEventListener('keydown',e=>{if(!PAD||PAD.tipo==='txt')return;if(/^\d$/.test(e.key))A.tc(e.key);else if(e.key==='Backspace')A.tc('<');else if(e.key==='Enter'){e.preventDefault();padOff();}});
// tocar no teclado desenhado ou em um botão não tira o foco do campo: sem isso, o teclado fecha no meio do toque e o botão foge do dedo
scr.addEventListener('mousedown',e=>{if(e.target.closest('#pad')||(PAD?.tipo==='txt'&&e.target.closest('[data-a]')&&!e.target.matches('input,textarea')))e.preventDefault();});
scr.addEventListener('focusin',e=>{const i=e.target;if(!i.matches('input,textarea')||i.closest('[data-tec=proprio]'))return;i.setAttribute('inputmode','none');padOn({el:i.closest('.box')||i,tipo:'txt',campo:i});});
scr.addEventListener('focusout',e=>{if(PAD?.campo===e.target)setTimeout(()=>{if(PAD?.campo===e.target&&document.activeElement!==e.target)padOff();},0);});
scr.addEventListener('input',e=>{const n=e.target.dataset.campo;if(n){tela().p[n]=e.target.value;salva();}});

/* ---------- Número que gira ----------
   odo(el,'R$ 214,00') leva o texto de el ao novo valor, algarismo por algarismo, e no fim deixa só o texto */
function odo(el,txt){
  const de=el.odo||el.textContent;if(RM||de===txt){el.textContent=txt;return;}
  const f=getComputedStyle(el),c=document.createElement('canvas').getContext('2d');c.font=`${f.fontWeight} ${f.fontSize} ${f.fontFamily}`;
  const N=[...txt],A0=[...de],dif=A0.length-N.length,o=document.createElement('span');o.className='odo';o.setAttribute('aria-hidden','true');
  const alvo=N.map((x,i)=>{const u=document.createElement('u');u.style.width=c.measureText(x).width+'px';const s=u.appendChild(document.createElement('s'));o.append(u);if(!/\d/.test(x)){s.textContent=x;return null;}s.innerHTML='0123456789'.replace(/\d/g,'<em>$&</em>');const a=A0[i+dif];return[s,/\d/.test(a)?+a:0,+x];});
  el.odo=txt;el.setAttribute('aria-label',txt);el.replaceChildren(o);const n=(el.odoN=(el.odoN||0)+1),y=v=>`translateY(${-v*1.4}em)`;
  alvo.forEach(a=>{if(a)an(a[0],[{transform:y(a[1])},{transform:y(a[2])}],560,{fill:'both'});});
  later(()=>{if(el.odoN!==n)return;el.odo='';el.removeAttribute('aria-label');el.textContent=txt;},600);
}
const tween=(a,b,ms,f,ok)=>{const t0=performance.now();let id;const e=x=>1-Math.pow(1-x,3);const st=n=>{const x=RM?1:Math.min(1,(n-t0)/ms);f(a+(b-a)*e(x));if(x<1)id=requestAnimationFrame(st);else ok?.();};id=requestAnimationFrame(st);return()=>cancelAnimationFrame(id);};