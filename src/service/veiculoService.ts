import { criarCrudService, mensagemDependentes } from "./api";
import { normalizarPlaca, type SituacaoVeiculo, type Veiculo } from "../models/Veiculo";
import type { Locacao } from "../models/Locacao";
import type { Manutencao } from "../models/Manutencao";
import type { Modelo } from "../models/Modelo";
import type { Marca } from "../models/Marca";
import type { Categoria } from "../models/Categoria";

const crud = criarCrudService<Veiculo>("veiculos");
const locacoes = criarCrudService<Locacao>("locacoes");
const manutencoes = criarCrudService<Manutencao>("manutencoes");
const modelos = criarCrudService<Modelo>("modelos");
const marcas = criarCrudService<Marca>("marcas");
const categorias = criarCrudService<Categoria>("categorias");

export type ErrosUnicidadeVeiculo = Partial<Record<"placa" | "chassi", string>>;

/** Veículo com modelo, marca, categoria e situação — usado na vitrine e nos detalhes. */
export interface VeiculoDetalhado {
  veiculo: Veiculo;
  modelo?: Modelo;
  marca?: Marca;
  categoria?: Categoria;
  situacao: SituacaoVeiculo;
  /** "Porsche 911 Carrera S" */
  nome: string;
}

export const veiculoService = {
  ...crud,

  /** Lista os veículos já com modelo, marca, categoria e situação. */
  listarDetalhados: async (): Promise<VeiculoDetalhado[]> => {
    const [vs, ms, mas, cs, sit] = await Promise.all([crud.listar(), modelos.listar(), marcas.listar(), categorias.listar(), veiculoService.situacoes()]);
    return vs.map((veiculo) => {
      const modelo = ms.find((m) => m.id === veiculo.modeloId);
      const marca = mas.find((m) => m.id === modelo?.marcaId);
      const categoria = cs.find((c) => c.id === modelo?.categoriaId);
      return {
        veiculo,
        modelo,
        marca,
        categoria,
        situacao: sit[veiculo.id ?? ""] ?? "DISPONIVEL",
        nome: `${marca?.nome ?? ""} ${modelo?.nome ?? ""}`.trim(),
      };
    });
  },

  /** RF16: situação de cada veículo (locado > em manutenção > disponível). */
  situacoes: async (): Promise<Record<string, SituacaoVeiculo>> => {
    const [vs, ls, ms] = await Promise.all([crud.listar(), locacoes.listar(), manutencoes.listar()]);
    const mapa: Record<string, SituacaoVeiculo> = {};
    for (const v of vs) {
      if (!v.id) continue;
      if (ls.some((l) => l.veiculoId === v.id && l.status === "ABERTA")) mapa[v.id] = "LOCADO";
      else if (ms.some((m) => m.veiculoId === v.id && m.emAndamento)) mapa[v.id] = "MANUTENCAO";
      else mapa[v.id] = "DISPONIVEL";
    }
    return mapa;
  },

  /** RF04: placa e chassi não podem se repetir. */
  validarUnicidade: async (veiculo: Veiculo): Promise<ErrosUnicidadeVeiculo> => {
    const outros = (await crud.listar()).filter((v) => v.id !== veiculo.id);
    const erros: ErrosUnicidadeVeiculo = {};
    if (outros.some((v) => normalizarPlaca(v.placa) === normalizarPlaca(veiculo.placa)))
      erros.placa = "Já existe um veículo com esta placa.";
    if (outros.some((v) => v.chassi.toUpperCase() === veiculo.chassi.toUpperCase()))
      erros.chassi = "Já existe um veículo com este chassi.";
    return erros;
  },

  verificarExclusao: async (id: string): Promise<string | null> => {
    const [ls, ms] = await Promise.all([locacoes.listar(), manutencoes.listar()]);
    return mensagemDependentes("este veículo", [
      { qtd: ls.filter((l) => l.veiculoId === id).length, nome: "locação(ões)" },
      { qtd: ms.filter((m) => m.veiculoId === id).length, nome: "manutenção(ões)" },
    ]);
  },
};
