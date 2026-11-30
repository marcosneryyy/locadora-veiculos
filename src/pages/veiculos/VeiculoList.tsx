import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { SituacaoVeiculo, Veiculo } from "../../models/Veiculo";
import type { Modelo } from "../../models/Modelo";
import type { Marca } from "../../models/Marca";
import type { Categoria } from "../../models/Categoria";
import { veiculoService } from "../../service/veiculoService";
import { modeloService } from "../../service/modeloService";
import { marcaService } from "../../service/marcaService";
import { categoriaService } from "../../service/categoriaService";
import { mensagemDeErro } from "../../service/api";
import { useExclusao } from "../../hooks/useExclusao";
import { formatarKm, formatarMoeda, formatarPlaca } from "../../utils/format";
import { PageHeader } from "../../components/PageHeader";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { Table } from "../../components/Table";
import { Modal } from "../../components/Modal";
import { Alert } from "../../components/Alert";
import { FlashAlert } from "../../components/FlashAlert";
import { Loading } from "../../components/Loading";
import { SituacaoVeiculoBadge } from "../../components/Badges";
import { CarPhoto } from "../../components/CarPhoto";

export function VeiculoList() {
  const navigate = useNavigate();
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [situacoes, setSituacoes] = useState<Record<string, SituacaoVeiculo>>({});
  const [busca, setBusca] = useState("");
  const [filtroSituacao, setFiltroSituacao] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const carregar = useCallback(async () => {
    try {
      const [vs, mods, ms, cs, sit] = await Promise.all([
        veiculoService.listar(),
        modeloService.listar(),
        marcaService.listar(),
        categoriaService.listar(),
        veiculoService.situacoes(),
      ]);
      setVeiculos(vs);
      setModelos(mods);
      setMarcas(ms);
      setCategorias(cs);
      setSituacoes(sit);
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const exclusao = useExclusao<Veiculo>(veiculoService, carregar);

  const descricao = useCallback(
    (v: Veiculo) => {
      const modelo = modelos.find((m) => m.id === v.modeloId);
      const marca = marcas.find((m) => m.id === modelo?.marcaId);
      const categoria = categorias.find((c) => c.id === modelo?.categoriaId);
      return { modelo, marca, categoria };
    },
    [modelos, marcas, categorias],
  );

  const filtrados = useMemo(() => {
    const termo = busca.toLowerCase();
    return veiculos.filter((v) => {
      const { modelo, marca } = descricao(v);
      const texto = `${v.placa} ${v.cor} ${modelo?.nome ?? ""} ${marca?.nome ?? ""}`.toLowerCase();
      return texto.includes(termo) && (!filtroSituacao || situacoes[v.id ?? ""] === filtroSituacao);
    });
  }, [veiculos, busca, filtroSituacao, situacoes, descricao]);

  const contagem = (s: SituacaoVeiculo) => Object.values(situacoes).filter((x) => x === s).length;

  return (
    <>
      <PageHeader
        title="Frota"
        subtitle="Todos os carros da locadora e a situação atual de cada um."
        actions={<Button label="Novo veículo" icon="plus-lg" onClick={() => navigate("/veiculos/novo")} />}
      />
      <FlashAlert />
      <Alert type="danger" message={erro} />
      {exclusao.aviso && <Alert type={exclusao.aviso.tipo} message={exclusao.aviso.texto} onClose={exclusao.limparAviso} />}

      <Card flush>
        <div className="filtros">
          <Input label="Buscar" name="busca" type="search" icon="search" hideLabel placeholder="Placa, modelo, marca ou cor..." value={busca} onChange={setBusca} />
          <Select
            label="Situação"
            name="filtroSituacao"
            hideLabel
            value={filtroSituacao}
            placeholder={`Todas as situações (${veiculos.length})`}
            options={[
              { value: "DISPONIVEL", label: `Disponíveis (${contagem("DISPONIVEL")})` },
              { value: "LOCADO", label: `Locados (${contagem("LOCADO")})` },
              { value: "MANUTENCAO", label: `Em manutenção (${contagem("MANUTENCAO")})` },
            ]}
            onChange={setFiltroSituacao}
          />
        </div>
        {carregando ? (
          <Loading />
        ) : (
          <Table<Veiculo>
            data={filtrados}
            onRowClick={(v) => navigate(`/veiculos/${v.id}`)}
            columns={[
              {
                header: "Veículo",
                render: (v) => {
                  const { modelo, marca } = descricao(v);
                  return (
                    <div className="d-flex align-items-center gap-3">
                      <CarPhoto src={modelo?.imagemUrl} alt={`${marca?.nome} ${modelo?.nome}`} ratio="4/3" className="miniatura" />
                      <div className="min-w-0">
                        <strong>
                          {marca?.nome} {modelo?.nome}
                        </strong>
                        <div className="texto-suave d-flex align-items-center gap-2 flex-wrap">
                          <span className="placa placa-sm">{formatarPlaca(v.placa)}</span>
                          {v.anoFabricacao} · {v.cor}
                        </div>
                      </div>
                    </div>
                  );
                },
              },
              {
                header: "Categoria",
                className: "d-none d-md-table-cell",
                render: (v) => {
                  const { categoria } = descricao(v);
                  return (
                    <div>
                      {categoria?.nome}
                      <div className="texto-suave">{formatarMoeda(categoria?.valorLocacao ?? 0)}/dia</div>
                    </div>
                  );
                },
              },
              { header: "Quilometragem", className: "d-none d-lg-table-cell text-nowrap", render: (v) => formatarKm(v.kmRodado) },
              { header: "Situação", render: (v) => <SituacaoVeiculoBadge situacao={situacoes[v.id ?? ""] ?? "DISPONIVEL"} /> },
            ]}
            actions={(v) => (
              <Button label="Histórico de manutenções" icon="clock-history" variant="light" size="sm" iconOnly onClick={() => navigate(`/manutencoes?veiculoId=${v.id}`)} />
            )}
            onEdit={(v) => navigate(`/veiculos/${v.id}/editar`)}
            onDelete={exclusao.solicitar}
            emptyMessage="Nenhum veículo encontrado."
            emptyIcon="car-front"
          />
        )}
      </Card>

      <Modal show={!!exclusao.alvo} title="Excluir veículo" onClose={exclusao.cancelar} onConfirm={exclusao.confirmar} confirmLabel="Excluir" loading={exclusao.processando}>
        Deseja excluir o veículo de placa <strong>{exclusao.alvo && formatarPlaca(exclusao.alvo.placa)}</strong>?
      </Modal>
    </>
  );
}
