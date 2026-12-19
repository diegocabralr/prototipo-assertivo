---
name: build-prototype
description: >-
  Transforma um protótipo do Figma (telas e ligações) em um protótipo navegável de app de celular em código, fiel ao design
  system: lê os tokens e componentes do arquivo do DS e as telas do arquivo do protótipo, de qualquer Figma, e monta tudo em
  um único HTML com celular em volta, toque, dados que reagem, painel Configurar protótipo (estado, personas, cenários, telas,
  métricas), user flow e sitemap ao vivo, camada de métricas, testes automáticos (regras, regressivo com robô de toques,
  personas e aparelhos) e publicação na Vercel. Para designers, sem precisar programar. Use sempre que a pessoa mandar link
  do Figma, telas ou prints e quiser navegar, testar com usuários, apresentar ou mapear um fluxo: "protótipo navegável",
  "clicável", "em código", "user flow", "sitemap", "simulador do app", "demo interativa", mesmo sem citar esta skill. Use
  também para ligar telas, revisar componentes contra o DS, achar ligações quebradas, ajustar, ampliar, testar ou publicar um
  protótipo feito com ela (pasta com projeto.json e src/motor.js). Não é para vídeo, para editar o Figma nem para app de produção.
---

# Build prototype

Um bom protótipo já abre certo no que mostra e diz o que falta. O retrabalho quase nunca vem do visual: vem de tela inventada, componente que não é o do design system, número que não bate entre duas telas, botão que não responde, tela que só abre por atalho e decisão descoberta tarde. O processo abaixo tira esses problemas do caminho.

A pessoa indica **dois arquivos do Figma**: o do **design system** (tokens, componentes e a documentação de cada um) e o do **protótipo** (telas e ligações). Sem o do DS, use os componentes que aparecem nas telas e diga que a fidelidade fica limitada.

São três entregas, e a primeira sai rápido:

| | O que é | Para quê |
|---|---|---|
| **Rascunho** | As imagens do Figma com as áreas de toque por cima | Conferir o fluxo e achar o que falta, antes de construir |
| **Protótipo** | Telas em código, com os componentes do DS, dados que mudam, campos, rolagem, idiomas e memória | Testar com usuários, apresentar, alinhar com o time |
| **Mapa vivo** | User flow e sitemap do próprio protótipo, com rotas e métricas | Mostrar a jornada inteira, achar buracos, revisar analytics |

## Com quem você está falando

Com designer, que conhece o produto e pode não conhecer código. Por isso:

- fale de tela, ligação, componente, folha e estado. Deixe arquivo, função e comando fora da conversa, a não ser que a pessoa fale assim;
- rode você os comandos e mostre o resultado em imagem ou no navegador. Não peça para ela rodar nada que você possa rodar;
- pergunte só o que muda o resultado e que só ela sabe, tudo de uma vez, cada pergunta com a opção que você recomenda;
- responda no idioma dela. Os arquivos do kit estão em português, e isso não aparece no protótipo.

Se ela perguntar como preparar o arquivo, ou se o mapa vier cheio de lacunas, passe `references/guia-do-designer.md`.

## Regras que evitam retrabalho

1. **O design system é a fonte da verdade.** Cada componente sai do arquivo do DS, com as medidas, cores, estados e o skeleton dele. Se a tela do protótipo e o DS discordarem, vale o DS, e a diferença vai para `MAPA.md`. Na dúvida, leia a documentação do componente no DS antes de codar (`references/design-system.md`).
2. **Só existe o que está no Figma.** Botão, filtro, selo ou card que ninguém desenhou parece ajuda e vira correção. Faltou algo? Pergunte, ou use a peça equivalente do DS e registre.
3. **Toda tela é alcançável pela navegação normal.** Tocando a partir da tela inicial, dá para chegar em todas. Cenários e o painel são atalhos, nunca o único caminho. Um estado que só abre pelo painel é um buraco: ligue a entrada dele ou registre por que fica de fora.
4. **Dados fictícios, porém realistas e coerentes.** Um nome, um endereço e valores que fecham entre si e se repetem iguais em todas as telas. Se os exemplos do Figma forem incoerentes, use a versão coerente sem perguntar e registre. Um número, uma origem: se o saldo aparece em cinco telas, uma compra muda as cinco.
5. **Folhas: principal embaixo, secundário em cima.** Em todo bottom sheet com dois botões, o principal fica perto do polegar.
6. **Todo toque responde, e toda ação tem saída.** Leva a algum lugar, muda algo ou avisa que a área não faz parte. Quem fecha no meio desistiu: nada acontece.
7. **A decisão da pessoa vale mais que o Figma.** Anote em `MAPA.md`, com a data. Fato e suposição ficam separados.
8. **Um cenário aprovado antes dos outros.** Corrigir um custa pouco. Corrigir trinta custa trinta vezes.
9. **Medir, não estimar.** Medida vem do Figma, tempo vem da transição, "funciona" vem do teste com toque real.
10. **Código que não vaza.** Cada arquivo de tela roda em escopo próprio, `(()=>{ … })();`, com `const f=()=>…`. Nada de `function` solta dentro de bloco: ela vaza para o global e sobrescreve a de outro arquivo sem aviso.

