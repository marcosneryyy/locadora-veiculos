import { Link, useNavigate } from "react-router-dom";
import type { VeiculoDetalhado } from "../service/veiculoService";
import { formatarKm, formatarMoeda } from "../utils/format";
import { CarPhoto } from "./CarPhoto";
import { Button } from "./Button";
import { SituacaoVeiculoBadge } from "./Badges";

interface CarCardProps {
  item: VeiculoDetalhado;
}

/** Card da vitrine: foto, nome, ficha resumida, diária e botão de aluguel. */
export function CarCard({ item }: CarCardProps) {
  const navigate = useNavigate();
  const { veiculo, modelo, categoria, situacao, nome } = item;
  const disponivel = situacao === "DISPONIVEL";

  return (
    <article className="carro-card">
      <Link to={`/veiculos/${veiculo.id}`} aria-label={`Ver detalhes do ${nome}`}>
        <CarPhoto src={modelo?.imagemUrl} alt={nome} ratio="4/3" />
      </Link>
      <div className="carro-card-corpo">
        <div className="d-flex justify-content-between align-items-start gap-2">
          <h3>
            <Link to={`/veiculos/${veiculo.id}`}>
              {nome}
            </Link>
          </h3>
          <SituacaoVeiculoBadge situacao={situacao} />
        </div>
        <p className="texto-suave mb-0">
          {categoria?.nome} · {veiculo.anoFabricacao} · {formatarKm(veiculo.kmRodado)}
        </p>
        <div className="carro-card-rodape">
          <span className="preco">
            {formatarMoeda(categoria?.valorLocacao ?? 0)} <small>/dia</small>
          </span>
          {disponivel ? (
            <Button label="Alugar" variant="warning" size="sm" onClick={() => navigate(`/locacoes/nova?veiculoId=${veiculo.id}`)} />
          ) : (
            <Button label="Detalhes" variant="light" size="sm" onClick={() => navigate(`/veiculos/${veiculo.id}`)} />
          )}
        </div>
      </div>
    </article>
  );
}
