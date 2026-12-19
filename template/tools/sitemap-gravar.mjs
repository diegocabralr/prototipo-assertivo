/* Grava o caminho feliz de todos os cenários (como o botão "Gravar todos" da visão Caminhos do Sitemap) e salva em src/telas/_uf-caminhos.js.
     node tools/sitemap-gravar.mjs
   Demora uns 10 minutos. Cenário que parou no meio fica de fora do arquivo e é listado no fim. Rode node tools/montar.mjs depois. */
import fs from 'node:fs';import path from 'node:path';import {navegador,espera} from './chrome.mjs';import {RAIZ} from './roteiro.mjs';
const nav=await navegador(),P=await nav.pagina({largura:1440,altura:900,escala:1});
await P.c('Page.navigate',{url:'file:///'+path.join(RAIZ,'index.html').replace(/\\/g,'/').replace(/^\//,'')+'?userflow'});await P.ate(()=>!!document.querySelector('#uf-vw'),20000);await espera(1500);
await P.roda(()=>{localStorage.removeItem('uf-caminhos');localStorage.removeItem('uf-cerros');document.querySelector('#uf-vw [data-v=caminhos]').click();document.querySelector('#uf-gt').click();});
const t0=Date.now();for(;;){await espera(5000);if(await P.roda(()=>/Gravar todos/.test(document.querySelector('#uf-gt').textContent)))break;if(Date.now()-t0>3600000)break;}
const r=await P.roda(()=>({c:JSON.parse(localStorage.getItem('uf-caminhos')||'{}'),e:JSON.parse(localStorage.getItem('uf-cerros')||'{}')}));
// quem parou no lote (estado sujo do cenário anterior, ritmo rápido) tenta de novo sozinho, em página nova e no ritmo normal
for(const id of Object.keys(r.e)){const Q=await nav.pagina({largura:1440,altura:900,escala:1});await Q.c('Page.navigate',{url:'file:///'+path.join(RAIZ,'index.html').replace(/\\/g,'/').replace(/^\//,'')+'?userflow'});await Q.ate(()=>!!document.querySelector('#uf-vw'),20000);await espera(1500);
  await Q.roda(()=>{document.querySelector('#uf-vw [data-v=caminhos]').click();});await Q.roda(i=>{document.querySelector(`[data-rodar="${i}"]`).click();},id);
  const t1=Date.now();for(;;){await espera(3000);if(await Q.roda(i=>!document.querySelector(`.uf-cn[data-c="${i}"] .uf-cnh .st`)?.textContent.startsWith('Rodando'),id))break;if(Date.now()-t1>120000)break;}
  const q=await Q.roda(i=>({c:JSON.parse(localStorage.getItem('uf-caminhos')||'{}')[i],e:JSON.parse(localStorage.getItem('uf-cerros')||'{}')[i]}),id);
  if(q.c&&!q.e){r.c[id]=q.c;delete r.e[id];}}
await nav.fecha();
const o={};for(const k of Object.keys(r.c).filter(k=>!r.e[k]).sort())o[k]=r.c[k];
fs.writeFileSync(path.join(RAIZ,'src/telas/_uf-caminhos.js'),'/* Gerado por tools/sitemap-gravar.mjs: não edite. Caminho feliz de cada cenário (números de tela do Figma), gravado tocando o cenário até o fim; a busca e a visão Caminhos do Sitemap usam. O que a pessoa grava no navegador vale mais que este arquivo. */\nwindow.UF_CAMINHOS='+JSON.stringify(o)+';\n');
console.log(Object.keys(o).length+' cenários gravados; pararam no meio: '+(Object.entries(r.e).map(([k,v])=>k+' ('+v+')').join('; ')||'nenhum'));
