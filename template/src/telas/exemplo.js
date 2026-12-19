/* EXEMPLO DA BASE: um mercado de bairro fictício que mostra as peças e os padrões do kit. Apague quando as telas do projeto entrarem.
   - Barra de abas (Início, Pedidos, Conta): cada aba é uma tela e trocar de aba não empilha.
   - Carregando e erro: carregamento('home',…) cria a opção no painel e comCarga() desenha o skeleton do próprio componente.
   - Questionário em etapas (Endereço): etapas(3,n) faz só o miolo trocar e a barra encher.
   - Folha com pergunta: principal embaixo, secundário em cima.
   - Personas em src/cen/personas.js; ligação com o Figma em src/figma.js. */
(()=>{ // escopo próprio: nada daqui vaza para o global. Ações e telas vão em V, A e M, que são globais
const abas=on=>nav([['aba','home','casa',t('Início')],['aba','pedidos','lista',t('Pedidos')],['aba','conta','pessoa',t('Conta')]],on);
A.aba=v=>{if(tela()?.n!==v)monta([[v]]);};
carregamento('home','Início · carregamento');

V.home=p=>`<div class="pg sy" style="padding-top:calc(var(--barra) + 16px)">
  <div class="cab"><h1 class="n24">${t('Mercado')}</h1>${PROJETO.chat?`<button class="ic" data-a="abreChat" data-v="o" aria-label="${t('Ajuda')}">${ic('brilho')}</button>`:''}</div>
  <p class="lab">${t('Saldo')} ${din(S.saldo)}</p>
  <div style="margin:16px 0 8px">${chips('categoria',[['',t('Tudo')],['Mercearia',t('Mercearia')],['Padaria',t('Padaria')]],p.cat||'')}</div>
  ${comCarga('home',()=>Object.entries(PRODUTOS).filter(([,x])=>!p.cat||x.cat===p.cat).map(([id,x])=>item({a:'abreProduto',v:id,esq:foto(id,40,x.n),ti:t(x.n),sub:t(x.cat)+' · '+x.un,dir:din(x.px)})).join(''),{alt:320})}
  </div>${abas('home')}`;
A.categoria=v=>muda({cat:v});
A.abreProduto=v=>push('produto',{id:v});

V.produto=p=>{const x=PRODUTOS[p.id];return `${topo(t(x.n))}<div class="pg sy"><div class="crt">${cab(t('Resumo'),tag(t(x.cat)))}<b class="n32">${din(x.px)}</b>${linha}
  <div class="kvs">${kv(t('Embalagem'),x.un)}${kv(t('Seu saldo'),din(S.saldo))}${kv(t('Pedidos feitos'),S.pedidos.filter(o=>o.prod===p.id).length)}</div>${fonte(t('Preço de hoje às {h}.',{h:PROJETO.hora}))}</div></div>${pe1(btn(t('Comprar'),'compra',p.id))}`;};
A.compra=id=>{const x=PRODUTOS[id];campo({ti:t('Quantas unidades?'),sub:t(x.n),rot:t('Quantidade'),val:1,tipo:'int',btn:t('Revisar'),ajuda:q=>t('Total de {v}',{v:din(q*x.px)}),vale:q=>q>0&&q*x.px<=S.saldo,ok:q=>later(()=>push('revisa',{id,q}),60)});};

V.revisa=p=>{const x=PRODUTOS[p.id],v=r2(x.px*p.q);return `${topo(t('Revisar pedido'))}<div class="pg sy"><div class="crt"><div class="kvs">${kv(t(x.n),t('{n} un.',{n:p.q}))}${kv(t('Total'),din(v))}${linha}${kv(t('Saldo depois'),din(S.saldo-v))}${kv(t('Entrega'),S.endereco?S.endereco.rua+', '+S.endereco.numero:t('Retirar na loja'))}</div></div></div>${pe1(btn(t('Confirmar'),'confirmaPedido'))}`;};
A.confirmaPedido=(v,b)=>{const p=tela().p;gira(b,900,()=>{compra(p.id,p.q);pop(2);aviso(t('Pedido confirmado.'));});};

V.pedidos=()=>`<div class="pg sy" style="padding-top:calc(var(--barra) + 16px)"><h1 class="n24">${t('Pedidos')}</h1>
  ${S.pedidos.length?`<p class="lab">${t('Total gasto: {v}',{v:din(gasto())})}</p>`+S.pedidos.map(o=>item({a:'abreProduto',v:o.prod,esq:foto(o.prod,40,PRODUTOS[o.prod].n),ti:t(PRODUTOS[o.prod].n),sub:o.dia==='hoje'?t('hoje'):o.dia,dir:din(totalPedido(o)),sub2:t('{n} un.',{n:o.q})})).join('')
  :`<div class="erb" style="margin-top:24px"><b>${t('Nenhum pedido ainda')}</b><small>${t('O que você comprar aparece aqui.')}</small>${btn(t('Ver produtos'),'aba','home','s')}</div>`}
  </div>${abas('pedidos')}`;

V.conta=()=>`<div class="pg sy" style="padding-top:calc(var(--barra) + 16px)"><h1 class="n24">${esc(S.nome)}</h1><p class="lab">${EXEMPLO.email}</p>
  <h3 class="st">${t('Entrega')}</h3>${item({a:'abreEndereco',ti:S.endereco?`${S.endereco.rua}, ${S.endereco.numero}`:t('Cadastrar endereço'),sub:S.endereco?(S.endereco.complemento||'')+' · '+S.endereco.cep:t('Leva três passos'),dir:ic('seta-direita')})}
  <h3 class="st">${t('Histórico')}</h3>${item({a:'apagaHistorico',ti:t('Apagar histórico de pedidos'),sub:t('{n} pedidos',{n:S.pedidos.length}),dir:ic('lixeira')})}
  </div>${abas('conta')}`;
A.apagaHistorico=()=>SH?0:S.pedidos.length?pergunta({ti:t('Apagar o histórico?'),sub:t('Os {n} pedidos somem desta lista. O saldo não muda.',{n:S.pedidos.length}),nao:[t('Manter')],sim:[t('Apagar'),'confirmaApagar'],perigo:true}):aviso(t('Não há pedidos para apagar.'));
A.confirmaApagar=()=>{if(!S.pedidos.length)return;S.pedidos=[];closeSheet(()=>{tudo();aviso(t('Histórico apagado.'));});};

/* Questionário em etapas: as três telas têm etapas(3,n) logo depois do topo, então só o miolo troca */
const passo=(n,ti,corpo,acao)=>`${topo(t('Endereço'))}${etapas(3,n)}<div class="pg sy"><h2 class="n24">${ti}</h2>${corpo}</div>${pe1(btn(t(n<3?'Continuar':'Salvar endereço'),acao))}`;
const campoNum=(nome,rot,v,ph)=>`<div class="box"><label for="c-${nome}">${rot}</label><input id="c-${nome}" data-campo="${nome}" data-teclado="num" inputmode="numeric" value="${esc(v||'')}" placeholder="${esc(ph)}" autocomplete="off"></div>`;
A.abreEndereco=()=>push('endCep',{cep:S.endereco?.cep||''});
V.endCep=p=>passo(1,t('Qual é o CEP?'),campoNum('cep',t('CEP'),p.cep,'00000-000'),'endCepOk');
A.endCepOk=()=>{const c=tela().p.cep;if(!cepOk(c))return aviso(t('Digite os 8 números do CEP.'));push('endNumero',{cep:c,rua:ruaDoCep(c)});};
V.endNumero=p=>passo(2,t('Qual é o número?'),`<p class="lab">${esc(p.rua)} · ${esc(p.cep)}</p>${campoNum('numero',t('Número'),p.numero,'123')}${entrada('complemento',t('Complemento (opcional)'),p.complemento||'',t('Apto, bloco'))}`,'endNumeroOk');
A.endNumeroOk=()=>{const p=tela().p;if(!String(p.numero||'').trim())return aviso(t('Digite o número.'));push('endConfere',{...p});};
V.endConfere=p=>passo(3,t('Confira o endereço'),`<div class="crt"><div class="kvs">${kv(t('Rua'),esc(p.rua))}${kv(t('Número'),esc(p.numero))}${kv(t('Complemento'),esc(p.complemento||'—'))}${kv(t('CEP'),esc(p.cep))}</div></div>`,'endSalva');
A.endSalva=(v,b)=>{const p=tela().p;gira(b,700,()=>{S.endereco={rua:p.rua,numero:p.numero,complemento:p.complemento||'',cep:p.cep};pop(3);aviso(t('Endereço salvo.'));});};

cena('01',{grupo:'exemplo',l:'Comprar um produto',d:'Da lista à confirmação',telas:[['home']],estado:S=>{S.saldo=250;},
  guia:['[data-a=abreProduto][data-v=queijo]','[data-a=compra]','[data-a=cpOk]','[data-a=confirmaPedido]']});
cena('02',{grupo:'exemplo',l:'Filtrar a lista',d:'Só o que é da padaria',telas:[['home']],guia:['[data-a=categoria][data-v=Padaria]','[data-a=abreProduto]']});
cena('03',{grupo:'conta',l:'Cadastrar o endereço',d:'Três etapas: CEP, número e conferência',telas:[['conta']],estado:S=>{S.endereco=null;},
  guia:['[data-a=abreEndereco]','[data-campo=cep]','[data-a=endCepOk]','[data-campo=numero]','[data-a=endNumeroOk]','[data-a=endSalva]']});
cena('04',{grupo:'conta',l:'Apagar o histórico',d:'Pergunta em folha antes de apagar',telas:[['conta']],estado:S=>{S.pedidos=estado0().pedidos;},guia:['[data-a=apagaHistorico]','[data-a=confirmaApagar]']});
cena('05',{grupo:'exemplo',l:'Ver os pedidos',d:'Pela barra de abas',telas:[['home']],guia:['[data-a=aba][data-v=pedidos]']});
if(typeof CHAT!=='undefined')cena('c1',{grupo:'conversa',l:'Gastos do mês',q:'Quanto gastei este mês?',gat:[/\bgast(ei|o|os|ando)\b/,/\bpaguei\b/,/spen[dt]/],pistas:'gastos:3 total:1 despesa:3 fatura:2',
  ini:()=>({v:'pedido'}),fala:()=>t('Você gastou **{v}** em {n} pedidos neste mês.',{v:din(gasto()),n:S.pedidos.length}),
  card:s=>{const L=s.v==='pedido'?S.pedidos.map(o=>[t(PRODUTOS[o.prod].n),totalPedido(o)]):Object.entries(S.pedidos.reduce((a,o)=>{const c=PRODUTOS[o.prod].cat;a[c]=(a[c]||0)+totalPedido(o);return a;},{})).map(([c,v])=>[t(c),v]);
    return cab(t('Gastos'),filtro('visao',[['pedido',t('Pedido')],['cat',t('Categoria')]],s.v))+`<div class="kvs">${L.map(([l,v])=>kv(l,din(v))).join('')}${linha}${kv(t('Total'),din(gasto()))}</div>`+fonte(t('Pedidos confirmados em junho.'));},
  toca:{visao:(v,x)=>x.up({v})},guia:['[data-v="visao:cat"]']});
// Ação com efeito dentro do chat: o botão do componente, ou "pode confirmar" por escrito, faz o pedido
if(typeof CHAT!=='undefined'){
  const repete=s=>compra(s.prod,s.q);
  cena('c2',{grupo:'conversa',l:'Repetir o último pedido',q:'Repete meu último pedido',gat:[/\brepet\w+/,/\b(o )?mesmo( pedido)?( de novo)?$/,/\breorder\b/,/\brepeat\b/],pistas:'repetir:3 pedido:1',
    estado:S=>{Object.assign(S,estado0());},
    ini:()=>{const o=S.pedidos[0];return{prod:o.prod,q:o.q,v:totalPedido(o),saldo:S.saldo,feito:false};},     // cópia do momento: reler S aqui embaixo mudaria o passado
    fala:'Este foi o seu último pedido.',
    card:s=>cab(t('Repetir pedido'))+`<div class="kvs">${kv(t(PRODUTOS[s.prod].n),t('{n} un.',{n:s.q}))}${kv(t('Total'),din(s.v))}${linha}${kv(t('Saldo depois'),din(s.saldo-s.v))}</div>`+btn(s.feito?t('Pedido feito'):t('Confirmar'),'cc','confirma','p',s.feito?'aria-disabled="true"':''),
    toca:{confirma:(v,x,b)=>gira(b,900,()=>{repete(x.s);x.up({feito:true});x.diz('repetido',{saldo:S.saldo});})},
    apos:[[R_CONFIRMA,'c3',s=>!s.feito]],guia:['[data-v=confirma]']});
  FALAS.repetido=d=>`<p class="fal">${rico(t('Pedido feito. Seu saldo agora é **{v}**.',{v:din(d.saldo)}))}</p>`;
  cena('c3',{oculto:true,faz:()=>{const k=turnoDe('c2');repete(k.s);mudaTurno(k,{feito:true});},ini:()=>({saldo:S.saldo}),fala:s=>t('Pedido feito. Seu saldo agora é **{v}**.',{v:din(s.saldo)})});
  CENAS.nao.gat=[/\bcancel\w*/];                                        // assunto parecido que ele não faz: melhor dizer que não sabe
}
en({'Repetir o último pedido':'Reorder','Repete meu último pedido':'Repeat my last order','Este foi o seu último pedido.':'This was your last order.','{n} un.':'Qty {n}','Repetir pedido':'Reorder','Pedido feito':'Order placed','Pedido feito. Seu saldo agora é **{v}**.':'Order placed. Your balance is now **{v}**.'});
en({'Mercado':'Market','Saldo':'Balance','Tudo':'All','Mercearia':'Grocery','Padaria':'Bakery','Café em grãos':'Coffee beans','Pão de fermentação':'Sourdough bread','Queijo da serra':'Mountain cheese','Croissant':'Croissant','Azeite extravirgem':'Extra virgin olive oil','Bolo de laranja':'Orange cake','Pedidos':'Orders','Início':'Home','Conta':'Account','Ajuda':'Help','Resumo':'Summary','Embalagem':'Package','Seu saldo':'Your balance','Pedidos feitos':'Orders placed','Preço de hoje às {h}.':'Price today at {h}.','Comprar':'Buy','Quantas unidades?':'How many?','Quantidade':'Quantity','Revisar':'Review','Total de {v}':'Total of {v}','Revisar pedido':'Review order','Total':'Total','Saldo depois':'Balance after','Entrega':'Delivery','Retirar na loja':'Pick up in store','hoje':'today','Pedido confirmado.':'Order confirmed.',
'Total gasto: {v}':'Total spent: {v}','Nenhum pedido ainda':'No orders yet','O que você comprar aparece aqui.':'What you buy shows up here.','Ver produtos':'See products','Cadastrar endereço':'Add address','Leva três passos':'Takes three steps','Histórico':'History','Apagar histórico de pedidos':'Clear order history','{n} pedidos':'{n} orders','Apagar o histórico?':'Clear the history?','Os {n} pedidos somem desta lista. O saldo não muda.':'The {n} orders leave this list. Your balance stays the same.','Manter':'Keep','Apagar':'Clear','Não há pedidos para apagar.':'There are no orders to clear.','Histórico apagado.':'History cleared.',
'Endereço':'Address','Continuar':'Continue','Salvar endereço':'Save address','Qual é o CEP?':'What is the ZIP code?','CEP':'ZIP code','Digite os 8 números do CEP.':'Type the 8 digits of the ZIP code.','Qual é o número?':'What is the number?','Número':'Number','Complemento (opcional)':'Unit (optional)','Apto, bloco':'Apt, block','Digite o número.':'Type the number.','Confira o endereço':'Check the address','Rua':'Street','Complemento':'Unit','Endereço salvo.':'Address saved.',
'Exemplos da base':'Starter examples','Conta e endereço':'Account and address','Conversa':'Conversation','Comprar um produto':'Buy a product','Da lista à confirmação':'From the list to the confirmation','Filtrar a lista':'Filter the list','Só o que é da padaria':'Bakery items only','Cadastrar o endereço':'Add the address','Três etapas: CEP, número e conferência':'Three steps: ZIP, number and review','Apagar o histórico':'Clear the history','Pergunta em folha antes de apagar':'Sheet question before clearing','Ver os pedidos':'See the orders','Pela barra de abas':'From the tab bar','Início · carregamento':'Home · loading',
'Gastos do mês':'Spending this month','Quanto gastei este mês?':'How much did I spend this month?','Você gastou **{v}** em {n} pedidos neste mês.':'You spent **{v}** on {n} orders this month.','Gastos':'Spending','Pedido':'Order','Categoria':'Category','Pedidos confirmados em junho.':'Orders confirmed in June.','seus pedidos e gastos':'your orders and spending',
'Repetir o último pedido':'Reorder','Repete meu último pedido':'Repeat my last order','Este foi o seu último pedido.':'This was your last order.','{n} un.':'Qty {n}','Repetir pedido':'Reorder','Pedido feito':'Order placed','Pedido feito. Seu saldo agora é **{v}**.':'Order placed. Your balance is now **{v}**.'});
})();
