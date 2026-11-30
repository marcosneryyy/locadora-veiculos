import { criarCrudService, mensagemDependentes } from "./api";
import type { Categoria } from "../models/Categoria";
import type { Modelo } from "../models/Modelo";

const crud = criarCrudService<Categoria>("categorias");
const modelos = criarCrudService<Modelo>("modelos");

export const categoriaService = {
  ...crud,
  verificarExclusao: async (id: string): Promise<string | null> => {
    const qtd = (await modelos.listar()).filter((m) => m.categoriaId === id).length;
    return mensagemDependentes("esta categoria", [{ qtd, nome: "modelo(s)" }]);
  },
};
