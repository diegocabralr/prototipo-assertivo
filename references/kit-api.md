# Como fazer telas e cenários

Um único `index.html`, montado a partir de `src/`. JavaScript puro, sem biblioteca. Rode os comandos na pasta do projeto.

## Sumário
1. Arquivos
2. Uma tela
3. Um cenário
4. Ligar ao Figma
5. Peças
6. Ações, folhas, avisos e teclado
7. Dados e memória
8. Cores, fonte, ícones e imagens
9. Idiomas e moeda
10. Montar, fotografar e conferir

## 1. Arquivos

Ajustar a aparência é esperado: `style.css`, `pecas.js` e, no chat, `V.chat` e `chat.css` nascem neutros e devem ficar iguais ao Figma. O comportamento (motor, guia, memória, resto do chat) já foi testado. Se precisar mudar, anote em `MAPA.md`.

```
projeto.json      nome, tela, tela inicial (inicio), aparelho, tema, cores, fonte, idiomas, moeda, grupos do painel
MAPA.md           o que foi decidido neste projeto
figma/            mapa.txt (telas e ligações), relatorio.md (gerado), telas/*.png
src/dados.js      dados fictícios e regras. Origem única dos números
src/telas/*.js    telas do app, com .css ao lado se precisar
src/cen/*.js      cenários
src/figma.js      onde cada tela do Figma está no protótipo
src/style.css, src/pecas.js      aparência, idioma, formatos e peças
src/chat.js, chat.css, conduz.js conversa (só em projetos com chat)
src/motor.js      escala, dedo, arraste, pilha de telas, folhas, avisos, teclado
src/guia.js       painel e anel guia
src/memoria.js    o que fica salvo no navegador
testes/regras.js  testes das contas e dos limites
img/ src/icones/ src/fontes/ referencias/
```

Envolva cada arquivo de `telas` e `cen` em `{ … }` para as constantes não colidirem com as de outro arquivo. O que outro arquivo precisa ver vai em `dados.js`. Prefixe o CSS com o nome da tela: `.pag-valor`. Em `dados.js`, evite os nomes que o kit já usa: `t`, `en`, `falta`, `num`, `din`, `pct`, `cor`, `tag`, `item`, `cab`, `kv`, `linha`, `fonte`, `foto`, `barra`, `topo`, `nav`, `btn`, `cena`, `tela`, `copia`.

## 2. Uma tela

```js
{
V.revisar=p=>`${topo(t('Revisar'))}
  <div class="pg sy">
    <div class="crt">${cab(t('Resumo'))}<div class="kvs">${kv(t('Valor'),din(p.v))}${kv(t('Saldo depois'),din(S.saldo-p.v))}</div></div>
  </div>
  ${pe1(btn(t('Confirmar'),'confirmar'))}`;
M.revisar=s=>{ /* opcional: liga eventos depois de desenhar. Use $('…',s.el) */ };
A.confirmar=(valor,botao)=>{const p=tela().p;gira(botao,900,()=>{paga(p.v);pop(2);aviso(t('Pronto.'));});};
}
```

- `V.nome=(p,s)=>html` desenha. `p` é o estado da tela: guarde nele só dados simples, porque é salvo.
- `push('revisar',{v:50})` abre pelo lado. `push('ajuda',{},'y')` sobe, para uma tarefa à parte. `push('chat',{},'o',botao)` nasce em círculo do botão tocado.
- Voltar é `data-a="back"` (o `topo` já traz) ou `pop()`. `pop(2)` volta duas.
- `pushFim('sucesso',{id})` abre a tela de conclusão e tira da pilha os formulários já enviados: voltar dela cai no início. Com `pushFim(nome,p,'y',2)`, preserva as duas primeiras telas.
- `muda({aba:'fotos'})` altera o estado da tela aberta e redesenha, mantendo a rolagem. `tudo()` redesenha todas as telas abertas.
- Estrutura: `.pg.sy` é a área que rola, já com espaço para o topo e o rodapé. `.sy` rola na vertical e `.sx` na horizontal, com arraste do mouse e inércia. O que fica preso no pé (`pe1`, `nav`) tem `data-rodape`, e o aviso aparece acima dele. Altura da barra de status: `var(--barra)`.

