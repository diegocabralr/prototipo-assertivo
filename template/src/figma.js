/* Onde cada tela de figma/mapa.txt está no protótipo. EXEMPLO DA BASE: o mapa do mercado fictício. */
doFigma({
  1:['home'],
  2:{telas:[['home']],faz:()=>{CFG.car_home='carregando';tudo();later(()=>{CFG.car_home='pronto';tudo();},1200);}},   // carrega e mostra a lista, como no Figma
  3:[['home'],['produto',{id:'queijo'}]],
  4:{telas:[['home'],['produto',{id:'queijo'}]],faz:()=>A.compra('queijo')},
  5:[['home'],['produto',{id:'queijo'}],['revisa',{id:'queijo',q:1}]],
  6:['pedidos'],
  7:{telas:[['pedidos']],faz:()=>{S.pedidos=[];tudo();}},
  8:['conta'],
  9:[['conta'],['endCep',{cep:'01310-100'}]],                     // CEP já digitado
  10:[['conta'],['endCep',{cep:'01310-100'}],['endNumero',{cep:'01310-100',rua:'Av. Paulista',numero:'1578'}]],
  11:[['conta'],['endCep',{cep:'01310-100'}],['endNumero',{cep:'01310-100',rua:'Av. Paulista',numero:'1578'}],['endConfere',{cep:'01310-100',rua:'Av. Paulista',numero:'1578',complemento:'Apto 52'}]],
  12:{telas:[['conta']],faz:()=>A.apagaHistorico()},
});
