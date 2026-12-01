// Onde dói (onde-doi.tsx do intermedi-app): a pessoa toca nas partes do corpo,
// de frente ou de costas, e vê remédios que podem ajudar. Primeiro os que não
// exigem receita; os que exigem aparecem à parte, sempre com o lembrete de
// falar com o farmacêutico. Nada aqui substitui uma consulta.
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { REMEDIOS } from "../../../data/remedios";
import type { Remedio } from "../../../types";
import { exigeReceita } from "../dados";
import { Ionicon } from "../components/Ionicon";
import { CartaoRemedio, Cabecalho } from "../components/ui";

type Lado = "frente" | "costas";
type Forma = { left: number; top: number; width: number; height: number; r: number };
type Regiao = { id: string; rotulo: string; lados: Lado[]; liga: RegExp; formas: Forma[]; aviso?: string };

// Partes do boneco (caixa de 160 x 300, como no app) e as palavras que ligam
// cada região à categoria, descrição e indicação dos remédios do catálogo.
const MUSCULO = /dor|inflam|analg/;
const REGIOES: Regiao[] = [
  { id: "cabeca", rotulo: "Cabeça", lados: ["frente", "costas"], liga: /dor de cabeca|analg|febre/, formas: [{ left: 58, top: 2, width: 44, height: 50, r: 22 }] },
  { id: "garganta", rotulo: "Garganta", lados: ["frente"], liga: /febre|inflam/, formas: [{ left: 70, top: 54, width: 20, height: 12, r: 4 }] },
  { id: "nuca", rotulo: "Nuca", lados: ["costas"], liga: MUSCULO, formas: [{ left: 70, top: 54, width: 20, height: 12, r: 4 }] },
  { id: "peito", rotulo: "Peito", lados: ["frente"], liga: /^$/, formas: [{ left: 50, top: 68, width: 60, height: 46, r: 10 }], aviso: "Dor no peito pode ser sinal de algo sério. Procure atendimento médico." },
  { id: "costas", rotulo: "Costas", lados: ["costas"], liga: MUSCULO, formas: [{ left: 50, top: 68, width: 60, height: 46, r: 10 }] },
  { id: "barriga", rotulo: "Barriga", lados: ["frente"], liga: /estomago|gases|gastr|acidez/, formas: [{ left: 50, top: 116, width: 60, height: 40, r: 10 }] },
  { id: "lombar", rotulo: "Lombar", lados: ["costas"], liga: MUSCULO, formas: [{ left: 50, top: 116, width: 60, height: 40, r: 10 }] },
  { id: "bracos", rotulo: "Braços", lados: ["frente", "costas"], liga: MUSCULO, formas: [{ left: 28, top: 70, width: 18, height: 84, r: 9 }, { left: 114, top: 70, width: 18, height: 84, r: 9 }] },
  { id: "maos", rotulo: "Mãos", lados: ["frente", "costas"], liga: MUSCULO, formas: [{ left: 27, top: 158, width: 20, height: 20, r: 10 }, { left: 113, top: 158, width: 20, height: 20, r: 10 }] },
  { id: "pernas", rotulo: "Pernas", lados: ["frente", "costas"], liga: MUSCULO, formas: [{ left: 52, top: 160, width: 26, height: 56, r: 10 }, { left: 82, top: 160, width: 26, height: 56, r: 10 }] },
  { id: "joelhos", rotulo: "Joelhos", lados: ["frente"], liga: MUSCULO, formas: [{ left: 53, top: 218, width: 24, height: 24, r: 12 }, { left: 83, top: 218, width: 24, height: 24, r: 12 }] },
  { id: "pes", rotulo: "Pés", lados: ["frente", "costas"], liga: MUSCULO, formas: [{ left: 54, top: 246, width: 22, height: 50, r: 10 }, { left: 84, top: 246, width: 22, height: 50, r: 10 }] },
];
const ESCALA = 1.3;

const normalizar = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const textoDo = (r: Remedio) => normalizar([r.categorias.join(" "), r.descricao, r.indicacoes].join(" "));

