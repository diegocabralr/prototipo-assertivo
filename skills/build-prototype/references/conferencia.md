# Conferência

```
node tools/montar.mjs
node tools/conferir.mjs                   # tudo. De um a quatro minutos, conforme cenários e idiomas
node tools/conferir.mjs 01,02             # só esses cenários, enquanto trabalha
node tools/conferir.mjs --rapido          # sem tocar em tudo e sem o Figma
node tools/figma.mjs ligacoes 3           # só as ligações que saem da tela 3
node tools/conferir.mjs https://…         # a versão publicada
```

Usa o Chrome ou o Edge do computador, invisível e com um perfil temporário: não toca no navegador da pessoa. Se não achar, informe o caminho na variável `CHROME`. Rode um teste por vez e não monte de novo enquanto ele roda: com a máquina ocupada, uma foto pode pegar a tela no meio da transição.

## Ler as falhas

| Falha | O que costuma ser |
|---|---|
| o cenário para no meio | seletor errado em `guia`, alvo coberto, ou o caminho depende do que foi feito antes: use `estado` |
| coberto por outro elemento | rodapé, teclado ou aviso por cima do botão. A pessoa também não consegue tocar |
| texto cortado ou quebrado | texto mais longo no outro idioma, ou valor maior. Teste o maior valor que a regra permite |
| toque sem efeito | ação vazia, ou que só funciona em certa condição. Condição legítima: `aria-disabled="true"`. Opção já escolhida: `aria-pressed` ou `aria-selected` |
| botão sem ação | `data-a` que não existe em `A`, ou `<button>` sem `data-a`. Fora do protótipo, `data-a="nd"` |
| desistir durante o carregamento ainda conclui | `later()` ou `setTimeout` no lugar de `gira()` |
| voltar cai em tela já enviada | abra o sucesso com `pushFim` |
| toque duplo mudou algo | ação com efeito sem `gira()` nem `trancar()` |
| recarregar mudou a tela | valor que não é dado simples em `S` ou `s.p` |
| sem tradução | falta em `en({…})` ou `traduz('es',{…})` |
| nenhum toque abre a tela | tela órfã, ou que só abre com um dado específico: crie um cenário com `estado` |
| ligação levou a outra tela | destino errado, ou duas telas do Figma que são a mesma no protótipo: diferencie por parâmetro em `src/figma.js` |
| no lugar do Figma não há nada para tocar | a peça mudou de posição ou de tamanho. Compare as telas antes |

`VER` pede olhar, não correção automática. Nome próprio é igual nos dois idiomas. Uma ligação que você mudou de propósito ganha motivo em `ligaFora({'2>9':'motivo'})`, e uma tela que ficou de fora, em `doFigma({9:'motivo'})`.

No fim vem "Para contar na entrega": o que está diferente do Figma e o que foi criado. Se a lista parece curta, falta registrar. Registre cada coisa em um lugar só: número em `testes/regras.js`, com `noFigma`; texto e desenho na tabela de `MAPA.md`.

O passeio por todos os botões parte do estado inicial e das telas do Figma, toca até três itens de cada lista e não digita. Ele tem limite de tempo, e avisa quando para nele.

Não afrouxe o teste para passar. Se a falha é um engano dele, conserte a causa do engano.

## O que ele não vê

Abra `conferencia/folha-<idioma>.png` e `conferencia/figma.html` e, em tamanho real, as telas que mudaram:

1. Está igual ao Figma? Falta ou sobra algo, mesmo pequeno?
2. Os números batem entre as fotos: antes, total, depois?
3. A fonte é a da marca em todos os textos, sem negrito borrado?
4. Alinhamentos, respiros e quebras de linha estão limpos em todos os idiomas?
5. Algum aviso cobre o que a pessoa precisa ver?
6. Depois da ação, duas partes da tela se contradizem, como "nada foi enviado" ao lado de "Enviada"?

Sobram os gestos (arrastar listas, fechar a folha com o dedo) e a experiência em um celular de verdade. Use como quem nunca viu: volte, repita, toque no lugar errado. Diga na entrega o que não foi feito.

Ao corrigir um defeito que o teste não pegou, acrescente o teste junto.
