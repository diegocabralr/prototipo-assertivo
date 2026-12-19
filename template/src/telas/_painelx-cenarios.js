/* Aba Cenários do painel Configurar protótipo. API: PAINEL.md, na raiz do projeto.
   Agrupa por fluxo (projeto.json "grupos"), grupos recolhidos com contagem, o fluxo da tela aberta abre sozinho, e "Nesta tela" no topo.
   Também guarda o índice usado pela aba Telas (window.PAINELX): nomes e números vêm de UF_DADOS e FIGMA. */
(()=>{ // escopo próprio: nada daqui vaza para o global (sem function solta dentro de bloco)
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const telasDaCena=c=>{try{const L=typeof c.telas==='function'?c.telas():c.telas;return Array.isArray(L)?L:[];}catch{return [];}};
const ultimaTela=n=>{const f=FIGMA[n];if(!f||typeof f==='string')return null;const L=Array.isArray(f)?(Array.isArray(f[0])?f:[f]):(typeof f.telas==='function'?[]:f.telas||[]);return L.at(-1)||null;};
const existe=n=>{const f=FIGMA[n];return !!f&&typeof f!=='string'&&!!ultimaTela(n);};
const nomeTela=n=>(typeof UF_DADOS!=='undefined'&&UF_DADOS.telas[n]?.nome)||('Tela '+n);
const faixas=()=>typeof UF_GRUPOS!=='undefined'?UF_GRUPOS:[];
const fluxoDaTela=n=>faixas().find(g=>g.tem(+n))||{id:'outros',nome:'Outras telas'};

let IDX=null;
function indice(){
  if(IDX)return IDX;
  const porChave={},telas=Object.keys(FIGMA).filter(existe).map(Number).sort((a,b)=>a-b);
  telas.forEach(n=>{const u=ultimaTela(n);(porChave[u[0]+JSON.stringify(u[1]||{})]??=[]).push(n);});
  const cenas=Object.values(CENAS).filter(c=>!c.oculto).sort((a,b)=>a.id.localeCompare(b.id)).map(c=>{
    const L=telasDaCena(c),u=L.at(-1);
    return {id:c.id,grupo:c.grupo,titulo:c.l,sub:c.d||c.q||'',telas:L.map(t=>t[0]),nums:u?porChave[u[0]+JSON.stringify(u[1]||{})]||[]:[]};
  });
  return IDX={cenas,telas,porChave};
}
// fluxo da tela aberta: pelo nome da tela (e pelo cenário em andamento)
function aqui(ctx){
  const I=indice(),nome=ctx?.ctx?.tela,gs=new Set();
  if(typeof G!=='undefined'&&G?.id&&CENAS[G.id])gs.add(CENAS[G.id].grupo);
  if(nome)I.cenas.forEach(c=>{if(c.telas.includes(nome))gs.add(c.grupo);});
  return {gs,nome};
}
window.PAINELX={norm,ultimaTela,existe,nomeTela,faixas,fluxoDaTela,indice};

PAINEL.registrarAba({
  id:'cenarios',titulo:'Cenários',ordem:2,
  contagem:()=>indice().cenas.length,
  desenha:ctx=>{
    const ui=PAINEL.ui,I=indice(),{gs,nome}=aqui(ctx),vistos=I.cenas.filter(c=>feitos.has(c.id)).length;
    const linha=c=>{const on=typeof G!=='undefined'&&G?.id===c.id;
      return ui.linha(c.titulo,{sub:c.sub,num:c.nums[0]??'',marcado:on||feitos.has(c.id),attrs:`data-pc="cena" data-v="${ui.esc(c.id)}"${on?' aria-current="true"':''}`});};
    const topo=I.cenas.filter(c=>(nome&&c.telas.includes(nome))||(typeof G!=='undefined'&&G?.id===c.id));
    return `<div class="pc-topo">${ui.chip(`${vistos} de ${I.cenas.length} vistos`)}</div>`
      +(topo.length?ui.sec('pc-aqui','Nesta tela',`<div class="pc-aqui">${topo.map(linha).join('')}</div>`,{n:topo.length,aberto:true,destaque:true}):'')
      +PROJETO.grupos.map(([g,nm])=>{const it=I.cenas.filter(c=>c.grupo===g);return it.length?ui.sec('pc-'+g,nm,it.map(linha).join(''),{n:it.length,destaque:gs.has(g)}):'';}).join('');
  },
  clique:el=>{if(el.dataset.pc==='cena')marca(el.dataset.v);},
  itens:()=>{const nm=Object.fromEntries(PROJETO.grupos);return indice().cenas.map(c=>({id:'cena-'+c.id,titulo:c.titulo,sub:c.sub,fluxo:nm[c.grupo]||'',num:c.nums[0]??'',palavras:[c.id,...c.nums].join(' '),
    marcado:()=>feitos.has(c.id)||(typeof G!=='undefined'&&G?.id===c.id),navega:true,acao:()=>marca(c.id)}));},
  alterados:()=>[],restaurar:()=>{},
});
})();
