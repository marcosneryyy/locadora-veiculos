import { criarCrudService } from "./api";
import type { Manutencao } from "../models/Manutencao";

const crud = criarCrudService<Manutencao>("manutencoes");

export const manutencaoService = {
  ...crud,
  /** RF05: histórico de manutenções de um veículo, mais recentes primeiro. */
  listarPorVeiculo: async (veiculoId: string): Promise<Manutencao[]> =>
    (await crud.listar())
      .filter((m) => m.veiculoId === veiculoId)
      .sort((a, b) => b.data.localeCompare(a.data)),
};
