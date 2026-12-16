/* Mede uma animação em um vídeo: quando começa, quando termina e como a tela muda quadro a quadro. Precisa do ffmpeg.
     node tools/quadros.mjs <video> <pasta> [inicio_s] [duracao_s]
   Sem início: lista os trechos com movimento no vídeo inteiro. Com início e duração: salva cada quadro desse trecho e uma folha com todos. */
import {spawnSync} from 'node:child_process';import fs from 'node:fs';import path from 'node:path';
const [,,v,pasta='quadros',ini,dur='1']=process.argv,ff=a=>{const r=spawnSync(process.env.FFMPEG||'ffmpeg',a,{encoding:'utf8',maxBuffer:1<<28});if(r.error){console.error('Não achei o ffmpeg. Coloque no PATH ou defina a variável FFMPEG.');process.exit(1);}return r.stderr+r.stdout;};
const inf=ff(['-hide_banner','-i',v]),fps=+(inf.match(/([\d.]+) fps/)||[])[1],tam=(inf.match(/, (\d{2,})x(\d{2,})/)||[]).slice(1).map(Number);console.log(`${tam.join(' × ')}, ${fps} quadros por segundo, ${(inf.match(/Duration: ([\d:.]+)/)||[])[1]}`);
fs.mkdirSync(pasta,{recursive:true});
if(ini===undefined){
  const t=ff(['-hide_banner','-i',v,'-vf','tblend=all_mode=difference,signalstats,metadata=print:key=lavfi.signalstats.YAVG','-f','null','-']),D=[...t.matchAll(/pts_time:([\d.]+)[\s\S]*?YAVG=([\d.]+)/g)].map(m=>[+m[1],+m[2]]),min=Math.max(.15,Math.max(...D.map(x=>x[1]))*.02);
  let g=null;const L=[];for(const[s,y]of D){if(y>min){if(!g||s-g.b>.12)L.push(g={a:s,b:s,p:y});g.b=s;g.p=Math.max(g.p,y);}}
  L.filter(x=>x.b-x.a>.05).forEach(x=>console.log(`movimento de ${(x.a-1/fps).toFixed(3)} a ${x.b.toFixed(3)} s: ${Math.round((x.b-x.a+1/fps)*1000)} ms (pico ${x.p.toFixed(1)})`));console.log('Agora rode com o início e a duração de um trecho para ver os quadros.');
}else{
  ff(['-hide_banner','-y','-ss',ini,'-t',dur,'-i',v,'-fps_mode','passthrough',path.join(pasta,'q%03d.png')]);const N=fs.readdirSync(pasta).filter(f=>/^q\d+\.png$/.test(f)).length,col=8;
  ff(['-hide_banner','-y','-i',path.join(pasta,'q%03d.png'),'-vf',`scale=180:-2,tile=${col}x${Math.ceil(N/col)}:padding=4`,'-frames:v','1',path.join(pasta,'folha.png')]);
  console.log(`${N} quadros em ${pasta}, um a cada ${(1000/fps).toFixed(1)} ms. Folha: ${path.join(pasta,'folha.png')}, da esquerda para a direita, ${col} por linha.`);
}
