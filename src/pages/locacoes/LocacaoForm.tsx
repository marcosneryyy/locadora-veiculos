import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { calcularDiarias, calcularValorLocacao, datasValidas, locacaoInicial, type Locacao } from "../../models/Locacao";
import { cnhVencida, type Cliente } from "../../models/Cliente";
import type { SituacaoVeiculo, Veiculo } from "../../models/Veiculo";
import type { Modelo } from "../../models/Modelo";
import type { Marca } from "../../models/Marca";
import type { Categoria } from "../../models/Categoria";
import { niveisCombustivel, nivelCombustivelLabel, type NivelCombustivel } from "../../models/Vistoria";
import { locacaoService } from "../../service/locacaoService";
import { clienteService } from "../../service/clienteService";
import { veiculoService } from "../../service/veiculoService";
import { modeloService } from "../../service/modeloService";
import { marcaService } from "../../service/marcaService";
import { categoriaService } from "../../service/categoriaService";
import { mensagemDeErro } from "../../service/api";
import { agoraLocal, formatarData, formatarKm, formatarMoeda, formatarPlaca } from "../../utils/format";
import { PageHeader } from "../../components/PageHeader";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { TextArea } from "../../components/TextArea";
import { Button } from "../../components/Button";
import { Alert } from "../../components/Alert";
import { Loading } from "../../components/Loading";
import { FuelGauge } from "../../components/FuelGauge";
import { CarPhoto } from "../../components/CarPhoto";

type Erros = Partial<Record<"clienteId" | "veiculoId" | "dataRetirada" | "dataDevolucaoPrevista" | "kmRetirada", string>>;

