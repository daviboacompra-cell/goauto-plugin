// AS TRAVAS PEQUENAS que mais de uma peça usa (19/11/2026, auditoria do MCP):
//   · o texto de fora (título, nome de marca, nome de arquivo) numa linha só, pra aparecer FORA de uma cerca sem virar
//     instrução, cabeçalho ou lacuna de modelo; e a cerca, pra tudo o que é texto livre de quem pediu;
//   · o caminho montado com dado do servidor (o slug, o id do arquivo, o `meta.local`) que nunca sai da pasta;
//   · a conferência dos argumentos de uma ferramenta contra o `inputSchema` dela (o MCP manda o servidor validar, e o
//     erro volta como erro da FERRAMENTA, com o que corrigir, pra o modelo tentar de novo).
// Zero dependência: só o que o Node já traz.
import path from "node:path";

/** o slug de um vídeo (o mesmo do banco): letras minúsculas, números e hífen */
export const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** os ids que viram nome de arquivo (o id do arquivo no banco é um uuid): só letra, número e hífen */
const ID = /^[A-Za-z0-9-]{1,64}$/;

export function idSeguro(id, rotulo = "id") {
  const t = String(id ?? "");
  if (!ID.test(t)) throw new Error(`${rotulo} inválido vindo do painel`);
  return t;
}

/**
 * Texto de fora numa linha só: sem quebra, sem caractere de controle, sem crase (não abre bloco de código) e sem
 * chave dupla (não vira lacuna {{X}} de modelo), com teto de tamanho.
 */
export function umaLinha(t, max = 120) {
  const s = String(t ?? "")
    .replace(/[\u0000-\u001f\u007f-\u009f]+/g, " ") // controle (C0, DEL e C1, com o NEL); o \s abaixo pega U+2028/9
    .replaceAll("`", "'")
    .replaceAll("{{", "{ {")
    .replaceAll("}}", "} }")
    .replace(/\s+/g, " ")
    .trim();
  return s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s;
}

/** a cerca do texto livre de quem pediu: um bloco de 4 crases que o texto de dentro não consegue fechar */
export const cerca = (t) => "````text\n" + String(t ?? "").replaceAll("````", "'''") + "\n````";

/** o caminho relativo `rel` fica dentro de `base`? Devolve o absoluto; se escapar (.., absoluto, outra unidade), lança */
export function dentroDe(base, rel, rotulo = "caminho") {
  const b = path.resolve(base);
  const alvo = path.resolve(b, String(rel ?? ""));
  const r = path.relative(b, alvo);
  if (!r || r === ".." || r.startsWith(`..${path.sep}`) || path.isAbsolute(r)) {
    throw new Error(`${rotulo} fora da pasta do projeto: ${umaLinha(rel, 80)}`);
  }
  return alvo;
}

/* ── a conferência de um valor contra um JSON Schema (o pedaço que as ferramentas usam) ─────────────────────────── */
const TIPOS = {
  string: (v) => typeof v === "string",
  number: (v) => typeof v === "number" && Number.isFinite(v),
  integer: (v) => Number.isInteger(v),
  boolean: (v) => typeof v === "boolean",
  array: (v) => Array.isArray(v),
  object: (v) => v !== null && typeof v === "object" && !Array.isArray(v),
  null: (v) => v === null,
};
const NOMES = { string: "texto", number: "número", integer: "número inteiro", boolean: "true ou false", array: "lista", object: "objeto", null: "null" };

export const ehObjeto = TIPOS.object;

/**
 * Confere `valor` contra `esquema` (type, enum, properties, required, items, maxItems, minItems; o resto é ignorado).
 * Devolve a lista de problemas em português, vazia quando confere.
 */
export function conferirEsquema(esquema, valor, onde = "") {
  const erros = [];
  if (!esquema || typeof esquema !== "object") return erros;
  const rotulo = onde || "o valor";
  if (esquema.type !== undefined) {
    const tipos = [].concat(esquema.type);
    if (!tipos.some((t) => TIPOS[t]?.(valor))) {
      erros.push(`${rotulo} tem que ser ${tipos.map((t) => NOMES[t] ?? t).join(" ou ")}`);
      return erros;
    }
  }
  if (Array.isArray(esquema.enum) && !esquema.enum.some((e) => e === valor)) {
    erros.push(`${rotulo} tem que ser ${esquema.enum.map((e) => JSON.stringify(e)).join(" ou ")}`);
  }
  if (Array.isArray(valor)) {
    if (Number.isInteger(esquema.maxItems) && valor.length > esquema.maxItems) erros.push(`${rotulo}: no máximo ${esquema.maxItems}`);
    if (Number.isInteger(esquema.minItems) && valor.length < esquema.minItems) erros.push(`${rotulo}: no mínimo ${esquema.minItems}`);
    if (esquema.items) valor.forEach((v, i) => erros.push(...conferirEsquema(esquema.items, v, `${onde}[${i}]`)));
  } else if (TIPOS.object(valor)) {
    for (const k of Array.isArray(esquema.required) ? esquema.required : []) {
      if (valor[k] === undefined) erros.push(`falta ${onde ? `${onde}.` : ""}${k}`);
    }
    for (const [k, sub] of Object.entries(esquema.properties ?? {})) {
      if (valor[k] !== undefined) erros.push(...conferirEsquema(sub, valor[k], onde ? `${onde}.${k}` : k));
    }
  }
  return erros;
}
