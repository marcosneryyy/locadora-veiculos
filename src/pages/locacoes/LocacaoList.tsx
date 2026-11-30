import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { calcularDiarias, locacaoAtrasada, type Locacao, type StatusLocacao } from "../../models/Locacao";
import type { Cliente } from "../../models/Cliente";
import type { Veiculo } from "../../models/Veiculo";
import type { Modelo } from "../../models/Modelo";
import { locacaoService } from "../../service/locacaoService";
import { clienteService } from "../../service/clienteService";
import { veiculoService } from "../../service/veiculoService";
import { modeloService } from "../../service/modeloService";
import { mensagemDeErro } from "../../service/api";
import { formatarDataHora, formatarMoeda, formatarPlaca } from "../../utils/format";
import { PageHeader } from "../../components/PageHeader";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Select } from "../../components/Select";
import { Table } from "../../components/Table";
import { Alert } from "../../components/Alert";
import { FlashAlert } from "../../components/FlashAlert";
import { Loading } from "../../components/Loading";
import { StatusLocacaoBadge } from "../../components/Badges";

const abas: { valor: StatusLocacao | ""; rotulo: string }[] = [
  { valor: "", rotulo: "Todas" },
  { valor: "ABERTA", rotulo: "Abertas" },
  { valor: "FINALIZADA", rotulo: "Finalizadas" },
  { valor: "CANCELADA", rotulo: "Canceladas" },
];

export function LocacaoList() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const status = (params.get("status") ?? "") as StatusLocacao | "";
  const clienteId = params.get("clienteId") ?? "";
  const [locacoes, setLocacoes] = useState<Locacao[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    Promise.all([locacaoService.listar(), clienteService.listar(), veiculoService.listar(), modeloService.listar()])
      .then(([ls, cs, vs, ms]) => {
        setLocacoes(ls.sort((a, b) => b.dataRetirada.localeCompare(a.dataRetirada)));
        setClientes(cs.sort((a, b) => a.nome.localeCompare(b.nome)));
        setVeiculos(vs);
        setModelos(ms);
      })
      .catch((e: unknown) => setErro(mensagemDeErro(e)))
      .finally(() => setCarregando(false));
  }, []);

  const filtro = (chave: string, valor: string) => {
    const novo = new URLSearchParams(params);
    if (valor) novo.set(chave, valor);
    else novo.delete(chave);
    setParams(novo);
  };

  const porCliente = useMemo(() => locacoes.filter((l) => !clienteId || l.clienteId === clienteId), [locacoes, clienteId]);
  const filtradas = useMemo(() => porCliente.filter((l) => !status || l.status === status), [porCliente, status]);

  const cliente = (id: string) => clientes.find((c) => c.id === id);
  const veiculo = (id: string) => {
    const v = veiculos.find((x) => x.id === id);
    return { v, modelo: modelos.find((m) => m.id === v?.modeloId) };
  };

  return (
    <>
      <PageHeader
        title="Locações"
        subtitle="Acompanhe todo o ciclo: retirada, devolução, pagamentos e nota fiscal."
        actions={<Button label="Nova locação" icon="plus-lg" onClick={() => navigate("/locacoes/nova")} />}
      />
      <FlashAlert />
      <Alert type="danger" message={erro} />

      <Card flush>
        <div className="filtros justify-content-between">
          <div className="abas" role="tablist" aria-label="Filtrar por status">
            {abas.map((a) => (
              <Button
                key={a.valor}
                label={`${a.rotulo} ${porCliente.filter((l) => !a.valor || l.status === a.valor).length}`}
                variant="light"
                size="sm"
                className={status === a.valor ? "aba ativa" : "aba"}
                onClick={() => filtro("status", a.valor)}
              />
            ))}
          </div>
          <div className="filtro-cliente">
            <Select
              label="Cliente"
              name="clienteId"
              hideLabel
              placeholder="Todos os clientes"
              value={clienteId}
              options={clientes.map((c) => ({ value: c.id ?? "", label: c.nome }))}
              onChange={(v) => filtro("clienteId", v)}
            />
          </div>
        </div>
        {carregando ? (
          <Loading />
        ) : (
          <Table<Locacao>
            data={filtradas}
            onRowClick={(l) => navigate(`/locacoes/${l.id}`)}
            columns={[
              {
                header: "Cliente",
                render: (l) => (
                  <div>
                    <strong>{cliente(l.clienteId)?.nome ?? "—"}</strong>
                    <div className="texto-suave">#{l.id}</div>
                  </div>
                ),
              },
              {
                header: "Veículo",
                render: (l) => {
                  const { v, modelo } = veiculo(l.veiculoId);
                  return (
                    <div className="d-flex align-items-center gap-2">
                      <span className="placa placa-sm">{v ? formatarPlaca(v.placa) : "—"}</span>
                      <span className="d-none d-xl-inline">{modelo?.nome}</span>
                    </div>
                  );
                },
              },
              {
                header: "Período",
                className: "d-none d-md-table-cell",
                render: (l) => (
                  <div className="text-nowrap">
                    {formatarDataHora(l.dataRetirada)}
                    <div className="texto-suave">
                      até {formatarDataHora(l.dataDevolucaoReal ?? l.dataDevolucaoPrevista)} · {calcularDiarias(l.dataRetirada, l.dataDevolucaoReal ?? l.dataDevolucaoPrevista)} diária(s)
                    </div>
                  </div>
                ),
              },
              { header: "Valor", className: "text-nowrap fw-semibold", render: (l) => formatarMoeda(l.valorTotal) },
              { header: "Status", render: (l) => <StatusLocacaoBadge status={l.status} atrasada={locacaoAtrasada(l)} /> },
            ]}
            actions={(l) => (
              <>
                {l.status === "ABERTA" && (
                  <Button label="Registrar devolução" icon="box-arrow-in-down" variant="light" size="sm" iconOnly onClick={() => navigate(`/locacoes/${l.id}/devolucao`)} />
                )}
                <Button label="Ver detalhes" icon="chevron-right" variant="light" size="sm" iconOnly onClick={() => navigate(`/locacoes/${l.id}`)} />
              </>
            )}
            emptyMessage="Nenhuma locação encontrada com estes filtros."
            emptyIcon="key"
          />
        )}
      </Card>
    </>
  );
}
