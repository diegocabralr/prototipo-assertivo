/* Matrix caseiro: roda os fluxos principais em vários aparelhos e aponta o que corta, sobrepõe ou foge da tela, comparando com o aparelho base.
   Mesmo fluxo em vários aparelhos, texto grande e paisagem, rodando no Chrome local, sem conta e sem custo.
     CHROME=/caminho/chrome node tools/matrix.mjs                         fluxos principais, todos os aparelhos
     node tools/matrix.mjs --fluxos=01,03 --aparelhos=se,android        só alguns
     node tools/matrix.mjs --alvo=https://endereco/ --saida=revisoes/matrix
   Saída: <saida>/relatorio.md, relatorio.json e prints dos achados em <saida>/prints/.
   ERRO = algo novo que só acontece naquele aparelho (não existe no base). BASE = já existe no base, vale em todos. */
import fs from 'node:fs';import path from 'node:path';import {navegador,espera} from './chrome.mjs';import {abreProto,segue,PROBLEMAS,RAIZ} from './roteiro.mjs';

export const APARELHOS={
  base:{nome:'iPhone 14 (base)',largura:390,altura:844,celular:true},
  se:{nome:'iPhone SE',largura:375,altura:667,celular:true},
  pro:{nome:'iPhone 14 Pro Max',largura:430,altura:932,celular:true},
  android:{nome:'Android médio (Pixel 7)',largura:412,altura:915,celular:true},
  pequeno:{nome:'Android pequeno',largura:360,altura:640,celular:true},
  paisagem:{nome:'iPhone 14 na horizontal',largura:844,altura:390,celular:true},
  'texto130':{nome:'iPhone 14, texto 130%',largura:390,altura:844,celular:true,texto:1.3},
  'texto150se':{nome:'iPhone SE, texto 150%',largura:375,altura:667,celular:true,texto:1.5},
};
// Fluxos principais: testes/fluxos.json (lista de ids de cenários). Sem o arquivo, entram todos os cenários com guia.
const FJ=path.join(RAIZ,'testes/fluxos.json');
export const FLUXOS_PRINCIPAIS=fs.existsSync(FJ)?JSON.parse(fs.readFileSync(FJ,'utf8')):null;

/* Cortes que o PROBLEMAS do roteiro não pega: botão fora da tela, botão coberto por outro, folha mais alta que a tela e conteúdo sem rolagem */
export const CORTES=()=>{
  const o=[],R=SH?$('#layer'):base(),s=scr.getBoundingClientRect(),nome=e=>(e.dataset?.a?'['+e.dataset.a+'] ':'')+'"'+e.textContent.trim().replace(/\s+/g,' ').slice(0,30)+'"';
  const rola=e=>{for(let n=e.parentElement;n&&n!==scr;n=n.parentElement){const c=getComputedStyle(n);if(/(auto|scroll)/.test(c.overflowY+c.overflowX)&&(n.scrollHeight>n.clientHeight+2||n.scrollWidth>n.clientWidth+2))return n;}return null;};
  R.querySelectorAll('[data-a]:not([data-a=nd])').forEach(e=>{
    if(e.closest('[inert],#pad')||!visivel(e))return;const r=e.getBoundingClientRect();if(!r.width||!r.height)return;const x=r.x+r.width/2,y=r.y+r.height/2;
    const sc=rola(e),t0=sc?.scrollTop;if(sc)e.scrollIntoView({block:'center',inline:'center'});const q=e.getBoundingClientRect(),cx=q.x+q.width/2,cy=q.y+q.height/2;
    if(!sc&&(q.bottom>s.bottom+2||q.top<s.top-2||q.right>s.right+2||q.left<s.left-2))o.push('ERRO botão fora da tela, sem rolagem: '+nome(e));
    else if(cy>s.top&&cy<s.bottom&&cx>s.left&&cx<s.right){const z=document.elementFromPoint(cx,cy);if(z&&!e.contains(z)&&!z.contains(e)&&!z.closest('[data-a],#finger,#gd,.rip,#cfg,#panel'))o.push('ERRO botão coberto por '+(z.className?.baseVal??z.className??z.tagName).toString().split(' ')[0]+(sc?' mesmo rolando':'')+': '+nome(e));}
    if(sc)sc.scrollTop=t0;
  });
  if(SH){const c=$('.shc',SH.el)||SH.c,q=SH.c?.getBoundingClientRect();if(q&&(q.top<s.top-1))o.push('ERRO folha mais alta que a tela (topo cortado)');}
  // texto sobreposto: dois blocos de texto folha com retângulos que se cruzam bastante
  const L=[...R.querySelectorAll('*')].filter(e=>!e.closest('[inert],svg')&&[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())&&e.children.length===0&&visivel(e)).slice(0,160);
  for(let i=0;i<L.length;i++){const a=L[i].getBoundingClientRect();if(!a.width||!a.height)continue;for(let j=i+1;j<L.length;j++){if(L[i].contains(L[j])||L[j].contains(L[i]))continue;const b=L[j].getBoundingClientRect();if(!b.width||!b.height)continue;
    const w=Math.min(a.right,b.right)-Math.max(a.left,b.left),h=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);const topo=(e,r)=>{const z=document.elementFromPoint(Math.min(Math.max(r.x+r.width/2,s.left+1),s.right-1),Math.min(Math.max(r.y+r.height/2,s.top+1),s.bottom-1));return z&&(e.contains(z)||z.contains(e));};
    if(w>4&&h>Math.min(a.height,b.height)*.45&&topo(L[i],a)&&topo(L[j],b)&&getComputedStyle(L[i]).position!=='absolute'&&getComputedStyle(L[j]).position!=='absolute'){o.push('ERRO textos sobrepostos: '+nome(L[i])+' e '+nome(L[j]));}}}
  return[...new Set(o)];
};
const AUMENTA=k=>{[...scr.querySelectorAll('*')].filter(x=>[...x.childNodes].some(c=>c.nodeType===3&&c.textContent.trim())&&!x.dataset.mxtx).forEach(x=>{const f=parseFloat(getComputedStyle(x).fontSize);x.dataset.mxtx='1';x.style.fontSize=f*k+'px';});};

