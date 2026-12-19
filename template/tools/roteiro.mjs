/* Partes comuns dos testes: abrir o protótipo, seguir um cenário pelo anel com toques reais e procurar problemas na tela. */
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {espera} from './chrome.mjs';
export const RAIZ=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export const TAMANHOS=[['computador',{largura:1280,altura:868}],['celular 390x844',{largura:390,altura:844,celular:true}],['celular 360x640',{largura:360,altura:640,celular:true}]];
export async function abreProto(nav,alvo,o={}){if(!alvo&&!fs.existsSync(path.join(RAIZ,'index.html'))){console.error('Ainda não há index.html. Rode node tools/montar.mjs antes.');await nav.fecha();process.exit(1);}const P=await nav.pagina(o);await P.abre(alvo||path.join(RAIZ,'index.html'));if(o.lg)await P.roda(l=>{idioma(l);},o.lg);await P.roda(()=>{if('ritmo'in CFG)CFG.ritmo='rapido';});return P;}
export const cenarios=P=>P.roda(()=>todos().map(c=>({id:c.id,l:c.l,n:(c.guia||[]).length})));

// espera a tela parar: sem animação com fim, sem botão girando e sem trava de toque
export const parado=P=>P.ate(()=>performance.now()>trava&&!document.querySelector('.bt.ld')&&!document.getAnimations().some(a=>a.playState==='running'&&a.effect?.getTiming().iterations!==Infinity&&!a.effect.target?.closest?.('#finger,#gd,.rip,#cfg,#panel'))||null,6000);

/* Segue o cenário tocando onde o anel está, como uma pessoa faria. Devolve '' se chegou ao fim, ou o que travou. cada(passo) roda depois de cada toque, e antes dele se o teclado estiver aberto. duplo: toca duas vezes seguidas em cada alvo. antes: roda antes de cada toque. logo: roda logo depois dele, com o botão ainda girando; se devolver true, para ali. */
/* Campo tocado pelo anel: digita o dado fictício de EXEMPLO (src/dados.js) pelo nome do campo (data-campo), como uma pessoa faria.
   Sem valor em EXEMPLO, números viram EXEMPLO.codigo e texto vira EXEMPLO.texto. */
export const DIGITA=()=>{const o=PAD,i=o?.campo||document.activeElement;if(!i?.matches?.('input,textarea')||i.value)return false;const E=typeof EXEMPLO!=='undefined'?EXEMPLO:{},k=i.dataset.campo||'',num=i.dataset.teclado==='num'||i.inputMode==='numeric';
  let v=String(E[k]??(num?(E.codigo||'1234'):(E.texto||'Teste')));if(num)v=v.replace(/\D/g,'');
  if(o&&A.tc)[...v].forEach(c=>A.tc(c));else{i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));}return true;};
export async function segue(P,id,{passos=99,cada,duplo,antes,logo}={}){
  await P.roda(i=>{window.__u='';feitos.delete(i);guiar(i);},id);if(cada)await cada(0);
  for(let n=1;n<=passos;n++){
    const r=await P.ate(i=>{if(!G||G.id!==i)return{fim:feitos.has(i)};const e=$('#gd');if(!e.classList.contains('on'))return null;const al=alvoGuia();if(!al)return null;const q=al.getBoundingClientRect(),u=[q.x,q.y,q.width].map(Math.round)+'|'+G.i+G.p[G.i];if(window.__u!==u){window.__u=u;return null;}window.__u='';return{x:q.x+q.width/2,y:q.y+q.height/2,s:G.p[G.i],i:G.i,dois:!al.closest('#pad,[aria-pressed],[role=switch],[aria-checked],[data-repete]')};},12000,id);
    if(!r){if(cada)await cada(n);const g=await P.roda(()=>G&&{i:G.i,s:G.p[G.i],t:tela().n});return `o anel não achou o alvo do passo ${(g?.i??0)+1}: ${g?.s} (tela ${g?.t})`;}
    if(r.fim!==undefined)return r.fim?'':'o cenário parou antes do fim';
    if(cada&&await P.roda(()=>!!PAD))await cada(n);
    await antes?.();await P.toca(r.x,r.y);if(duplo&&r.dois)await P.toca(r.x,r.y);if(logo&&await logo())return '';const andou=await P.ate((i,k,s)=>!G||G.id!==i||G.i!==k||G.p[G.i]!==s||G.para||null,1500,id,r.i,r.s);if(!andou)return `o toque não funcionou no passo ${r.i+1}: ${r.s}`;
    if(await P.roda(DIGITA))await espera(200);
    await espera(350);await parado(P);if(cada)await cada(n);
  }
  return '';
}