## Processo

### 1. Ler os dois arquivos do Figma
**Design system** (`references/design-system.md`): tokens de cor, tipo, espaço e raio; os componentes que o fluxo usa, com variantes, estados, skeleton e erro; ícones, fontes e imagens. Salve o resumo em `referencias/ds.md` do projeto: é ele que cada tela consulta.

**Protótipo** (`references/figma.md`): o leitor `scripts/figma-ler-mapa.js` traz telas, ligações, partes fixas, transições, letras e cores, sem alterar o arquivo. Se a pessoa quer só uma parte, `recorte 1, 5, 6` no mapa. Salve o texto em um arquivo e crie o projeto:

```
node <skill>/scripts/novo-prototipo.mjs <pasta> --nome "Agenda de consultas" --mapa <mapa.txt> --tema claro --cor "#0A5CFF"
        [--aparelho iphone|android|nenhum] [--idiomas pt,en --nome-en "Booking"] [--moeda BRL] [--chat]
```

`<skill>` é a pasta desta skill (no plugin, `${CLAUDE_PLUGIN_ROOT}/skills/build-prototype`). O projeto nasce do `template/` do plugin, já com motor, painel, user flow, métricas, testes e um app de exemplo neutro. `--chat` só entra se houver conversa com IA. Sem acesso ao Figma, o mapa pode ser escrito à mão a partir de prints.

### 2. Rascunho e perguntas
Baixe a imagem de cada tela para `figma/telas/` e rode, na pasta do projeto:

```
node tools/mapa.mjs        # o que falta, o que está solto e os caminhos: figma/relatorio.md
node tools/rascunho.mjs    # rascunho.html, para tocar
```

Navegue você mesmo antes de mostrar. Depois entregue o rascunho com um plano curto (`references/levantamento.md`): cenários, o que falta, o que se contradiz, o que fica de fora, suposições e perguntas.

**Primeira parada.** Espere a resposta se alguma pergunta mudar o fluxo. Se a pessoa não está por perto ou pediu para seguir, escolha a opção mais fácil de trocar depois, registre e siga.

### 3. Combinar
Preencha `MAPA.md`. Em `projeto.json`, acerte fonte, cores (dos tokens do DS), tela inicial (`inicio`), grupos do painel e as faixas de números do Figma de cada jornada (`faixas`, que agrupam o sitemap). Fontes em `src/fontes/`, ícones do DS em `src/icones/`, imagens em `img/`. Logo, foto e ilustração saem do Figma como estão.

### 4. Base do DS e cenário de referência
Antes das telas, passe os tokens para `projeto.json` e `style.css` e faça as peças do DS que o fluxo usa (botão, campo, card, lista, chip, top bar, barra de abas, folha, aviso, skeleton e erro de cada um), uma vez, em `src/telas/_ds.js` e `_ds.css`. Depois rode `node tools/limpar-exemplo.mjs` e faça o caminho que passa por mais peças, do começo ao fim. Leia antes `COMO-FAZER.md` (no projeto), `references/fidelidade.md` e, se houver transição diferente das do kit, `references/movimento.md`.

A cada tela pronta, ligue o número dela em `src/figma.js` e compare:

```
node tools/montar.mjs
node tools/figma.mjs telas 1,2     # cada tela ao lado da imagem do Figma, em conferencia/figma.html
```

**Segunda parada.** Mostre as fotos e peça aprovação. O que for corrigido aqui vira regra em `MAPA.md`.

### 5. Regras e números
Feche as contas em `src/dados.js` e escreva os testes em `testes/regras.js`, com um `noFigma(…)` para cada total, saldo e porcentagem que aparece nas telas. `EXEMPLO` em `dados.js` guarda os dados fictícios de quem usa: é o que os testes digitam nos campos. Leia `references/comportamento.md`: limites, estado salvo, espera e desistência.

### 6. Os outros fluxos
Um por vez, no mesmo padrão, com `guia` em todos os cenários: o anel que orienta quem apresenta é também o teste do caminho. Cada tela com carregamento tem o skeleton do próprio componente e o erro com "Tentar novamente" (`carregamento` e `comCarga`). Questionários em etapas usam `etapas(n,de)`, que troca só o miolo. Os estados que a pessoa vai querer mostrar viram opções do painel e personas (`src/cen/personas.js`).

Com mais de seis fluxos, trabalhe em frentes paralelas, uma por fluxo, e uma integradora que junta e publica a cada entrega (`references/paralelo.md`). Escolha o modelo pelo tamanho da tarefa: ajuste simples e bem definido num modelo rápido e barato; comparar com Figma e DS, ou montar fluxo novo, num modelo intermediário; base do DS, motor, integração e revisão de tudo, no mais capaz.

### 7. Mapa vivo e métricas
Com as telas ligadas em `src/figma.js`:

```
node tools/montar.mjs && node tools/userflow.mjs && node tools/montar.mjs    # user flow e sitemap com miniaturas
```

