import { useEffect, useRef, useState } from "react";

interface ContadorProps {
  valor: number;
  /** Formata o número exibido (ex.: moeda). */
  formatar?: (n: number) => string;
  duracao?: number;
  /** Área da tela que dispara a contagem (rootMargin do IntersectionObserver). */
  zona?: string;
}

/**
 * Número que "conta" de 0 até o valor, com desaceleração no final.
 * A contagem só começa quando o número aparece na tela.
 */
export function Contador({ valor, formatar = (n) => String(Math.round(n)), duracao = 1100, zona = "0px 0px -10% 0px" }: ContadorProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [visivel, setVisivel] = useState(false);
  const [atual, setAtual] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (entrada.isIntersecting) {
          setVisivel(true);
          observador.disconnect();
        }
      },
      { rootMargin: zona },
    );
    observador.observe(el);
    return () => observador.disconnect();
  }, [zona]);

  useEffect(() => {
    if (!visivel) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setAtual(valor);
      return;
    }
    let quadro = 0;
    const inicio = performance.now();
    const passo = (agora: number) => {
      const t = Math.min(1, (agora - inicio) / duracao);
      const suave = 1 - Math.pow(1 - t, 3); // ease-out cúbico
      setAtual(valor * suave);
      if (t < 1) quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(quadro);
  }, [visivel, valor, duracao]);

  return (
    <span ref={ref} className="contador">
      {formatar(atual)}
    </span>
  );
}
