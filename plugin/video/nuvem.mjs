// A CONVERSA COM O CORDENA EDITOR: o banco (RPCs da máquina, pela chave publicável + o token) e os arquivos (a função
// `estudio`, que assina links do R2). O token nunca sai em mensagem de erro nem em resultado de ferramenta.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import { ALVOS, NO_GOAUTO } from "./config.mjs";

/** onde tudo mora neste computador: ~/cordena-editor, ou ~/goauto-estudio no plugin do GO AUTO (CORDENA_EDITOR_CASA muda, pros testes) */
export const CASA = process.env.CORDENA_EDITOR_CASA ?? path.join(os.homedir(), NO_GOAUTO ? "goauto-estudio" : "cordena-editor");
const ARQ_MAQUINA = path.join(CASA, "maquina.json");

const esperarMs = (ms) => new Promise((r) => setTimeout(r, ms));
const detalheRede = (e) => (e?.cause?.message ? `${e.message} (${e.cause.message})` : String(e?.message ?? e));

/** Repete apenas falhas transitórias de transporte/gateway (oscilação de DNS/TLS ou HTTP 502/503/504). */
async function fetchResiliente(url, criarOpcoes, { tentativas = 3, atrasoMs = 500 } = {}) {
  for (let t = 1; t <= tentativas; t++) {
    try {
      const r = await fetch(url, criarOpcoes());
      if ([502, 503, 504].includes(r.status) && t < tentativas) {
        await r.body?.cancel?.().catch(() => {});
        await esperarMs(atrasoMs * t);
        continue;
      }
      return r;
    } catch (e) {
      if (t === tentativas) throw new Error(detalheRede(e), { cause: e });
      await esperarMs(atrasoMs * t);
    }
  }
}

export function lerMaquina() {
  try {
    const m = JSON.parse(fs.readFileSync(ARQ_MAQUINA, "utf8"));
    return typeof m?.token === "string" && m.token.startsWith("est_") ? m : null;
  } catch { return null; }
}

export function gravarMaquina(m) {
  fs.mkdirSync(CASA, { recursive: true });
  // só o dono do usuário lê (no Windows o modo é ignorado; a pasta do usuário já é dele)
  fs.writeFileSync(ARQ_MAQUINA, JSON.stringify(m, null, 1), { mode: 0o600 });
}

export const esconder = (texto) => String(texto ?? "").replace(/est_[A-Za-z0-9_-]+/g, "est_***");

function token() {
  const m = lerMaquina();
  if (!m) throw new Error("Este computador ainda não está pareado. No painel, abra Conectar, gere o código e use /estudio-parear <código>.");
  return m.token;
}

/** o alvo desta máquina (o pareamento grava; sem gravação, o Cordena Editor — como sempre foi) */
export function alvoDaMaquina() {
  const a = lerMaquina()?.alvo;
  return a === "goauto" || NO_GOAUTO ? "goauto" : "editor";
}
const cabecalhos = (alvo, extra = {}) => ({ ...(alvo.chave ? { apikey: alvo.chave } : {}), "Content-Type": "application/json", ...extra });

/** uma RPC do banco. As da máquina levam o token como p_token. `alvo` força um dos dois (o parear); sem ele, o da máquina. */
export async function rpc(nome, args = {}, { comToken = true, alvo = null } = {}) {
  const A = ALVOS[alvo ?? alvoDaMaquina()];
  const corpo = A.peloWorker
    ? JSON.stringify({ acao: "rpc_da_maquina", nome, args: comToken ? { p_token: token(), ...args } : args })
    : JSON.stringify(comToken ? { p_token: token(), ...args } : args);
  const r = await fetchResiliente(A.peloWorker ? `${A.funcoes}/estudio` : `${A.url}/rest/v1/rpc/${nome}`, () => ({
    method: "POST",
    headers: cabecalhos(A),
    body: corpo,
    signal: AbortSignal.timeout(30_000),
  }));
  const texto = await r.text();
  if (!r.ok) throw new Error(esconder(`${nome}: HTTP ${r.status} ${texto.slice(0, 300)}`));
  let j;
  try { j = texto ? JSON.parse(texto) : null; } catch { throw new Error(`${nome}: o ${A.nome} respondeu algo que não é JSON`); }
  return A.peloWorker ? (j?.dados ?? null) : j;
}

/** a função `estudio` (links assinados do R2 e o motor) */
export async function funcao(corpo) {
  const payload = JSON.stringify(corpo);
  const tok = token();
  const A = ALVOS[alvoDaMaquina()];
  const r = await fetchResiliente(`${A.funcoes}/estudio`, () => ({
    method: "POST",
    headers: cabecalhos(A, { "x-estudio-token": tok }),
    body: payload,
    signal: AbortSignal.timeout(30_000),
  }));
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(esconder(`${corpo.acao}: ${j.erro ?? `HTTP ${r.status}`}`));
  return j;
}

/** erro que não melhora tentando de novo (HTTP 4xx, arquivo maior que o teto): o download para na hora */
class Definitivo extends Error {}

/**
 * Baixa um link pra um arquivo, inteiro ou nada (o .parte vira o arquivo só no fim, com até 3 tentativas nas falhas
 * de rede e de gateway). `limite` (bytes) corta o download que passa do tamanho: link de fora não enche o disco.
 */
