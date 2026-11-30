import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { clienteInicial, cnhVencida, cpfValido, formatarCpf, formatarTelefone, somenteDigitos, type Cliente } from "../../models/Cliente";
import { clienteService } from "../../service/clienteService";
import { mensagemDeErro } from "../../service/api";
import { PageHeader } from "../../components/PageHeader";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { TextArea } from "../../components/TextArea";
import { Button } from "../../components/Button";
import { Alert } from "../../components/Alert";
import { Loading } from "../../components/Loading";

type Erros = Partial<Record<keyof Cliente, string>>;

export function ClienteForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [cliente, setCliente] = useState<Cliente>(clienteInicial);
  const [erros, setErros] = useState<Erros>({});
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(!!id);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (!id) return;
    clienteService
      .buscarPorId(id)
      .then(setCliente)
      .catch((e: unknown) => setErro(mensagemDeErro(e)))
      .finally(() => setCarregando(false));
  }, [id]);

  const alterar = <K extends keyof Cliente>(campo: K, valor: Cliente[K]) => {
    setCliente((c) => ({ ...c, [campo]: valor }));
    setErros((e) => ({ ...e, [campo]: undefined }));
  };

  function validar(): Erros {
    const e: Erros = {};
    if (cliente.nome.trim().split(/\s+/).length < 2) e.nome = "Informe o nome completo.";
    if (!cpfValido(cliente.cpf)) e.cpf = "CPF inválido.";
    if (somenteDigitos(cliente.cnh).length !== 11) e.cnh = "A CNH deve ter 11 dígitos.";
    if (!cliente.validadeCnh) e.validadeCnh = "Informe a validade da CNH.";
    if (somenteDigitos(cliente.telefone).length < 10) e.telefone = "Telefone inválido.";
    if (!/^\S+@\S+\.\S+$/.test(cliente.email)) e.email = "E-mail inválido.";
    if (!cliente.endereco.trim()) e.endereco = "Informe o endereço.";
    return e;
  }

  async function salvar(ev: FormEvent) {
    ev.preventDefault();
    const e = validar();
    setErros(e);
    if (Object.keys(e).length) return;
    setSalvando(true);
    try {
      const dados: Cliente = { ...cliente, nome: cliente.nome.trim(), cpf: formatarCpf(cliente.cpf), cnh: somenteDigitos(cliente.cnh), email: cliente.email.trim().toLowerCase() };
      const unicidade = await clienteService.validarUnicidade({ ...dados, id });
      if (Object.keys(unicidade).length) {
        setErros(unicidade);
        setSalvando(false);
        return;
      }
      if (id) await clienteService.atualizar(id, dados);
      else await clienteService.criar(dados);
      navigate("/clientes", { state: { flash: `Cliente "${dados.nome}" salvo com sucesso.` } });
    } catch (err) {
      setErro(mensagemDeErro(err));
      setSalvando(false);
    }
  }

  return (
    <>
      <PageHeader title={id ? "Editar cliente" : "Novo cliente"} back={{ to: "/clientes", label: "Clientes" }} />
      <Alert type="danger" message={erro} />
      <div className="formulario-medio">
        {carregando ? (
          <Loading />
        ) : (
          <form onSubmit={salvar} noValidate className="d-grid gap-3">
            <Card title="Dados pessoais" icon="person">
              <div className="row g-3">
                <div className="col-12">
                  <Input label="Nome completo" name="nome" required value={cliente.nome} error={erros.nome} onChange={(v) => alterar("nome", v)} />
                </div>
                <div className="col-sm-6">
                  <Input label="CPF" name="cpf" required placeholder="000.000.000-00" value={cliente.cpf} error={erros.cpf} onChange={(v) => alterar("cpf", formatarCpf(v))} />
                </div>
                <div className="col-sm-6">
                  <Input label="Telefone" name="telefone" type="tel" required placeholder="(00) 00000-0000" value={cliente.telefone} error={erros.telefone} onChange={(v) => alterar("telefone", formatarTelefone(v))} />
                </div>
                <div className="col-12">
                  <Input label="E-mail" name="email" type="email" required value={cliente.email} error={erros.email} onChange={(v) => alterar("email", v)} />
                </div>
                <div className="col-12">
                  <TextArea label="Endereço" name="endereco" rows={2} required value={cliente.endereco} error={erros.endereco} onChange={(v) => alterar("endereco", v)} />
                </div>
              </div>
            </Card>
            <Card title="Habilitação (CNH)" icon="person-vcard">
              <div className="row g-3">
                <div className="col-sm-6">
                  <Input label="Número da CNH" name="cnh" required maxLength={11} value={cliente.cnh} error={erros.cnh} onChange={(v) => alterar("cnh", somenteDigitos(v))} />
                </div>
                <div className="col-sm-6">
                  <Input label="Validade" name="validadeCnh" type="date" required value={cliente.validadeCnh} error={erros.validadeCnh} onChange={(v) => alterar("validadeCnh", v)} />
                </div>
              </div>
              {cliente.validadeCnh && cnhVencida(cliente) && (
                <div className="mt-3">
                  <Alert type="warning" message="CNH vencida: este cliente não poderá realizar locações até atualizar a validade." />
                </div>
              )}
            </Card>
            <div className="acoes-form mt-0">
              <Button label="Cancelar" variant="light" onClick={() => navigate("/clientes")} />
              <Button label="Salvar cliente" type="submit" icon="check-lg" loading={salvando} />
            </div>
          </form>
        )}
      </div>
    </>
  );
}
