/* Confere o protótipo inteiro, como uma pessoa usaria.
     node tools/conferir.mjs                       index.html
     node tools/conferir.mjs https://endereco      versão publicada, que também precisa ser igual a site/index.html
     node tools/conferir.mjs 01,02                 só esses cenários, sem o resto
     node tools/conferir.mjs --rapido              sem tocar em tudo e sem o Figma
   1. Regras: os números de testes/regras.js fecham?
   2. Cenários: o anel leva até o fim, com toques reais, em três tamanhos e em todos os idiomas? Há texto cortado ou quebrado, campo atrás do teclado, botão sem função, erro de console?
   3. Uso torto: recarregar no fim e no meio, tocar duas vezes, desistir durante o carregamento, movimento reduzido, Recomeçar.
   4. Tocar em tudo: cada botão de cada tela faz alguma coisa? Alguma tela nunca abre?
   5. Figma: cada tela mapeada se compara com a imagem, e cada ligação leva aonde deveria (tools/figma.mjs).
   ERRO precisa ser corrigido. VER é para comparar com a referência: se estiver assim no Figma, pode ficar.
   Fotos de cada passo em conferencia/folha-<idioma>.png: olhe. O teste não vê tela feia, número que não convence nem resposta errada. */
import fs from 'node:fs';import path from 'node:path';import {navegador,espera} from './chrome.mjs';import {abreProto,cenarios,segue,problemas,PROBLEMAS,folhaDeFotos,RAIZ,TAMANHOS} from './roteiro.mjs';import {testaRegras} from './regras.mjs';
const args=process.argv.slice(2).filter(Boolean),rapido=args.includes('--rapido'),ehAlvo=x=>/^https?:|\.html$/i.test(x),alvo=args.find(ehAlvo),so=args.filter(x=>!ehAlvo(x)&&!x.startsWith('--')).join(',').split(',').filter(Boolean),R=new Map(),mesmo=(a,b)=>a===b||/^\d+$/.test(a)&&/^\d+$/.test(b)&&+a===+b;let ok=0,extra='';   // o PowerShell transforma 02,03 em 2,3
const diz=(x,onde)=>{if(!R.has(x))R.set(x,new Set());R.get(x).add(onde);};
const rg=testaRegras();rg.falhas.forEach(x=>diz('ERRO regra: '+x,'testes/regras.js'));if(rg.sem)diz('VER nenhum teste de regra. Há conta ou limite neste protótipo? Escreva em testes/regras.js','regras');ok+=rg.n-rg.falhas.length;
if(/^https?:/.test(alvo||'')){const r=await fetch(alvo,{cache:'no-store'}),no=Buffer.from(await r.arrayBuffer());if(!r.ok)diz(`ERRO o endereço respondeu ${r.status}`,alvo);else if(!no.equals(fs.readFileSync(path.join(RAIZ,'site/index.html'))))diz('ERRO a página no ar é diferente de site/index.html: publicação em andamento, ou faltou enviar',alvo);else ok++;}
const nav=await navegador();
const vai=(P,id,o)=>segue(P,id,o).catch(e=>'falha ao seguir: '+e.message.split('\n')[0]);      // um cenário quebrado vira erro, e os outros continuam
const le=P=>P.roda(()=>({p:stack.map(s=>s.n).join(' > '),S:JSON.stringify(S).replace(/\d{12,}/g,'#'),t:base().innerText.replace(/\s+/g,' ').trim(),c:typeof CH==='undefined'||!CH?'':CH.turnos.map(k=>k.id+'+'+(k.extra?.length||0)).join()}));
const compara=(a,b,L,f)=>{let mal=0;for(const[k,n]of L)if(a[k]!==b[k]){f(n);mal++;}return mal;};
// textos de t('…') no código, para achar tradução que falta mesmo em tela que o teste não abre
const textos=()=>{const L=new Set(),anda=d=>{for(const f of fs.readdirSync(d,{withFileTypes:true}))f.isDirectory()?anda(path.join(d,f.name)):f.name.endsWith('.js')&&fs.readFileSync(path.join(d,f.name),'utf8').replace(/\/\*[\s\S]*?\*\//g,'').replace(/\bt\(((?:[^()']|'(?:[^'\\]|\\.)*')*)/g,(m,x)=>{for(const q of x.matchAll(/(===?\s*)?'((?:[^'\\]|\\.)*)'/g))if(!q[1]&&/\p{Ll}{3}/iu.test(q[2]))L.add(q[2].replace(/\\n/g,'\n').replace(/\\'/g,"'"));return m;});};anda(path.join(RAIZ,'src'));return[...L];};

/* Toca em tudo, a partir da tela inicial e de cada tela do Figma. Roda dentro da página, com animações e esperas desligadas */
async function rastreia(limite,segundos){
  const W=ms=>new Promise(r=>setTimeout(r,ms)),t0=performance.now(),telas=new Map(),vistos=new Set(),R={toques:0,semEfeito:[],quebrou:[],prob:[],textos:new Set(),perdidos:[]};window.RAPIDO=true;let agora='';
  const onde=()=>stack.map(s=>s.n).join(' > ')+(SH?' | folha '+($('h2,h3',SH.el)?.textContent||'sem título').trim().slice(0,30):''),camada=()=>PAD?$('#pad'):SH?$('#layer'):base(),id=e=>e.dataset.a+(e.dataset.v!=null?':'+e.dataset.v:'');
  const acoes=()=>$$('[data-a]',camada()).concat(!TS||PAD||SH?[]:$$('[data-a]',TS)).filter(e=>visivel(e)&&!e.closest('[inert]')&&!['tc','tcMai','tcSim','tcEnviar'].includes(e.dataset.a)&&e.getAttribute('aria-disabled')!=='true'&&getComputedStyle(e).visibility!=='hidden');
  const ret=()=>['#stack','#layer','#pad'].map(s=>$(s).innerHTML+$(s).className).join()+JSON.stringify(S)+!!TS+(TP?.textContent||'')+$$('.sy,.sx').map(e=>e.scrollTop+e.scrollLeft).join()+(document.activeElement?.className||''),chave=()=>onde()+' #'+[...new Set(acoes().filter(e=>!e.closest('.tst')).map(e=>e.dataset.a))].sort().join();
  const anima=()=>document.getAnimations().some(a=>a.playState==='running'&&a.effect?.getTiming().iterations!==Infinity);
  const toca=async e=>{agora=onde()+' · '+id(e);e.click();R.toques++;await W(0);for(let i=0;i<80&&(timers.size||performance.now()<trava||anima());i++)await W(10);await W(20);};
  const quebra=ev=>R.quebrou.push(agora+': '+(ev.message||ev.reason?.message||ev.reason));addEventListener('error',quebra);addEventListener('unhandledrejection',quebra);
  const ir=async cam=>{recomeca();TP?.remove();TP=null;await W(10);for(const x of cam){if(x[0]==='@'){abreFigma(x.slice(1));await W(30);continue;}const e=acoes().find(e=>id(e)===x);if(!e){R.perdidos.push(cam.join(' > ')+': não achou '+x);return false;}await toca(e);}return true;};
  const fila=[[],...Object.keys(FIGMA).filter(n=>typeof FIGMA[n]!=='string').map(n=>['@'+n])],cheio=()=>R.toques>=limite||performance.now()-t0>=segundos*1000;
  while(fila.length&&!cheio()){const cam=fila.shift();if(!await ir(cam))continue;const lugar=onde(),ch=chave();if(telas.has(ch))continue;telas.set(ch,lugar);
    const rol=SH?$('.shc',SH.el):$('.sy',base()),n=rol?Math.min(8,Math.ceil(rol.scrollHeight/Math.max(1,rol.clientHeight))):1,achou=new Map();
    for(let i=0;i<n;i++){if(rol)rol.scrollTop=i*rol.clientHeight*.8;await W(0);window.__prob().forEach(x=>R.prob.push([x,lugar]));acoes().forEach(e=>achou.set(id(e),1));}if(rol)rol.scrollTop=0;
    for(let w=document.createTreeWalker(camada(),NodeFilter.SHOW_TEXT),x;x=w.nextNode();)if(/\p{L}{4}/u.test(x.data)&&!x.parentElement.closest('[aria-hidden=true]'))R.textos.add(x.data.trim());
    $$('button:not([data-a])',SH?$('#layer'):base()).filter(visivel).forEach(e=>R.prob.push(['ERRO botão sem data-a: "'+e.textContent.trim().slice(0,36)+'"',lugar]));
    const por={};for(const x of achou.keys()){const a=x.split(':')[0];if(!A[a]||(por[a]=(por[a]||0)+1)>3)continue;                  // de cada lista, três itens bastam
      const k=ch+'|'+x;if(vistos.has(k))continue;vistos.add(k);if(cheio()||!await ir(cam))break;
      const e=$$('[data-a]',camada()).find(e=>id(e)===x);if(!e||e.getAttribute('aria-disabled')==='true')continue;e.scrollIntoView({block:'center'});
      const ja=e.matches('[aria-pressed=true],[role=radio][aria-checked=true],[aria-selected=true],[aria-current]'),antes=ret();await toca(e);       // tocar no que já está escolhido não muda nada, e está certo
      if(ret()===antes&&!ja)R.semEfeito.push(`${lugar} · ${x}`);else if(cam.length<7&&!telas.has(chave()))fila.push([...cam,x]);}}
  const c=cheio();recomeca();const abertas=new Set([...telas.values()].flatMap(x=>x.split(' | ')[0].split(' > ')));
  return{...R,textos:[...R.textos],lugares:telas.size,nunca:Object.keys(V).filter(n=>!abertas.has(n)),falta:[...FALTA],cheio:c};
}

try{
  const p0=await abreProto(nav,alvo),PJ=await p0.roda(()=>({idiomas:PROJETO.idiomas,abre:PROJETO.abre||PROJETO.idiomas[0],lang:LANG,fam:PROJETO.fonte?.familia})),C=(await cenarios(p0)).filter(c=>!so.length||so.some(x=>mesmo(x,c.id)));
  if(PJ.lang!==PJ.abre)diz(`ERRO abre em ${PJ.lang}, e não em ${PJ.abre}`,'início');
  if(PJ.fam&&!await p0.roda(f=>[...document.fonts].some(x=>x.family.replace(/["']/g,'')===f&&x.status==='loaded'),PJ.fam))diz('ERRO a fonte '+PJ.fam+' não carregou','início');
  if(!so.length){const T=textos();for(const l of PJ.idiomas)for(const x of await p0.roda((L,l)=>L.filter(x=>falta(x,l)),T,l))diz(`ERRO sem tradução para ${l}: ${x}`,'código');}
  await p0.fecha();if(!C.length&&!so.length)diz('ERRO nenhum cenário no painel','início');for(const x of so)if(!C.some(c=>mesmo(x,c.id)))diz('ERRO não existe o cenário '+x,'início');

  const pasta=path.join(RAIZ,'conferencia/passos');fs.rmSync(pasta,{recursive:true,force:true});
  for(const lg of PJ.idiomas){const fotos=[];
    for(const [nome,o] of TAMANHOS){
      const pc=nome==='computador',onde=`${nome}${PJ.idiomas.length>1?' '+lg:''}`,P=await abreProto(nav,alvo,{...o,lg,...(pc?{escala:1}:{})});for(const x of await problemas(P))diz(x,onde+' · início');let ultima='';
      const tira=async leg=>{const b=await P.foto(null,await P.roda(()=>{const r=scr.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height};}));if(b===ultima)return;ultima=b;const f=path.join(pasta,`${lg}-${String(fotos.length+1).padStart(3,'0')}.png`);fs.mkdirSync(pasta,{recursive:true});fs.writeFileSync(f,Buffer.from(b,'base64'));fotos.push([leg,f]);};
      if(pc)await tira('início');
      for(const c of C){let mal=0,giro=null;const aqui=onde+' · '+c.id;
        const r=await vai(P,c.id,{logo:pc&&(async()=>{const x=await P.roda(()=>$('.ld')?{n:tela().n,k:stack.length}:null);if(x)giro=x;}),
          cada:async i=>{for(const x of await problemas(P)){diz(x,aqui);mal+=x.startsWith('ERRO');}if(pc)await tira(`${c.id} · ${i?'toque '+i:'começo'}`);
            if(giro){const g=giro;giro=null;const v=await P.roda(g=>stack.length>g.k&&stack.at(-2).n===g.n?tela().n:'',g);if(v)diz(`VER voltar da tela ${v} cai em ${g.n}, que já foi enviada. Abra com pushFim('${v}') no lugar de push`,aqui);}}});
        if(r){diz('ERRO '+r,aqui);mal++;}
        if(pc&&!r){await espera(600);const a=await le(P);await P.roda(()=>salvaJa());await P.recarrega();mal+=compara(a,await le(P),[['p','as telas abertas'],['S','os dados'],['t','o texto da tela']],n=>diz('ERRO recarregar mudou '+n,aqui));}
        P.erros.splice(0).forEach(x=>{diz(x.startsWith('ERRO')?x:'ERRO '+x,aqui);mal++;});if(!mal)ok++;
      }
      for(const x of await P.roda(()=>[...FALTA]))diz(`ERRO sem tradução para ${lg}: ${x}`,onde);
      await P.fecha();
    }
    if(fotos.length)await folhaDeFotos(nav,fotos,path.join(RAIZ,`conferencia/folha-${lg}.png`));
  }

  // Uso torto, sempre a partir dos dados iniciais
  const D=await abreProto(nav,alvo),dados=()=>D.roda(()=>JSON.stringify(S)+(typeof CH==='undefined'||!CH?'':CH.turnos.map(k=>JSON.stringify(k.s)+(k.extra?.length||0)).join()));
  for(const c of C){const aqui='computador · '+c.id;let mal=0;
    await D.roda(()=>recomeca());if(await vai(D,c.id))continue;await espera(500);const a=await le(D);
    await D.roda(()=>recomeca());const r=await vai(D,c.id,{duplo:true});await espera(500);
    if(r){diz('ERRO com toque duplo, '+r,aqui);mal++;}else compara(a,await le(D),[['p','as telas abertas'],['S','os dados'],['c','a conversa']],n=>diz(`VER toque duplo mudou ${n}`,aqui));
    let era='';await D.roda(()=>recomeca());await vai(D,c.id,{antes:async()=>{era=await dados();},logo:async()=>{if(!await D.roda(()=>!!$('.ld')))return false;await D.roda(()=>{SH?closeSheet():stack.length>1&&pop();});await espera(1800);if(await dados()!==era){diz('ERRO desistir durante o carregamento ainda conclui a ação',aqui);mal++;}return true;}});
    await D.roda(()=>recomeca());await vai(D,c.id,{passos:1});await D.roda(()=>salvaJa());await D.recarrega();await espera(300);if(!await D.roda(()=>stack.length>0&&base().innerText.trim().length>0)){diz('ERRO recarregar no meio deixou a tela vazia',aqui);mal++;}
    D.erros.splice(0).forEach(x=>{diz(x.startsWith('ERRO')?x:'ERRO '+x,aqui+' fora do caminho');mal++;});if(!mal)ok++;
  }
  await D.fecha();
  const P=await abreProto(nav,alvo,{reduzido:true});for(const c of C.slice(0,3)){const r=await vai(P,c.id);r?diz('ERRO '+r,'movimento reduzido · '+c.id):ok++;}
  await P.roda(()=>{abreCfg(true);});await espera(300);await P.roda(()=>{$('[data-pn=reset]').click();});await espera(300);if(!await P.roda(()=>JSON.stringify(S)===JSON.stringify(estado0())&&stack.length===1))diz('ERRO Recomeçar não voltou ao início','painel');else ok++;await P.fecha();

  if(!so.length&&!rapido){const T={};
    for(const lg of PJ.idiomas){const Q=await abreProto(nav,alvo,{reduzido:true,lg});await Q.roda(`window.__prob=${PROBLEMAS}`);const r=T[lg]=await Q.roda(rastreia,500,75),d='tocar em tudo'+(PJ.idiomas.length>1?' '+lg:'');
      extra+=`\nTocar em tudo${PJ.idiomas.length>1?' ('+lg+')':''}: ${r.toques} toques em ${r.lugares} lugares${r.cheio?', parou no limite de tempo':''}`;
      r.prob.forEach(([x,l])=>diz(x,d+' · '+l));r.semEfeito.forEach(x=>diz('ERRO toque sem efeito: '+x,d));[...new Set(r.quebrou)].forEach(x=>diz('ERRO quebrou ao tocar em '+x,d));r.falta.forEach(x=>diz(`ERRO sem tradução para ${lg}: ${x}`,d));
      r.perdidos.slice(0,4).forEach(x=>diz('VER percurso que não se repetiu: '+x,d));if(!r.cheio)r.nunca.forEach(x=>diz('VER nenhum toque abre a tela '+x,d));Q.erros.filter(x=>x.startsWith('CONSOLE')).forEach(x=>diz('ERRO '+x,d));await Q.fecha();}
    const[a,b]=PJ.idiomas.map(l=>new Set(T[l].textos));if(b){const L=[...a].filter(x=>b.has(x));if(L.length)extra+=`\nTexto igual em ${PJ.idiomas.slice(0,2).join(' e ')} (nome próprio, ou faltou t()?): ${L.slice(0,20).join(' · ')}`;}
    if(fs.existsSync(path.join(RAIZ,'figma/mapa.txt'))){const {confereFigma,mostraFigma}=await import('./figma.mjs');const r=mostraFigma(await confereFigma(nav,{alvo}));extra+='\n\nFigma\n'+r.texto;r.texto.split('\n').filter(x=>x.startsWith('ERRO')).forEach(x=>diz(x,'Figma'));extra=extra.split('\n').filter(x=>!x.startsWith('ERRO')).join('\n');}
  }
}finally{await nav.fecha();}
// O que mudou em relação ao Figma e o que foi criado: sai no fim, para ir inteiro para a entrega
if(!so.length){const m=path.join(RAIZ,'MAPA.md'),t=fs.existsSync(m)?fs.readFileSync(m,'utf8'):'',parte=n=>(t.split(new RegExp('^## '+n+'.*$','m'))[1]||'').split(/^## /m)[0].split('\n').map(x=>x.trim()),dif=parte('Diferenças'),lista=L=>L.filter(x=>/^[-*] ./.test(x)).map(x=>x.slice(2)),tab=dif.filter(x=>/^\|/.test(x)).slice(2).map(x=>x.split('|').map(y=>y.trim()).filter(Boolean)).filter(x=>x.length).map(([o,a,b,q])=>`${o}: ${a||'—'} no Figma, ${b||'—'} no protótipo${q?'. '+q:''}`).concat(lista(dif)),novo=lista(parte('Criado'));
  const D=[...rg.difere,...tab];extra+='\n\nPara contar na entrega\n'+(D.length?'  Diferente do Figma:\n'+D.map(x=>'    '+x).join('\n'):'  Nenhuma diferença do Figma em MAPA.md nem em testes/regras.js. É isso mesmo?')+'\n'+(novo.length?'  Criado aqui, não estava no Figma:\n'+novo.map(x=>'    '+x).join('\n'):'  Nada marcado como criado aqui em MAPA.md. É isso mesmo?');}
const L=[...R].sort((a,b)=>a[0].localeCompare(b[0])),er=L.filter(([x])=>x.startsWith('ERRO')).length;
for(const[x,o]of L)console.log(x+'\n     em '+[...o].slice(0,4).join('; ')+(o.size>4?` e mais ${o.size-4}`:''));
console.log(`${extra}\n\n${ok} passagens certas, ${er} erros, ${L.length-er} pontos para ver. Fotos em conferencia/`);process.exitCode=er?1:0;