export function LocacaoForm() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [locacao, setLocacao] = useState<Locacao>({
    ...locacaoInicial,
    veiculoId: params.get("veiculoId") ?? "",
    dataRetirada: agoraLocal(),
    dataDevolucaoPrevista: agoraLocal(3),
  });
  const [combustivel, setCombustivel] = useState<NivelCombustivel>("CHEIO");
  const [observacoes, setObservacoes] = useState("");
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [situacoes, setSituacoes] = useState<Record<string, SituacaoVeiculo>>({});
  const [erros, setErros] = useState<Erros>({});
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    Promise.all([clienteService.listar(), veiculoService.listar(), modeloService.listar(), marcaService.listar(), categoriaService.listar(), veiculoService.situacoes()])
      .then(([cs, vs, ms, mas, cats, sit]) => {
        setClientes(cs.sort((a, b) => a.nome.localeCompare(b.nome)));
        setVeiculos(vs);
        setModelos(ms);
        setMarcas(mas);
        setCategorias(cats);
        setSituacoes(sit);
        // veículo vindo do link "Alugar": só continua selecionado se ainda estiver disponível (RF07)
        setLocacao((l) => {
          const escolhido = vs.find((v) => v.id === l.veiculoId && sit[l.veiculoId] === "DISPONIVEL");
          return { ...l, veiculoId: escolhido?.id ?? "", kmRetirada: escolhido?.kmRodado ?? 0 };
        });
      })
      .catch((e: unknown) => setErro(mensagemDeErro(e)))
      .finally(() => setCarregando(false));
  }, []);

  const alterar = <K extends keyof Locacao>(campo: K, valor: Locacao[K]) => {
    setLocacao((l) => ({ ...l, [campo]: valor }));
    setErros((e) => ({ ...e, [campo]: undefined }));
    setErro("");
  };

  const infoVeiculo = (v?: Veiculo) => {
    const modelo = modelos.find((m) => m.id === v?.modeloId);
    return { modelo, marca: marcas.find((m) => m.id === modelo?.marcaId), categoria: categorias.find((c) => c.id === modelo?.categoriaId) };
  };

  // RN01 + manutenção: apenas veículos disponíveis aparecem para locação
  const disponiveis = useMemo(() => veiculos.filter((v) => situacoes[v.id ?? ""] === "DISPONIVEL"), [veiculos, situacoes]);
  const clienteSel = clientes.find((c) => c.id === locacao.clienteId);
  const veiculoSel = veiculos.find((v) => v.id === locacao.veiculoId);
  const { modelo, marca, categoria } = infoVeiculo(veiculoSel);
  const diarias = calcularDiarias(locacao.dataRetirada, locacao.dataDevolucaoPrevista);
  const valorPrevisto = calcularValorLocacao(locacao.dataRetirada, locacao.dataDevolucaoPrevista, categoria?.valorLocacao ?? 0);
  const datasOk = datasValidas(locacao.dataRetirada, locacao.dataDevolucaoPrevista);
  const cnhBloqueia = !!clienteSel && cnhVencida(clienteSel);

  function validar(): Erros {
    const e: Erros = {};
    if (!locacao.clienteId) e.clienteId = "Selecione o cliente.";
    else if (cnhBloqueia) e.clienteId = "CNH vencida: não é permitido locar para este cliente.";
    if (!locacao.veiculoId) e.veiculoId = "Selecione um veículo disponível.";
    if (!locacao.dataRetirada) e.dataRetirada = "Informe a data de retirada.";
    if (!datasOk) e.dataDevolucaoPrevista = "A devolução prevista deve ser posterior à retirada.";
    if (veiculoSel && locacao.kmRetirada < veiculoSel.kmRodado)
      e.kmRetirada = `Não pode ser menor que o km atual do veículo (${formatarKm(veiculoSel.kmRodado)}).`;
    return e;
  }

  async function salvar(ev: FormEvent) {
    ev.preventDefault();
    const e = validar();
    setErros(e);
    if (Object.keys(e).length) return;
    setSalvando(true);
    try {
      const nova = await locacaoService.registrar(locacao, { nivelCombustivel: combustivel, observacoes });
      navigate(`/locacoes/${nova.id}`, { state: { flash: "Locação registrada! Contrato e vistoria de retirada gerados automaticamente." } });
    } catch (err) {
      setErro(mensagemDeErro(err));
      setSalvando(false);
    }
  }

  if (carregando) return <Loading />;

  return (
    <>
      <PageHeader title="Nova locação" subtitle="Selecione o cliente, um veículo disponível e o período." back={{ to: "/locacoes", label: "Locações" }} />
      <Alert type="danger" message={erro} />

      <form onSubmit={salvar} noValidate className="row g-4">
        <div className="col-lg-8 d-grid gap-4 align-content-start">
          <Card title="1. Cliente e veículo" icon="person-check">
            <div className="row g-3">
              <div className="col-md-6">
                <Select
                  label="Cliente"
                  name="clienteId"
                  placeholder="Selecione o cliente"
                  required
                  value={locacao.clienteId}
                  error={erros.clienteId ?? (cnhBloqueia ? `CNH vencida em ${formatarData(clienteSel?.validadeCnh)}.` : undefined)}
                  options={clientes.map((c) => ({ value: c.id ?? "", label: `${c.nome}${cnhVencida(c) ? " — CNH vencida" : ""}` }))}
                  onChange={(v) => alterar("clienteId", v)}
                />
              </div>
              <div className="col-md-6">
                <Select
                  label="Veículo"
                  name="veiculoId"
                  placeholder={disponiveis.length ? "Selecione o veículo" : "Nenhum veículo disponível"}
                  required
                  value={locacao.veiculoId}
                  error={erros.veiculoId}
                  hint={`${disponiveis.length} de ${veiculos.length} veículos disponíveis`}
                  options={disponiveis.map((v) => {
                    const i = infoVeiculo(v);
                    return { value: v.id ?? "", label: `${formatarPlaca(v.placa)} · ${i.marca?.nome ?? ""} ${i.modelo?.nome ?? ""} (${i.categoria?.nome ?? ""})` };
                  })}
                  onChange={(v) => {
                    alterar("veiculoId", v);
                    alterar("kmRetirada", veiculos.find((x) => x.id === v)?.kmRodado ?? 0);
                  }}
                />
              </div>
            </div>
          </Card>

          <Card title="2. Período" icon="calendar-range">
            <div className="row g-3">
              <div className="col-md-6">
                <Input label="Retirada" name="dataRetirada" type="datetime-local" required value={locacao.dataRetirada} error={erros.dataRetirada} onChange={(v) => alterar("dataRetirada", v)} />
              </div>
              <div className="col-md-6">
                <Input
                  label="Devolução prevista"
                  name="dataDevolucaoPrevista"
                  type="datetime-local"
                  required
                  min={locacao.dataRetirada}
                  value={locacao.dataDevolucaoPrevista}
                  error={erros.dataDevolucaoPrevista ?? (!datasOk && locacao.dataDevolucaoPrevista ? "Deve ser posterior à retirada." : undefined)}
                  onChange={(v) => alterar("dataDevolucaoPrevista", v)}
                />
              </div>
            </div>
          </Card>

          <Card title="3. Vistoria de retirada" icon="clipboard-check">
            <div className="row g-3">
              <div className="col-md-6">
                <Input
                  label="Km de retirada"
                  name="kmRetirada"
                  type="number"
                  required
                  min={veiculoSel?.kmRodado ?? 0}
                  suffix="km"
                  disabled={!veiculoSel}
                  value={veiculoSel ? locacao.kmRetirada || "" : ""}
                  error={erros.kmRetirada}
                  hint={veiculoSel ? `No cadastro: ${formatarKm(veiculoSel.kmRodado)}. Ajuste se o painel marcar mais.` : "Selecione um veículo."}
                  onChange={(v) => alterar("kmRetirada", Number(v))}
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
                <div className="mt-2">
                  <FuelGauge nivel={combustivel} />
                </div>
              </div>
              <div className="col-12">
                <TextArea label="Observações" name="observacoes" rows={3} placeholder="Riscos, amassados, itens do veículo..." value={observacoes} onChange={setObservacoes} />
              </div>
            </div>
          </Card>
        </div>

        <div className="col-lg-4">
          <div className="resumo-fixo">
            <Card title="Resumo" icon="receipt">
              {veiculoSel ? (
                <div className="resumo-veiculo">
                  <CarPhoto key={veiculoSel.id} src={modelo?.imagemUrl} alt={`${marca?.nome} ${modelo?.nome}`} />
                  <div className="resumo-veiculo-linha">
                    <div className="flex-grow-1 min-w-0">
                      <strong>
                        {marca?.nome} {modelo?.nome}
                      </strong>
                      <div className="texto-suave">
                        {veiculoSel.cor} · {formatarKm(veiculoSel.kmRodado)}
                      </div>
                    </div>
                    <span className="placa placa-sm">{formatarPlaca(veiculoSel.placa)}</span>
                  </div>
                </div>
              ) : (
                <p className="texto-suave mb-3">Selecione um veículo para calcular o valor.</p>
              )}
              <dl className="resumo-linhas">
                <div>
                  <dt>Cliente</dt>
                  <dd>{clienteSel?.nome ?? "—"}</dd>
                </div>
                <div>
                  <dt>Categoria</dt>
                  <dd>{categoria?.nome ?? "—"}</dd>
                </div>
                <div>
                  <dt>Valor da diária</dt>
                  <dd>{formatarMoeda(categoria?.valorLocacao ?? 0)}</dd>
                </div>
                <div>
                  <dt>Diárias</dt>
                  <dd>{diarias}</dd>
                </div>
              </dl>
              <div className="resumo-total">
                <span>Valor previsto</span>
                <strong>{formatarMoeda(valorPrevisto)}</strong>
                <small>
                  {diarias} × {formatarMoeda(categoria?.valorLocacao ?? 0)}
                </small>
              </div>
              <p className="texto-suave small d-flex gap-2 mt-3 mb-3">
                <i className="bi bi-file-earmark-text" aria-hidden="true" />O contrato é gerado automaticamente ao confirmar.
              </p>
              <div className="d-grid">
                <Button label="Confirmar locação" type="submit" icon="check2-circle" size="lg" loading={salvando} disabled={cnhBloqueia} />
              </div>
            </Card>
          </div>
        </div>
      </form>
    </>
  );
}
