import { Button } from "./Button";

export type AlertType = "success" | "danger" | "warning" | "info";

interface AlertProps {
  type: AlertType;
  message: string;
  onClose?: () => void;
}

const icones: Record<AlertType, string> = {
  success: "check-circle-fill",
  danger: "x-octagon-fill",
  warning: "exclamation-triangle-fill",
  info: "info-circle-fill",
};

export function Alert({ type, message, onClose }: AlertProps) {
  if (!message) return null;
  return (
    <div className={`alert alert-${type} alerta d-flex align-items-start gap-2`} role={type === "danger" ? "alert" : "status"}>
      <i className={`bi bi-${icones[type]} mt-1`} aria-hidden="true" />
      <div className="flex-grow-1">{message}</div>
      {onClose && <Button label="Fechar aviso" icon="x-lg" variant="link" size="sm" iconOnly className="p-0 alerta-fechar" onClick={onClose} />}
    </div>
  );
}
