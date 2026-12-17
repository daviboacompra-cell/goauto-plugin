// O ORIGINAL DA VERSÃO APROVADA (19/11/2026, o dono: "sobe o original só da versão aprovada").
// A entrega sobe a cópia leve (720 p) e guarda o original em alta em Vídeos > Cordena Editor. Quando a pessoa aprova
// uma versão no painel, ESTE computador (o que montou) sobe o original dela, sozinho: o servidor chama `subirOriginais`
// 15 s depois de abrir e a cada 10 min. Sem Claude no meio e sem pedido na fila. Uma passada por vez; erro não derruba o
// servidor (fica em `estado.erro` e a próxima passada tenta de novo).
import fs from "node:fs";
import path from "node:path";
import { esconder, funcao, lerMaquina, putAssinado, rpc } from "./nuvem.mjs";
import { PASTA_DOS_ORIGINAIS } from "./pedido.mjs";

export const estado = { ultima: null, subidos: 0, erro: null };
let rodando = false;

/** o nome que o banco devolve vira um arquivo DENTRO da pasta dos originais, nunca um caminho */
export function arquivoDoOriginal(nome, pasta = PASTA_DOS_ORIGINAIS) {
  const n = String(nome ?? "");
  if (!/^[A-Za-z0-9-]{1,90}\.mp4$/.test(n)) return null;
  return path.join(pasta, n);
}

export async function subirOriginais({ log = () => {} } = {}) {
  if (rodando || !lerMaquina()) return estado;
  rodando = true;
  try {
    const r = await rpc("estudio_maquina_originais");
    if (!r?.ok) { estado.erro = String(r?.erro ?? "o painel não respondeu"); return estado; }
    for (const v of Array.isArray(r.versoes) ? r.versoes : []) {
      const arquivo = arquivoDoOriginal(v?.arquivo);
      if (!arquivo || !fs.existsSync(arquivo)) continue; // apagaram o original deste PC: o painel segue com a cópia leve
      const tamanho = fs.statSync(arquivo).size;
      const s = await funcao({ acao: "assinar_original", versao: v.versao, tamanho });
      await putAssinado(s, arquivo);
      const g = await rpc("estudio_maquina_original", { p_versao: v.versao, p_chave: s.chave, p_bytes: tamanho });
      if (!g?.ok) throw new Error(`o painel não gravou o original: ${g?.erro ?? "?"}`);
      estado.subidos++;
      log(`original da v${v.numero} de ${v.slug} no painel (${(tamanho / 1048576).toFixed(1)} MB)`);
    }
    estado.erro = null;
  } catch (e) {
    estado.erro = esconder(e?.message ?? e);
    log("originais:", estado.erro);
  } finally {
    rodando = false;
    estado.ultima = new Date().toISOString();
  }
  return estado;
}
