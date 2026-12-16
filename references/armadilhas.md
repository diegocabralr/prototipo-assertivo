# Armadilhas

Sintoma → causa → correção. Todas aconteceram de verdade.

## Figma

- **O mapa veio quase vazio.** O link aponta para uma tela sem ligações, ou para um componente. Use o da tela inicial ou o da seção.
- **`use_figma` recusou.** Falta permissão de edição no arquivo. Use o caminho B de `figma.md`.
- **O mesmo botão aparece duas vezes, uma delas fora da tela.** É a barra que só surge ao rolar, guardada acima do quadro. O leitor lista as duas, e o teste pula a que está fora.
- **A tela mudou desde a última leitura.** Alguém editou. Leia o ponto de novo a cada ajuste.
- **Fonte trocada na imagem exportada.** O servidor não tem a fonte. Compare medidas, não o desenho das letras.
- **A fonte da marca não aparece no Figma ao trocar por uma ferramenta remota.** O nome muda e as letras não são redesenhadas. A troca precisa rodar no Figma Desktop de quem tem a fonte.

## Aparência

- **O título parece mais grosso do que no Figma.** O navegador está imitando um peso que não tem arquivo. Declare em `fonte.arquivos` o peso usado em `forte`.
- **Uma letra ou símbolo sai em outra fonte.** A da marca não tem aquele desenho. Use um ícone ou outro caractere.
- **Texto cortado só em um idioma ou só no celular menor.** Largura fixa. Use `min-width`, `flex:1;min-width:0`.
- **Ícone preto ou com a cor errada.** O SVG tinha duas cores, então foram mantidas. Deixe uma só para ele acompanhar o texto.
- **O cabeçalho da folha cobre botões ao rolar.** `position:sticky` respeita o `padding` do pai. Use `top` negativo igual ao `padding`.
- **Botões em coluna ficam altos demais.** `flex:1` também estica na vertical. Use `flex:none` e altura fixa.
- **Mancha cinza em volta de uma animação com recorte, só em tela de alta densidade.** O navegador erra ao juntar `clip-path`, desfoque de fundo e opacidade 1. Mantenha .999 até o recorte acabar.

## Telas e toque

- **O aviso some assim que aparece.** Foi chamado antes de `push` ou `pop`, que fecham o aviso anterior. Chame depois.
- **A pessoa fecha a folha e a ação acontece mesmo assim.** A espera continuou depois de fechar. Use `gira()`, que confere se o botão ainda está na tela.
- **Voltar do sucesso mostra o formulário já enviado.** `push` empilhou o sucesso em cima dele. Use `pushFim`.
- **Toque duplo abre a tela duas vezes.** Use `push` e `gira`, que travam o toque durante a transição. Para outra ação, `trancar(ms)`.
- **Algo muda sozinho depois de recomeçar.** `setTimeout` solto. Use `later()`.
- **O botão foge do dedo quando o teclado está aberto.** O campo perdeu o foco no meio do toque. O kit evita isso em tudo que tem `data-a`.
- **O celular inteiro sobe e some parte da tela.** `overflow:hidden` ainda rola quando algo fora da vista recebe foco. O kit usa `overflow:clip`; ao dar foco, use `focus({preventScroll:true})`.
- **Posição errada em janela pequena.** Conta feita em px da janela. Divida por `K`, que é a escala do celular.
- **O segundo toque fecha a folha que acabou de abrir.** O fundo recebeu o toque. O kit espera a folha abrir; se fizer outra folha, confira `trava` antes de fechar.
- **O anel não aparece.** O alvo está coberto, fora da tela ou o seletor não casa. Rode `foto.mjs` com `01/2;foto:x` para ver onde parou.
- **O cenário funciona uma vez e depois não.** Ele depende do que foi feito antes. Use `estado:S=>{…}`.

## Números e memória

- **A soma das linhas não bate com o total, ou aparece "-0,00".** Arredondamento só na exibição. Use `r2` em cada operação.
- **Uma ação recebe um número estranho.** `.map(f)` passa a posição como segundo argumento. Use `.map(x=>f(x))`.
- **Depois de recarregar, a mudança feita em uma tela não aparece na outra.** Um objeto foi guardado em `s.p` e virou cópia. Guarde o id.
- **`undefined` depois de mudar `dados.js`.** Há dados antigos salvos. Suba `MEM` em `memoria.js`.
- **A resposta antiga do chat mudou sozinha.** `fala` ou `card` lê `S` direto. Guarde a cópia em `ini`.

## Conversa

- **Frase comum cai em cenário absurdo.** O corretor trocou uma palavra parecida com uma pista. `frases.mjs` lista as trocas; `COMUNS.add('palavra')` impede.
- **Dois gatilhos servem para a mesma frase.** Vence o casamento mais longo; no empate, o cenário registrado primeiro. Assunto urgente vem antes no arquivo.
- **Confirmou sem querer.** O gatilho aceitou "se eu confirmar". Confirmação por escrito só em `apos`, com `R_CONFIRMA`.

## Montagem e publicação

- **"already been declared".** Dois arquivos com o mesmo nome global. Envolva cada arquivo em `{ }`.
- **`projeto.json` inválido, mas parece certo.** O PowerShell 5.1 grava UTF-8 com uma marca no início. O kit aceita; outros programas, não. Prefira a ferramenta de edição de arquivos.
- **O roteiro de `foto.mjs` chega sem aspas ou cortado.** O PowerShell mexe em aspas, `$` e `;`. Use `--roteiro passos.txt`.
- **Acentos quebrados ao ler um arquivo no PowerShell.** O arquivo está certo: falta `-Encoding UTF8` no `Get-Content`.
- **`WebSocket is not defined`.** Node anterior ao 22.
- **Imagem, som ou fonte some depois de publicar.** Endereço externo, que `vercel.json` bloqueia. Ponha o arquivo no projeto.
- **A página publicada ainda é a antiga.** Leva alguns segundos. `conferir.mjs` com o endereço compara e avisa.
- **`git push` termina com código de erro no PowerShell, mas funcionou.** O git escreve o progresso na saída de erro. Confirme com `git status -sb`.
