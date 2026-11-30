import { useEffect, useState, type CSSProperties } from "react";
import { Link, useNavigate } from "react-router-dom";
import { locacaoAtrasada, type Locacao } from "../models/Locacao";
import type { Cliente } from "../models/Cliente";
import { totalPago, type Pagamento } from "../models/Pagamento";
import { locacaoService } from "../service/locacaoService";
import { clienteService } from "../service/clienteService";
import { veiculoService, type VeiculoDetalhado } from "../service/veiculoService";
import { pagamentoService } from "../service/pagamentoService";
import { mensagemDeErro } from "../service/api";
import { formatarDataHora, formatarMoeda, formatarPlaca } from "../utils/format";
import { Card } from "../components/Card";
import { Button } from "../components/Button";
import { Alert } from "../components/Alert";
import { Loading } from "../components/Loading";
import { Viewer3D } from "../components/Viewer3D";
import { Contador } from "../components/Contador";
import { Revelar } from "../components/Revelar";
import { Cena } from "../components/Cena";
import { GaleriaHorizontal } from "../components/GaleriaHorizontal";
import { CarroSlide } from "../components/CarroSlide";
import { Velocimetro } from "../components/Velocimetro";
import { StatusLocacaoBadge } from "../components/Badges";

interface Painel {
  locacoes: Locacao[];
  clientes: Cliente[];
  frota: VeiculoDetalhado[];
  pagamentos: Pagamento[];
}

/** Quantos carros aparecem na galeria do início (a frota completa fica em /veiculos). */
const MAX_GALERIA = 8;
const ordemSituacao = { DISPONIVEL: 0, LOCADO: 1, MANUTENCAO: 2 };
/** Maior diária primeiro; no empate, o mais potente. */
const porPrestigio = (a: VeiculoDetalhado, b: VeiculoDetalhado): number =>
  (b.categoria?.valorLocacao ?? 0) - (a.categoria?.valorLocacao ?? 0) || (b.modelo?.ficha?.potenciaCv ?? 0) - (a.modelo?.ficha?.potenciaCv ?? 0);
const MARCA = ["S", "U", "N", "7"];

const servicos = [
  { icone: "geo-alt", titulo: "Entrega e retirada", texto: "Levamos o carro até você" },
  { icone: "shield-check", titulo: "Seguro completo", texto: "Proteção em todas as locações" },
  { icone: "person-badge", titulo: "Motorista particular", texto: "Sob reserva" },
  { icone: "stars", titulo: "Higienização premium", texto: "Carro impecável a cada entrega" },
  { icone: "chat-heart", titulo: "Concierge dedicado", texto: "Um consultor do início ao fim" },
];

const estilo = (vars: Record<string, string | number>) => vars as CSSProperties;

