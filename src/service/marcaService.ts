import { criarCrudService, mensagemDependentes } from "./api";
import type { Marca } from "../models/Marca";
import type { Modelo } from "../models/Modelo";

const crud = criarCrudService<Marca>("marcas");
const modelos = criarCrudService<Modelo>("modelos");

export const marcaService = {
  ...crud,
  /** RN06: retorna a mensagem de bloqueio ou null se pode excluir. */
  verificarExclusao: async (id: string): Promise<string | null> => {
    const qtd = (await modelos.listar()).filter((m) => m.marcaId === id).length;
    return mensagemDependentes("esta marca", [{ qtd, nome: "modelo(s)" }]);
  },
};
