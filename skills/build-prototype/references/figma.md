# Ler o Figma

O objetivo é sair com três coisas: o mapa (telas e ligações), as imagens e a lista do que falta. Tudo em modo de leitura.

## Sumário
1. Que link pedir
2. Três caminhos para ler
3. As imagens das telas
4. O formato do mapa
5. Do relatório às perguntas
6. Lacunas que quase todo arquivo tem
7. Ler uma tela para construir
8. Exportar peças

## 1. Que link pedir

O link da **tela onde o fluxo começa** é o melhor: o leitor segue as ligações e traz só o que faz parte. Sem ligações, peça o link da seção com as telas. `node-id=12-345` no link é o id `12:345`.

Link do arquivo inteiro serve para procurar: liste páginas, pontos de início e seções, e confirme com a pessoa qual fluxo vale antes de ler tudo.

## 2. Três caminhos para ler

Use o primeiro que funcionar.

**A. `use_figma`** (ferramenta do conector do Figma; carregue antes a skill que ela pedir). Copie `scripts/figma-ler-mapa.js` inteiro para o campo `code`, trocando só os ids em `ALVO`. Ele só lê. O que volta é o texto de `figma/mapa.txt`.
- Veio `faltam telas | 12`? Rode de novo com `PULA` igual ao número de telas que já vieram e junte as linhas no mesmo arquivo.
- Fluxo muito grande: leia por ponto de início, um de cada vez.

**B. Só leitura no arquivo** (sem permissão de edição, `use_figma` pode recusar). Use `get_interaction_context` no quadro ou na seção para as ligações e `get_metadata` para nomes, ids, tamanhos e posições. Escreva o mapa à mão a partir deles.

**C. Sem conector.** Peça à pessoa os quadros exportados em PNG e, em texto, o que cada botão faz. Escreva o mapa à mão. As áreas de toque saem da imagem: `node tools/medir.mjs figma/telas/1.png` lista a posição de cada bloco.

Se o conector existe e pede login, peça à pessoa para conectar, em vez de cair direto no caminho C: o resultado é bem melhor.

## 3. As imagens das telas

Elas alimentam o rascunho e a comparação. Vão em `figma/telas/`, com o número da tela (`3.png`) ou o nome do quadro, se não houver outro igual.

- Até umas 20 telas: `get_screenshot` em cada id, com `maxDimension` igual à altura da tela, e baixe na hora. O endereço expira em minutos e é privado: não o repita na conversa.
- Mais que isso: peça à pessoa para selecionar os quadros e exportar em PNG 1x. Leva um minuto para ela.

Olhe as imagens das telas que vai construir. A lista de camadas não mostra o que está escondido, recortado ou transparente.

## 4. O formato do mapa

Uma linha por item. É o que o leitor gera e também o que você escreve à mão:

```
mapa 1
origem | Nome do arquivo | Página | 12:345
tela 1 | 12:345 | Início | 390x844 | rola
tela 2 | 12:380 | Evento | 390x1420
tela 3 | 12:390 | Escolher data | 390x420 | folha base, escurece o fundo, fecha ao tocar fora
inicio 1 | Compra
fixo 1 | Barra de abas | 0,756,390,88 | base
liga 1 > 2 | Card "Show de sexta" | 16,220,358,120 | toque | vai | move_in left, 300 ms, ease_out
liga 2 > 3 | Botão "Comprar" | 16,1332,358,48 fixo base | toque | folha
liga 3 > fecha | Fechar | 330,16,44,44 | toque
liga 2 > volta | Voltar | 16,58,40,40 fixo topo | toque
solto 1 | Favoritar | 326,58,40,40
```

`recorte 1, 2, 3`, em uma linha, diz que só essas telas entram no protótipo: as outras não geram pergunta, e o toque que leva a elas só avisa.

Medidas são x,y,largura,altura dentro do quadro. Sem de onde medir, deixe em branco. Depois de `>`: o número da tela, `volta`, `fecha`, `nada` (ligação sem destino), `fora`, `endereço` ou `lógica`. Gatilhos: `toque`, `arrasta`, `espera 2000 ms`. Ações: `vai`, `folha`, `troca`, `rola`, `muda`. "Folha" é qualquer tela que abre por cima (overlay): `folha base`, `centro` ou `topo`.

