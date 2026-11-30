// Links da equipe, conferidos uma vez antes do primeiro desenho (main.tsx).
// Os códigos ficam só como hash, em codigo.ts.
//
// - ?reativar=CODIGO apaga a sessão deste navegador (encerrada ou ainda
//   ativa) e começa de novo, com boas-vindas, nome e três horas novas.
// - ?livre=CODIGO abre a amostra sem cronômetro: a sessão deste navegador
//   deixa de ter prazo e as boas-vindas pulam o passo do tempo. Vale em
//   qualquer endereço, então /solicitante?livre=CODIGO já entra direto na
//   experiência. Uma sessão ainda ativa continua com o que já foi feito.
//
// O parâmetro some do endereço logo em seguida, e um código errado não faz nada.
import { HASH_LIVRE, HASH_REATIVAR, codigoConfere } from "./codigo";
import { liberarSessao, reativarSessao } from "./session";

/** Tira o parâmetro do endereço (na busca ou depois do #, na prévia). Devolve o código, se havia. */
function retirarParametro(parametro: string): string | null {
  const url = new URL(window.location.href);
  let codigo = url.searchParams.get(parametro);
  if (codigo !== null) url.searchParams.delete(parametro);
  const [rota, busca] = url.hash.split("?");
  if (busca !== undefined) {
    const params = new URLSearchParams(busca);
    if (params.has(parametro)) {
      codigo ??= params.get(parametro);
      params.delete(parametro);
      url.hash = params.size ? `${rota}?${params}` : rota;
    }
  }
  if (codigo === null) return null;
  window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
  return codigo;
}

/** Devolve true se o endereço trazia o código certo para `hash` (o parâmetro sai do endereço de todo jeito). */
function codigoDoEndereco(parametro: string, hash: string): boolean {
  if (typeof window === "undefined") return false;
  const codigo = retirarParametro(parametro);
  return codigo !== null && codigoConfere(codigo, hash);
}

/** Roda uma vez, antes do primeiro desenho. Devolve true se reiniciou a amostra. */
export function reativarPeloEndereco(): boolean {
  if (!codigoDoEndereco("reativar", HASH_REATIVAR)) return false;
  reativarSessao();
  return true;
}

/** Roda uma vez, antes do primeiro desenho. Devolve true se liberou o acesso sem cronômetro. */
export function liberarPeloEndereco(): boolean {
  if (!codigoDoEndereco("livre", HASH_LIVRE)) return false;
  liberarSessao();
  return true;
}
