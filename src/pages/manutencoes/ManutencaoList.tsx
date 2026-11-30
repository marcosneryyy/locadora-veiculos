import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import type { Manutencao } from "../../models/Manutencao";
import type { Veiculo } from "../../models/Veiculo";
import type { Modelo } from "../../models/Modelo";
import { manutencaoService } from "../../service/manutencaoService";
import { veiculoService } from "../../service/veiculoService";
import { modeloService } from "../../service/modeloService";
import { mensagemDeErro } from "../../service/api";
import { useExclusao } from "../../hooks/useExclusao";
import { formatarData, formatarKm, formatarMoeda, formatarPlaca } from "../../utils/format";
import { PageHeader } from "../../components/PageHeader";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Select } from "../../components/Select";
import { Table } from "../../components/Table";
import { Modal } from "../../components/Modal";
import { Alert } from "../../components/Alert";
import { FlashAlert } from "../../components/FlashAlert";
import { Loading } from "../../components/Loading";
import { StatusBadge } from "../../components/StatusBadge";
import { StatCard } from "../../components/StatCard";

export function ManutencaoList() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const veiculoId = params.get("veiculoId") ?? "";
  const [manutencoes, setManutencoes] = useState<Manutencao[]>([]);
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const carregar = useCallback(async () => {
    try {
      const [ms, vs, mods] = await Promise.all([manutencaoService.listar(), veiculoService.listar(), modeloService.listar()]);
      setManutencoes(ms.sort((a, b) => b.data.localeCompare(a.data)));
      setVeiculos(vs);
      setModelos(mods);
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const exclusao = useExclusao<Manutencao>(manutencaoService, carregar);

  const nomeVeiculo = (id: string) => {
    const v = veiculos.find((x) => x.id === id);
    const m = modelos.find((x) => x.id === v?.modeloId);
    return v ? `${formatarPlaca(v.placa)} · ${m?.nome ?? ""}` : "—";
  };

  const filtradas = useMemo(() => manutencoes.filter((m) => !veiculoId || m.veiculoId === veiculoId), [manutencoes, veiculoId]);
  const veiculoSel = veiculos.find((v) => v.id === veiculoId);
  const total = filtradas.reduce((s, m) => s + m.valor, 0);
  const emAndamento = filtradas.filter((m) => m.emAndamento).length;

  return (
    <>
      <PageHeader
        title={veiculoSel ? `Histórico — ${formatarPlaca(veiculoSel.placa)}` : "Manutenções"}
        subtitle={veiculoSel ? `${nomeVeiculo(veiculoSel.id ?? "")} · ${formatarKm(veiculoSel.kmRodado)}` : "Histórico de manutenções da frota."}
        back={veiculoSel ? { to: "/veiculos", label: "Veículos" } : undefined}
        actions={<Button label="Nova manutenção" icon="plus-lg" onClick={() => navigate(`/manutencoes/nova${veiculoId ? `?veiculoId=${veiculoId}` : ""}`)} />}
      />
      <FlashAlert />
      <Alert type="danger" message={erro} />
      {exclusao.aviso && <Alert type={exclusao.aviso.tipo} message={exclusao.aviso.texto} onClose={exclusao.limparAviso} />}

      <div className="row g-3 mb-3">
        <div className="col-sm-4">
          <StatCard label="Registros" value={filtradas.length} icon="journal-text" />
        </div>
        <div className="col-sm-4">
          <StatCard label="Custo total" value={formatarMoeda(total)} icon="cash-stack" tone="success" />
        </div>
        <div className="col-sm-4">
          <StatCard label="Em andamento" value={emAndamento} icon="tools" tone="warning" />
        </div>
      </div>

      <Card flush>
        <div className="filtros">
          <Select
            label="Veículo"
            name="veiculoId"
            hideLabel
            placeholder="Todos os veículos"
            value={veiculoId}
            options={veiculos.map((v) => ({ value: v.id ?? "", label: nomeVeiculo(v.id ?? "") }))}
            onChange={(v) => setParams(v ? { veiculoId: v } : {})}
          />
        </div>
        {carregando ? (
          <Loading />
        ) : (
          <Table<Manutencao>
            data={filtradas}
            columns={[
              { header: "Data", className: "text-nowrap", render: (m) => formatarData(m.data) },
              ...(veiculoId ? [] : [{ header: "Veículo", render: (m: Manutencao) => nomeVeiculo(m.veiculoId) }]),
              { header: "Descrição", render: (m) => m.descricao },
              { header: "Valor", className: "text-nowrap", render: (m) => formatarMoeda(m.valor) },
              {
                header: "Situação",
                render: (m) => (m.emAndamento ? <StatusBadge label="Em andamento" tone="warning" /> : <StatusBadge label="Concluída" tone="success" />),
              },
            ]}
            onEdit={(m) => navigate(`/manutencoes/${m.id}/editar`)}
            onDelete={exclusao.solicitar}
            emptyMessage={veiculoId ? "Este veículo não possui manutenções registradas." : "Nenhuma manutenção registrada."}
            emptyIcon="tools"
          />
        )}
      </Card>

      <Modal show={!!exclusao.alvo} title="Excluir manutenção" onClose={exclusao.cancelar} onConfirm={exclusao.confirmar} confirmLabel="Excluir" loading={exclusao.processando}>
        Deseja excluir a manutenção <strong>{exclusao.alvo?.descricao}</strong>?
      </Modal>
    </>
  );
}
