import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { cnhVencida, formatarCpf, type Cliente } from "../../models/Cliente";
import type { Locacao } from "../../models/Locacao";
import { clienteService } from "../../service/clienteService";
import { locacaoService } from "../../service/locacaoService";
import { mensagemDeErro } from "../../service/api";
import { useExclusao } from "../../hooks/useExclusao";
import { formatarData } from "../../utils/format";
import { PageHeader } from "../../components/PageHeader";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { Table } from "../../components/Table";
import { Modal } from "../../components/Modal";
import { Alert } from "../../components/Alert";
import { FlashAlert } from "../../components/FlashAlert";
import { Loading } from "../../components/Loading";
import { StatusBadge } from "../../components/StatusBadge";

export function ClienteList() {
  const navigate = useNavigate();
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [locacoes, setLocacoes] = useState<Locacao[]>([]);
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const carregar = useCallback(async () => {
    try {
      const [cs, ls] = await Promise.all([clienteService.listar(), locacaoService.listar()]);
      setClientes(cs.sort((a, b) => a.nome.localeCompare(b.nome)));
      setLocacoes(ls);
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const exclusao = useExclusao<Cliente>(clienteService, carregar);

  const filtrados = useMemo(() => {
    const termo = busca.toLowerCase();
    const digitos = busca.replace(/\D/g, "");
    return clientes.filter(
      (c) => c.nome.toLowerCase().includes(termo) || c.email.toLowerCase().includes(termo) || (digitos && c.cpf.replace(/\D/g, "").includes(digitos)),
    );
  }, [clientes, busca]);

  return (
    <>
      <PageHeader
        title="Clientes"
        subtitle="Dados pessoais e habilitação dos clientes."
        actions={<Button label="Novo cliente" icon="person-plus" onClick={() => navigate("/clientes/novo")} />}
      />
      <FlashAlert />
      <Alert type="danger" message={erro} />
      {exclusao.aviso && <Alert type={exclusao.aviso.tipo} message={exclusao.aviso.texto} onClose={exclusao.limparAviso} />}

      <Card flush>
        <div className="filtros">
          <Input label="Buscar" name="busca" type="search" icon="search" hideLabel placeholder="Nome, e-mail ou CPF..." value={busca} onChange={setBusca} />
        </div>
        {carregando ? (
          <Loading />
        ) : (
          <Table<Cliente>
            data={filtrados}
            columns={[
              {
                header: "Cliente",
                render: (c) => (
                  <div className="d-flex align-items-center gap-2">
                    <span className="avatar">{c.nome.split(" ").map((p) => p[0]).slice(0, 2).join("")}</span>
                    <div className="min-w-0">
                      <strong>{c.nome}</strong>
                      <div className="texto-suave text-truncate">{c.email}</div>
                    </div>
                  </div>
                ),
              },
              { header: "CPF", className: "d-none d-md-table-cell text-nowrap", render: (c) => formatarCpf(c.cpf) },
              { header: "Telefone", className: "d-none d-lg-table-cell text-nowrap", field: "telefone" },
              {
                header: "CNH",
                render: (c) => (
                  <div>
                    {cnhVencida(c) ? <StatusBadge label="Vencida" tone="danger" /> : <StatusBadge label="Válida" tone="success" />}
                    <div className="texto-suave">até {formatarData(c.validadeCnh)}</div>
                  </div>
                ),
              },
              {
                header: "Locações",
                className: "d-none d-sm-table-cell",
                render: (c) => locacoes.filter((l) => l.clienteId === c.id).length,
              },
            ]}
            actions={(c) => (
              <Button label="Ver locações" icon="key" variant="light" size="sm" iconOnly onClick={() => navigate(`/locacoes?clienteId=${c.id}`)} />
            )}
            onEdit={(c) => navigate(`/clientes/${c.id}/editar`)}
            onDelete={exclusao.solicitar}
            emptyMessage="Nenhum cliente encontrado."
            emptyIcon="people"
          />
        )}
      </Card>

      <Modal show={!!exclusao.alvo} title="Excluir cliente" onClose={exclusao.cancelar} onConfirm={exclusao.confirmar} confirmLabel="Excluir" loading={exclusao.processando}>
        Deseja excluir o cliente <strong>{exclusao.alvo?.nome}</strong>?
      </Modal>
    </>
  );
}
