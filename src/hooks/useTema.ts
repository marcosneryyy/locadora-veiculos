import { useCallback, useEffect, useState } from "react";

export type Tema = "claro" | "escuro";

const CHAVE = "sun7-tema";

function temaInicial(): Tema {
  const salvo = localStorage.getItem(CHAVE);
  if (salvo === "claro" || salvo === "escuro") return salvo;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "escuro" : "claro";
}

/** Tema claro/escuro: aplica no <html> (data-bs-theme) e lembra a escolha no navegador. */
export function useTema() {
  const [tema, setTema] = useState<Tema>(temaInicial);

  useEffect(() => {
    document.documentElement.setAttribute("data-bs-theme", tema === "escuro" ? "dark" : "light");
    localStorage.setItem(CHAVE, tema);
  }, [tema]);

  const alternar = useCallback(() => setTema((t) => (t === "escuro" ? "claro" : "escuro")), []);

  return { tema, alternar };
}
