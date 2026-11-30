export interface Categoria {
  id?: string;
  nome: string;
  /** Valor da diária cobrado para veículos desta categoria */
  valorLocacao: number;
}

export const categoriaInicial: Categoria = {
  nome: "",
  valorLocacao: 0,
};
