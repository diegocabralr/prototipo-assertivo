# build-prototype

Plugin do Claude Code que transforma dois arquivos do Figma, o **design system** e o **protótipo**, em um protótipo navegável de app de celular. Sai um único `index.html` que abre em qualquer navegador, com dados que mudam, campos que funcionam, painel de configuração, user flow, sitemap, métricas e testes. Feito para designers, sem precisar programar.

## O que tem aqui

| Caminho | O que é |
|---|---|
| `.claude-plugin/` | Manifesto do plugin e do marketplace |
| `skills/build-prototype/` | A skill: o processo que o Claude segue, guias (`references/`) e scripts |
| `commands/` | Comandos `/novo-prototipo`, `/ligar-telas`, `/revisar-ds` e `/publicar` |
| `template/` | O modelo de projeto: motor, painel, user flow, sitemap, métricas, testes e publicação. Vem com um app de exemplo neutro (um mercado de bairro) |

## Instalar o plugin

No Claude Code:

```
/plugin marketplace add diegocabralr/prototipo-assertivo
/plugin install build-prototype --marketplace diegocabralr/prototipo-assertivo
```

Depois, abra uma nova conversa.

### O que precisa ter

- Node 22 ou mais novo
- Chrome, Chromium ou Edge (os testes usam o navegador instalado)
- Conector do Figma ligado no Claude

## Começar um projeto

```
/novo-prototipo <link do design system no Figma> <link do protótipo no Figma> Nome do app
```

O Claude lê os tokens e componentes do DS, lê as telas e ligações do protótipo, cria a pasta do projeto e entrega primeiro um **rascunho clicável** com as perguntas sobre o que falta. Depois do seu ok, refaz as telas em código com as peças do DS.

Para ver no computador: `node tools/servir.mjs` dentro da pasta do projeto e abra o endereço que ele mostrar.

| Comando | Quando usar |
|---|---|
| `/novo-prototipo` | Começar um protótipo a partir dos dois arquivos do Figma |
| `/ligar-telas` | Refazer as ligações com o Figma, achar telas sem entrada e ligações quebradas, atualizar user flow e sitemap |
| `/revisar-ds` | Conferir cada componente codado contra o DS e corrigir o que destoa |
| `/publicar` | Regressivo, montagem e envio ao GitHub e à Vercel |

O [guia para quem desenha](skills/build-prototype/references/guia-do-designer.md) mostra como preparar o arquivo do Figma e como pedir ajustes.

## Usar só o template, sem o plugin

```bash
git clone https://github.com/diegocabralr/prototipo-assertivo
cp -r prototipo-assertivo/template meu-prototipo
cd meu-prototipo
node tools/montar.mjs        # gera index.html
node tools/servir.mjs        # abre no navegador
node tools/limpar-exemplo.mjs  # tira o app de exemplo quando for começar o seu
```

`template/README.md` explica o motor e `template/COMO-FAZER.md` como fazer telas, estados e cenários.

## O que vem no protótipo

- **Painel Configurar protótipo** (lateral): abas Estado, Cenários, Telas e Métricas, busca com ⌘K, personas e o contexto da tela atual.
- **User flow e sitemap**: visões Graph, Telas e Caminhos, busca que foca o mapa, caminho entre duas telas e rotas com link.
- **Métricas**: `MET.track` com destino plugável e conferência das métricas do mapa.
- **Testes**: regras de dados, conferência com toques reais e fotos, robô que toca os botões, simulação de personas e matriz de tamanhos de tela.
- **Carregamento e erro** por componente (skeleton), transição suave entre etapas.
- **Publicação** na Vercel pela pasta `site/`.

## Limites

- É para apps de celular.
- É protótipo, não app de produção: dados fictícios, sem login nem pagamento reais.
- O arquivo do Figma é só lido, a não ser que você peça uma alteração.
- Confira nomes, valores e marca antes de compartilhar: publicar deixa as telas acessíveis a quem tiver o link.
