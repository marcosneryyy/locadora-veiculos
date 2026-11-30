export type ButtonVariant = "primary" | "secondary" | "success" | "danger" | "warning" | "light" | "link";

interface ButtonProps {
  label: string;
  variant?: ButtonVariant;
  type?: "button" | "submit";
  disabled?: boolean;
  onClick?: () => void;
  /** Nome de um ícone do Bootstrap Icons, ex.: "plus-lg" */
  icon?: string;
  size?: "sm" | "lg";
  outline?: boolean;
  loading?: boolean;
  /** Mostra apenas o ícone (o label vira tooltip/aria-label). */
  iconOnly?: boolean;
  className?: string;
}

export function Button({
  label,
  variant = "primary",
  type = "button",
  disabled,
  onClick,
  icon,
  size,
  outline,
  loading,
  iconOnly,
  className = "",
}: ButtonProps) {
  const classes = [
    "btn",
    outline ? `btn-outline-${variant}` : `btn-${variant}`,
    size ? `btn-${size}` : "",
    iconOnly ? "btn-icon" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      onClick={onClick}
      title={iconOnly ? label : undefined}
      aria-label={iconOnly ? label : undefined}
    >
      {loading ? (
        <span className="spinner-border spinner-border-sm" aria-hidden="true" />
      ) : (
        icon && <i className={`bi bi-${icon}`} aria-hidden="true" />
      )}
      {!iconOnly && <span>{label}</span>}
    </button>
  );
}
