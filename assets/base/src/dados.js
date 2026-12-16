/* Dados fictícios do projeto. Fonte única: todo número que aparece na tela sai daqui ou é calculado daqui, nunca é escrito de novo.
   EXEMPLO DA BASE: troque pelos dados do projeto. */
const PRODUTOS={                                                     // catálogo: não muda durante o uso
  cafe:{n:'Café em grãos',px:42.90,cat:'Mercearia'},
  pao:{n:'Pão de fermentação',px:18.50,cat:'Padaria'},
  queijo:{n:'Queijo da serra',px:36.00,cat:'Mercearia'},
};
// S é o que a pessoa muda usando o protótipo. É salvo no navegador: só dados simples
const estado0=()=>({saldo:250,pedidos:[{id:1,prod:'cafe',q:2,dia:'3 jun'},{id:2,prod:'pao',q:1,dia:'9 jun'}]});
let S=estado0();
const totalPedido=p=>r2(PRODUTOS[p.prod].px*p.q);
const gasto=()=>S.pedidos.reduce((s,p)=>s+totalPedido(p),0);
// A regra inteira em um lugar só. A tela chama; ela não refaz a conta. Devolve null quando não pode
function compra(prod,q){const v=r2(PRODUTOS[prod].px*q);if(!(q>0)||v>S.saldo)return null;S.saldo=r2(S.saldo-v);const p={id:Date.now(),prod,q,dia:'hoje'};S.pedidos.unshift(p);return p;}
