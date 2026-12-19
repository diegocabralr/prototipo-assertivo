/* Confere o protótipo contra o Figma: todas as telas e todas as ligações mapeadas.
     node tools/figma.mjs                telas e ligações
     node tools/figma.mjs telas 3,5      só a comparação dessas telas
     node tools/figma.mjs ligacoes 3     só as ligações que saem dessa tela
   Precisa de figma/mapa.txt e de src/figma.js, que diz onde cada tela do Figma está no protótipo.
   Telas: abre cada uma, fotografa e põe ao lado da imagem de figma/telas. Veja em conferencia/figma.html, da mais diferente para a mais parecida.
   Ligações: toca no mesmo lugar em que o Figma tem a ligação e vê se chega à tela esperada. O que não dá para testar assim (arrastar, variante) fica na lista "à mão". */
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';import {navegador,espera} from './chrome.mjs';import {abreProto,parado,problemas,fotografo,RAIZ} from './roteiro.mjs';import {leMapa,imagens,nomeTela} from './mapa.mjs';import {compara} from './comparar.mjs';

/* Dentro da página: onde estou? Tela, folha aberta e parâmetros. Duas telas do Figma podem ser estados da mesma tela do protótipo */
const AJUDA=`window.__fig={eu:()=>({n:tela().n,f:SH?(SH.el.querySelector('h2,h3')?.textContent||SH.c.innerText).trim().replace(/\\s+/g,' ').slice(0,40):'',p:JSON.parse(JSON.stringify(tela().p||{})),k:stack.length,c:JSON.stringify(typeof CFG==='object'?CFG:{})}),
  todas:{},casa(x){const c=Object.entries(this.todas).filter(([,y])=>y.n===x.n&&!!y.f===!!x.f&&(y.f===x.f||Object.values(this.todas).filter(z=>z.n===y.n&&z.f).length===1)).map(([n,y])=>[+n,Object.keys({...y.p,...x.p}).filter(k=>JSON.stringify(y.p[k])!==JSON.stringify(x.p[k])).length]);const m=Math.min(...c.map(x=>x[1]));return c.filter(x=>x[1]===m).map(x=>x[0]);}};`;

/* Mapa escrito à mão, sem medidas: acha o botão pelo texto, "Botão Comprar" ou Card "Show de sexta" */
const NOME=el=>{const s=x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim(),q=s(/"([^"]+)"/.exec(el)?.[1]||el.replace(/^(bot[aã]o|aba|card|cart[aã]o|link|[ií]cone|item|campo)\s+/i,'')),onde=[PAD&&$('#pad'),SH?$('#layer'):base()].filter(Boolean),L=onde.flatMap(o=>$$('[data-a]',o)).filter(visivel).map(e=>[e,s(e.getAttribute('aria-label')||e.textContent)]);
  const e=(L.find(([,x])=>x===q)||L.find(([,x])=>x.startsWith(q))||L.find(([,x])=>x.includes(q)))?.[0];if(!e)return null;e.scrollIntoView({block:'nearest',behavior:'instant'});const r=e.getBoundingClientRect();return{X:r.x+r.width/2,Y:r.y+r.height/2,b:e.dataset.a+' "'+q+'"'};};

