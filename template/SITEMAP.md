# User flow e sitemap

O protótipo inteiro como um mapa de telas ligadas, ao vivo e no mesmo arquivo. Abre pelo botão **Sitemap** (canto superior esquerdo), pela tecla U ou pelo endereço `index.html?userflow`. Lê as telas e ligações de `figma/mapa.txt`, mostra só as que já existem em `src/figma.js` e segue a tela aberta no celular.

## Visões

- **Graph:** cada jornada (faixa de `projeto.json` "faixas") é uma faixa; setas curvas; a tela atual em destaque; o caminho percorrido marcado. "Agrupar estados" junta as telas do Figma que são estados da mesma tela de código. "Mostrar voltas" desenha as ligações de volta. "Checar" lista tela sem saída, ligação sem destino e tela que ninguém abre.
- **Telas:** grade de miniaturas por jornada, para achar uma tela de olho.
- **Caminhos:** cada cenário do painel com o caminho de telas que ele percorre. "Gravar todos" toca todos os cenários e salva o caminho feliz de cada um.

Fechando o painel da direita, o celular passa a viver dentro do mapa, no lugar da tela atual, e dá para usar o protótipo ali. Clicar numa tela do mapa abre esse número no celular.

## Menu lateral

- **Jornadas:** pastas por faixa, com a lista de telas.
- **Busca:** foca o mapa nas telas achadas (por nome, número ou cenário) e apaga o resto. Esc limpa.
- **Caminho:** de uma tela até outra, pelo caminho mais curto das ligações. As telas ficam numeradas no mapa e "Tocar" faz o celular percorrer o caminho. Dá para salvar como rota.
- **Rotas:** as rotas prontas de `src/telas/_uf-rotas.js` e as salvas no navegador, cada uma com link.

## Links

```
index.html?userflow                       abre no mapa
index.html?userflow&rota=comprar          abre a rota "comprar" no modo apresentação (o celular toca o cenário sozinho)
index.html?userflow&de=1&para=5           traça o caminho mais curto entre as telas 1 e 5
```

## Arquivos

| Arquivo | O quê | Quem escreve |
|---|---|---|
| `src/telas/_userflow.js` | o mapa, as visões, a busca, o caminho, a apresentação | kit (não editar) |
| `src/telas/_uf-liga.js` | liga o mapa ao protótipo: tela aberta, toques, cenários que rodam sozinhos | kit (não editar) |
| `src/telas/_uf-dados.js` | telas, ligações e miniaturas | `node tools/userflow.mjs` |
| `src/telas/_uf-caminhos.js` | caminho feliz de cada cenário | `node tools/sitemap-gravar.mjs` |
| `src/telas/_uf-rotas.js` | rotas prontas, com nome, descrição e cenário ou de/para | o projeto |

Ao rodar um cenário sozinho, o mapa digita nos campos os valores de `EXEMPLO` (`src/dados.js`), pelo nome do campo.

## Quando regenerar

Depois de ligar telas novas em `src/figma.js` ou de mudar o visual:

```
node tools/montar.mjs && node tools/userflow.mjs && node tools/montar.mjs
node tools/sitemap-gravar.mjs && node tools/montar.mjs     # opcional: caminhos dos cenários (demora uns minutos)
node tools/sitemap.mjs                                     # confere busca, caminho e rotas
```

O tema do mapa é neutro e escuro. Para seguir o DS do app, troque só as variáveis `--uf-*` no começo do CSS de `_userflow.js`.
