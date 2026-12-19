# Trabalho em frentes paralelas

Um protótipo grande anda mais rápido dividido em frentes: uma por fluxo (por exemplo: cadastro, início, pagamento, perfil). Uma frente **integradora** junta tudo.

## Antes de dividir

A integradora prepara a base e só depois abre as frentes:

- Projeto criado com `/novo-prototipo`, DS lido e codado (`_ds.js`, `_ds.css`), barra de abas e telas de entrada prontas.
- `projeto.json` com uma faixa de números por fluxo (`faixas`), para que as telas de frentes diferentes nunca tenham o mesmo número.
- Um prefixo por frente para funções, classes e opções (`cad`, `pag`, `pf`...).
- Um arquivo `COMO-TRABALHAR.md` com o link dos dois Figmas, a faixa e o prefixo de cada frente, e as regras abaixo.

## Regras de cada frente

- Mexe só nos arquivos dela: `src/telas/<frente>.js`, `<frente>.css`, `<frente>-regras.js`. Nada em `motor.js`, `pecas.js`, `_ds.*` ou no arquivo de outra frente.
- Precisa de algo fora dela? Escreve em `PEDIDOS.md` (o que, onde, por quê). A integradora decide e faz.
- Entrega numa pasta própria com `NOTAS.md`: telas e números, ligações de entrada e saída, suposições, o que ficou diferente do Figma, testes que passam.
- Funções sempre em `const` ou dentro de uma IIFE. Nada de `function` dentro de bloco: o arquivo junta com os outros e a declaração vaza.
- Toda tela precisa ser alcançável navegando pelo app. Cenários do painel são só atalhos.

## Integrar

A cada entrega, sem esperar as outras:

1. Copie os arquivos da frente para o projeto, leia `PEDIDOS.md` e atenda o que fizer sentido.
2. `node tools/montar.mjs`, depois o regressivo (`regras.mjs`, `conferir.mjs`, `sitemap.mjs`, `metricas-testar.mjs`).
3. Atualize o user flow (`node tools/userflow.mjs`).
4. Publique (veja `publicar.md`, "Publicar a cada frente").

## Escolher o modelo pelo tamanho da tarefa

Ao abrir uma frente ou um subagente, escolha o modelo pelo desafio:

| Tarefa | Modelo |
|---|---|
| Ajuste simples e bem definido (texto, cor, espaço, trocar um ícone) | o mais rápido e barato |
| Comparar telas com o Figma ou com o DS, revisar textos e ligações | intermediário |
| Base, DS, integração, user flow, revisão final, diagnóstico difícil | o mais capaz |

Diga sempre no pedido: o que fazer, os arquivos que pode tocar, como testar e onde entregar.
