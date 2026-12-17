// O ÁUDIO GERADO FORA (18/11/2026): a ElevenLabs (o MCP dela, ligado no programa do assinante com a conta DELE) gera o
// efeito sonoro, a trilha e, quando o pedido não tem voz gravada, a narração. O arquivo nasce fora do projeto (a pasta
// que o MCP local usa, ou um link do MCP hospedado), e o diretor não roda comando de terminal: esta peça traz o arquivo
// pra dentro do projeto, com trava.
//   · só áudio (mp3, wav, m4a, ogg, flac, opus), até 60 MB;
//   · arquivo local só de dentro da pasta da pessoa (nunca de pasta do sistema), conferido pelo caminho REAL (uma
//     pasta-atalho no meio do caminho não leva pra fora), nunca de pasta escondida (as que começam com ponto, onde os
//     programas guardam configuração e acesso) e nunca um atalho;
//   · link só https e só da ElevenLabs (*.elevenlabs.io), https até o fim dos redirecionamentos, com prazo de 3 min,
//     e a resposta tem que ser áudio (contado enquanto chega: passou de 60 MB, para);
//   · o nome vira slug (sem caminho): sfx/<nome>.<ext>, trilha/<nome>.<ext>; a narração vira a voz do vídeo
//     (narracao.wav + palavras.json + picos.json), pelo mesmo preparar-narracao do motor.
// O painel nunca vê a chave nem o login da ElevenLabs: isso fica entre o programa do assinante e a ElevenLabs.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export const TIPOS_DE_AUDIO = ["sfx", "trilha", "narracao"];
const EXTENSOES = new Set([".mp3", ".wav", ".m4a", ".ogg", ".flac", ".opus"]);
const LIMITE = 60 * 1024 * 1024;

export const nomeLimpo = (n, reserva = "audio") =>
  (String(n ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40)) || reserva;

/** o arquivo local pode entrar? (dentro da pasta da pessoa, áudio, tamanho ok, não é atalho) */
export function conferirLocal(origem, casa = os.homedir()) {
  const pedido = path.resolve(String(origem));
  const ext = path.extname(pedido).toLowerCase();
  if (!EXTENSOES.has(ext)) throw new Error(`só áudio (${[...EXTENSOES].join(", ")}): "${path.basename(pedido)}" não é`);
  let st;
  try { st = fs.lstatSync(pedido); } catch { throw new Error(`não achei o arquivo ${path.basename(pedido)}`); }
  if (st.isSymbolicLink()) throw new Error("atalho não entra: aponte o arquivo de verdade");
  // o caminho REAL (sem pasta-atalho no meio) é que tem que estar dentro da pasta da pessoa
  const real = fs.realpathSync(pedido);
  let raiz;
  try { raiz = fs.realpathSync(path.resolve(casa)); } catch { raiz = path.resolve(casa); }
  const rel = path.relative(raiz, real);
  if (!rel || rel === ".." || rel.startsWith(`..${path.sep}`) || path.isAbsolute(rel)) throw new Error("o arquivo tem que estar dentro da sua pasta de usuário");
  if (rel.split(path.sep).slice(0, -1).some((d) => d.startsWith("."))) throw new Error("arquivo de pasta escondida (que começa com ponto) não entra");
  if (!st.isFile()) throw new Error("não é um arquivo");
  if (st.size > LIMITE) throw new Error(`o arquivo tem ${(st.size / 1048576).toFixed(0)} MB (máximo 60)`);
  if (st.size < 512) throw new Error("o arquivo está vazio");
  return { real, ext };
}

/** o link pode entrar? (https, ElevenLabs) */
export function conferirLink(origem) {
  let u;
  try { u = new URL(String(origem)); } catch { throw new Error("o link não é válido"); }
  if (u.protocol !== "https:") throw new Error("só link https");
  const host = u.hostname.toLowerCase();
  if (host !== "elevenlabs.io" && !host.endsWith(".elevenlabs.io")) throw new Error("link só da ElevenLabs (elevenlabs.io)");
  return u;
}

const extDoTipo = (ct) => (/wav/.test(ct) ? ".wav" : /ogg|opus/.test(ct) ? ".ogg" : /flac/.test(ct) ? ".flac" : /mp4|m4a|aac/.test(ct) ? ".m4a" : ".mp3");

/** baixa o link pra um arquivo temporário (áudio, até 60 MB) */
export async function baixar(u, pastaTemp) {
  const r = await fetch(u, { redirect: "follow", signal: AbortSignal.timeout(3 * 60_000) });
  const cancelar = () => r.body?.cancel?.().catch(() => {});
  if (r.url && new URL(r.url).protocol !== "https:") { await cancelar(); throw new Error("o link saiu do https no caminho"); }
  if (!r.ok) { await cancelar(); throw new Error(`a ElevenLabs respondeu ${r.status}`); }
  const ct = String(r.headers.get("content-type") ?? "");
  if (!/^audio\/|application\/octet-stream/.test(ct)) { await cancelar(); throw new Error(`o link não é áudio (${ct || "sem tipo"})`); }
  const tam = Number(r.headers.get("content-length") ?? 0);
  if (tam > LIMITE) { await cancelar(); throw new Error("o áudio passa de 60 MB"); }
  // contado enquanto chega: um servidor que não diz o tamanho não enche a memória
  const pedacos = [];
  let total = 0;
  for await (const pedaco of r.body ?? []) {
    total += pedaco.length;
    if (total > LIMITE) throw new Error("o áudio passa de 60 MB");
    pedacos.push(pedaco);
  }
  const buf = Buffer.concat(pedacos);
  fs.mkdirSync(pastaTemp, { recursive: true });
  const dest = path.join(pastaTemp, `baixado-${Date.now()}${extDoTipo(ct)}`);
  fs.writeFileSync(dest, buf);
  return dest;
}

/**
 * Traz o áudio pro projeto. Devolve { arquivo (relativo ao publico/), absoluto, narracao: bool }.
 * A narração NÃO é preparada aqui (é um script do motor, longo): quem chama roda o preparar-narracao com `absoluto`.
 */
export async function guardarAudio({ origem, tipo, nome }, p, { casa = os.homedir() } = {}) {
  if (!TIPOS_DE_AUDIO.includes(tipo)) throw new Error(`tipo "${tipo}": use sfx, trilha ou narracao`);
  if (!origem) throw new Error("falta a origem (o caminho do arquivo ou o link da ElevenLabs)");
  const ehLink = /^https?:\/\//i.test(String(origem));
  const fonte = ehLink ? await baixar(conferirLink(origem), path.join(p.estudo, "audio-baixado")) : conferirLocal(origem, casa).real;
  const ext = path.extname(fonte).toLowerCase();
  if (tipo === "narracao") {
    const dest = path.join(p.estudo, `narracao-elevenlabs${ext}`);
    fs.mkdirSync(p.estudo, { recursive: true });
    fs.copyFileSync(fonte, dest);
    return { arquivo: null, absoluto: dest, narracao: true };
  }
  const pasta = path.join(p.publico, tipo);
  fs.mkdirSync(pasta, { recursive: true });
  const base = nomeLimpo(nome, tipo === "sfx" ? "efeito" : "trilha");
  let final = `${base}${ext}`;
  for (let i = 2; fs.existsSync(path.join(pasta, final)); i++) final = `${base}-${i}${ext}`;
  fs.copyFileSync(fonte, path.join(pasta, final));
  return { arquivo: `${tipo}/${final}`, absoluto: path.join(pasta, final), narracao: false };
}
