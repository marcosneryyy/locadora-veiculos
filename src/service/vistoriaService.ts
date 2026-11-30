import { criarCrudService } from "./api";
import type { Vistoria } from "../models/Vistoria";

const crud = criarCrudService<Vistoria>("vistorias");

export const vistoriaService = {
  ...crud,
  listarPorLocacao: async (locacaoId: string): Promise<Vistoria[]> =>
    (await crud.listar()).filter((v) => v.locacaoId === locacaoId).sort((a, b) => a.data.localeCompare(b.data)),
};
