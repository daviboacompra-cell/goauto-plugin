---
description: Liga este computador ao Estúdio do GO AUTO pra o Claude montar os seus vídeos (o código aparece no painel, em Estúdio → Claude → O seu computador)
argument-hint: <código de 6 caracteres>
---

Ligue este computador ao Estúdio do GO AUTO usando a ferramenta `parear` do servidor `goauto-video`, com o código
`$ARGUMENTS`. Se o código não veio, peça ao usuário: ele aparece no painel do GO AUTO, em Estúdio → Claude → O seu computador.

Depois de ligar, use a ferramenta `instalar_motor` (a primeira vez baixa o motor de vídeo e as dependências; pode
levar alguns minutos: se ela responder "ainda instalando", chame `andamento` até terminar).

No fim, diga em uma linha que o computador está pronto e que basta digitar `/goauto-video` quando houver pedido na fila.