/* Fotos. Sem tam, a tela sai no tamanho exato do Figma, vezes a escala; com tam de celular ("390x700"), como em um celular, sem moldura.
   F.visivel(arq) salva o que aparece; F.inteira(arq), a tela toda, sem corte de rolagem. */
export async function fotografo(P,tam){
  const [w,h]=tam?tam.split('x').map(Number):[1280,await P.roda(()=>LH+56)];await P.tamanho(w,h);
  const exato=()=>tam?null:P.roda(()=>{fit();K=1;$('#phone').style.transform='none';$('#box').style.cssText=`width:${LW+24}px;height:${LH+24}px`;});await exato();
  const cel=()=>P.roda(()=>{const r=scr.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height};}),limpo=async()=>{await P.roda(()=>{$('#finger').style.display='none';$('#gd').classList.remove('on');$$('.rip').forEach(e=>e.remove());});await espera(60);},volta=()=>P.roda(()=>{$('#finger').style.display='';});
  return{exato,
    visivel:async arq=>{await limpo();await P.foto(arq,await cel());await volta();},
    inteira:async arq=>{const alt=await P.roda(()=>{const y=$('.sy',base());return y?Math.ceil(y.scrollHeight+base().offsetHeight-y.clientHeight):H;});await P.tamanho(1280,Math.max(868,alt+40));await espera(200);await limpo();
      await P.roda(h=>{K=1;H=h;$('#phone').style.cssText=`transform:none;border-radius:0;height:${h+24}px`;$('#stage').style.cssText='display:block;height:auto;padding:0';$('#box').style.cssText=`height:${h+24}px`;scr.style.cssText=`height:${h}px;border-radius:0`;$('#gd').classList.remove('on');},alt);await espera(250);await P.foto(arq,await cel());
      await P.roda(()=>{['#phone','#stage','#box','#screen'].forEach(s=>{$(s).style.cssText='';});});await P.tamanho(w,h);await P.roda(()=>fit());await exato();await volta();await espera(250);}};
}

/* Folha de contato: várias fotos em uma imagem só. L: [[legenda,arquivo]…] */
export async function folhaDeFotos(nav,L,out,col=6){if(!L.length)return;const G=await nav.pagina({largura:1500,altura:900,escala:1});await G.abre('data:text/html,<body>');
  const h=await G.roda(async(L,col)=>{document.body.style.cssText=`margin:8px;display:grid;grid-template-columns:repeat(${col},1fr);gap:8px;background:#777;font:12px/18px sans-serif;color:#fff;align-items:start`;document.body.innerHTML=L.map(([t,b])=>`<div><div style="height:18px;overflow:hidden"></div><img style="width:100%;display:block" src="data:image/png;base64,${b}"></div>`).join('');[...document.body.children].forEach((e,i)=>{e.firstChild.textContent=L[i][0];});await Promise.all([...document.images].map(i=>i.decode()));return document.documentElement.scrollHeight;},L.map(([t,f])=>[t,fs.readFileSync(f).toString('base64')]),col);
  await G.tamanho(1500,Math.min(h,16000));await G.foto(out);await G.fecha();}

