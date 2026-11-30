import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Marca } from "../../models/Marca";
import type { Modelo } from "../../models/Modelo";
import { marcaService } from "../../service/marcaService";
import { modeloService } from "../../service/modeloService";
import { mensagemDeErro } from "../../service/api";
import { useExclusao } from "../../hooks/useExclusao";
import { PageHeader } from "../../components/PageHeader";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { Table } from "../../components/Table";
import { Modal } from "../../components/Modal";
import { Alert } from "../../components/Alert";
import { FlashAlert } from "../../components/FlashAlert";
import { Loading } from "../../components/Loading";

export function MarcaList() {
  const navigate = useNavigate();
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const carregar = useCallback(async () => {
    try {
      const [ms, mods] = await Promise.all([marcaService.listar(), modeloService.listar()]);
      setMarcas(ms.sort((a, b) => a.nome.localeCompare(b.nome)));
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

  const exclusao = useExclusao<Marca>(marcaService, carregar);

  const filtradas = useMemo(
    () => marcas.filter((m) => m.nome.toLowerCase().includes(busca.toLowerCase())),
    [marcas, busca],
  );

  return (
    <>
      <PageHeader
        title="Marcas"
        subtitle="Fabricantes dos veículos da frota."
        actions={<Button label="Nova marca" icon="plus-lg" onClick={() => navigate("/marcas/nova")} />}
      />
      <FlashAlert />
      <Alert type="danger" message={erro} />
      {exclusao.aviso && <Alert type={exclusao.aviso.tipo} message={exclusao.aviso.texto} onClose={exclusao.limparAviso} />}

      <Card
        flush
        actions={
          <div className="busca">
            <Input label="Buscar marca" name="busca" type="search" icon="search" hideLabel placeholder="Buscar marca..." value={busca} onChange={setBusca} />
          </div>
        }
        title={`${filtradas.length} marca(s)`}
      >
        {carregando ? (
          <Loading />
        ) : (
          <Table<Marca>
            data={filtradas}
            columns={[
              {
                header: "Marca",
                render: (m) => (
                  <div className="d-flex align-items-center gap-2">
                    <span className="avatar">{m.nome.charAt(0)}</span>
                    <strong>{m.nome}</strong>
                  </div>
                ),
              },
              {
                header: "Modelos",
                render: (m) => <span className="text-secondary">{modelos.filter((x) => x.marcaId === m.id).length}</span>,
              },
            ]}
            onEdit={(m) => navigate(`/marcas/${m.id}/editar`)}
            onDelete={exclusao.solicitar}
            emptyMessage="Nenhuma marca cadastrada."
          />
        )}
      </Card>

      <Modal show={!!exclusao.alvo} title="Excluir marca" onClose={exclusao.cancelar} onConfirm={exclusao.confirmar} confirmLabel="Excluir" loading={exclusao.processando}>
        Deseja excluir a marca <strong>{exclusao.alvo?.nome}</strong>? Esta ação não pode ser desfeita.
      </Modal>
    </>
  );
}
