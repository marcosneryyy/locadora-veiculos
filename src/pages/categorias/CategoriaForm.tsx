import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { categoriaInicial, type Categoria } from "../../models/Categoria";
import { categoriaService } from "../../service/categoriaService";
import { mensagemDeErro } from "../../service/api";
import { PageHeader } from "../../components/PageHeader";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { Button } from "../../components/Button";
import { Alert } from "../../components/Alert";
import { Loading } from "../../components/Loading";

type Erros = Partial<Record<keyof Categoria, string>>;

export function CategoriaForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [categoria, setCategoria] = useState<Categoria>(categoriaInicial);
  const [erros, setErros] = useState<Erros>({});
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(!!id);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (!id) return;
    categoriaService
      .buscarPorId(id)
      .then(setCategoria)
      .catch((e: unknown) => setErro(mensagemDeErro(e)))
      .finally(() => setCarregando(false));
  }, [id]);

  function validar(): Erros {
    const e: Erros = {};
    if (!categoria.nome.trim()) e.nome = "Informe o nome da categoria.";
    if (!(categoria.valorLocacao > 0)) e.valorLocacao = "Informe um valor de diária maior que zero.";
    return e;
  }

  async function salvar(ev: FormEvent) {
    ev.preventDefault();
    const e = validar();
    setErros(e);
    if (Object.keys(e).length) return;
    setSalvando(true);
    try {
      const dados = { ...categoria, nome: categoria.nome.trim() };
      if (id) await categoriaService.atualizar(id, dados);
      else await categoriaService.criar(dados);
      navigate("/categorias", { state: { flash: `Categoria "${dados.nome}" salva com sucesso.` } });
    } catch (err) {
      setErro(mensagemDeErro(err));
      setSalvando(false);
    }
  }

  return (
    <>
      <PageHeader title={id ? "Editar categoria" : "Nova categoria"} back={{ to: "/categorias", label: "Categorias" }} />
      <Alert type="danger" message={erro} />
      <div className="formulario-estreito">
        <Card title="Dados da categoria" icon="tags">
          {carregando ? (
            <Loading />
          ) : (
            <form onSubmit={salvar} noValidate>
              <div className="row g-3">
                <div className="col-md-7">
                  <Input label="Nome" name="nome" value={categoria.nome} placeholder="Ex.: SUV" required error={erros.nome} onChange={(v) => setCategoria({ ...categoria, nome: v })} />
                </div>
                <div className="col-md-5">
                  <Input
                    label="Valor da diária"
                    name="valorLocacao"
                    type="number"
                    prefix="R$"
                    min={0}
                    step="0.01"
                    required
                    value={categoria.valorLocacao || ""}
                    error={erros.valorLocacao}
                    onChange={(v) => setCategoria({ ...categoria, valorLocacao: Number(v) })}
                  />
                </div>
              </div>
              <div className="acoes-form">
                <Button label="Cancelar" variant="light" onClick={() => navigate("/categorias")} />
                <Button label="Salvar categoria" type="submit" icon="check-lg" loading={salvando} />
              </div>
            </form>
          )}
        </Card>
      </div>
    </>
  );
}
