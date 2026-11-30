import { hojeISO } from "../utils/format";

export interface Manutencao {
  id?: string;
  data: string;
  descricao: string;
  valor: number;
  veiculoId: string;
  /** Quando true, o veículo fica "Em manutenção" e não pode ser locado. */
  emAndamento: boolean;
}

export const manutencaoInicial: Manutencao = {
  data: hojeISO(),
  descricao: "",
  valor: 0,
  veiculoId: "",
  emAndamento: false,
};
