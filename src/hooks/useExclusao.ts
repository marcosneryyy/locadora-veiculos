import { useCallback, useState } from "react";
import { mensagemDeErro } from "../service/api";
import type { AlertType } from "../components/Alert";

interface ServicoExclusao {
  excluir: (id: string) => Promise<void>;
  /** RN06: retorna a mensagem de bloqueio, ou null se puder excluir. */
  verificarExclusao?: (id: string) => Promise<string | null>;
}

interface Aviso {
  tipo: AlertType;
  texto: string;
}

/** Fluxo de exclusão com modal de confirmação e verificação de dependentes (RN06). */
export function useExclusao<T extends { id?: string }>(servico: ServicoExclusao, aoExcluir: () => void) {
  const [alvo, setAlvo] = useState<T | null>(null);
  const [processando, setProcessando] = useState(false);
  const [aviso, setAviso] = useState<Aviso | null>(null);

  const solicitar = useCallback((item: T) => {
    setAviso(null);
    setAlvo(item);
  }, []);

  const cancelar = useCallback(() => setAlvo(null), []);

  const confirmar = useCallback(async () => {
    if (!alvo?.id) return;
    setProcessando(true);
    try {
      const bloqueio = servico.verificarExclusao ? await servico.verificarExclusao(alvo.id) : null;
      if (bloqueio) {
        setAviso({ tipo: "warning", texto: bloqueio });
      } else {
        await servico.excluir(alvo.id);
        setAviso({ tipo: "success", texto: "Registro excluído com sucesso." });
        aoExcluir();
      }
    } catch (e) {
      setAviso({ tipo: "danger", texto: mensagemDeErro(e) });
    } finally {
      setProcessando(false);
      setAlvo(null);
    }
  }, [alvo, servico, aoExcluir]);

  return { alvo, processando, aviso, solicitar, cancelar, confirmar, limparAviso: () => setAviso(null) };
}
