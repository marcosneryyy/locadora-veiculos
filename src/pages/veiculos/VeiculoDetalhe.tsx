import { useEffect, useState, type CSSProperties } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { veiculoService, type VeiculoDetalhado } from "../../service/veiculoService";
import { manutencaoService } from "../../service/manutencaoService";
import { locacaoService } from "../../service/locacaoService";
import { clienteService } from "../../service/clienteService";
import { mensagemDeErro } from "../../service/api";
import type { Manutencao } from "../../models/Manutencao";
import type { CapituloFicha } from "../../models/FichaTecnica";
import { locacaoAtrasada, type Locacao } from "../../models/Locacao";
import type { Cliente } from "../../models/Cliente";
import { formatarData, formatarDataHora, formatarKm, formatarMoeda, formatarPlaca } from "../../utils/format";
import { PageHeader } from "../../components/PageHeader";
import { Card } from "../../components/Card";
import { Button } from "../../components/Button";
import { Table } from "../../components/Table";
import { Alert } from "../../components/Alert";
import { Loading } from "../../components/Loading";
import { Viewer3D } from "../../components/Viewer3D";
import { Cena } from "../../components/Cena";
import { FundoAnimado } from "../../components/FundoAnimado";
import { Capitulo } from "../../components/Capitulo";
import { FotoDetalhe } from "../../components/FotoDetalhe";
import { Contador } from "../../components/Contador";
import { Velocimetro } from "../../components/Velocimetro";
import { Revelar } from "../../components/Revelar";
import { StatusBadge } from "../../components/StatusBadge";
import { SituacaoVeiculoBadge, StatusLocacaoBadge } from "../../components/Badges";

const motivoIndisponivel = {
  LOCADO: "Este carro está com uma locação em aberto.",
  MANUTENCAO: "Este carro está em manutenção no momento.",
};

/** Capítulos da apresentação. O `foco` só é usado quando o capítulo não tem foto própria. */
const capitulos: { chave: CapituloFicha; titulo: string; frase: string; icone: string; foco: string }[] = [
  { chave: "tecnologia", titulo: "Tecnologia", frase: "Inteligência a serviço de quem dirige.", icone: "cpu", foco: "42% 45%" },
  { chave: "design", titulo: "Design", frase: "Cada linha tem um propósito.", icone: "vector-pen", foco: "18% 55%" },
  { chave: "conforto", titulo: "Conforto", frase: "Feito para quilômetros sem cansaço.", icone: "cup-hot", foco: "55% 40%" },
  { chave: "seguranca", titulo: "Segurança", frase: "Proteção que você sente sem perceber.", icone: "shield-check", foco: "78% 62%" },
];

const virgula = (n: number) => n.toFixed(1).replace(".", ",");
const estilo = (vars: Record<string, string | number>) => vars as CSSProperties;

