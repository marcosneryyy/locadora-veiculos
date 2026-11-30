/** Um item de destaque da apresentação do modelo (ex.: "Freios de carbono-cerâmica"). */
export interface Destaque {
  titulo: string;
  texto: string;
}

/** Foto real de um detalhe, com os dados de crédito que a licença exige. */
export interface FotoFicha {
  url: string;
  /** O que a foto mostra (também é o texto alternativo). */
  legenda: string;
  autor: string;
  /** Ex.: "CC BY-SA 4.0". */
  licenca: string;
  licencaUrl?: string;
  /** Página original da foto. */
  fonte: string;
  /** Parte da foto que deve aparecer na moldura, em CSS (ex.: "50% 30%"). */
  posicao?: string;
}

export type CapituloFicha = "tecnologia" | "design" | "conforto" | "seguranca";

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
  /** Fotos reais dos capítulos. Capítulo sem foto mostra a imagem do carro. */
  fotos?: Partial<Record<CapituloFicha | "motor", FotoFicha>>;
}
