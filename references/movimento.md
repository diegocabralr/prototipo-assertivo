# Movimento

Movimento explica de onde veio e para onde foi. Se não explica, sai.

## Das transições do Figma para o kit

A última coluna de cada `liga` em `figma/mapa.txt` diz a transição. Comece por esta tabela:

| No Figma | No protótipo |
|---|---|
| `move_in`, `push`, `slide_in` para `left` | `push(nome,p)`: avança para o lado |
| `move_in`, `slide_in` para `top` | `push(nome,p,'y')`: tela que sobe, para uma tarefa à parte |
| `folha` (overlay) na base | `sheet(html)` |
| `smart_animate` entre estados da mesma tela (aba, filtro) | `muda({aba:…})`, e anime só o que mudou |
| `smart_animate` entre telas diferentes | veja o que se transforma em quê. Um elemento que existe nas duas merece `an()` próprio; o resto, `push` |
| `dissolve` | `push`; a troca do kit já começa sumindo com a tela anterior |
| `sem animação` | costuma ser esquecimento, e não escolha. Use a do kit |
| `espera 2000 ms` | `later(f,ms)`; se for um carregamento, mostre o estado de carregando |

A duração do Figma vale quando é deliberada. `300 ms, ease_out` em tudo é o padrão do programa: fique com os tempos do kit. A mesma interação tem a mesma animação no protótipo inteiro, ainda que no Figma varie.

## Valores do kit

| Movimento | Duração | Como |
|---|---|---|
| Avançar e voltar | 300 ms | a tela que sai some em 90 ms, antes de a outra aparecer |
| Tela que sobe (`'y'`) | 300 ms | 48 px de baixo para cima |
| Nascer de um botão (`'o'`) | 450 ms | círculo a partir do toque; `data-ultimo` sobe por último |
| Folha | 420 ms para abrir, 300 ms para fechar | acompanha o dedo e fecha com um peteleco |
| Aviso | 460 ms | entra de baixo e fica 3,8 s |
| Toque | 80 ms | escala .96 |

## Reproduzir um vídeo de referência

Estimar a olho dá quase certo, e quase certo é o que a pessoa percebe. Meça:

1. `node tools/quadros.mjs video.mp4 quadros` lista os trechos com movimento.
2. `node tools/quadros.mjs video.mp4 quadros 0.30 0.90` salva cada quadro do trecho e uma folha com todos.
3. Descreva o que muda, em ordem: o que se move, de onde, o que aparece junto, o que espera.
4. Meça posição, tamanho ou opacidade em seis a oito quadros e ache a curva que passa por eles. Uma `cubic-bezier` por propriedade costuma bastar.
5. Aplique, fotografe o protótipo nos mesmos instantes (`an(...).currentTime`) e compare quadro com quadro.

Separe o que é animação do que é espera do app real. "Carregando" no vídeo é o servidor, não o desenho. Não copie, e conte na entrega.

## Regras

- Entre 200 e 450 ms. Sair é mais rápido do que entrar.
- Só o que mudou se mexe. Trocar um filtro não anima a tela toda.
- Uma tela legível por vez durante a transição.
- Fechar é o caminho de volta: o que nasceu do botão volta para ele.
- Anime `transform`, `opacity` e `clip-path`. Largura, altura e sombra travam no celular.
- Use `an(el,quadros,ms,opções)`: ele já respeita quem pede menos movimento no aparelho. Em CSS, a regra no fim de `style.css` cuida disso.
- Número que muda de valor pode girar (`odo(el,din(v))`) ou contar (`tween`), se a mudança for a notícia da tela.
