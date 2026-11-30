export type Tom = "success" | "info" | "warning" | "danger" | "neutral" | "primary";

interface StatusBadgeProps {
  label: string;
  tone: Tom;
  icon?: string;
}

export function StatusBadge({ label, tone, icon }: StatusBadgeProps) {
  return (
    <span className={`selo selo-${tone}`}>
      {icon ? <i className={`bi bi-${icon}`} aria-hidden="true" /> : <span className="selo-ponto" aria-hidden="true" />}
      {label}
    </span>
  );
}
