#!/usr/bin/env node
// O PLUGIN GO AUTO: as automações do GO AUTO no seu programa de IA (Claude Code, Antigravity ou qualquer um que fale MCP).
// Cada automação tem a sua chave: no painel, a automação → "Conectar ao Claude" → "Gerar código" (6 caracteres, 10 minutos); aqui,
// /goauto-parear CÓDIGO troca o código pela chave daquela automação e guarda em ~/goauto/automacoes.json. A chave nunca aparece na
// conversa. A IA lê, confere, ajusta o rascunho e testa a automação no Simulador — quem publica é você, no painel.
//
// Protocolo: MCP por stdio, JSON-RPC 2.0, uma mensagem por linha. Nada além de JSON-RPC sai no stdout (o resto vai pro stderr).
// Sem dependências: só o Node 18+.
import os from "node:os";
import readline from "node:readline";
import { argumentosPraLa, escolher, esconder, ferramentasDaqui, gravarPareadas, lerPareadas } from "./nucleo.mjs";

const VERSAO = "0.1.0";
const BASE = (process.env.GOAUTO_URL ?? "https://tarot-cerebro.oddbrowser.workers.dev").replace(/\/$/, "");
const PROTOCOLOS = ["2025-06-18", "2025-03-26", "2024-11-05"];

const enviar = (m) => process.stdout.write(JSON.stringify(m) + "\n");
const texto = (t, erro = false) => ({ content: [{ type: "text", text: esconder(t) }], ...(erro ? { isError: true } : {}) });

async function goauto(token, method, params) {
  const r = await fetch(`${BASE}/f/goauto-mcp`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
    signal: AbortSignal.timeout(170_000),
  });
  const j = await r.json().catch(() => null);
  if (!j) throw new Error(`o GO AUTO respondeu ${r.status}`);
  if (j.error) throw new Error(j.error.message ?? "erro do GO AUTO");
  return j.result;
}

let remotas = null;   // as ferramentas do GO AUTO (lidas com a chave da 1ª automação pareada)
async function ferramentasRemotas() {
  if (remotas) return remotas;
  const lista = lerPareadas();
  if (!lista.length) return [];
  for (const a of lista) {
    try {
      const r = await goauto(a.token, "tools/list", {});
      remotas = ferramentasDaqui(r?.tools);
      return remotas;
    } catch (e) { console.error("[goauto] não li as ferramentas com a chave de", a.nome, "—", esconder(e?.message ?? e)); }
  }
  return [];
}

const LOCAIS = [
  {
    name: "parear", title: "Parear uma automação",
    description: "Conecta UMA automação do GO AUTO a este computador com o código de 6 caracteres que aparece no painel (a automação → Conectar ao Claude → Gerar código). Uma vez por automação.",
    inputSchema: { type: "object", properties: { codigo: { type: "string", description: "o código de 6 caracteres" },
      nome: { type: "string", description: "como este computador aparece no painel (opcional)" } }, required: ["codigo"] },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true },
  },
  {
    name: "automacoes", title: "Automações pareadas",
    description: "Lista as automações do GO AUTO pareadas neste computador (o nome e a conta; a chave nunca aparece).",
    inputSchema: { type: "object", properties: {} },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "esquecer", title: "Esquecer uma automação",
    description: "Tira uma automação deste computador (a chave sai do disco). Pra cortar o acesso de vez, remova o computador na automação, no painel.",
    inputSchema: { type: "object", properties: { automacao: { type: "string", description: "nome ou id da automação" } }, required: ["automacao"] },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
  },
];

