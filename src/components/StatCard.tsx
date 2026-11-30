import type { Tom } from "./StatusBadge";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: string;
  tone?: Tom;
  hint?: string;
}

export function StatCard({ label, value, icon, tone = "primary", hint }: StatCardProps) {
  return (
    <div className="card cartao indicador h-100">
      <div className="card-body d-flex align-items-start gap-3">
        <span className={`indicador-icone tom-${tone}`}>
          <i className={`bi bi-${icon}`} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="indicador-rotulo">{label}</p>
          <p className="indicador-valor">{value}</p>
          {hint && <p className="indicador-dica">{hint}</p>}
        </div>
      </div>
    </div>
  );
}
