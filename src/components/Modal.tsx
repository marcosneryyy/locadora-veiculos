import { useEffect, type ReactNode } from "react";
import { Button, type ButtonVariant } from "./Button";

interface ModalProps {
  show: boolean;
  title: string;
  onClose: () => void;
  onConfirm?: () => void;
  children?: ReactNode;
  confirmLabel?: string;
  confirmVariant?: ButtonVariant;
  confirmDisabled?: boolean;
  loading?: boolean;
  icon?: string;
}

export function Modal({
  show,
  title,
  onClose,
  onConfirm,
  children,
  confirmLabel = "Confirmar",
  confirmVariant = "danger",
  confirmDisabled,
  loading,
  icon = "exclamation-triangle",
}: ModalProps) {
  useEffect(() => {
    if (!show) return;
    const fechar = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", fechar);
    document.body.classList.add("modal-open");
    return () => {
      document.removeEventListener("keydown", fechar);
      document.body.classList.remove("modal-open");
    };
  }, [show, onClose]);

  if (!show) return null;

  return (
    <>
      <div className="modal fade show d-block" role="dialog" aria-modal="true" aria-labelledby="modal-titulo" onClick={onClose}>
        <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
          <div className="modal-content modal-suave">
            <div className="modal-body p-4">
              <div className={`modal-icone modal-icone-${confirmVariant}`}>
                <i className={`bi bi-${icon}`} aria-hidden="true" />
              </div>
              <h2 id="modal-titulo" className="h5 mt-3 mb-2">
                {title}
              </h2>
              <div className="text-secondary">{children}</div>
            </div>
            <div className="modal-footer border-0 pt-0 px-4 pb-4">
              <Button label={onConfirm ? "Cancelar" : "Fechar"} variant="light" onClick={onClose} />
              {onConfirm && (
                <Button
                  label={confirmLabel}
                  variant={confirmVariant}
                  onClick={onConfirm}
                  disabled={confirmDisabled}
                  loading={loading}
                />
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop fade show" />
    </>
  );
}
