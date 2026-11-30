import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { locacaoService, type LocacaoDetalhada } from "../../service/locacaoService";
import { pagamentoService } from "../../service/pagamentoService";
import { mensagemDeErro } from "../../service/api";
import { calcularDiarias, locacaoAtrasada } from "../../models/Locacao";
import { formatarCpf } from "../../models/Cliente";
import {
  formaPagamentoLabel,
  pagamentoInicial,
  statusPagamentoLabel,
  totalPago,
  type FormaPagamento,
  type Pagamento,
  type StatusPagamento,
} from "../../models/Pagamento";
import { tipoVistoriaLabel, type Vistoria } from "../../models/Vistoria";
import { agoraLocal, formatarData, formatarDataHora, formatarKm, formatarMoeda, formatarPlaca } from "../../utils/format";
import { PageHeader } from "../../components/PageHeader";
import { Card } from "../../components/Card";
import { Button } from "../../components/Button";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { Table } from "../../components/Table";
import { Modal } from "../../components/Modal";
import { Alert, type AlertType } from "../../components/Alert";
import { FlashAlert } from "../../components/FlashAlert";
import { Loading } from "../../components/Loading";
import { FuelGauge } from "../../components/FuelGauge";
import { CarPhoto } from "../../components/CarPhoto";
import { StatusLocacaoBadge, StatusPagamentoBadge } from "../../components/Badges";

type Acao = "cancelar" | "nota" | "excluirPagamento";

