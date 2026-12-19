/* Aba Telas do painel Configurar protótipo: atalhos pelo número do Figma, agrupados por fluxo (faixas de UF_GRUPOS), recolhidos, com contagem.
   O fluxo da tela aberta abre sozinho e a linha da tela atual fica marcada. Índice e nomes: window.PAINELX (em _painelx-cenarios.js). */
(()=>{ // escopo próprio: nada daqui vaza para o global (sem function solta dentro de bloco)
const X=()=>window.PAINELX;
PAINEL.registrarAba({
  id:'telas',titulo:'Telas',ordem:3,
  contagem:()=>X().indice().telas.length,
  desenha:ctx=>{
    const ui=PAINEL.ui,{indice,faixas,fluxoDaTela,nomeTela,ultimaTela}=X(),L=indice().telas,nome=ctx?.ctx?.tela;
    // número da tela aberta: o da base, ou o que tem o mesmo nome e os mesmos parâmetros
    let cur=ctx?.ctx?.num??null;
    if(cur==null&&nome){const p=JSON.stringify(ctx.ctx.p||{}),m=L.filter(n=>ultimaTela(n)[0]===nome);cur=m.find(n=>JSON.stringify(ultimaTela(n)[1]||{})===p)??m[0]??null;}
    const gAtual=cur!=null?fluxoDaTela(cur).id:null,fx=[...faixas(),{id:'outros',nome:'Outras telas'}];
    const linha=n=>ui.linha(nomeTela(n),{sub:ultimaTela(n)?.[0]||'',num:n,marcado:n===cur,attrs:`data-pt="tela" data-v="${n}"${n===cur?' aria-current="true"':''}`});
    return fx.map(g=>{const it=L.filter(n=>fluxoDaTela(n).id===g.id);return it.length?ui.sec('pt-'+g.id,g.nome,it.map(linha).join(''),{n:it.length,destaque:g.id===gAtual}):'';}).join('')||ui.vazio('Nenhuma tela ligada ainda.');
  },
  clique:el=>{if(el.dataset.pt==='tela')abreFigma(+el.dataset.v);},
  itens:()=>{const {indice,fluxoDaTela,nomeTela,ultimaTela}=X();return indice().telas.map(n=>({id:'tela-'+n,titulo:nomeTela(n),sub:ultimaTela(n)?.[0]||'',fluxo:fluxoDaTela(n).nome,num:n,palavras:'tela figma',navega:true,acao:()=>abreFigma(n)}));},
  alterados:()=>[],restaurar:()=>{},
});
})();
