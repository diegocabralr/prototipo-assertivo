# Design system a partir do Figma

O arquivo de design system (DS) que a pessoa indica é a fonte da verdade de todo componente codado. O protótipo mostra onde cada componente aparece. O DS diz como ele é. Quando os dois discordam, vale o DS, e a diferença vai para `MAPA.md`.

## O que ler

Com o link do arquivo do DS (`figma.com/design/<chave>/...`):

1. `create_session` com a chave do arquivo.
2. `get_variable_defs` nas páginas de fundamentos: cores, tipografia, espaçamento, raios, sombras. Guarde os nomes como estão no Figma.
3. `search_design_system` para achar cada componente que as telas usam: botão, campo, chip, tag, cartão, lista, barra de abas, topo, folha inferior (bottom sheet), aviso, estado vazio, carregando.
4. `get_design_context` e `get_screenshot` de cada componente e das variantes que as telas usam (tamanho, estado, ícone). Leia a página de documentação do componente quando houver: regras de uso, espaçamento interno, o que fazer e o que não fazer.
5. Para cada componente, procure o **carregando** (skeleton) e o **erro**. Muitos DS têm um skeleton próprio por componente. Sem documentação, faça o skeleton com a forma do próprio componente, em blocos neutros com brilho.

## O que gravar

`referencias/ds.md` no projeto, curto:

```
# DS
Arquivo: <link>
## Fundamentos
cor/fundo = #...   cor/texto = #...   ...
tipo/titulo = <família> 24/30 600   ...
espaco = 4 8 12 16 24 32   raio = 8 12 999
## Componentes
botao: altura 48, raio 999, primario = cor/acao, secundario = contorno. Carregando: skeleton 48 de altura. Nó 12:34
campo: ...
```

Inclua o id do nó de cada componente. Quem revisar depois vai direto a ele.

## Como codar

- `src/telas/_ds.css`: as variáveis do DS em `:root` (`--ds-...`) e a ligação com as do kit (`--bg`, `--ink`, `--ac`, `--rd`, `--ln` e as demais de `style.css`). Fontes: só as que o DS usa, como arquivo dentro do projeto (a página publicada não carrega nada de fora).
- `src/telas/_ds.js`: as peças do DS como funções que devolvem HTML, com o prefixo do projeto (`dsBotao`, `dsCampo`, `dsCartao`...). Cada peça aceita `{carregando:true}` e devolve o skeleton dela.
- As telas usam só as peças do DS e as peças do kit (`pecas.js`). Cor, fonte ou espaço solto numa tela é erro de revisão.
- Ícones: os do DS, exportados como SVG para `src/icones.json`.

## Regras que valem sempre

- Toque mínimo de 44 px e contraste AA (o `conferir.mjs` mede).
- Em folha inferior, o botão principal fica embaixo e o secundário em cima (`pergunta()` em `pecas.js` já faz assim).
- Carregamento: cada parte da tela mostra o skeleton do seu componente, nunca um spinner solto no meio da tela.
- Erro de carregamento: o bloco de erro do DS com "Tentar de novo".

## Revisar contra o DS

`/revisar-ds` (ou a qualquer momento): abra cada tela com `node tools/foto.mjs`, compare com o componente no DS e anote em `revisoes/ds.md` o que difere, com o nó do Figma e o arquivo da tela. Corrija na peça (`_ds.js`), nunca tela por tela.
