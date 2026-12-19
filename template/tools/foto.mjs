/* Fotos da tela do protótipo, para comparar com o Figma.
     node tools/foto.mjs <pasta> "<roteiro>" [--idioma en] [--tam 390x844] [--alvo arquivo.html|https://…] [--escala 2]
     node tools/foto.mjs <pasta> --roteiro passos.txt          um passo por linha. Use quando houver aspas, ";" ou "$": o PowerShell mexe neles
   Sem --tam, a tela sai no tamanho exato do Figma, vezes a escala. Com --tam de celular, sai como em um celular, sem moldura.
   Passos, separados por ";":
     01                 segue o cenário 01 até o fim        01/2   só os 2 primeiros toques (no chat, enviar é o primeiro)
     tela:produto id=pao,n=2     abre uma tela direto (ou um objeto JSON)
     figma:7            abre a tela 7 de figma/mapa.txt, pelo que está em src/figma.js
     tap:SELETOR        toca no último elemento visível que casa, também no aviso e na folha
     txt:PERGUNTA       envia no chat e diz qual cenário entendeu
     foto:NOME          salva o que está visível            tudo:NOME   salva a tela inteira, sem corte de rolagem
     esp:MS             espera                              rola:PX     rola a tela
     js:EXPRESSAO       avalia na página e imprime
   No fim, lista erros de console e o que está errado na última tela. */
import fs from 'node:fs';import {navegador,espera} from './chrome.mjs';import {abreProto,segue,problemas,parado,fotografo} from './roteiro.mjs';import path from 'node:path';
const a=process.argv.slice(2),op=n=>{const i=a.indexOf('--'+n);return i<0?null:a.splice(i,2)[1];},tam=op('tam'),alvo=op('alvo'),escala=+(op('escala')||2),arq=op('roteiro'),lg=op('idioma'),[pasta,rot='foto:inicio']=a;
const passos=arq?fs.readFileSync(arq,'utf8').replace(/^﻿/,'').split(/\r?\n/):rot.split(';');
const nav=await navegador(),[w0,h0]=(tam||'1280x900').split('x').map(Number),P=await abreProto(nav,alvo,{largura:w0,altura:h0,escala,celular:w0<600,lg});
const F=await fotografo(P,tam),diz=(...x)=>console.log(...x);
const pronto=()=>P.ate(()=>!PROJETO.chat||!CH?.turnos.length||['fim','falha'].includes(CH.turnos.at(-1).fase)).then(()=>parado(P)).then(()=>espera(500));
const param=x=>{x=x.trim();if(!x)return{};if(x[0]==='{')return JSON.parse(x);return Object.fromEntries(x.split(',').map(q=>{const[k,...v]=q.split('='),s=v.join('=').trim();return[k.trim(),s!==''&&!isNaN(s)?+s:s==='true'?true:s==='false'?false:s];}));};
try{for(const p of passos.map(x=>x.trim()).filter(x=>x&&!x.startsWith('#'))){const m=p.match(/^(tela|figma|tap|txt|foto|tudo|esp|rola|js):([\s\S]*)$/);
  if(!m){const[id,n]=p.split('/');if(!await P.roda(i=>!!CENAS[i],id)){diz(`Não conheço o passo "${p}": não é um cenário nem um dos passos do topo de tools/foto.mjs. Para voltar, tap:[data-a=back]`);process.exitCode=1;continue;}const r=await segue(P,id,{passos:n?+n:99});if(r)diz(id+': '+r);await pronto();continue;}
  const[,k,v]=m;
  if(k==='tela'){const[n,...j]=v.split(' ');await P.roda((n,p)=>{limpa();monta(n===PROJETO.inicio?[[n,p]]:[[PROJETO.inicio],[n,p]]);},n,param(j.join(' ')));await espera(300);}
  else if(k==='txt'){const id=await P.roda(x=>{if(tela().n!=='chat'){limpa();monta([[PROJETO.inicio],['chat',{},'y']]);}return envia(x)?.id;},v);diz('entendeu',JSON.stringify(v),'->',id);await pronto();}
  else if(k==='tap'){const q=await P.roda(s=>{s=comAspas(s);const Q=$('#pad'),R=TS&&$(s,TS)?TS:Q.classList.contains('on')&&$(s,Q)?Q:SH?$('#layer'):base(),e=$$(s,R).filter(e=>!e.closest('[inert]')&&e.getBoundingClientRect().width).at(-1);if(!e)return null;e.scrollIntoView({block:'nearest',behavior:'instant'});const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2];},v);if(!q){diz('SEM ALVO',v);continue;}await espera(60);await P.toca(...q);await espera(500);await pronto();}
  else if(k==='foto')await F.visivel(path.join(pasta,v+'.png'));else if(k==='tudo')await F.inteira(path.join(pasta,v+'.png'));
  else if(k==='figma'){if(!await P.roda(n=>abreFigma(n),v))diz('A tela '+v+' do Figma não está em src/figma.js');await parado(P);await espera(300);}
  else if(k==='esp')await espera(+v);else if(k==='rola')await P.roda(y=>{$('.sy',base()).scrollTop+=y;},+v).then(()=>espera(150));else if(k==='js')diz('js',JSON.stringify(await P.roda(v)));}
  const L=[...new Set([...P.erros,...await problemas(P),...await P.roda(()=>[...FALTA].map(x=>'ERRO sem tradução: '+x))])];diz(L.length?L.join('\n'):'sem erros');
}finally{await nav.fecha();}
