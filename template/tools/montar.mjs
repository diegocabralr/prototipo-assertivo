/* Junta tudo em um único index.html, com fonte, imagens e ícones embutidos, e copia para site/ (a pasta que é publicada).
     node tools/montar.mjs                  -> index.html e site/index.html
     node tools/montar.mjs carteira pix     -> tmp/carteira-pix.html, só com esses arquivos de src/telas e src/cen (para trabalhar em paralelo)
   Ordem: motor, pecas, dados, chat e conduz (se "chat":true), src/telas/*.js, src/cen/*.js, figma, memoria, guia. */
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {execFileSync} from 'node:child_process';
const R=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),rd=f=>fs.readFileSync(path.join(R,f),'utf8').replace(/^\uFEFF/,''),tem=f=>fs.existsSync(path.join(R,f));
const PJ=JSON.parse(rd('projeto.json')),so=process.argv.slice(2),MIME={webp:'image/webp',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',svg:'image/svg+xml',otf:'font/otf',ttf:'font/ttf',woff:'font/woff',woff2:'font/woff2'};
const b64=f=>`data:${MIME[path.extname(f).slice(1).toLowerCase()]};base64,`+fs.readFileSync(path.join(R,f)).toString('base64');
const erro=m=>{console.error('ERRO '+m);process.exit(1);};

/* Ícones: os da base e, por cima, os do projeto em src/icones/*.svg (exportados do Figma). Uma cor só vira currentColor; com mais de uma, as cores ficam. */
const ic=JSON.parse(rd('src/icones.json'));
if(tem('src/icones'))for(const f of fs.readdirSync(path.join(R,'src/icones')).filter(f=>f.endsWith('.svg'))){
  let s=rd('src/icones/'+f).replace(/<\?xml[^>]*>|<!--[\s\S]*?-->/g,'').replace(/\s+/g,' ').trim();const id=f.slice(0,-4).replace(/[^\w-]/g,'');s=s.replace(/\bid="([^"]+)"/g,`id="${id}-$1"`).replace(/url\(#([^)]+)\)/g,`url(#${id}-$1)`);
  const cores=new Set([...s.matchAll(/(?:fill|stroke)="(#[0-9A-Fa-f]{3,8}|white|black)"/g)].map(m=>m[1].toLowerCase()));if(cores.size===1)s=s.replace(/(fill|stroke)="(?:#[0-9A-Fa-f]{3,8}|white|black)"/g,'$1="currentColor"');ic[f.slice(0,-4)]=s.replace(/^<svg(?! )/,'<svg ');}
const img={};if(tem('img'))for(const f of fs.readdirSync(path.join(R,'img')))if(/\.(webp|png|jpe?g|svg)$/i.test(f))img[f.replace(/\.\w+$/,'')]=b64('img/'+f);

const lista=(d,e)=>tem('src/'+d)?fs.readdirSync(path.join(R,'src',d)).filter(f=>f.endsWith(e)&&(!so.length||f.startsWith('_')||so.includes(f.slice(0,-e.length)))).sort().map(f=>`src/${d}/${f}`):[];
const chat=PJ.chat?['src/chat.js','src/conduz.js']:[],arq=['src/motor.js','src/pecas.js','src/dados.js',...chat,...lista('telas','.js'),...lista('cen','.js'),...(!so.length&&tem('src/figma.js')?['src/figma.js']:[]),'src/memoria.js','src/guia.js'];
for(const f of arq){const x=path.join(R,'tmp',f.replace(/\W/g,'_')+'.check.js');fs.mkdirSync(path.dirname(x),{recursive:true});fs.copyFileSync(path.join(R,f),x);try{execFileSync(process.execPath,['--check',x],{stdio:'pipe'});}catch(e){erro(f+'\n'+String(e.stderr).split('\n').slice(1,5).join('\n'));}fs.unlinkSync(x);}
const js=`const PROJETO=${JSON.stringify(PJ)};\nconst ICONES=${JSON.stringify(ic)};\nconst IMG=${JSON.stringify(img)};\n`+arq.map(f=>`/* ${f} */\n`+rd(f)).join('\n');