export async function baixarUrl(url, destino, prazoMs = 20 * 60_000, { limite = null } = {}) {
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  const tmp = `${destino}.parte`;
  for (let t = 1; t <= 3; t++) {
    fs.rmSync(tmp, { force: true });
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(prazoMs) });
      if ([502, 503, 504].includes(r.status) && t < 3) {
        await r.body?.cancel?.().catch(() => {});
        await esperarMs(600 * t);
        continue;
      }
      if (!r.ok || !r.body) {
        await r.body?.cancel?.().catch(() => {});
        throw (r.status >= 400 && r.status < 500 ? new Definitivo(`download: HTTP ${r.status}`) : new Error(`download: HTTP ${r.status}`));
      }
      const declarado = Number(r.headers.get("content-length") ?? 0);
      if (limite && declarado > limite) {
        await r.body.cancel?.().catch(() => {});
        throw new Definitivo(`download: o arquivo tem ${declarado} bytes (o teto é ${limite})`);
      }
      let total = 0;
      const contar = new Transform({
        transform(pedaco, _cod, feito) {
          total += pedaco.length;
          if (limite && total > limite) feito(new Definitivo(`download: passou de ${limite} bytes`));
          else feito(null, pedaco);
        },
      });
      await pipeline(Readable.fromWeb(r.body), contar, fs.createWriteStream(tmp));
      fs.renameSync(tmp, destino);
      return destino;
    } catch (e) {
      fs.rmSync(tmp, { force: true });
      if (e instanceof Definitivo) throw new Error(e.message);
      if (t === 3) throw new Error(detalheRede(e), { cause: e });
      await esperarMs(600 * t);
    }
  }
  return destino;
}

/** um arquivo do projeto (o original que o assinante subiu), pela chave do R2. Com `bytes`, o tamanho é conferido. */
export async function baixar(chave, destino, bytes) {
  const esperado = Number(bytes) > 0 ? Number(bytes) : null;
  if (fs.existsSync(destino) && (!esperado || fs.statSync(destino).size === esperado)) return destino;
  const { urls } = await funcao({ acao: "assinar_leitura", chaves: [chave] });
  const url = urls?.[chave];
  if (!url) throw new Error("o painel não liberou a leitura de um arquivo do pedido");
  await baixarUrl(url, destino, undefined, { limite: esperado });
  if (esperado && fs.statSync(destino).size !== esperado) {
    fs.rmSync(destino, { force: true });
    throw new Error("um arquivo do pedido chegou com tamanho diferente do que o painel registrou: tente de novo");
  }
  return destino;
}

/**
 * Um arquivo num link assinado. O GO AUTO recebe até 90 MB de uma vez; acima disso a assinatura traz `parte_bytes` e ele vai em partes (cada uma tenta de
 * novo sozinha na falha de rede), lidas do disco uma por vez: o original em alta não precisa caber inteiro na memória.
 */
async function enviarArquivo(s, arquivo, oque) {
  const total = fs.statSync(arquivo).size, prazo = () => AbortSignal.timeout(20 * 60_000);
  const ou = async (r) => { if (!r.ok) throw new Error(`subir ${oque}: HTTP ${r.status} ${(await r.text()).slice(0, 200)}`); return r; };
  const parte = Number(s.parte_bytes) || 0;
  if (!parte || total <= parte) {
    const corpo = fs.readFileSync(arquivo);
    await ou(await fetchResiliente(s.url_put, () => ({ method: "PUT", headers: { "Content-Type": s.content_type }, body: corpo, signal: prazo() })));
    return;
  }
  const { id } = await (await ou(await fetchResiliente(`${s.url_put}&partes=abrir`, () => ({ method: "POST", signal: prazo() })))).json();
  const partes = [], f = fs.openSync(arquivo, "r");
  try {
    for (let n = 1, de = 0; de < total; n++, de += parte) {
      const pedaco = Buffer.alloc(Math.min(parte, total - de));
      fs.readSync(f, pedaco, 0, pedaco.length, de);
      partes.push(await (await ou(await fetchResiliente(`${s.url_put}&id=${encodeURIComponent(id)}&parte=${n}`, () => ({ method: "PUT", body: pedaco, signal: prazo() })))).json());
    }
  } finally { fs.closeSync(f); }
  await ou(await fetchResiliente(`${s.url_put}&id=${encodeURIComponent(id)}&partes=fechar`, () => ({ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ partes }), signal: prazo() })));
}

/** a entrega inteira: UMA assinatura pro lote (escala: eram 4 invocações por vídeo), depois os PUTs direto no R2.
 *  Devolve as chaves na mesma ordem de `itens` ([{arquivo, nome}]). */
export async function subirVarios(projetoId, itens) {
  const s = await funcao({
    acao: "assinar_subidas", projeto: projetoId,
    arquivos: itens.map((it) => ({ nome: it.nome, ext: path.extname(it.arquivo).slice(1).toLowerCase(), tamanho: fs.statSync(it.arquivo).size })),
  });
  if (!Array.isArray(s.subidas) || s.subidas.length !== itens.length) throw new Error("o Cordena Editor não assinou a entrega inteira");
  const chaves = [];
  for (const [i, sub] of s.subidas.entries()) {
    await enviarArquivo(sub, itens[i].arquivo, itens[i].nome);
    chaves.push(sub.chave);
  }
  return chaves;
}

/** PUT num link já assinado pela função (`{url_put, content_type}`) */
export async function putAssinado(s, arquivo) {
  await enviarArquivo(s, arquivo, path.basename(arquivo));
}

export async function subir(projetoId, arquivo, nome) {
  const ext = path.extname(arquivo).slice(1).toLowerCase();
  const s = await funcao({ acao: "assinar_subida", projeto: projetoId, nome, ext, tamanho: fs.statSync(arquivo).size });
  await enviarArquivo(s, arquivo, nome);
  return s.chave;
}
