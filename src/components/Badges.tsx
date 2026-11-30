import { StatusBadge, type Tom } from "./StatusBadge";
import { situacaoVeiculoLabel, type SituacaoVeiculo } from "../models/Veiculo";
import { statusLocacaoLabel, type StatusLocacao } from "../models/Locacao";
import { statusPagamentoLabel, type StatusPagamento } from "../models/Pagamento";

const tomSituacao: Record<SituacaoVeiculo, Tom> = { DISPONIVEL: "success", LOCADO: "info", MANUTENCAO: "warning" };
const tomLocacao: Record<StatusLocacao, Tom> = { ABERTA: "info", FINALIZADA: "success", CANCELADA: "neutral" };
const tomPagamento: Record<StatusPagamento, Tom> = { PAGO: "success", PENDENTE: "warning", ESTORNADO: "neutral" };

interface SituacaoVeiculoBadgeProps {
  situacao: SituacaoVeiculo;
}

export function SituacaoVeiculoBadge({ situacao }: SituacaoVeiculoBadgeProps) {
  return <StatusBadge label={situacaoVeiculoLabel[situacao]} tone={tomSituacao[situacao]} />;
}

interface StatusLocacaoBadgeProps {
  status: StatusLocacao;
  atrasada?: boolean;
}

export function StatusLocacaoBadge({ status, atrasada }: StatusLocacaoBadgeProps) {
  if (atrasada) return <StatusBadge label="Atrasada" tone="danger" icon="alarm" />;
  return <StatusBadge label={statusLocacaoLabel[status]} tone={tomLocacao[status]} />;
}

interface StatusPagamentoBadgeProps {
  status: StatusPagamento;
}

export function StatusPagamentoBadge({ status }: StatusPagamentoBadgeProps) {
  return <StatusBadge label={statusPagamentoLabel[status]} tone={tomPagamento[status]} />;
}