Escreva em `src/telas/_uf-rotas.js` as jornadas que o time mais apresenta: cada uma ganha um link que abre direto no modo apresentação. Ver `SITEMAP.md` no projeto. Se houver mapa de métricas (no Figma ou em planilha), siga `METRICAS.md`.

### 8. Conferir
```
node tools/montar.mjs
node tools/conferir.mjs            # regressivo: regras, cenários com toques reais, uso torto, tocar em tudo e Figma
node tools/sitemap.mjs             # busca, caminho e rotas do sitemap
node tools/metricas-testar.mjs     # só com métricas
node tools/simulate.mjs            # personas com um objetivo (testes/objetivos.json)
node tools/matrix.mjs              # aparelhos e texto grande
```

`ERRO` se corrige. `VER` se compara com o Figma: se lá for assim, pode ficar, e você avisa. Depois abra as folhas de fotos e olhe tela por tela, porque o teste não vê tela feia nem número que não convence. Confira também, contra o DS, cada componente novo (`/revisar-ds`). `references/conferencia.md` diz como ler cada falha e `TESTES.md`, no projeto, o que cada teste faz.

Só diga que está pronto com zero erros e as fotos vistas. O que não foi testado, diga também.

### 9. Entregar e publicar
Abra o protótipo para a pessoa (`node tools/servir.mjs 4180`, ou envie `index.html`) e diga, nesta ordem: o que dá para fazer, o que mudou em relação ao Figma e ao DS (o valor de lá e o daqui), o que faltava e você criou, as perguntas em aberto e o que não foi testado. Conteúdo inventado para preencher tela vem em destaque.

Publicar (GitHub e Vercel) só quando a pessoa pedir, no lugar que ela indicou (`references/publicar.md`). Com o combinado de publicar, integre e publique **a cada frente pronta**, depois do regressivo, sem esperar o lote todo.

## Ajustes em um protótipo pronto

1. Leia `MAPA.md`. Se o pedido veio com um link, leia aquele ponto do Figma de novo: ele pode ter mudado.
2. Faça o que foi pedido, e só isso. Se o pedido tirar o sentido de outra peça, ajuste-a junto e conte.
3. Procure onde mais aquilo aparece: outra tela, outra folha, outro idioma. Quem aponta um filtro errado está falando de todos os filtros.
4. Registre a decisão, rode o regressivo e olhe as fotos das telas afetadas. Regenerar o user flow se telas mudaram.

Se o Figma mudou bastante, leia o mapa de novo em outro arquivo e compare com `figma/mapa.txt`. Mantenha os números das telas que já existiam.

## Comandos do plugin

| Comando | Faz |
|---|---|
| `/novo-prototipo` | pede os dois links do Figma, lê o DS e o protótipo, cria o projeto e entrega o rascunho com as perguntas |
| `/ligar-telas` | liga as telas ao Figma, acha telas sem entrada e ligações quebradas, regenera o user flow e o sitemap |
| `/revisar-ds` | confere cada componente codado contra o DS e corrige o que destoa |
| `/publicar` | regressivo, montagem e envio para o GitHub e a Vercel, com o teste da versão no ar |

## Limites

- O produto é um app de celular. No computador, o protótipo aparece dentro do aparelho; no celular, ocupa a tela toda.
- Dados fictícios. Nada de login real, senha, pagamento ou envio, nem formulário que pareça pedir isso.
- O aviso de que é um protótipo fica no painel. Não use o resultado para se passar por um produto real.
- O Figma é leitura. Só altere o arquivo se a pessoa pedir.

## Arquivos

| Caminho | Quando ler |
|---|---|
| `references/design-system.md` | Passos 1, 4 e `/revisar-ds`: ler tokens, componentes e documentação do DS |
| `references/figma.md` | Passos 1 e 2: ler telas e ligações, baixar imagens, achar lacunas |
| `references/guia-do-designer.md` | Para a pessoa: como preparar o Figma e como pedir |
| `references/levantamento.md` | Passo 2: o que perguntar, conflitos e o formato do plano |
| `references/fidelidade.md` | Passo 4 e revisão visual |
| `references/comportamento.md` | Passos 5 e 6: regras, limites, estado e tempo |
| `references/paralelo.md` | Passo 6: frentes paralelas, integradora e escolha de modelo |
| `references/movimento.md` | Transições do Figma ou vídeo de referência |
| `references/conversa.md` | Só com chat: respostas, gatilhos e continuação |
| `references/conferencia.md` | Passo 8: ler as falhas e olhar as fotos |
| `references/publicar.md` | Passo 9 |
| `references/armadilhas.md` | Quando algo se comportar de forma estranha |
| No projeto: `COMO-FAZER.md`, `PAINEL.md`, `SITEMAP.md`, `METRICAS.md`, `TESTES.md` | API do kit, painel, mapa vivo, métricas e testes |

Os scripts usam Node 22 ou mais novo e o Chrome ou o Edge do computador, sem instalar pacotes. `quadros.mjs`, para vídeo, também usa o ffmpeg. Se `node` não for encontrado, procure uma pasta de ferramentas no projeto da pessoa antes de propor instalar. Sem Node nenhum, explique em uma frase para que serve e peça autorização.
