import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Modelo } from "../../models/Modelo";
import type { Marca } from "../../models/Marca";
import type { Categoria } from "../../models/Categoria";
import type { Veiculo } from "../../models/Veiculo";
import { modeloService } from "../../service/modeloService";
import { marcaService } from "../../service/marcaService";
import { categoriaService } from "../../service/categoriaService";
import { veiculoService } from "../../service/veiculoService";
import { mensagemDeErro } from "../../service/api";
import { useExclusao } from "../../hooks/useExclusao";
import { formatarMoeda } from "../../utils/format";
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
import { StatusBadge } from "../../components/StatusBadge";
import { CarPhoto } from "../../components/CarPhoto";

export function ModeloList() {
  const navigate = useNavigate();
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [busca, setBusca] = useState("");
  const [filtroMarca, setFiltroMarca] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const carregar = useCallback(async () => {
    try {
      const [mods, ms, cs, vs] = await Promise.all([modeloService.listar(), marcaService.listar(), categoriaService.listar(), veiculoService.listar()]);
      setModelos(mods.sort((a, b) => a.nome.localeCompare(b.nome)));
      setMarcas(ms.sort((a, b) => a.nome.localeCompare(b.nome)));
      setCategorias(cs);
      setVeiculos(vs);
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const exclusao = useExclusao<Modelo>(modeloService, carregar);
  const marcaDe = (id: string) => marcas.find((m) => m.id === id);
  const categoriaDe = (id: string) => categorias.find((c) => c.id === id);

  const filtrados = useMemo(
    () =>
      modelos.filter(
        (m) => m.nome.toLowerCase().includes(busca.toLowerCase()) && (!filtroMarca || m.marcaId === filtroMarca),
      ),
    [modelos, busca, filtroMarca],
  );

  return (
    <>
      <PageHeader
        title="Modelos"
        subtitle="Cada modelo pertence a uma marca e a uma categoria."
        actions={<Button label="Novo modelo" icon="plus-lg" onClick={() => navigate("/modelos/novo")} />}
      />
      <FlashAlert />
      <Alert type="danger" message={erro} />
      {exclusao.aviso && <Alert type={exclusao.aviso.tipo} message={exclusao.aviso.texto} onClose={exclusao.limparAviso} />}

      <Card flush>
        <div className="filtros">
          <Input label="Buscar" name="busca" type="search" icon="search" hideLabel placeholder="Buscar modelo..." value={busca} onChange={setBusca} />
          <Select
            label="Marca"
            name="filtroMarca"
            hideLabel
            placeholder="Todas as marcas"
            value={filtroMarca}
            options={marcas.map((m) => ({ value: m.id ?? "", label: m.nome }))}
            onChange={setFiltroMarca}
          />
        </div>
        {carregando ? (
          <Loading />
        ) : (
          <Table<Modelo>
            data={filtrados}
            columns={[
              {
                header: "Modelo",
                render: (m) => (
                  <div className="d-flex align-items-center gap-3">
                    <CarPhoto src={m.imagemUrl} alt={m.nome} ratio="4/3" className="miniatura" />
                    <div>
                      <strong>{m.nome}</strong>
                      <div className="texto-suave">{marcaDe(m.marcaId)?.nome ?? "—"}</div>
                    </div>
                  </div>
                ),
              },
              { header: "Ano", field: "ano" },
              {
                header: "Categoria",
                render: (m) => <StatusBadge label={categoriaDe(m.categoriaId)?.nome ?? "—"} tone="primary" icon="tag" />,
              },
              {
                header: "Diária",
                className: "d-none d-md-table-cell",
                render: (m) => formatarMoeda(categoriaDe(m.categoriaId)?.valorLocacao ?? 0),
              },
              {
                header: "Veículos",
                className: "d-none d-sm-table-cell",
                render: (m) => veiculos.filter((v) => v.modeloId === m.id).length,
              },
            ]}
            onEdit={(m) => navigate(`/modelos/${m.id}/editar`)}
            onDelete={exclusao.solicitar}
            emptyMessage="Nenhum modelo encontrado."
          />
        )}
      </Card>

      <Modal show={!!exclusao.alvo} title="Excluir modelo" onClose={exclusao.cancelar} onConfirm={exclusao.confirmar} confirmLabel="Excluir" loading={exclusao.processando}>
        Deseja excluir o modelo <strong>{exclusao.alvo?.nome}</strong>?
      </Modal>
    </>
  );
}
