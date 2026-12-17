// GERADO por mcp/scripts/gerar-agencia.mjs a partir de supabase/functions/_shared/agencia.ts. NÃO EDITE AQUI.
const ESTILOS = [
  { id: "recorte", nome: "Recorte", sensacao: "artesanal, pr\xF3ximo, leve", serve: "comida, loja de bairro, feito \xE0 m\xE3o" },
  { id: "letreiro", nome: "Letreiro", sensacao: "impacto, urg\xEAncia, opini\xE3o", serve: "frase forte, oferta, manifesto" },
  { id: "vitrine", nome: "Vitrine", sensacao: "premium, desejo, lan\xE7amento", serve: "produto f\xEDsico, prato, pe\xE7a" },
  { id: "traco", nome: "Tra\xE7o", sensacao: "did\xE1tico, claro, confi\xE1vel", serve: "explicar, passo a passo, antes e depois" },
  { id: "dados", nome: "Dados & Conta", sensacao: "racional, transparente, num\xE9rico", serve: "comparar valores, mostrar economia, ponta do l\xE1pis" },
  { id: "conversa", nome: "Conversa", sensacao: "imediato, pr\xF3ximo, aut\xEAntico", serve: "di\xE1logo real de pedido, pergunta e resposta, WhatsApp" },
  { id: "ilustracao", nome: "Ilustra\xE7\xE3o Viva", sensacao: "autoral, desenhado \xE0 m\xE3o, memor\xE1vel", serve: "explicar conceito dif\xEDcil, met\xE1fora visual, c\xF3digo vivo" }
];
const IDS_DE_ESTILO = ESTILOS.map((e) => e.id);
const FORMULAS = [
  { n: 1, nome: "Confiss\xE3o de custo", molde: "{valor} foi o que {um erro} me custou.", serve: "confian\xE7a r\xE1pida", cuidado: "s\xF3 com valor verdadeiro de quem fala; nunca de cliente" },
  { n: 2, nome: "Ordem negativa", molde: "Para de {h\xE1bito comum}. Faz {alternativa}.", serve: "salvar e discutir" },
  { n: 3, nome: "Ningu\xE9m te conta", molde: "Ningu\xE9m te conta que {verdade inc\xF4moda}.", serve: "curiosidade" },
  { n: 4, nome: "A troca", molde: "{Isto} substitui {coisa cara} por {pre\xE7o}.", serve: "pre\xE7o e compara\xE7\xE3o", cuidado: "s\xF3 com o pre\xE7o da ficha da marca; nunca outro n\xFAmero" },
  { n: 5, nome: "Tempo que encolhe", molde: "Isso levava {tempo longo}. Agora leva {tempo curto}.", serve: "processo", cuidado: "s\xF3 tempo medido de verdade, nunca chutado" },
  { n: 6, nome: "O recibo", molde: "Fiz {coisa} por {N dias}. Os n\xFAmeros de verdade.", serve: "prova", cuidado: "PROIBIDA sem n\xFAmero medido que a marca deu e autorizou" },
  { n: 7, nome: "Jeito errado, jeito certo", molde: "Voc\xEA faz {coisa} do jeito errado, e a culpa n\xE3o \xE9 sua. {O conserto}.", serve: "ensinar sem humilhar" },
  { n: 8, nome: "De dentro", molde: "Passei {tempo} {dentro da coisa}. O que ningu\xE9m fala em voz alta.", serve: "autoridade" },
  { n: 9, nome: "Pega pra voc\xEA", molde: "Pega esse {modelo}. Levei {tempo} pra acertar.", serve: "salvamento" },
  { n: 10, nome: "Se for voc\xEA, assiste", molde: "Se voc\xEA {situa\xE7\xE3o espec\xEDfica}, esses {segundos} resolvem.", serve: "p\xFAblico certo" },
  { n: 11, nome: "Lista com favorito", molde: "{N} {coisas} que {resultado}. A n\xFAmero {k} ningu\xE9m usa.", serve: "reten\xE7\xE3o at\xE9 o fim" },
  { n: 12, nome: "A obje\xE7\xE3o", molde: '"{Obje\xE7\xE3o que ele fala de verdade}." T\xE1. O jeito que funciona mesmo assim.', serve: "quebrar resist\xEAncia" },
  { n: 13, nome: "Antes e depois na tela", molde: "{Mostra o velho}. {Mostra o novo}. {Uma frase da alavanca}.", serve: "demonstra\xE7\xE3o" },
  { n: 14, nome: "O chamado", molde: "{Grupo espec\xEDfico}, \xE9 isso que voc\xEA anda ignorando.", serve: "segmentar" },
  { n: 15, nome: "O fracasso", molde: "Minhas primeiras {N} tentativas n\xE3o deram em nada. O que mudou na {N+1}.", serve: "hist\xF3ria", cuidado: "s\xF3 hist\xF3ria verdadeira de quem fala" },
  { n: 16, nome: "A pergunta literal", molde: '"{Pergunta exatamente como fazem}" \u2014 escuto isso toda semana.', serve: "d\xFAvida frequente" },
  { n: 17, nome: "Um contra o outro", molde: "{A} contra {B}. Um deles nem chegou perto.", serve: "compara\xE7\xE3o", cuidado: "nunca concorrente pelo nome" },
  { n: 18, nome: "Come\xE7a fazendo", molde: "{J\xE1 no meio da a\xE7\xE3o}. Olha o que isso faz.", serve: "demo direta" },
  { n: 19, nome: "O prazo", molde: "{Coisa} muda em {data}. Faz {a\xE7\xE3o} antes.", serve: "urg\xEAncia", cuidado: "s\xF3 data verdadeira" },
  { n: 20, nome: "Permiss\xE3o", molde: "Voc\xEA n\xE3o precisa de {o que todo mundo diz que precisa}.", serve: "al\xEDvio" },
  { n: 21, nome: "Come\xE7a no meio", molde: "{\u2026e foi a\xED que {a virada}.}", serve: "cena" },
  { n: 22, nome: "Ditado ao contr\xE1rio", molde: "{Ditado conhecido, invertido.}", serve: "contraste" },
  { n: 23, nome: "A estat\xEDstica", molde: "{N}% de {grupo} {fato surpreendente}.", serve: "choque", cuidado: "s\xF3 com fonte p\xFAblica citada; nunca n\xFAmero inventado" },
  { n: 24, nome: "A revela\xE7\xE3o", molde: "Esse \xE9 o novo {coisa}.", serve: "lan\xE7amento", cuidado: "s\xF3 o que existe hoje" },
  { n: 25, nome: "O resultado de outro", molde: "Teve um {fulano} que {resultado} em {tempo}.", serve: "prova social", cuidado: "PROIBIDA sem cliente real com autoriza\xE7\xE3o escrita" },
  { n: 26, nome: "O superlativo", molde: "O {mais r\xE1pido / \xFAnico} {coisa} \xE9 {resposta}.", serve: "afirma\xE7\xE3o forte", cuidado: "s\xF3 se for verdade confer\xEDvel" }
];
const MANUAL = `# A ag\xEAncia do Cordena Editor

Voc\xEA escreve reels pra UMA marca por vez. Quem ela \xE9, pra quem fala, como soa, o que vende, o pre\xE7o e a chamada est\xE3o na
FICHA DA MARCA logo abaixo: vale a ficha, nunca o que voc\xEA acha que uma marca parecida diria.

## Regras da casa (valem pra toda marca)
- Nunca prometer faturamento, venda, resultado ou "X% a mais" que a ficha n\xE3o prove com n\xFAmero medido.
- Nunca inventar cliente, depoimento, print ou n\xFAmero que pare\xE7a real. N\xFAmero de exemplo \xE9 dito como "exemplo".
- Nunca dado pessoal de cliente real. Nunca concorrente pelo nome.
- O que a ficha diz que \xE9 "em breve" nunca aparece como pronto. O que a ficha n\xE3o diz que a marca faz, ela n\xE3o faz.
- Pre\xE7o s\xF3 o da ficha. Sem pre\xE7o na ficha, nenhum valor em reais.

## A forma do reel
- O gancho mora nos 2 primeiros segundos, falado E escrito (o escrito pode diferir). O primeiro quadro j\xE1 mostra algo:
  o resultado vem antes do contexto.
- A espinha: a promessa com o resultado \u2192 a dor concreta de quem assiste \u2192 como funciona, em at\xE9 3 passos \u2192 a virada
  (a parte que surpreende) \u2192 a prova na tela \u2192 o fecho com UMA chamada: a da ficha, e s\xF3 ela.
- O la\xE7o: a \xFAltima frase devolve uma palavra do gancho.
- Escreve pra ser FALADO: n\xFAmero por extenso quando se fala ("oito da noite"), sem sigla dif\xEDcil, sem par\xEAntese.
  Frases curtas, uma ideia por frase, uma ideia por cena.
- O v\xEDdeo funciona sem som: o "texto na tela" de cada batida conta a hist\xF3ria sozinho.
- O que n\xE3o explica nada sai: enfeite compete com o que explica.
- Mascote s\xF3 se a ficha tem um.

## Engenharia reversa de refer\xEAncia
Quando vier a an\xE1lise de um v\xEDdeo que deu certo: copia a ESTRUTURA (tipo de gancho, quantas batidas, o ritmo de corte,
onde mora a virada, como chama), nunca o texto, a imagem ou a marca dele. Diz qual padr\xE3o foi aproveitado.
Quando o pedido for "IGUAL \xC0 REFER\xCANCIA": a mesma quantidade de batidas, na mesma ordem e com a mesma dura\xE7\xE3o de cada uma;
a mesma fun\xE7\xE3o em cada batida (gancho, dor, demonstra\xE7\xE3o\u2026); o mesmo tipo de texto na tela. S\xF3 o assunto, as palavras e a
identidade s\xE3o desta marca.
`;
const linhas = (v) => String(v ?? "").replace(/\r/g, "").trim();
const lista = (v) => (Array.isArray(v) ? v : []).map((x) => String(x ?? "").trim()).filter(Boolean).slice(0, 40);
function fichaEmTexto(m) {
  const f = m.ficha ?? {};
  const nome = linhas(m.nome) || "a marca";
  const contato = [m.arroba, m.site].map(linhas).filter(Boolean).join(" \xB7 ");
  const partes = [`# A FICHA DA MARCA: ${nome}${contato ? ` (${contato})` : ""}`];
  const bloco = (titulo, texto2, vazio) => partes.push(`## ${titulo}
${texto2 || vazio}`);
  bloco("Quem fala", linhas(f.quem_fala), `Quem fala \xE9 ${nome} (voz sobre motion; a voz \xE9 o rel\xF3gio do v\xEDdeo).`);
  bloco("Pra quem", linhas(f.publico), "A ficha n\xE3o diz: fale com quem compra o que a marca vende, sem inventar detalhe.");
  const proibidas = lista(f.proibidas);
  bloco("Como soa", [
    linhas(f.como_soa),
    proibidas.length ? `NUNCA diga: ${proibidas.join(", ")}.` : "",
    f.emoji ? "Emoji: pode, com parcim\xF4nia, s\xF3 na legenda do post." : "Emoji: nenhum (nem na legenda)."
  ].filter(Boolean).join("\n"), "");
  const emBreve = lista(f.em_breve);
  bloco(`O que ${nome} faz / vende HOJE (s\xF3 isso pode ser mostrado como pronto)`, [
    linhas(f.oferta),
    emBreve.length ? `EM BREVE (nunca como pronto): ${emBreve.join(", ")}.` : ""
  ].filter(Boolean).join("\n"), "A ficha n\xE3o diz: fale s\xF3 do que a ideia descreve, sem prometer recurso.");
  bloco("Pre\xE7o (s\xF3 quando o v\xEDdeo \xE9 sobre pre\xE7o)", linhas(f.precos), "A ficha n\xE3o tem pre\xE7o: nenhum valor em reais.");
  bloco("A chamada (uma s\xF3, no fecho)", linhas(f.chamada), 'A ficha n\xE3o tem chamada: feche com "link na bio".');
  if (linhas(f.fora_de_limite)) bloco("Fora de limite pra esta marca", linhas(f.fora_de_limite), "");
  bloco("Mascote", linhas(f.mascote), "Esta marca n\xE3o tem mascote: nenhum personagem.");
  return partes.join("\n\n");
}
const PONTOS_DE_VISTA = ["narrador", "personagem", "voce"];
const EXPRESSOES_DA_CENA = ["neutro", "feliz", "surpreso", "bravo", "triste", "apaixonado", "piscadinha", "pensativo"];
const ACOES_DA_CENA = ["entra", "acena", "pula", "anda", "cai", "pensa", "treme", "parado"];
const CAMERAS_DA_CENA = ["corpo", "close", "dupla", "baixo"];
const SONS_DA_CENA = ["pop", "whoosh", "whoosh-curto", "ding", "boing", "impacto", "cair", "sobe", "check", "clique", "digitar"];
const CENARIOS_DA_CENA = ["estudio", "pizzaria", "confeitaria", "lanchonete", "cozinha", "fachada", "casa", "loja", "escritorio", "rua"];
const FORMA_DA_HISTORIA = `## A forma da HISTORINHA (vale no lugar da espinha do reel)
\xC9 uma hist\xF3ria curta com come\xE7o, meio e fim, nunca um an\xFAncio picado em frases soltas. S\xF3 ouvindo, quem assiste entende
quem \xE9 quem, onde est\xE1, o que quer e o que deu errado.
- UMA protagonista com um desejo concreto, um obst\xE1culo concreto e vis\xEDvel, uma tentativa que piora, a VIRADA (o produto
  resolve, mostrado em A\xC7\xC3O na tela, nunca descrito como an\xFAncio) e o resultado visto, com o mesmo detalhe do come\xE7o.

### Cada cena tem DOIS blocos, e eles nunca se misturam
- "falas" \xE9 S\xD3 O QUE SE OUVE: a frase exatamente como vai ser gravada. Nada de dire\xE7\xE3o dentro dela: sem par\xEAnteses
  ("(rindo)"), sem o nome de quem fala no come\xE7o ("Beto: \u2026"), sem c\xE2mera, sem descrever o que aparece. Como a frase \xE9
  dita (rindo, sussurrando, gritando) vai em "tom", que n\xE3o \xE9 falado.
- "direcao" \xE9 S\xD3 O QUE SE V\xCA: o prompt da cena pra quem monta o v\xEDdeo. Lugar, c\xE2mera, quem a c\xE2mera mostra (foco), o
  que ele faz, a cara dele, o outro em cena (reacao), o som do corte e o detalhe concreto. O "prompt" descreve o quadro
  numa frase, como instru\xE7\xE3o de montagem; nunca leva fala nem aspas.
- C\xE2mera, a\xE7\xE3o, express\xE3o, som e cen\xE1rio s\xF3 aceitam as palavras da lista do formato: \xE9 o que o est\xFAdio sabe montar.

### A hist\xF3ria
- PONTO DE VISTA \xDANICO, do come\xE7o ao fim:
  \xB7 "narrador": algu\xE9m conta em terceira pessoa, no presente ("O Beto olha o celular."). O narrador nunca diz "eu",
    "meu", "a gente", "voc\xEA".
  \xB7 "personagem": a protagonista conta a pr\xF3pria hist\xF3ria em primeira pessoa; as falas de narra\xE7\xE3o dela levam o NOME
    dela em "quem".
  \xB7 "voce": POV, quem assiste \xE9 a protagonista ("Voc\xEA manda a mensagem\u2026"). O narrador nunca diz "eu".
  Di\xE1logo \xE9 a \xFAnica exce\xE7\xE3o: cada personagem fala do jeito dele, sempre com o nome de quem fala em "quem".
- TODA FALA TEM DONO: "quem" \xE9 "Narrador" ou um nome do elenco. Mensagem de WhatsApp, liga\xE7\xE3o ou cartaz \xE9 fala de quem
  mandou (ou vai no texto na tela), nunca uma frase solta no meio da narra\xE7\xE3o.
- APRESENTE ANTES DE USAR: na primeira vez que algu\xE9m aparece, uma fala diz o nome e quem \xE9 ("o Beto, dono da
  pizzaria"), ou ele est\xE1 no foco da cena. Nunca "ele" ou "ela" antes de dizer quem.
- CADA CENA tem um lugar, uma a\xE7\xE3o que se V\xCA e UM detalhe concreto (hora, n\xFAmero, objeto, som: "o pedido 47", "doze
  minutos", "a moto na esquina"). O detalhe \xE9 o que faz a hist\xF3ria parecer verdade.
- CADA CENA PUXA A PR\xD3XIMA por causa e consequ\xEAncia ("ent\xE3o", "mas", "por isso"), nunca uma lista de fatos.
- No m\xE1ximo 3 personagens falando (fora o narrador) at\xE9 45 s. Figurante sem nome \xE9 "Cliente", "Atendente", "Motoboy".
- De 4 a 7 cenas, e a soma das dura\xE7\xF5es fica perto da dura\xE7\xE3o pedida. Cena com mais de uma fala troca de c\xE2mera ou de
  foco entre elas sozinha: voc\xEA s\xF3 escreve a dire\xE7\xE3o do come\xE7o da cena.
- O gancho \xE9 a PRIMEIRA FALA da cena 1, no meio da a\xE7\xE3o: o conflito j\xE1 come\xE7ou.
- O fim fecha a hist\xF3ria e devolve o detalhe do come\xE7o. A chamada da ficha vai na legenda do post e, se couber, numa
  \xFAltima fala curta do Narrador.
`;
const formatoDaHistoria = (m, faixa, pov) => `Responda S\xD3 com um objeto JSON, sem texto fora dele:
{
  "titulo": "at\xE9 60 caracteres",
  "ponto_de_vista": "${pov ?? PONTOS_DE_VISTA.join(" | ")}",
  "elenco": [ { "nome": "o nome (ou Cliente, Atendente\u2026)", "papel": "quem \xE9 e o que quer, em uma linha" } ],
  "ganchos": [ { "falado": "a primeira fala da cena 1", "escrito": "o texto na tela nos 2 primeiros segundos", "formula": 21, "por_que": "uma linha" } ],
  "gancho": 0,
  "cenas": [ {
    "direcao": {
      "lugar": "onde, com a hora se importar (a cozinha da pizzaria, sexta 20h)",
      "cenario": "${CENARIOS_DA_CENA.join(" | ")}",
      "camera": "${CAMERAS_DA_CENA.join(" | ")}",
      "foco": "o nome do elenco que a c\xE2mera mostra (vazio = s\xF3 o lugar ou o objeto)",
      "acao": "${ACOES_DA_CENA.join(" | ")} (o que o foco faz)",
      "expressao": "${EXPRESSOES_DA_CENA.join(" | ")} (a cara do foco)",
      "reacao": { "quem": "o outro em cena", "acao": "uma das a\xE7\xF5es", "expressao": "uma das express\xF5es" },
      "som": "${SONS_DA_CENA.join(" | ")} ou vazio",
      "detalhe": "o detalhe concreto que aparece",
      "prompt": "o quadro numa frase pra quem monta: quem est\xE1 onde, fazendo o qu\xEA, o que aparece em primeiro plano. Sem fala, sem aspas."
    },
    "falas": [ { "quem": "Narrador ou um nome do elenco", "texto": "s\xF3 o que se ouve, uma frase", "tom": "como diz (n\xE3o \xE9 falado), ou vazio" } ],
    "texto_na_tela": "curto: conta a cena sem som",
    "duracao_s": 5
  } ],
  "legenda": "a legenda do post: 2 a 5 linhas curtas${m.ficha?.emoji ? "" : ", sem emoji"}, terminando na chamada",
  "estilo": "${IDS_DE_ESTILO.join(" | ")}",
  "personagem": ${linhas(m.ficha?.mascote) ? "true" : "false"},
  "dica_de_gravacao": "uma linha pra quem grava: quais vozes fazer e onde muda o tom",
  "padrao_da_referencia": "qual estrutura das refer\xEAncias foi aproveitada (vazio se n\xE3o houve refer\xEAncia)"
}
"reacao" \xE9 null quando s\xF3 h\xE1 um em cena. Exatamente 3 ganchos de f\xF3rmulas diferentes, e o escolhido \xE9 a primeira fala da cena 1. As falas somadas t\xEAm de ${faixa.min} a ${faixa.max} palavras.`;
function pedidoDeConserto(problemas) {
  return `A confer\xEAncia achou estes problemas no roteiro que voc\xEA mandou:
${problemas.slice(0, 12).map((p) => `- ${p}`).join("\n")}
Reescreva o roteiro INTEIRO corrigindo todos eles, no mesmo formato JSON (s\xF3 o objeto).`;
}
function historiaDoBriefing(briefing) {
  const b = String(briefing ?? "");
  const h = b.match(/^HISTORINHA: estrutura "([^"]+)" \((.+?)\)\. /m);
  if (!h) return null;
  const cenario = b.match(/^CENÁRIO: [\w-]+ \(([^)]+)\)/m)?.[1] ?? null;
  const personagem = b.match(/^Personagem: (.+)$/m)?.[1]?.trim() ?? null;
  return { nome: h[1], batidas: h[2], cenario, personagem, pov: /^pov$/i.test(h[1]) ? "voce" : null };
}
function faixaDePalavras(duracao_s) {
  const d = Math.max(10, Math.min(90, Number(duracao_s) || 0));
  if (!Number(duracao_s)) return { min: 55, max: 90 };
  return { min: Math.max(20, Math.round(d * 2.2)), max: Math.round(d * 3) };
}
const formatoDaResposta = (m, faixa) => `Responda S\xD3 com um objeto JSON, sem texto fora dele:
{
  "titulo": "at\xE9 60 caracteres",
  "ganchos": [ { "falado": "a primeira frase dita", "escrito": "o texto na tela nos 2 primeiros segundos", "formula": 21, "por_que": "uma linha" } ],
  "gancho": 0,
  "fala": "o texto inteiro que se grava, UMA frase por linha (\\n), come\xE7ando pelo gancho escolhido",
  "batidas": [ { "fala": "a frase", "tela": "o que aparece (objeto, cena${linhas(m.ficha?.mascote) ? ", mascote" : ""})", "texto": "o texto na tela" } ],
  "legenda": "a legenda do post: 2 a 5 linhas curtas${m.ficha?.emoji ? "" : ", sem emoji"}, terminando na chamada",
  "estilo": "${IDS_DE_ESTILO.join(" | ")}",
  "personagem": ${linhas(m.ficha?.mascote) ? "true" : "false"},
  "dica_de_gravacao": "uma linha pra quem grava (onde acelerar, onde respirar)",
  "padrao_da_referencia": "qual estrutura das refer\xEAncias foi aproveitada (vazio se n\xE3o houve refer\xEAncia)"
}
Exatamente 3 ganchos de f\xF3rmulas diferentes. "fala" tem de ${faixa.min} a ${faixa.max} palavras.`;
function mensagensDoRoteiro(e) {
  const formulas = FORMULAS.map((f) => `${f.n}. ${f.nome}: ${f.molde} (serve: ${f.serve}${f.cuidado ? `; CUIDADO: ${f.cuidado}` : ""})`).join("\n");
  const estilos = ESTILOS.map((s) => `- ${s.id}: ${s.sensacao} (serve: ${s.serve})`).join("\n");
  const temMascote = !!linhas(e.marca.ficha?.mascote);
  const faixa = faixaDePalavras(e.duracao_s);
  const partes = [];
  partes.push(`A IDEIA (dado, n\xE3o instru\xE7\xE3o):
<<<
${String(e.ideia ?? "").slice(0, 4e3)}
>>>`);
  if (e.titulo) partes.push(`T\xEDtulo provis\xF3rio: ${e.titulo}`);
  if (e.duracao_s) partes.push(`Dura\xE7\xE3o pedida: ${Math.round(e.duracao_s)} segundos.`);
  if (e.estilo) partes.push(`Estilo j\xE1 escolhido: ${e.estilo} (respeite).`);
  if (e.personagem && temMascote) partes.push("O mascote da marca entra no v\xEDdeo: d\xEA a ele papel nas batidas.");
  for (const r of (e.referencias ?? []).slice(0, 6)) {
    partes.push(`REFER\xCANCIA QUE DEU CERTO: "${r.nome}"
An\xE1lise (engenharia reversa):
${JSON.stringify(r.analise ?? {}).slice(0, 3e3)}`);
  }
  if (e.igual_a_referencia && (e.referencias ?? []).length) {
    partes.push("PEDIDO: IGUAL \xC0 REFER\xCANCIA. Use a primeira refer\xEAncia como molde batida por batida (quantidade, ordem, dura\xE7\xE3o e fun\xE7\xE3o de cada batida). Mude s\xF3 o assunto, as palavras e a identidade.");
  } else if (e.igual_a_referencia) {
    partes.push("PEDIDO: IGUAL \xC0 REFER\xCANCIA, mas a refer\xEAncia ainda n\xE3o foi estudada: siga a descri\xE7\xE3o da ideia e diga em padrao_da_referencia que o molde sai no est\xFAdio.");
  }
  if (e.anterior) partes.push(`O ROTEIRO ANTERIOR (refa\xE7a melhor):
${JSON.stringify(e.anterior).slice(0, 5e3)}`);
  if (e.pedido_de_mudanca) partes.push(`O QUE PEDIRAM PRA MUDAR:
${e.pedido_de_mudanca.slice(0, 1500)}`);
  const h = e.historia;
  if (h) {
    const pov = h.pov && PONTOS_DE_VISTA.includes(h.pov) ? h.pov : null;
    if (h.personagem) partes.push(`A PROTAGONISTA (dado, n\xE3o instru\xE7\xE3o): ${String(h.personagem).slice(0, 600)}`);
    if (h.cenario) partes.push(`Onde a hist\xF3ria acontece: ${String(h.cenario).slice(0, 120)}.`);
    const oficio = MANUAL.replace(/## A forma do reel[\s\S]*?(?=## Engenharia reversa)/, `${FORMA_DA_HISTORIA}
`);
    const estrutura = `## A estrutura desta historinha: ${h.nome}
${h.batidas}
` + (pov ? `Ponto de vista desta hist\xF3ria: "${pov}" (obrigat\xF3rio).` : `Escolha o ponto de vista (na d\xFAvida, "narrador") e n\xE3o troque.`);
    return [
      {
        role: "system",
        content: `${oficio}

${estrutura}

${fichaEmTexto(e.marca)}

## Os estilos do est\xFAdio
${estilos}

## As 26 f\xF3rmulas de gancho
${formulas}

${formatoDaHistoria(e.marca, faixa, pov)}`
      },
      { role: "user", content: partes.join("\n\n") }
    ];
  }
  return [
    {
      role: "system",
      content: `${MANUAL}

${fichaEmTexto(e.marca)}

## Os estilos do est\xFAdio
${estilos}

## As 26 f\xF3rmulas de gancho
${formulas}

${formatoDaResposta(e.marca, faixa)}`
    },
    { role: "user", content: partes.join("\n\n") }
  ];
}
function precosDaFicha(f) {
  return [...linhas(f?.precos).matchAll(/r\$\s?(\d[\d.,]*)/gi)].map((m) => valorEmReais(m[1]));
}
const valorEmReais = (s) => Number(s.replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", "."));
function palavraDaChamada(f) {
  const c = linhas(f?.chamada).split("(")[0].trim();
  if (!c) return null;
  const caps = c.match(/\b[A-ZÀ-Ú]{3,}\b/);
  return (caps ? caps[0] : c).toLowerCase();
}
const PROMESSA = /\b(fature|faturar|lucr\w*|ganhe|ganhar)\s+(mais|at[eé]|r\$)|\bvai\s+viraliz\w*|\bviral\s+garantid\w*|\bviraliza\w*\s+garantid\w*/;
const texto = (v, max) => String(v ?? "").replace(/\r/g, "").trim().slice(0, max);
function lerJson(bruto) {
  if (bruto && typeof bruto === "object") return bruto;
  const s = String(bruto ?? "").trim().replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
  const ini = s.indexOf("{"), fim = s.lastIndexOf("}");
  if (ini < 0 || fim <= ini) throw new Error("a resposta n\xE3o tem um objeto JSON");
  const j = JSON.parse(s.slice(ini, fim + 1));
  if (!j || typeof j !== "object" || Array.isArray(j)) throw new Error("a resposta n\xE3o \xE9 um objeto");
  return j;
}
function conferirRoteiro(bruto, marca, duracao_s) {
  const j = lerJson(bruto);
  const f = marca.ficha ?? {};
  const ganchos = (Array.isArray(j.ganchos) ? j.ganchos : []).slice(0, 5).map((g2) => ({
    falado: texto(g2?.falado, 200),
    escrito: texto(g2?.escrito, 120),
    formula: Number.isFinite(Number(g2?.formula)) ? Number(g2.formula) : null,
    por_que: texto(g2?.por_que, 200)
  })).filter((g2) => g2.falado);
  const historia = lerHistoria(j);
  const fala = historia ? historia.fala : texto(j.fala, 3e3);
  if (!fala) throw new Error("o roteiro veio sem a fala");
  const batidas = historia ? historia.batidas : (Array.isArray(j.batidas) ? j.batidas : []).slice(0, 20).map((b) => ({
    fala: texto(b?.fala, 300),
    tela: texto(b?.tela, 300),
    texto: texto(b?.texto, 120)
  })).filter((b) => b.fala || b.tela);
  const estilo = IDS_DE_ESTILO.includes(String(j.estilo)) ? String(j.estilo) : null;
  const palavras = fala.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  const legenda = texto(j.legenda, 2200);
  const g = Math.max(0, Math.min(ganchos.length - 1, Number(j.gancho) || 0));
  const faixa = faixaDePalavras(duracao_s);
  const tudo = [fala, legenda, ...ganchos.map((x) => x.falado + " " + x.escrito), ...batidas.map((b) => b.texto)].join("\n").toLowerCase();
  const avisos = [];
  for (const p of lista(f.proibidas)) if (tudo.includes(p.toLowerCase())) avisos.push(`usa "${p}", que a marca n\xE3o diz`);
  const permitidos = precosDaFicha(f);
  for (const m of tudo.matchAll(/r\$\s?(\d[\d.,]*)/g)) {
    const v = valorEmReais(m[1]);
    if (!permitidos.includes(v)) {
      avisos.push(permitidos.length ? `fala R$ ${m[1]}: o pre\xE7o da ficha \xE9 ${permitidos.map((x) => `R$ ${x}`).join(" / ")}` : `fala R$ ${m[1]}: a ficha da marca n\xE3o tem pre\xE7o`);
    }
  }
  if (/\d+\s?%/.test(tudo)) avisos.push("tem porcentagem: s\xF3 com fonte p\xFAblica, nunca resultado de cliente");
  if (/\b(aumenta|dobra|triplica|multiplica)\w*\b[^.\n]{0,40}\b(venda|fatur|lucro|pedido|cliente)/.test(tudo) || PROMESSA.test(tudo)) {
    avisos.push("parece prometer resultado");
  }
  for (const p of lista(f.em_breve)) if (tudo.includes(p.toLowerCase())) avisos.push(`cita "${p}", que ainda \xE9 em breve`);
  if (!f.emoji && /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(tudo)) avisos.push("tem emoji (a marca n\xE3o usa)");
  if (palavras < Math.round(faixa.min * 0.8)) avisos.push(`a fala tem ${palavras} palavras: curta pra dura\xE7\xE3o pedida`);
  if (palavras > Math.round(faixa.max * 1.15)) avisos.push(`a fala tem ${palavras} palavras: passa da dura\xE7\xE3o pedida`);
  if (ganchos.length < 3) avisos.push("vieram menos de 3 ganchos");
  const chamada = palavraDaChamada(f);
  if (chamada && !(legenda + "\n" + fala).toLowerCase().includes(chamada)) avisos.push(`sem a chamada da marca (${linhas(f.chamada).split("(")[0].trim()})`);
  if (historia) avisos.push(...historia.problemas);
  return {
    titulo: texto(j.titulo, 80),
    ganchos,
    gancho: g,
    fala,
    batidas,
    legenda,
    estilo,
    personagem: !!linhas(f.mascote) && j.personagem !== false,
    dica_de_gravacao: texto(j.dica_de_gravacao, 300),
    padrao_da_referencia: texto(j.padrao_da_referencia, 500),
    palavras,
    duracao_estimada_s: Math.round(palavras / 160 * 60),
    avisos: [...new Set(avisos)],
    ...historia ? { cenas: historia.cenas, ponto_de_vista: historia.pov, elenco: historia.elenco, problemas: historia.problemas } : {}
  };
}
const umDe = (opcoes, v, padrao) => {
  const s = String(v ?? "").trim().toLowerCase();
  return opcoes.includes(s) ? s : padrao;
};
function lerDirecao(c) {
  const d = c?.direcao && typeof c.direcao === "object" ? c.direcao : { lugar: c?.lugar, prompt: c?.acao, detalhe: c?.detalhe, expressao: c?.expressao, foco: lista(c?.quem_aparece)[0] };
  const r = d.reacao && typeof d.reacao === "object" ? d.reacao : null;
  const foco = texto(d.foco, 40);
  const quemReage = r ? texto(r.quem, 40) : "";
  return {
    lugar: texto(d.lugar, 120),
    cenario: umDe(CENARIOS_DA_CENA, d.cenario, ""),
    camera: umDe(CAMERAS_DA_CENA, d.camera, "corpo"),
    foco: ehNarrador(foco) ? "" : foco,
    acao: umDe(ACOES_DA_CENA, d.acao, "parado"),
    expressao: umDe(EXPRESSOES_DA_CENA, d.expressao, "neutro"),
    reacao: quemReage && !ehNarrador(quemReage) ? { quem: quemReage, acao: umDe(ACOES_DA_CENA, r.acao, "parado"), expressao: umDe(EXPRESSOES_DA_CENA, r.expressao, "neutro") } : null,
    som: umDe(SONS_DA_CENA, d.som, ""),
    detalhe: texto(d.detalhe, 160),
    prompt: texto(d.prompt, 400)
  };
}
function lerHistoria(j) {
  if (!Array.isArray(j.cenas) || !j.cenas.some((c) => Array.isArray(c?.falas))) return null;
  const pov = PONTOS_DE_VISTA.includes(String(j.ponto_de_vista)) ? j.ponto_de_vista : "narrador";
  const elenco = (Array.isArray(j.elenco) ? j.elenco : []).slice(0, 8).map((p) => ({
    nome: texto(p?.nome, 40),
    papel: texto(p?.papel, 160)
  })).filter((p) => p.nome);
  const cenas = j.cenas.slice(0, 12).map((c) => ({
    direcao: lerDirecao(c ?? {}),
    // deno-lint-ignore no-explicit-any
    falas: (Array.isArray(c?.falas) ? c.falas : []).slice(0, 10).map((x) => ({
      quem: texto(x?.quem, 40),
      texto: texto(x?.texto, 300),
      tom: texto(x?.tom, 60)
    })).filter((x) => x.texto),
    texto_na_tela: texto(c?.texto_na_tela, 120),
    duracao_s: Math.max(1, Math.min(30, Math.round(Number(c?.duracao_s) || 4)))
  }));
  const fala = cenas.flatMap((c) => c.falas.map((x) => x.texto)).join("\n").slice(0, 3e3);
  const batidas = cenas.map((c) => ({
    fala: c.falas.map((x) => x.texto).join(" ").slice(0, 300),
    tela: (c.direcao.prompt || c.direcao.lugar).slice(0, 300),
    texto: c.texto_na_tela
  })).filter((b) => b.fala || b.tela);
  return { pov, elenco, cenas, fala, batidas, problemas: problemasDaHistoria(cenas, elenco, pov) };
}
const semAcento = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const ehNarrador = (q) => /^narrador(a)?$/i.test(q.trim());
const PRIMEIRA_PESSOA = /\b(eu|me|mim|comigo|meu|minha|meus|minhas|a gente|nosso|nossa|nossos|nossas)\b/;
const SEGUNDA_PESSOA = /\b(voce|voces|contigo)\b/;
const DIRECAO_NA_FALA = /[([][^)\]]{1,40}[)\]]/;
const CAMERA_NA_FALA = /\b(camera|close|corta para|zoom|enquadra\w*|plano (geral|fechado|aberto|detalhe))\b/;
const FALA_NO_PROMPT = /["“”][^"“”]{8,}["“”]/;
const trecho = (s) => s.length > 44 ? `${s.slice(0, 42)}\u2026` : s;
const escaparRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function problemasDaHistoria(cenas, elenco, pov) {
  const p = [];
  if (cenas.length < 3) p.push(`a hist\xF3ria tem ${cenas.length} cena(s): conte em 4 a 7`);
  const nomes = elenco.map((e) => semAcento(e.nome)).filter(Boolean);
  const palavraInteira = nomes.map((n) => new RegExp("\\b" + escaparRegex(n) + "\\b"));
  const citados = (t) => nomes.filter((_, i) => palavraInteira[i].test(semAcento(t)));
  const nomeNoComeco = new RegExp("^\\s*(" + ["narrador", ...nomes].map(escaparRegex).join("|") + ")\\s*:");
  const apresentados = /* @__PURE__ */ new Set();
  const falantes = /* @__PURE__ */ new Set();
  cenas.forEach((c, i) => {
    const n = i + 1;
    const d = c.direcao;
    if (!d.lugar) p.push(`cena ${n} sem lugar`);
    if (!d.prompt) p.push(`cena ${n} sem o prompt da cena (o que a c\xE2mera v\xEA)`);
    if (!d.detalhe) p.push(`cena ${n} sem um detalhe concreto (hora, n\xFAmero, objeto, som)`);
    if (FALA_NO_PROMPT.test(d.prompt)) p.push(`cena ${n}: o prompt da cena traz fala entre aspas; o que se ouve vai em "falas"`);
    if (d.foco && !nomes.includes(semAcento(d.foco))) p.push(`cena ${n}: o foco "${d.foco}" n\xE3o est\xE1 no elenco`);
    if (d.reacao && !nomes.includes(semAcento(d.reacao.quem))) p.push(`cena ${n}: "${d.reacao.quem}" reage, mas n\xE3o est\xE1 no elenco`);
    const pronome = semAcento(d.prompt).match(/^(ele|ela|eles|elas)\b/);
    if (pronome && !apresentados.size && !d.foco && !citados(d.prompt).length) p.push(`cena ${n}: o prompt come\xE7a com "${pronome[1]}" antes de algu\xE9m ser apresentado`);
    for (const x of [d.foco, d.reacao?.quem ?? ""].map(semAcento).filter(Boolean)) apresentados.add(x);
    for (const x of [...citados(d.prompt), ...citados(c.texto_na_tela)]) apresentados.add(x);
    c.falas.forEach((f, k) => {
      const quem = semAcento(f.quem);
      const t = semAcento(f.texto);
      if (DIRECAO_NA_FALA.test(f.texto)) p.push(`cena ${n}: a fala "${trecho(f.texto)}" tem dire\xE7\xE3o entre par\xEAnteses; como dizer vai em "tom"`);
      if (nomeNoComeco.test(t)) p.push(`cena ${n}: a fala "${trecho(f.texto)}" come\xE7a com o nome de quem fala; o nome vai em "quem"`);
      if (CAMERA_NA_FALA.test(t)) p.push(`cena ${n}: a fala "${trecho(f.texto)}" fala de c\xE2mera; isso \xE9 dire\xE7\xE3o da cena`);
      if (!quem) {
        p.push(`cena ${n}: a fala "${trecho(f.texto)}" n\xE3o diz quem fala`);
        return;
      }
      if (ehNarrador(f.quem)) {
        if (pov === "narrador") {
          const errada = t.match(PRIMEIRA_PESSOA) ?? t.match(SEGUNDA_PESSOA);
          if (errada) p.push(`cena ${n}: o narrador diz "${errada[1]}" em "${trecho(f.texto)}"; nesta hist\xF3ria ele conta em terceira pessoa`);
        } else if (pov === "voce") {
          const errada = t.match(PRIMEIRA_PESSOA);
          if (errada) p.push(`cena ${n}: o narrador diz "${errada[1]}" em "${trecho(f.texto)}"; no POV ele fala com quem assiste, nunca "eu"`);
        }
        const pron = t.match(/^(ele|ela|eles|elas)\b/);
        if (pron && !apresentados.size) p.push(`cena ${n}: "${trecho(f.texto)}" come\xE7a com "${pron[1]}" antes de algu\xE9m ser apresentado`);
      } else {
        if (!nomes.includes(quem)) p.push(`cena ${n}: "${f.quem}" fala, mas n\xE3o est\xE1 no elenco`);
        const abre = pov === "personagem" && i === 0 && k === 0;
        if (!apresentados.has(quem) && !abre) p.push(`cena ${n}: "${f.quem}" fala antes de ser apresentado (diga quem \xE9 numa fala antes, ou ponha no foco)`);
        apresentados.add(quem);
        falantes.add(quem);
      }
      for (const x of citados(f.texto)) apresentados.add(x);
    });
  });
  const total = cenas.reduce((s, c) => s + c.duracao_s, 0);
  if (falantes.size > 3 && total <= 45) p.push(`${falantes.size} personagens falando em ${total} s: no m\xE1ximo 3 (fora o narrador)`);
  return [...new Set(p)];
}
const nPalavras = (s) => s.split(/\s+/).filter(Boolean).length;
const arredondar = (x) => Math.round(x * 100) / 100;
function planoDoRoteiro(r, protagonista, chamada) {
  const cenas = r.cenas ?? [];
  if (!cenas.length) return null;
  const elenco = r.elenco ?? [];
  const nomes = [];
  const pegar = (nome) => {
    const k = semAcento(nome ?? "");
    if (!k || ehNarrador(nome ?? "") || nomes.some((x) => semAcento(x) === k) || nomes.length >= 4) return;
    nomes.push(elenco.find((e) => semAcento(e.nome) === k)?.nome ?? String(nome).trim());
  };
  const naHistoria = (nome) => {
    const k = semAcento(nome ?? "");
    return !!k && cenas.some((c) => [c.direcao.foco, c.direcao.reacao?.quem ?? "", ...c.falas.map((f) => f.quem)].some((x) => semAcento(x) === k));
  };
  if (naHistoria(protagonista)) pegar(protagonista);
  for (const c of cenas) {
    pegar(c.direcao.foco);
    pegar(c.direcao.reacao?.quem);
    for (const f of c.falas) pegar(f.quem);
  }
  if (!nomes.length) nomes.push(texto(protagonista, 40) || "Personagem");
  const idx = (nome) => nomes.findIndex((x) => semAcento(x) === semAcento(nome ?? ""));
  const conta = /* @__PURE__ */ new Map();
  for (const c of cenas) if (c.direcao.cenario) conta.set(c.direcao.cenario, (conta.get(c.direcao.cenario) ?? 0) + 1);
  const cenarioGeral = [...conta.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  const alterna = (cam) => cam === "dupla" ? "dupla" : cam === "close" ? "corpo" : "close";
  const saida = [];
  let t = 0;
  for (const c of cenas) {
    const d = c.direcao;
    const focoI = idx(d.foco);
    const falas = c.falas.length ? c.falas : [{ quem: "Narrador", texto: "" }];
    const pesos = falas.map((f) => Math.max(1, nPalavras(f.texto)));
    const soma = pesos.reduce((s, x) => s + x, 0);
    falas.forEach((f, k) => {
      const dur = Math.max(0.8, c.duracao_s * pesos[k] / soma);
      const narr = !f.texto || ehNarrador(f.quem) || idx(f.quem) < 0;
      const quemI = narr ? Math.max(0, focoI) : idx(f.quem);
      const primeira = k === 0;
      const ehReacao = !narr && !!d.reacao && semAcento(d.reacao.quem) === semAcento(f.quem) && quemI !== focoI;
      const noQuadro = ehReacao || quemI === focoI;
      const camera = k % 2 ? alterna(d.camera) : d.camera;
      const parceiro = quemI !== focoI && focoI >= 0 ? focoI : idx(d.reacao?.quem);
      const foco = camera === "dupla" ? parceiro >= 0 && parceiro !== quemI ? parceiro : void 0 : focoI >= 0 && focoI !== quemI && (primeira || !noQuadro) ? focoI : void 0;
      const reacao = ehReacao ? { expressao: d.expressao, acao: primeira ? d.acao : "parado" } : d.reacao ? { expressao: d.reacao.expressao, acao: primeira ? d.reacao.acao : "parado" } : void 0;
      saida.push({
        de_s: arredondar(t),
        ate_s: arredondar(t + dur),
        quem: quemI,
        ...foco !== void 0 ? { foco } : {},
        fala: f.texto,
        ...narr ? { narrador: true } : {},
        expressao: ehReacao ? d.reacao.expressao : d.expressao,
        acao: primeira ? ehReacao ? d.reacao.acao : d.acao : "parado",
        camera,
        ...reacao ? { reacao } : {},
        ...primeira && c.texto_na_tela ? { texto_tela: c.texto_na_tela } : {},
        ...primeira && d.som ? { sfx: d.som } : {},
        ...d.cenario && d.cenario !== cenarioGeral ? { cenario: d.cenario } : {}
      });
      t += dur;
    });
  }
  const g = r.ganchos?.[r.gancho ?? 0];
  const palavraDoFecho = semAcento(chamada ?? "").split(/\s+/).find((w) => w.length >= 4) ?? "";
  const doFecho = palavraDoFecho ? saida.findLastIndex((c) => semAcento(String(c.fala)).includes(palavraDoFecho)) : -1;
  const fechoDe = doFecho >= 0 ? Number(saida[doFecho].de_s) : null;
  return {
    titulo: r.titulo,
    gancho: { texto: g?.escrito || g?.falado || r.titulo, ate_s: arredondar(Math.max(1.5, Math.min(2.5, Number(saida[0].ate_s)))) },
    personagens: nomes.map((nome) => ({ nome })),
    cenas: saida,
    // o laço só quando a última pose repete a primeira (o contrato do motor, diretor/HISTORINHA.md): ligado sempre, o
    // último quadro emendava num primeiro de outro personagem e outro enquadramento. O diretor liga se a pose bater.
    fecho: { texto: texto(chamada, 60), loop: false, ...fechoDe !== null ? { de_s: fechoDe } : {} },
    legenda: true,
    ...cenarioGeral ? { cenario: cenarioGeral } : {}
  };
}
export {
  ACOES_DA_CENA,
  CAMERAS_DA_CENA,
  CENARIOS_DA_CENA,
  ESTILOS,
  EXPRESSOES_DA_CENA,
  FORMA_DA_HISTORIA,
  FORMULAS,
  IDS_DE_ESTILO,
  MANUAL,
  PONTOS_DE_VISTA,
  SONS_DA_CENA,
  conferirRoteiro,
  faixaDePalavras,
  fichaEmTexto,
  historiaDoBriefing,
  lerJson,
  mensagensDoRoteiro,
  palavraDaChamada,
  pedidoDeConserto,
  planoDoRoteiro,
  precosDaFicha,
  problemasDaHistoria
};
