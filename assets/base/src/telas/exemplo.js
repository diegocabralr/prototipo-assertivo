/* EXEMPLO DA BASE: três telas que mostram as peças e os movimentos. Apague quando as telas do projeto entrarem. */
{
V.home=p=>`<div class="pg sy" style="padding-top:calc(var(--barra) + 16px)"><h1 class="n24">${t('Loja')}</h1><p class="lab">${t('Saldo')} ${din(S.saldo)}</p>
  <div style="margin:16px 0 8px">${chips('categoria',[['',t('Tudo')],['Mercearia',t('Mercearia')],['Padaria',t('Padaria')]],p.cat||'')}</div>
  ${Object.entries(PRODUTOS).filter(([,x])=>!p.cat||x.cat===p.cat).map(([id,x])=>item({a:'abreProduto',v:id,esq:foto(id,40,x.n),ti:t(x.n),sub:t(x.cat),dir:din(x.px)})).join('')}
  <h3 class="st">${t('Pedidos')}</h3>${S.pedidos.map(o=>item({a:'abreProduto',v:o.prod,ti:t(PRODUTOS[o.prod].n),sub:o.dia==='hoje'?t('hoje'):o.dia,dir:din(totalPedido(o)),sub2:t('{n} un.',{n:o.q})})).join('')}</div>
  ${nav([['nd','',  'casa',t('Início')],['nd','2','lista',t('Pedidos')],[PROJETO.chat?'abreChat':'nd','o','brilho',t('Ajuda')]],'')}`;
A.categoria=v=>muda({cat:v});
A.abreProduto=v=>push('produto',{id:v});

V.produto=p=>{const x=PRODUTOS[p.id];return `${topo(t(x.n))}<div class="pg sy"><div class="crt">${cab(t('Resumo'),tag(t(x.cat)))}<b class="n32">${din(x.px)}</b>${linha}
  <div class="kvs">${kv(t('Seu saldo'),din(S.saldo))}${kv(t('Pedidos feitos'),S.pedidos.filter(o=>o.prod===p.id).length)}</div>${fonte(t('Preço de hoje às {h}.',{h:PROJETO.hora}))}</div></div>${pe1(btn(t('Comprar'),'compra',p.id))}`;};
A.compra=id=>{const x=PRODUTOS[id];campo({ti:t('Quantas unidades?'),sub:t(x.n),rot:t('Quantidade'),val:1,tipo:'int',btn:t('Revisar'),ajuda:q=>t('Total de {v}',{v:din(q*x.px)}),vale:q=>q>0&&q*x.px<=S.saldo,ok:q=>later(()=>push('revisa',{id,q}),60)});};

V.revisa=p=>{const x=PRODUTOS[p.id],v=x.px*p.q;return `${topo(t('Revisar pedido'))}<div class="pg sy"><div class="crt"><div class="kvs">${kv(t(x.n),t('{n} un.',{n:p.q}))}${kv(t('Total'),din(v))}${linha}${kv(t('Saldo depois'),din(S.saldo-v))}</div></div></div>${pe1(btn(t('Confirmar'),'confirmaPedido'))}`;};
A.confirmaPedido=(v,b)=>{const p=tela().p;gira(b,900,()=>{compra(p.id,p.q);pop(2);aviso(t('Pedido confirmado.'));});};

cena('01',{grupo:'exemplo',l:'Comprar um produto',d:'Da lista à confirmação',telas:[['home']],estado:S=>{S.saldo=250;},
  guia:['[data-a=abreProduto][data-v=queijo]','[data-a=compra]','[data-a=cpOk]','[data-a=confirmaPedido]']});
cena('02',{grupo:'exemplo',l:'Filtrar a lista',d:'Só o que é da padaria',telas:[['home']],guia:['[data-a=categoria][data-v=Padaria]','[data-a=abreProduto]']});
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
en({'Loja':'Store','Saldo':'Balance','Tudo':'All','Mercearia':'Grocery','Padaria':'Bakery','Café em grãos':'Coffee beans','Pão de fermentação':'Sourdough bread','Queijo da serra':'Mountain cheese','Pedidos':'Orders','Início':'Home','Ajuda':'Help','Resumo':'Summary','Seu saldo':'Your balance','Pedidos feitos':'Orders placed','Preço de hoje às {h}.':'Price today at {h}.','Comprar':'Buy','Quantas unidades?':'How many?','Quantidade':'Quantity','Revisar':'Review','Total de {v}':'Total of {v}','Revisar pedido':'Review order','Total':'Total','Saldo depois':'Balance after','hoje':'today','Pedido confirmado.':'Order confirmed.','Exemplos da base':'Starter examples','Conversa':'Conversation','Comprar um produto':'Buy a product','Da lista à confirmação':'From the list to the confirmation','Filtrar a lista':'Filter the list','Só o que é da padaria':'Bakery items only',
'Gastos do mês':'Spending this month','Quanto gastei este mês?':'How much did I spend this month?','Você gastou **{v}** em {n} pedidos neste mês.':'You spent **{v}** on {n} orders this month.','Gastos':'Spending','Pedido':'Order','Categoria':'Category','Pedidos confirmados em junho.':'Orders confirmed in June.','seus pedidos e gastos':'your orders and spending'});
}
