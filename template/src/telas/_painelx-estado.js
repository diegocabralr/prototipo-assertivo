/* Aba "Estado" do painel Configurar protótipo (side sheet).
   Topo: o que muda na tela aberta (ajustes dela e cenários que passam por ela). Depois: personas, que aplicam vários ajustes de uma vez
   com dados coerentes. Por último, "Avançado", com todas as opções (OPCOES) agrupadas por fluxo, cada uma com o controle certo do DS:
   segmented (2 a 4 opções curtas), switch (liga/desliga) e select (listas longas). Encaixa na API de PAINEL (ver config-painel/NOTAS.md). */
(()=>{ // escopo próprio: nada daqui vaza para o global (sem function solta dentro de bloco)
const ui=()=>PAINEL.ui,esc=s=>ui().esc(String(s));
const PADRAO=o=>o.v[0][0];
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();

/* ---------- Agrupar as opções por fluxo e achar as da tela aberta ----------
   Cada opção diz o próprio fluxo com {grupo:'id de projeto.json grupos'}; sem isso, vale o prefixo da chave em projeto.json "painel.prefixos"
   ({"hm":"Início"}). Uma opção vale para a tela aberta quando diz {telas:['nome']}, quando a tela começa com o mesmo prefixo ou quando
   "painel.alias" liga o prefixo da tela aos das opções ({"lista":["car"]}). */
const CFGP=()=>PROJETO.painel||{};
const pref=k=>(String(k).match(/^[a-z]+/)||[''])[0];
const nomeGrupo=g=>(PROJETO.grupos.find(x=>x[0]===g)||[])[1];
const doFluxo=o=>(o.grupo&&nomeGrupo(o.grupo))||CFGP().prefixos?.[pref(o.k)]||(String(o.k).startsWith('car_')?'Carregamento das telas':'Outros');
const daTela=(o,tela)=>{if(!tela)return false;if(o.telas)return o.telas.includes(tela);const p=pref(tela),q=pref(o.k);
  return q===p||(CFGP().alias?.[p]||[]).includes(q)||(p.length>3&&p.startsWith(q))||(o.k==='car_'+tela);};
const eEstado=o=>/carreg|erro|rede|conex|vazio|falha/i.test(o.l+' '+o.v.map(x=>x[1]).join(' '));

/* ---------- Controle certo para cada opção ---------- */
const lig=/^(sem|erro|falha|feito|nao|bloquead|desligad|ligad|ativ)/;
function tipo(o){
  const n=o.v.length;
  if(n===2&&lig.test(norm(o.v[1][1]))&&!/ · |^pelo/.test(o.v[1][1]))return 'sw';
  if(n<=4&&o.v.reduce((a,x)=>a+x[1].length,0)<=42)return 'seg';
  return 'sel';
}
function controle(o){
  const a=CFG[o.k]!==PADRAO(o),L=o.v.map(([v,l])=>[v,esc(t(l))]),r=esc(t(o.l)),k=o.k,tp=tipo(o);
  if(tp==='sw')return ui().sw(k,r,CFG[k]===o.v[1][0],{sub:esc(t(o.v[1][1])),alt:a});
  if(tp==='seg')return ui().seg(k,r,L,CFG[k],{alt:a});
  return ui().sel(k,r,L,CFG[k],{alt:a});
}
const muda=(k,v)=>{const o=OPCOES.find(x=>x.k===k);if(!o)return;CFG[k]=v;guarda();try{o.muda?.(v);}catch(e){console.warn(e);}};
// o botão do switch manda o valor novo (1 ou 0); o select manda o valor; o segmented manda o valor
const valorDe=(o,el)=>tipo(o)==='sw'?o.v[el.dataset.pv==='1'?1:0][0]:(el.value!==undefined&&el.tagName==='SELECT'?el.value:el.dataset.pv);

/* ---------- Personas: várias configurações de uma vez, com dados coerentes ----------
   Declaradas no projeto com persona({...}) (pecas.js), em src/cen/personas.js. Lidas na hora de desenhar. */
const PS=()=>typeof PERSONAS!=='undefined'?PERSONAS:[];
const CHAVE=()=>PROJETO.id+'-persona';
let ativa=null;try{ativa=localStorage.getItem(CHAVE());}catch{}
setTimeout(()=>{if(!PS().some(p=>p.id===ativa))ativa=null;});
const guardaP=()=>{try{ativa?localStorage.setItem(CHAVE(),ativa):localStorage.removeItem(CHAVE());}catch{}};
const pilha=()=>stack.map(s=>[s.n,s.p,s.dir,s.org]);

function zera(){limpa();S=estado0();Object.values(GUARDA).forEach(g=>g.zera?.());OPCOES.forEach(o=>{CFG[o.k]=PADRAO(o);});}
function aplica(p){
  zera();p.estado?.(S);Object.entries(p.cfg||{}).forEach(([k,v])=>{CFG[k]=v;});
  ativa=p.id;guardaP();guarda();monta(p.telas||undefined);salvaJa();PAINEL.redesenha();
}
function restaurar(){
  const antes=pilha();zera();ativa=null;guardaP();guarda();
  let ok=true;try{monta(copia(antes));}catch{ok=false;}if(!ok)monta();salvaJa();
}

/* ---------- Contexto: o que vale para a tela aberta ---------- */
const nomesTelas=new Map();
function telasDe(c){if(nomesTelas.has(c.id))return nomesTelas.get(c.id);let n=[];try{const L=typeof c.telas==='function'?c.telas():c.telas;n=(L||[]).map(x=>Array.isArray(x)?x[0]:x);}catch{}nomesTelas.set(c.id,n);return n;}
const cenasDaTela=tela=>Object.values(CENAS).filter(c=>!c.oculto&&telasDe(c).includes(tela)).sort((a,b)=>a.id.localeCompare(b.id));

function blocoContexto(tela){
  const U=ui(),op=OPCOES.filter(o=>daTela(o,tela)),cs=cenasDaTela(tela).slice(0,6);
  const est=op.filter(eEstado),outros=op.filter(o=>!eEstado(o));
  let h='';
  if(est.length)h+=`<h4 class="pe-h">${esc(t('Estados desta tela'))}</h4>`+est.map(controle).join('');
  if(outros.length)h+=`<h4 class="pe-h">${esc(t('Ajustes desta tela'))}</h4>`+outros.map(controle).join('');
  if(cs.length)h+=`<h4 class="pe-h">${esc(t('Cenários que passam por aqui'))}</h4><div class="pe-cs">${cs.map(c=>U.linha(esc(t(c.l)),{sub:esc(val(c.d||c.q||'')),attrs:`data-pe="cena" data-id="${esc(c.id)}"`,marcado:false})).join('')}</div>`;
  if(!h)h=U.vazio(t('Esta tela não tem estados próprios. Use uma persona ou o Avançado.'));
  return U.sec('pe-ctx',t('Esta tela')+' · '+tela,h,{aberto:true,destaque:true});
}
const blocoPersonas=()=>{const U=ui(),PE=PS();if(!PE.length)return '';
  return U.sec('pe-pers',esc(t('Personas')),`<p class="pe-d">${esc(t('Uma persona aplica vários ajustes de uma vez e recomeça na tela inicial com dados coerentes.'))}</p>`
   +[...new Set(PE.map(p=>p.fluxo||''))].map(g=>`${g?`<h4 class="pe-h">${esc(t(g))}</h4>`:''}<div class="pe-grade">${PE.filter(p=>(p.fluxo||'')===g).map(p=>
     `<button class="pe-card" data-pe="persona" data-id="${p.id}" aria-pressed="${ativa===p.id}"><b>${esc(t(p.nome))}</b><span>${esc(t(p.sub))}</span><span class="pe-ch">${(p.muda||[]).map(m=>`<i>${esc(t(m))}</i>`).join('')}</span></button>`).join('')}</div>`).join(''),
   {n:PE.length,aberto:true});};
function blocoAvancado(abertos){
  const U=ui(),grupos=[...new Set(OPCOES.map(doFluxo))];
  return U.sec('pe-av',esc(t('Avançado')),grupos.map(g=>{const L=OPCOES.filter(o=>doFluxo(o)===g);
    return `<h4 class="pe-h">${esc(t(g))}</h4>`+L.map(controle).join('');}).join(''),{n:OPCOES.length});
}

/* ---------- Itens da busca e selo ---------- */
const alterados=()=>{const L=OPCOES.filter(o=>CFG[o.k]!==PADRAO(o)).map(o=>({id:o.k,rotulo:t(o.l)+': '+t(o.v.find(x=>x[0]===CFG[o.k])?.[1]||CFG[o.k])}));
  if(ativa){const p=PS().find(x=>x.id===ativa);if(p)L.unshift({id:'persona',rotulo:t('Persona')+': '+t(p.nome)});}return L;};
const itens=()=>[
  ...PS().map(p=>({id:'persona-'+p.id,titulo:'Persona: '+t(p.nome),sub:t(p.sub),fluxo:p.fluxo||'',palavras:(p.palavras||'')+' '+(p.muda||[]).join(' ')+' persona estado',marcado:()=>ativa===p.id,acao:()=>aplica(p)})),
  ...OPCOES.map(o=>({id:'opcao-'+o.k,titulo:t(o.l),sub:t(o.v.find(x=>x[0]===CFG[o.k])?.[1]||''),fluxo:doFluxo(o),palavras:o.v.map(x=>x[1]).join(' ')+' estado ajuste '+o.k,
    marcado:()=>CFG[o.k]!==PADRAO(o),acao:()=>{const i=o.v.findIndex(x=>x[0]===CFG[o.k]);muda(o.k,o.v[(i+1)%o.v.length][0]);PAINEL.redesenha();}}))];

PAINEL.registrarAba({
  id:'estado',titulo:'Estado',ordem:1,
  desenha:({ctx,abertos})=>blocoContexto(ctx.tela)+blocoPersonas()+blocoAvancado(abertos),
  clique:(el)=>{const d=el.dataset;
    if(d.pe==='persona'){const p=PS().find(x=>x.id===d.id);if(p)ativa===p.id?restaurar():aplica(p);return;}
    if(d.pe==='cena'){marca(d.id);return;}
    if(d.pk){const o=OPCOES.find(x=>x.k===d.pk);if(!o)return;muda(o.k,valorDe(o,el));}},
  itens,alterados,restaurar,
  contagem:()=>alterados().length||0,
});
})();
