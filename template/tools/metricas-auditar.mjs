/* Audita a ligação clique → evento: abre cada tela do protótipo que tem screen_name no mapa e confere quais elementos tocáveis casam com um evento.
   Escreve metricas/LACUNAS.md (elementos sem evento no mapa e eventos sem elemento no estado padrão da tela).
     node tools/metricas-auditar.mjs   (precisa de index.html montado; usa o Chrome do computador, como os outros testes) */
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {navegador,espera} from './chrome.mjs';
const R=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const nav=await navegador(),p=await nav.pagina({largura:1500,altura:900,escala:1}),erros=p.erros;
await p.abre(path.join(R,'index.html'));await espera(1200);
const nums=await p.roda(()=>{const seen=new Set(),r=[];for(const k of Object.keys(FIGMA)){const sn=MET.snDoFigma(+k);if(sn&&!seen.has(sn)){seen.add(sn);r.push([+k,sn]);}}return r;});
const out=[];
for(const [n] of nums){
  await p.roda(n=>{MET.liga(true);abreFigma(n);},n);await espera(900);
  const r=await p.roda(()=>{const s=stack.at(-1),sn=MET.snDe(s);if(!sn)return null;
    const L=[...s.el.querySelectorAll('[data-a]:not([data-a=nd])')].filter(b=>b.offsetWidth>6&&b.offsetHeight>6&&!b.closest('[inert]'));
    const M=new Map(L.map(b=>[b,MET.casa(b,sn)])),usados=new Set([...M.values()].filter(Boolean).map(c=>c.id));
    return {sn,tot:L.length,ok:L.filter(b=>M.get(b)).length,
      sem:[...new Set(L.filter(b=>!M.get(b)).map(b=>b.dataset.a+' “'+(b.getAttribute('aria-label')||b.textContent||'').trim().replace(/\s+/g,' ').slice(0,28)+'”'))],
      fal:MET.dados[sn].cliques.filter(c=>!usados.has(c.id)).map(c=>c.id.slice(sn.length+1))};});
  if(r)out.push({n,...r});
}
await nav.fecha();
const T=out.reduce((a,x)=>a+x.tot,0),O=out.reduce((a,x)=>a+x.ok,0);
let md=`# Ligação clique → evento: lacunas\n\nGerado por \`tools/metricas-auditar.mjs\`. ${out.length} telas do protótipo com screen_name no mapa; **${O} de ${T} elementos tocáveis (${Math.round(100*O/(T||1))}%) casam com um evento**. O resto é lacuna do mapa (o botão existe e o mapa não prevê evento) ou botão decorativo.\n\n## Elementos sem evento no mapa\n`;
for(const x of out.filter(x=>x.sem.length))md+=`- **${x.sn}** (${x.n}): ${x.sem.join('; ')}\n`;
md+=`\n## Eventos do mapa sem elemento no estado padrão da tela\nSão de outros estados (aviso, erro, cenário do painel) ou de elementos fora da tela.\n`;
for(const x of out.filter(x=>x.fal.length))md+=`- **${x.sn}**: ${x.fal.join(', ')}\n`;
fs.writeFileSync(path.join(R,'metricas/LACUNAS.md'),md);
console.log(`${out.length} telas · ${O}/${T} elementos com evento (${Math.round(100*O/(T||1))}%)`,erros.length?'erros: '+erros.slice(0,3):'');
