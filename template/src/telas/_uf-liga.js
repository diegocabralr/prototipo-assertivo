/* Liga o modo User flow / Sitemap (src/telas/_userflow.js) ao protótipo em código. Mostra só as telas do Figma que já existem
   em src/figma.js; tocar no celular navega e o mapa acompanha; clicar numa tela do mapa abre esse número do Figma. */
let UF=null;
/* Faixas do mapa (jornadas), pela numeração das telas em figma/mapa.txt: projeto.json "faixas": [["conta","Criar conta",1,99],…].
   "preferida": {"home":12} diz qual número do Figma usar quando uma tela do código reúne vários estados e não dá para saber qual. */
const PREFERE=PROJETO.preferida||{};
const UF_GRUPOS=(PROJETO.faixas||[]).map(([id,nome,de,ate])=>({id,nome,tem:n=>n>=de&&n<=ate}));
setTimeout(()=>{
  if(typeof UF_DADOS==='undefined'||!window.UserFlow)return;
  const ok=n=>FIGMA[n]&&typeof FIGMA[n]!=='string';
  const telas={};
  for(const [n,t] of Object.entries(UF_DADOS.telas))if(ok(n))telas[n]={...t,img:UF_DADOS.img[n],ligas:t.ligas.filter(l=>typeof l.para!=='number'||ok(l.para))};
  if(!Object.keys(telas).length)return;
  const ultima=n=>{const f=FIGMA[n],o=Array.isArray(f)?(Array.isArray(f[0])?f:[f]):(typeof f.telas==='function'?[]:f.telas);return o.at(-1)?.[0];};
  const inicio=ok(UF_DADOS.inicio)?UF_DADOS.inicio:+Object.keys(telas)[0];
  let at=inicio,cam=[inicio];
  // Descobre o número do Figma da tela aberta: o que ela já era, ou uma saída dele, ou o primeiro com essa tela no topo.
  const acha=()=>{const v=tela()?.n,fl=!!SH,cand=Object.keys(telas).map(Number).filter(n=>ultima(n)===v||(fl&&telas[n].folha));
    if(!cand.length)return;const daqui=telas[at]?.ligas.map(l=>l.para)||[];
    const fs=fl?cand.filter(n=>telas[n].folha):cand.filter(n=>!telas[n].folha&&ultima(n)===v);
    const L=fs.length?fs:cand;
    const nv=L.includes(at)?at:L.find(n=>daqui.includes(n))??(L.includes(PREFERE[v])?PREFERE[v]:undefined)??(fl&&!telas[at]?.folha?null:L[0]);
    if(nv==null||nv===at)return;at=nv;if(cam.at(-1)!==at)cam.push(at);if(cam.length>60)cam.shift();};
  // Toque ou clique que vem logo depois de abrir pelo mapa (duplo toque, clique fantasma do celular) cai na tela nova: ignora por 600 ms
  const abre=n=>{if(!abreFigma(n))return;trava=performance.now()+600;at=n;if(cam.at(-1)!==n)cam.push(n);setTimeout(()=>UF?.marca(),60);};
  const escala=(k,ef=k)=>{K=ef;H=LH;$('#phone').style.transform=`scale(${k})`;scr.style.height=H+'px';const b=$('#box');b.style.width=(LW+24)*k+'px';b.style.height=(LH+24)*k+'px';b.style.marginLeft='';};
  /* Cenários (src/cen): a lista para a visão Caminhos e o modo Apresentar, e roda(id), que segue o anel sozinho,
     tocando no alvo e digitando nos campos. Devolve {para(), pausar(v)}; o: {ritmo, aoPasso(i,tot), aoTela(n), aoFim(ok,erro,caminho)} */
  const temCen=typeof CENAS!=='undefined'&&typeof guiar==='function'&&typeof alvoGuia==='function';
  const cenarios=()=>temCen?todos().filter(c=>c.telas&&c.guia?.length).map(c=>({id:c.id,l:t(c.l),d:c.d?String(val(c.d)):'',grupo:c.grupo,grupoNome:t((PROJETO.grupos.find(g=>g[0]===c.grupo)||[])[1]||c.grupo),passos:c.guia.length})):[];
  const dorme=ms=>new Promise(r=>setTimeout(r,ms));
  const ocupado=()=>performance.now()<trava||!!d||!!(SH?$('#layer .bt.ld'):base()?.querySelector('.bt.ld'));
  // o que digitar em cada campo ao tocar um cenário sozinho: número escrito no cenário, ou EXEMPLO de dados.js (dados fictícios)
  const valor=(i,c)=>{const x=(c.d||'')+' '+(c.l||''),E=typeof EXEMPLO!=='undefined'?EXEMPLO:{};
    const cod=x.match(/\b(\d{4,6})\b/)?.[1],doc=x.match(/\d{3}\.\d{3}\.\d{3}-\d{2}/)?.[0],senha=x.match(/senha:\s*([^\s)]+)/i)?.[1],mail=x.match(/[\w.+-]+@[\w-]+\.[\w.]+/)?.[0];
    const k=(i.dataset.campo||i.name||'').toLowerCase(),num=i.dataset.teclado==='num'||i.inputMode==='numeric';
    if(E[k]!=null)return String(E[k]);
    if(k==='c'||i.autocomplete==='one-time-code'||/cod/.test(k))return cod||E.codigo||'4821';
    if(i.type==='password'||/senha/.test(k))return senha||E.senha||'Exemplo@2026';
    if(/doc|cpf/.test(k))return doc||E.doc||'123.456.789-09';
    if(/mail/.test(k)||i.type==='email')return mail||E.email||'pessoa.exemplo@email.com';
    if(/nome/.test(k))return E.nome||'Marina Souza';
    if(num)return cod||E.numero||'10';
    return E.texto||'Teste';};
  const dedo=(el,baixo)=>{if(typeof fg==='undefined')return;const r=el.getBoundingClientRect(),q=scr.getBoundingClientRect(),p={x:(r.left+r.width/2-q.left)/K,y:(r.top+r.height/2-q.top)/K};
    fg.style.transform=`translate(${p.x}px,${p.y}px)`;fg.classList.add('on','hot');fg.classList.toggle('down',!!baixo);if(baixo&&typeof onda==='function')onda(p);};
  const digita=async(i,v,ms,vivo)=>{if(i.dataset.teclado==='num'||/^(cod|cpf|num|int)$/.test(i.dataset.mascara||''))v=v.replace(/\D/g,'');
    if(PAD?.campo===i&&A.tc){for(const ch of v){if(!vivo())return;A.tc(ch);await dorme(ms);}}
    else{i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));}};
  let rec=null,aoTela=null;
  function roda(id,o={}){
    const c=CENAS[id],ctl={parar:false,pausa:false,para(){this.parar=true;},pausar(v){this.pausa=v;}},rt=()=>o.ritmo||1,vivo=()=>!ctl.parar;
    if(!c||!temCen){setTimeout(()=>o.aoFim?.(false,'cenário não encontrado',[]));return ctl;}
    (async()=>{try{await dorme(0);
      feitos.delete(id);guiar(id);rec=[];aoTela=o.aoTela;await dorme(500);acha();rec=[at];o.aoTela?.(at);UF.marca();let erro='',ultimoIn=null;const ini=performance.now();
      while(vivo()){
        if(performance.now()-ini>(o.limite||1e9)){erro='passou do tempo';break;}
        while(ctl.pausa&&vivo())await dorme(150);
        if(!G||G.id!==id)break;
        let al=null;const t0=performance.now();
        while(vivo()){if(!ocupado()&&!ctl.pausa){al=alvoGuia();if(al&&al.getBoundingClientRect().width)break;al=null;}if(performance.now()-t0>16000&&!ctl.pausa)break;await dorme(120);}
        if(!vivo())break;if(!al){erro=`não achei o passo ${G.i+1} (${G.p[G.i]})`;break;}
        o.aoPasso?.(G.i,G.p.length);dedo(al);await dorme(650/rt());if(!vivo())break;if(!G||G.id!==id)break;
        const i0=G.i,campo=al.matches('input,textarea')?al:al.querySelector('input,textarea');
        // botão desligado: preenche os campos vazios da tela antes de tocar
        if(!campo&&al.closest('[aria-disabled=true]')){const R0=SH?$('#layer'):base();for(const x of $$('input:not([type=checkbox]):not([type=radio]),textarea',R0))if(!x.value&&x.getBoundingClientRect().width){x.focus();await digita(x,valor(x,c),70/rt(),vivo);}if(PAD)padOff();await dorme(300/rt());}
        const andou=async ms=>{const t1=performance.now();while(vivo()&&G&&G.id===id&&G.i===i0&&performance.now()-t1<ms)await dorme(80);return !(G&&G.id===id&&G.i===i0);};
        if(campo){dedo(al,true);campo.focus();al.click();await dorme(250/rt());await digita(campo,valor(campo,c),110/rt(),vivo);ultimoIn=campo;await andou(2500);}
        else{ultimoIn=null;// a tela pode ter sido redesenhada entre achar e tocar: busca o alvo de novo e tenta até 3 vezes
          for(let k=0;k<3&&vivo();k++){while(ocupado()&&vivo())await dorme(80);const a2=alvoGuia()||al;dedo(a2,true);a2.click();setTimeout(()=>fg.classList.remove('down'),120);if(await andou(k<2?1200:2500))break;}}
        setTimeout(()=>fg.classList.remove('down'),120);
        if(G&&G.id===id&&G.i===i0){erro=`o toque não avançou no passo ${i0+1} (${G.p[i0]})`;break;}
        await dorme(450/rt());
      }
      if(ultimoIn&&vivo())await dorme(500/rt());
      if(vivo()){const t2=performance.now();while(ocupado()&&performance.now()-t2<4000)await dorme(120);await dorme(900);acha();if(rec.at(-1)!==at){rec.push(at);o.aoTela?.(at);}UF.marca();}
      fg.classList.remove('on','down','hot');const cam=rec||[];rec=null;aoTela=null;
      o.aoFim?.(vivo()&&!erro,ctl.parar?'parado':erro,cam);
    }catch(e){fg.classList.remove('on','down','hot');const cam=rec||[];rec=null;aoTela=null;o.aoFim?.(false,'erro no protótipo: '+e.message,cam);}})();
    return ctl;}
  UF=UserFlow.monta({telas,inicio,grupos:UF_GRUPOS,
    cenarios:temCen?cenarios:null,roda:temCen?roda:null,
    estadoDe:n=>telas[n].folha?null:(ultima(n)??null), // telas do Figma que são estados da mesma tela do código
    nome:PROJETO.nome,tamanho:[LW,LH],altura:LH,
    atual:()=>at,caminho:()=>cam,abre,celular:$('#box'),escala,ajusta:fit,
    volta:()=>{if(SH)closeSheet();else if(stack.length>1)pop();},
    recomeca:()=>{recomeca();at=inicio;cam=[inicio];UF.marca();}});
  let tm=0;const muda=()=>{clearTimeout(tm);tm=setTimeout(()=>{acha();if(rec&&rec.at(-1)!==at){rec.push(at);aoTela?.(at);}UF.marca();},120);};
  new MutationObserver(muda).observe($('#stack'),{childList:true});new MutationObserver(muda).observe($('#layer'),{childList:true});
},0);