export function VeiculoDetalhe() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState<VeiculoDetalhado | null>(null);
  const [manutencoes, setManutencoes] = useState<Manutencao[]>([]);
  const [locacoes, setLocacoes] = useState<Locacao[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    Promise.all([veiculoService.listarDetalhados(), manutencaoService.listarPorVeiculo(id), locacaoService.listar(), clienteService.listar()])
      .then(([frota, ms, ls, cs]) => {
        setItem(frota.find((f) => f.veiculo.id === id) ?? null);
        setManutencoes(ms);
        setLocacoes(ls.filter((l) => l.veiculoId === id).sort((a, b) => b.dataRetirada.localeCompare(a.dataRetirada)));
        setClientes(cs);
      })
      .catch((e: unknown) => setErro(mensagemDeErro(e)))
      .finally(() => setCarregando(false));
  }, [id]);

  if (carregando) return <Loading />;
  if (!item)
    return (
      <>
        <PageHeader title="Carro não encontrado" back={{ to: "/veiculos", label: "Frota" }} />
        <Alert type="danger" message={erro || "Este veículo não existe ou foi excluído."} />
      </>
    );

  const { veiculo, modelo, marca, categoria, situacao, nome } = item;
  const ficha = modelo?.ficha;
  const imagem = modelo?.imagemUrl;
  const disponivel = situacao === "DISPONIVEL";
  const diaria = formatarMoeda(categoria?.valorLocacao ?? 0);
  const alugar = () => navigate(`/locacoes/nova?veiculoId=${id}`);
  const nomeModelo = modelo?.nome ?? nome;

  return (
    <div className="apresentacao">
      {/* Abertura: nome gigante ao fundo, carro em destaque, câmera se aproxima com a rolagem */}
      <Cena altura={1.9} reduzido={0} fundo={["rastros"]} className="cena-escura modelo-heroi" rotulo={nome}>
        <div className="container-site modelo-barra">
          <Link to="/veiculos" className="modelo-voltar">
            <i className="bi bi-arrow-left" aria-hidden="true" /> Frota
          </Link>
          <div className="d-flex align-items-center gap-2">
            <SituacaoVeiculoBadge situacao={situacao} />
            <Button label="Editar" icon="pencil" variant="light" size="sm" className="btn-vidro" onClick={() => navigate(`/veiculos/${id}/editar`)} />
          </div>
        </div>

        <div className="modelo-nome-fundo" aria-hidden="true">
          <span>{nomeModelo}</span>
        </div>

        <div className="modelo-heroi-texto">
          <span className="sobretitulo heroi-entra" style={estilo({ "--d": "0.1s" })}>
            {marca?.nome} · {categoria?.nome}
          </span>
          <h1 className="heroi-entra" style={estilo({ "--d": "0.2s" })}>
            {nomeModelo}
          </h1>
          {ficha && (
            <p className="heroi-entra" style={estilo({ "--d": "0.35s" })}>
              {ficha.slogan}
            </p>
          )}
        </div>

        <div className="modelo-heroi-carro">{imagem ? <img src={imagem} alt={nome} /> : <i className="bi bi-car-front" aria-hidden="true" />}</div>

        {ficha && (
          <dl className="modelo-dados container-site">
            <div style={estilo({ "--i": 0 })}>
              <dt>Potência</dt>
              <dd>
                <Contador zona="0px" valor={ficha.potenciaCv} /> <small>cv</small>
              </dd>
            </div>
            <div style={estilo({ "--i": 1 })}>
              <dt>0 a 100 km/h</dt>
              <dd>
                <Contador zona="0px" valor={ficha.aceleracao} formatar={virgula} /> <small>s</small>
              </dd>
            </div>
            <div style={estilo({ "--i": 2 })}>
              <dt>Velocidade máxima</dt>
              <dd>
                <Contador zona="0px" valor={ficha.velocidadeMaxima} /> <small>km/h</small>
              </dd>
            </div>
            <div style={estilo({ "--i": 3 })}>
              <dt>Diária</dt>
              <dd>{diaria}</dd>
            </div>
          </dl>
        )}
      </Cena>

      {/* 360°: modelo 3D interativo + ficha do carro alugável */}
      <section data-bs-theme="dark" className="cena cena-escura modelo-360" aria-label="Modelo 3D e ficha">
        <FundoAnimado tipos={["luzes"]} />
        <div className="container-site">
          <Revelar>
            <div className="secao-titulo">
              <div>
                <span className="sobretitulo">Em 360°</span>
                <h2>Veja de todos os ângulos</h2>
              </div>
              <p>Arraste para girar o carro. Este é o próprio exemplar que você vai dirigir.</p>
            </div>
          </Revelar>
          <div className="row g-4 align-items-center">
            <div className="col-lg-7">
              <Revelar>
                <Viewer3D modeloId={modelo?.modelo3dId} distancia={modelo?.modelo3dDistancia} titulo={nome} credito={modelo?.modelo3dCredito} imagem={imagem} ratio="3/2" />
              </Revelar>
            </div>
            <div className="col-lg-5">
              <Revelar atraso={150}>
                <div className="ficha-vidro">
                  <dl className="ficha">
                    <div>
                      <dt>Marca</dt>
                      <dd>{marca?.nome}</dd>
                    </div>
                    <div>
                      <dt>Ano</dt>
                      <dd>{veiculo.anoFabricacao}</dd>
                    </div>
                    <div>
                      <dt>Cor</dt>
                      <dd>{veiculo.cor}</dd>
                    </div>
                    <div>
                      <dt>Quilometragem</dt>
                      <dd>{formatarKm(veiculo.kmRodado)}</dd>
                    </div>
                    <div>
                      <dt>Placa</dt>
                      <dd>{formatarPlaca(veiculo.placa)}</dd>
                    </div>
                    <div>
                      <dt>Chassi</dt>
                      <dd className="text-truncate" title={veiculo.chassi}>
                        {veiculo.chassi}
                      </dd>
                    </div>
                  </dl>
                  <div className="caixa-preco">
                    <div>
                      <span>Diária</span>
                      <strong>
                        {diaria} <small>/ dia</small>
                      </strong>
                    </div>
                    <Button label="Alugar agora" icon="arrow-right" variant="warning" size="lg" disabled={!disponivel} onClick={alugar} />
                  </div>
                  {!disponivel && <p className="small mt-2 mb-0 ficha-aviso">{motivoIndisponivel[situacao]}</p>}
                </div>
              </Revelar>
            </div>
          </div>
        </div>
      </section>

      {ficha && (
        <>
          {/* 01 Motorização: os números do motor crescem enquanto o carro se afasta */}
          <Cena altura={1.8} fundo={["aneis"]} className="cena-escura motor-cena" rotulo="Motorização">
            <div className="container-site motor-grade">
              <div className="motor-texto">
                <span className="capitulo-numero">01</span>
                <h2>
                  <i className="bi bi-gear-wide-connected" aria-hidden="true" /> Motorização
                </h2>
                <p className="capitulo-frase">{ficha.motor}</p>
                <div className="motor-numeros">
                  <div style={estilo({ "--i": 0 })}>
                    <strong>
                      <Contador zona="-25% 0px -25% 0px" valor={ficha.potenciaCv} duracao={1600} />
                    </strong>
                    <span>cavalos de potência</span>
                  </div>
                  <div style={estilo({ "--i": 1 })}>
                    <strong>
                      <Contador zona="-25% 0px -25% 0px" valor={ficha.torqueNm} duracao={1600} />
                    </strong>
                    <span>Nm de torque</span>
                  </div>
                </div>
                <dl className="motor-ficha">
                  <div>
                    <dt>Câmbio</dt>
                    <dd>{ficha.cambio}</dd>
                  </div>
                  <div>
                    <dt>Tração</dt>
                    <dd>{ficha.tracao}</dd>
                  </div>
                </dl>
              </div>
              <div className="motor-imagem">
                <span className="motor-anel" aria-hidden="true" />
                <FotoDetalhe foto={ficha.fotos?.motor} imagem={imagem} />
              </div>
            </div>
          </Cena>

          {/* 02 Desempenho: o conta-giros acelera com a rolagem */}
          <Cena altura={1.8} fundo={["rastros"]} className="cena-escura desempenho-cena" rotulo="Desempenho">
            <div className="container-site desempenho-grade">
              <div>
                <span className="capitulo-numero">02</span>
                <h2>
                  <i className="bi bi-speedometer2" aria-hidden="true" /> Desempenho
                </h2>
                <p className="capitulo-frase">De zero a cem antes de você terminar a frase.</p>
                <div className="desempenho-barras">
                  <div style={estilo({ "--i": 0, "--alvo": Math.min(1, 3 / ficha.aceleracao) })}>
                    <span>0 a 100 km/h</span>
                    <strong>{virgula(ficha.aceleracao)} s</strong>
                    <i />
                  </div>
                  <div style={estilo({ "--i": 1, "--alvo": ficha.velocidadeMaxima / 350 })}>
                    <span>Velocidade máxima</span>
                    <strong>{ficha.velocidadeMaxima} km/h</strong>
                    <i />
                  </div>
                  <div style={estilo({ "--i": 2, "--alvo": Math.min(1, ficha.torqueNm / 1000) })}>
                    <span>Torque</span>
                    <strong>{ficha.torqueNm} Nm</strong>
                    <i />
                  </div>
                </div>
              </div>
              <Velocimetro fracao={ficha.velocidadeMaxima / 350} rotulo={`Velocidade máxima de ${ficha.velocidadeMaxima} km/h`} className="desempenho-mostrador">
                <strong>
                  <Contador zona="-25% 0px -25% 0px" valor={ficha.velocidadeMaxima} duracao={1800} />
                </strong>
                <span>km/h</span>
              </Velocimetro>
            </div>
          </Cena>

          {capitulos.map((c, i) => (
            <Capitulo
              key={c.chave}
              numero={i + 3}
              titulo={c.titulo}
              frase={c.frase}
              icone={c.icone}
              itens={ficha[c.chave]}
              foto={ficha.fotos?.[c.chave]}
              imagem={imagem}
              foco={c.foco}
              invertido={i % 2 === 1}
            />
          ))}
        </>
      )}

      {/* Encerramento: chamada para reservar */}
      <Cena modo="passagem" reduzido={0.6} fundo={["poeira"]} className="cena-escura final-cena modelo-final" rotulo="Reservar">
        <div className="final-texto container-site">
          <span className="sobretitulo">{marca?.nome}</span>
          <h2>
            {nomeModelo}, <em>a partir de {diaria} por dia.</em>
          </h2>
          <Button label={disponivel ? "Alugar agora" : "Indisponível no momento"} icon="arrow-right" variant="warning" size="lg" disabled={!disponivel} onClick={alugar} />
        </div>
        <div className="final-palco" aria-hidden="true">
          <span className="final-piso" />
          {imagem && <img src={imagem} alt="" loading="lazy" />}
        </div>
      </Cena>

      {/* Gestão (segue o tema claro/escuro) */}
      <section className="gestao">
        <Revelar>
          <div className="secao-titulo">
            <div>
              <span className="sobretitulo">Gestão do veículo</span>
              <h2>Histórico</h2>
            </div>
            <p>Locações e manutenções registradas para a placa {formatarPlaca(veiculo.placa)}.</p>
          </div>
        </Revelar>
        <div className="row g-4">
          <div className="col-lg-6">
            <Revelar>
              <Card title="Histórico de locações" flush actions={<span className="texto-suave small">{locacoes.length} locação(ões)</span>}>
                <Table<Locacao>
                  data={locacoes}
                  onRowClick={(l) => navigate(`/locacoes/${l.id}`)}
                  columns={[
                    { header: "Cliente", render: (l) => clientes.find((c) => c.id === l.clienteId)?.nome ?? "—" },
                    { header: "Retirada", className: "text-nowrap", render: (l) => formatarDataHora(l.dataRetirada) },
                    { header: "Status", render: (l) => <StatusLocacaoBadge status={l.status} atrasada={locacaoAtrasada(l)} /> },
                  ]}
                  emptyMessage="Este carro ainda não foi locado."
                  emptyIcon="key"
                />
              </Card>
            </Revelar>
          </div>
          <div className="col-lg-6">
            <Revelar atraso={120}>
              <Card
                title="Manutenções"
                flush
                actions={<Button label="Registrar" icon="plus-lg" variant="light" size="sm" onClick={() => navigate(`/manutencoes/nova?veiculoId=${id}`)} />}
              >
                <Table<Manutencao>
                  data={manutencoes}
                  columns={[
                    { header: "Data", className: "text-nowrap", render: (m) => formatarData(m.data) },
                    { header: "Serviço", render: (m) => m.descricao },
                    { header: "Valor", className: "text-nowrap", render: (m) => formatarMoeda(m.valor) },
                    { header: "Situação", render: (m) => (m.emAndamento ? <StatusBadge label="Em andamento" tone="warning" /> : <StatusBadge label="Concluída" tone="success" />) },
                  ]}
                  emptyMessage="Nenhuma manutenção registrada."
                  emptyIcon="tools"
                />
              </Card>
            </Revelar>
          </div>
        </div>
      </section>
    </div>
  );
}
