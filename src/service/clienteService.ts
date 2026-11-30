import { criarCrudService, mensagemDependentes } from "./api";
import { somenteDigitos, type Cliente } from "../models/Cliente";
import type { Locacao } from "../models/Locacao";

const crud = criarCrudService<Cliente>("clientes");
const locacoes = criarCrudService<Locacao>("locacoes");

export type ErrosUnicidadeCliente = Partial<Record<"cpf" | "cnh", string>>;

export const clienteService = {
  ...crud,

  /** RF06: CPF e CNH não podem se repetir. */
  validarUnicidade: async (cliente: Cliente): Promise<ErrosUnicidadeCliente> => {
    const outros = (await crud.listar()).filter((c) => c.id !== cliente.id);
    const erros: ErrosUnicidadeCliente = {};
    if (outros.some((c) => somenteDigitos(c.cpf) === somenteDigitos(cliente.cpf)))
      erros.cpf = "Já existe um cliente com este CPF.";
    if (outros.some((c) => somenteDigitos(c.cnh) === somenteDigitos(cliente.cnh)))
      erros.cnh = "Já existe um cliente com esta CNH.";
    return erros;
  },

  verificarExclusao: async (id: string): Promise<string | null> => {
    const qtd = (await locacoes.listar()).filter((l) => l.clienteId === id).length;
    return mensagemDependentes("este cliente", [{ qtd, nome: "locação(ões)" }]);
  },
};
