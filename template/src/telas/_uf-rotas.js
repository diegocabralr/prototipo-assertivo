/* Rotas prontas do Sitemap (src/telas/_userflow.js). Cada uma tem um link que abre direto no modo apresentação:
     ?userflow&rota=<id>            (rota de cenário: o celular toca o cenário sozinho, no modo Apresentar)
     ?userflow&de=<tela>&para=<tela> (qualquer caminho: traça o mais curto e o celular ao lado abre cada tela)
   cenario: id de um cenário do painel (src/cen ou src/telas). de/para: números de tela do Figma (figma/mapa.txt).
   EXEMPLO DA BASE: troque pelas jornadas que o time mais apresenta. */
window.UF_ROTAS=[
  {id:'comprar',nome:'Comprar um produto',desc:'Da lista à confirmação do pedido',cenario:'01'},
  {id:'endereco',nome:'Cadastrar o endereço',desc:'CEP, número e conferência',cenario:'03'},
  {id:'inicio-ao-revisar',nome:'Do Início ao Revisar pedido',desc:'Caminho mais curto pelas ligações do Figma',de:1,para:5}
];
