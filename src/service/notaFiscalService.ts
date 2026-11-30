import { criarCrudService } from "./api";
import type { NotaFiscal } from "../models/NotaFiscal";

const crud = criarCrudService<NotaFiscal>("notasFiscais");

export const notaFiscalService = {
  ...crud,
  buscarPorLocacao: async (locacaoId: string): Promise<NotaFiscal | undefined> =>
    (await crud.listar()).find((n) => n.locacaoId === locacaoId),
};