## 5. Do relatório às perguntas

`node tools/mapa.mjs` escreve `figma/relatorio.md` com quatro listas. Leia com senso crítico antes de passar adiante:

- **Perguntas para quem desenhou:** ligação sem destino, tela sem volta, tela que ninguém abre. Confira na imagem e junte as parecidas. Três perguntas boas valem mais que dez.
- **Parece botão e não tem ligação:** vem do nome da camada, então há enganos, como a aba que já está aberta. Decida um por um: o que faz parte, o que só avisa (`data-a="nd"`) e o que precisa de resposta. Trazer a lista crua para a pessoa é devolver o trabalho a ela.
- **Caminhos:** proposta de cenários. Junte os que são a mesma história.
- **Letras e cores:** vão para `projeto.json`. O nome da fonte no Figma pode ser de uma substituta. Confirme e peça os arquivos.

## 6. Lacunas que quase todo arquivo tem

| O que procurar | O que fazer |
|---|---|
| Só existe o caminho feliz | Listar os limites que a regra cria (sem saldo, lista vazia, zero, acima do máximo) e propor texto |
| Números que não somam entre telas | Escolher a regra, recalcular tudo a partir dela e contar qual valor mudou |
| Texto que sobrou de outra tela, erro de digitação, "R$ 00,00" | Corrigir no protótipo e contar |
| Duas versões da mesma tela | Vale a que está ligada ao fluxo. Se as duas estão, pergunte |
| Telas com o mesmo nome | Costumam ser estados de uma tela só: vire uma tela com parâmetro |
| Variante que muda sozinha (`muda`) | É estado do componente. Implemente no componente, e não como tela |
| O rótulo muda e o conteúdo não (troca de período, filtro) | Gere conteúdo coerente com o rótulo e avise |
| Gesto que a ligação não explica (segurar, arrastar) | Peça a descrição em uma frase |
| Texto só em um idioma | Traduza e avise que a tradução é sua |

## 7. Ler uma tela para construir

Uma de cada vez, na hora de fazer: ler tudo antes enche a conversa de tela que talvez não seja usada. Pegue do Figma, sem estimar pela imagem: cor, letra (tamanho, peso, altura de linha), raio, respiro, espaço entre itens, ordem. `get_design_context` e `get_variable_defs` ajudam; o código que eles sugerem não serve aqui, só os valores.

Procure variantes do componente e quadros vizinhos com erro, vazio e carregando. Costumam estar em outra seção.

## 8. Exportar peças

- **Ícones:** SVG em `src/icones/nome.svg`. De uma cor só, acompanham o texto. Com duas ou mais, mantêm as suas.
- **Logos, fotos e ilustrações:** exporte, não redesenhe. `download_assets` no id da camada devolve a imagem original, o SVG e uma cópia do quadro. Vão em `img/`, em WebP ou PNG, no dobro do tamanho em que aparecem. Uma letra em um círculo no lugar do logo só vale se a exportação falhar, e entra na entrega como pendência.
- **Fontes:** os arquivos da marca em `src/fontes/`. Sem eles, use a do sistema e avise: não troque por uma parecida em silêncio.
- **O que o Figma não tem:** desenhe no mesmo traço e registre em `MAPA.md`.

## Sem Figma

- **Especificação escrita:** o que está escrito vale como o Figma, palavra por palavra. Respiros, tamanhos e ordem são proposta sua.
- **Prints:** tratam-se como o Figma. Meça com `medir.mjs` e diga que são aproximados.
- **Ordem:** crie o projeto sem `--mapa`, escreva `figma/mapa.txt` e rode `node tools/mapa.mjs`, que também cria `src/figma.js`. Na conferência, "sem imagem, então sem comparação" é o normal.
- **Sem imagens não há rascunho:** o plano faz esse papel. No mapa, deixe as medidas em branco (`liga 1 > 2 | Botão "Comprar" | | toque | vai`): o teste acha o botão pelo texto. Não estime coordenadas, porque viram erro falso.
- **Só descrição:** o plano aprovado é a referência. Desenhe neutro, só o que os cenários pedem, com a cor que a pessoa deu e sem marca inventada. Mostre o primeiro cenário antes dos outros e diga que o visual é seu.
