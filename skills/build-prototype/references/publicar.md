# Publicar

Publicar põe na internet algo que imita o app de uma empresa. Faça só quando a pessoa pedir, no lugar que ela pediu. A autorização vale para aquele lugar, e não para outros.

Sem publicar, já dá para usar: `index.html` abre em qualquer navegador e pode ir por mensagem, e-mail ou pasta compartilhada.

## Antes

- A conferência passou e as fotos foram vistas.
- Combine quem pode ver. Com fonte, imagem ou tela interna da empresa, proponha repositório privado e lembre que a página fica aberta a quem tiver o link, se o serviço não pedir senha.
- Procure no que vai ser enviado: nome de cliente real, link interno, caminho do computador, chave ou senha. `MAPA.md`, `figma/` e `referencias/` citam ou mostram o arquivo original: em repositório público, deixe de fora.
- Login no serviço é a pessoa quem faz. Nunca peça, leia ou mostre senha ou token.

## Vercel com GitHub

O projeto já sai pronto: `vercel.json` serve só a pasta `site/`, sem compilar, fora dos buscadores e com todo endereço externo bloqueado. Por isso som, imagem ou fonte de fora não carrega: precisa estar no projeto.

1. `node tools/montar.mjs` e confira que `site/index.html` mudou.
2. Commit com o que mudou para quem usa, e envio para o ramo ligado ao serviço. O envio publica.
3. Espere e teste o endereço que as pessoas abrem:

```
node tools/conferir.mjs https://<projeto>.vercel.app/
```

A primeira coisa que ele faz é comparar a página no ar com `site/index.html`, byte a byte. Se for diferente, espere e rode de novo.

Outro serviço de página estática também funciona: envie só o conteúdo de `site/`.

## Ao entregar

Diga o endereço, quem consegue abrir, o que mudou e o que ficou diferente do Figma. Se a pessoa ainda vê a versão antiga, sugira Ctrl+F5 (Cmd+Shift+R no Mac).

## Publicar a cada frente

Quando o trabalho está dividido em frentes (veja `paralelo.md`), não espere todas acabarem. A cada frente pronta:

1. Junte os arquivos dela no projeto e rode `node tools/montar.mjs`.
2. Rode o regressivo: `node tools/regras.mjs`, `node tools/conferir.mjs` e, se o fluxo mudou, `node tools/sitemap.mjs` e `node tools/metricas-testar.mjs`.
3. Com tudo verde, copie `index.html` para `site/`, faça o commit e envie ao ramo ligado ao serviço.
4. Confira o endereço no ar e avise o que entrou.

Prévias que ainda não devem ir para o ramo principal vão num ramo de prévia. A pessoa abre a prévia pelo endereço de prévia do serviço.
