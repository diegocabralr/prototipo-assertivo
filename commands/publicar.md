---
description: Roda o regressivo, monta o protótipo e publica no GitHub e na Vercel
argument-hint: [ramo] [endereço na Vercel]
---

Use a skill `build-prototype` (`${CLAUDE_PLUGIN_ROOT}/skills/build-prototype/SKILL.md`) e `references/publicar.md`, na pasta do projeto atual.

Argumentos: $ARGUMENTS

Publique só se a pessoa pediu, no lugar que ela indicou.

1. Regressivo: `node tools/regras.mjs`, `node tools/conferir.mjs`, `node tools/sitemap.mjs`, `node tools/metricas-testar.mjs`. Com `ERRO`, pare e corrija.
2. `node tools/montar.mjs` e copie `index.html` para `site/`.
3. Procure no que vai subir: nome de cliente real, link interno, caminho do computador, chave ou senha.
4. Commit com o que mudou para quem usa e envio para o ramo ligado à Vercel.
5. Teste o endereço no ar com `node tools/conferir.mjs <endereço>` e diga o que mudou.