export async function confereFigma(nav,{alvo,modo='',so=[]}={}){
  const M=leMapa(),img=imagens(M),P=await abreProto(nav,alvo,{escala:2,lg:JSON.parse(fs.readFileSync(path.join(RAIZ,'projeto.json'),'utf8').replace(/^\uFEFF/,'')).idiomas[0]}),R={telas:[],ligas:[],mao:[],fora:[],erros:[],sem:[]};await P.roda(AJUDA);const F=await fotografo(P);
  const mapa=await P.roda(()=>({figma:Object.fromEntries(Object.entries(FIGMA).map(([n,f])=>[n,typeof f==='string'?f:true])),fora:LIGA_FORA})),ok=[...M.telas.keys()].filter(n=>mapa.figma[n]===true);
  const noRecorte=n=>!M.recorte.length||M.recorte.includes(n)||!!mapa.figma[n];R.recorte=[];for(const n of M.telas.keys())if(!noRecorte(n))continue;else if(!mapa.figma[n])R.sem.push(n);else if(mapa.figma[n]!==true)R.fora.push([n,mapa.figma[n]]);for(const n of Object.keys(mapa.figma))if(!M.telas.has(+n))R.erros.push(`src/figma.js fala da tela ${n}, que não está no mapa`);
  const abre=async n=>{await P.roda(()=>{recomeca();});const r=await P.roda(n=>{try{return abreFigma(n)?'':'não abriu';}catch(e){return e.message;}},n);await parado(P);await espera(120);return r;};
  for(const n of ok){const r=await abre(n);if(r){R.erros.push(`a tela ${nomeTela(M.telas.get(n))} não abre: ${r}`);continue;}await P.roda(n=>{__fig.todas[n]=__fig.eu();},n);}
  const dir=path.join(RAIZ,'conferencia/figma');fs.mkdirSync(dir,{recursive:true});

  if(modo!=='ligacoes')for(const n of ok.filter(n=>!so.length||so.includes(n))){const t=M.telas.get(n);if(await abre(n))continue;
    const a=path.join(dir,n+'.png'),inteira=!t.folha&&t.h>M.tela[1]+8;await (inteira?F.inteira:F.visivel)(a);const x={n,nome:t.nome,arq:a,problemas:await problemas(P)};
    const fl=t.folha?await P.roda(()=>{if(!SH)return null;const r=SH.c.getBoundingClientRect(),s=scr.getBoundingClientRect();return Math.round((r.top-s.top)/K);}):null,so=t.folha&&t.h<M.tela[1]-2,dy={topo:0,centro:Math.round((M.tela[1]-t.h)/2)}[t.folha]??M.tela[1]-t.h;
    if(img[n]&&Math.abs(t.w-M.tela[0])<2&&(!so||fl!=null)){const c=await compara(nav,img[n],a,path.join(dir,n+'-ab.png'),{larg:M.tela[0],...(so?{cima:0,baixo:t.folha==='topo'?0:34,sobe:dy,alt:t.h}:fl?{de:fl}:{})});if(so&&Math.abs(fl-dy)>4)x.folha=[dy,fl];else if(c.topo&&Math.abs(c.topo-fl)>4)x.folha=[c.topo,fl];Object.assign(x,{dif:c.dif,faixas:c.faixas,ha:c.ha,hb:c.hb,ab:true});}else x.motivo=img[n]?'tamanho diferente da tela: compare com o olho':'sem imagem em figma/telas';R.telas.push(x);}

  if(modo!=='telas')for(const l of M.ligas){if(so.length&&!so.includes(l.de))continue;const k=l.de+'>'+l.para,diz=`${k} "${l.el}"`,de=M.telas.get(l.de);if(!de||mapa.figma[l.de]!==true)continue;if(mapa.fora[k]){R.fora.push([diz,mapa.fora[k]]);continue;}
    if(['nada','fora','endereço','lógica'].includes(l.para)||['muda','rola'].includes(l.acao)||!['toque','espera'].includes(l.gat)){R.mao.push(`${diz}: ${l.para==='nada'?'sem destino no Figma':l.acao==='muda'?'muda de variante':l.acao==='rola'?'rola até um ponto':l.gat!=='toque'&&l.gat!=='espera'?l.gat:l.para}`);continue;}
    if(typeof l.para==='number'&&!noRecorte(l.para)){R.recorte.push(diz);continue;}
    if(typeof l.para==='number'&&mapa.figma[l.para]!==true){R.mao.push(`${diz}: a tela ${l.para} ${mapa.figma[l.para]?'ficou de fora':'ainda não está em src/figma.js'}`);continue;}
    if(await abre(l.de))continue;const antes=await P.roda(()=>__fig.eu());let achou='';
    if(l.gat==='espera')await espera(l.ms+900);
    else if(!l.cx){const q=await P.roda(NOME,l.el);if(!q){R.mao.push(`${diz}: o mapa não diz onde está, e não achei pelo texto`);continue;}achou=q.b;await espera(60);await P.toca(q.X,q.Y);}
    else{
      // do quadro do Figma para a tela: a folha menor que a tela fica na base, no centro ou no topo; o que é preso não rola
      const q=await P.roda((x,y,w,h,fixo,t,W,HT)=>{const dx=t.folha?(W-t.w)/2:0,dy=t.folha?{topo:0,centro:(HT-t.h)/2}[t.folha]??HT-t.h:0;let py=y+h/2+dy;const px=x+w/2+dx;if(!t.folha&&t.h>HT+8){if(fixo==='base')py-=t.h-HT;else if(!fixo){const c=$('.sy',base());if(c){c.scrollTop=Math.max(0,py-HT/2);py-=c.scrollTop;}}}
        if(py<0||py>H)return null;const s=scr.getBoundingClientRect(),X=s.x+Math.min(LW-4,px)*K,Y=s.y+py*K,b=document.elementFromPoint(X,Y)?.closest?.('[data-a],input,textarea,.ov');return{X,Y,b:b?b.matches('.ov')?'fundo':(b.dataset.a||'campo')+(b.dataset.v?' '+b.dataset.v:'')+' "'+(b.getAttribute('aria-label')||b.textContent).trim().replace(/\s+/g,' ').slice(0,30)+'"':''};},l.cx.x,l.cx.y,l.cx.w,l.cx.h,l.cx.fixo,{folha:de.folha,w:de.w,h:de.h},...M.tela);
      if(!q){R.mao.push(`${diz}: está fora da parte visível do quadro`);continue;}achou=q.b;if(!q.b){R.ligas.push({k,ok:false,x:`${diz}: no lugar do Figma não há nada para tocar`});continue;}await espera(60);await P.toca(q.X,q.Y);}
    await espera(250);await parado(P);await espera(150);const eu=await P.roda(()=>{const x=__fig.eu();return{...x,casa:__fig.casa(x)};});
    const mudou=eu.n!==antes.n||eu.k!==antes.k||eu.f!==antes.f||JSON.stringify(eu.p)!==JSON.stringify(antes.p)||(l.gat==='espera'&&eu.c!==antes.c),certo=l.para==='volta'?eu.k<antes.k||(antes.f&&!eu.f):l.para==='fecha'?(antes.f&&!eu.f)||eu.k<antes.k:eu.casa.includes(l.para)&&(mudou||l.para===l.de);
    const onde=eu.casa.length?'tela '+eu.casa.join(' ou '):eu.n+(eu.f?' · '+eu.f:'');R.ligas.push({k,ok:!!certo,x:certo?diz:`${diz}: ${mudou?`levou a ${onde}`:'nada mudou'}${achou?`, tocando em ${achou}`:''}${!mudou&&achou&&!achou.startsWith('nd')&&antes.f?'. Se a folha mudou de estado, guarde o estado com muda({…}), para o teste enxergar':''}`});
  }
  R.erros.push(...new Set(P.erros));await P.fecha();return R;
}