**Barra de abas:** cada aba é uma tela, e trocar de aba não empilha: `nav([['aba','home','casa',t('Início')],['aba','pedidos','lista',t('Pedidos')]],'home')` com `A.aba=v=>monta([[v]])`.

Duas telas do Figma que são estados da mesma tela viram uma tela com parâmetro (`{aba}`, `{vazio:true}`), e não duas funções.

## 3. Um cenário

```js
cena('03',{
  grupo:'pagar',                       // um dos grupos de projeto.json
  l:'Pagar uma conta',                 // nome no painel
  d:'Do código ao comprovante',        // o que mostra
  telas:[['home'],['pagar',{v:0}]],    // pilha de onde começa, ou função que a devolve. Sem isso, começa na tela inicial
  estado:S=>{S.saldo=500;},            // deixa os dados como o cenário precisa. Só em cenário que muda dados: em consulta, apagaria o que a pessoa acabou de fazer
  guia:['[data-a=valor]','[data-a=cpOk]','[data-a=confirmar]'],   // alvos do anel, na ordem dos toques
});
```

O anel contorna o alvo e o toque leva ao próximo. Use seletores por ação e valor (`[data-a=abre][data-v=luz]`), não por posição nem por texto: texto muda com o idioma. Aspas em volta do valor são opcionais. O teste segue esse mesmo caminho, então um cenário sem `guia` quase não é testado. O anel também alcança folha, teclado e botão de aviso.

Opções extras no painel: `opcao('conexao','Conexão',[['normal','Normal'],['falha','Falha']])` e leia `CFG.conexao`. É o lugar de estados alternativos como erro, vazio, cliente novo. Inclua só os que a pessoa vai querer mostrar.

## 4. Ligar ao Figma

Em `src/figma.js` (criado por `node tools/mapa.mjs`), diga onde está cada tela de `figma/mapa.txt`. É o que permite comparar e testar todas as ligações:

```js
doFigma({
  1:['home'],                                                     // aberta sobre a tela inicial
  2:['evento',{id:'show'}],                                       // com parâmetros: estado, aba, item
  3:{telas:[['home'],['evento',{id:'show'}]],faz:()=>A.datas('show')},   // folha, aviso ou estado que depende de um toque
  4:[['home'],['evento',{id:'show'}],['pagar',{id:'show',q:1}]],  // pilha inteira, quando a volta importa
  5:{telas:[['home']],estado:S=>{S.ingressos=[];}},               // dados que aquela tela precisa
  6:[['pedidos']],                                                // outra aba: a lista de telas vale como está, sem a inicial por baixo
  9:'tela antiga, trocada pela 4',                                // de fora, com o motivo
});
ligaFora({'2>9':'agora leva à revisão'});                         // ligação que mudou de propósito
```

## 5. Peças

Todas devolvem HTML. Elas são neutras de propósito: ajuste `style.css` ao Figma uma vez, e não tela por tela.

