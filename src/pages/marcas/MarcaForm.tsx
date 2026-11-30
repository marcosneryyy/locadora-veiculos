import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { marcaInicial, type Marca } from "../../models/Marca";
import { marcaService } from "../../service/marcaService";
import { mensagemDeErro } from "../../service/api";
import { PageHeader } from "../../components/PageHeader";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { Button } from "../../components/Button";
import { Alert } from "../../components/Alert";
import { Loading } from "../../components/Loading";

export function MarcaForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [marca, setMarca] = useState<Marca>(marcaInicial);
  const [erros, setErros] = useState<Partial<Record<keyof Marca, string>>>({});
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(!!id);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (!id) return;
    marcaService
      .buscarPorId(id)
      .then(setMarca)
      .catch((e: unknown) => setErro(mensagemDeErro(e)))
      .finally(() => setCarregando(false));
  }, [id]);

  async function salvar(e: FormEvent) {
    e.preventDefault();
    const nome = marca.nome.trim();
    if (!nome) return setErros({ nome: "Informe o nome da marca." });
    const existentes = await marcaService.listar();
    if (existentes.some((m) => m.id !== id && m.nome.toLowerCase() === nome.toLowerCase()))
      return setErros({ nome: "Já existe uma marca com este nome." });

    setSalvando(true);
    try {
      if (id) await marcaService.atualizar(id, { ...marca, nome });
      else await marcaService.criar({ ...marca, nome });
      navigate("/marcas", { state: { flash: `Marca "${nome}" salva com sucesso.` } });
    } catch (e) {
      setErro(mensagemDeErro(e));
      setSalvando(false);
    }
  }

  return (
    <>
      <PageHeader title={id ? "Editar marca" : "Nova marca"} back={{ to: "/marcas", label: "Marcas" }} />
      <Alert type="danger" message={erro} />
      <div className="formulario-estreito">
        <Card title="Dados da marca" icon="patch-check">
          {carregando ? (
            <Loading />
          ) : (
            <form onSubmit={salvar} noValidate>
              <Input
                label="Nome"
                name="nome"
                value={marca.nome}
                placeholder="Ex.: Volkswagen"
                required
                error={erros.nome}
                onChange={(v) => {
                  setMarca({ ...marca, nome: v });
                  setErros({});
                }}
              />
              <div className="acoes-form">
                <Button label="Cancelar" variant="light" onClick={() => navigate("/marcas")} />
                <Button label="Salvar marca" type="submit" icon="check-lg" loading={salvando} />
              </div>
            </form>
          )}
        </Card>
      </div>
    </>
  );
}