/* Quem usa digita no campo aberto: se o teclado está aberto e o campo vazio, escreve um exemplo pelo teclado do protótipo (A.tc) */
// digita no teclado do protótipo com os dados fictícios de EXEMPLO (src/dados.js), pelo nome do campo
const DIGITA=()=>{const o=PAD;if(!o||o.tipo!=='txt'||o.campo.value)return;const E=typeof EXEMPLO!=='undefined'?EXEMPLO:{},k=o.campo.dataset.campo||'',ex=String(E[k]??(o.campo.dataset.teclado==='num'?(E.codigo||'4821'):(E.texto||'Teste')));[...ex].forEach(c=>A.tc(c));};
const tela=P=>P.roda(()=>(stack.length?tela().n:'?')+(SH?' + folha':''));
const norm=m=>m.replace(/\d+(\.\d+)?/g,'#').replace(/"[^"]*"/g,'"…"');   // compara achados sem depender de número ou de texto


/* Escreve relatorio.md a partir do resultado (também usado para juntar relatórios de rodadas em paralelo) */
export function escreve(res,saida){
  const fluxos=res.fluxos,aparelhos=res.aparelhos,ordem=['base',...aparelhos.filter(a=>a!=='base')];
  const md=['# Matrix: fluxos em vários aparelhos','',`Rodado em ${res.data.slice(0,10)}. Aparelho base: ${APARELHOS.base.nome}. Fluxos: ${fluxos.length}. Aparelhos: ${ordem.map(a=>APARELHOS[a]?.nome).join(', ')}.`,''];
  const por={};res.achados.forEach(a=>(por[a.aparelho]??=[]).push(a));
  md.push('## Resumo','','| Aparelho | Achados novos |','|---|---|',...ordem.filter(a=>a!=='base').map(a=>`| ${APARELHOS[a]?.nome} | ${(por[a]||[]).length} |`),'');
  for(const ap of ordem.filter(a=>a!=='base')){const L=por[ap]||[];if(!L.length)continue;md.push(`## ${APARELHOS[ap].nome}`,'');
    for(const a of L)md.push(`- **${a.fluxo}** · ${a.tela} · ${a.msg}${a.foto?` ([print](prints/${a.foto}))`:''}`);md.push('');}
  const bs=Object.entries(res.base).flatMap(([f,L])=>L.map(a=>`- **${f}** · ${a.tela} · ${a.msg}`));
  md.push('## Já existe no aparelho base','',...(bs.length?bs:['Nada.']),'');
  if(res.falhas.length)md.push('## Fluxos que não chegaram ao fim ou deram erro no console','',...res.falhas.map(f=>`- ${f.fluxo} · ${APARELHOS[f.aparelho].nome}: ${f.msg}`),'');
  fs.writeFileSync(path.join(saida,'relatorio.md'),md.join('\n'));
}

