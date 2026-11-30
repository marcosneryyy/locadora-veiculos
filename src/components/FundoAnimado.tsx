import { useEffect, useRef, useState, type CSSProperties } from "react";

/**
 * - "estrelas": pontos que cintilam e estrelas cadentes;
 * - "luzes": dois focos dourados que passeiam devagar;
 * - "poeira": partículas douradas que sobem;
 * - "rastros": rastros de farol e lanterna, como uma avenida à noite;
 * - "aneis": ondas circulares que se expandem, como um radar.
 */
export type TipoFundo = "estrelas" | "luzes" | "poeira" | "rastros" | "aneis";

interface FundoAnimadoProps {
  tipos: TipoFundo[];
  /** Fica preso atrás da página inteira (usado nas telas de gestão). */
  fixo?: boolean;
}

/** Um elemento do fundo: cada valor vira uma variável CSS (--x, --y, --t...). */
interface Particula {
  x: number;
  y: number;
  /** Tamanho: px (estrelas e poeira) ou vw (rastros). */
  t: number;
  /** Duração e atraso, em segundos. Atraso negativo = já começa no meio do ciclo. */
  d: number;
  a: number;
}

// Espalha os pontos de forma irregular, mas sempre igual (nada de sorteio a
// cada renderização): usa as casas decimais da razão áurea.
const espalhar = (i: number, passo: number): number => ((i + 1) * passo) % 1;

const estrelas: Particula[] = Array.from({ length: 16 }, (_, i) => ({
  x: espalhar(i, 0.618) * 100,
  y: espalhar(i, 0.755) * 58,
  t: 1.5 + espalhar(i, 0.37) * 1.5,
  d: 2.6 + espalhar(i, 0.43) * 3,
  a: -espalhar(i, 0.91) * 5,
}));

const cadentes: Particula[] = [
  { x: 18, y: 8, t: 130, d: 11, a: 2.5 },
  { x: 62, y: 4, t: 170, d: 16, a: 7 },
];

const poeira: Particula[] = Array.from({ length: 18 }, (_, i) => ({
  x: espalhar(i, 0.618) * 100,
  y: 0,
  t: 2 + espalhar(i, 0.37) * 2.5,
  d: 11 + espalhar(i, 0.43) * 12,
  a: -espalhar(i, 0.755) * 22,
}));

const rastros: Particula[] = Array.from({ length: 8 }, (_, i) => ({
  x: 0,
  y: 10 + espalhar(i, 0.618) * 80,
  t: 14 + espalhar(i, 0.37) * 16,
  d: 5 + espalhar(i, 0.43) * 6,
  a: -espalhar(i, 0.755) * 11,
}));

const estilo = (p: Particula): CSSProperties => ({ "--x": p.x, "--y": p.y, "--t": p.t, "--d": `${p.d.toFixed(2)}s`, "--a": `${p.a.toFixed(2)}s` }) as CSSProperties;

/**
 * Fundo decorativo animado, atrás do conteúdo.
 *
 * Desempenho: só anima transform e opacity de elementos pequenos (sem blur,
 * máscara ou canvas) e pausa sozinho quando sai da tela. A classe "ativo" também
 * é usada em cenas.css para pausar outras animações contínuas da mesma cena.
 */
export function FundoAnimado({ tipos, fixo = false }: FundoAnimadoProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [ativo, setAtivo] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observador = new IntersectionObserver(([entrada]) => setAtivo(entrada.isIntersecting));
    observador.observe(el);
    return () => observador.disconnect();
  }, []);

  return (
    <div ref={ref} className={`fundo ${fixo ? "fundo-fixo" : ""} ${ativo ? "ativo" : ""}`} aria-hidden="true">
      {tipos.includes("luzes") && (
        <>
          <span className="fundo-luz" />
          <span className="fundo-luz segunda" />
        </>
      )}
      {tipos.includes("estrelas") && (
        <>
          {estrelas.map((p, i) => (
            <span key={i} className="fundo-estrela" style={estilo(p)} />
          ))}
          {cadentes.map((p, i) => (
            <span key={i} className="fundo-cadente" style={estilo(p)} />
          ))}
        </>
      )}
      {tipos.includes("aneis") && [0, 1, 2].map((i) => <span key={i} className="fundo-anel" style={{ "--a": `${i * -2.6}s` } as CSSProperties} />)}
      {tipos.includes("poeira") && poeira.map((p, i) => <span key={i} className="fundo-poeira" style={estilo(p)} />)}
      {tipos.includes("rastros") && rastros.map((p, i) => <span key={i} className={`fundo-rastro ${i % 2 ? "volta" : ""}`} style={estilo(p)} />)}
    </div>
  );
}
