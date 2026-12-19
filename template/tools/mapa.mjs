/* Lê figma/mapa.txt (telas e ligações do protótipo no Figma) e diz o que falta antes de programar.
     node tools/mapa.mjs        escreve figma/relatorio.md e, se não existir, o começo de src/figma.js
   O mapa vem de scripts/figma-ler-mapa.js, da skill, ou é escrito à mão quando não há acesso ao Figma. Uma linha por item:
     tela 1 | 12:345 | Início | 390x844 | seção Compra, rola
     tela 3 | 12:390 | Escolher data | 390x420 | folha base, escurece o fundo, fecha ao tocar fora
     inicio 1 | Comprar
     liga 1 > 2 | Botão Comprar | 16,724,358,48 fixo base | toque | vai | move_in left, 300 ms, ease_out
     liga 2 > volta | Voltar | 16,58,40,40 | toque
     liga 2 > 3 | Data | 16,200,358,56 | toque | folha
     fixo 1 | Barra de abas | 0,756,390,88 | base
     solto 1 | Favoritar | 326,58,40,40
     recorte 1, 2, 3            opcional: só estas telas entram no protótipo. As outras não geram pergunta nem falha
   Depois de ">": número da tela, volta, fecha, nada (ligação sem destino), fora, endereço ou lógica. Ações: vai, folha, troca, rola, muda.
   As medidas são x,y,largura,altura dentro do quadro. Sem imagem para medir, deixe em branco: o teste procura o botão pelo texto. Linha que começa com # é comentário. */
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';
const R=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const simples=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();

export function leMapa(arq=path.join(R,'figma/mapa.txt')){
  const M={telas:new Map(),ligas:[],inicios:[],soltos:[],fora:[],letras:[],cores:[],recorte:[],origem:'',faltam:0,erros:[]},cx=s=>{const m=/^\s*(-?\d+),(-?\d+),(\d+),(\d+)(?:\s+fixo\s*(topo|base)?)?/.exec(s||'');return m?{x:+m[1],y:+m[2],w:+m[3],h:+m[4],fixo:/fixo/.test(s)?m[5]||'topo':''}:null;};
  fs.readFileSync(arq,'utf8').replace(/^﻿/,'').split(/\r?\n/).forEach((l,i)=>{
    const c=l.split('|').map(x=>x.trim()),[k,...q]=c[0].split(/\s+/);if(!l.trim()||l.startsWith('#')||k==='mapa')return;const mal=x=>M.erros.push(`linha ${i+1}: ${x} | ${l.slice(0,90)}`);
    if(k==='tela'){const m=/(\d+)\s*x\s*(\d+)/.exec(c[3]||'');if(!+q[0]||!m)return mal('tela precisa de número, nome e tamanho');M.telas.set(+q[0],{n:+q[0],id:c[1],nome:c[2],w:+m[1],h:+m[2],notas:c[4]||'',folha:(c[4]||'').split(',').map(x=>/^\s*folha\b\s*(base|topo|centro|solta)?/.exec(x)).filter(Boolean).map(m=>m[1]||'base')[0]||'',fixos:[],ligas:[]});}
    else if(k==='inicio')M.inicios.push({n:+q[0],nome:c[1]||''});
    else if(k==='liga'){const m=/^liga\s+(\d+)\s*>\s*(.+)$/.exec(c[0]);if(!m)return mal('liga precisa ser "liga 1 > 2"');const g=c[3]||'toque',e=/espera (\d+)/.exec(g);M.ligas.push({de:+m[1],para:/^\d+$/.test(m[2])?+m[2]:m[2],el:c[1]||'',cx:cx(c[2]),gat:e?'espera':g,ms:e?+e[1]:0,acao:c[4]||(/^\d+$/.test(m[2])?'vai':''),tr:c[5]||''});}
    else if(k==='fixo'){const t=M.telas.get(+q[0]),b=cx(c[2]);if(t&&b)t.fixos.push({...b,nome:c[1],fixo:c[3]||'topo'});}
    else if(k==='solto')M.soltos.push({em:q.map(Number),el:c[1]||'',cx:cx(c[2])});
    else if(k==='recorte')M.recorte=(l.match(/\d+/g)||[]).map(Number);else if(k==='fora')M.fora.push(...c.slice(1));else if(k==='letra')M.letras.push(c.slice(1));else if(k==='cor')M.cores.push(c.slice(1));else if(k==='origem')M.origem=c.slice(1).join(' · ');else if(k==='faltam')M.faltam=+c[1]||1;else mal('não entendi');
  });
  for(const l of M.ligas){const t=M.telas.get(l.de);if(!t){M.erros.push(`a ligação "${l.el}" sai da tela ${l.de}, que não está no mapa`);continue;}if(typeof l.para==='number'&&!M.telas.has(l.para)){if(!M.faltam)M.erros.push(`a ligação "${l.el}" da tela ${l.de} vai para a tela ${l.para}, que não está no mapa`);continue;}t.ligas.push(l);if(l.acao==='folha'||l.acao==='troca'&&t.folha&&!M.ligas.some(x=>x.para===l.para&&x.acao==='vai')){const d=M.telas.get(l.para);if(d&&!d.folha)d.folha='base';}}
  const conta=f=>{const C=new Map();for(const t of M.telas.values())if(!t.folha&&f(t)!=null)C.set(f(t),(C.get(f(t))||0)+1);return[...C].sort((a,b)=>b[1]-a[1])[0]?.[0];};
  const w=conta(t=>t.w)||390,h=Math.min(...[...M.telas.values()].filter(t=>!t.folha&&t.w===w&&t.h>=560&&t.h<=1000).map(t=>t.h));M.tela=[w,isFinite(h)?h:Math.round(w*2.164)];
  return M;
}
export const nomeTela=t=>`${t.n} ${t.nome}`;
// A imagem da tela em figma/telas: pelo número (3.png) ou pelo nome do quadro, como o Figma exporta
export function imagens(M,dir=path.join(R,'figma/telas')){const L=fs.existsSync(dir)?fs.readdirSync(dir).filter(f=>/\.(png|jpe?g|webp)$/i.test(f)):[],o={},rep=new Map();for(const t of M.telas.values()){const k=simples(t.nome);rep.set(k,(rep.get(k)||0)+1);}
  for(const t of M.telas.values()){const a=L.find(f=>f.replace(/\.\w+$/,'')===String(t.n))||(rep.get(simples(t.nome))===1&&L.find(f=>simples(f.replace(/(@\dx)?\.\w+$/,''))===simples(t.nome)));if(a)o[t.n]=path.join(dir,a);}return o;}

