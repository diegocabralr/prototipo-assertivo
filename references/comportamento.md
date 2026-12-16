# Comportar-se como um app

O que separa um protótipo de uma sequência de imagens é o que acontece depois do toque.

## Regras e números

Escreva cada regra em uma frase em `MAPA.md`, antes do código. Se não cabe em uma frase, ainda não está decidida. As funções ficam em `src/dados.js`.

- **Uma função por valor.** Se o mesmo valor aparece em duas telas, as duas chamam a mesma função. Nenhum número é escrito na tela.
- **Uma função por ação.** `compra(id,quantidade)` confere o limite, muda os dados e devolve `null` quando não pode. A tela chama e mostra.
- **Guarde o mínimo.** Em `S` vai o que aconteceu: pedidos, quantidades, preço pago. Total, média e porcentagem são calculados. Valor guardado que também dá para calcular acaba diferente.
- **Arredonde em cada operação** com `r2`, não só ao mostrar. Senão a soma das linhas não bate com o total.
- **Confira os números do Figma um por um.** Para cada total, saldo e porcentagem que aparece nas telas, uma linha em `testes/regras.js`: `noFigma('Revisar · Total',59.7,totalPedido(p))`. O código costuma calcular certo, e a diferença passa despercebida justamente por isso. Com essa linha, ela aparece na lista do que contar à pessoa.
- **Teste o que é sempre verdade** em `testes/regras.js`, depois de cada ação: saldo mais gasto é igual ao que entrou. Cubra os limites: exatamente o que existe, um centavo a mais, zero, desfazer duas vezes.

## Limites e desistência

Para cada ação, pergunte: e se for zero? E se passar do que existe? E se a lista estiver vazia? E se tocar duas vezes? E se a pessoa desistir no meio?

- Aviso perto do campo que o causou, em cor neutra, atualizado enquanto a pessoa digita. Vermelho só para erro de verdade.
- A explicação completa mora na confirmação, onde a pessoa decide.
- Não troque o destaque dos botões conforme o caso. Muda o que a pessoa aprendeu a tocar.
- Ação concluída aparece em um aviso curto ou na tela de sucesso do Figma, sem cartão extra.
- Fechar a folha ou voltar durante o carregamento é desistir. `gira()` já cuida disso.
- Voltar da tela de sucesso não pode cair no formulário já enviado: abra com `pushFim`.
- Vazio, erro e sem internet entram como opção do painel, só se a pessoa for mostrar.

## O que fica salvo

`S` e as telas abertas são salvos no navegador depois de cada toque. Espera em andamento também é dado: para um pedido que conclui em 4 s, guarde a hora de terminar em `S` e conclua ao abrir, se a página tiver sido fechada no meio.

## Valor que anda sozinho

Cotação, cronômetro, entrega a caminho:

- Um relógio só, com `cada(ms,f)`. Todas as telas leem o mesmo valor no mesmo instante. Ele para nos testes e com a aba escondida.
- Oscile em torno de um valor-base, com limite, para não fugir depois de dez minutos.
- Troque só o texto que mudou. Redesenhar a tela a cada segundo derruba rolagem, campo e toque em andamento.
- Poucos itens por vez, de forma sutil.

## Detalhes que fazem parecer real

- O toque responde na hora: a peça cede, e o botão gira antes de concluir.
- O resultado aparece onde faz sentido: o saldo muda, o pedido entra na lista, o histórico cresce.
- Tocar em um item abre aquele item, e nunca uma página genérica.
- Comece com valores plausíveis, que permitam completar todos os caminhos sem recomeçar.
