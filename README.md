# Plugin GO AUTO

As automações e os vídeos do **GO AUTO** no seu programa de IA (Claude Code, Antigravity ou qualquer um que fale MCP).

**Cada automação tem a sua chave.** Você pareia a automação com um código do painel e pede para a IA ler, conferir, ajustar o
rascunho e testar no Simulador. Quem publica é sempre você, no painel. A IA não fala com cliente e não mexe em dinheiro.

## Instalar (uma vez por computador)

Precisa do [Node.js](https://nodejs.org) 18 ou mais novo.

No Claude Code:

```
/plugin marketplace add https://goauto.oddbrowser.com.br/plugin.json
/plugin install goauto@goauto
```

Depois, feche e abra o Claude Code.

## Conectar uma automação

1. No painel do GO AUTO, abra a automação → **Conectar ao Claude** → **Gerar código**. O código vale 10 minutos e só uma vez.
2. No Claude Code: `/goauto-parear CÓDIGO`
3. Pronto. Peça, por exemplo: `/goauto deixa a mensagem de boas-vindas mais curta e testa`.

Para conectar outra automação, gere outro código nela. Para tirar o acesso de um computador, remova-o na automação, no painel.

## Vídeos com o Claude (Estúdio)

O Claude deste computador monta os vídeos que você pede no Estúdio do GO AUTO, com os modelos prontos (cada um com a receita de
como é feito) e as regras do estúdio. **Tudo roda e fica salvo neste computador**; só a versão leve do vídeo sobe pro painel. O
GO AUTO não processa vídeo no servidor e não usa chave de IA sua: quem pensa é o Claude da sua assinatura.

1. No painel do GO AUTO: **Estúdio → Claude → O seu computador → Gerar código**.
2. No Claude Code: `/goauto-video-ligar CÓDIGO`. A primeira vez baixa o motor de vídeo (pode levar alguns minutos).
3. Peça o vídeo no painel (ou parta de um modelo) e, no Claude Code, digite `/goauto-video`: ele pega os pedidos da fila e entrega.
4. Pra ajustar, abra o vídeo no editor do painel, aperte **M** no segundo que quer mudar e escreva o quê. O Claude ajusta aquele trecho.

O motor fica em `~/goauto-estudio`, e se atualiza sozinho quando sai versão nova.

## Antigravity e outros programas

Baixe o plugin em `https://goauto.oddbrowser.com.br/plugin/goauto-<versão>.zip` (a versão está em `https://goauto.oddbrowser.com.br/plugin.json`), descompacte numa pasta e registre o servidor MCP no programa:

```json
{ "mcpServers": {
  "goauto": { "command": "node", "args": ["<pasta do plugin>/plugin/servidor/servidor.mjs"] },
  "goauto-video": { "command": "node", "args": ["<pasta do plugin>/plugin/video/servidor.mjs", "--sem-prompts"], "env": { "ESTUDIO_CASA": "goauto" } }
} }
```

Depois, peça para a IA usar a ferramenta `parear` com o código do painel.

## Onde fica a chave

Em `~/goauto/automacoes.json`, só neste computador. Ela nunca aparece na conversa. O GO AUTO guarda só uma impressão dela.
