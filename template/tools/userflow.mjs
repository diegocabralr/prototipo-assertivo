/* Gera src/telas/_uf-dados.js para o modo User flow: telas e ligações de figma/mapa.txt e uma miniatura de cada
   tela feita no próprio protótipo (abre o número do Figma e fotografa o celular).
   node tools/userflow.mjs            → dados + miniaturas (precisa do index.html montado; usa o Chrome do computador)
   node tools/userflow.mjs --sem-fotos → só os dados */
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';import {navegador,espera} from './chrome.mjs';
const R=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),OUT=path.join(R,'src/telas/_uf-dados.js');
const T={};let inicio=null;
for(const l of fs.readFileSync(path.join(R,'figma/mapa.txt'),'utf8').split('\n')){
  const c=l.split('|').map(x=>x.trim());
  let m=c[0].match(/^tela (\d+)$/);if(m){const [w,h]=(c[3]||'375x812').split('x').map(Number);T[m[1]]={n:+m[1],nome:c[2],w,h,folha:/folha/.test(c[4]||'')||undefined,ligas:[]};continue;}
  m=c[0].match(/^inicio (\d+)/);if(m){inicio=+m[1];continue;}
  m=c[0].match(/^liga (\d+) > (\S+)/);if(m&&T[m[1]]){const e=(c[3]||'').match(/espera (\d+)/);T[m[1]].ligas.push({para:/^\d+$/.test(m[2])?+m[2]:m[2],el:c[1],espera:e?+e[1]:undefined});}
}
const antigas=fs.existsSync(OUT)?(()=>{try{return JSON.parse(fs.readFileSync(OUT,'utf8').match(/\/\*IMG\*\/(.*)\/\*FIM\*\//s)[1]);}catch{return {};}})():{};
let img=antigas;
if(!process.argv.includes('--sem-fotos')){
  const nav=await navegador(),URL=path.join(R,'index.html');
  let p=null,usadas=0;const nova=async()=>{try{await p?.fecha();}catch{}p=await nav.pagina({largura:900,altura:1000,escala:.5});await p.abre(URL);await espera(800);usadas=0;};
  await nova();
  const nums=await p.roda(()=>Object.keys(FIGMA).filter(n=>typeof FIGMA[n]!=='string').map(Number));
  img={};
  for(const n of nums){
    // a página é trocada a cada 120 telas, para não pesar
    if(usadas++>=120)await nova();
    try{
      const ok=await p.roda(n=>{try{localStorage.clear();sessionStorage.clear();recomeca();return abreFigma(n);}catch(e){return String(e);}},n);
      if(ok!==true){console.log('tela',n,'não abriu:',ok);continue;}
      if(n%50===0)console.log('progresso',n);
      await espera(900);
      const clip=await p.roda(()=>{const r=document.querySelector('#screen').getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height};});
      const r=await p.c('Page.captureScreenshot',{format:'jpeg',quality:60,clip:{...clip,scale:1}});
      img[n]='data:image/jpeg;base64,'+r.data;
    }catch(e){console.log('tela',n,'sem miniatura:',String(e).split('\n')[0]);await nova();}
  }
  await nav.fecha();
}
fs.writeFileSync(OUT,`/* Gerado por tools/userflow.mjs: não edite. Telas e ligações do Figma (figma/mapa.txt) e miniaturas feitas no protótipo. */\nconst UF_DADOS={inicio:${inicio},telas:${JSON.stringify(T)},img:/*IMG*/${JSON.stringify(img)}/*FIM*/};\n`);
console.log('telas',Object.keys(T).length,'miniaturas',Object.keys(img).length,'tamanho',Math.round(fs.statSync(OUT).size/1024)+' KB');
