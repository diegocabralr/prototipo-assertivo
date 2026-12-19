# Testes

Todos rodam no Chrome ou no Edge do computador, sem instalar pacotes (Node 22 ou mais novo). Outro navegador: variável `CHROME` com o caminho. Rode `node tools/montar.mjs` antes, para o `index.html` refletir o código.

| Comando | O que confere | Quando |
|---|---|---|
| `node tools/regras.mjs` | as contas e os limites de `testes/regras.js`, e cada número das telas contra o Figma (`noFigma`) | a cada mudança em dados |
| `node tools/conferir.mjs` | regras, cenários do começo ao fim com toques reais em três tamanhos e em todos os idiomas, toque duplo, tocar em tudo, texto cortado, campo atrás do teclado, erro de console e, com imagens em `figma/telas`, cada tela contra o Figma | antes de entregar e de publicar (é o regressivo) |
| `node tools/conferir.mjs https://endereco` | o mesmo na versão publicada | depois de publicar |
| `node tools/sitemap.mjs` | busca, caminho entre telas e rotas do sitemap | depois de regenerar o user flow |
| `node tools/metricas-testar.mjs` | dados do mapa de métricas e uma volta no navegador | depois de mexer nas métricas |
| `node tools/simulate.mjs` | uma persona tenta um objetivo só com toques e rótulos, sem conhecer o mapa | antes de um teste com pessoas |
| `node tools/matrix.mjs` | os fluxos principais em oito aparelhos e tamanhos de texto | antes de apresentar no celular |

## Robô de toques (conferir)

Segue o anel de cada cenário tocando onde uma pessoa tocaria. Campo tocado pelo anel recebe o valor de `EXEMPLO` em `src/dados.js`, pelo nome do campo. `ERRO` se corrige; `VER` se compara com o Figma e, se lá for assim, pode ficar, desde que você avise.

## Simulate: persona com objetivo

`testes/objetivos.json`:

```json
[{"id":"comprar","persona":"novo","quer":"Cliente novo quer comprar um queijo","dicas":["queijo","comprar","confirmar"],"cena":"01"}]
```

`persona` é o id de uma persona do painel. `dicas`: palavras que alguém procuraria, da mais forte para a mais fraca. Sucesso: `cena` (tocar na última ação do cenário guiado), `tela` (chegar nessa tela) ou `sucesso` (expressão sobre o estado, como `"S.pedidos.length>2"`). Quando nada combina, o robô chuta e isso vira **hesitação**, com print: é onde uma pessoa ficaria perdida. Saída em `revisoes/simulate/`.

É um navegador guloso, não uma pessoa: falha dele é convite para olhar o print, não sentença.

## Matrix: aparelhos e texto grande

`node tools/matrix.mjs --fluxos=01,03 --aparelhos=se,pequeno`. Aparelhos: `base` (iPhone 14), `se`, `pro`, `android`, `pequeno`, `paisagem`, `texto130`, `texto150se`. Sem `--fluxos`, usa `testes/fluxos.json` e, sem ele, todos os cenários com guia. Só conta como achado o que piora em relação ao aparelho base. Com muitos fluxos, rode em lotes em paralelo (`--saida=/tmp/a`) e junte com `--junta=/tmp/a,/tmp/b --saida=revisoes/matrix`.

O protótipo escala a largura para o aparelho, então só a altura (SE, Android pequeno) e o texto grande mudam o layout de verdade.
