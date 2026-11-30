import { useEffect, useRef, useState, type ReactNode } from "react";

interface RevelarProps {
  children: ReactNode;
  /** Atraso em milissegundos (para revelar itens em sequência). */
  atraso?: number;
  className?: string;
}

/** Faz o conteúdo surgir (fade + leve subida) quando entra na tela pela primeira vez. */
export function Revelar({ children, atraso = 0, className = "" }: RevelarProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visivel, setVisivel] = useState(false);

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
      { rootMargin: "0px 0px -8% 0px" },
    );
    observador.observe(el);
    return () => observador.disconnect();
  }, []);

  return (
    <div ref={ref} className={`revelar ${visivel ? "visivel" : ""} ${className}`} style={{ transitionDelay: `${atraso}ms` }}>
      {children}
    </div>
  );
}
