// Contagem regressiva até o lançamento. Os números são o protagonista: soltos,
// enormes e finos, cada dígito rolando quando muda. Nos últimos dez segundos,
// tudo recua e só os segundos ficam, grandes, no centro; o "0" final é o mesmo
// que a abertura recebe e transforma em ponto.
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import marcaClara from "../assets/brand/wordmark-light.png";
import logoAuvox from "../assets/brand/logo-auvox.png";
import { EM_INSTANTES_MS, FUSO, LANCAMENTO, LOCAL, RETA_FINAL_MS, TEXTOS } from "./config";
import { agora } from "./relogio";

type Partes = { dias: number; horas: number; minutos: number; segundos: number; total: number };

function partes(restanteMs: number): Partes {
  const total = Math.max(0, Math.ceil(restanteMs / 1000));
  return {
    dias: Math.floor(total / 86400),
    horas: Math.floor((total % 86400) / 3600),
    minutos: Math.floor((total % 3600) / 60),
    segundos: total % 60,
    total,
  };
}

/** "Terça-feira, 1º de dezembro" e "0h" / "19h30", no horário de Brasília. */
export function descreverData(ms: number) {
  const data = new Date(ms);
  const pedaco = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("pt-BR", { timeZone: FUSO, ...o }).format(data);
  const dia = Number(pedaco({ day: "numeric" }));
  const semana = pedaco({ weekday: "long" });
  const [h, m] = pedaco({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).split(":").map(Number);
  return {
    dia: `${semana.charAt(0).toUpperCase()}${semana.slice(1)}, ${dia === 1 ? "1º" : dia} de ${pedaco({ month: "long" })}`,
    hora: m ? `${h}h${String(m).padStart(2, "0")}` : `${h}h`,
  };
}

/** Dia do calendário em Brasília ("2026-12-01"), para comparar "hoje" e "amanhã". */
const diaEm = (ms: number) => new Intl.DateTimeFormat("en-CA", { timeZone: FUSO }).format(new Date(ms));

/** "É amanhã" → "É hoje" → "É daqui a pouco" (2 h) → "Em instantes…" (30 min); nada antes disso. */
function chamadaDoDia(agoraMs: number, lancamentoMs: number): string | null {
  const falta = lancamentoMs - agoraMs;
  if (falta <= EM_INSTANTES_MS) return "Em instantes…";
  if (falta <= RETA_FINAL_MS) return "É daqui a pouco";
  const hoje = diaEm(agoraMs), dia = diaEm(lancamentoMs);
  if (hoje === dia) return "É hoje";
  if (diaEm(agoraMs + 86_400_000) === dia) return "É amanhã";
  return null;
}

const plural = (n: number, um: string, varios: string) => (n === 1 ? um : varios);

/** Um dígito numa janela: o novo entra por baixo enquanto o antigo sai por cima. */
function Digito({ d, ordem }: { d: string; ordem: number }) {
  const [estado, setEstado] = useState({ atual: d, anterior: null as string | null, n: 0 });
  if (estado.atual !== d) setEstado({ atual: d, anterior: estado.atual, n: estado.n + 1 });
  return (
    <span className="lc-digito" style={{ "--ordem": ordem } as CSSProperties}>
      <span key={`e${estado.n}`} className={estado.n ? "lc-d-entra" : "lc-d-chega"}>{estado.atual}</span>
      {estado.anterior !== null && <span key={`s${estado.n}`} className="lc-d-sai">{estado.anterior}</span>}
    </span>
  );
}

/** Número da reta final: cada segundo novo assenta por cima do anterior. */
function NumeroFinal({ n }: { n: number }) {
  const [estado, setEstado] = useState({ atual: n, anterior: null as number | null });
  if (estado.atual !== n) setEstado({ atual: n, anterior: estado.atual });
  return (
    <div className="lc-centro lc-final" aria-hidden="true">
      {estado.anterior !== null && <span key={`s${estado.anterior}`} className="lc-numeral lc-f-sai">{estado.anterior}</span>}
      <span key={`e${estado.atual}`} className="lc-numeral lc-f-entra">{estado.atual}</span>
    </div>
  );
}

type Props = {
  lancamentoMs: number;
  onZero: () => void;
};

export default function Contagem({ lancamentoMs, onZero }: Props) {
  const [instante, setInstante] = useState(agora);
  const restante = lancamentoMs - instante;
  const p = partes(restante);
  const final = p.total <= 10;
  // a contagem é sempre escura, com os números verdes; só o destaque muda com o horário
  const escuro = true;
  const destaque = chamadaDoDia(instante, lancamentoMs);

  // reta final: a página inteira escurece (inclusive o fundo atrás do palco e a barra do navegador)
  useEffect(() => {
    const html = document.documentElement;
    html.classList.toggle("lc-escuro", escuro);
    if (escuro) document.querySelector('meta[name="theme-color"]')?.setAttribute("content", "#0B0D0C");
    return () => html.classList.remove("lc-escuro");
  }, [escuro]);
  // a data escrita é sempre a do evento (num ensaio, a contagem é simulada mas o dia não)
  const quando = useMemo(() => descreverData(LANCAMENTO ? Date.parse(LANCAMENTO) : lancamentoMs), [lancamentoMs]);

  useEffect(() => {
    document.title = "Lançamento | Intermedi Demo";
    return () => {
      document.title = "Intermedi Demo";
    };
  }, []);

  // Um tique a cada virada de segundo da contagem (não do relógio), para o
  // número mudar no instante certo mesmo num ensaio que começou no meio de um
  // segundo. Ao voltar para a aba, corrige na hora.
  useEffect(() => {
    let t = 0;
    const tique = () => {
      const ms = agora();
      setInstante(ms);
      const r = lancamentoMs - ms;
      if (r <= 0) return;
      t = window.setTimeout(tique, (r % 1000 || 1000) + 6);
    };
    tique();
    const aoVoltar = () => {
      if (document.visibilityState !== "visible") return;
      window.clearTimeout(t);
      tique();
    };
    document.addEventListener("visibilitychange", aoVoltar);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("visibilitychange", aoVoltar);
    };
  }, [lancamentoMs]);

  // no zero, o "0" entra como os outros segundos e assenta; só então a abertura
  // assume, com o mesmo "0" no mesmo lugar
  const zerou = restante <= 0;
  useEffect(() => {
    if (!zerou) return undefined;
    const t = window.setTimeout(onZero, final ? 900 : 0);
    return () => window.clearTimeout(t);
  }, [zerou]); // eslint-disable-line react-hooks/exhaustive-deps

  const grupos = [
    { valor: p.dias, rotulo: plural(p.dias, "dia", "dias"), casas: p.dias > 99 ? 3 : 2 },
    { valor: p.horas, rotulo: plural(p.horas, "hora", "horas"), casas: 2 },
    { valor: p.minutos, rotulo: plural(p.minutos, "minuto", "minutos"), casas: 2 },
    { valor: p.segundos, rotulo: plural(p.segundos, "segundo", "segundos"), casas: 2 },
  ];
  // leitores de tela: uma frase que muda por minuto, não a cada segundo
  const frase = `Faltam ${p.dias} ${plural(p.dias, "dia", "dias")}, ${p.horas} ${plural(p.horas, "hora", "horas")} e ${p.minutos} ${plural(p.minutos, "minuto", "minutos")} para o lançamento do Intermedi.`;
  let ordem = 0;

  return (
    <main className={`lc-contagem${final ? " is-final" : ""}${escuro ? " is-escuro" : ""}`} id="conteudo">
      <header className="lc-topo">
        <img className="lc-marca" src={marcaClara} alt="Intermedi" width="581" height="370" />
        <a className="lc-produto" href="https://auvox.vercel.app" target="_blank" rel="noopener noreferrer" aria-label="Um produto Auvox (abre o site da Auvox)">
          <span>Um produto <b>Auvox</b></span>
          <img src={logoAuvox} alt="" width="612" height="408" />
        </a>
      </header>

      <div className="lc-relogio" role="timer" aria-label={frase}>
        {grupos.map((g) => (
          <div className="lc-grupo" key={g.rotulo.slice(0, 3)}>
            <span className="lc-num" aria-hidden="true">
              {[...String(g.valor).padStart(g.casas, "0")].map((d, i) => (
                <Digito key={i} d={d} ordem={ordem++} />
              ))}
            </span>
            <span className="lc-unidade">{g.rotulo}</span>
          </div>
        ))}
      </div>

      <footer className="lc-pe">
        <div className="lc-esq">
        {destaque && <p className="lc-dia" key={destaque}>{destaque}</p>}
        <p className="lc-chamada">
          <span>{TEXTOS.apoio}</span>
        </p>
        <p className="lc-fique">{TEXTOS.fique}</p>
        </div>
        <div className="lc-data">
          <span className="lc-evento">{TEXTOS.evento}</span>
          <span className="lc-quando">{quando.dia}, {quando.hora}</span>
          <a className="lc-local" href={LOCAL.mapa} target="_blank" rel="noopener noreferrer">
            {LOCAL.rua}<br />{LOCAL.bairro}
            <span aria-hidden="true"> ↗</span>
            <span className="sr-only"> (abre o mapa)</span>
          </a>
        </div>
      </footer>

      {final && <NumeroFinal n={p.total} />}
    </main>
  );
}

