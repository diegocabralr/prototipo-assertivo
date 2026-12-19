---
description: Confere cada componente codado contra o design system do Figma e corrige o que destoa
argument-hint: [link do DS no Figma] [tela ou fluxo]
---

Use a skill `build-prototype` (`${CLAUDE_PLUGIN_ROOT}/skills/build-prototype/SKILL.md`) e `references/design-system.md`, na pasta do projeto atual.

Argumentos: $ARGUMENTS

1. Leia `referencias/ds.md`. Se não existir ou veio um link novo, leia o DS de novo e grave o arquivo.
2. Para cada tela (ou só as do fluxo pedido), tire a foto com `node tools/foto.mjs` e compare cada componente com o do DS: cor, tipo, espaço, raio, estados, skeleton e erro.
3. Anote em `revisoes/ds.md`: tela, componente, o que difere, nó do Figma.
4. Corrija na peça do DS (`src/telas/_ds.js` e `_ds.css`), não tela por tela. Cor, fonte ou espaço solto numa tela vira peça.
5. `node tools/montar.mjs` e `node tools/conferir.mjs`. Mostre antes e depois das telas que mudaram.
