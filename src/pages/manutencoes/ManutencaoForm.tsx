import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { manutencaoInicial, type Manutencao } from "../../models/Manutencao";
import type { SituacaoVeiculo, Veiculo } from "../../models/Veiculo";
import type { Modelo } from "../../models/Modelo";
import { manutencaoService } from "../../service/manutencaoService";
import { veiculoService } from "../../service/veiculoService";
import { modeloService } from "../../service/modeloService";
import { mensagemDeErro } from "../../service/api";
import { formatarPlaca } from "../../utils/format";
import { PageHeader } from "../../components/PageHeader";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { TextArea } from "../../components/TextArea";
import { Button } from "../../components/Button";
import { Alert } from "../../components/Alert";
import { Loading } from "../../components/Loading";

type Erros = Partial<Record<keyof Manutencao, string>>;

export function ManutencaoForm() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [manutencao, setManutencao] = useState<Manutencao>({ ...manutencaoInicial, veiculoId: params.get("veiculoId") ?? "" });
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [situacoes, setSituacoes] = useState<Record<string, SituacaoVeiculo>>({});
  const [erros, setErros] = useState<Erros>({});
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    Promise.all([veiculoService.listar(), modeloService.listar(), veiculoService.situacoes(), id ? manutencaoService.buscarPorId(id) : Promise.resolve(null)])
      .then(([vs, ms, sit, m]) => {
        setVeiculos(vs);
        setModelos(ms);
        setSituacoes(sit);
        if (m) setManutencao(m);
      })
      .catch((e: unknown) => setErro(mensagemDeErro(e)))
      .finally(() => setCarregando(false));
  }, [id]);

  const alterar = <K extends keyof Manutencao>(campo: K, valor: Manutencao[K]) => {
    setManutencao((m) => ({ ...m, [campo]: valor }));
    setErros((e) => ({ ...e, [campo]: undefined }));
  };

  const voltar = () => navigate(`/manutencoes${manutencao.veiculoId ? `?veiculoId=${manutencao.veiculoId}` : ""}`);
  const veiculoLocado = situacoes[manutencao.veiculoId] === "LOCADO";

  async function salvar(ev: FormEvent) {
    ev.preventDefault();
    const e: Erros = {};
    if (!manutencao.veiculoId) e.veiculoId = "Selecione o veículo.";
    if (!manutencao.data) e.data = "Informe a data.";
    if (!manutencao.descricao.trim()) e.descricao = "Descreva o serviço realizado.";
    if (manutencao.valor < 0) e.valor = "O valor não pode ser negativo.";
    setErros(e);
    if (Object.keys(e).length) return;
    setSalvando(true);
    try {
      if (id) await manutencaoService.atualizar(id, manutencao);
      else await manutencaoService.criar(manutencao);
      navigate(`/manutencoes?veiculoId=${manutencao.veiculoId}`, { state: { flash: "Manutenção salva com sucesso." } });
    } catch (err) {
      setErro(mensagemDeErro(err));
      setSalvando(false);
    }
  }

  return (
    <>
      <PageHeader title={id ? "Editar manutenção" : "Nova manutenção"} back={{ to: "/manutencoes", label: "Manutenções" }} />
      <Alert type="danger" message={erro} />
      <div className="formulario-medio">
        <Card title="Dados da manutenção" icon="tools">
          {carregando ? (
            <Loading />
          ) : (
            <form onSubmit={salvar} noValidate>
              <div className="row g-3">
                <div className="col-sm-8">
                  <Select
                    label="Veículo"
                    name="veiculoId"
                    placeholder="Selecione o veículo"
                    required
                    value={manutencao.veiculoId}
                    error={erros.veiculoId}
                    options={veiculos.map((v) => ({ value: v.id ?? "", label: `${formatarPlaca(v.placa)} · ${modelos.find((m) => m.id === v.modeloId)?.nome ?? ""}` }))}
                    onChange={(v) => alterar("veiculoId", v)}
                  />
                </div>
                <div className="col-sm-4">
                  <Input label="Data" name="data" type="date" required value={manutencao.data} error={erros.data} onChange={(v) => alterar("data", v)} />
                </div>
                <div className="col-12">
                  <TextArea label="Descrição do serviço" name="descricao" rows={3} required placeholder="Ex.: Troca de óleo e filtros" value={manutencao.descricao} error={erros.descricao} onChange={(v) => alterar("descricao", v)} />
                </div>
                <div className="col-sm-6">
                  <Input label="Valor" name="valor" type="number" prefix="R$" min={0} step="0.01" value={manutencao.valor || ""} error={erros.valor} onChange={(v) => alterar("valor", Number(v))} />
                </div>
                <div className="col-sm-6">
                  <Select
                    label="Situação"
                    name="emAndamento"
                    value={manutencao.emAndamento ? "sim" : "nao"}
                    options={[
                      { value: "nao", label: "Concluída" },
                      { value: "sim", label: "Em andamento (veículo indisponível)" },
                    ]}
                    onChange={(v) => alterar("emAndamento", v === "sim")}
                  />
                </div>
              </div>
              {veiculoLocado && manutencao.emAndamento && (
                <div className="mt-3">
                  <Alert type="warning" message="Este veículo está locado. Ele só aparecerá como “Em manutenção” após a devolução." />
                </div>
              )}
              <div className="acoes-form">
                <Button label="Cancelar" variant="light" onClick={voltar} />
                <Button label="Salvar manutenção" type="submit" icon="check-lg" loading={salvando} />
              </div>
            </form>
          )}
        </Card>
      </div>
    </>
  );
}
