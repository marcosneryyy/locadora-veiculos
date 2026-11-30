export interface NotaFiscal {
  id?: string;
  numero: string;
  serie: string;
  dataEmissao: string;
  valor: number;
  locacaoId: string;
}

export const notaFiscalInicial: NotaFiscal = {
  numero: "",
  serie: "1",
  dataEmissao: "",
  valor: 0,
  locacaoId: "",
};

/** Próximo número sequencial com 9 dígitos (padrão NF-e). */
export function proximoNumeroNota(notas: NotaFiscal[]): string {
  const maior = notas.reduce((m, n) => Math.max(m, Number(n.numero) || 0), 0);
  return String(maior + 1).padStart(9, "0");
}
