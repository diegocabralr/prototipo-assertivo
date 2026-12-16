/* Idioma, formatos, peças de interface e registro de cenários. Todas as peças devolvem HTML. */

/* ---------- Idioma ----------
   Os textos das telas são escritos no primeiro idioma de projeto.json, e o próprio texto é a chave.
   traduz('en',{'texto':'text'}) registra a tradução; o que faltar aparece no teste. "abre" diz em que idioma o protótipo começa.
   Os textos da base (Fechar, Voltar, Configurar protótipo…) já vêm em português, inglês e espanhol. */
const BASE=PROJETO.idiomas[0],TR={},DOKIT=new Set(),FALTA=new Set();let LANG=PROJETO.idiomas.includes(PROJETO.abre)?PROJETO.abre:BASE;
const traduz=(l,o)=>Object.assign(TR[l]??={},o),en=o=>traduz('en',o);
const doKit=o=>{for(const[s,[e,c]]of Object.entries(o)){DOKIT.add(s);traduz('pt',{[s]:s});traduz('en',{[s]:e});traduz('es',{[s]:c});}};
for(const[l,n]of Object.entries(PROJETO.nomes||{}))traduz(l,{[PROJETO.nome]:n});
const falta=(s,l=LANG)=>!!s&&TR[l]?.[s]==null&&(l!==BASE||DOKIT.has(s));
let PRONTO=false;                                              // vira true quando o protótipo abre
const t=(s,v)=>{if(!PRONTO)console.warn(`t('${s}') foi chamado antes de o protótipo abrir, então esse texto não troca de idioma. Ponha dentro de uma função`);if(falta(s))FALTA.add(s);const r=TR[LANG]?.[s]??s;return v&&r?r.replace(/\{(\w+)\}/g,(m,k)=>v[k]??m):r;};
const rico=s=>s.replace(/([$€£¥]) (?=\d)/g,'$1\u00a0').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const val=(x,...a)=>typeof x==='function'?x(...a):x==null?'':t(x);

/* ---------- Formatos: seguem o idioma aberto e a moeda de projeto.json ----------
   Outro formato para um idioma: "formatos":{"es":"es-MX"} em projeto.json */
const local=()=>PROJETO.formatos?.[LANG]||{pt:'pt-BR',en:'en-US'}[LANG]||LANG,MOEDA=PROJETO.moeda||'BRL';
const CENT=10**new Intl.NumberFormat('en',{style:'currency',currency:MOEDA}).resolvedOptions().maximumFractionDigits;   // moeda sem centavos: 1
const r2=v=>Math.round(v*CENT+Math.sign(v)*1e-7)/CENT;         // arredonda para a moeda. Use em toda conta com dinheiro: 0.1+0.2 não dá 0.3
const num=(v,d=2)=>Math.abs(v).toLocaleString(local(),{minimumFractionDigits:d,maximumFractionDigits:d});
const din=(v,d)=>(r2(v)<0?'−':'')+Math.abs(v).toLocaleString(local(),{style:'currency',currency:MOEDA,currencyDisplay:'narrowSymbol',...(d==null?{}:{minimumFractionDigits:d,maximumFractionDigits:d})});   // R$ 1.445,00
const sdin=(v,d)=>(v<0?'':'+')+din(v,d);                       // +R$ 1.800,00
const pct=(v,d=1)=>num(v,d)+'%',spct=(v,d=1)=>(v<0?'−':'+')+num(v,d)+'%';
const cor=v=>v<0?'dn':'up';

