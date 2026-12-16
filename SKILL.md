---
name: prototipo-assertivo
description: >-
  Transforma um protótipo mapeado no Figma (telas e ligações) em um protótipo navegável de verdade, em um único arquivo
  HTML: celular em volta, toque, dados que reagem, painel "Configurar protótipo", mais de um idioma e conferência automática
  contra o Figma. Serve para designers de qualquer marca, sem precisar programar. Lê o Figma, aponta o que falta, monta um
  rascunho clicável e depois a versão fiel, com ou sem chat com IA. Use sempre que a pessoa mandar link do Figma, telas ou
  prints e quiser navegar por eles, testar com usuários ou apresentar: "protótipo navegável", "clicável", "em código",
  "simulador do app", "demo interativa", "mockup de celular", "simular um chat com IA", mesmo sem citar esta skill. Use
  também para achar ligações quebradas em um fluxo do Figma e para ajustar, ampliar, revisar ou publicar um protótipo
  feito com ela (pasta com projeto.json e src/motor.js). Não é para vídeo, para editar o Figma nem para app de produção.
---

# Protótipo assertivo

Assertivo é o protótipo que já abre certo no que mostra, e que diz o que falta. O retrabalho quase nunca vem do visual. Vem de tela inventada, número que não bate entre duas telas, botão que não responde e decisão descoberta tarde. O processo abaixo tira esses quatro problemas do caminho.

São duas entregas, e a primeira sai rápido:

| | O que é | Para quê |
|---|---|---|
| **Rascunho** | As imagens do Figma com as áreas de toque por cima | Conferir o fluxo e achar o que falta, antes de construir |
| **Protótipo** | Telas em código, com dados que mudam, campos, rolagem, idiomas e memória | Testar com usuários, apresentar, alinhar com o time |

## Com quem você está falando

Com designer, que conhece o produto e pode não conhecer código. Por isso:

- fale de tela, ligação, componente, folha e estado. Deixe arquivo, função e comando fora da conversa, a não ser que a pessoa fale assim;
- rode você os comandos e mostre o resultado em imagem ou no navegador. Não peça para ela rodar nada que você possa rodar;
- pergunte só o que muda o resultado e que só ela sabe, tudo de uma vez, cada pergunta com a opção que você recomenda;
- responda no idioma dela. Os arquivos do kit estão em português, e isso não aparece no protótipo.

Se ela perguntar como preparar o arquivo, ou se o mapa vier cheio de lacunas, passe `references/guia-do-designer.md`.

## As ideias que evitam retrabalho

1. **Só existe o que está no Figma.** Botão, filtro, selo ou card de sucesso que ninguém desenhou parece ajuda e vira correção. Faltou algo? Pergunte, ou use a peça equivalente que o app já tem e registre.
2. **A decisão da pessoa vale mais que o Figma.** Anote em `MAPA.md`, com a data, para ninguém desfazer depois.
3. **Fato e suposição ficam separados.** Suposição silenciosa só aparece quando o trabalho todo já depende dela.
4. **Um cenário aprovado antes dos outros.** Corrigir um custa pouco. Corrigir trinta custa trinta vezes.
5. **Um número, uma origem.** Se o saldo aparece em cinco telas, uma compra muda as cinco.
6. **Todo toque responde, e toda ação tem saída.** Leva a algum lugar, muda algo ou avisa que a área não faz parte. Quem fecha no meio desistiu: nada acontece.
7. **Medir, não estimar.** Medida vem do Figma, tempo vem da transição, "funciona" vem do teste com toque real.

## Processo

### 1. Ler o Figma
Siga `references/figma.md`. Se a pessoa quer só uma parte do fluxo, diga quais telas entram com a linha `recorte 1, 5, 6` no mapa: as outras deixam de gerar pergunta. O leitor `scripts/figma-ler-mapa.js` traz telas, ligações, partes fixas, transições, letras e cores, sem alterar o arquivo. Salve o texto dele em um arquivo e crie o projeto:

