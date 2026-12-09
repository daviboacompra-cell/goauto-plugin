---
description: Trabalha numa automação do GO AUTO pareada neste computador (ler, ajustar o rascunho, testar)
argument-hint: <o que você quer na automação>
---

Use as ferramentas do servidor `goauto` para atender o pedido: $ARGUMENTS

1. Se não houver automação pareada (ferramenta `automacoes`), peça o código do painel e use `/goauto-parear`.
2. Comece por `conta_contexto` e `fluxo_ler` da automação.
3. Antes de gravar, confira o mapa com `fluxo_conferir`; grave só com `fluxo_salvar_rascunho`.
4. Teste com `fluxo_testar_com_ia` (a conversa de teste; nada sai pro WhatsApp) e mostre o que a cliente ouviria.
5. Nunca publique: no fim, diga ao usuário para revisar e publicar no painel.

Com mais de uma automação pareada, diga qual no campo `automacao` de cada ferramenta.
