export type TipoVistoria = "RETIRADA" | "DEVOLUCAO";
export type NivelCombustivel = "RESERVA" | "1/4" | "1/2" | "3/4" | "CHEIO";

export interface Vistoria {
  id?: string;
  tipo: TipoVistoria;
  data: string;
  km: number;
  nivelCombustivel: NivelCombustivel;
  observacoes: string;
  locacaoId: string;
}

export const vistoriaInicial: Vistoria = {
  tipo: "RETIRADA",
  data: "",
  km: 0,
  nivelCombustivel: "CHEIO",
  observacoes: "",
  locacaoId: "",
};

export const niveisCombustivel: NivelCombustivel[] = ["RESERVA", "1/4", "1/2", "3/4", "CHEIO"];

export const nivelCombustivelLabel: Record<NivelCombustivel, string> = {
  RESERVA: "Reserva",
  "1/4": "1/4",
  "1/2": "1/2",
  "3/4": "3/4",
  CHEIO: "Cheio",
};

export const tipoVistoriaLabel: Record<TipoVistoria, string> = {
  RETIRADA: "Retirada",
  DEVOLUCAO: "Devolução",
};

/** Percentual usado no medidor de combustível. */
export function percentualCombustivel(nivel: NivelCombustivel): number {
  return nivel === "RESERVA" ? 8 : niveisCombustivel.indexOf(nivel) * 25;
}
