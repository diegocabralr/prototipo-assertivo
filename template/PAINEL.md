# Painel Configurar protótipo

Side sheet à direita no computador (cobre a tela no celular). Mostra e muda o estado do protótipo sem mexer no código. Tudo em `src/telas/`:

| Arquivo | O que faz |
|---|---|
| `_painel.js` / `.css` | núcleo: sheet, busca, abas, selo de ajustes ativos, ⌘K, modo apresentação, peças de HTML (`PAINEL.ui`) |
| `_painelx-estado.js` / `.css` | aba **Estado**: o que vale para a tela aberta, personas e, em Avançado, todas as opções por fluxo |
| `_painelx-cenarios.js` / `.css` | aba **Cenários**: por grupo de `projeto.json`, "Nesta tela" no topo, quantos já foram vistos |
| `_painelx-telas.js` / `.css` | aba **Telas**: atalho por número do Figma, agrupado pelas faixas do mapa |
| `_painelx-metricas.js` / `.css`, `_painelx-metricasf.js` | aba **Métricas**: ver `METRICAS.md` |

Prefixos de CSS: `.pn-` (núcleo), `.pe-` (estado), `.pc-` (cenários), `.pt-` (telas), `.mt-` (métricas). O painel usa os tokens do projeto (`--fonte`, `--titulo`, `--card`, `--pri`), então segue o DS do app sem ajuste.

## Atalhos

- ⌘K ou Ctrl+K abre e foca a busca. A busca ignora acentos e procura em título, fluxo, número do Figma e palavras-chave de todas as abas.
- P liga e desliga o modo apresentação: some tudo que não é o celular. Esc sai.
- U abre o user flow (ver `SITEMAP.md`).
- "Restaurar padrão" desfaz os ajustes de todas as abas. "Recomeçar" apaga também os dados salvos no navegador.

## O que o projeto declara

- `opcao(chave,rótulo,[[valor,rótulo]…],{grupo,telas,muda,salva})`: opção de estado. O painel escolhe o controle sozinho: switch para liga e desliga, segmentado para 2 a 4 opções curtas, lista para o resto.
- `persona({...})`: várias opções e dados de uma vez (ver `COMO-FAZER.md`, seção 3).
- `cena(id,{...})`: cenário guiado pelo anel.
- `projeto.json`:
  - `"grupos"`: os fluxos, na ordem do painel.
  - `"faixas"`: `[["conta","Criar conta",1,99],…]`, as faixas de números do Figma de cada jornada. Agrupam as abas Telas e o sitemap.
  - `"painel":{"prefixos":{"car":"Carregamento das telas"},"alias":{"home":["car"]}}`: nome do fluxo pelo prefixo da chave da opção, e quais prefixos de opção valem para cada prefixo de tela.
  - `"preferida":{"home":12}`: qual número do Figma usar quando uma tela de código reúne vários estados.

## Criar uma aba nova

Em um arquivo novo, `src/telas/_painelx-<nome>.js`, com escopo próprio:

```js
(()=>{
PAINEL.registrarAba({
  id:'notas', titulo:'Notas', ordem:5,
  desenha:({ctx,abertos})=>html,          // ctx.tela, ctx.p, ctx.num (número do Figma da tela aberta)
  clique:(el,ev)=>{},                     // qualquer <button> do conteúdo, e change de <select>/<input>. O painel redesenha depois
  itens:()=>[{id,titulo,sub,fluxo,num,palavras,marcado:()=>false,navega:true,acao:()=>{}}],   // o que a busca enxerga
  alterados:()=>[{id,rotulo}],            // alimenta o selo "N ajustes ativos"
  restaurar:()=>{},                       // "Restaurar padrão"
  contagem:()=>3,                         // número ao lado do nome da aba (opcional)
});
})();
```

Peças: `PAINEL.ui.seg(k,rótulo,L,atual,{alt})`, `.sw(k,rótulo,ligado,{sub,alt})`, `.sel(k,rótulo,L,atual)`, `.sec(id,título,html,{n,aberto,destaque})`, `.linha(título,{sub,num,marcado,alt,attrs})`, `.chip(t)`, `.vazio(t)`, `.esc(t)`. Outras: `PAINEL.abre(aba)`, `.fecha()`, `.redesenha()`, `.focaBusca()`, `.apresentar(bool)`, `.registrarItem(item)`, `.contexto()`.
