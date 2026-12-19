/* Lê o mapa de métricas (Figma "Mapa de métricas", extraído para metricas/raw/*.txt) e gera src/telas/_met-dados.js.
   node tools/metricas-gerar.mjs [pasta-raw]   (padrão: metricas/raw) */
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const R=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),dir=process.argv[2]||path.join(R,'metricas/raw');
const par=s=>{const o={};(s||'').split(';').filter(Boolean).forEach(x=>{const i=x.indexOf('=');if(i<0)return;const k=x.slice(0,i),v=x.slice(i+1);o[k]=/^\[.*\]$/.test(v)?v.slice(1,-1).split('¦').map(z=>z.trim()):v;});return o;};
const D={};let linhas=0;
for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.txt')).sort()){
  const fluxo=f.slice(0,-4);let sn=null,pg=null,nome=null,ultC=null;
  for(const L of fs.readFileSync(path.join(dir,f),'utf8').split('\n')){
    if(!L.trim())continue;
    if(L.startsWith('## ')){const m=L.match(/^## (\S+) (.*?) \[([^\]]*)\](?: journey=(.*))?$/);if(!m){console.warn('cabeçalho ?',L);continue;}
      [,pg,nome]=m;sn=m[3]==='undefined'?null:m[3];if(!sn){sn=fluxo+'_'+nome.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');console.warn('sem screen_name:',nome,'->',sn);}
      const t=D[sn]??={sn,fluxo,nome:nome.split(' · ')[0],journey:null,telas:[],views:[],cliques:[],erros:[],jornada:[]};
      if(m[4]&&!t.journey&&!/^a jornada/.test(m[4]))t.journey=m[4].replace(/^\[|\]$/g,'').split(' | ')[0];
      t.telas.push({pg:+pg||pg,nome});ultC=null;continue;}
    const t=D[sn];if(!t)continue;linhas++;const p=L.replace(/ \| /g,'¦').split('|'),k=p[0];
    if(k==='V')t.views.push({pg,nome,params:par(p[2]),obs:p[3]||''});
    else if(k==='E')t.erros.push(par(p[2]));
    else if(k[0]==='C'){const id=p[1];ultC=id;if(!t.cliques.some(c=>c.id===id))t.cliques.push({n:+k.slice(1),id,tipo:p[2],params:par(p[3]),obs:p[4]||''});}
    else if(k==='J'){if(!t.jornada.some(j=>j.ev===p[1]&&j.apos===ultC))t.jornada.push({ev:p[1],apos:ultC,params:par(p[2])});}}
}
for(const k of Object.keys(D)){const t=D[k];if(!t.views.length&&!t.cliques.length&&!t.jornada.length){console.warn('sem eventos, ignorado:',k);delete D[k];}}
const out=`/* Gerado por tools/metricas-gerar.mjs a partir do Figma "Mapa de métricas": não edite. Uma entrada por screen_name. */\nconst MET_DADOS=${JSON.stringify(D)};\n`;
fs.writeFileSync(path.join(R,'src/telas/_met-dados.js'),out);
const T=Object.values(D);console.log(T.length+' screen_names,',T.reduce((n,t)=>n+t.cliques.length,0)+' cliques,',T.reduce((n,t)=>n+t.jornada.length,0)+' eventos de jornada,',T.reduce((n,t)=>n+t.views.length,0)+' visualizações; '+(out.length/1024).toFixed(0)+' KB');