| Peça | Uso |
|---|---|
| `topo(titulo,direita)` | cabeçalho com voltar |
| `pe1(html)`, `nav([[acao,valor,icone,rotulo]],ativo)` | rodapé com botões, barra de abas |
| `btn(rotulo,acao,valor,tipo)` | botão de 48 px. Tipo: `'p'` principal, `'s'` secundário, `'q'` neutro. Ele corta o que passa da borda, por causa do efeito do toque: em um botão menor que 44 px, use `overflow:visible` para o `::after` valer |
| `chips(acao,[[valor,rotulo]],ativo)` | filtro em linha |
| `item({a,v,esq,ti,sub,dir,sub2})` | linha de lista tocável |
| `cab(titulo,direita)`, `kv(rotulo,valor)`, `linha`, `tag(texto,cor)`, `fonte(texto)` | conteúdo de card. Cor da etiqueta: `'g'`, `'r'`, `'b'` ou `'y'` |
| `barra(0.6)`, `barra(0.6,'p')` | parte de um total, fina e discreta; `'p'` usa a cor principal |
| `foto(nome,tamanho,reserva)` | imagem redonda de `img/` ou a inicial |
| `entrada(nome,rotulo,valor,dica)` | campo de texto. O digitado fica em `s.p[nome]` |
| `ic(nome,classe,tamanho)` | ícone |
| `traco(pontos)`, `curva(pontos)` | caminho para gráfico em SVG |
| `odo(el,texto)`, `tween(de,ate,ms,f)` | número que gira, valor que anima |
| `rolaX`, `pagina`, `centra` | carrossel (ver comentários em `motor.js`) |

Classes: `.crt` card, `.kvs` grupo de linhas, `.n32 .n24` números grandes, `.lab .mut .s12` texto de apoio, `.up .dn` positivo e negativo, `.sw` chave, `h3.st` título de seção.

## 6. Ações, folhas, avisos e teclado

- `data-a="nome" data-v="valor"` chama `A.nome(valor,botao,evento)`.
- O que aparece no Figma e não faz parte do protótipo leva `data-a="nd"`: o toque avisa, em vez de parecer quebrado.
- `sheet(html)` abre uma folha de baixo e `closeSheet(()=>…)` fecha e continua. Para abrir outra tela a partir dela, feche antes. `sheet(html,{x:1})` mostra o X flutuando acima da folha. Para trocar o conteúdo sem fechar, `sheet(html,{troca:1})`.
- Folha com abas ou etapas: guarde o estado na tela que está por baixo, com `muda({aba:'preco'})`. Assim ele sobrevive a recarregar, e o teste do Figma sabe em qual estado a folha está.
- Botão feito para ser tocado várias vezes, como mais e menos, leva `data-repete`. Sem isso, o teste de toque duplo avisa à toa.
- `campo({ti,sub,rot,val,tipo:'money'|'int',btn,ajuda:v=>'',vale:v=>true,ok:v=>{}})` é a folha com valor e teclado numérico. O botão é `[data-a=cpOk]`.
- `aviso('Pagamento enviado.')` confirma no pé da tela. `{err:1}` para falha e `{act,v,rot}` para um botão. Trocar de tela fecha o aviso, então chame depois de `push` ou `pop`.
- `gira(botao,900,()=>{…})` mostra o botão trabalhando antes de concluir, e não conclui se a pessoa fechar ou voltar no meio. Se o botão continua na tela, `parou(botao)`.
- `later(f,ms)` espera. `cada(ms,f)` repete, para valor que anda sozinho.
- O teclado de texto abre sozinho ao focar qualquer `input` ou `textarea`. O teclado do computador também funciona.

## 7. Dados e memória

`estado0()` em `dados.js` devolve o estado inicial e `S` é o estado atual. Ele é salvo sozinho, junto com as telas abertas: recarregar volta para o mesmo lugar, e "Recomeçar" apaga.

- Só dados simples em `S` e em `s.p`: texto, número, sim/não, listas, objetos. Função, elemento, `Date`, `Set` e `Map` não voltam.
- Em `s.p`, guarde o id (`{id:7}`), não o objeto: depois de recarregar, o objeto seria uma cópia.
- Guarde o dado, não o texto traduzido: `'hoje'` em `S` e `t('hoje')` na hora de mostrar.
- Conta com dinheiro passa por `r2`. A regra fica em uma função de `dados.js`, e o teste dela em `testes/regras.js`: `igual('o quê',valor,esperado)`, e `noFigma('onde',valorNoFigma,valorCalculado)` para cada número que aparece nas telas.
- Mudou o formato de `S`? Suba `MEM` em `memoria.js` para quem tem dados antigos recomeçar.

