# Camada de métricas

Mostra, no próprio protótipo, quais eventos de analytics cada tela e cada toque disparam, a partir de um mapa de métricas (no Figma ou numa planilha). Serve para revisar o plano de medição com o time antes do desenvolvimento. **Nada é enviado** enquanto `MET.destino` estiver vazio.

## Como aparece

- Aba **Métricas** do Configurar protótipo: chave "Mostrar métricas no protótipo", eventos da tela aberta (previsto, na tela, disparado), console no estilo DebugView, cobertura do mapa e funis.
- Ligado: etiqueta `tipo · id` sobre cada elemento que o mapa prevê, etiqueta `sem evento` sobre o que existe e não está no mapa, e uma barra `screen_view` no topo da tela.
- Sitemap: cada tela mostra quantos eventos tem, a seta da tela atual mostra o evento do clique, e um funil escolhido numera as telas dele.
- Folhas: ao abrir, a folha é reconhecida pelo título e dispara o próprio `screen_view`.

## Arquivos

| Arquivo | O quê |
|---|---|
| `metricas/raw/*.txt` | o mapa de métricas, um arquivo por fluxo, no formato abaixo |
| `src/telas/_met-dados.js` | gerado por `node tools/metricas-gerar.mjs` (não editar) |
| `src/telas/_met-mapa.js` | tela do protótipo → `screen_name` (`MET_MAPA`), ações que o casamento automático não acha (`MET_ALIAS`) e títulos de folha (`MET_FOLHAS`) |
| `src/telas/_painelx-metricas*.js` | a camada e a aba (kit, não editar) |

## Formato de `metricas/raw/<fluxo>.txt`

```
## <nº da tela no Figma> <nome da tela> [<screen_name>] journey=<jornada>
V||<parâmetros do screen_view>
E||error_code=[falha-ao-carregar | sem-conexao];block_name=[lista]
C1|<content_id>|<tipo: botao, icone, card, item-lista, filtro, aba, link>|<parâmetros>
J|<evento de jornada, ex. purchase>|<parâmetros>
```

Parâmetros: `chave=valor;outra=[a | b | c]`. Lista entre colchetes quer dizer "um destes"; o protótipo mostra o valor do toque quando o `data-v` ou o texto do botão bate. O `content_id` começa com o `screen_name`. Uma linha `J` vale para o clique `C` logo acima.

Se o mapa estiver no Figma, leia com o conector (`get_metadata` e `get_design_context` nas instâncias de evento) e escreva neste formato. Se estiver numa planilha, exporte e converta.

## Ligar

1. `node tools/metricas-gerar.mjs`
2. Em `_met-mapa.js`, ligue cada tela (`V.nome`) ao `screen_name`. Uma tela com vários estados aponta para o mesmo `screen_name`; para escolher pelo estado, use uma função: `home:p=>p.vazio?'inicio_vazio':'inicio_lista'`.
3. `node tools/montar.mjs && node tools/metricas-auditar.mjs`: abre cada tela e escreve em `metricas/LACUNAS.md` o que ficou sem evento. Resolva com `MET_ALIAS` (`acao` ou `acao|valor` → sufixo do `content_id`) ou leve a lacuna para quem fez o mapa.
4. `node tools/metricas-testar.mjs` confere os dados e dá uma volta no navegador.

## Enviar para uma ferramenta de verdade (só numa propriedade de teste)

```js
MET.destino=(nome,params)=>gtag('event',nome,params);
```

O `vercel.json` da base bloqueia conexões de saída (`connect-src 'none'`). Para enviar a partir da versão publicada, libere o domínio da ferramenta ali, de propósito, e nunca aponte para a propriedade de produção.
