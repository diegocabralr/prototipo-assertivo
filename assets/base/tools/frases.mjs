/* Para onde vai cada frase digitada no chat, e o que ele responde.
     node tools/frases.mjs                 só o que caiu no lugar errado e as palavras que o corretor trocou
     node tools/frases.mjs --respostas     também a primeira frase de cada resposta. Leia: o cenário pode estar certo e a resposta não
   tools/frases.txt, uma ou mais linhas por cenário:
     c1|quanto gastei;gastos;gstos do mes         frases soltas, separadas por ";" (inclua indireta, curta, com erro e no outro idioma)
     c1 > c2|sim;pode mostrar                      depois da resposta de c1, estas frases levam a c2
     nao|regras do condomínio                      o que ele NÃO sabe, com palavras parecidas com as dos cenários
   A pergunta pronta de cada cenário é testada sozinha, em todos os idiomas. */
import fs from 'node:fs';import path from 'node:path';import {navegador} from './chrome.mjs';import {abreProto,RAIZ} from './roteiro.mjs';
const a=process.argv.slice(2),mostra=a.includes('--respostas')&&!!a.splice(a.indexOf('--respostas'),1),nav=await navegador();
try{
  const P=await abreProto(nav,a[0]),F=path.join(RAIZ,'tools/frases.txt'),L=(fs.existsSync(F)?fs.readFileSync(F,'utf8'):'').replace(/^﻿/,'').split(/\r?\n/).filter(x=>x.includes('|')&&!x.startsWith('#')).map(x=>x.split('|'));
  const r=await P.roda(L=>{
    const R=[],S0=JSON.stringify(S),nova=()=>{S=JSON.parse(S0);novaConversa();CH.el=tela().el;};monta([[PROJETO.inicio],['chat',{},'y']]);
    // simula a resposta sem desenhar: muda os dados, tira a cópia e lê a primeira frase
    const turno=(id,f,usa)=>{const c=CENAS[id],i=info(usa||f,f);try{c.faz?.(i);const s=c.ini?.(i)||{};return{id,q:f,info:i,s,fase:'fim',fala:String(val(c.fala,s,i)).replace(/\*\*/g,'')};}catch(e){return{id,q:f,info:i,s:{},fase:'fim',fala:'ERRO AO RESPONDER: '+e.message};}};
    const poe=(tipo,esp,f,antes)=>{const[id,usa]=conduz(f),l=frase(f),c=corrige(l),troca=frase(usa)===c&&c!==l?l.split(' ').map((w,i)=>[w,c.split(' ')[i]]).filter(([x,y])=>x!==y).map(x=>x.join(' → ')).join(', '):'';R.push({tipo,esp,f:(antes?antes+' > ':'')+f,veio:id,troca,fala:turno(id,f,usa).fala});};
    for(const[k,fs]of L)for(const f of fs.split(';').map(x=>x.trim()).filter(Boolean)){const[a,b]=k.split('>').map(x=>x.trim());nova();if(!CENAS[a]||(b&&!CENAS[b])){R.push({tipo:'frases.txt',esp:k,f,veio:'cenário que não existe',troca:'',fala:''});continue;}if(b){const q=CENAS[a].q?perg(CENAS[a]):'';CH.turnos.push(turno(a,q));}poe(b?'em sequência':'soltas',b||a,f,b&&a);}
    for(const l of PROJETO.idiomas){LANG=l;for(const c of Object.values(CENAS).filter(c=>c.q&&!c.oculto)){nova();poe('prontas '+l,c.id,perg(c));}}return R;
  },L);
  let mal=0;for(const t of new Set(r.map(x=>x.tipo))){const q=r.filter(x=>x.tipo===t),e=q.filter(x=>x.esp!==x.veio);mal+=e.length;console.log(t,q.length-e.length+'/'+q.length);e.forEach(x=>console.log(`   esperado ${x.esp}, veio ${x.veio} | ${x.f}`));}
  const quebrou=r.filter(x=>/^ERRO AO|undefined|NaN|\{\w+\}/.test(x.fala));mal+=quebrou.length;quebrou.forEach(x=>console.log(`resposta quebrada em ${x.veio} | ${x.f}\n   ${x.fala}`));
  const T=r.filter(x=>x.troca);if(T.length){console.log('\ncorretor (troca errada? COMUNS.add em conduz.js ou no cenário)');T.forEach(x=>console.log(`   ${x.troca} | ${x.f}`));}
  if(mostra){console.log('\nrespostas');r.forEach(x=>console.log(`   ${x.f}\n      ${x.veio}: ${x.fala}`));}
  process.exitCode=mal?1:0;
}finally{await nav.fecha();}
