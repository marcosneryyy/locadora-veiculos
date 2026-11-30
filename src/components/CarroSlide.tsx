import { Link, useNavigate } from "react-router-dom";
import type { VeiculoDetalhado } from "../service/veiculoService";
import { formatarMoeda } from "../utils/format";
import { Button } from "./Button";
import { SituacaoVeiculoBadge } from "./Badges";

interface CarroSlideProps {
  item: VeiculoDetalhado;
  /** Posição na coleção (começa em 1). */
  numero: number;
  total: number;
}

/** Card grande da galeria horizontal da frota: render do carro, nome e diária. */
export function CarroSlide({ item, numero, total }: CarroSlideProps) {
  const navigate = useNavigate();
  const { veiculo, modelo, marca, categoria, situacao } = item;
  const disponivel = situacao === "DISPONIVEL";
  const dois = (n: number) => String(n).padStart(2, "0");

  return (
    <article className="carro-slide">
      <div className="carro-slide-topo">
        <span className="carro-slide-numero">
          {dois(numero)} <small>/ {dois(total)}</small>
        </span>
        <SituacaoVeiculoBadge situacao={situacao} />
      </div>
      <Link to={`/veiculos/${veiculo.id}`} className="carro-slide-foto" aria-label={`Conhecer o ${item.nome}`}>
        {modelo?.imagemUrl ? <img src={modelo.imagemUrl} alt={item.nome} /> : <i className="bi bi-car-front" aria-hidden="true" />}
      </Link>
      <div className="carro-slide-corpo">
        <span className="sobretitulo mb-1">
          {marca?.nome} · {categoria?.nome}
        </span>
        <h3>
          <Link to={`/veiculos/${veiculo.id}`}>{modelo?.nome ?? item.nome}</Link>
        </h3>
        <p>
          {veiculo.cor} · {veiculo.anoFabricacao}
          {modelo?.ficha && ` · ${modelo.ficha.potenciaCv} cv`}
        </p>
        <div className="carro-slide-rodape">
          <span className="preco">
            {formatarMoeda(categoria?.valorLocacao ?? 0)} <small>/dia</small>
          </span>
          {disponivel ? (
            <Button label="Alugar" variant="warning" size="sm" onClick={() => navigate(`/locacoes/nova?veiculoId=${veiculo.id}`)} />
          ) : (
            <Button label="Conhecer" variant="light" size="sm" className="btn-vidro" onClick={() => navigate(`/veiculos/${veiculo.id}`)} />
          )}
        </div>
      </div>
    </article>
  );
}
