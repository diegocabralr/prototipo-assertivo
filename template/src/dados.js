/* Dados fictícios do projeto. Fonte única: todo número que aparece na tela sai daqui ou é calculado daqui, nunca é escrito de novo.
   EXEMPLO DA BASE (um mercado de bairro fictício): troque pelos dados do projeto. Fictícios, mas realistas e coerentes entre si:
   o mesmo nome, o mesmo endereço e os mesmos valores em todas as telas. */
const PRODUTOS={                                                     // catálogo: não muda durante o uso
  cafe:{n:'Café em grãos',px:42.90,cat:'Mercearia',un:'500 g'},
  pao:{n:'Pão de fermentação',px:18.50,cat:'Padaria',un:'600 g'},
  queijo:{n:'Queijo da serra',px:36.00,cat:'Mercearia',un:'300 g'},
  croissant:{n:'Croissant',px:9.90,cat:'Padaria',un:'1 un.'},
  azeite:{n:'Azeite extravirgem',px:54.00,cat:'Mercearia',un:'500 ml'},
  bolo:{n:'Bolo de laranja',px:32.00,cat:'Padaria',un:'700 g'},
};
// Dados fictícios de quem usa: os testes digitam estes valores nos campos (pelo nome do campo, data-campo)
const EXEMPLO={nome:'Marina Souza',email:'marina.souza@email.com',cep:'01310-100',numero:'1578',complemento:'Apto 52',codigo:'4821',texto:'Teste'};
// S é o que a pessoa muda usando o protótipo. É salvo no navegador: só dados simples
// Cada fluxo pode somar o que é dele com inicial(S=>{…}), no próprio arquivo de src/telas
const estado0=()=>{const s={saldo:250,nome:EXEMPLO.nome,endereco:null,pedidos:[{id:1,prod:'cafe',q:2,dia:'3 jun'},{id:2,prod:'pao',q:1,dia:'9 jun'}]};INICIAIS.forEach(f=>f(s));return s;};
let S=estado0();
const totalPedido=p=>r2(PRODUTOS[p.prod].px*p.q);
const gasto=()=>S.pedidos.reduce((s,p)=>s+totalPedido(p),0);
// A regra inteira em um lugar só. A tela chama; ela não refaz a conta. Devolve null quando não pode
const compra=(prod,q)=>{const v=r2(PRODUTOS[prod].px*q);if(!(q>0)||v>S.saldo)return null;S.saldo=r2(S.saldo-v);const p={id:Date.now(),prod,q,dia:'hoje'};S.pedidos.unshift(p);return p;};
// CEP fictício: aceita 8 dígitos e devolve a rua do exemplo
const cepOk=c=>/^\d{5}-?\d{3}$/.test(String(c||'').trim());
const ruaDoCep=()=>'Av. Paulista';
