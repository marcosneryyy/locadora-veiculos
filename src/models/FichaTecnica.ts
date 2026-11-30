/** Um item de destaque da apresentação do modelo (ex.: "Freios de carbono-cerâmica"). */
export interface Destaque {
  titulo: string;
  texto: string;
}

/**
 * Ficha técnica usada na apresentação de cada modelo.
 * É opcional: modelos sem ficha mostram só os dados do cadastro.
 */
export interface FichaTecnica {
  slogan: string;
  motor: string;
  potenciaCv: number;
  torqueNm: number;
  /** 0 a 100 km/h, em segundos. */
  aceleracao: number;
  /** Em km/h. */
  velocidadeMaxima: number;
  cambio: string;
  tracao: string;
  tecnologia: Destaque[];
  design: Destaque[];
  conforto: Destaque[];
  seguranca: Destaque[];
}

export type CapituloFicha = "tecnologia" | "design" | "conforto" | "seguranca";
