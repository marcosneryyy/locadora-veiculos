import { criarCrudService, mensagemDependentes } from "./api";
import type { Modelo } from "../models/Modelo";
import type { Veiculo } from "../models/Veiculo";

const crud = criarCrudService<Modelo>("modelos");
const veiculos = criarCrudService<Veiculo>("veiculos");

export const modeloService = {
  ...crud,
  verificarExclusao: async (id: string): Promise<string | null> => {
    const qtd = (await veiculos.listar()).filter((v) => v.modeloId === id).length;
    return mensagemDependentes("este modelo", [{ qtd, nome: "veículo(s)" }]);
  },
};