/* Tema: escuro ou claro, com as cores do projeto por cima. dedo = cor do cursor e do anel, em R,G,B */
const TEMA={escuro:{bg:'#121212',card:'#222222',pri:'#FFFFFF','sobre-pri':'#121212',txt:'#FFFFFF',lab:'#CACACA',hint:'#A1A1A1',mut:'#8E8E8E',gr:'#3EEA9B',rd:'#F28080',st:'#9CB2FF',dedo:'255,255,255'},
  claro:{bg:'#FFFFFF',card:'#F4F4F2',pri:'#121212','sobre-pri':'#FFFFFF',txt:'#121212',lab:'#4A4A47',hint:'#63635F',mut:'#6E6E69',gr:'#0B6B43',rd:'#B3261E',st:'#2F4FC4',dedo:'20,20,20',av:'#121212','av-txt':'#FFFFFF'}};
const cores={...(TEMA[PJ.tema]||erro('tema precisa ser escuro ou claro')),...PJ.cores},F=PJ.fonte||{},fam=F.familia?`'${F.familia}',`:'';
// principal usada em texto e contorno: se ela for clara demais (ou escura demais) para o fundo, vale a cor do texto. Para outra, defina "pri-txt" em projeto.json
const luz=h=>{const v=h.match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i);if(!v)return null;const[r,g,b]=v.slice(1).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b;},contraste=(a,b)=>{const x=luz(a),y=luz(b);return x==null||y==null?9:(Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
cores['pri-txt']??=Math.min(contraste(cores.pri,cores.bg),contraste(cores.pri,cores.card))<3?cores.txt:cores.pri;
const face=(fa,A)=>Object.entries(A||{}).map(([w,f])=>tem(f)?`@font-face{font-family:'${fa}';font-weight:${w};font-display:block;src:url(${b64(f)})}`:erro('fonte não encontrada: '+f)).join('\n');
const faces=face(F.familia,F.arquivos)+'\n'+(PJ.fonteTitulo?face(PJ.fonteTitulo.familia,PJ.fonteTitulo.arquivos)+`\n:root{--titulo:'${PJ.fonteTitulo.familia}',${fam}system-ui,sans-serif}`:'');
const css=`${faces}\n${rd('src/style.css')}\n:root{${Object.entries(cores).map(([k,v])=>`--${k}:${v}`).join(';')};--fonte:${fam}system-ui,-apple-system,'Segoe UI',sans-serif;--forte:${F.forte||500};--W:${PJ.tela[0]}px;--H:${PJ.tela[1]}px}\n`+(PJ.chat?rd('src/chat.css'):'')+[...lista('telas','.css'),...lista('cen','.css')].map(f=>'\n'+rd(f)).join('');
const dir=PJ.tela[0]-82,st=`<b>${PJ.hora}</b><svg style="left:${dir-22}px;top:17px" width="18" height="12" viewBox="0 0 18 12" fill="currentColor"><rect y="8" width="3" height="4" rx="1"/><rect x="5" y="5.500" width="3" height="6.500" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" width="3" height="12" rx="1"/></svg><svg style="left:${dir+1}px;top:17px" width="17" height="12" viewBox="0 0 17 12" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round"><path d="M1 4.200a11 11 0 0 1 15 0M3.600 7a7.200 7.200 0 0 1 9.800 0"/><path d="M8.500 10.200h.01" stroke-width="2.600"/></svg><svg style="left:${dir+24}px;top:16px" width="27" height="13" viewBox="0 0 27 13" fill="none"><rect x=".5" y=".5" width="23" height="12" rx="3.500" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="20" height="9" rx="2" fill="currentColor"/><path d="M25 4.500v4c.8-.3 1.500-1.100 1.500-2s-.7-1.700-1.500-2z" fill="currentColor" opacity=".5"/></svg>`;
const html=rd('src/index.html').replace('/*CSS*/',()=>css).replace('/*BG*/',()=>cores.bg).replace('<!--APARELHO-->',()=>['android','nenhum'].includes(PJ.aparelho)?PJ.aparelho:'').replace('<!--NOME-->',()=>PJ.nome).replace('<!--STATUS-->',()=>st).replace('/*JS*/',()=>js.replaceAll('</script','<\\/script'));
const out=so.length?`tmp/${so.join('-')}.html`:'index.html';fs.mkdirSync(path.join(R,'tmp'),{recursive:true});fs.writeFileSync(path.join(R,out),html);
if(!so.length){fs.mkdirSync(path.join(R,'site'),{recursive:true});fs.writeFileSync(path.join(R,'site/index.html'),html);}
console.log(out,(html.length/1024).toFixed(0)+' KB'+(F.familia?'':' | fonte da marca não definida: usando a do sistema'));
