---
description: Cria um protótipo navegável a partir de dois arquivos do Figma (design system e protótipo)
argument-hint: <link do DS no Figma> <link do protótipo no Figma> [nome do app]
---

Use a skill `build-prototype` (`${CLAUDE_PLUGIN_ROOT}/skills/build-prototype/SKILL.md`) e siga o processo dela desde o passo 1.

Argumentos: $ARGUMENTS

- Se faltar o link do arquivo de design system ou o do protótipo, peça os dois antes de começar. Sem DS, avise que os componentes vão sair do próprio protótipo e serão menos fiéis.
- Leia o DS como manda `references/design-system.md` e o protótipo como manda `references/figma.md`.
- Crie o projeto com `node ${CLAUDE_PLUGIN_ROOT}/skills/build-prototype/scripts/novo-prototipo.mjs <pasta> --nome "<nome>" --mapa <mapa.txt>`.
- Entregue o rascunho clicável com as perguntas do levantamento antes de codar as telas.
