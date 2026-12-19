/* Testa as regras e os números direto, sem abrir tela. conferir.mjs também roda este arquivo.
     node tools/regras.mjs
   Os testes ficam em testes/regras.js e enxergam tudo o que há em src/dados.js:
     zera()                              volta ao estado inicial
     igual('o que confere',valor,esperado)
     noFigma('onde aparece',valorNoFigma,valorCalculado)      diferente não é erro: entra na lista do que contar na entrega */
import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import {fileURLToPath,pathToFileURL} from 'node:url';
const R=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),rd=f=>fs.readFileSync(path.join(R,f),'utf8').replace(/^﻿/,'');
export function testaRegras(){
  const F='testes/regras.js',falhas=[],difere=[],dif=(a,b)=>typeof a==='number'&&typeof b==='number'?Math.abs(a-b)>1e-9:JSON.stringify(a)!==JSON.stringify(b);let n=0;if(!fs.existsSync(path.join(R,F)))return{n,falhas,difere,sem:true};
  const x={console,__igual:(o,a,b)=>{n++;if(dif(a,b))falhas.push(`${o}: deu ${JSON.stringify(a)}, esperado ${JSON.stringify(b)}`);},__fig:(o,a,b)=>{n++;if(dif(a,b))difere.push(`${o}: ${a} no Figma, ${b} no protótipo`);}};vm.createContext(x);
  try{vm.runInContext(`const PROJETO=${JSON.stringify(JSON.parse(rd('projeto.json')))},ICONES={},IMG={};\n${rd('src/pecas.js')}\n${rd('src/dados.js')}\n${fs.readdirSync(path.join(R,'src/telas')).filter(f=>f.endsWith('.js')).map(f=>(rd('src/telas/'+f).match(/\/\/#REGRAS[^\n]*\n([\s\S]*?)\n\/\/#FIM/)||[])[1]||'').join('\n')}\n${fs.readdirSync(path.join(R,'src/telas')).filter(f=>(f.endsWith('-regras.js')||f.endsWith('-dados.js'))).map(f=>rd('src/telas/'+f)).join('\n')}\nconst igual=__igual,noFigma=__fig,zera=()=>{S=estado0();};PRONTO=true;\n{${rd(F)}\n}`,x);}catch(e){falhas.push('os testes pararam: '+e.message);}
  return{n,falhas,difere,sem:!n&&!falhas.length};
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){const r=testaRegras();r.falhas.forEach(x=>console.log('ERRO '+x));if(r.difere.length)console.log('Diferente do Figma, para contar na entrega:\n'+r.difere.map(x=>'  '+x).join('\n'));console.log(r.sem?'sem testes em testes/regras.js':`${r.n} regras conferidas, ${r.falhas.length} erros`);process.exitCode=r.falhas.length?1:0;}
