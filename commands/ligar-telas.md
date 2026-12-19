---
description: Liga as telas do protótipo ao Figma e acha telas sem entrada e ligações quebradas
argument-hint: [link do fluxo no Figma]
---

Use a skill `build-prototype` (`${CLAUDE_PLUGIN_ROOT}/skills/build-prototype/SKILL.md`), na pasta do projeto atual.

Argumentos: $ARGUMENTS

1. Se veio um link, leia de novo o mapa daquele fluxo (`references/figma.md`) e atualize `figma/mapa.txt`.
2. `node tools/mapa.mjs` e `node tools/figma.mjs` para refazer as ligações e o `src/figma.js`.
3. Liste: telas sem nenhuma entrada pela navegação normal, ligações sem destino, telas sem volta. Toda tela tem de ser alcançável sem o painel; cenários são só atalhos.
4. Corrija o que for do protótipo; o que for do Figma vai para `MAPA.md` como achado.
5. `node tools/montar.mjs`, `node tools/userflow.mjs` e `node tools/sitemap.mjs`. Mostre o resumo e o que mudou.
