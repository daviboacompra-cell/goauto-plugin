// O núcleo do plugin GO AUTO: onde as automações pareadas moram neste computador, qual delas usar em cada pedido e como as ferramentas do
// GO AUTO aparecem aqui (cada uma ganha o campo "automacao"). Sem rede e sem stdio: o servidor.mjs usa; os testes também.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

/** onde tudo mora neste computador: ~/goauto (GOAUTO_CASA muda, pros testes) */
export const CASA = process.env.GOAUTO_CASA ?? path.join(os.homedir(), "goauto");
const ARQ = () => path.join(process.env.GOAUTO_CASA ?? CASA, "automacoes.json");
const PREFIXO = "gamcp_live_";

/** As automações pareadas: [{ id, nome, conta, token, maquina, pareado_em }]. Arquivo estragado = nenhuma. */
export function lerPareadas() {
  try {
    const j = JSON.parse(fs.readFileSync(ARQ(), "utf8"));
    return (Array.isArray(j?.automacoes) ? j.automacoes : [])
      .filter((a) => a && typeof a.token === "string" && a.token.startsWith(PREFIXO) && typeof a.id === "string");
  } catch { return []; }
}

export function gravarPareadas(lista) {
  const arq = ARQ();
  fs.mkdirSync(path.dirname(arq), { recursive: true });
  // só o dono do usuário lê (no Windows o modo é ignorado; a pasta do usuário já é dele)
  fs.writeFileSync(arq, JSON.stringify({ automacoes: lista }, null, 1), { mode: 0o600 });
}

/** A chave nunca aparece em mensagem nenhuma. */
export const esconder = (t) => String(t ?? "").replace(/gamcp_live_[A-Za-z0-9]+/g, "gamcp_live_***");

/** Qual automação pareada o pedido quer: pelo id, pelo nome exato ou por um pedaço do nome; com uma só, ela. */
export function escolher(lista, quem) {
  if (!lista.length) {
    throw new Error("nenhuma automação pareada neste computador: no painel do GO AUTO, abra a automação → Conectar ao Claude → Gerar código, e use /goauto-parear CÓDIGO");
  }
  const q = String(quem ?? "").trim().toLowerCase();
  if (!q) {
    if (lista.length === 1) return lista[0];
    throw new Error(`há ${lista.length} automações pareadas: diga qual no campo "automacao" (${lista.map((a) => a.nome).join(", ")})`);
  }
  const exata = lista.find((a) => a.id.toLowerCase() === q || String(a.nome).toLowerCase() === q);
  if (exata) return exata;
  const parecidas = lista.filter((a) => String(a.nome).toLowerCase().includes(q));
  if (parecidas.length === 1) return parecidas[0];
  if (parecidas.length > 1) throw new Error(`"${quem}" serve pra mais de uma: ${parecidas.map((a) => a.nome).join(", ")}`);
  throw new Error(`nenhuma automação pareada chamada "${quem}" (pareadas: ${lista.map((a) => a.nome).join(", ")})`);
}

/** As ferramentas do GO AUTO que a chave de uma automação usa (criar automação nova e o Faro são da chave da conta, no painel). */
const SO_DA_CONTA = new Set(["fluxo_criar_rascunho", "faro_ofertas", "faro_registrar_oferta"]);

/** As ferramentas do GO AUTO como aparecem aqui: o campo "automacao" e o fluxo_id opcional (vale o da automação escolhida). */
export function ferramentasDaqui(remotas) {
  return (Array.isArray(remotas) ? remotas : []).filter((f) => f && !SO_DA_CONTA.has(f.name)).map((f) => {
    const esquema = f.inputSchema && typeof f.inputSchema === "object" ? f.inputSchema : { type: "object", properties: {} };
    const props = { ...(esquema.properties ?? {}) };
    props.automacao = { type: "string", description: "qual automação pareada (nome ou id); com uma só, pode deixar em branco" };
    if (props.fluxo_id) props.fluxo_id = { ...props.fluxo_id, description: "opcional: sem ele, vale a automação escolhida" };
    const required = (Array.isArray(esquema.required) ? esquema.required : []).filter((r) => r !== "fluxo_id");
    return { ...f, inputSchema: { ...esquema, properties: props, ...(required.length ? { required } : { required: undefined }) } };
  });
}

/** Os argumentos que vão pro GO AUTO: sem o "automacao"; o fluxo_id da escolhida quando a ferramenta usa e não veio. */
export function argumentosPraLa(ferramenta, args, escolhida) {
  const { automacao: _a, ...resto } = args && typeof args === "object" ? args : {};
  const usaFluxo = !!ferramenta?.inputSchema?.properties?.fluxo_id;
  if (usaFluxo && (resto.fluxo_id == null || resto.fluxo_id === "") && !resto.grafo) resto.fluxo_id = escolhida.id;
  return resto;
}
