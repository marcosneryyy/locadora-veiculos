import { nivelCombustivelLabel, percentualCombustivel, type NivelCombustivel } from "../models/Vistoria";

interface FuelGaugeProps {
  nivel: NivelCombustivel;
}

/** Medidor visual do nível de combustível. */
export function FuelGauge({ nivel }: FuelGaugeProps) {
  const pct = percentualCombustivel(nivel);
  const tom = pct <= 25 ? "danger" : pct <= 50 ? "warning" : "success";
  return (
    <div className="combustivel" title={`Combustível: ${nivelCombustivelLabel[nivel]}`}>
      <i className="bi bi-fuel-pump" aria-hidden="true" />
      <div className="combustivel-barra" role="meter" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Nível de combustível">
        <span className={`bg-${tom}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="combustivel-rotulo">{nivelCombustivelLabel[nivel]}</span>
    </div>
  );
}
