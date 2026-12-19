/* Simulate caseiro: uma persona com um objetivo tenta chegar lá usando só a interface (toques reais, sem saber os nomes das telas), e o relatório mostra onde ela trava.
   Aqui o "usuário" é um navegador guloso: lê os rótulos dos botões, escolhe o que mais combina com o objetivo
   (dicas em português) e evita repetir o que já tocou. Quando nada combina, ele "chuta": isso é registrado como hesitação, o ponto onde uma pessoa de verdade ficaria perdida.
     CHROME=/caminho/chrome node tools/simulate.mjs                       todos os objetivos
     node tools/simulate.mjs --objetivos=reservar,renovar --saida=revisoes/simulate
   Cada objetivo: persona do painel, o que ela quer, dicas de palavras e como saber que deu certo
   (sucesso: chegar na tela final do cenário guiado "cena", ou uma função que olha o estado). Saída: relatorio.md, relatorio.json e prints dos pontos de hesitação. */
import fs from 'node:fs';import path from 'node:path';import {navegador,espera} from './chrome.mjs';import {abreProto,segue,parado,PROBLEMAS,RAIZ} from './roteiro.mjs';

/* Objetivos do projeto: testes/objetivos.json, uma lista como
   [{"id":"comprar","persona":"novo","quer":"Cliente novo quer comprar um produto","dicas":["comprar","produto","confirmar"],"cena":"01"}]
   persona: id de uma persona do painel. dicas: palavras que uma pessoa procuraria, da mais forte para a mais fraca.
   Sucesso: "cena" (tocar na última ação do cenário guiado), "tela" (chegar nessa tela) ou "sucesso" (expressão sobre o estado, ex. "S.pedidos.length>2"). */
const OJ=path.join(RAIZ,'testes/objetivos.json');
export const OBJETIVOS=fs.existsSync(OJ)?JSON.parse(fs.readFileSync(OJ,'utf8')):[];

