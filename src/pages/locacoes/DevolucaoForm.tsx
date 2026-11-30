import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { locacaoService, type LocacaoDetalhada } from "../../service/locacaoService";
import { mensagemDeErro } from "../../service/api";
import { calcularDiarias, calcularValorLocacao, datasValidas } from "../../models/Locacao";
import { niveisCombustivel, nivelCombustivelLabel, type NivelCombustivel } from "../../models/Vistoria";
import { agoraLocal, formatarDataHora, formatarKm, formatarMoeda, formatarPlaca } from "../../utils/format";
import { PageHeader } from "../../components/PageHeader";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { TextArea } from "../../components/TextArea";
import { Button } from "../../components/Button";
import { Alert } from "../../components/Alert";
import { Loading } from "../../components/Loading";
import { FuelGauge } from "../../components/FuelGauge";

type Erros = Partial<Record<"dataDevolucaoReal" | "kmDevolucao", string>>;

export function DevolucaoForm() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const [dados, setDados] = useState<LocacaoDetalhada | null>(null);
  const [dataDevolucaoReal, setDataDevolucaoReal] = useState(agoraLocal());
  const [kmDevolucao, setKmDevolucao] = useState(0);
  const [combustivel, setCombustivel] = useState<NivelCombustivel>("CHEIO");
  const [observacoes, setObservacoes] = useState("");
  const [erros, setErros] = useState<Erros>({});
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    locacaoService
      .detalhar(id)
      .then((d) => {
        setDados(d);
        setKmDevolucao(d.locacao.kmRetirada);
        const ret = d.vistorias.find((v) => v.tipo === "RETIRADA");
        if (ret) setCombustivel(ret.nivelCombustivel);
      })
      .catch((e: unknown) => setErro(mensagemDeErro(e)))
      .finally(() => setCarregando(false));
  }, [id]);

  if (carregando) return <Loading />;
  if (!dados) return <Alert type="danger" message={erro || "Locação não encontrada."} />;

  const { locacao, cliente, veiculo, modelo, marca, categoria, vistorias } = dados;
  const retirada = vistorias.find((v) => v.tipo === "RETIRADA");

  if (locacao.status !== "ABERTA")
    return (
      <>
        <PageHeader title="Registrar devolução" back={{ to: `/locacoes/${id}`, label: `Locação #${id}` }} />
        <Alert type="warning" message="Esta locação não está aberta, portanto não é possível registrar a devolução." />
      </>
    );

  const diariasPrevistas = calcularDiarias(locacao.dataRetirada, locacao.dataDevolucaoPrevista);
  const diariasReais = calcularDiarias(locacao.dataRetirada, dataDevolucaoReal);
  const valorFinal = calcularValorLocacao(locacao.dataRetirada, dataDevolucaoReal, categoria.valorLocacao);
  const diferenca = valorFinal - locacao.valorTotal;
  const kmPercorrido = kmDevolucao - locacao.kmRetirada;

  async function salvar(ev: FormEvent) {
    ev.preventDefault();
    const e: Erros = {};
    if (!datasValidas(locacao.dataRetirada, dataDevolucaoReal)) e.dataDevolucaoReal = "A devolução deve ser posterior à retirada.";
    if (kmDevolucao < locacao.kmRetirada) e.kmDevolucao = `Não pode ser menor que o km de retirada (${formatarKm(locacao.kmRetirada)}).`;
    setErros(e);
    if (Object.keys(e).length) return;
    setSalvando(true);
    try {
      await locacaoService.finalizar(id, { dataDevolucaoReal, kmDevolucao, nivelCombustivel: combustivel, observacoes });
      navigate(`/locacoes/${id}`, { state: { flash: "Devolução registrada e locação finalizada. Agora você pode emitir a nota fiscal." } });
    } catch (err) {
      setErro(mensagemDeErro(err));
      setSalvando(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Registrar devolução"
        subtitle={`${cliente.nome} · ${marca.nome} ${modelo.nome} (${formatarPlaca(veiculo.placa)})`}
        back={{ to: `/locacoes/${id}`, label: `Locação #${id}` }}
      />
      <Alert type="danger" message={erro} />

      <form onSubmit={salvar} noValidate className="row g-4">
        <div className="col-lg-8 d-grid gap-4 align-content-start">
          <Card title="Vistoria de devolução" icon="clipboard-check">
            <div className="row g-3">
              <div className="col-md-6">
                <Input
                  label="Data e hora da devolução"
                  name="dataDevolucaoReal"
                  type="datetime-local"
                  required
                  min={locacao.dataRetirada}
                  value={dataDevolucaoReal}
                  error={erros.dataDevolucaoReal}
                  hint={`Prevista: ${formatarDataHora(locacao.dataDevolucaoPrevista)}`}
                  onChange={(v) => {
                    setDataDevolucaoReal(v);
                    setErros({ ...erros, dataDevolucaoReal: undefined });
                  }}
                />
              </div>
              <div className="col-md-6">
                <Input
                  label="Km de devolução"
                  name="kmDevolucao"
                  type="number"
                  required
                  min={locacao.kmRetirada}
                  suffix="km"
                  value={kmDevolucao}
                  error={erros.kmDevolucao ?? (kmPercorrido < 0 ? "Menor que o km de retirada." : undefined)}
                  hint={`Retirada: ${formatarKm(locacao.kmRetirada)} · percorridos: ${formatarKm(Math.max(0, kmPercorrido))}`}
                  onChange={(v) => {
                    setKmDevolucao(Number(v));
                    setErros({ ...erros, kmDevolucao: undefined });
                  }}
                />
              </div>
              <div className="col-md-6">
                <Select
                  label="Nível de combustível"
                  name="nivelCombustivel"
                  value={combustivel}
                  options={niveisCombustivel.map((n) => ({ value: n, label: nivelCombustivelLabel[n] }))}
                  onChange={(v) => setCombustivel(v as NivelCombustivel)}
                />
              </div>
              <div className="col-md-6 d-grid gap-2 align-content-end">
                {retirada && (
                  <div className="comparar">
                    <span>Retirada</span>
                    <FuelGauge nivel={retirada.nivelCombustivel} />
                  </div>
                )}
                <div className="comparar">
                  <span>Devolução</span>
                  <FuelGauge nivel={combustivel} />
                </div>
              </div>
              <div className="col-12">
                <TextArea label="Observações" name="observacoes" rows={3} placeholder="Estado do veículo na devolução, avarias, limpeza..." value={observacoes} onChange={setObservacoes} />
              </div>
            </div>
          </Card>
          {retirada?.observacoes && (
            <Card title="Observações da retirada" icon="journal-text">
              <p className="mb-0 texto-suave">{retirada.observacoes}</p>
            </Card>
          )}
        </div>

        <div className="col-lg-4">
          <div className="resumo-fixo">
            <Card title="Recálculo do valor" icon="calculator">
              <dl className="resumo-linhas">
                <div>
                  <dt>Diárias previstas</dt>
                  <dd>{diariasPrevistas}</dd>
                </div>
                <div>
                  <dt>Diárias utilizadas</dt>
                  <dd className={diariasReais > diariasPrevistas ? "text-danger fw-semibold" : ""}>{diariasReais}</dd>
                </div>
                <div>
                  <dt>Valor da diária</dt>
                  <dd>{formatarMoeda(categoria.valorLocacao)}</dd>
                </div>
                <div>
                  <dt>Valor previsto</dt>
                  <dd>{formatarMoeda(locacao.valorTotal)}</dd>
                </div>
              </dl>
              <div className="resumo-total">
                <span>Valor final</span>
                <strong>{formatarMoeda(valorFinal)}</strong>
                {diferenca !== 0 && (
                  <small className={diferenca > 0 ? "text-danger" : "text-success"}>
                    {diferenca > 0 ? "+" : "−"}
                    {formatarMoeda(Math.abs(diferenca))} em relação ao previsto
                  </small>
                )}
              </div>
              <p className="texto-suave small d-flex gap-2 mt-3 mb-3">
                <i className="bi bi-info-circle" aria-hidden="true" />
                Ao confirmar, a locação é finalizada e o km do veículo é atualizado para {formatarKm(kmDevolucao)}.
              </p>
              <div className="d-grid">
                <Button label="Finalizar locação" type="submit" icon="flag" size="lg" loading={salvando} />
              </div>
            </Card>
          </div>
        </div>
      </form>
    </>
  );
}