async function chamarLocal(nome, a) {
  if (nome === "automacoes") {
    const lista = lerPareadas();
    if (!lista.length) return texto("Nenhuma automação pareada. No painel: a automação → Conectar ao Claude → Gerar código; aqui: /goauto-parear CÓDIGO.");
    return texto(lista.map((x) => `• ${x.nome} (conta ${x.conta ?? "?"}) — pareada em ${String(x.pareado_em ?? "").slice(0, 10)} · id ${x.id}`).join("\n"));
  }
  if (nome === "esquecer") {
    const lista = lerPareadas();
    const x = escolher(lista, a?.automacao);
    gravarPareadas(lista.filter((y) => y.id !== x.id));
    remotas = null;
    enviar({ jsonrpc: "2.0", method: "notifications/tools/list_changed" });
    return texto(`Esqueci "${x.nome}" neste computador. Pra cortar o acesso de vez, remova este computador na automação, no painel.`);
  }
  // parear
  const codigo = String(a?.codigo ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (codigo.length !== 6) throw new Error("o código tem 6 caracteres (letras e números), como aparece na automação, no painel");
  const maquina = String(a?.nome ?? "").trim().slice(0, 60) || os.hostname().slice(0, 60);
  const r = await fetch(`${BASE}/f/goauto-parear`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ codigo, maquina }), signal: AbortSignal.timeout(30_000),
  });
  const j = await r.json().catch(() => null);
  if (!j?.ok || typeof j.token !== "string") throw new Error(`Não pareou: ${j?.motivo ?? `o GO AUTO respondeu ${r.status}`}.`);
  const nova = { id: String(j.automacao?.id), nome: String(j.automacao?.nome ?? "automação"), conta: j.conta ?? null, token: j.token, maquina,
    pareado_em: new Date().toISOString() };
  gravarPareadas([...lerPareadas().filter((x) => x.id !== nova.id), nova]);
  remotas = null;
  enviar({ jsonrpc: "2.0", method: "notifications/tools/list_changed" });
  return texto(`Pareado: a automação "${nova.nome}" (conta ${nova.conta ?? "?"}) está conectada a este computador, como "${maquina}". `
    + "Agora é só pedir: ler, conferir, ajustar o rascunho ou testar ela no Simulador. Quem publica é você, no painel.");
}

async function responder(m) {
  const id = m.id;
  const ok = (result) => enviar({ jsonrpc: "2.0", id, result });
  const erro = (code, message) => enviar({ jsonrpc: "2.0", id, error: { code, message: esconder(message) } });
  switch (m.method) {
    case "initialize": {
      const pedida = String(m.params?.protocolVersion ?? "");
      return ok({
        protocolVersion: PROTOCOLOS.includes(pedida) ? pedida : PROTOCOLOS[PROTOCOLOS.length - 1],
        capabilities: { tools: { listChanged: true } },
        serverInfo: { name: "goauto", version: VERSAO },
        instructions: "GO AUTO: cada automação tem a sua chave. Sem automação pareada, peça o código (painel → a automação → Conectar ao Claude) e use a ferramenta parear. "
          + "Comece por conta_contexto; leia com fluxo_ler, confira com fluxo_conferir antes de gravar, grave com fluxo_salvar_rascunho e teste com fluxo_testar_com_ia. "
          + "Nunca publica: quem publica é o dono, no painel.",
      });
    }
    case "ping": return ok({});
    case "tools/list": return ok({ tools: [...LOCAIS, ...(await ferramentasRemotas())] });
    case "prompts/list": return ok({ prompts: [] });
    case "resources/list": return ok({ resources: [] });
    case "tools/call": {
      const nome = String(m.params?.name ?? "");
      const args = m.params?.arguments ?? {};
      try {
        if (LOCAIS.some((f) => f.name === nome)) return ok(await chamarLocal(nome, args));
        const f = (await ferramentasRemotas()).find((x) => x.name === nome);
        if (!f) return ok(texto(`ferramenta desconhecida: ${nome}`, true));
        const escolhida = escolher(lerPareadas(), args.automacao);
        return ok(await goauto(escolhida.token, "tools/call", { name: nome, arguments: argumentosPraLa(f, args, escolhida) }));
      } catch (e) {
        return ok(texto(String(e?.message ?? e), true));
      }
    }
    default:
      if (id === undefined || id === null) return;   // notificação
      return erro(-32601, `método não suportado: ${m.method}`);
  }
}

const linhas = readline.createInterface({ input: process.stdin });
linhas.on("line", (l) => {
  if (!l.trim()) return;
  let m;
  try { m = JSON.parse(l); } catch { return enviar({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "JSON inválido" } }); }
  if (m?.id === undefined && String(m?.method ?? "").startsWith("notifications/")) return;
  responder(m).catch((e) => console.error("[goauto]", esconder(e?.message ?? e)));
});
