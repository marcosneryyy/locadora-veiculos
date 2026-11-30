import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Alert } from "./Alert";

export interface EstadoFlash {
  flash?: string;
}

/** Exibe a mensagem de sucesso enviada via navigate(rota, { state: { flash } }). */
export function FlashAlert() {
  const location = useLocation();
  const navigate = useNavigate();
  const [mensagem, setMensagem] = useState("");

  useEffect(() => {
    const estado = location.state as EstadoFlash | null;
    if (estado?.flash) {
      setMensagem(estado.flash);
      // limpa o state para a mensagem não reaparecer ao recarregar
      navigate(location.pathname + location.search, { replace: true, state: null });
      const t = window.setTimeout(() => setMensagem(""), 5000);
      return () => window.clearTimeout(t);
    }
  }, [location, navigate]);

  return <Alert type="success" message={mensagem} onClose={() => setMensagem("")} />;
}