```
node <skill>/scripts/novo-prototipo.mjs <pasta> --nome "Compra de ingresso" --mapa <mapa.txt> --tema claro --cor "#0A5CFF"
        [--aparelho iphone|android|nenhum] [--idiomas pt,en --nome-en "Buying a ticket"] [--moeda BRL] [--chat]
```

`--chat` só entra se houver conversa com IA. Sem acesso ao Figma, o mapa pode ser escrito à mão a partir de prints (o formato está em `references/figma.md`).

### 2. Rascunho e perguntas
Baixe a imagem de cada tela para `figma/telas/` e rode, na pasta do projeto:

```
node tools/mapa.mjs        # o que falta, o que está solto e os caminhos: figma/relatorio.md
node tools/rascunho.mjs    # rascunho.html, para tocar
```

Navegue você mesmo antes de mostrar. Depois entregue o rascunho com um plano curto (`references/levantamento.md` tem o formato): cenários, o que falta, o que se contradiz, o que fica de fora, suposições e perguntas.

**Primeira parada.** Espere a resposta se alguma pergunta mudar o fluxo. Se a pessoa não está por perto ou pediu para seguir, escolha a opção mais fácil de trocar depois, registre e siga. Se ela só queria conferir o fluxo, o trabalho acaba aqui.

### 3. Combinar
Preencha `MAPA.md` com o que foi decidido: ele mantém o mesmo padrão entre conversas e subagentes. Em `projeto.json`, acerte fonte, cores, nome da tela inicial (`inicio`) e grupos do painel. Ponha os arquivos da fonte em `src/fontes/`, os ícones em `src/icones/` e as imagens em `img/`. Logo, foto e ilustração saem do Figma como estão: redesenhar leva mais tempo e aparece na primeira comparação.

### 4. Cenário de referência
Escolha o caminho que passa por mais peças e faça do começo ao fim. Leia antes `COMO-FAZER.md` (cópia de `references/kit-api.md`), `src/telas/exemplo.js` e `references/fidelidade.md`. Se houver conversa, `references/conversa.md`. Se houver transição diferente das do kit, `references/movimento.md`.

A cada tela pronta, ligue o número dela em `src/figma.js` (criado por `tools/mapa.mjs`) e compare:

```
node tools/montar.mjs
node tools/figma.mjs telas 1,2     # cada tela ao lado da imagem do Figma, em conferencia/figma.html
```

Olhe a imagem, corrija e repita até sobrar só diferença de conteúdo. Apague o exemplo da base quando a primeira tela entrar.

**Segunda parada.** Mostre as fotos e peça aprovação. O que for corrigido aqui vira regra em `MAPA.md`. Se a pessoa pediu para seguir direto, faça você essa comparação com rigor.

### 5. Regras e números
Antes das outras telas, feche as contas em `src/dados.js` e escreva os testes em `testes/regras.js`, com um `noFigma(…)` para cada total, saldo e porcentagem que aparece nas telas: é assim que a soma errada do Figma aparece, em vez de ser corrigida em silêncio. Leia `references/comportamento.md`: limites, estado salvo, espera e desistência.

### 6. Os outros cenários
Um por vez, no mesmo padrão, com `guia` em todos: o anel que orienta quem apresenta é também o teste do caminho. Com mais de seis, divida por tema entre subagentes, um arquivo de `src/telas/` ou `src/cen/` para cada. Cada um lê `MAPA.md`, `COMO-FAZER.md` e o cenário aprovado, mexe só no próprio arquivo e testa com `node tools/montar.mjs nome-do-arquivo`. Só você mexe em `motor.js`, `pecas.js`, `dados.js`, `figma.js` e `projeto.json`.

### 7. Conferir
```
node tools/montar.mjs
node tools/conferir.mjs            # regras, cenários, uso torto, tocar em tudo e Figma
node tools/frases.mjs --respostas  # só com chat: para onde vai cada frase e o que ele responde
```

