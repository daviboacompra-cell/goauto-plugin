// node --test plugin/servidor
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

process.env.GOAUTO_CASA = fs.mkdtempSync(path.join(os.tmpdir(), "goauto-teste-"));
const { argumentosPraLa, escolher, esconder, ferramentasDaqui, gravarPareadas, lerPareadas } = await import("./nucleo.mjs");

const A = { id: "11111111-1111-1111-1111-111111111111", nome: "Venda do e-book", conta: "loja", token: "gamcp_live_aaa" };
const B = { id: "22222222-2222-2222-2222-222222222222", nome: "Agenda da clínica", conta: "loja", token: "gamcp_live_bbb" };

test("guarda e lê as automações pareadas; arquivo estragado = nenhuma", () => {
  gravarPareadas([A, B]);
  assert.equal(lerPareadas().length, 2);
  fs.writeFileSync(path.join(process.env.GOAUTO_CASA, "automacoes.json"), "{lixo");
  assert.deepEqual(lerPareadas(), []);
});

test("escolhe pela id, pelo nome ou por um pedaço; com uma só, ela", () => {
  assert.equal(escolher([A], "").id, A.id);
  assert.equal(escolher([A, B], "agenda").id, B.id);
  assert.equal(escolher([A, B], A.id).id, A.id);
  assert.throws(() => escolher([A, B], ""), /há 2 automações pareadas/);
  assert.throws(() => escolher([], "x"), /nenhuma automação pareada/);
  assert.throws(() => escolher([A, B], "xyz"), /nenhuma automação pareada chamada/);
});

test("a chave nunca aparece em mensagem", () => {
  assert.equal(esconder("falhou com gamcp_live_abc123 agora"), "falhou com gamcp_live_*** agora");
});

test("as ferramentas daqui: sem criar automação e sem o Faro; o campo automacao; fluxo_id opcional", () => {
  const fs2 = ferramentasDaqui([
    { name: "fluxo_ler", inputSchema: { type: "object", properties: { fluxo_id: { type: "string" } }, required: ["fluxo_id"] } },
    { name: "fluxo_criar_rascunho", inputSchema: { type: "object" } },
    { name: "faro_ofertas", inputSchema: { type: "object" } },
  ]);
  assert.deepEqual(fs2.map((f) => f.name), ["fluxo_ler"]);
  assert.ok(fs2[0].inputSchema.properties.automacao);
  assert.equal(fs2[0].inputSchema.required, undefined);
  assert.deepEqual(argumentosPraLa(fs2[0], { automacao: "venda" }, A), { fluxo_id: A.id });
  assert.deepEqual(argumentosPraLa(fs2[0], { fluxo_id: B.id }, A), { fluxo_id: B.id });
});
