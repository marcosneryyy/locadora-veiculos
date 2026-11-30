import { criarCrudService, RegraNegocioError } from "./api";
import { calcularValorLocacao, datasValidas, type Locacao } from "../models/Locacao";
import { cnhVencida, type Cliente } from "../models/Cliente";
import type { Veiculo } from "../models/Veiculo";
import type { Modelo } from "../models/Modelo";
import type { Marca } from "../models/Marca";
import type { Categoria } from "../models/Categoria";
import { proximoNumeroContrato, termosPadrao, type Contrato } from "../models/Contrato";
import type { NivelCombustivel, Vistoria } from "../models/Vistoria";
import type { Pagamento } from "../models/Pagamento";
import { proximoNumeroNota, type NotaFiscal } from "../models/NotaFiscal";
import { hojeISO } from "../utils/format";
import { veiculoService } from "./veiculoService";
import { modeloService } from "./modeloService";
import { marcaService } from "./marcaService";
import { categoriaService } from "./categoriaService";
import { clienteService } from "./clienteService";
import { contratoService } from "./contratoService";
import { vistoriaService } from "./vistoriaService";
import { pagamentoService } from "./pagamentoService";
import { notaFiscalService } from "./notaFiscalService";

const crud = criarCrudService<Locacao>("locacoes");

/** Dados da vistoria informados no formulário (o restante é preenchido pelo serviço). */
export interface DadosVistoria {
  nivelCombustivel: NivelCombustivel;
  observacoes: string;
}

export interface DadosDevolucao extends DadosVistoria {
  dataDevolucaoReal: string;
  kmDevolucao: number;
}

/** RF15: locação com todos os registros relacionados. */
export interface LocacaoDetalhada {
  locacao: Locacao;
  cliente: Cliente;
  veiculo: Veiculo;
  modelo: Modelo;
  marca: Marca;
  categoria: Categoria;
  contrato?: Contrato;
  vistorias: Vistoria[];
  pagamentos: Pagamento[];
  notaFiscal?: NotaFiscal;
}

async function categoriaDoVeiculo(veiculoId: string): Promise<Categoria> {
  const veiculo = await veiculoService.buscarPorId(veiculoId);
  const modelo = await modeloService.buscarPorId(veiculo.modeloId);
  return categoriaService.buscarPorId(modelo.categoriaId);
}