/* ---------- Peças ---------- */
// foto redonda: foto('ana',40) usa img/ana.webp (ou .png/.jpg); sem a imagem, mostra a inicial de r
const foto=(n,w=40,r='')=>`<span class="logo" data-sk style="width:${w}px;height:${w}px;font-size:${w*.4}px;${IMG[n]?`background-image:url(${IMG[n]})`:'background-color:var(--w12)'}">${IMG[n]?'':esc((r||n||'?')[0].toUpperCase())}</span>`;
const btn=(l,a,v='',tipo='p',x='')=>`<button class="bt ${tipo}" data-a="${a}" data-v="${esc(v)}" ${x}><span class="lb">${l}</span></button>`;   // p = principal, s = secundário, q = neutro
const chips=(a,L,on)=>`<div class="chs sx" role="group">${L.map(([v,l])=>`<button class="chip${v===on?' on':''}" data-a="${a}" data-v="${esc(v)}" aria-pressed="${v===on}">${l}</button>`).join('')}</div>`;
const kv=(l,v,c='')=>`<div class="kv ${c}"><span>${l}</span><b>${v}</b></div>`;
const linha='<i class="ln"></i>';
const barra=(f,c='')=>`<span class="barra ${c}" data-sk aria-hidden="true"><i style="width:${(Math.max(0,Math.min(1,f))*100).toFixed(1)}%"></i></span>`;   // parte de um total, de 0 a 1. O valor fica escrito ao lado
const fonte=x=>`<p class="fon">${x}</p>`;                           // de onde vem o número e de quando é
const tag=(l,c='')=>`<span class="tag ${c}">${l}</span>`;           // g, r, b, y
const cab=(ti,dir='')=>`<div class="cab"><b>${ti}</b>${dir}</div>`;
const item=({a,v='',esq='',ti,sub='',dir='',sub2=''})=>`<button class="li" data-a="${a}" data-v="${esc(v)}">${esq}<span class="g"><b>${ti}</b>${sub?`<small>${sub}</small>`:''}</span>${dir||sub2?`<span class="r"><b>${dir}</b>${sub2?`<small>${sub2}</small>`:''}</span>`:''}</button>`;
const topo=(ti,dir='')=>`<header class="top"><button class="ic" data-a="back" aria-label="${t('Voltar')}">${ic('voltar')}</button><b class="ell">${ti}</b>${dir}</header>`;
const pe1=html=>`<footer class="ft" data-rodape>${html}</footer>`;   // botões presos no pé da tela
const nav=(L,on)=>`<nav class="nav" data-rodape>${L.map(([a,v,i,l])=>`<button data-a="${a}" data-v="${v}" ${v===on?'aria-current="page"':''}>${ic(i)}<span>${l}</span></button>`).join('')}</nav>`;
// campo de texto: o que a pessoa digita fica em s.p[nome]
const entrada=(nome,rot,v='',ph='')=>`<div class="box"><label for="c-${nome}">${rot}</label><input id="c-${nome}" data-campo="${nome}" value="${esc(v)}" placeholder="${esc(ph)}" autocomplete="off" spellcheck="false"></div>`;
// linha entre pontos [[x,y]…]: traco é reta, curva é suave
const traco=p=>p.map((q,i)=>(i?'L':'M')+q[0].toFixed(1)+' '+q[1].toFixed(1)).join('');
const curva=p=>p.map((q,i)=>{if(!i)return`M${q[0].toFixed(1)} ${q[1].toFixed(1)}`;const a=p[i-1],m=(a[0]+q[0])/2;return`C${m.toFixed(1)} ${a[1].toFixed(1)} ${m.toFixed(1)} ${q[1].toFixed(1)} ${q[0].toFixed(1)} ${q[1].toFixed(1)}`;}).join('');

/* ---------- Cenários ----------
   cena('01',{grupo,l:'nome no painel',d:'o que mostra',telas:[['home'],['detalhe',{id:1}]],estado:S=>{…},guia:['seletor',…]})
   telas: pilha de onde o cenário começa · estado: deixa os dados como o cenário precisa · guia: alvos do anel, na ordem dos toques */
/* ---------- Telas do Figma ----------
   Diz onde cada tela de figma/mapa.txt está no protótipo (src/figma.js). É o que permite comparar e testar todas as ligações.
   doFigma({1:['home'], 2:['detalhe',{id:1}], 3:{telas:[['home'],['detalhe',{id:1}]],faz:()=>A.abreAlerta()}, 4:'por que ficou de fora'})
   ligaFora({'2>9':'por que esta ligação é diferente no protótipo'}) */
const FIGMA={},LIGA_FORA={},doFigma=o=>Object.assign(FIGMA,o),ligaFora=o=>Object.assign(LIGA_FORA,o);

const CENAS={},cena=(id,o)=>{if(CENAS[id])console.warn('Cenário repetido: '+id);CENAS[id]={id,gat:[],...o};};
const CFG={};
// Ganchos para módulos: o que mais salvar no navegador, GUARDA.nome={tira:()=>dados,poe:dados=>{},zera:()=>{}}, e o que parar ao trocar de cenário, LIMPA.push(()=>{})
const GUARDA={},LIMPA=[];
/* Opção do painel: opcao('conexao','Conexão',[['normal','Normal'],['offline','Sem internet']],{salva:false,muda:v=>{}}). O valor fica em CFG.conexao */
const OPCOES=[];const opcao=(k,l,v,o={})=>{OPCOES.push({k,l,v,...o});CFG[k]=v[0][0];};

doKit({'Fechar':['Close','Cerrar'],'Ver':['View','Ver'],'Concluir':['Done','Listo'],'Apagar':['Delete','Borrar'],'Voltar':['Back','Volver'],'Cancelar':['Cancel','Cancelar'],'Confirmar':['Confirm','Confirmar'],'Maiúsculas':['Shift','Mayúsculas'],'espaço':['space','espacio'],'concluído':['done','listo'],'enviar':['send','enviar'],
  'Esta área não faz parte do protótipo':['This area is not part of the prototype','Esta área no es parte del prototipo']});