export async function roda({alvo,fluxos=FLUXOS_PRINCIPAIS,aparelhos=Object.keys(APARELHOS),saida='revisoes/matrix',log=console.log}={}){
  const nav=await navegador(),prints=path.join(saida,'prints');fs.mkdirSync(prints,{recursive:true});
  if(!fluxos){const P0=await abreProto(nav,alvo,{escala:1});fluxos=await P0.roda(()=>todos().filter(c=>c.guia?.length).map(c=>c.id));await P0.fecha();}
  const res={data:new Date().toISOString(),fluxos,aparelhos,achados:[],base:{},falhas:[]};
  const ordem=['base',...aparelhos.filter(a=>a!=='base')];
  for(const id of fluxos){
    for(const ap of ordem){
      const A=APARELHOS[ap];if(!A)continue;
      const P=await abreProto(nav,alvo,{largura:A.largura,altura:A.altura,celular:A.celular,escala:1});const achados=new Map(),fotos=new Map();
      const olha=async n=>{
        await P.roda(DIGITA);
        if(A.texto)await P.roda(AUMENTA,A.texto);await espera(60);
        const L=[...await P.roda(PROBLEMAS),...await P.roda(CORTES)].filter(m=>/^ERRO/.test(m)&&!/fonte diferente/.test(m));const onde=await tela(P);
        for(const m of L){const k=onde+' | '+m;if(!achados.has(k)){let foto='';
          if(ap!=='base'){const k=ap+'|'+onde;if(!fotos.has(k)){foto=`${id}-${ap}-${achados.size}.png`;fotos.set(k,foto);await P.foto(path.join(prints,foto));}else foto=fotos.get(k);}achados.set(k,{passo:n,tela:onde,msg:m,foto});}}};
      let fim='';try{fim=await segue(P,id,{cada:olha});}catch(e){fim='falha: '+e.message.split('\n')[0];}
      if(fim)res.falhas.push({fluxo:id,aparelho:ap,msg:fim});
      if(ap==='base'){res.base[id]=[...achados.values()].map(a=>({tela:a.tela,msg:a.msg}));}
      else{const base=new Set((res.base[id]||[]).map(a=>a.tela+'|'+norm(a.msg)));
        for(const a of achados.values())if(!base.has(a.tela+'|'+norm(a.msg)))res.achados.push({fluxo:id,aparelho:ap,...a});}
      if(P.erros.length)res.falhas.push({fluxo:id,aparelho:ap,msg:'console: '+P.erros.slice(0,2).join(' ; ')});
      await P.fecha();
    }
    log(`${id}: ${res.achados.filter(a=>a.fluxo===id).length} achados novos`);
  }
  await nav.fecha();
  fs.writeFileSync(path.join(saida,'relatorio.json'),JSON.stringify(res,null,1));
  escreve(res,saida);return res;
}
if(import.meta.url===('file://'+process.argv[1])){
  const a=Object.fromEntries(process.argv.slice(2).filter(x=>x.startsWith('--')).map(x=>x.slice(2).split('=')));
  if(a.junta){   // node tools/matrix.mjs --junta=pasta1,pasta2 --saida=pasta: junta rodadas feitas em paralelo (cada uma com --fluxos diferentes)
    const R=a.junta.split(',').map(d=>JSON.parse(fs.readFileSync(path.join(d,'relatorio.json'),'utf8')));const T={...R[0],fluxos:R.flatMap(r=>r.fluxos),achados:R.flatMap(r=>r.achados),falhas:R.flatMap(r=>r.falhas),base:Object.assign({},...R.map(r=>r.base))};
    fs.mkdirSync(path.join(a.saida,'prints'),{recursive:true});R.forEach((r,i)=>{const d=a.junta.split(',')[i];for(const f of fs.readdirSync(path.join(d,'prints')))fs.copyFileSync(path.join(d,'prints',f),path.join(a.saida,'prints',f));});
    fs.writeFileSync(path.join(a.saida,'relatorio.json'),JSON.stringify(T,null,1));escreve(T,a.saida);console.log('Juntado em '+a.saida);process.exit(0);}
  const r=await roda({alvo:a.alvo,fluxos:a.fluxos?.split(','),aparelhos:a.aparelhos?.split(','),saida:a.saida||path.join(RAIZ,'revisoes/matrix')});
  console.log(`\n${r.achados.length} achados novos, ${r.falhas.length} falhas. Relatório: ${a.saida||'revisoes/matrix'}/relatorio.md`);
}