export const locacaoService = {
  ...crud,

  /** Valor da diária (categoria do modelo do veículo). */
  valorDiaria: async (veiculoId: string): Promise<number> => (await categoriaDoVeiculo(veiculoId)).valorLocacao,

  /**
   * RF07, RF08, RF09, RF10 — registra a locação aplicando RN01, RN02 e RN03,
   * gera o contrato e a vistoria de retirada.
   */
  registrar: async (dados: Locacao, vistoria: DadosVistoria): Promise<Locacao> => {
    if (!datasValidas(dados.dataRetirada, dados.dataDevolucaoPrevista))
      throw new RegraNegocioError("A data de devolução prevista deve ser posterior à data de retirada.");

    const cliente = await clienteService.buscarPorId(dados.clienteId);
    if (cnhVencida(cliente))
      throw new RegraNegocioError(`A CNH de ${cliente.nome} está vencida. Não é possível registrar a locação.`);

    const situacoes = await veiculoService.situacoes();
    if (situacoes[dados.veiculoId] === "LOCADO")
      throw new RegraNegocioError("Este veículo já possui uma locação em aberto.");
    if (situacoes[dados.veiculoId] === "MANUTENCAO")
      throw new RegraNegocioError("Este veículo está em manutenção e não pode ser locado.");

    const veiculo = await veiculoService.buscarPorId(dados.veiculoId);
    if (!Number.isFinite(dados.kmRetirada) || dados.kmRetirada < veiculo.kmRodado)
      throw new RegraNegocioError(`O km de retirada não pode ser menor que o km atual do veículo (${veiculo.kmRodado}).`);

    const categoria = await categoriaDoVeiculo(dados.veiculoId);
    const locacao = await crud.criar({
      ...dados,
      valorTotal: calcularValorLocacao(dados.dataRetirada, dados.dataDevolucaoPrevista, categoria.valorLocacao),
      status: "ABERTA",
    });
    const locacaoId = locacao.id ?? "";

    await contratoService.criar({
      numero: proximoNumeroContrato(await contratoService.listar()),
      dataEmissao: hojeISO(),
      termos: termosPadrao,
      locacaoId,
    });

    await vistoriaService.criar({
      tipo: "RETIRADA",
      data: dados.dataRetirada,
      km: dados.kmRetirada,
      nivelCombustivel: vistoria.nivelCombustivel,
      observacoes: vistoria.observacoes,
      locacaoId,
    });

    return locacao;
  },

  /** RF11 — vistoria de devolução, finaliza, recalcula o valor e atualiza o km do veículo (RN04). */
  finalizar: async (id: string, dados: DadosDevolucao): Promise<Locacao> => {
    const locacao = await crud.buscarPorId(id);
    if (locacao.status !== "ABERTA") throw new RegraNegocioError("Apenas locações abertas podem ser finalizadas.");
    if (dados.kmDevolucao < locacao.kmRetirada)
      throw new RegraNegocioError(`O km de devolução não pode ser menor que o km de retirada (${locacao.kmRetirada}).`);
    if (!datasValidas(locacao.dataRetirada, dados.dataDevolucaoReal))
      throw new RegraNegocioError("A data de devolução deve ser posterior à data de retirada.");

    const categoria = await categoriaDoVeiculo(locacao.veiculoId);
    const atualizada = await crud.atualizar(id, {
      ...locacao,
      dataDevolucaoReal: dados.dataDevolucaoReal,
      kmDevolucao: dados.kmDevolucao,
      valorTotal: calcularValorLocacao(locacao.dataRetirada, dados.dataDevolucaoReal, categoria.valorLocacao),
      status: "FINALIZADA",
    });

    await vistoriaService.criar({
      tipo: "DEVOLUCAO",
      data: dados.dataDevolucaoReal,
      km: dados.kmDevolucao,
      nivelCombustivel: dados.nivelCombustivel,
      observacoes: dados.observacoes,
      locacaoId: id,
    });

    const veiculo = await veiculoService.buscarPorId(locacao.veiculoId);
    await veiculoService.atualizar(locacao.veiculoId, { ...veiculo, kmRodado: dados.kmDevolucao });
    return atualizada;
  },

  cancelar: async (id: string): Promise<Locacao> => {
    const locacao = await crud.buscarPorId(id);
    if (locacao.status !== "ABERTA") throw new RegraNegocioError("Apenas locações abertas podem ser canceladas.");
    return crud.atualizar(id, { ...locacao, status: "CANCELADA" });
  },

  /** RF13 / RN05 — no máximo uma nota fiscal e apenas para locações finalizadas. */
  emitirNotaFiscal: async (id: string): Promise<NotaFiscal> => {
    const locacao = await crud.buscarPorId(id);
    if (locacao.status !== "FINALIZADA")
      throw new RegraNegocioError("A nota fiscal só pode ser emitida para locações com status Finalizada.");
    const notas = await notaFiscalService.listar();
    if (notas.some((n) => n.locacaoId === id)) throw new RegraNegocioError("Esta locação já possui nota fiscal.");
    return notaFiscalService.criar({
      numero: proximoNumeroNota(notas),
      serie: "1",
      dataEmissao: hojeISO(),
      valor: locacao.valorTotal,
      locacaoId: id,
    });
  },

  /** RF15 — busca todos os dados relacionados à locação. */
  detalhar: async (id: string): Promise<LocacaoDetalhada> => {
    const locacao = await crud.buscarPorId(id);
    const [cliente, veiculo, contrato, vistorias, pagamentos, notaFiscal] = await Promise.all([
      clienteService.buscarPorId(locacao.clienteId),
      veiculoService.buscarPorId(locacao.veiculoId),
      contratoService.buscarPorLocacao(id),
      vistoriaService.listarPorLocacao(id),
      pagamentoService.listarPorLocacao(id),
      notaFiscalService.buscarPorLocacao(id),
    ]);
    const modelo = await modeloService.buscarPorId(veiculo.modeloId);
    const [marca, categoria] = await Promise.all([
      marcaService.buscarPorId(modelo.marcaId),
      categoriaService.buscarPorId(modelo.categoriaId),
    ]);
    return { locacao, cliente, veiculo, modelo, marca, categoria, contrato, vistorias, pagamentos, notaFiscal };
  },
};
