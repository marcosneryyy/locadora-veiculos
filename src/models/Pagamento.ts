export type FormaPagamento = "PIX" | "CARTAO_CREDITO" | "CARTAO_DEBITO" | "DINHEIRO" | "BOLETO";
export type StatusPagamento = "PENDENTE" | "PAGO" | "ESTORNADO";

export interface Pagamento {
  id?: string;
  data: string;
  valor: number;
  forma: FormaPagamento;
  status: StatusPagamento;
  locacaoId: string;
}

export const pagamentoInicial: Pagamento = {
  data: "",
  valor: 0,
  forma: "PIX",
  status: "PAGO",
  locacaoId: "",
};

export const formaPagamentoLabel: Record<FormaPagamento, string> = {
  PIX: "Pix",
  CARTAO_CREDITO: "Cartão de crédito",
  CARTAO_DEBITO: "Cartão de débito",
  DINHEIRO: "Dinheiro",
  BOLETO: "Boleto",
};

export const statusPagamentoLabel: Record<StatusPagamento, string> = {
  PENDENTE: "Pendente",
  PAGO: "Pago",
  ESTORNADO: "Estornado",
};

/** Soma apenas os pagamentos efetivados. */
export function totalPago(pagamentos: Pagamento[]): number {
  return pagamentos.filter((p) => p.status === "PAGO").reduce((s, p) => s + p.valor, 0);
}
