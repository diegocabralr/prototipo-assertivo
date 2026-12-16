# Conversa com IA

Crie o projeto com `--chat`. O kit traz a tela de conversa, a entrada de cada resposta, o histórico e a condução pelo texto. A aparência é neutra: ajuste `V.chat` e `chat.css` à referência.

## Sumário
1. A regra principal
2. Um cenário de chat
3. Ação com efeito
4. Continuar a conversa
5. Entrar no chat por outra tela
6. Cobrir as entradas
7. Ritmo da resposta
8. Conteúdo
9. Opções de `textosChat`

## A regra principal

**Quem conduz é o que a pessoa escreve.** Botões de sugestão no fim das respostas, filtros e grupos de perguntas prontas só entram se estiverem na referência. Um chat que só responde a botões não mostra a experiência de conversar, e é a primeira coisa que alguém testa digitando do próprio jeito.

## Um cenário de chat

```js
cena('c4',{
  grupo:'conta',l:'Maior gasto',
  q:'Qual foi meu maior gasto?',              // pergunta pronta, usada no painel
  gat:[/\bmaior (gasto|compra|despesa)\b/,/biggest (expense|purchase)/],   // testados sem acento e em minúsculas. Vence o casamento mais longo
  pistas:'maior:1 gasto:1 despesa:1',         // palavra:peso. A soma precisa chegar a 2 e só decide quando nenhum gatilho casou
  ini:i=>({v:'mes'}),                         // estado do componente. i = {orig (como a pessoa escreveu), txt (corrigido), liso (sem acento), ent, n}
  pensa:'Somando seus gastos…',
  fala:s=>t('Foi **{v}** no mercado.',{v:din(320)}),       // responde a pergunta na primeira frase
  card:s=>cab(t('Maiores gastos'),filtro('v',[['mes',t('Mês')],['ano',t('Ano')]],s.v))+…,
  toca:{v:(valor,x)=>x.up({v:valor})},        // toques do componente: data-a="cc" data-v="v:ano"
  prox:'Quer ver por categoria?',
  sim:'c5',                                   // para onde vai o "sim" quando prox é uma pergunta
  guia:['[data-v="v:ano"]'],                  // depois da resposta, o anel segue estes alvos
});
```

`x` traz `{k, s, info, el, up(mudança,{texto:true}), pergunta(id,texto), diz('nome',dado)}`. `oculto:true` tira do painel. `nu:true` põe o componente direto na conversa, sem card.

Um cenário com `q` começa no chat, com a pergunta digitada e o anel em enviar. Com `telas` também, começa nessas telas, e `guia` segue daí até dentro da conversa.

**`fala`, `card`, `prox` e `FALAS` são refeitos** ao recarregar, trocar o idioma e abrir do histórico. Se lerem `S` direto, a resposta de ontem muda com a ação de hoje. Guarde em `ini` uma cópia do que a resposta mostra e leia de `s`. Se a fala depende de algo que a pessoa muda no componente, escreva a fala para os dois estados.

**Coisas que a pessoa cita** (contas, produtos, contatos): registre em `ENTES['conta de luz']='luz'`. Um cenário com `ente:true` e `Q:e=>…` vale para qualquer uma e se repete sozinho em "e a de água?".

## Ação com efeito

É quando a conversa deixa de ser pergunta e card: reservar, pagar, enviar. O exemplo completo está em `c2` e `c3`, em `src/telas/exemplo.js`.

```js
const reserva=s=>{S.saldo-=s.v;S.reservas.push(s.id);};
cena('c2',{ …, ini:()=>({id:'sintra',v:640,feito:false}),
  card:s=>… + btn(s.feito?t('Reservado'):t('Reservar'),'cc','reserva','p',s.feito?'aria-disabled="true"':''),
  toca:{reserva:(v,x,b)=>gira(b,900,()=>{reserva(x.s);x.up({feito:true});x.diz('pronto',{saldo:S.saldo});})},
  apos:[[R_CONFIRMA,'c3',s=>!s.feito]],       // "pode reservar", por escrito, logo depois da oferta
  guia:['[data-v=reserva]'] });
FALAS.pronto=d=>`<p class="fal">${rico(t('Reservado. Você ainda tem **{v}**.',{v:din(d.saldo)}))}</p>`;      // x.diz: fala no mesmo turno
cena('c3',{oculto:true,
  faz:()=>{const k=turnoDe('c2');reserva(k.s);mudaTurno(k,{feito:true});},                       // muda os dados uma vez, no envio
  ini:()=>({saldo:S.saldo}), fala:s=>t('Reservado. Você ainda tem **{v}**.',{v:din(s.saldo)}) });
```

