import { useEffect, useRef, type ReactNode } from "react";
import { useRolagem } from "../hooks/useRolagem";
import { recalcularRolagem } from "../utils/rolagem";
import { FundoAnimado } from "./FundoAnimado";

interface GaleriaHorizontalProps {
  /** Título e texto que ficam fixos acima da faixa de cards. */
  cabecalho: ReactNode;
  children: ReactNode;
  id?: string;
}

/**
 * Galeria que anda para o lado enquanto o usuário rola para baixo
 * (comum em sites de montadoras). O trilho vertical tem exatamente o
 * comprimento necessário para mostrar todos os cards.
 * No celular e com "reduzir movimento", vira uma faixa com rolagem lateral comum.
 */
export function GaleriaHorizontal({ cabecalho, children, id }: GaleriaHorizontalProps) {
  const secaoRef = useRolagem<HTMLElement>("fixo", 0);
  const faixaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const secao = secaoRef.current;
    const faixa = faixaRef.current;
    if (!secao || !faixa) return;
    const medir = () => {
      const distancia = Math.max(0, faixa.scrollWidth - faixa.clientWidth);
      secao.style.setProperty("--distancia", `${distancia}px`);
      recalcularRolagem();
    };
    const observador = new ResizeObserver(medir);
    observador.observe(faixa);
    medir();
    return () => observador.disconnect();
  }, [secaoRef]);

  return (
    <section ref={secaoRef} id={id} data-bs-theme="dark" className="cena cena-escura galeria-h">
      <div className="galeria-h-fixa">
        <FundoAnimado tipos={["rastros"]} />
        <div className="container-site galeria-h-cabecalho">{cabecalho}</div>
        <div ref={faixaRef} className="galeria-h-faixa">
          {children}
        </div>
        <div className="galeria-h-progresso" aria-hidden="true">
          <span />
        </div>
      </div>
    </section>
  );
}
