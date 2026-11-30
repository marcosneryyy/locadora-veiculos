import axios from "axios";

export const API_URL = "http://localhost:3001";

export const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
});

/** Erro lançado quando uma regra de negócio (RN01–RN06) é violada. */
export class RegraNegocioError extends Error {
  constructor(mensagem: string) {
    super(mensagem);
    this.name = "RegraNegocioError";
  }
}

/** Converte qualquer erro em uma mensagem amigável para o usuário. */
export function mensagemDeErro(erro: unknown): string {
  if (erro instanceof RegraNegocioError) return erro.message;
  if (axios.isAxiosError(erro)) {
    if (!erro.response) return "Não foi possível conectar à API. Verifique se o JSON Server está rodando (npm run server).";
    return `Erro na API (${erro.response.status}).`;
  }
  if (erro instanceof Error) return erro.message;
  return "Ocorreu um erro inesperado.";
}

export interface Entidade {
  id?: string;
}

export interface CrudService<T extends Entidade> {
  listar: () => Promise<T[]>;
  buscarPorId: (id: string) => Promise<T>;
  criar: (obj: T) => Promise<T>;
  atualizar: (id: string, obj: T) => Promise<T>;
  excluir: (id: string) => Promise<void>;
}

/** Pausa entre duas gravações, em ms (a partir de 50 ms já não houve perda nos testes). */
const PAUSA_ENTRE_GRAVACOES = 150;
let ultimaGravacao: Promise<void> = Promise.resolve();

/**
 * Executa as gravações (POST, PUT, DELETE) uma de cada vez, com uma pausa curta entre elas.
 *
 * O JSON Server 1.x vigia o db.json e às vezes relê o arquivo logo depois de ele mesmo
 * gravar. Se outra gravação chega nesse instante, ela é descartada. Sem esta fila, uma
 * locação podia ficar sem contrato ou sem vistoria.
 */
function gravar<R>(operacao: () => Promise<R>): Promise<R> {
  const resultado = ultimaGravacao.then(operacao);
  const pausar = (): Promise<void> => new Promise((liberar) => setTimeout(liberar, PAUSA_ENTRE_GRAVACOES));
  ultimaGravacao = resultado.then(pausar, pausar);
  return resultado;
}

/** Fábrica genérica com as cinco operações REST de uma coleção do JSON Server. */
export function criarCrudService<T extends Entidade>(recurso: string): CrudService<T> {
  const semId = (obj: T): Omit<T, "id"> => {
    const copia: T = { ...obj };
    delete copia.id;
    return copia;
  };
  return {
    listar: async (): Promise<T[]> => (await api.get<T[]>(`/${recurso}`)).data,
    buscarPorId: async (id: string): Promise<T> => (await api.get<T>(`/${recurso}/${id}`)).data,
    criar: async (obj: T): Promise<T> => (await gravar(() => api.post<T>(`/${recurso}`, semId(obj)))).data,
    atualizar: async (id: string, obj: T): Promise<T> => (await gravar(() => api.put<T>(`/${recurso}/${id}`, semId(obj)))).data,
    excluir: async (id: string): Promise<void> => {
      await gravar(() => api.delete(`/${recurso}/${id}`));
    },
  };
}

/** RN06: monta a mensagem padrão quando há registros dependentes. */
export function mensagemDependentes(entidade: string, dependentes: { qtd: number; nome: string }[]): string | null {
  const existentes = dependentes.filter((d) => d.qtd > 0);
  if (existentes.length === 0) return null;
  const lista = existentes.map((d) => `${d.qtd} ${d.nome}`).join(" e ");
  return `Não é possível excluir ${entidade}, pois há ${lista} vinculado(s) a ele(a). Remova os vínculos primeiro.`;
}
