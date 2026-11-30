export type StatusLocacao = "ABERTA" | "FINALIZADA" | "CANCELADA";

export interface Locacao {
  id?: string;
  dataRetirada: string;
  dataDevolucaoPrevista: string;
  dataDevolucaoReal?: string;
  kmRetirada: number;
  kmDevolucao?: number;
  valorTotal: number;
  status: StatusLocacao;
  clienteId: string;
  veiculoId: string;
}

export const locacaoInicial: Locacao = {
  dataRetirada: "",
  dataDevolucaoPrevista: "",
  kmRetirada: 0,
  valorTotal: 0,
  status: "ABERTA",
  clienteId: "",
  veiculoId: "",
};

export const statusLocacaoLabel: Record<StatusLocacao, string> = {
  ABERTA: "Aberta",
  FINALIZADA: "Finalizada",
  CANCELADA: "Cancelada",
};

const UM_DIA_MS = 24 * 60 * 60 * 1000;

/** Número de diárias entre duas datas (fração de dia conta como diária, mínimo 1). */
export function calcularDiarias(inicio: string, fim: string): number {
  const ini = new Date(inicio).getTime();
  const f = new Date(fim).getTime();
  if (Number.isNaN(ini) || Number.isNaN(f) || f <= ini) return 0;
  return Math.max(1, Math.ceil((f - ini) / UM_DIA_MS));
}

/** RF08: nº de diárias × valor da diária da categoria. */
export function calcularValorLocacao(inicio: string, fim: string, valorDiaria: number): number {
  return calcularDiarias(inicio, fim) * valorDiaria;
}

/** RN02: a devolução prevista deve ser posterior à retirada. */
export function datasValidas(inicio: string, fim: string): boolean {
  return !!inicio && !!fim && new Date(fim).getTime() > new Date(inicio).getTime();
}

export function locacaoAtrasada(locacao: Locacao, agora: Date = new Date()): boolean {
  return locacao.status === "ABERTA" && new Date(locacao.dataDevolucaoPrevista).getTime() < agora.getTime();
}
