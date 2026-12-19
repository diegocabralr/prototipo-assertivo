/* Testa a camada de métricas: integridade dos dados e do mapa, e uma volta no navegador (screen_view, clique, destino, folha, painel, sitemap).
     node tools/metricas-testar.mjs      (precisa do index.html montado; usa o Chrome do computador, como os outros testes)
   Os exemplos saem dos próprios dados: a primeira tela do mapa com clique ligado, a primeira folha de MET_FOLHAS e o primeiro funil. */
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {navegador,espera} from './chrome.mjs';
const R=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),rd=f=>fs.readFileSync(path.join(R,f),'utf8');
const D=new Function(rd('src/telas/_met-dados.js').replace('const MET_DADOS=','return ').replace(/;\s*$/,''))();
const [MAPA,ALIAS,FOLHAS]=new Function(rd('src/telas/_met-mapa.js')+';return [MET_MAPA,MET_ALIAS,typeof MET_FOLHAS==="undefined"?{}:MET_FOLHAS]')();
let n=0;const falhas=[];const ok=(o,c)=>{n++;if(!c)falhas.push(o);};
const suf=(c,sn)=>c.id.startsWith(sn+'_')?c.id.slice(sn.length+1):c.id;
if(!Object.keys(D).length){console.log('Sem mapa de métricas (src/telas/_met-dados.js vazio): nada a testar.');process.exit(0);}
for(const [v,sn] of Object.entries(MAPA))if(typeof sn==='string')ok(`MET_MAPA.${v} aponta para screen_name que não existe: ${sn}`,!!D[sn]);
for(const [f,sn] of Object.entries(FOLHAS))ok(`MET_FOLHAS.${f} aponta para screen_name que não existe: ${sn}`,!!D[sn]);
for(const [sn,al] of Object.entries(ALIAS)){ok(`MET_ALIAS: screen_name ${sn} não existe`,!!D[sn]);for(const [a,s] of Object.entries(al))ok(`MET_ALIAS.${sn}.${a}: sufixo ${s} não existe`,!!D[sn]?.cliques.some(c=>suf(c,sn)===s));}
for(const t of Object.values(D)){ok(`${t.sn}: sem nenhum evento`,t.views.length+t.cliques.length+t.jornada.length>0);ok(`${t.sn}: content_id fora do padrão`,t.cliques.every(c=>/^[a-z0-9_.-]+$/.test(c.id)));}
const jornadaOrfa=Object.values(D).flatMap(t=>t.jornada.filter(j=>j.apos&&!t.cliques.some(c=>c.id===j.apos)).map(j=>t.sn+':'+j.ev));
ok('eventos de jornada ligados a clique que não existe: '+jornadaOrfa.join(', '),!jornadaOrfa.length);

/* navegador */
const nav=await navegador(),p=await nav.pagina({largura:1500,altura:900,escala:1});
try{
  await p.abre(path.join(R,'index.html'));await espera(1200);
  ok('MET existe',await p.roda(()=>typeof MET==='object'));
  ok('por padrão as métricas começam desligadas',await p.roda(()=>!document.body.classList.contains('met-on')));
  // a primeira tela do Figma que tem screen_name e algum botão ligado a um clique do mapa
  const ex=await p.roda(async()=>{MET.liga(true);for(const k of Object.keys(FIGMA).map(Number).sort((a,b)=>a-b)){const sn=MET.snDoFigma(k);if(!sn)continue;
      recomeca();if(!abreFigma(k))continue;await new Promise(r=>setTimeout(r,700));const s=stack.at(-1);if(MET.snDe(s)!==sn)continue;
      const b=[...s.el.querySelectorAll('[data-a]:not([data-a=nd]):not([data-a=back])')].find(b=>b.offsetWidth>6&&MET.casa(b,sn));
      if(b){b.dataset.metTeste=1;return{n:k,sn,id:MET.casa(b,sn).id};}}return null;});
  ok('há uma tela do mapa com clique ligado a um evento',!!ex);
  if(ex){
    const l1=await p.roda(()=>MET.log().map(e=>e.nome+':'+e.params.map(x=>x.k+'='+x.t).join(',')));
    ok(`abrir a tela ${ex.n} dispara screen_view ${ex.sn}`,l1.some(x=>x.startsWith('screen_view:screen_name='+ex.sn)));
    ok('há etiquetas sobre os elementos',(await p.roda(()=>document.querySelectorAll('#met-ov .met-ch').length))>0);
    ok('MET.destino vazio: nada enviado',await p.roda(()=>MET.destino===null));
    await p.roda(()=>{window.__env=[];MET.destino=(n,ps)=>window.__env.push([n,ps]);document.querySelector('[data-met-teste]').click();});await espera(700);
    ok(`tocar no botão dispara select_content ${ex.id}`,await p.roda(i=>MET.log().some(e=>e.nome==='select_content'&&e.params.some(x=>x.t===i)),ex.id));
    ok('com MET.destino definido, o evento chega com nome e parâmetros',await p.roda(()=>window.__env.length>0&&window.__env.every(([n,ps])=>typeof n==='string'&&ps&&typeof ps==='object')));
    await p.roda(()=>{MET.destino=null;});
  }
  // folha com título do mapa dispara o screen_view dela
  const [slug,fsn]=Object.entries(FOLHAS)[0]||[];
  if(slug){await p.roda(s=>{recomeca();sheet(`<h2>${s.replace(/-/g,' ').replace(/^./,c=>c.toUpperCase())}</h2><button data-a="closeSheet">x</button>`);},slug);await espera(600);
    ok(`folha "${slug}" dispara screen_view ${fsn}`,await p.roda(sn=>MET.log().some(e=>e.nome==='screen_view'&&e.params[0]?.t===sn),fsn));
    await p.roda(()=>closeSheet());await espera(400);}
  await p.roda(()=>PAINEL.abre('metricas'));await espera(500);
  ok('aba Métricas desenha o console',(await p.roda(()=>document.querySelectorAll('#pn-corpo .mt-ev').length))>0);
  const nf=await p.roda(()=>document.querySelectorAll('.mt-fc button').length);
  if(nf){await p.roda(()=>document.querySelector('.mt-fc button').click());await espera(400);
    ok('escolher um funil desenha os passos',(await p.roda(()=>document.querySelectorAll('.mt-fp').length))>=2);}
  if(await p.roda(()=>typeof UF!=='undefined'&&!!UF)){await p.roda(()=>{PAINEL.fecha();UF.modo(true);});await espera(2500);
    ok('sitemap mostra contagem de eventos nas telas',(await p.roda(()=>document.querySelectorAll('#uf .met-ub').length))>0);
    await p.roda(()=>UF.modo(false));}
  await p.roda(()=>MET.liga(false));await espera(300);
  ok('desligar remove as etiquetas',(await p.roda(()=>document.querySelectorAll('#met-ov .met-ch').length))===0);
  ok('zero erros no console: '+p.erros.slice(0,3).join(' | '),!p.erros.length);
}finally{await nav.fecha();}
console.log(`${n} verificações, ${falhas.length} falhas`);falhas.forEach(f=>console.log('FALHA '+f));process.exit(falhas.length?1:0);
