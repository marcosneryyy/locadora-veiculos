const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const numero = new Intl.NumberFormat("pt-BR");

export const formatarMoeda = (valor: number): string => moeda.format(valor || 0);

export const formatarNumero = (valor: number): string => numero.format(valor || 0);

export const formatarKm = (valor: number): string => `${numero.format(valor || 0)} km`;

/** "2026-11-26" → "26/11/2026" (sem conversão de fuso). */
export function formatarData(data?: string): string {
  if (!data) return "—";
  const [a, m, d] = data.slice(0, 10).split("-");
  return `${d}/${m}/${a}`;
}

/** "2026-11-26T09:30" → "26/11/2026 09:30" */
export function formatarDataHora(data?: string): string {
  if (!data) return "—";
  const hora = data.length > 10 ? data.slice(11, 16) : "";
  return `${formatarData(data)}${hora ? ` ${hora}` : ""}`;
}

/** Valor atual para inputs datetime-local, no fuso local. */
export function agoraLocal(deslocamentoDias = 0): string {
  const d = new Date(Date.now() + deslocamentoDias * 86400000);
  d.setSeconds(0, 0);
  const off = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - off).toISOString().slice(0, 16);
}

export const hojeISO = (): string => agoraLocal().slice(0, 10);

/** Placa com traço para exibição: ABC1D23 → ABC-1D23 */
export const formatarPlaca = (placa: string): string =>
  placa.length === 7 ? `${placa.slice(0, 3)}-${placa.slice(3)}` : placa;
