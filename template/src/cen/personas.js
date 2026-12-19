/* EXEMPLO DA BASE: personas do painel (aba Estado). Cada uma aplica vários ajustes de uma vez, com dados coerentes entre si,
   e recomeça na tela inicial. Troque pelas pessoas que o time quer mostrar: quem acabou de chegar, quem usa muito, quem está com problema. */
persona({id:'novo',nome:'Cliente novo',sub:'Primeiro acesso: sem pedidos e sem endereço',fluxo:'Conta',palavras:'zerado primeiro acesso vazio',
  muda:['Pedidos vazio','Sem endereço'],estado:S=>{S.pedidos=[];S.endereco=null;S.saldo=120;}});
persona({id:'frequente',nome:'Cliente frequente',sub:'Seis pedidos no mês e endereço cadastrado',fluxo:'Conta',palavras:'muitos pedidos ativo',
  muda:['Seis pedidos','Endereço cadastrado'],estado:S=>{S.saldo=380;S.endereco={rua:'Av. Paulista',numero:'1578',complemento:'Apto 52',cep:'01310-100'};
    S.pedidos=[['cafe',1,'18 jun'],['bolo',1,'15 jun'],['croissant',4,'12 jun'],['azeite',1,'9 jun'],['pao',2,'5 jun'],['queijo',1,'2 jun']].map(([prod,q,dia],i)=>({id:i+1,prod,q,dia}));}});
persona({id:'semrede',nome:'Sem conexão',sub:'O Início não carrega e mostra Tentar novamente',fluxo:'Rede',palavras:'offline erro falha internet',
  cfg:{car_home:'erro'},muda:['Início com erro']});
en({'Cliente novo':'New customer','Primeiro acesso: sem pedidos e sem endereço':'First visit: no orders and no address','Pedidos vazio':'No orders','Sem endereço':'No address',
  'Cliente frequente':'Frequent customer','Seis pedidos no mês e endereço cadastrado':'Six orders this month and an address','Seis pedidos':'Six orders','Endereço cadastrado':'Address saved',
  'Sem conexão':'Offline','O Início não carrega e mostra Tentar novamente':'Home does not load and shows Try again','Início com erro':'Home with error','Rede':'Network'});
