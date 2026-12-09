# Plugin GO AUTO

As automações do **GO AUTO** no seu programa de IA (Claude Code, Antigravity ou qualquer um que fale MCP).

**Cada automação tem a sua chave.** Você pareia a automação com um código do painel e pede para a IA ler, conferir, ajustar o
rascunho e testar no Simulador. Quem publica é sempre você, no painel. A IA não fala com cliente e não mexe em dinheiro.

## Instalar (uma vez por computador)

Precisa do [Node.js](https://nodejs.org) 18 ou mais novo.

No Claude Code:

```
/plugin marketplace add daviboacompra-cell/goauto-plugin
/plugin install goauto@goauto
```

Depois, feche e abra o Claude Code.

## Conectar uma automação

1. No painel do GO AUTO, abra a automação → **Conectar ao Claude** → **Gerar código**. O código vale 10 minutos e só uma vez.
2. No Claude Code: `/goauto-parear CÓDIGO`
3. Pronto. Peça, por exemplo: `/goauto deixa a mensagem de boas-vindas mais curta e testa`.

Para conectar outra automação, gere outro código nela. Para tirar o acesso de um computador, remova-o na automação, no painel.

## Antigravity e outros programas

Clone este repositório e registre o servidor MCP no programa:

```json
{ "mcpServers": { "goauto": { "command": "node", "args": ["<pasta do clone>/plugin/servidor/servidor.mjs"] } } }
```

Depois, peça para a IA usar a ferramenta `parear` com o código do painel.

## Onde fica a chave

Em `~/goauto/automacoes.json`, só neste computador. Ela nunca aparece na conversa. O GO AUTO guarda só uma impressão dela.
