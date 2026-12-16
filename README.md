# Protótipo assertivo

Skill para o Claude que transforma um fluxo mapeado no Figma em um protótipo navegável de app de celular, em um único arquivo HTML. Feita para designers, sem precisar programar.

## O que você recebe

1. **Rascunho clicável:** as suas telas do Figma com as áreas de toque por cima, para conferir o fluxo e achar o que falta.
2. **Protótipo:** as telas refeitas em código, com dados que mudam, campos que funcionam, rolagem e mais de um idioma, se você quiser. Abre no navegador do computador ou do celular, sem instalar nada.

No caminho, a skill aponta ligações sem destino, telas sem volta e números que não batem. No fim, confere o protótipo com toques reais e compara cada tela com a imagem do Figma.

Também simula conversas com IA e serve só para revisar as ligações de um fluxo, se for isso que você precisa.

## Instalar

No Claude Code, copie a skill para a sua pasta de skills.

Windows (PowerShell):

```powershell
git clone https://github.com/diegocabralr/prototipo-assertivo "$env:USERPROFILE\.claude\skills\prototipo-assertivo"
```

Mac ou Linux:

```bash
git clone https://github.com/diegocabralr/prototipo-assertivo ~/.claude/skills/prototipo-assertivo
```

Depois, abra uma nova conversa.

### O que precisa ter

- Node 22 ou mais novo
- Chrome ou Edge
- Conector do Figma ligado no Claude. Sem ele, dá para começar com as telas exportadas em PNG e a descrição do que cada botão faz.

## Usar

Mande o link da tela onde o fluxo começa e complete:

> Quero transformar este fluxo em protótipo navegável: [link do Figma].
> Quem vai ver: [clientes em teste, diretoria, time].
> O que não pode faltar: [os dois ou três caminhos principais].
> Fica de fora: [o que aparece na tela e não precisa funcionar].

Para só revisar o fluxo: "confere as ligações deste fluxo".

O [guia para quem desenha](references/guia-do-designer.md) mostra como preparar o arquivo do Figma e como pedir ajustes.

## Limites

- É para apps de celular. Não desenha a versão de tablet ou de computador do produto.
- É protótipo, não app de produção. Os dados são fictícios, sem login nem pagamento reais.
- O arquivo do Figma é só lido, a não ser que você peça uma alteração.
- Confira nomes, valores e marca antes de compartilhar: publicar deixa as telas acessíveis a quem tiver o link.

## O que há no repositório

| Caminho | Conteúdo |
|---|---|
| `SKILL.md` | O processo que o Claude segue |
| `references/` | Guias de leitura do Figma, fidelidade, movimento, conversa, conferência e publicação |
| `scripts/` | Leitor do Figma e criação de um projeto novo |
| `assets/` | Base do protótipo e ferramentas de montagem e teste |
