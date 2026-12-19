# Template de protótipo navegável

O motor de um protótipo de app de celular em código, pronto para receber as telas de qualquer Figma. Tudo vira um único `index.html`, que abre no navegador do computador (dentro do aparelho) ou do celular (em tela cheia), sem servidor e sem instalar nada.

Vem com um app de exemplo neutro (um mercado de bairro fictício) que mostra as peças funcionando. Ele sai com `node tools/limpar-exemplo.mjs`.

## O que já vem pronto

- **Motor:** pilha de telas, transições, folhas, avisos, teclado de celular, toque e arraste, memória no navegador, idiomas e moeda.
- **Painel Configurar protótipo:** side sheet com abas Estado (tela atual, personas, todas as opções), Cenários, Telas e Métricas, busca com ⌘K e modo apresentação. Ver `PAINEL.md`.
- **User flow e sitemap:** o mapa de todas as telas ao vivo, com visões Graph, Telas e Caminhos, busca que foca o mapa, caminho entre duas telas e rotas com link. Ver `SITEMAP.md`.
- **Métricas:** os eventos de analytics de cada tela e toque, com destino plugável (`MET.destino`). Ver `METRICAS.md`.
- **Testes:** regras e números, regressivo com robô de toques, simulate de personas e matrix de aparelhos. Ver `TESTES.md`.
- **Padrões:** skeleton de cada componente, erro com "Tentar novamente", transição suave entre etapas de questionário, pergunta em folha com o principal embaixo.
- **Publicação:** `site/` com `vercel.json` (sem indexação e sem conexões de saída).

## Usar sem o plugin

```
git clone https://github.com/diegocabralr/prototipo-assertivo
cp -r prototipo-assertivo/template meu-prototipo
cd meu-prototipo && mv _gitignore .gitignore && mv _vercelignore .vercelignore
node tools/montar.mjs          # gera index.html
node tools/servir.mjs 4180     # abre em http://localhost:4180
```

Com o plugin `build-prototype` no Claude Code, use `/novo-prototipo`: ele faz isso, lê o Figma e começa o projeto (ver o README da raiz do repositório).

## Arquivos

| Caminho | O quê |
|---|---|
| `projeto.json` | nome, tela, tela inicial, aparelho, tema, cores, fonte, idiomas, moeda, grupos, faixas |
| `MAPA.md` | o que foi combinado com quem pediu |
| `COMO-FAZER.md` | como escrever telas, cenários, peças, dados e idiomas |
| `src/dados.js` | dados fictícios e regras: a origem única dos números |
| `src/telas/*.js` | telas (os que começam com `_` são do kit) |
| `src/cen/*.js` | cenários e personas |
| `src/figma.js` | onde cada tela do Figma está no protótipo |
| `figma/mapa.txt` | telas e ligações lidas do Figma |
| `testes/` | regras, objetivos do simulate, fluxos do matrix |
| `tools/` | montar, servir, conferir e os outros comandos |

Precisa de Node 22 ou mais novo, e do Chrome ou do Edge para os testes.
