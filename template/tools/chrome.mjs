/* Chrome sem janela, controlado direto pelo Node (22 ou mais novo), sem instalar nada. Usado pelos outros arquivos desta pasta.
   Outro navegador: defina a variável CHROME com o caminho do Chrome, do Edge ou do Chromium. */
import {spawn} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
export const espera=ms=>new Promise(r=>setTimeout(r,ms));
const CAND=[process.env.CHROME,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',process.env.LOCALAPPDATA&&process.env.LOCALAPPDATA+'/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge','/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser'];
export async function navegador(args=[]){
  if(typeof WebSocket==='undefined')throw new Error('Precisa do Node 22 ou mais novo. Versão atual: '+process.version);
  const exe=CAND.find(f=>f&&fs.existsSync(f));if(!exe)throw new Error('Não achei Chrome nem Edge. Defina a variável CHROME com o caminho.');
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'prototipo-')),proc=spawn(exe,['--headless=new',...(process.getuid?.()===0?['--no-sandbox']:[]),'--remote-debugging-port=0','--user-data-dir='+dir,'--no-first-run','--no-default-browser-check','--hide-scrollbars','--mute-audio','--allow-file-access-from-files',...args,'about:blank'],{stdio:'ignore'});
  const porta=path.join(dir,'DevToolsActivePort');for(let i=0;i<150&&!fs.existsSync(porta);i++)await espera(100);await espera(100);const [p,c]=fs.readFileSync(porta,'utf8').trim().split('\n');
  const ws=new WebSocket(`ws://127.0.0.1:${p}${c}`);await new Promise((a,b)=>{ws.onopen=a;ws.onerror=()=>b(new Error('O Chrome não respondeu'));});
  let n=0;const fila=new Map(),ouve=new Map();
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const q=fila.get(m.id);fila.delete(m.id);m.error?q[1](new Error(m.error.message)):q[0](m.result);}else ouve.get(m.sessionId)?.(m);};
  const cmd=(method,params={},sessionId)=>new Promise((a,b)=>{const id=++n;fila.set(id,[a,b]);ws.send(JSON.stringify({id,method,params,sessionId}));});
  /* Página isolada: cada uma começa sem nada salvo. o: {largura, altura, escala, celular, reduzido} */
  async function pagina({largura=1280,altura=868,escala=2,celular=false,reduzido=false}={}){
    const {browserContextId}=await cmd('Target.createBrowserContext'),{targetId}=await cmd('Target.createTarget',{url:'about:blank',browserContextId}),{sessionId}=await cmd('Target.attachToTarget',{targetId,flatten:true});
    const c=(m,p)=>cmd(m,p,sessionId),erros=[];let carregou=null;
    ouve.set(sessionId,m=>{const q=m.params;if(m.method==='Page.loadEventFired')carregou?.();else if(m.method==='Runtime.exceptionThrown')erros.push('ERRO '+(q.exceptionDetails.exception?.description||q.exceptionDetails.text).split('\n').slice(0,2).join(' '));
      else if(m.method==='Runtime.consoleAPICalled'&&/error|warning/.test(q.type))erros.push('CONSOLE '+q.args.map(a=>a.value??a.description??'').join(' ').slice(0,300));else if(m.method==='Log.entryAdded'&&q.entry.level==='error')erros.push('CONSOLE '+q.entry.text.slice(0,300));});
    await c('Page.enable');await c('Runtime.enable');await c('Log.enable');
    const tamanho=(w,h)=>c('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:escala,mobile:celular});await tamanho(largura,altura);
    if(celular)await c('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});if(reduzido)await c('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    const carga=f=>new Promise((ok,nao)=>{const x=setTimeout(()=>nao(new Error('A página não carregou')),20000);carregou=()=>{clearTimeout(x);ok();};f();}).then(()=>espera(350));
    const P={erros,c,tamanho,
      abre:u=>carga(()=>c('Page.navigate',{url:/^(https?|data|about):/.test(u)?u:'file:///'+path.resolve(u).replace(/\\/g,'/').replace(/^\//,'')})),recarrega:()=>carga(()=>c('Page.reload')),
      // roda uma função na página, com argumentos simples, e devolve o resultado
      roda:async(f,...a)=>{const r=await c('Runtime.evaluate',{expression:typeof f==='function'?`(${f})(...${JSON.stringify(a)})`:f,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;},
      ate:async(f,ms=15000,...a)=>{const t0=Date.now();for(;;){const v=await P.roda(f,...a);if(v)return v;if(Date.now()-t0>ms)return null;await espera(80);}},
      toca:async(x,y)=>{if(celular){await c('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await espera(50);await c('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
        else{await c('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});for(const type of['mousePressed','mouseReleased']){await c('Input.dispatchMouseEvent',{type,x,y,button:'left',buttons:type==='mousePressed'?1:0,clickCount:1});await espera(40);}}},
      foto:async(arq,clip)=>{const r=await c('Page.captureScreenshot',{format:'png',captureBeyondViewport:false,...(clip?{clip:{...clip,scale:1}}:{})});if(arq){fs.mkdirSync(path.dirname(path.resolve(arq)),{recursive:true});fs.writeFileSync(arq,Buffer.from(r.data,'base64'));}return r.data;},
      fecha:()=>cmd('Target.disposeBrowserContext',{browserContextId}).catch(()=>{})};
    return P;
  }
  const fecha=async()=>{await cmd('Browser.close').catch(()=>{});try{ws.close();}catch{}await espera(400);proc.kill();for(let i=0;i<5;i++)try{fs.rmSync(dir,{recursive:true,force:true});break;}catch{await espera(300);}};
  return{pagina,fecha};
}