export function LocacaoDetalhe() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const [dados, setDados] = useState<LocacaoDetalhada | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [aviso, setAviso] = useState<{ tipo: AlertType; texto: string } | null>(null);
  const [acao, setAcao] = useState<Acao | null>(null);
  const [pagamentoAlvo, setPagamentoAlvo] = useState<Pagamento | null>(null);
  const [processando, setProcessando] = useState(false);
  const [mostrarTermos, setMostrarTermos] = useState(false);
  const [novoPagamento, setNovoPagamento] = useState<Pagamento>({ ...pagamentoInicial, data: agoraLocal() });
  const [erroPagamento, setErroPagamento] = useState("");

  const carregar = useCallback(async () => {
    try {
      const d = await locacaoService.detalhar(id);
      setDados(d);
      const saldo = d.locacao.valorTotal - totalPago(d.pagamentos);
      setNovoPagamento({ ...pagamentoInicial, data: agoraLocal(), locacaoId: id, valor: Math.max(0, Number(saldo.toFixed(2))) });
    } catch (e) {
      setAviso({ tipo: "danger", texto: mensagemDeErro(e) });
    } finally {
      setCarregando(false);
    }
  }, [id]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  async function executar() {
    setProcessando(true);
    try {
      if (acao === "cancelar") {
        await locacaoService.cancelar(id);
        setAviso({ tipo: "success", texto: "Locação cancelada. O veículo voltou a ficar disponível." });
      } else if (acao === "nota") {
        const nf = await locacaoService.emitirNotaFiscal(id);
        setAviso({ tipo: "success", texto: `Nota fiscal nº ${nf.numero} emitida com sucesso.` });
      } else if (acao === "excluirPagamento" && pagamentoAlvo?.id) {
        await pagamentoService.excluir(pagamentoAlvo.id);
        setAviso({ tipo: "success", texto: "Pagamento removido." });
      }
      await carregar();
    } catch (e) {
      setAviso({ tipo: "danger", texto: mensagemDeErro(e) });
    } finally {
      setProcessando(false);
      setAcao(null);
      setPagamentoAlvo(null);
    }
  }

  async function registrarPagamento(ev: FormEvent) {
    ev.preventDefault();
    if (!(novoPagamento.valor > 0)) return setErroPagamento("Informe um valor maior que zero.");
    if (!novoPagamento.data) return setErroPagamento("Informe a data do pagamento.");
    setErroPagamento("");
    setProcessando(true);
    try {
      await pagamentoService.criar({ ...novoPagamento, locacaoId: id });
      setAviso({ tipo: "success", texto: `Pagamento de ${formatarMoeda(novoPagamento.valor)} registrado.` });
      await carregar();
    } catch (e) {
      setErroPagamento(mensagemDeErro(e));
    } finally {
      setProcessando(false);
    }
  }

  if (carregando) return <Loading message="Carregando locação..." />;
  if (!dados)
    return (
      <>
        <PageHeader title="Locação não encontrada" back={{ to: "/locacoes", label: "Locações" }} />
        {aviso && <Alert type={aviso.tipo} message={aviso.texto} />}
      </>
    );

  const { locacao, cliente, veiculo, modelo, marca, categoria, contrato, vistorias, pagamentos, notaFiscal } = dados;
  const pago = totalPago(pagamentos);
  const saldo = locacao.valorTotal - pago;
  const fimPeriodo = locacao.dataDevolucaoReal ?? locacao.dataDevolucaoPrevista;
  const retirada = vistorias.find((v) => v.tipo === "RETIRADA");
  const devolucao = vistorias.find((v) => v.tipo === "DEVOLUCAO");
  const aberta = locacao.status === "ABERTA";
  const finalizada = locacao.status === "FINALIZADA";
  const cancelada = locacao.status === "CANCELADA";
  const pctPago = locacao.valorTotal > 0 ? Math.min(100, (pago / locacao.valorTotal) * 100) : 0;

  const etapas = [
    { rotulo: "Locação registrada", feito: true, data: contrato?.dataEmissao },
    { rotulo: "Retirada", feito: !!retirada, data: retirada?.data },
    { rotulo: cancelada ? "Cancelada" : "Devolução", feito: !!devolucao || cancelada, data: devolucao?.data, cancelada },
    { rotulo: "Nota fiscal", feito: !!notaFiscal, data: notaFiscal?.dataEmissao },
  ];

  return (
    <>
      <PageHeader
        title={`Locação #${locacao.id}`}
        subtitle={`${cliente.nome} · ${marca.nome} ${modelo.nome} (${formatarPlaca(veiculo.placa)})`}
        back={{ to: "/locacoes", label: "Locações" }}
        actions={
          <>
            {aberta && <Button label="Cancelar locação" icon="x-circle" variant="light" onClick={() => setAcao("cancelar")} />}
            {aberta && <Button label="Registrar devolução" icon="box-arrow-in-down" onClick={() => navigate(`/locacoes/${id}/devolucao`)} />}
            {finalizada && !notaFiscal && <Button label="Emitir nota fiscal" icon="receipt" variant="success" onClick={() => setAcao("nota")} />}
          </>
        }
      />
      <FlashAlert />
      {aviso && <Alert type={aviso.tipo} message={aviso.texto} onClose={() => setAviso(null)} />}

      {/* Linha do tempo */}
      <div className="card cartao mb-4">
        <div className="card-body">
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
            <StatusLocacaoBadge status={locacao.status} atrasada={locacaoAtrasada(locacao)} />
            <span className="texto-suave small">
              {formatarDataHora(locacao.dataRetirada)} → {formatarDataHora(fimPeriodo)} · {calcularDiarias(locacao.dataRetirada, fimPeriodo)} diária(s)
            </span>
          </div>
          <ol className="etapas">
            {etapas.map((e) => (
              <li key={e.rotulo} className={`${e.feito ? "feita" : ""} ${e.cancelada ? "cancelada" : ""}`}>
                <span className="etapa-marcador">
                  <i className={`bi bi-${e.cancelada ? "x-lg" : e.feito ? "check-lg" : "circle"}`} aria-hidden="true" />
                </span>
                <span className="etapa-rotulo">{e.rotulo}</span>
                <span className="etapa-data">{e.data ? formatarDataHora(e.data) : "Pendente"}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-xl-8 d-grid gap-4 align-content-start">
          <div className="row g-4">
            <div className="col-md-6">
              <Card title="Cliente" icon="person" className="h-100">
                <p className="fw-semibold mb-1">{cliente.nome}</p>
                <dl className="resumo-linhas mb-0">
                  <div>
                    <dt>CPF</dt>
                    <dd>{formatarCpf(cliente.cpf)}</dd>
                  </div>
                  <div>
                    <dt>CNH</dt>
                    <dd>
                      {cliente.cnh} · até {formatarData(cliente.validadeCnh)}
                    </dd>
                  </div>
                  <div>
                    <dt>Contato</dt>
                    <dd>{cliente.telefone}</dd>
                  </div>
                  <div>
                    <dt>E-mail</dt>
                    <dd className="text-truncate">{cliente.email}</dd>
                  </div>
                </dl>
              </Card>
            </div>
            <div className="col-md-6">
              <Card title="Veículo" icon="car-front" className="h-100">
                <div className="resumo-veiculo">
                  <Link to={`/veiculos/${veiculo.id}`}>
                    <CarPhoto src={modelo.imagemUrl} alt={`${marca.nome} ${modelo.nome}`} />
                  </Link>
                  <div className="resumo-veiculo-linha">
                    <div className="flex-grow-1 min-w-0">
                      <strong>
                        {marca.nome} {modelo.nome}
                      </strong>
                      <div className="texto-suave">
                        {veiculo.anoFabricacao} · {veiculo.cor}
                      </div>
                    </div>
                    <span className="placa placa-sm">{formatarPlaca(veiculo.placa)}</span>
                  </div>
                </div>
                <dl className="resumo-linhas mb-0">
                  <div>
                    <dt>Categoria</dt>
                    <dd>
                      {categoria.nome} · {formatarMoeda(categoria.valorLocacao)}/dia
                    </dd>
                  </div>
                  <div>
                    <dt>Km retirada</dt>
                    <dd>{formatarKm(locacao.kmRetirada)}</dd>
                  </div>
                  <div>
                    <dt>Km devolução</dt>
                    <dd>{locacao.kmDevolucao !== undefined ? `${formatarKm(locacao.kmDevolucao)} (+${formatarKm(locacao.kmDevolucao - locacao.kmRetirada)})` : "—"}</dd>
                  </div>
                </dl>
              </Card>
            </div>
          </div>

          <Card title="Vistorias" icon="clipboard-check">
            <div className="row g-3">
              {[retirada, devolucao].map((v, i) => (
                <div className="col-md-6" key={i}>
                  <VistoriaBloco vistoria={v} tipo={i === 0 ? "Retirada" : "Devolução"} />
                </div>
              ))}
            </div>
          </Card>

          <Card
            title="Pagamentos"
            icon="credit-card"
            flush
            actions={<span className="texto-suave small">{pagamentos.length} registro(s)</span>}
          >
            <Table<Pagamento>
              data={pagamentos}
              columns={[
                { header: "Data", className: "text-nowrap", render: (p) => formatarDataHora(p.data) },
                { header: "Forma", render: (p) => formaPagamentoLabel[p.forma] },
                { header: "Valor", className: "fw-semibold text-nowrap", render: (p) => formatarMoeda(p.valor) },
                { header: "Status", render: (p) => <StatusPagamentoBadge status={p.status} /> },
              ]}
              onDelete={
                cancelada
                  ? undefined
                  : (p) => {
                      setPagamentoAlvo(p);
                      setAcao("excluirPagamento");
                    }
              }
              emptyMessage="Nenhum pagamento registrado."
              emptyIcon="credit-card"
            />
            {!cancelada && (
              <form onSubmit={registrarPagamento} noValidate className="form-pagamento">
                <p className="fw-semibold mb-2">Registrar pagamento</p>
                <div className="row g-2 align-items-end">
                  <div className="col-sm-6 col-lg-3">
                    <Input label="Data" name="pgData" type="datetime-local" value={novoPagamento.data} onChange={(v) => setNovoPagamento({ ...novoPagamento, data: v })} />
                  </div>
                  <div className="col-sm-6 col-lg-3">
                    <Input label="Valor" name="pgValor" type="number" prefix="R$" min={0} step="0.01" value={novoPagamento.valor || ""} onChange={(v) => setNovoPagamento({ ...novoPagamento, valor: Number(v) })} />
                  </div>
                  <div className="col-sm-6 col-lg-2">
                    <Select
                      label="Forma"
                      name="pgForma"
                      value={novoPagamento.forma}
                      options={Object.entries(formaPagamentoLabel).map(([value, label]) => ({ value, label }))}
                      onChange={(v) => setNovoPagamento({ ...novoPagamento, forma: v as FormaPagamento })}
                    />
                  </div>
                  <div className="col-sm-6 col-lg-2">
                    <Select
                      label="Status"
                      name="pgStatus"
                      value={novoPagamento.status}
                      options={Object.entries(statusPagamentoLabel).map(([value, label]) => ({ value, label }))}
                      onChange={(v) => setNovoPagamento({ ...novoPagamento, status: v as StatusPagamento })}
                    />
                  </div>
                  <div className="col-lg-2 d-grid">
                    <Button label="Adicionar" type="submit" icon="plus-lg" loading={processando && !acao} />
                  </div>
                </div>
                {erroPagamento && <div className="text-danger small mt-2">{erroPagamento}</div>}
              </form>
            )}
          </Card>
        </div>

        <div className="col-xl-4 d-grid gap-4 align-content-start">
          <Card title="Financeiro" icon="wallet2">
            <div className="resumo-total mb-3">
              <span>{finalizada ? "Valor total" : "Valor previsto"}</span>
              <strong>{formatarMoeda(locacao.valorTotal)}</strong>
              <small>
                {calcularDiarias(locacao.dataRetirada, fimPeriodo)} × {formatarMoeda(categoria.valorLocacao)}
              </small>
            </div>
            <div className="progress progresso-pago mb-2" role="progressbar" aria-label="Percentual pago" aria-valuenow={pctPago} aria-valuemin={0} aria-valuemax={100}>
              <div className="progress-bar bg-success" style={{ width: `${pctPago}%` }} />
            </div>
            <dl className="resumo-linhas mb-0">
              <div>
                <dt>Pago</dt>
                <dd className="text-success fw-semibold">{formatarMoeda(pago)}</dd>
              </div>
              <div>
                <dt>{saldo >= 0 ? "Saldo a receber" : "Valor a devolver"}</dt>
                <dd className={saldo > 0 ? "text-danger fw-semibold" : "fw-semibold"}>{formatarMoeda(Math.abs(saldo))}</dd>
              </div>
            </dl>
          </Card>

          <Card title="Nota fiscal" icon="receipt">
            {notaFiscal ? (
              <div className="nota">
                <div className="nota-topo">
                  <span>NFS-e</span>
                  <strong>
                    Nº {notaFiscal.numero} · Série {notaFiscal.serie}
                  </strong>
                </div>
                <dl className="resumo-linhas mb-0">
                  <div>
                    <dt>Emissão</dt>
                    <dd>{formatarData(notaFiscal.dataEmissao)}</dd>
                  </div>
                  <div>
                    <dt>Tomador</dt>
                    <dd>{cliente.nome}</dd>
                  </div>
                  <div>
                    <dt>Valor</dt>
                    <dd className="fw-bold">{formatarMoeda(notaFiscal.valor)}</dd>
                  </div>
                </dl>
              </div>
            ) : finalizada ? (
              <div className="text-center py-2">
                <p className="texto-suave">Locação finalizada. A nota fiscal já pode ser emitida.</p>
                <Button label="Emitir nota fiscal" icon="receipt" variant="success" onClick={() => setAcao("nota")} />
              </div>
            ) : (
              <p className="texto-suave mb-0 d-flex gap-2">
                <i className="bi bi-lock" aria-hidden="true" />
                {cancelada ? "Locações canceladas não geram nota fiscal." : "Disponível após a devolução (locação finalizada)."}
              </p>
            )}
          </Card>

          <Card title="Contrato" icon="file-earmark-text">
            {contrato ? (
              <>
                <dl className="resumo-linhas">
                  <div>
                    <dt>Número</dt>
                    <dd className="fw-semibold">{contrato.numero}</dd>
                  </div>
                  <div>
                    <dt>Emissão</dt>
                    <dd>{formatarData(contrato.dataEmissao)}</dd>
                  </div>
                </dl>
                <Button label={mostrarTermos ? "Ocultar termos" : "Ver termos"} icon={mostrarTermos ? "chevron-up" : "chevron-down"} variant="light" size="sm" onClick={() => setMostrarTermos(!mostrarTermos)} />
                {mostrarTermos && <pre className="termos">{contrato.termos}</pre>}
              </>
            ) : (
              <p className="texto-suave mb-0">Contrato não encontrado.</p>
            )}
          </Card>

          <p className="texto-suave small text-center">
            <Link to={`/locacoes?clienteId=${cliente.id}`}>Ver outras locações de {cliente.nome.split(" ")[0]}</Link>
          </p>
        </div>
      </div>

      <Modal
        show={acao !== null}
        title={acao === "cancelar" ? "Cancelar locação" : acao === "nota" ? "Emitir nota fiscal" : "Remover pagamento"}
        icon={acao === "nota" ? "receipt" : "exclamation-triangle"}
        confirmVariant={acao === "nota" ? "success" : "danger"}
        confirmLabel={acao === "cancelar" ? "Cancelar locação" : acao === "nota" ? "Emitir" : "Remover"}
        onClose={() => setAcao(null)}
        onConfirm={executar}
        loading={processando}
      >
        {acao === "cancelar" && "A locação será marcada como cancelada e o veículo voltará a ficar disponível."}
        {acao === "nota" && `Será emitida uma nota fiscal no valor de ${formatarMoeda(locacao.valorTotal)} para ${cliente.nome}.`}
        {acao === "excluirPagamento" && pagamentoAlvo && `Remover o pagamento de ${formatarMoeda(pagamentoAlvo.valor)} (${formaPagamentoLabel[pagamentoAlvo.forma]})?`}
      </Modal>
    </>
  );
}

interface VistoriaBlocoProps {
  vistoria?: Vistoria;
  tipo: string;
}

function VistoriaBloco({ vistoria, tipo }: VistoriaBlocoProps) {
  if (!vistoria)
    return (
      <div className="vistoria vistoria-pendente">
        <p className="vistoria-tipo">{tipo}</p>
        <p className="texto-suave mb-0">Vistoria ainda não realizada.</p>
      </div>
    );
  return (
    <div className="vistoria">
      <div className="d-flex justify-content-between align-items-start">
        <p className="vistoria-tipo">{tipoVistoriaLabel[vistoria.tipo]}</p>
        <span className="texto-suave small">{formatarDataHora(vistoria.data)}</span>
      </div>
      <p className="vistoria-km">{formatarKm(vistoria.km)}</p>
      <FuelGauge nivel={vistoria.nivelCombustivel} />
      <p className="vistoria-obs">{vistoria.observacoes || "Sem observações."}</p>
    </div>
  );
}
