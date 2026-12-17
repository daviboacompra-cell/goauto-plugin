// O endereço do Cordena Editor e a chave PUBLICÁVEL (a mesma que vai no navegador do painel: não é segredo, só diz
// qual projeto). O que identifica este computador é o TOKEN da máquina, que o pareamento grava fora daqui (maquina.mjs).
// ⚠️ Nenhuma chave secreta mora no plugin: ele é público e qualquer um pode ler.
export const SUPABASE_URL = process.env.CORDENA_EDITOR_URL ?? "https://zjnyhtylddyneszfgwye.supabase.co";
export const CHAVE_PUBLICAVEL = process.env.CORDENA_EDITOR_CHAVE ?? "sb_publishable_hR9BnMfw0UTI8LVfSCqEKQ_vsBH68EV";
export const VERSAO_DO_PLUGIN = "0.6.0";

/**
 * ⭐ O MESMO MOTOR, DUAS CASAS (dono, 16/12/2026: o Claude edita o vídeo da pessoa pelo GO AUTO). Com ESTUDIO_CASA=goauto (o plugin do GO AUTO põe) este
 * servidor fala só com o GO AUTO, guarda tudo em ~/goauto-estudio (a máquina pareada com o Cordena Editor fica como está) e se apresenta com o nome, a pasta
 * e os comandos de lá. Sem a variável, é o Cordena Editor de sempre.
 */
export const NO_GOAUTO = process.env.ESTUDIO_CASA === "goauto";
export const MARCA = NO_GOAUTO ? "GO AUTO" : "Cordena Editor";
/** o que sai pra pessoa, com os nomes da casa (os textos foram escritos pro Cordena Editor); caminhos de pasta não mudam */
export const daCasa = (t) => (NO_GOAUTO ? String(t)
  .replace(/no painel \(editor\.cordenaai\.online\)/g, "no painel do GO AUTO, em Estúdio").replace(/editor\.cordenaai\.online/g, "no GO AUTO, em Estúdio")
  .replace(/Cordena Editor/g, "GO AUTO").replace(/\/estudio-parear\b/g, "/goauto-video-ligar").replace(/(^|[\s`"(])\/(?:estudio|video)(?![\w/-])/g, "$1/goauto-video") : String(t));

/**
 * OS DOIS ALVOS (dono, 08/12/2026: o Estúdio vive no GO AUTO e o Cordena Editor segue avulso pras vendas): o mesmo plugin fala com
 * um ou outro. O CÓDIGO DE PAREAMENTO decide — o parear tenta no Editor e, se o código não existir lá, no GO AUTO — e o alvo fica
 * gravado com a máquina (maquina.json). Do Editor vai só a chave publicável (a do navegador); do GO AUTO, nenhuma: as RPCs da
 * máquina (as portas public.estudio_maquina_*) e os arquivos passam pela função `estudio` no Worker do cérebro (/f/estudio).
 */
export const ALVOS = {
  editor: { nome: "Cordena Editor", url: SUPABASE_URL, chave: CHAVE_PUBLICAVEL, funcoes: `${SUPABASE_URL}/functions/v1`, peloWorker: false },
  // o GO AUTO sem chave nenhuma no plugin: as RPCs da máquina e os arquivos vão pelo Worker do cérebro (/f/estudio, acao rpc_da_maquina)
  goauto: { nome: "GO AUTO", url: null, chave: null, funcoes: process.env.GOAUTO_FUNCOES ?? "https://tarot-cerebro.oddbrowser.workers.dev/f", peloWorker: true },
};
