import { criarCrudService } from "./api";
import type { Pagamento } from "../models/Pagamento";

const crud = criarCrudService<Pagamento>("pagamentos");

export const pagamentoService = {
  ...crud,
  listarPorLocacao: async (locacaoId: string): Promise<Pagamento[]> =>
    (await crud.listar()).filter((p) => p.locacaoId === locacaoId).sort((a, b) => a.data.localeCompare(b.data)),
};
