import type { CSSProperties, ReactNode } from "react";

interface VelocimetroProps {
  /** Quanto do mostrador deve ser preenchido no fim da animação (0 a 1). */
  fracao: number;
  /** Texto/valor no centro. */
  children?: ReactNode;
  rotulo?: string;
  className?: string;
}

const MARCAS = 41;
const RAIO = 120;
const CENTRO = 150;
const ABERTURA = 240; // graus do arco

function ponto(angulo: number, raio: number): [number, number] {
  const rad = ((angulo - 90) * Math.PI) / 180;
  return [CENTRO + raio * Math.cos(rad), CENTRO + raio * Math.sin(rad)];
}

const [x0, y0] = ponto(-ABERTURA / 2, RAIO);
const [x1, y1] = ponto(ABERTURA / 2, RAIO);
const ARCO = `M ${x0} ${y0} A ${RAIO} ${RAIO} 0 1 1 ${x1} ${y1}`;

/**
 * Mostrador de painel de carro (conta-giros). O preenchimento e o ponteiro
 * acompanham a variável --p da cena em que ele está: a rolagem "acelera".
 */
export function Velocimetro({ fracao, children, rotulo, className = "" }: VelocimetroProps) {
  const marcas = Array.from({ length: MARCAS }, (_, i) => {
    const angulo = -ABERTURA / 2 + (ABERTURA * i) / (MARCAS - 1);
    const longa = i % 5 === 0;
    const [ax, ay] = ponto(angulo, RAIO - 14);
    const [bx, by] = ponto(angulo, RAIO - (longa ? 30 : 22));
    return { ax, ay, bx, by, longa, i };
  });

  return (
    <div className={`velocimetro ${className}`} style={{ "--alvo": fracao, "--n": MARCAS } as CSSProperties} role="img" aria-label={rotulo}>
      <svg viewBox="0 0 300 300" aria-hidden="true">
        <path d={ARCO} className="velocimetro-trilha" pathLength={100} />
        <path d={ARCO} className="velocimetro-preenchido" pathLength={100} />
        {marcas.map((m) => (
          <line
            key={m.i}
            x1={m.ax}
            y1={m.ay}
            x2={m.bx}
            y2={m.by}
            className={`velocimetro-marca ${m.longa ? "longa" : ""}`}
            style={{ "--i": m.i / (MARCAS - 1) } as CSSProperties}
          />
        ))}
      </svg>
      {/* ponteiro em HTML (e não no SVG): girar uma camada própria não obriga a redesenhar o mostrador */}
      <span className="velocimetro-ponteiro" aria-hidden="true" />
      <span className="velocimetro-eixo" aria-hidden="true" />
      <div className="velocimetro-centro">{children}</div>
    </div>
  );
}