export function Home() {
  const navigate = useNavigate();
  const [painel, setPainel] = useState<Painel | null>(null);
  const [erro, setErro] = useState("");

  useEffect(() => {
    Promise.all([locacaoService.listar(), clienteService.listar(), veiculoService.listarDetalhados(), pagamentoService.listar()])
      .then(([locacoes, clientes, frota, pagamentos]) => setPainel({ locacoes, clientes, frota, pagamentos }))
      .catch((e: unknown) => setErro(mensagemDeErro(e)));
  }, []);

  if (erro) return <Alert type="danger" message={erro} />;
  if (!painel) return <Loading />;

  const { locacoes, clientes, frota, pagamentos } = painel;
  const disponiveis = frota.filter((f) => f.situacao === "DISPONIVEL");
  const abertas = locacoes.filter((l) => l.status === "ABERTA");
  const atrasadas = abertas.filter((l) => locacaoAtrasada(l));
  const recebido = totalPago(pagamentos);

  // destaque: o carro disponível de maior diária (e mais potente) que tenha 3D ou render
  const destaque =
    [...disponiveis].filter((f) => f.modelo?.modelo3dId || f.modelo?.imagemUrl).sort(porPrestigio)[0] ??
    frota.find((f) => f.modelo?.imagemUrl);
  // carro do encerramento: outro carro da frota, para variar
  const finalCarro = disponiveis.find((f) => f !== destaque && f.modelo?.imagemUrl) ?? destaque;

  // disponíveis primeiro e, entre eles, os de maior diária
  const vitrine = [...frota]
    .sort((a, b) => ordemSituacao[a.situacao] - ordemSituacao[b.situacao] || porPrestigio(a, b))
    .slice(0, MAX_GALERIA);
  const proximas = [...abertas].sort((a, b) => a.dataDevolucaoPrevista.localeCompare(b.dataDevolucaoPrevista)).slice(0, 4);
  const recentes = [...locacoes].sort((a, b) => b.dataRetirada.localeCompare(a.dataRetirada)).slice(0, 5);
  const nomeCliente = (id: string) => clientes.find((c) => c.id === id)?.nome ?? "—";
  const carro = (id: string) => frota.find((f) => f.veiculo.id === id);
  const irParaFrota = () => document.getElementById("frota")?.scrollIntoView({ behavior: "smooth" });

  return (
    <div className="home">
      {/* 1 — Abertura: horizonte dourado, a marca se monta e o carro sobe com a rolagem */}
      <Cena altura={2.1} reduzido={0} fundo={["estrelas"]} className="cena-escura heroi" rotulo="Abertura">
        <div className="heroi-estrelas" aria-hidden="true" />
        <div className="heroi-horizonte" aria-hidden="true">
          <span className="heroi-arco" />
          <span className="heroi-arco-luz" />
        </div>

        <div className="heroi-conteudo">
          <span className="sobretitulo heroi-entra" style={estilo({ "--d": "1.5s" })}>
            Locação de carros de luxo
          </span>
          <h1 className="heroi-marca" aria-label="Sun7 Motors">
            {MARCA.map((letra, i) => (
              <span key={letra} style={estilo({ "--i": i, "--lado": i < 2 ? -1 : 1 })} aria-hidden="true">
                {letra}
              </span>
            ))}
          </h1>
          <span className="heroi-motors heroi-entra" style={estilo({ "--d": "1.35s" })} aria-hidden="true">
            Motors
          </span>
          <p className="heroi-entra" style={estilo({ "--d": "1.7s" })}>
            Esportivos, sedãs executivos e SUVs premium, entregues onde você estiver.
          </p>
          <div className="heroi-botoes heroi-entra" style={estilo({ "--d": "1.85s" })}>
            <Button label="Alugar agora" variant="warning" size="lg" onClick={() => navigate("/locacoes/nova")} />
            <Button label="Explorar a frota" variant="light" size="lg" className="btn-vidro" onClick={irParaFrota} />
          </div>
        </div>

        {destaque?.modelo?.imagemUrl && (
          <div className="heroi-carro">
            <img src={destaque.modelo.imagemUrl} alt={destaque.nome} />
            <Link to={`/veiculos/${destaque.veiculo.id}`} className="heroi-carro-legenda">
              <span className="sobretitulo mb-0">Em destaque</span>
              <strong>{destaque.nome}</strong>
              <span>Conhecer o carro →</span>
            </Link>
          </div>
        )}

        <div className="heroi-rolar" aria-hidden="true">
          <span>Role para explorar</span>
          <i />
        </div>
      </Cena>

      {/* 2 — Showroom 360°: o painel cresce até ocupar a tela, frases surgem uma a uma */}
      {destaque && (
        <Cena altura={2} fundo={["luzes", "poeira"]} className="cena-escura painel-cena" rotulo="Showroom 360 graus">
          <div className="painel-moldura">
            <div className="painel-texto">
              <span className="sobretitulo">Showroom 360°</span>
              <h2>
                <span style={estilo({ "--i": 0 })}>Potência.</span>
                <span style={estilo({ "--i": 1 })}>Conforto.</span>
                <span style={estilo({ "--i": 2 })}>Exclusividade.</span>
              </h2>
              <p>
                Gire o <strong>{destaque.nome}</strong> com o mouse ou o dedo e veja cada detalhe antes de reservar.
              </p>
              <div className="painel-acoes">
                <Button label="Reservar este carro" variant="warning" onClick={() => navigate(`/locacoes/nova?veiculoId=${destaque.veiculo.id}`)} />
                <span className="painel-preco">
                  {formatarMoeda(destaque.categoria?.valorLocacao ?? 0)} <small>/ dia</small>
                </span>
              </div>
            </div>
            <div className="painel-3d">
              <Viewer3D
                modeloId={destaque.modelo?.modelo3dId}
                distancia={destaque.modelo?.modelo3dDistancia}
                titulo={destaque.nome}
                credito={destaque.modelo?.modelo3dCredito}
                imagem={destaque.modelo?.imagemUrl}
                ratio="16/11"
              />
            </div>
          </div>
        </Cena>
      )}

      {/* 3 — Eclipse: o "sol" da Sun7 contorna o disco enquanto os serviços surgem */}
      <Cena altura={2} fundo={["estrelas"]} className="cena-escura eclipse-cena" rotulo="Serviços">
        <div className="eclipse" aria-hidden="true">
          <span className="eclipse-coroa" />
          <span className="eclipse-disco" />
        </div>
        <div className="eclipse-texto container-site">
          <span className="sobretitulo">Experiência Sun7</span>
          <h2>Cuidamos de tudo.</h2>
          <p>Do primeiro contato à devolução, uma equipe acompanha cada etapa da sua locação.</p>
          <ul className="servicos">
            {servicos.map((s, i) => (
              <li key={s.titulo} style={estilo({ "--i": i })}>
                <i className={`bi bi-${s.icone}`} aria-hidden="true" />
                <strong>{s.titulo}</strong>
                <span>{s.texto}</span>
              </li>
            ))}
          </ul>
        </div>
      </Cena>

      {/* 4 — Números ao vivo em volta de um conta-giros que "acelera" com a rolagem */}
      <Cena altura={1.8} fundo={["aneis"]} className="cena-escura numeros-cena" rotulo="Operação em tempo real">
        <div className="container-site numeros-grade">
          <div className="numeros-titulo">
            <span className="sobretitulo">Operação em tempo real</span>
            <h2>A Sun7 hoje</h2>
          </div>
          <div className="numero n1" style={estilo({ "--i": 0 })}>
            <strong>
              <Contador zona="-25% 0px -25% 0px" valor={disponiveis.length} />
              <small> / {frota.length}</small>
            </strong>
            <span>Carros disponíveis</span>
          </div>
          <div className="numero n2" style={estilo({ "--i": 1 })}>
            <strong>
              <Contador zona="-25% 0px -25% 0px" valor={abertas.length} />
            </strong>
            <span>Locações em andamento</span>
            {atrasadas.length > 0 && <em className="numero-aviso">{atrasadas.length} com devolução atrasada</em>}
          </div>
          <Velocimetro fracao={frota.length ? disponiveis.length / frota.length : 0} rotulo={`${disponiveis.length} de ${frota.length} carros disponíveis`} className="numeros-mostrador">
            <span className="sobretitulo mb-0">Frota livre</span>
            <strong>{frota.length ? Math.round((disponiveis.length / frota.length) * 100) : 0}%</strong>
          </Velocimetro>
          <div className="numero n3" style={estilo({ "--i": 2 })}>
            <strong>
              <Contador zona="-25% 0px -25% 0px" valor={clientes.length} />
            </strong>
            <span>Clientes</span>
          </div>
          <div className="numero n4" style={estilo({ "--i": 3 })}>
            <strong>
              <Contador zona="-25% 0px -25% 0px" valor={recebido} formatar={formatarMoeda} duracao={1500} />
            </strong>
            <span>Recebido</span>
          </div>
        </div>
      </Cena>

      {/* 5 — Coleção: a galeria anda para o lado enquanto a página desce */}
      <GaleriaHorizontal
        id="frota"
        cabecalho={
          <div className="secao-titulo mb-0">
            <div>
              <span className="sobretitulo">Coleção</span>
              <h2>Nossa frota</h2>
            </div>
            <p>Escolha o carro ideal para o seu evento, viagem de negócios ou um fim de semana memorável.</p>
          </div>
        }
      >
        {vitrine.map((item, i) => (
          <CarroSlide key={item.veiculo.id} item={item} numero={i + 1} total={vitrine.length} />
        ))}
        {frota.length > vitrine.length && (
          <Link to="/veiculos" className="carro-slide carro-slide-mais">
            <span className="sobretitulo mb-0">Frota completa</span>
            <strong>Ver os {frota.length} carros</strong>
            <i className="bi bi-arrow-right" aria-hidden="true" />
          </Link>
        )}
      </GaleriaHorizontal>

      {/* 6 — Operação do dia (segue o tema claro/escuro) */}
      <section className="operacao">
        <Revelar>
          <div className="secao-titulo">
            <div>
              <span className="sobretitulo">Painel</span>
              <h2>Operação do dia</h2>
            </div>
            <p>Devoluções previstas e as últimas locações registradas no sistema.</p>
          </div>
        </Revelar>
        <div className="row g-4">
          <div className="col-lg-5">
            <Revelar className="h-100">
              <Card title="Próximas devoluções" className="h-100">
                {proximas.length === 0 ? (
                  <p className="texto-suave mb-0">Nenhuma locação em aberto.</p>
                ) : (
                  <ul className="lista-simples">
                    {proximas.map((l) => {
                      const atrasada = locacaoAtrasada(l);
                      return (
                        <li key={l.id}>
                          <Link to={`/locacoes/${l.id}`} className="lista-item">
                            <span className={`lista-data ${atrasada ? "atrasada" : ""}`}>
                              <strong>{l.dataDevolucaoPrevista.slice(8, 10)}</strong>
                              <small>{new Date(l.dataDevolucaoPrevista).toLocaleDateString("pt-BR", { month: "short" }).replace(".", "")}</small>
                            </span>
                            <span className="flex-grow-1 min-w-0">
                              <strong className="d-block text-truncate">{nomeCliente(l.clienteId)}</strong>
                              <span className="texto-suave">
                                {carro(l.veiculoId)?.nome} · até {l.dataDevolucaoPrevista.slice(11, 16)}
                              </span>
                            </span>
                            {atrasada && <StatusLocacaoBadge status={l.status} atrasada />}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </Card>
            </Revelar>
          </div>

          <div className="col-lg-7">
            <Revelar atraso={120} className="h-100">
              <Card
                title="Locações recentes"
                className="h-100"
                actions={
                  <Link to="/locacoes" className="small">
                    Ver todas
                  </Link>
                }
              >
                <ul className="lista-simples">
                  {recentes.map((l) => {
                    const c = carro(l.veiculoId);
                    return (
                      <li key={l.id}>
                        <Link to={`/locacoes/${l.id}`} className="lista-item">
                          <span className="placa placa-sm">{c ? formatarPlaca(c.veiculo.placa) : "—"}</span>
                          <span className="flex-grow-1 min-w-0">
                            <strong className="d-block text-truncate">{nomeCliente(l.clienteId)}</strong>
                            <span className="texto-suave">
                              {c?.nome} · {formatarDataHora(l.dataRetirada)}
                            </span>
                          </span>
                          <span className="text-end">
                            <strong className="d-block">{formatarMoeda(l.valorTotal)}</strong>
                            <StatusLocacaoBadge status={l.status} atrasada={locacaoAtrasada(l)} />
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </Card>
            </Revelar>
          </div>
        </div>
      </section>

      {/* 7 — Encerramento: o carro sobe de um piso de luz */}
      <Cena modo="passagem" reduzido={0.6} fundo={["poeira"]} className="cena-escura final-cena" rotulo="Reserve agora">
        <div className="final-texto container-site">
          <span className="sobretitulo">Sua próxima viagem</span>
          <h2>
            Pronto para dirigir <em>algo extraordinário?</em>
          </h2>
          <Button label="Reservar agora" variant="warning" size="lg" onClick={() => navigate("/locacoes/nova")} />
        </div>
        <div className="final-palco" aria-hidden="true">
          <span className="final-piso" />
          {finalCarro?.modelo?.imagemUrl && <img src={finalCarro.modelo.imagemUrl} alt="" loading="lazy" />}
        </div>
      </Cena>
    </div>
  );
}
