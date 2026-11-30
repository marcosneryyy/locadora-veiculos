import { useEffect, useRef } from "react";
import { observarRolagem, type ModoRolagem } from "../utils/rolagem";

/**
 * Liga um elemento ao motor de rolagem: ele passa a receber a variável CSS --p
 * (0 → 1) conforme a página rola. `reduzido` é o valor usado quando o sistema
 * pede menos movimento.
 */
export function useRolagem<T extends HTMLElement>(modo: ModoRolagem = "fixo", reduzido = 1) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return observarRolagem(el, modo, reduzido);
  }, [modo, reduzido]);

  return ref;
}