## 8. Cores, fonte, ícones e imagens

`projeto.json`:
```json
"aparelho": "iphone",
"tema": "claro",
"fonte": { "familia": "Marca", "forte": 600, "arquivos": { "400": "src/fontes/Marca-Regular.otf", "600": "src/fontes/Marca-SemiBold.otf" } },
"cores": { "pri": "#0A5CFF", "sobre-pri": "#FFFFFF", "card": "#F3F4F2" }
```
Cores: `bg card pri sobre-pri txt lab hint mut gr rd st`, `ln` na linha divisória, `pri2` no fundo do botão secundário, `w12` nos fundos neutros, e `av av-txt` no aviso. Nas telas, use `var(--pri)`, nunca o código da cor. Se a cor principal for clara demais para virar texto, o kit usa a cor do texto no lugar; para escolher outra, defina `pri-txt`. `forte` é o peso dos títulos e botões: declare só pesos que têm arquivo, senão o navegador imita o negrito. `aparelho`: `iphone`, `android` ou `nenhum` (tela sem moldura nem barra de status).

Ícones: `src/icones/pagar.svg` vira `ic('pagar')`. Se tiver uma cor só, acompanha a cor do texto. Com o mesmo nome de um da base, o do projeto vence. Nomes da base: as chaves de `src/icones.json`.

Imagens: `img/ana.webp` vira `IMG.ana` e `foto('ana')`. Use WebP no tamanho em que aparece, vezes dois. Tudo entra no arquivo final, e nada é carregado de fora.

## 9. Idiomas e moeda

Os textos são escritos no primeiro idioma de `"idiomas":["pt","en","es"]`, e todo texto passa por `t('texto')`. Registre a tradução no mesmo arquivo: `en({'Pagar':'Pay'})` e, para os outros, `traduz('es',{'Pagar':'Pagar'})`. Valores entram com variável: `t('Total de {v}',{v:din(x)})`, nunca somando pedaços, porque a ordem muda de um idioma para outro. Chame `t()` sempre dentro de uma função: solto no arquivo, ele roda antes de o idioma ser escolhido. O teste lista o que faltou.

- `"abre":"en"` diz em que idioma ele começa. `"nomes":{"en":"Checkout"}` traduz o nome do projeto.
- O painel e os avisos do kit já vêm em português, inglês e espanhol. Para outro idioma, o teste lista os textos que faltam.
- `"moeda":"BRL"` segue o código da moeda. Os formatos acompanham o idioma aberto: `din(v)` R$ 1.445,00 ou R$1,445.00 · `sdin(v)` com sinal · `num(v,casas)` · `pct(v)` · `spct(v)`. Para manter um formato só, `"formatos":{"en":"pt-BR"}`.

## 10. Montar, fotografar e conferir

```
node tools/montar.mjs                  monta index.html e site/index.html
node tools/montar.mjs pagar home       monta só esses arquivos em tmp/pagar-home.html
node tools/figma.mjs telas 1,2         compara essas telas com o Figma. Sem números, todas, e também as ligações
node tools/foto.mjs fotos "01/2;foto:a;tap:[data-a=back];tudo:b;figma:3;foto:c"     o roteiro está explicado no topo do arquivo
node tools/foto.mjs fotos --roteiro passos.txt                       um passo por linha: use quando houver aspas, ";" ou "$"
node tools/medir.mjs referencias/a.png                               cores, posições e, com --texto, o tamanho da letra
node tools/comparar.mjs referencias/a.png fotos/a.png fotos/ab.png   duas imagens lado a lado, com as diferenças
node tools/regras.mjs                  testa as contas
node tools/conferir.mjs                tudo, com toques reais. Com um endereço, testa a versão publicada
node tools/servir.mjs 4180             abre em http://localhost:4180
```

Na montagem parcial, as telas citadas que ficaram de fora geram aviso. Inclua na lista a tela inicial e as que o cenário usa.
