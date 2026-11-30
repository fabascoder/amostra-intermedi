// Códigos dos links da equipe (?reativar=… e ?livre=…, ver reativacao.ts).
//
// Cada código fica guardado só como hash, para não aparecer escrito no bundle.
// Sem backend, isso é uma barreira de interface, não uma senha de verdade:
// quem estudar o código ou apagar o armazenamento do navegador também passa.
// Para trocar um código, gere o hash do novo (em minúsculas) com hashCodigo()
// e substitua o valor abaixo.
//
// Este arquivo não importa nada: os testes (tests/codigo.test.ts) o leem direto.

/** ?reativar=CODIGO: apaga a sessão deste navegador e recomeça com três horas novas. */
export const HASH_REATIVAR = "215lwfscpad";

/** ?livre=CODIGO: acesso sem cronômetro, sem prazo e sem o passo do tempo nas boas-vindas. */
export const HASH_LIVRE = "prjvd43lnu";

/** Hash de 53 bits (cyrb53). Basta para comparar o código sem guardá-lo em texto. */
export function hashCodigo(texto: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < texto.length; i++) {
    const c = texto.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

/** Teclado do celular costuma pôr maiúscula e espaço: o código é comparado sem eles. */
export const codigoConfere = (codigo: string, hash: string) => hashCodigo(codigo.trim().toLowerCase()) === hash;