const sem=s=>(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
if(!OBJETIVOS.length&&import.meta.url===('file://'+process.argv[1])){console.error('Sem objetivos: escreva testes/objetivos.json (formato no topo deste arquivo).');process.exit(1);}
const OBSERVA=()=>{
  const R=PAD?$('#pad'):SH?$('#layer'):base(),acoes=[...R.querySelectorAll('[data-a]')].concat(!TS||PAD||SH?[]:[...TS.querySelectorAll('[data-a]')])
    .filter(e=>e.dataset.a!=='nd'&&!e.closest('[inert]')&&e.getAttribute('aria-disabled')!=='true'&&getComputedStyle(e).visibility!=='hidden'&&e.getBoundingClientRect().width>0);
  document.querySelectorAll('[data-sim]').forEach(e=>delete e.dataset.sim);acoes.forEach((e,i)=>e.dataset.sim=i);
  // o título da seção que vem antes do botão ("Meu progresso" antes de "Mostrar todos"): uma pessoa lê isso antes de tocar
  const tits=[...R.querySelectorAll('h1,h2,h3,h4,[class*=sec],[class*=-tt],[class*=-ti]')].filter(h=>!h.querySelector('[data-a]')&&h.innerText.trim()&&h.innerText.length<60);
  const ctx=e=>{let u='';for(const h of tits){if(h.compareDocumentPosition(e)&Node.DOCUMENT_POSITION_FOLLOWING)u=h.innerText.replace(/\s+/g,' ').trim();else break;}return u;};
  return{tela:stack.length?tela().n:'?',folha:!!SH,txt:R.innerText.replace(/\s+/g,' ').trim().slice(0,400),
    acoes:acoes.map((e,i)=>({i,a:e.dataset.a,v:e.dataset.v??'',rot:(e.getAttribute('aria-label')||e.innerText||'').replace(/\s+/g,' ').trim().slice(0,120),ctx:ctx(e),vis:visivel(e)})),
    hash:stack.map(s=>s.n).join('>')+(SH?'+f':'')+'|'+(h=>{let x=0;for(let i=0;i<h.length;i++)x=(x*31+h.charCodeAt(i))|0;return x;})(R.innerHTML)+'|'+JSON.stringify(S).length+'|'+(TS?.textContent||'')};
};
export async function simula(P,o,{passos=25,prints,nome}={}){
  const R={id:o.id,quer:o.quer,persona:o.persona,ok:false,passos:[],hesitacoes:[],semEfeito:0,voltas:0,fim:''};
  const feitos=new Map(),vistas=new Map(),semEfeito=new Set();let ultimo=null;
  const testa=async()=>{if(R.tocouAlvo)return true;if(o.sucesso&&await P.roda(`(()=>{try{return !!(${o.sucesso});}catch{return false;}})()`))return true;const t=await P.roda(()=>stack.length?tela().n:'');return !!(o.tela&&t===o.tela)||!!(o.final&&t===o.final);};
  for(let n=1;n<=passos;n++){
    await parado(P);await P.ate(()=>timers.size===0&&performance.now()>trava||null,6000);for(let k=0,a='';k<6;k++){const h=await P.roda(()=>{const R=PAD?$('#pad'):SH?$('#layer'):base();return document.querySelector('.skl,.bt.ld')?'carregando':R.innerHTML.length+'|'+R.innerText.length;});if(h===a)break;a=h;await espera(350);}const ob=await P.roda(OBSERVA);
    if(await testa()){R.ok=true;R.fim=`chegou em ${ob.tela}`;break;}
    vistas.set(ob.hash,(vistas.get(ob.hash)||0)+1);if(vistas.get(ob.hash)>=5){R.fim=`ficou rodando em círculos em ${ob.tela}`;break;}
    const pts=ob.acoes.map(a=>{const r=sem(a.rot+' '+a.v),c=sem(a.ctx),k=o.dicas.reduce((t,d,i)=>t+(r.includes(sem(d))?Math.max(4,12-i):c.includes(sem(d))?Math.max(3,8-i):0),0),j=feitos.get(ob.tela+'|'+a.a+'|'+a.v)||0,semEf=semEfeito.has(ob.tela+'|'+a.a+'|'+a.v);
      return{...a,pt:k-j*6-(semEf?15:0)+(a.vis?1:0)+(a.a==='back'||/^(voltar|fechar)$/.test(r.trim())?-20:0)+(a.a==='aba'&&a.v===ob.tela?-15:0)+(a.a==='aba'?0.5:0)};}).sort((x,y)=>y.pt-x.pt);
    let e=pts[0];if(!e){R.fim=`sem nenhum botão em ${ob.tela}: beco sem saída`;R.hesitacoes.push({passo:n,tela:ob.tela,motivo:'tela sem botões'});break;}
    const chute=e.pt<4;if(chute){const f=`${nome}-${n}.png`;if(prints&&R.hesitacoes.filter(h=>h.foto).length<3)await P.foto(path.join(prints,f));R.hesitacoes.push({passo:n,tela:ob.tela,motivo:'nada combina com o objetivo; tocou em "'+e.rot+'"',foto:R.hesitacoes.filter(h=>h.foto).length<3?f:'',opcoes:ob.acoes.slice(0,8).map(a=>a.rot).filter(Boolean)});}
    // toque real, rolando até o botão se ele estiver fora da vista
    const pos=await P.roda(i=>{const el=document.querySelector(`[data-sim="${i}"]`);if(!el)return null;let rolou=false;if(!visivel(el)){el.scrollIntoView({block:'center',inline:'center'});rolou=true;}const r=el.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2,rolou};},e.i);
    if(!pos){await espera(400);continue;}await espera(80);
    feitos.set(ob.tela+'|'+e.a+'|'+e.v,(feitos.get(ob.tela+'|'+e.a+'|'+e.v)||0)+1);
    if(o.alvo)R.tocouAlvo=await P.roda((i,sel)=>{try{return !!document.querySelector(`[data-sim="${i}"]`)?.matches(sel);}catch{return false;}},e.i,o.alvo);
    await P.toca(pos.x,pos.y);if(process.env.SIMDBG)console.error('toque',n,ob.tela,e.a,e.v,e.rot,JSON.stringify(pos));await espera(500);await parado(P);
    const dep=await P.roda(OBSERVA);if(dep.hash===ob.hash){R.semEfeito++;semEfeito.add(ob.tela+'|'+e.a+'|'+e.v);}if(e.pt<-10)R.voltas++;
    R.passos.push({n,tela:ob.tela,toque:e.rot||`[${e.a}]`,rolou:pos.rolou||undefined,chute:chute||undefined,semEfeito:dep.hash===ob.hash||undefined});
  }
  if(R.tocouAlvo){R.ok=true;R.fim='tocou na última ação do cenário guiado ('+o.alvo+')';}
  if(!R.ok&&!R.fim)R.fim=`acabou o limite de ${passos} toques sem chegar`;
  return R;
}
export async function caminhoFeliz(nav,alvo,cena){
  const P=await abreProto(nav,alvo,{largura:390,altura:844,celular:true,escala:1});let n=0;const f=await segue(P,cena,{cada:()=>{n++;}}),final=await P.roda(()=>stack.length?tela().n:''),ultima=await P.roda(i=>todos().find(c=>c.id===i)?.guia?.at(-1)||'',cena);await P.fecha();
  return{toques:Math.max(0,n-1),final:f?'':final,alvo:f?'':ultima};
}
const aplicaPersona=async(P,id)=>{await P.roda(()=>PAINEL.abre('estado'));await espera(250);const ok=await P.roda(i=>{const b=document.querySelector(`[data-pe=persona][data-id="${i}"]`);if(!b)return false;if(b.getAttribute('aria-pressed')!=='true')b.click();return true;},id);await espera(500);await P.roda(()=>PAINEL.fecha());await espera(300);return ok;};

