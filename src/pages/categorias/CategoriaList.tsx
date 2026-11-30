import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Categoria } from "../../models/Categoria";
import type { Modelo } from "../../models/Modelo";
import { categoriaService } from "../../service/categoriaService";
import { modeloService } from "../../service/modeloService";
import { mensagemDeErro } from "../../service/api";
import { useExclusao } from "../../hooks/useExclusao";
import { formatarMoeda } from "../../utils/format";
import { PageHeader } from "../../components/PageHeader";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Table } from "../../components/Table";
import { Modal } from "../../components/Modal";
import { Alert } from "../../components/Alert";
import { FlashAlert } from "../../components/FlashAlert";
import { Loading } from "../../components/Loading";

export function CategoriaList() {
  const navigate = useNavigate();
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const carregar = useCallback(async () => {
    try {
      const [cs, ms] = await Promise.all([categoriaService.listar(), modeloService.listar()]);
      setCategorias(cs.sort((a, b) => a.valorLocacao - b.valorLocacao));
      setModelos(ms);
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const exclusao = useExclusao<Categoria>(categoriaService, carregar);
  const maior = Math.max(1, ...categorias.map((c) => c.valorLocacao));

  return (
    <>
      <PageHeader
        title="Categorias"
        subtitle="A categoria define o valor da diária cobrada na locação."
        actions={<Button label="Nova categoria" icon="plus-lg" onClick={() => navigate("/categorias/nova")} />}
      />
      <FlashAlert />
      <Alert type="danger" message={erro} />
      {exclusao.aviso && <Alert type={exclusao.aviso.tipo} message={exclusao.aviso.texto} onClose={exclusao.limparAviso} />}

      <Card flush title={`${categorias.length} categoria(s)`}>
        {carregando ? (
          <Loading />
        ) : (
          <Table<Categoria>
            data={categorias}
            columns={[
              { header: "Categoria", render: (c) => <strong>{c.nome}</strong> },
              {
                header: "Diária",
                render: (c) => (
                  <div className="d-flex align-items-center gap-3">
                    <span className="fw-semibold text-nowrap">{formatarMoeda(c.valorLocacao)}</span>
                    <div className="barra-valor d-none d-md-block" aria-hidden="true">
                      <span style={{ width: `${(c.valorLocacao / maior) * 100}%` }} />
                    </div>
                  </div>
                ),
              },
              { header: "Modelos", render: (c) => modelos.filter((m) => m.categoriaId === c.id).length },
            ]}
            onEdit={(c) => navigate(`/categorias/${c.id}/editar`)}
            onDelete={exclusao.solicitar}
            emptyMessage="Nenhuma categoria cadastrada."
          />
        )}
      </Card>

      <Modal show={!!exclusao.alvo} title="Excluir categoria" onClose={exclusao.cancelar} onConfirm={exclusao.confirmar} confirmLabel="Excluir" loading={exclusao.processando}>
        Deseja excluir a categoria <strong>{exclusao.alvo?.nome}</strong>?
      </Modal>
    </>
  );
}
