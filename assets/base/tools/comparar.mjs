/* Põe a referência e o protótipo lado a lado e mostra onde eles diferem.
     node tools/comparar.mjs <referencia.png> <prototipo.png> <saida.png> [tolerancia=24]
   Saída: referência | protótipo | diferenças em vermelho. Imprime a parte diferente e as faixas (em px da tela) com mais diferença.
   A barra de status e a barra do aparelho ficam fora da conta.
   O número serve para achar o lugar. Quem decide é o olho: conteúdo fictício diferente também conta como diferença. */
import fs from 'node:fs';import path from 'node:path';import {pathToFileURL} from 'node:url';import {navegador} from './chrome.mjs';
const u=f=>`data:image/${path.extname(f).slice(1).replace('jpg','jpeg')};base64,`+fs.readFileSync(f).toString('base64');
// de: começa a contar nesta altura (o topo de uma folha). sobe e alt: usa só um pedaço do protótipo, quando a imagem do Figma tem só a folha
export async function compara(nav,ref,pro,out,{tol=24,larg=390,cima=44,baixo=34,de=0,sobe=0,alt=0}={}){const P=await nav.pagina({largura:1240,altura:900,escala:1});await P.abre('data:text/html,<canvas id=c style="display:block"></canvas><style>body{margin:0}</style>');
  const r=await P.roda(async(a,b,tol,W,cima,baixo,de,sobe,alt)=>{const im=s=>new Promise((o,n)=>{const i=new Image();i.onload=()=>o(i);i.onerror=n;i.src=s;}),A=await im(a),B=await im(b),ha=Math.round(A.height*W/A.width),ht=Math.round(B.height*W/B.width),hb=alt?Math.min(alt,ht-sobe):ht,Hh=Math.max(ha,hb),c=document.querySelector('#c');c.width=W*3+32;c.height=Hh;const x=c.getContext('2d',{willReadFrequently:true});
    x.fillStyle='#777';x.fillRect(0,0,c.width,Hh);x.drawImage(A,0,0,W,ha);x.save();x.beginPath();x.rect(W+16,0,W,hb);x.clip();x.drawImage(B,W+16,-sobe,W,ht);x.restore();const h=Math.min(ha,hb),p=x.getImageData(0,0,W,h),q=x.getImageData(W+16,0,W,h),d=x.createImageData(W,h),F=Array(Math.ceil(h/40)).fill(0);let n=0;
    for(let i=0;i<p.data.length;i+=4){const m=Math.max(Math.abs(p.data[i]-q.data[i]),Math.abs(p.data[i+1]-q.data[i+1]),Math.abs(p.data[i+2]-q.data[i+2])),g=(q.data[i]+q.data[i+1]+q.data[i+2])/3*.35;if(m>tol){const y=Math.floor(i/4/W);if(y>=Math.max(cima,de)&&y<h-baixo){n++;F[Math.floor(y/40)]++;}d.data.set([255,60,60,255],i);}else d.data.set([g,g,g,255],i);}x.putImageData(d,W*2+32,0);
    // com fundo liso atrás da folha, dá para ver onde ela começa na imagem do Figma
    let topo=null;if(de){const c=y=>{const r=(60*W+(W>>1))*4;let n=0,t=0;for(let i=4;i<W-4;i+=8){const k=(y*W+i)*4;t++;if(Math.max(Math.abs(p.data[k]-p.data[r]),Math.abs(p.data[k+1]-p.data[r+1]),Math.abs(p.data[k+2]-p.data[r+2]))>6)n++;}return n/t;};if([60,70,80].every(y=>c(y)<.05))for(let y=84;y<h;y++)if(c(y)>.7){topo=y;break;}}
    return{topo,dif:n/(W*Math.max(1,h-Math.max(cima,de)-baixo))*100,ha,hb,faixas:F.map((v,i)=>[i*40,v/(W*40)*100]).filter(v=>v[1]>4).sort((a,b)=>b[1]-a[1]).slice(0,6),w:c.width};},u(ref),u(pro),tol,larg,cima,baixo,de,sobe,alt);
  await P.tamanho(r.w,Math.min(16000,Math.max(r.ha,r.hb)));await P.foto(out);await P.fecha();return r;}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){const [,,ref,pro,out='comparacao.png',tol='24']=process.argv,nav=await navegador();try{const r=await compara(nav,ref,pro,out,{tol:+tol});
  console.log(`${r.dif.toFixed(1)}% diferente | altura da referência ${r.ha}, do protótipo ${r.hb} (largura 390)`);r.faixas.forEach(([y,v])=>console.log(`  faixa ${y} a ${y+40} px: ${v.toFixed(0)}%`));console.log(out);}finally{await nav.fecha();}}
