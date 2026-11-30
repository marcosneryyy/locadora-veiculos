export interface Contrato {
  id?: string;
  numero: string;
  dataEmissao: string;
  termos: string;
  locacaoId: string;
}

export const contratoInicial: Contrato = {
  numero: "",
  dataEmissao: "",
  termos: "",
  locacaoId: "",
};

/**
 * RF09: próximo número de contrato, no formato CTR-AAAA-000000.
 * É sequencial a partir do maior número já emitido, por isso nunca se repete.
 */
export function proximoNumeroContrato(contratos: Contrato[], data: Date = new Date()): string {
  const maior = contratos.reduce((m, c) => Math.max(m, Number(c.numero.split("-").pop()) || 0), 0);
  return `CTR-${data.getFullYear()}-${String(maior + 1).padStart(6, "0")}`;
}

export const termosPadrao =
  "1. O LOCATÁRIO declara receber o veículo em perfeitas condições de uso, conforme a vistoria de retirada.\n" +
  "2. O veículo deve ser devolvido na data prevista, com o mesmo nível de combustível da retirada.\n" +
  "3. Diárias excedentes serão cobradas conforme o valor da categoria do veículo.\n" +
  "4. Multas, avarias e franquia de seguro são de responsabilidade do LOCATÁRIO durante a locação.\n" +
  "5. É proibido sublocar o veículo ou utilizá-lo para fins ilícitos.";