export function mostraFigma(R,M=leMapa()){const L=[],nome=n=>nomeTela(M.telas.get(n)),ok=R.ligas.filter(l=>l.ok).length;
  for(const e of R.erros)L.push('ERRO '+e);for(const l of R.ligas.filter(l=>!l.ok))L.push('ERRO ligação '+l.x);for(const t of R.telas)for(const p of t.problemas.filter(p=>p.startsWith('ERRO')))L.push(`${p} (tela ${t.n} do Figma)`);
  if(R.sem.length)L.push('VER telas do Figma que ainda não estão em src/figma.js: '+R.sem.map(nome).join(', '));
  const sem=R.telas.filter(t=>t.motivo?.startsWith('sem imagem')),T=R.telas.filter(t=>!sem.includes(t)).sort((a,b)=>(b.dif??-1)-(a.dif??-1));if(sem.length)L.push(`Sem imagem em figma/telas, então sem comparação: ${sem.map(t=>t.n).join(', ')}`);if(T.length){L.push('\nTelas, da mais diferente para a mais parecida (detalhe em conferencia/figma.html)');for(const t of T)L.push(`  ${t.dif==null?'   — ':t.dif.toFixed(1).padStart(4)+'%'}  ${t.n} ${t.nome}${t.motivo?' · '+t.motivo:''}${t.ab&&Math.abs(t.ha-t.hb)>4?` · altura ${t.ha} no Figma, ${t.hb} aqui`:''}${t.folha?` · a folha começa em ${t.folha[0]} px no Figma, ${t.folha[1]} aqui`:''}`);}
  if(R.ligas.length)L.push(`\nLigações certas: ${ok} de ${R.ligas.length}`);if(R.mao.length)L.push('Para testar à mão:',...R.mao.map(x=>'  '+x));if(R.recorte.length)L.push('Levam a telas fora do recorte, então o toque só avisa: '+R.recorte.join(', '));if(R.fora.length)L.push('De fora, com motivo:',...R.fora.map(([a,b])=>`  ${a}: ${b}`));
  if(R.telas.length){const h=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));fs.writeFileSync(path.join(RAIZ,'conferencia/figma.html'),`<!doctype html><meta charset="utf-8"><title>Figma e protótipo</title><style>body{margin:24px;font:14px/20px system-ui,sans-serif;background:#ECECEA;color:#121212}h1{font-size:20px;line-height:28px}h2{font-size:16px;margin:32px 0 4px}p{margin:0 0 8px;color:#5F5F5B}img{max-width:100%;display:block;border-radius:8px}</style><h1>Figma | protótipo | diferenças em vermelho</h1><p>O número ajuda a achar o lugar. Conteúdo fictício diferente também conta como diferença. Em folha, só ela entra na conta, e não o fundo.</p>${T.map(t=>`<h2>${t.n} ${h(t.nome)}${t.dif==null?'':' · '+t.dif.toFixed(1)+'%'}</h2><p>${t.motivo?h(t.motivo):t.faixas.length?'Mais diferença em: '+t.faixas.map(([y])=>y+' a '+(y+40)+' px').join(', '):'Sem faixa com diferença grande'}</p><img loading="lazy" src="figma/${t.n}${t.ab?'-ab':''}.png" alt="">`).join('')}`);}
  return{texto:L.join('\n'),erros:L.filter(x=>x.startsWith('ERRO')).length};}

if(import.meta.url===pathToFileURL(process.argv[1]||'').href){const a=process.argv.slice(2),modo=['telas','ligacoes'].includes(a[0])?a.shift():'',nav=await navegador();try{const r=mostraFigma(await confereFigma(nav,{modo,so:a.join(',').split(',').filter(Boolean).map(Number)}));console.log(r.texto);process.exitCode=r.erros?1:0;}finally{await nav.fecha();}}
