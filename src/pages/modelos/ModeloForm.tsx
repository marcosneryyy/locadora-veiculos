import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { extrairIdSketchfab, modeloInicial, type Modelo } from "../../models/Modelo";
import type { Marca } from "../../models/Marca";
import type { Categoria } from "../../models/Categoria";
import { modeloService } from "../../service/modeloService";
import { marcaService } from "../../service/marcaService";
import { categoriaService } from "../../service/categoriaService";
import { mensagemDeErro } from "../../service/api";
import { formatarMoeda } from "../../utils/format";
import { PageHeader } from "../../components/PageHeader";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { Button } from "../../components/Button";
import { Alert } from "../../components/Alert";
import { Loading } from "../../components/Loading";
import { CarPhoto } from "../../components/CarPhoto";
import { Viewer3D } from "../../components/Viewer3D";

type Erros = Partial<Record<keyof Modelo, string>>;

export function ModeloForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [modelo, setModelo] = useState<Modelo>(modeloInicial);
  const [link3d, setLink3d] = useState("");
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [erros, setErros] = useState<Erros>({});
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    Promise.all([marcaService.listar(), categoriaService.listar(), id ? modeloService.buscarPorId(id) : Promise.resolve(modeloInicial)])
      .then(([ms, cs, m]) => {
        setMarcas(ms.sort((a, b) => a.nome.localeCompare(b.nome)));
        setCategorias(cs.sort((a, b) => a.valorLocacao - b.valorLocacao));
        setModelo(m);
        setLink3d(m.modelo3dId ? `https://sketchfab.com/3d-models/${m.modelo3dId}` : "");
      })
      .catch((e: unknown) => setErro(mensagemDeErro(e)))
      .finally(() => setCarregando(false));
  }, [id]);

  const alterar = <K extends keyof Modelo>(campo: K, valor: Modelo[K]) => {
    setModelo((m) => ({ ...m, [campo]: valor }));
    setErros((e) => ({ ...e, [campo]: undefined }));
  };

  function validar(): Erros {
    const e: Erros = {};
    const anoMax = new Date().getFullYear() + 1;
    if (!modelo.nome.trim()) e.nome = "Informe o nome do modelo.";
    if (!modelo.ano || modelo.ano < 1950 || modelo.ano > anoMax) e.ano = `Informe um ano entre 1950 e ${anoMax}.`;
    if (!modelo.marcaId) e.marcaId = "Selecione a marca.";
    if (!modelo.categoriaId) e.categoriaId = "Selecione a categoria.";
    return e;
  }

  async function salvar(ev: FormEvent) {
    ev.preventDefault();
    const e = validar();
    setErros(e);
    if (Object.keys(e).length) return;
    setSalvando(true);
    try {
      const dados = { ...modelo, nome: modelo.nome.trim() };
      if (id) await modeloService.atualizar(id, dados);
      else await modeloService.criar(dados);
      navigate("/modelos", { state: { flash: `Modelo "${dados.nome}" salvo com sucesso.` } });
    } catch (err) {
      setErro(mensagemDeErro(err));
      setSalvando(false);
    }
  }

  const categoriaSel = categorias.find((c) => c.id === modelo.categoriaId);

  return (
    <>
      <PageHeader title={id ? "Editar modelo" : "Novo modelo"} back={{ to: "/modelos", label: "Modelos" }} />
      <Alert type="danger" message={erro} />
      <div className="formulario-estreito">
        <Card title="Dados do modelo" icon="collection">
          {carregando ? (
            <Loading />
          ) : (
            <form onSubmit={salvar} noValidate>
              <div className="row g-3">
                <div className="col-md-8">
                  <Input label="Nome" name="nome" value={modelo.nome} placeholder="Ex.: Gol" required error={erros.nome} onChange={(v) => alterar("nome", v)} />
                </div>
                <div className="col-md-4">
                  <Input label="Ano do modelo" name="ano" type="number" value={modelo.ano || ""} required error={erros.ano} onChange={(v) => alterar("ano", Number(v))} />
                </div>
                <div className="col-md-6">
                  <Select
                    label="Marca"
                    name="marcaId"
                    placeholder="Selecione a marca"
                    required
                    value={modelo.marcaId}
                    error={erros.marcaId}
                    options={marcas.map((m) => ({ value: m.id ?? "", label: m.nome }))}
                    onChange={(v) => alterar("marcaId", v)}
                    hint={marcas.length === 0 ? "Cadastre uma marca primeiro." : undefined}
                  />
                </div>
                <div className="col-md-6">
                  <Select
                    label="Categoria"
                    name="categoriaId"
                    placeholder="Selecione a categoria"
                    required
                    value={modelo.categoriaId}
                    error={erros.categoriaId}
                    options={categorias.map((c) => ({ value: c.id ?? "", label: `${c.nome} — ${formatarMoeda(c.valorLocacao)}/dia` }))}
                    onChange={(v) => alterar("categoriaId", v)}
                    hint={categoriaSel ? `Diária de ${formatarMoeda(categoriaSel.valorLocacao)} para este modelo.` : undefined}
                  />
                </div>
                <div className="col-md-8">
                  <Input
                    label="Imagem do carro (URL)"
                    name="imagemUrl"
                    type="url"
                    placeholder="https://..."
                    value={modelo.imagemUrl ?? ""}
                    hint="Opcional. Use um render sem fundo (PNG ou WebP transparente), ex.: /carros/modelo-1.webp"
                    onChange={(v) => alterar("imagemUrl", v.trim())}
                  />
                </div>
                <div className="col-md-4">
                  <span className="form-label d-block">Pré-visualização</span>
                  <CarPhoto key={modelo.imagemUrl} src={modelo.imagemUrl} alt={`Foto do ${modelo.nome || "modelo"}`} />
                </div>
                <div className="col-md-8">
                  <Input
                    label="Modelo 3D (link do Sketchfab)"
                    name="modelo3dId"
                    placeholder="https://sketchfab.com/3d-models/..."
                    value={link3d}
                    error={link3d && !extrairIdSketchfab(link3d) ? "Link inválido: não encontrei o id do modelo." : undefined}
                    hint={modelo.modelo3dId ? `Id do modelo: ${modelo.modelo3dId}` : "Opcional. Cole o link da página do modelo no Sketchfab."}
                    onChange={(v) => {
                      setLink3d(v);
                      const novoId = extrairIdSketchfab(v);
                      // a distância foi medida para o 3D anterior: com outro modelo, ela não vale mais
                      if (novoId !== modelo.modelo3dId) alterar("modelo3dDistancia", undefined);
                      alterar("modelo3dId", novoId);
                    }}
                  />
                </div>
                <div className="col-md-4">
                  <Input
                    label="Crédito do modelo 3D"
                    name="modelo3dCredito"
                    placeholder="Autor (licença)"
                    value={modelo.modelo3dCredito ?? ""}
                    onChange={(v) => alterar("modelo3dCredito", v)}
                  />
                </div>
                {modelo.modelo3dId && (
                  <div className="col-12">
                    <Viewer3D key={modelo.modelo3dId} modeloId={modelo.modelo3dId} distancia={modelo.modelo3dDistancia} titulo={modelo.nome} ratio="16/7" girar={false} />
                  </div>
                )}
              </div>
              <div className="acoes-form">
                <Button label="Cancelar" variant="light" onClick={() => navigate("/modelos")} />
                <Button label="Salvar modelo" type="submit" icon="check-lg" loading={salvando} />
              </div>
            </form>
          )}
        </Card>
      </div>
    </>
  );
}