// Caminho mais curto do início até cada tela, e as telas que só se alcançam assim: viram proposta de cenário
export function caminhos(M){const ini=M.inicios.length?M.inicios.map(x=>x.n):[[...M.telas.keys()][0]],pai=new Map(ini.map(n=>[n,null])),fila=[...ini];while(fila.length){const n=fila.shift();for(const l of M.telas.get(n)?.ligas||[])if(typeof l.para==='number'&&!pai.has(l.para)){pai.set(l.para,l);fila.push(l.para);}}
  const temFilho=new Set([...pai.values()].filter(Boolean).map(l=>l.de)),folhas=[...pai.keys()].filter(n=>!temFilho.has(n)),ate=n=>{const L=[];for(let l=pai.get(n);l;l=pai.get(l.de))L.unshift(l);return L;};return{pai,lista:folhas.map(ate).filter(L=>L.length)};}

export function pendencias(M,img){
  const P=[],dentro=n=>!M.recorte.length||M.recorte.includes(n),nome=n=>`tela ${n} (${M.telas.get(n)?.nome})`,{pai}=caminhos(M),ini=new Set(M.inicios.map(x=>x.n)),poe=(grau,tipo,x)=>P.push({grau,tipo,x});
  if(!M.inicios.length)poe('pergunta','início','O Figma não marca onde o fluxo começa. Começa na '+nome([...M.telas.keys()][0])+'?');
  const rep=new Map();for(const t of M.telas.values())rep.set(t.nome,[...(rep.get(t.nome)||[]),t.n]);
  for(const t of M.telas.values()){if(!dentro(t.n))continue;
    const sai=t.ligas.filter(l=>!['nada','endereço','lógica'].includes(l.para)&&!['muda','rola'].includes(l.acao)),volta=sai.some(l=>l.para==='volta'||l.para==='fecha'),veio=M.ligas.filter(l=>l.para===t.n&&l.de!==t.n).map(l=>l.de);
    for(const l of t.ligas.filter(l=>l.para==='nada'))poe('pergunta','sem destino',`Na ${nome(t.n)}, "${l.el}" tem uma ligação sem destino. Para onde vai?`);
    if(t.folha){if(!volta&&!sai.length&&!/fecha ao tocar fora/.test(t.notas))poe('pergunta','não fecha',`A folha da ${nome(t.n)} não tem como fechar. Fecha no X, ao tocar fora ou ao arrastar?`);}
    else if(!sai.length&&!ini.has(t.n))poe('pergunta','fim do fluxo',`A ${nome(t.n)} não leva a lugar nenhum. É o fim do fluxo ou falta o voltar?`);
    else if(!volta&&!ini.has(t.n)&&!sai.some(l=>veio.includes(l.para)||ini.has(l.para)))poe('pergunta','sem volta',`Da ${nome(t.n)} não dá para voltar. O botão voltar ficou sem ligação?`);
    if(!pai.has(t.n))poe('pergunta','ninguém leva',`Nenhuma ligação leva à ${nome(t.n)}. Como se chega nela, ou ela fica de fora?`);
    if(!t.folha&&Math.abs(t.w-M.tela[0])>1)poe('aviso','tamanho',`A ${nome(t.n)} tem ${t.w} de largura, e as outras têm ${M.tela[0]}.`);
    const lug=new Map();for(const l of t.ligas.filter(l=>l.cx&&l.gat==='toque')){const k=[l.cx.x,l.cx.y,l.cx.w,l.cx.h].join();if(lug.has(k)&&lug.get(k)!==l.para)poe('pergunta','dois destinos',`Na ${nome(t.n)}, "${l.el}" leva a dois lugares. O que decide?`);lug.set(k,l.para);}
  }
  for(const[n,L]of rep)if(L.filter(dentro).length>1)poe('aviso','mesmo nome',`As telas ${L.join(', ')} têm o mesmo nome, "${n}". São estados da mesma tela?`);
  const un=(f,g)=>{const m=new Map();for(const l of M.ligas.filter(l=>dentro(l.de)&&f(l)))m.set(g(l),(m.get(g(l))||new Set()).add(l.de));return[...m].map(([k,s])=>`${k} (telas ${[...s].join(', ')})`);};
  for(const x of un(l=>/mouse|tecla/.test(l.gat),l=>`"${l.el}": ${l.gat}`))poe('aviso','não existe no celular',`${x} não existe em um celular. Trato como toque?`);
  for(const x of un(l=>l.para==='lógica',l=>`"${l.el}"`))poe('pergunta','regra',`${x} usa variável ou condição no Figma. Qual é a regra?`);
  const sem=img?[...M.telas.keys()].filter(n=>dentro(n)&&!img[n]):[];if(sem.length)poe('aviso','imagem',`Falta${sem.length>1?'m':''} em figma/telas a imagem ${sem.length===[...M.telas.keys()].filter(dentro).length?'de todas as telas':`da${sem.length>1?'s telas':' tela'} ${sem.join(', ')}`}.`);
  if(M.fora.length)poe('aviso','fora do recorte','Há ligações para telas que não vieram no mapa: '+M.fora.join(', ')+'.');
  if(M.faltam)poe('aviso','mapa incompleto',`Faltam pelo menos ${M.faltam} telas. Rode o leitor de novo com PULA=${M.telas.size} e junte as linhas.`);
  for(const e of M.erros)poe('erro','mapa',e);
  return P;
}