export default function OndeDoi() {
  const navigate = useNavigate();
  const [lado, setLado] = useState<Lado>("frente");
  const [marcadas, setMarcadas] = useState<string[]>([]);
  const alternar = (id: string) => setMarcadas((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));
  const regioes = marcadas.map((id) => REGIOES.find((r) => r.id === id)!).filter(Boolean);

  // remédios ligados às regiões marcadas: sem receita primeiro; os com receita à parte
  const { semReceita, comReceita } = useMemo(() => {
    const ligados = REMEDIOS.filter((r) => regioes.some((g) => g.liga.test(textoDo(r))));
    return { semReceita: ligados.filter((r) => !exigeReceita(r)).slice(0, 4), comReceita: ligados.filter(exigeReceita).slice(0, 3) };
  }, [regioes]);
  const avisos = regioes.filter((g) => g.aviso);

  return (
    <div className="a-tela">
      <Cabecalho voltar titulo="Onde você sente dor?" subtitulo="Toque nas regiões do corpo">
        <div className="a-od-lados" role="tablist" aria-label="Lado do corpo">
          {(["frente", "costas"] as Lado[]).map((l) => (
            <button key={l} type="button" role="tab" aria-selected={lado === l} className={`a-od-lado${lado === l ? " is-ativo" : ""}`} onClick={() => setLado(l)}>
              {l === "frente" ? "Frente" : "Costas"}
            </button>
          ))}
        </div>
      </Cabecalho>

      <div className="a-corpo">
        <div className="a-od-topo">
          <div className="a-card a-od-figura">
            <div className="a-od-boneco" style={{ width: 160 * ESCALA, height: 300 * ESCALA }}>
              <span className="a-od-halo" aria-hidden="true" />
              {REGIOES.filter((g) => g.lados.includes(lado)).map((g) =>
                g.formas.map((f, i) => (
                  <button
                    key={g.id + i}
                    type="button"
                    className={`a-od-parte${marcadas.includes(g.id) ? " is-marcada" : ""}`}
                    style={{ left: f.left * ESCALA, top: f.top * ESCALA, width: f.width * ESCALA, height: f.height * ESCALA, borderRadius: f.r * ESCALA }}
                    aria-pressed={marcadas.includes(g.id)}
                    aria-label={g.rotulo}
                    tabIndex={i === 0 ? 0 : -1}
                    onClick={() => alternar(g.id)}
                  />
                )),
              )}
            </div>
          </div>
          <div className="a-od-lateral">
            <div className="a-card a-od-caixa">
              <span className="t-caption">Regiões marcadas</span>
              <div className="a-od-chips">
                {regioes.length ? (
                  regioes.map((g) => (
                    <button key={g.id} type="button" className="a-od-chip" onClick={() => alternar(g.id)} aria-label={`Desmarcar ${g.rotulo}`}>
                      {g.rotulo} ×
                    </button>
                  ))
                ) : (
                  <span className="t-caption a-od-nada">Nenhuma ainda</span>
                )}
              </div>
            </div>
            <div className="a-od-caixa a-od-conta">
              <span className="t-h2">{semReceita.length}</span>
              <span className="t-label">{semReceita.length === 1 ? "sugestão sem receita" : "sugestões sem receita"}</span>
            </div>
          </div>
        </div>

        {/* a nota fica sempre visível, antes de qualquer sugestão */}
        <p className="a-od-nota" role="note">
          <Ionicon name="information-circle-outline" size={20} />
          <span>São só sugestões. Antes de usar qualquer remédio, confirme com o farmacêutico. Remédios que exigem receita só com orientação do médico ou do farmacêutico.</span>
        </p>

        {avisos.map((g) => (
          <p key={g.id} className="a-od-alerta" role="alert">
            <Ionicon name="alert-circle-outline" size={20} />
            <span>{g.aviso}</span>
          </p>
        ))}

        <h2 className="t-h3 a-od-titulo">Pode ajudar</h2>
        {!regioes.length && <p className="t-label">Marque uma ou mais regiões no corpo para ver sugestões.</p>}
        {!!regioes.length && !semReceita.length && <p className="t-label">Não há remédio sem receita para essas regiões no catálogo. Fale com o farmacêutico.</p>}
        <div className="a-lista-remedios">
          {semReceita.map((r) => <CartaoRemedio key={r.idRemedio} remedio={r} onClick={() => navigate(`/aplicativo/medicamento/${r.idRemedio}`)} />)}
        </div>

        {!!comReceita.length && (
          <>
            <h2 className="t-h3 a-od-titulo">Com receita</h2>
            <p className="t-label">Só use com receita e com a orientação do farmacêutico ou do médico.</p>
            <div className="a-lista-remedios">
              {comReceita.map((r) => <CartaoRemedio key={r.idRemedio} remedio={r} onClick={() => navigate(`/aplicativo/medicamento/${r.idRemedio}`)} />)}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
