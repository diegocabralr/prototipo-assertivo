/* Mede um print ou uma tela exportada do Figma, para não estimar a olho. Tudo em px da tela, seja qual for a escala da imagem.
     node tools/medir.mjs <imagem.png> [--largura 390]        cores e a posição de cada bloco, com o que há dentro dele
     node tools/medir.mjs <imagem.png> --texto "Voo de ida"   tamanhos e pesos da fonte do projeto que dão a largura de algum bloco da imagem
   --largura é a largura da tela no Figma. Sem ela, vale a de projeto.json. */
import fs from 'node:fs';import path from 'node:path';import {navegador} from './chrome.mjs';import {RAIZ,abreProto} from './roteiro.mjs';
const a=process.argv.slice(2),op=n=>{const i=a.indexOf('--'+n);return i<0?null:a.splice(i,2)[1];},texto=op('texto'),PJ=JSON.parse(fs.readFileSync(path.join(RAIZ,'projeto.json'),'utf8').replace(/^﻿/,'')),larg=+(op('largura')||PJ.tela[0]),arq=a[0];
if(!arq||!fs.existsSync(arq)){console.error('Imagem não encontrada: '+(arq||'(diga qual)'));process.exit(1);}
const u=`data:image/${/jpe?g$/i.test(arq)?'jpeg':'png'};base64,`+fs.readFileSync(arq).toString('base64'),nav=await navegador();
try{
  const P=texto?await abreProto(nav,undefined,{largura:1280,altura:900,escala:1}):await nav.pagina({largura:800,altura:600,escala:1});if(!texto)await P.abre('data:text/html,<body></body>');
  const r=await P.roda(async(u,larg)=>{
    const i=new Image();i.src=u;await i.decode();const W=i.width,H=i.height,e=W/larg,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);
    const D=new Uint32Array(x.getImageData(0,0,W,H).data.buffer),hex=v=>'#'+[v&255,v>>8&255,v>>16&255].map(n=>n.toString(16).padStart(2,'0')).join('').toUpperCase(),perto=(p,q)=>Math.abs((p&255)-(q&255))<7&&Math.abs((p>>8&255)-(q>>8&255))<7&&Math.abs((p>>16&255)-(q>>16&255))<7;
    const cores=(x0,y0,x1,y1,n)=>{const N=new Map();for(let y=y0;y<y1;y++)for(let X=x0;X<x1;X++){const v=D[y*W+X];N.set(v,(N.get(v)||0)+1);}const t=(x1-x0)*(y1-y0);return[...N].sort((p,q)=>q[1]-p[1]).slice(0,n).map(([v,k])=>[v,k/t]);};
    const px=v=>Math.round(v/e*2)/2,L=[];
    // Corta em linhas e colunas até não sobrar vão: 2 px entre linhas, 10 px entre colunas (mais, se a letra for grande). Bloco grande de cor lisa é aberto de novo, com a cor dele como fundo
    const vaos=(n,tem,min)=>{const F=[];let s=-1,v=0;for(let i=0;i<n;i++)if(tem(i)){if(s<0)s=i;else if(i-v-1>=min){F.push([s,v+1]);s=i;}v=i;}if(s>=0)F.push([s,v+1]);return F;};
    const corta=(x0,y0,x1,y1,fundo,nivel,borda)=>{
      const dif=(X,y)=>!perto(D[y*W+X],fundo),linha=y=>{for(let X=x0;X<x1;X++)if(dif(X,y0+y))return true;return false;},F=vaos(y1-y0,linha,2*e);if(!F.length)return;
      if(F.length>1)return F.forEach(([a,b])=>corta(x0,y0+a,x1,y0+b,fundo,nivel,borda));
      const[ya,yb]=[y0+F[0][0],y0+F[0][1]],C=vaos(x1-x0,X=>{for(let y=ya;y<yb;y++)if(dif(x0+X,y))return true;return false;},(yb-ya<32*e?Math.max(10*e,(yb-ya)*.6):10*e));
      if(C.length>1)return C.forEach(([a,b])=>corta(x0+a,ya,x0+b,yb,fundo,nivel,borda));
      const xa=x0+C[0][0],xb=x0+C[0][1];if(borda&&(xa<=borda[0]||xb>=borda[2])&&(ya<=borda[1]||yb>=borda[3]))return;   // canto arredondado do bloco de fora
      const K=cores(xa,ya,xb,yb,3),w=(xb-xa)/e,h=(yb-ya)/e,bloco=w>60&&h>28&&K[0][1]>.45&&!perto(K[0][0],fundo);
      L.push({nivel,x:px(xa),y:px(ya),w:px(xb-xa),h:px(yb-ya),cor:K.filter(c=>c[1]>.08).map(c=>hex(c[0])).join(' '),bloco});
      if(nivel<3&&bloco){const m=Math.round(2*e),q=[xa+m,ya+m,xb-m,yb-m];corta(...q,K[0][0],nivel+1,q);}
    };corta(0,0,W,H,cores(0,0,W,H,1)[0][0],0);
    return{W,H,e,cores:cores(0,0,W,H,10).map(([v,k])=>hex(v)+' '+(k*100).toFixed(1)+'%'),L};
  },u,larg);
  console.log(`${r.W} × ${r.H}, ${r.e.toFixed(2)} px da imagem para cada px da tela (${larg} × ${Math.round(r.H/r.e)})`);
  if(!texto){console.log('cores: '+r.cores.join('  ')+'\n\nx, y, largura × altura, cores');for(const b of r.L.filter(b=>b.w>2&&b.h>1))console.log('  '.repeat(b.nivel+1)+`${b.x}, ${b.y}  ${b.w} × ${b.h}  ${b.cor}${b.bloco?'  (bloco)':''}`);}
  else{const R=await P.roda((t,W)=>{const c=document.createElement('canvas').getContext('2d'),fam=getComputedStyle(scr).fontFamily,pesos=PROJETO.fonte?.arquivos&&Object.keys(PROJETO.fonte.arquivos).length?Object.keys(PROJETO.fonte.arquivos):[400,500,600,700],o=[];for(const b of W)for(const p of pesos)for(let s=10;s<=40;s++){c.font=`${p} ${s}px ${fam}`;const m=c.measureText(t),w=m.actualBoundingBoxRight+m.actualBoundingBoxLeft,h=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;if(Math.abs(w-b.w)<1.2&&Math.abs(h-b.h)<2.5)o.push({d:Math.abs(w-b.w)+Math.abs(h-b.h),s,p,b});}return o.sort((x,y)=>x.d-y.d).slice(0,8);},texto,r.L.filter(b=>!b.bloco&&b.h<50));
    console.log(R.length?R.map(o=>`${o.s} px, peso ${o.p}: bloco em ${o.b.x}, ${o.b.y} (${o.b.w} × ${o.b.h}), diferença de ${o.d.toFixed(1)} px`).join('\n'):'Nenhum bloco com essa largura. Confira se o texto está igual, se a fonte de projeto.json é a da imagem, e se o texto está sozinho na linha.');}
}finally{await nav.fecha();}
