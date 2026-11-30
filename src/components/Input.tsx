interface InputProps {
  label: string;
  name: string;
  type?: "text" | "number" | "email" | "date" | "datetime-local" | "tel" | "search" | "url";
  value: string | number;
  onChange: (value: string, name: string) => void;
  placeholder?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  disabled?: boolean;
  min?: string | number;
  max?: string | number;
  step?: string | number;
  maxLength?: number;
  /** Texto exibido antes do campo, ex.: "R$" */
  prefix?: string;
  suffix?: string;
  /** Oculta o rótulo visualmente (continua acessível). */
  hideLabel?: boolean;
  icon?: string;
}

export function Input({
  label,
  name,
  type = "text",
  value,
  onChange,
  placeholder,
  error,
  hint,
  required,
  disabled,
  min,
  max,
  step,
  maxLength,
  prefix,
  suffix,
  hideLabel,
  icon,
}: InputProps) {
  const id = `campo-${name}`;
  const campo = (
    <input
      id={id}
      name={name}
      type={type}
      className={`form-control ${error ? "is-invalid" : ""}`}
      value={value}
      placeholder={placeholder}
      required={required}
      disabled={disabled}
      min={min}
      max={max}
      step={step}
      maxLength={maxLength}
      aria-invalid={!!error}
      aria-describedby={error ? `${id}-erro` : hint ? `${id}-dica` : undefined}
      onChange={(e) => onChange(e.target.value, name)}
    />
  );
  const temGrupo = prefix || suffix || icon;

  return (
    <div className="campo">
      <label htmlFor={id} className={hideLabel ? "visually-hidden" : "form-label"}>
        {label}
        {required && <span className="text-danger ms-1">*</span>}
      </label>
      {temGrupo ? (
        <div className={`input-group ${error ? "has-validation" : ""}`}>
          {icon && (
            <span className="input-group-text">
              <i className={`bi bi-${icon}`} aria-hidden="true" />
            </span>
          )}
          {prefix && <span className="input-group-text">{prefix}</span>}
          {campo}
          {suffix && <span className="input-group-text">{suffix}</span>}
          {error && (
            <div id={`${id}-erro`} className="invalid-feedback">
              {error}
            </div>
          )}
        </div>
      ) : (
        <>
          {campo}
          {error && (
            <div id={`${id}-erro`} className="invalid-feedback">
              {error}
            </div>
          )}
        </>
      )}
      {hint && !error && (
        <div id={`${id}-dica`} className="form-text">
          {hint}
        </div>
      )}
    </div>
  );
}