- Mude `S` em `toca` ou em `faz`, nunca em `fala` ou `card`, que rodam várias vezes.
- `R_CONFIRMA` só aceita a frase que inteira confirma. "E se eu reservar, quanto sobra?" não pode reservar nada: teste isso em `frases.txt`.
- Para revisar em outra tela e voltar: guarde o número do turno em `s.p` (`push('revisa',{n:x.k.n})`). Ao confirmar, `const k=CH.turnos.find(k=>k.n===tela().p.n)`, mude `S`, `mudaTurno(k,{feito:true})`, `pop()` e `diz(k,['pronto',{…}])`.

## Continuar a conversa

- `prox` que termina em pergunta e `sim:'id'`: "sim" leva ao próximo. Se a oferta é um botão, sem pergunta escrita, use `oferta:true` ou `apos`.
- `apos:[[/frase/,'id',s=>vale,'texto usado']]`: vale só logo depois daquele cenário, e vem antes de tudo. É o lugar de "e quanto custa?", "que dia?", "não reserva ainda".
- `espera:'id'`: o assistente fez uma pergunta aberta ("Conte o que aconteceu") e o próximo texto, se não for de outro cenário, é a resposta. Use `i.orig` para repetir as palavras da pessoa.
- `x.pergunta('id')` em um toque continua em outro cenário, e o anel vai junto.

## Entrar no chat por outra tela

- `data-a="abreChat" data-v="o"`: conversa nova, nascendo do botão.
- `data-a="abrePergunta" data-v="c3"` ou `"c3|Que encomenda chegou?"`: abre já perguntando. É o caso do card ou aviso da tela inicial.

## Cobrir as entradas

Para cada cenário, pense em seis jeitos de chegar e anote em `tools/frases.txt`:
1. a pergunta direta;
2. a curta ("gastos");
3. a indireta ("tô gastando demais?");
4. a continuação ("e mês passado?", "sim");
5. com erro de digitação;
6. no outro idioma.

Inclua também o que ele **não** sabe, com palavras parecidas com as dos cenários: `nao|regras do condomínio`. Testar só os acertos esconde o roubo de frase. Para recusar um assunto vizinho: `CENAS.nao.gat=[/\bcancel\w*/]`.

`node tools/frases.mjs` diz onde cada uma caiu e que palavras o corretor trocou. Troca errada ("noite" virando "noise") se resolve com `COMUNS.add('noite')`. Com `--respostas`, mostra o que o chat responderia: leia, porque "por que está caro?" pode cair no cenário certo e receber só o valor. Errou? Ajuste o gatilho e rode tudo de novo, porque gatilho novo costuma roubar frase de outro cenário. Pergunta indireta precisa de resposta própria na primeira frase: "é seguro?" não se responde com a cotação.

Fora do que o protótipo sabe, o melhor é dizer que não sabe e o que sabe fazer. Resposta errada com confiança derruba a demonstração.

## Ritmo da resposta

Pensando (1 s) → texto por palavras, com skeleton do componente → componente (0,4 s) → próximo passo. O skeleton é gerado do próprio componente, com a mesma altura, para a tela não pular. O painel tem "Rápido" para apresentar e "Real" para avaliar a experiência.

## Conteúdo

- Um componente por resposta, e no máximo uma leitura da IA sobre ele.
- A primeira frase responde. O card detalha.
- A IA não confirma nada sozinha: ação com efeito passa pela pessoa.
- Assunto sensível (dinheiro perdido, saúde, reclamação): ritmo mais calmo, sem exclamação, com saída para uma pessoa.

## Opções de `textosChat`

Em `projeto.json`:

| Chave | Para quê |
|---|---|
| `saudacao`, `vazio` | título da tela vazia e texto do campo |
| `sabe` | completa "Posso ajudar com…" nas respostas de oi e de não sei |
| `atalhos` | ids de cenários em botões na tela vazia. Só se a referência tiver |
| `falhas` | `true` põe no painel "Falha nos dados" e "Sem internet". Só se a pessoa for mostrar |
| `xVoltaAoInicio` | `true`: o primeiro X volta à tela vazia e o segundo sai. Sem isso, o X sai e a conversa fica no histórico |

Sem botão de enviar na referência, tire o `.env` de `V.chat`: o teclado desenhado tem a tecla "enviar", e o anel aponta para ela.
