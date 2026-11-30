import type { CSSProperties, ReactNode } from "react";
import { useRolagem } from "../hooks/useRolagem";
import type { ModoRolagem } from "../utils/rolagem";
import { FundoAnimado, type TipoFundo } from "./FundoAnimado";

interface CenaProps {
  children: ReactNode;
  className?: string;
  /**
   * "fixo": a cena fica presa na tela enquanto o usuário rola `altura` telas;
   * "passagem": a cena rola normalmente e anima enquanto atravessa a tela.
   */
  modo?: ModoRolagem;
  /** Quantas alturas de tela o trilho ocupa (só no modo "fixo"). */
  altura?: number;
  /** Valor de --p quando o sistema pede menos movimento. */
  reduzido?: number;
  id?: string;
  /** Animações de fundo da cena. */
  fundo?: TipoFundo[];
  /** Rótulo acessível da seção. */
  rotulo?: string;
}

/**
 * Seção de página "conduzida pela rolagem": expõe a variável CSS --p (0 → 1)
 * para todos os filhos, que a usam para se mover, surgir, girar ou dar zoom.
 * Sempre de largura total (sangra para fora do container) e com fundo escuro.
 */
export function Cena({ children, className = "", modo = "fixo", altura = 2, reduzido = 1, id, fundo, rotulo }: CenaProps) {
  const ref = useRolagem<HTMLElement>(modo, reduzido);

  if (modo === "passagem") {
    return (
      <section ref={ref} id={id} aria-label={rotulo} data-bs-theme="dark" className={`cena cena-passagem ${className}`}>
        {fundo && <FundoAnimado tipos={fundo} />}
        {children}
      </section>
    );
  }

  return (
    <section ref={ref} id={id} aria-label={rotulo} data-bs-theme="dark" className={`cena cena-trilho ${className}`} style={{ "--telas": altura } as CSSProperties}>
      <div className="cena-fixa">
        {fundo && <FundoAnimado tipos={fundo} />}
        {children}
      </div>
    </section>
  );
}
