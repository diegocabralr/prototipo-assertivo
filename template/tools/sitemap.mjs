/* Testa no navegador a busca que foca no mapa, o caminho entre duas telas e as rotas com link do Sitemap (src/telas/_userflow.js).
     node tools/sitemap.mjs
   Precisa do index.html montado (node tools/montar.mjs) e de src/telas/_uf-dados.js (node tools/userflow.mjs).
   Os exemplos saem dos próprios dados: a primeira rota com cenário, um caminho de três ou mais telas e duas telas sem caminho entre elas. */
import path from 'node:path';import {navegador,espera} from './chrome.mjs';import {RAIZ} from './roteiro.mjs';
const nav=await navegador(),falhas=[];let n=0;
const ok=(o,v)=>{n++;if(!v){falhas.push(o);console.log('ERRO '+o);}};
const url=q=>'file:///'+path.join(RAIZ,'index.html').replace(/\\/g,'/').replace(/^\//,'')+q;
async function abre(q,o={}){const P=await nav.pagina({largura:1440,altura:900,escala:1,...o});await P.c('Page.navigate',{url:url(q)});await P.ate(()=>!!document.querySelector('#uf-busca'),20000);await espera(1500);return P;}
// caminho mais curto pelas ligações, igual ao do Sitemap; escolhe exemplos que existam neste protótipo
const EX=()=>{const T={};document.querySelectorAll('#uf .uf-n .tt b').forEach(e=>{T[+e.textContent]=1;});const D=UF_DADOS.telas,nums=Object.keys(T).map(Number);
  const bfs=(a,b)=>{const ant=new Map([[a,null]]),f=[a];while(f.length){const x=f.shift();if(x===b)break;for(const l of D[x]?.ligas||[]){const p=+l.para;if(T[p]&&!ant.has(p)){ant.set(p,x);f.push(p);}}}if(!ant.has(b))return null;const r=[];for(let x=b;x!=null;x=ant.get(x))r.unshift(x);return r;};
  let cam=null,sem=null;for(const a of nums){for(const b of nums){if(a===b)continue;const r=bfs(a,b);if(r&&r.length>=3&&(!cam||r.length<cam.length))cam=r;}if(cam&&cam.length===3&&sem)break;}
  // sem caminho: uma tela que nenhuma outra abre (só pelo painel ou por estado)
  const entra=new Set(nums.flatMap(x=>(D[x]?.ligas||[]).map(l=>+l.para))),orfa=nums.find(b=>!entra.has(b)&&b!==UF_DADOS.inicio);if(orfa!=null)sem=[nums.find(a=>a!==orfa),orfa];
  const rota=(window.UF_ROTAS||[]).find(r=>r.cenario&&CENAS[r.cenario]);
  return{cam,sem,rota:rota&&{id:rota.id,nome:rota.nome,cena:t(CENAS[rota.cenario].l)},termo:(rota?.nome||UF_DADOS.telas[nums[0]].nome).split(' ')[0].toLowerCase()};};
try{
  // 1. busca que foca no mapa
  let P=await abre('?userflow');const E=await P.roda(EX);
  await P.roda(q=>{const i=document.querySelector('#uf-busca');i.value=q;i.dispatchEvent(new Event('input',{bubbles:true}));},E.termo);await espera(700);
  let r=await P.roda(()=>({foco:document.querySelector('#uf').classList.contains('foco'),fc:document.querySelectorAll('#uf .uf-n.fc').length,tot:document.querySelectorAll('#uf .uf-n').length,msg:document.querySelector('#uf-bres').innerText}));
  ok(`a busca por "${E.termo}" liga o foco no mapa`,r.foco);ok('só as telas achadas ficam em destaque: '+r.fc+' de '+r.tot,r.fc>0&&r.fc<r.tot);ok('a busca diz o que achou',/tela|Caminho/.test(r.msg));
  await P.roda(()=>{const i=document.querySelector('#uf-busca');i.value='zzzxyz';i.dispatchEvent(new Event('input',{bubbles:true}));});await espera(600);
  ok('busca sem resultado avisa e apaga o foco',await P.roda(()=>!document.querySelector('#uf').classList.contains('foco')&&/Nada encontrado/.test(document.querySelector('#uf-bres').innerText)));
  await P.roda(()=>{const i=document.querySelector('#uf-busca');i.focus();});await P.c('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await espera(500);
  ok('Esc limpa a busca e o foco',await P.roda(()=>!document.querySelector('#uf-busca').value&&!document.querySelector('#uf').classList.contains('foco')&&document.querySelector('#uf-bres').hidden));
  // 2. caminho entre duas telas
  if(!E.cam)ok('há pelo menos um caminho de três telas no mapa',false);else{
    const [de,pa,k]=[E.cam[0],E.cam.at(-1),E.cam.length];
    await P.roda(()=>document.querySelector('#uf-st [data-p=cm]').click());
    await P.roda((a,b)=>{document.querySelector('#uf-de').value=a;document.querySelector('#uf-pa').value=b;document.querySelector('#uf-tr').click();},de,pa);await espera(900);
    r=await P.roda(()=>({passos:document.querySelectorAll('#uf-pr .uf-pl li').length,ids:[...document.querySelectorAll('#uf-pr .uf-pl li button')].map(b=>+b.dataset.n),sp:document.querySelectorAll('#uf .uf-n .sp').length,cam:document.querySelector('#uf').classList.contains('fcam'),link:document.querySelector('#uf-pr [data-ac=link]')?.dataset.u||document.querySelector('#uf-pr a')?.href||''}));
    ok(`o caminho ${de} até ${pa} tem ${k} telas: `+r.ids.join('>'),r.passos===k&&r.ids[0]===de&&r.ids.at(-1)===pa);ok('as telas do caminho ficam numeradas no mapa',r.sp===k&&r.cam);
    await P.roda(()=>document.querySelector('#uf-tc').click());await espera(1600*k);
    ok('o celular toca o caminho até a última tela',await P.roda(b=>new RegExp('^'+b+'\\b').test(document.querySelector('#uf-nm').textContent),pa));
    if(E.sem){await P.roda((a,b)=>{document.querySelector('#uf-de').value=a;document.querySelector('#uf-pa').value=b;document.querySelector('#uf-tr').click();},...E.sem);await espera(500);
      {const tx=await P.roda(()=>document.querySelector('#uf-pr').innerText);ok('sem caminho possível ('+E.sem.join(' até ')+'), avisa: '+tx.slice(0,80),/Não há caminho/.test(tx));}}
    // salvar e apagar uma rota
    await P.roda((a,b)=>{document.querySelector('#uf-de').value=a;document.querySelector('#uf-pa').value=b;document.querySelector('#uf-tr').click();},de,pa);await espera(500);
    await P.roda(()=>document.querySelector('#uf-sr').click());await P.roda(()=>document.querySelector('#uf-st [data-p=rt]').click());await espera(300);
    ok('a rota salva aparece em Minhas rotas',await P.roda(()=>/Minhas rotas/.test(document.querySelector('#uf-rot').innerText)));
    await P.roda(()=>document.querySelector('#uf-rot [data-ac=del]').click());await espera(300);
    ok('a rota salva pode ser excluída',await P.roda(()=>!/Minhas rotas/.test(document.querySelector('#uf-rot').innerText)));
    const B=await abre(`?userflow&de=${de}&para=${pa}`);await espera(4500);
    ok(`?de=${de}&para=${pa} traça o caminho e abre o menu Caminho`,await B.roda(k=>!document.querySelector('#uf-pth').hidden&&document.querySelectorAll('#uf-pr .uf-pl li').length===k,k));
    B.erros.forEach(e=>{falhas.push(e);console.log(e);});
  }
  await P.roda(()=>document.querySelector('#uf-st [data-p=rt]').click());await espera(300);
  ok('as rotas prontas aparecem com link',await P.roda(()=>document.querySelectorAll('#uf-rot .uf-rc').length>=(window.UF_ROTAS||[]).length));
  // 3. link da rota abre direto no modo apresentação
  if(E.rota){const A=await abre('?userflow&rota='+E.rota.id);await espera(3500);
    ok(`?rota=${E.rota.id} abre a apresentação do cenário`,await A.roda(n=>document.querySelector('#uf-ap').classList.contains('on')&&document.querySelector('#uf-apt').textContent.includes(n),E.rota.cena));
    A.erros.forEach(e=>{falhas.push(e);console.log(e);});}
  P.erros.forEach(e=>{falhas.push(e);console.log(e);});
}finally{await nav.fecha();}
console.log(`${n} conferências, ${falhas.length} erros`);process.exitCode=falhas.length?1:0;
