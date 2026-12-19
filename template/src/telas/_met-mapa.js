/* Ligação entre as telas do protótipo (V.nome) e o screen_name do mapa de métricas (src/telas/_met-dados.js).
   Quando uma tela do protótipo reúne vários estados, o screen_name é o mesmo e o estado vem de screen_state. Telas fora do mapa ficam de fora.
   EXEMPLO DA BASE: troque pelas telas do projeto. Sem mapa de métricas, deixe os três objetos vazios. */
const MET_MAPA={
  home:'inicio_lista',produto:'compra_produto',revisa:'compra_revisar',pedidos:'pedidos_lista',conta:'conta_inicio',
  endCep:'endereco_cep',endNumero:'endereco_numero',endConfere:'endereco_conferir'
};
/* Ações do protótipo (data-a) que o casamento automático por nome não acha: screen_name → { ação: sufixo do content_id } */
const MET_ALIAS={
  inicio_lista:{abreProduto:'produto',abreChat:'ajuda',tentaDeNovo:'tentar-novamente'},
  pedidos_lista:{abreProduto:'pedido',aba:'barra-inferior'},
  conta_inicio:{abreEndereco:'endereco',apagaHistorico:'apagar-historico'},
  endereco_cep:{endCepOk:'continuar'},endereco_numero:{endNumeroOk:'continuar'},endereco_conferir:{endSalva:'salvar-endereco'},
  compra_revisar:{confirmaPedido:'confirmar'}
};
/* Folhas (sheets) cujo título no protótipo vira um screen_name: slug do título → screen_name */
const MET_FOLHAS={'quantas-unidades':'compra_quantidade','apagar-o-historico':'conta_apagar-historico'};
