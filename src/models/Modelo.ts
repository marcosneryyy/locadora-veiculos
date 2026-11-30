import type { FichaTecnica } from "./FichaTecnica";

export interface Modelo {
  id?: string;
  nome: string;
  ano: number;
  marcaId: string;
  categoriaId: string;
  /** Foto do modelo (URL). Opcional — usada nas listas e miniaturas. */
  imagemUrl?: string;
  /** Identificador do modelo 3D no Sketchfab (32 caracteres). Opcional. */
  modelo3dId?: string;
  /** Crédito do modelo 3D, ex.: "Autor (CC BY)". */
  modelo3dCredito?: string;
  /**
   * Distância de câmera em que o carro cabe inteiro durante todo o giro do 3D,
   * medida em uma moldura quadrada. Opcional: sem ela, usa um valor folgado.
   */
  modelo3dDistancia?: number;
  /** Ficha técnica para a página de apresentação do modelo. Opcional. */
  ficha?: FichaTecnica;
}

export const modeloInicial: Modelo = {
  nome: "",
  ano: new Date().getFullYear(),
  marcaId: "",
  categoriaId: "",
  imagemUrl: "",
  modelo3dId: "",
  modelo3dCredito: "",
};

/** Aceita o link do Sketchfab ou o próprio id e devolve só o id (ou "" se inválido). */
export function extrairIdSketchfab(valor: string): string {
  return valor.match(/[a-f0-9]{32}/i)?.[0].toLowerCase() ?? "";
}
