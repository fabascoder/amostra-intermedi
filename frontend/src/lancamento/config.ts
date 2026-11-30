// Lançamento oficial do Intermedi Demo: tudo o que se ajusta para o dia fica aqui.

/**
 * Data e hora do lançamento, no horário de Brasília (-03:00; o Brasil não tem
 * horário de verão). Antes deste instante, qualquer endereço mostra só a
 * contagem; no zero começa a abertura e, depois dela, a plataforma.
 * `null` desliga a camada de lançamento inteira.
 */
export const LANCAMENTO: string | null = "2026-12-01T14:00:00-03:00";

/** Fuso usado para escrever a data e a hora na tela. */
export const FUSO = "America/Sao_Paulo";

/** Textos da contagem e da abertura. */
export const TEXTOS = {
  chamada: "O futuro está prestes a chegar.",
  apoio: "Uma nova forma de conectar a saúde.",
  frase: "Toda transformação começa com uma conexão.",
  /** palavra da frase que a linha sublinha antes de virar rede */
  destaque: "conexão.",
  boasVindas: "Boas-vindas ao Intermedi.",
  evento: "Apresentação do TCC",
  /** nota sob a frase: quem ficar na página vê o site abrir no zero */
  fique: "Fique nesta página: quando o tempo acabar, o site abre aqui.",
} as const;

/** Onde é a apresentação (o link abre o endereço no mapa). */
export const LOCAL = {
  rua: "Rua Henriqueta Noguez Brieba, 281",
  bairro: "Conj. Hab. Fazenda do Carmo, São Paulo - SP, 08421-530",
  mapa:
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent("Rua Henriqueta Noguez Brieba, 281 - Conj. Hab. Fazenda do Carmo, São Paulo - SP, 08421-530"),
} as const;

/** Destaque da contagem: "É daqui a pouco" nas últimas 2 horas, "Em instantes…" nos últimos 30 minutos. */
export const RETA_FINAL_MS = 2 * 60 * 60 * 1000;
export const EM_INSTANTES_MS = 30 * 60 * 1000;
