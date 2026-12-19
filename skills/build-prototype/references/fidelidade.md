# Fidelidade: parecer o mesmo produto

Quem conhece o app percebe em segundos o que "não é dele". Quase sempre é um detalhe de componente, não de layout.

## Antes de desenhar uma peça

Pergunte: o app já tem isso em outra tela? Se tem, copie as medidas de lá, mesmo que a tela nova mostre algo um pouco diferente, e avise. Se não tem, é caso de perguntar, não de inventar.

Os desvios que mais aparecem:

| Peça | O que conferir no Figma |
|---|---|
| Filtros e abas | altura, raio, peso do ativo, espaço entre eles. O mesmo em todo card |
| Barras e gráficos | espessura, raio da ponta, cor do trilho. Barra grossa e colorida é o desvio mais comum. A peça `barra` tem 4 px |
| Confirmação | aviso curto, tela ou folha? O app costuma ter um só jeito |
| Avatares e logos | circular ou quadrado, com ou sem borda. A imagem é a exportada do Figma, não um desenho parecido |
| Resumo de operação | igual ao da tela de confirmação do app: mesma ordem de linhas, mesmo destaque no total |
| Barra de navegação | quadro próprio no Figma. Confira a distância do botão flutuante |
| Itens clicáveis | se o app não destaca, o protótipo também não. Quem guia é o anel do painel, só no cenário escolhido |

Não "melhore" o que o Figma define: nem destaque em botão, nem cor de aviso, nem texto.

## Medidas

- Leia do Figma, ou meça a imagem com `medir.mjs`: margem lateral, respiro do card, espaço entre blocos, tamanho e altura de linha. Anote em `MAPA.md` na primeira vez e reutilize.
- Comece por `style.css` e `projeto.json`. As peças do kit são neutras de propósito: ajustadas uma vez, acertam todas as telas.
- Use as variáveis de cor. Se uma cor do Figma não existe nelas, acrescente em `projeto.json`.
- Toque de 44 px, mesmo que o desenho seja menor: aumente a área com `::after`, sem mudar a aparência. Em uma fila de filtros, um encosta no outro, e o teste aceita a partir de 24 px.
- Teste o texto mais longo, o maior valor e o segundo idioma. É onde corta.

## Textos

Use os do Figma. Ao escrever o que falta, siga o tom do produto: frase curta, palavra comum, sem propaganda. Botão diz o que acontece ("Enviar R$ 50,00"). Erro diz o que houve e o que fazer. Número diz de onde vem e de quando é, quando isso importa para decidir.

## Comparar

`node tools/figma.mjs telas` abre cada tela ligada em `src/figma.js`, fotografa e põe ao lado da imagem do Figma, com as diferenças em vermelho. Tela longa sai inteira. Em folha, só ela entra na conta: o fundo no Figma costuma ser uma cor lisa, e aqui é a tela de verdade. Veja em `conferencia/figma.html`, que começa pela mais diferente.

O percentual aponta onde procurar, e não é uma nota: conteúdo fictício diferente também conta, e a letra do navegador nunca fica idêntica à do Figma, nem com a mesma fonte.

Para olhar uma tela solta ou um print:

```
node tools/medir.mjs referencias/revisar.png                    # cores e posição de cada bloco
node tools/medir.mjs referencias/revisar.png --texto "Total"     # tamanho e peso da letra
node tools/foto.mjs fotos "01/2;foto:revisar"
node tools/comparar.mjs referencias/revisar.png fotos/revisar.png fotos/lado-a-lado.png
```

Vá de fora para dentro: o que falta ou sobra, fundo e margens, posição dos blocos, textos, letra, cor, detalhe. Diferença que você decidiu manter entra na entrega, com o motivo.
