/* EXEMPLO DA BASE: troque pelas regras de MAPA.md. Teste o que precisa ser sempre verdade depois de cada ação,
   e os limites: exatamente o que existe, um centavo a mais, zero, desfazer.
   noFigma(onde,valor no Figma,valor calculado): um por número que aparece nas telas. Se não bater, vai para a entrega. */
zera();
igual('gasto é a soma dos pedidos',r2(gasto()),104.3);
igual('dois cafés',totalPedido({prod:'cafe',q:2}),85.8);
noFigma('Revisar · total de dois cafés',85.8,totalPedido({prod:'cafe',q:2}));
compra('queijo',1);
igual('comprar debita o saldo',S.saldo,214);
igual('e entra no gasto',r2(gasto()),140.3);
igual('não compra acima do saldo',compra('cafe',5),null);
igual('nem quantidade zero',compra('cafe',0),null);
igual('e o saldo não muda',S.saldo,214);
zera();S.saldo=85.8;
igual('compra com exatamente o que tem',compra('cafe',2)&&S.saldo,0);
igual('CEP com 8 dígitos vale',cepOk('01310-100'),true);
igual('CEP curto não vale',cepOk('0131'),false);
