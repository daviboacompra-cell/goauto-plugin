// O MOTOR NESTE COMPUTADOR (~/cordena-editor/motor): o modelo Remotion, o diretor e os estilos, baixados do Cordena
// Editor por link assinado (só máquina pareada de conta que produz). O pacote é UM JSON com os arquivos dentro, e o
// sha256 dele vem do servidor: arquivo corrompido ou trocado no caminho não é instalado.
//
// Atualizar não apaga o trabalho: `projetos/` (os vídeos), `src/projetos/<slug>/` (as cenas que o diretor escreveu),
// `node_modules/` e `sfx/` ficam. Sai só o arquivo que a versão anterior instalou e a nova não traz mais.
import { spawn, spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { NO_GOAUTO } from "./config.mjs";
import { CASA, baixarUrl, funcao } from "./nuvem.mjs";

export const MOTOR = path.join(CASA, "motor");
const ARQ_INSTALADO = path.join(MOTOR, ".instalado.json");
const sha = (b) => crypto.createHash("sha256").update(b).digest("hex");
const CAMINHO = /^[A-Za-z0-9._\-/]+$/;

export function motorInstalado() {
  try { return JSON.parse(fs.readFileSync(ARQ_INSTALADO, "utf8")); } catch { return null; }
}

/** o ambiente dos scripts do motor: o Whisper mora em ~/cordena-editor/whisper (baixa uma vez, ~500 MB) */
export function ambiente() {
  // quem já usa o Cordena Editor neste computador não baixa o reconhecimento de voz de novo (~500 MB)
  const doCordena = path.join(os.homedir(), "cordena-editor", "whisper"), daqui = path.join(CASA, "whisper");
  return { ...process.env, ESTUDIO_WHISPER: process.env.ESTUDIO_WHISPER ?? (NO_GOAUTO && !fs.existsSync(daqui) && fs.existsSync(doCordena) ? doCordena : daqui) };
}

/* os programas que o servidor abriu (render, preparo da voz, npm): morrem junto com ele, pra um render órfão não
   escrever na saida/ enquanto a sessão nova renderiza o mesmo pedido */
const filhos = new Set();

/** encerra o programa e o que ele abriu (no Windows, a árvore inteira: o render abre o Chrome e o ffmpeg) */
function encerrar(filho) {
  if (filho.exitCode !== null || filho.signalCode !== null) return;
  try {
    if (process.platform === "win32" && filho.pid) spawnSync("taskkill", ["/pid", String(filho.pid), "/T", "/F"], { stdio: "ignore", windowsHide: true });
    else filho.kill("SIGTERM");
  } catch { /* já tinha saído */ }
}

export function matarFilhos() {
  for (const f of filhos) encerrar(f);
  filhos.clear();
}

/**
 * Roda um programa com prazo. `aoLer` recebe cada linha (o andamento). Devolve { codigo, saida } e nunca lança por
 * código de saída: quem chama decide.
 */
export function rodar(cmd, args, { cwd = MOTOR, prazoMs = 30 * 60_000, aoLer, shell = false } = {}) {
  return new Promise((resolve, reject) => {
    const filho = spawn(cmd, args, { cwd, env: ambiente(), shell, windowsHide: true });
    filhos.add(filho);
    let saida = "";
    let resto = "";
    const ler = (t) => {
      saida = (saida + t).slice(-200_000);
      resto += t;
      const linhas = resto.split(/\r?\n/);
      resto = linhas.pop() ?? "";
      for (const l of linhas) if (l.trim()) aoLer?.(l);
    };
    // texto inteiro: um caractere acentuado partido entre dois pedaços não vira lixo
    filho.stdout.setEncoding("utf8");
    filho.stderr.setEncoding("utf8");
    filho.stdout.on("data", ler);
    filho.stderr.on("data", ler);
    const prazo = setTimeout(() => { encerrar(filho); reject(new Error(`${path.basename(String(args[0] ?? cmd))}: passou de ${Math.round(prazoMs / 60_000)} min`)); }, prazoMs);
    filho.on("error", (e) => { clearTimeout(prazo); filhos.delete(filho); reject(e); });
    filho.on("close", (codigo) => {
      clearTimeout(prazo);
      filhos.delete(filho);
      if (resto.trim()) aoLer?.(resto);
      resolve({ codigo, saida });
    });
  });
}

/** a última linha RESULTADO {json} que todo script do motor imprime */
export function resultadoDe(saida) {
  const linha = String(saida).split(/\r?\n/).reverse().find((l) => l.startsWith("RESULTADO "));
  try { return linha ? JSON.parse(linha.slice("RESULTADO ".length)) : null; } catch { return null; }
}

/** um script do motor (node scripts/<nome>) */
export async function script(nome, args, { aoLer, prazoMs } = {}) {
  const r = await rodar(process.execPath, [path.join(MOTOR, "scripts", nome), ...args], { aoLer, prazoMs });
  return { ...r, res: resultadoDe(r.saida) };
}

/**
 * Instala ou atualiza o motor. Sem mudança de versão, só confere as dependências. `avisar(passo)` conta o andamento.
 * Devolve { versao, mudou, dependencias }.
 */
// escala (07/11): o /estudio chama instalar_motor toda vez; perguntar à função a cada chamada era 1 invocação por
// sessão de trabalho. O motor muda raramente: a pergunta vale uma hora (a mesma lei da "config em memória").
const VALIDADE_DA_CONFERENCIA_MS = 60 * 60_000;

export async function instalarMotor(avisar = () => {}, { forcar = false } = {}) {
  const ja = motorInstalado();
  if (!forcar && ja?.versao && Date.now() - Date.parse(ja.conferido_em ?? "") < VALIDADE_DA_CONFERENCIA_MS) {
    return { versao: ja.versao, mudou: false, dependencias: await garantirDependencias(avisar) };
  }
  avisar("perguntando ao Cordena Editor qual é o motor de agora");
  const m = await funcao({ acao: "motor" });
  if (!/^[0-9a-f]{64}$/.test(String(m.sha256 ?? "")) || !m.url) throw new Error("o Cordena Editor devolveu um motor fora do formato");
  const antes = motorInstalado();
  let mudou = false;
  if (antes?.versao !== m.versao) {
    avisar(`baixando o motor ${m.versao} (${Math.round((m.bytes ?? 0) / 1024)} KB)`);
    const tmp = path.join(CASA, ".baixando", `motor-${Date.now()}.json`);
    // o teto é o tamanho que o servidor anunciou (o sha256 confere o resto); sem anúncio, 512 MB
    await baixarUrl(m.url, tmp, 10 * 60_000, { limite: Number(m.bytes) > 0 ? Number(m.bytes) : 512 * 1024 ** 2 });
    const corpo = fs.readFileSync(tmp);
    fs.rmSync(path.dirname(tmp), { recursive: true, force: true });
    if (sha(corpo) !== m.sha256) throw new Error("o motor baixado não confere (sha256 diferente): nada foi instalado");
    const pacote = JSON.parse(corpo.toString("utf8"));
    if (pacote?.formato !== 1 || !Array.isArray(pacote.arquivos)) throw new Error("pacote do motor em formato desconhecido");

    // confere TUDO antes de escrever qualquer coisa
    const novos = pacote.arquivos.map((a) => {
      const caminho = String(a?.caminho ?? "");
      if (!CAMINHO.test(caminho) || caminho.includes("..") || caminho.startsWith("/")) throw new Error(`caminho recusado no pacote: ${caminho}`);
      if (/^(projetos|node_modules)\//.test(caminho)) throw new Error(`o pacote não pode escrever em ${caminho}`);
      const bytes = Buffer.from(String(a.base64 ?? ""), "base64");
      if (sha(bytes) !== a.sha256) throw new Error(`arquivo corrompido no pacote: ${caminho}`);
      return { caminho, bytes };
    });
    avisar(`instalando ${novos.length} arquivos em ${MOTOR}`);
    const ficam = new Set(novos.map((a) => a.caminho));
    for (const velho of antes?.arquivos ?? []) {
      if (!ficam.has(velho) && CAMINHO.test(velho) && !velho.includes("..")) fs.rmSync(path.join(MOTOR, velho), { force: true });
    }
    for (const a of novos) {
      const destino = path.join(MOTOR, ...a.caminho.split("/"));
      fs.mkdirSync(path.dirname(destino), { recursive: true });
      fs.writeFileSync(destino, a.bytes);
    }
    const lock = novos.find((a) => a.caminho === "package-lock.json");
    fs.writeFileSync(ARQ_INSTALADO, JSON.stringify({
      versao: m.versao, instalado_em: new Date().toISOString(), arquivos: [...ficam].sort(),
      lock_sha: lock ? sha(lock.bytes) : null, deps_sha: antes?.deps_sha ?? null,
    }, null, 1));
    mudou = true;
  }
  const dependencias = await garantirDependencias(avisar);
  const agora = motorInstalado();
  if (agora) fs.writeFileSync(ARQ_INSTALADO, JSON.stringify({ ...agora, conferido_em: new Date().toISOString() }, null, 1));
  return { versao: m.versao, mudou, dependencias };
}

/** `npm ci` quando o package-lock mudou (ou falta node_modules), e os efeitos sonoros gerados em código */
async function garantirDependencias(avisar) {
  const inst = motorInstalado();
  const nm = path.join(MOTOR, "node_modules");
  let feito = "já estavam";
  if (process.env.CORDENA_EDITOR_NODE_MODULES && !fs.existsSync(nm)) {
    // só pra quem já tem o Remotion instalado (o PC do dono): uma junção em vez de baixar 600 MB de novo
    fs.symlinkSync(path.resolve(process.env.CORDENA_EDITOR_NODE_MODULES), nm, "junction");
    feito = "junção";
  } else if (!fs.existsSync(path.join(nm, "@remotion", "renderer")) || (inst?.lock_sha && inst.deps_sha !== inst.lock_sha && !fs.lstatSync(nm).isSymbolicLink())) {
    avisar("instalando as dependências (Remotion): a primeira vez leva alguns minutos");
    const npm = process.platform === "win32" ? "npm.cmd" : "npm";
    const r = await rodar(npm, ["ci", "--no-audit", "--no-fund", "--loglevel=error"], { prazoMs: 40 * 60_000, shell: process.platform === "win32" });
    if (r.codigo !== 0) throw new Error("npm ci falhou:\n" + r.saida.slice(-1500));
    feito = "instaladas";
  }
  if (inst) fs.writeFileSync(ARQ_INSTALADO, JSON.stringify({ ...inst, deps_sha: inst.lock_sha }, null, 1));
  if (!fs.existsSync(path.join(MOTOR, "sfx", "boing.wav"))) {
    avisar("gerando os efeitos sonoros");
    const r = await script("gerar-sfx.mjs", []);
    if (r.codigo !== 0) throw new Error("gerar os efeitos sonoros falhou:\n" + r.saida.slice(-800));
  }
  return feito;
}

/**
 * OS MODELOS PRONTOS (a lojinha do painel, 17/12/2026): lidos do motor INSTALADO, a mesma receita que o diretor abre (nada copiado no
 * plugin). Cada receita começa com `id: "<id>", nome: "<nome>"` (as cenas têm `titulo`, não `nome`, e ficam de fora). Sem o motor: lista vazia.
 */
export function modelosDoMotor(motor = MOTOR) {
  const base = path.join(motor, "src", "modelos");
  const arquivos = [path.join(base, "receitas.ts")];
  try { for (const n of fs.readdirSync(path.join(base, "esteticas"))) if (/^[a-z0-9-]+\.ts$/.test(n) && n !== "index.ts") arquivos.push(path.join(base, "esteticas", n)); } catch { /* sem estéticas */ }
  const vistos = new Map();
  for (const a of arquivos) {
    let texto = "";
    try { texto = fs.readFileSync(a, "utf8"); } catch { continue; }
    for (const m of texto.matchAll(/\bid:\s*"([a-z0-9-]{2,40})",\s*nome:\s*"([^"\n]{1,80})"/g)) if (!vistos.has(m[1])) vistos.set(m[1], { id: m[1], nome: m[2] });
  }
  return [...vistos.values()];
}