/* Escreve relatorio.md a partir do resultado */
export function escreve(L,aparelho,saida){
  const md=['# Simulate: personas com um objetivo','',`Rodado em ${new Date().toISOString().slice(0,10)}, num celular de ${aparelho.largura}x${aparelho.altura}. O usuário simulado só usa toques e rótulos; não conhece o mapa de telas.`,'',
    '| Objetivo | Persona | Chegou? | Toques | Caminho guiado | Hesitações | Toques sem efeito |','|---|---|---|---|---|---|---|',
    ...L.map(r=>`| ${r.quer} | ${r.persona} | ${r.ok?'sim':'**não**'} | ${r.passos.length} | ${r.felizToques??'-'} | ${r.hesitacoes.length} | ${r.semEfeito} |`),''];
  for(const r of L){md.push(`## ${r.quer}`,'',`Persona: ${r.persona}${r.personaAplicada?'':' (não achei a persona no painel)'}. Resultado: ${r.ok?'chegou':'**não chegou**'}. ${r.fim}.`,'');
    md.push('Caminho: '+(r.passos.map(p=>`${p.tela} › "${p.toque}"${p.chute?' (chute)':''}${p.semEfeito?' (sem efeito)':''}`).join(' → ')||'nenhum toque'),'');
    for(const h of r.hesitacoes)md.push(`- **Hesitou** no passo ${h.passo} (${h.tela}): ${h.motivo}${h.opcoes?`. Opções: ${h.opcoes.join(' · ')}`:''}${h.foto?` ([print](prints/${h.foto}))`:''}`);
    if(r.errosConsole?.length)md.push(`- Console: ${r.errosConsole.join(' ; ')}`);md.push('');}
  fs.writeFileSync(path.join(saida,'relatorio.md'),md.join('\n'));
}

export async function roda({alvo,objetivos,saida='revisoes/simulate',aparelho={largura:390,altura:844,celular:true},log=console.log}={}){
  const nav=await navegador(),prints=path.join(saida,'prints');fs.mkdirSync(prints,{recursive:true});const L=[];
  for(const o0 of OBJETIVOS.filter(o=>!objetivos||objetivos.includes(o.id))){
    const o={...o0};let feliz=null;if(o.cena){feliz=await caminhoFeliz(nav,alvo,o.cena);o.alvo=feliz.alvo;}
    const P=await abreProto(nav,alvo,{...aparelho,escala:1});const okP=await aplicaPersona(P,o.persona);
    const r=await simula(P,o,{prints,nome:o.id,passos:o.passos});r.personaAplicada=okP;r.felizToques=feliz?.toques;r.errosConsole=P.erros.slice(0,3);await P.fecha();L.push(r);
    log(`${r.ok?'OK  ':'FALHA'} ${o.id}: ${r.passos.length} toques${feliz?` (caminho guiado: ${feliz.toques})`:''}, ${r.hesitacoes.length} hesitações. ${r.fim}`);
  }
  await nav.fecha();
  fs.writeFileSync(path.join(saida,'relatorio.json'),JSON.stringify(L,null,1));
  escreve(L,aparelho,saida);return L;
}
if(import.meta.url===('file://'+process.argv[1])){
  const a=Object.fromEntries(process.argv.slice(2).filter(x=>x.startsWith('--')).map(x=>x.slice(2).split('=')));
  await roda({alvo:a.alvo,objetivos:a.objetivos?.split(','),saida:a.saida||path.join(RAIZ,'revisoes/simulate')});
}
