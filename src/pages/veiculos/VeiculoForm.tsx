import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { normalizarPlaca, placaValida, veiculoInicial, type Veiculo } from "../../models/Veiculo";
import type { Modelo } from "../../models/Modelo";
import type { Marca } from "../../models/Marca";
import { veiculoService } from "../../service/veiculoService";
import { modeloService } from "../../service/modeloService";
import { marcaService } from "../../service/marcaService";
import { mensagemDeErro } from "../../service/api";
import { PageHeader } from "../../components/PageHeader";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { Button } from "../../components/Button";
import { Alert } from "../../components/Alert";
import { Loading } from "../../components/Loading";

type Erros = Partial<Record<keyof Veiculo, string>>;

export function VeiculoForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [veiculo, setVeiculo] = useState<Veiculo>(veiculoInicial);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [erros, setErros] = useState<Erros>({});
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    Promise.all([modeloService.listar(), marcaService.listar(), id ? veiculoService.buscarPorId(id) : Promise.resolve(veiculoInicial)])
      .then(([mods, ms, v]) => {
        setModelos(mods);
        setMarcas(ms);
        setVeiculo(v);
      })
      .catch((e: unknown) => setErro(mensagemDeErro(e)))
      .finally(() => setCarregando(false));
  }, [id]);

  const alterar = <K extends keyof Veiculo>(campo: K, valor: Veiculo[K]) => {
    setVeiculo((v) => ({ ...v, [campo]: valor }));
    setErros((e) => ({ ...e, [campo]: undefined }));
  };

  const opcoesModelo = modelos
    .map((m) => ({ value: m.id ?? "", label: `${marcas.find((x) => x.id === m.marcaId)?.nome ?? ""} ${m.nome} (${m.ano})` }))
    .sort((a, b) => a.label.localeCompare(b.label));

  function validar(): Erros {
    const e: Erros = {};
    const anoMax = new Date().getFullYear() + 1;
    if (!placaValida(veiculo.placa)) e.placa = "Placa inválida. Use o formato ABC1234 ou ABC1D23.";
    if (veiculo.chassi.trim().length !== 17) e.chassi = "O chassi deve ter 17 caracteres.";
    if (!veiculo.anoFabricacao || veiculo.anoFabricacao < 1950 || veiculo.anoFabricacao > anoMax) e.anoFabricacao = "Ano de fabricação inválido.";
    if (!veiculo.cor.trim()) e.cor = "Informe a cor.";
    if (veiculo.kmRodado < 0) e.kmRodado = "A quilometragem não pode ser negativa.";
    if (!veiculo.modeloId) e.modeloId = "Selecione o modelo.";
    return e;
  }

  async function salvar(ev: FormEvent) {
    ev.preventDefault();
    const dados: Veiculo = { ...veiculo, placa: normalizarPlaca(veiculo.placa), chassi: veiculo.chassi.trim().toUpperCase(), cor: veiculo.cor.trim() };
    const e = validar();
    setErros(e);
    if (Object.keys(e).length) return;
    setSalvando(true);
    try {
      const unicidade = await veiculoService.validarUnicidade({ ...dados, id });
      if (Object.keys(unicidade).length) {
        setErros(unicidade);
        setSalvando(false);
        return;
      }
      if (id) await veiculoService.atualizar(id, dados);
      else await veiculoService.criar(dados);
      navigate("/veiculos", { state: { flash: `Veículo ${dados.placa} salvo com sucesso.` } });
    } catch (err) {
      setErro(mensagemDeErro(err));
      setSalvando(false);
    }
  }

  return (
    <>
      <PageHeader title={id ? "Editar veículo" : "Novo veículo"} back={{ to: "/veiculos", label: "Veículos" }} />
      <Alert type="danger" message={erro} />
      <div className="formulario-medio">
        <Card title="Dados do veículo" icon="car-front">
          {carregando ? (
            <Loading />
          ) : (
            <form onSubmit={salvar} noValidate>
              <div className="row g-3">
                <div className="col-12">
                  <Select
                    label="Modelo"
                    name="modeloId"
                    placeholder="Selecione o modelo"
                    required
                    value={veiculo.modeloId}
                    error={erros.modeloId}
                    options={opcoesModelo}
                    onChange={(v) => alterar("modeloId", v)}
                  />
                </div>
                <div className="col-sm-6">
                  <Input
                    label="Placa"
                    name="placa"
                    value={veiculo.placa}
                    placeholder="ABC1D23"
                    maxLength={8}
                    required
                    error={erros.placa}
                    onChange={(v) => alterar("placa", v.toUpperCase())}
                  />
                </div>
                <div className="col-sm-6">
                  <Input
                    label="Chassi"
                    name="chassi"
                    value={veiculo.chassi}
                    placeholder="17 caracteres"
                    maxLength={17}
                    required
                    error={erros.chassi}
                    hint={`${veiculo.chassi.length}/17`}
                    onChange={(v) => alterar("chassi", v.toUpperCase())}
                  />
                </div>
                <div className="col-sm-4">
                  <Input label="Ano de fabricação" name="anoFabricacao" type="number" required value={veiculo.anoFabricacao || ""} error={erros.anoFabricacao} onChange={(v) => alterar("anoFabricacao", Number(v))} />
                </div>
                <div className="col-sm-4">
                  <Input label="Cor" name="cor" value={veiculo.cor} placeholder="Ex.: Prata" required error={erros.cor} onChange={(v) => alterar("cor", v)} />
                </div>
                <div className="col-sm-4">
                  <Input label="Km rodado" name="kmRodado" type="number" min={0} suffix="km" value={veiculo.kmRodado} error={erros.kmRodado} onChange={(v) => alterar("kmRodado", Number(v))} />
                </div>
              </div>
              <div className="acoes-form">
                <Button label="Cancelar" variant="light" onClick={() => navigate("/veiculos")} />
                <Button label="Salvar veículo" type="submit" icon="check-lg" loading={salvando} />
              </div>
            </form>
          )}
        </Card>
      </div>
    </>
  );
}