if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
  const M=leMapa(),img=imagens(M),P=pendencias(M,img),C=caminhos(M),nome=n=>nomeTela(M.telas.get(n)),q=g=>P.filter(p=>p.grau===g);
  const passo=l=>` → [${l.el}${l.gat==='toque'?'':', '+l.gat}] → ${nome(l.para)}`,dentro=n=>!M.recorte.length||M.recorte.includes(n),curta=L=>{const i=L.findIndex(l=>!dentro(l.para));return i<0?L:L.slice(0,i);},cam=[...new Map(C.lista.map(curta).filter(L=>L.length).map(L=>[L.map(l=>l.de+'>'+l.para).join(),L])).entries()].filter(([k],i,A)=>!A.some(([q],j)=>j!==i&&q.startsWith(k+','))).map(x=>x[1]),soltos=M.soltos.map(s=>({...s,em:s.em.filter(dentro)})).filter(s=>s.em.length),lista=cam.slice(0,30).map(L=>`- ${nome(L[0].de)}${L.map(passo).join('')}`);
  const md=['# O que o Figma diz',`\nFeito por \`node tools/mapa.mjs\` a partir de \`figma/mapa.txt\`. Não edite: as decisões ficam em \`MAPA.md\`.\n`,`Origem: ${M.origem||'não informada'}`,`Telas: ${M.telas.size} (${[...M.telas.values()].filter(t=>t.folha).length} são folhas) · ligações: ${M.ligas.length} · tela base: ${M.tela.join(' x ')} · imagens: ${Object.keys(img).length}${M.recorte.length?` · recorte: ${M.recorte.length} telas`:''}`,
    '\n## Perguntas para quem desenhou\n',...(q('pergunta').length?q('pergunta').map(p=>'- '+p.x):['Nenhuma.']),'\n## Para saber\n',...(q('aviso').length+q('erro').length?[...q('erro'),...q('aviso')].map(p=>'- '+p.x):['Nada.']),
    '\n## Parece botão e não tem ligação\n',...(soltos.length?['Decida um por um: faz algo no protótipo, ou só avisa que não faz parte (`data-a="nd"`)?\n',...soltos.map(s=>`- ${s.el} (telas ${s.em.join(', ')})`)]:['Nada encontrado.']),
    '\n## Caminhos, do início até cada ponta\n','Proposta de cenários. Junte ou corte com a pessoa.\n',...(lista.length?lista:['Nenhum: não há ligações entre telas.']),
    '\n## Telas\n','| Nº | Nome no Figma | Tamanho | O que é | Sai para |','|---|---|---|---|---|',...[...M.telas.values()].map(t=>`| ${t.n} | ${t.nome} | ${t.w} x ${t.h} | ${t.folha?'folha ('+t.folha+')':M.inicios.some(i=>i.n===t.n)?'início':'tela'} | ${[...new Set(t.ligas.map(l=>l.para))].join(', ')||'—'} |`),
    ...(M.letras.length?['\n## Letras mais usadas\n',...M.letras.map(x=>'- '+x.join(' · '))]:[]),...(M.cores.length?['\n## Cores mais usadas\n',...M.cores.map(x=>'- '+x.join(' · '))]:[])].join('\n')+'\n';
  fs.writeFileSync(path.join(R,'figma/relatorio.md'),md);
  const F=path.join(R,'src/figma.js');if(!fs.existsSync(F))fs.writeFileSync(F,`/* Onde cada tela do Figma está no protótipo. O número é o de figma/mapa.txt. Com isto, tools/figma.mjs compara todas as telas e testa todas as ligações.
   Tire o comentário de cada linha quando a tela existir:
     ['home']                                                        tela, aberta sobre a inicial
     ['detalhe',{id:1}]                                              tela com parâmetros: use para estado, aba, item
     {telas:[['home'],['detalhe',{id:1}]],faz:()=>A.abreData()}      folha, aviso ou estado que depende de um toque
     'motivo'                                                        fica de fora do protótipo */
doFigma({
${[...M.telas.values()].filter(t=>dentro(t.n)).map(t=>`  // ${t.n}: ['${simples(t.nome).split(' ').map((x,i)=>i?x[0].toUpperCase()+x.slice(1):x).join('').slice(0,20)||'tela'+t.n}'],   // ${t.nome}${t.folha?' (folha)':''}`).join('\n')}
});
// Ligação que no protótipo é diferente de propósito: ligaFora({'2>9':'motivo'})
`);
  console.log(md.split('\n## Telas\n')[0].split('\n').slice(4).join('\n'));console.log(`\nCompleto em figma/relatorio.md`);process.exitCode=q('erro').length?1:0;
}