/* O que está errado na tela aberta. ERRO precisa ser corrigido; VER é para conferir com o Figma. */
export const PROBLEMAS=()=>{
  const o=[],R=SH?$('#layer'):base(),s=scr.getBoundingClientRect(),cur=e=>(e.className?.baseVal??e.className??'').toString().split(' ')[0]+' "'+e.textContent.trim().replace(/\s+/g,' ').slice(0,36)+'"';
  const rgb=c=>{let m=c.match(/^rgba?\(([^)]+)\)/);if(m){const v=m[1].split(/[ ,/]+/).map(Number);return[v[0],v[1],v[2],v[3]??1];}m=c.match(/^color\(srgb ([^)]+)\)/);if(m){const v=m[1].split(/[ /]+/).map(Number);return[v[0]*255,v[1]*255,v[2]*255,v[3]??1];}return null;};
  const lum=c=>{const f=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2]);},sobre=(a,b)=>[0,1,2].map(i=>a[i]*a[3]+b[i]*(1-a[3])).concat(1);
  const fundo=e=>{const L=[];for(let n=e;n;n=n.parentElement){const c=getComputedStyle(n);if(c.backgroundImage!=='none'||+c.opacity<1)return null;const b=rgb(c.backgroundColor);if(!b)return null;if(b[3]>0)L.push(b);if(b[3]===1)break;if(n===scr)break;}let r=L.pop();if(!r||r[3]<1)return null;while(L.length)r=sobre(L.pop(),r);return r;};
  R.querySelectorAll('*').forEach(e=>{
    if(e.closest('[inert]'))return;const r=e.getBoundingClientRect();if(!r.width||!r.height)return;const c=getComputedStyle(e);if(c.visibility==='hidden')return;
    const txt=[...e.childNodes].filter(n=>n.nodeType===3&&n.data.trim()).map(n=>n.data).join(' ');
    if(!e.closest('.sx,svg')&&(r.right>s.right+1||r.left<s.left-1))o.push('ERRO sai da tela: '+cur(e));
    if(txt&&!e.closest('svg')){
      if(/undefined|NaN|\[object |\{\w+\}/.test(txt))o.push('ERRO texto quebrado: '+cur(e));
      const g=document.createRange();g.selectNodeContents(e);const q=g.getBoundingClientRect();if(c.display!=='inline'&&c.textOverflow!=='ellipsis'&&c.overflowX!=='auto'&&q.width>r.width+1)o.push('ERRO texto cortado: '+cur(e));
      if(PROJETO.fonte?.familia&&c.fontFamily.split(',')[0].replace(/["']/g,'')!==PROJETO.fonte.familia)o.push('ERRO fonte diferente da marca: '+cur(e));
      const f=rgb(c.color),b=f&&fundo(e);if(b&&!e.closest('[aria-disabled=true]')){const a=lum(sobre(f,b)),d=lum(b),k=(Math.max(a,d)+.05)/(Math.min(a,d)+.05),g=parseFloat(c.fontSize);if(k<(g>=24||(g>=18.66&&+c.fontWeight>=700)?3:4.5))o.push('VER contraste '+k.toFixed(1)+': '+cur(e));}
    }
    const a=e.dataset?.a;if(a&&!A[a])o.push('ERRO botão sem função (data-a="'+a+'"): '+cur(e));
    if(a&&!e.closest('#pad')&&visivel(e)){const w=r.width/K,h=r.height/K,x=r.x+r.width/2,y=r.y+r.height/2,meu=(p,q)=>{const z=document.elementFromPoint(p,q),n=z?.closest('[data-a]');return z&&(e.contains(z)||h>=24&&w>=24&&n&&!n.contains(e));};if(e.contains(document.elementFromPoint(x,y))&&((h<44&&!(meu(x,y-21*K)&&meu(x,y+21*K)))||(w<44&&!(meu(x-21*K,y)&&meu(x+21*K,y)))))o.push('VER alvo de toque com menos de 44 px ('+Math.round(w)+' × '+Math.round(h)+'): '+cur(e));}
    if(a&&!e.textContent.trim()&&!e.getAttribute('aria-label')&&!e.querySelector('[aria-label],input,textarea'))o.push('ERRO botão sem nome para leitor de tela (data-a="'+a+'")');
  });
  if(PAD){const b=PAD.el.getBoundingClientRect(),p=$('#pad');if(!p.getAnimations().length&&(b.bottom>s.top+(H-p.offsetHeight)*K+1||b.top<s.top))o.push('ERRO campo atrás do teclado: '+cur(PAD.el));}
  return[...new Set(o)];
};
export const problemas=P=>P.roda(PROBLEMAS);
