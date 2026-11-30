import { criarCrudService } from "./api";
import type { Contrato } from "../models/Contrato";

const crud = criarCrudService<Contrato>("contratos");

export const contratoService = {
  ...crud,
  buscarPorLocacao: async (locacaoId: string): Promise<Contrato | undefined> =>
    (await crud.listar()).find((c) => c.locacaoId === locacaoId),
};