`ERRO` se corrige. `VER` se compara com o Figma: se lá for assim, pode ficar, e você avisa. Depois abra `conferencia/folha-<idioma>.png` e `conferencia/figma.html` e olhe tela por tela, porque o teste não vê tela feia nem número que não convence. `references/conferencia.md` diz como ler cada falha e o que olhar.

Só diga que está pronto com zero erros e as fotos vistas. O que não foi testado, diga também.

### 8. Entregar
Abra o protótipo para a pessoa (ou envie `index.html`) e diga, nesta ordem: o que dá para fazer, o que mudou em relação ao Figma (o valor de lá e o daqui), o que faltava e você criou, as perguntas em aberto e o que não foi testado. A conferência termina com a lista "Para contar na entrega", tirada de `MAPA.md` e dos testes: ela vai inteira para a mensagem, com os números primeiro. Conteúdo inventado para preencher tela vem em destaque, porque alguém pode mostrá-lo a um cliente achando que é real.

### 9. Publicar, só quando a pessoa pedir
Siga `references/publicar.md`. O protótipo imita um app e pode levar fonte, marca e telas que não são públicas: vale só o lugar que ela indicou, e o repositório começa privado.

## Ajustes em um protótipo pronto

1. Leia `MAPA.md`. Se o pedido veio com um link, leia aquele ponto do Figma de novo: ele pode ter mudado.
2. Faça o que foi pedido, e só isso. Se o pedido tirar o sentido de outra peça, ajuste-a junto e conte.
3. Procure onde mais aquilo aparece: outra tela, outra folha, outro idioma. Quem aponta um filtro errado está falando de todos os filtros.
4. Registre a decisão, rode a conferência inteira e olhe as fotos das telas afetadas.

Se o Figma mudou bastante, leia o mapa de novo em outro arquivo e compare com `figma/mapa.txt`: tela nova, ligação nova e ligação que sumiu aparecem na diferença. Mantenha os números das telas que já existiam.

Se já existe um protótipo feito de outro jeito, siga a estrutura dele e aproveite daqui o processo, o rascunho e a conferência.

## Limites

- O produto é um app de celular. No computador, o protótipo aparece dentro do aparelho; no celular, ocupa a tela toda. Não serve para desenhar a versão de tablet ou de computador do produto.
- Dados fictícios. Nada de login real, senha, pagamento ou envio, nem formulário que pareça pedir isso.
- O aviso de que é um protótipo fica no painel. Não use o resultado para se passar por um produto real.
- O Figma é leitura. Só altere o arquivo se a pessoa pedir.

## Arquivos

| Caminho | Quando ler |
|---|---|
| `references/figma.md` | Passos 1 e 2: ler telas e ligações, baixar imagens, achar lacunas |
| `references/guia-do-designer.md` | Para a pessoa: como preparar o Figma e como pedir |
| `references/levantamento.md` | Passo 2: o que perguntar, conflitos e o formato do plano |
| `references/kit-api.md` | Passos 4 a 6: escrever telas, cenários e peças |
| `references/fidelidade.md` | Passo 4 e revisão visual |
| `references/comportamento.md` | Passos 5 e 6: regras, limites, estado e tempo |
| `references/movimento.md` | Transições do Figma ou vídeo de referência |
| `references/conversa.md` | Só com chat: respostas, gatilhos e continuação |
| `references/conferencia.md` | Passo 7: ler as falhas e olhar as fotos |
| `references/publicar.md` | Passo 9 |
| `references/armadilhas.md` | Quando algo se comportar de forma estranha |

Os scripts usam Node 22 ou mais novo e o Chrome ou o Edge do computador, sem instalar pacotes. `quadros.mjs`, para vídeo, também usa o ffmpeg. Se `node` não for encontrado, procure uma pasta de ferramentas no projeto da pessoa antes de propor instalar. Sem Node nenhum, explique em uma frase para que serve e peça autorização.
