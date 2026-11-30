export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface SelectProps {
  label: string;
  name: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string, name: string) => void;
  /** Primeira opção vazia, ex.: "Selecione..." */
  placeholder?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  disabled?: boolean;
  hideLabel?: boolean;
}

export function Select({
  label,
  name,
  value,
  options,
  onChange,
  placeholder,
  error,
  hint,
  required,
  disabled,
  hideLabel,
}: SelectProps) {
  const id = `campo-${name}`;
  return (
    <div className="campo">
      <label htmlFor={id} className={hideLabel ? "visually-hidden" : "form-label"}>
        {label}
        {required && <span className="text-danger ms-1">*</span>}
      </label>
      <select
        id={id}
        name={name}
        className={`form-select ${error ? "is-invalid" : ""}`}
        value={value}
        required={required}
        disabled={disabled}
        aria-invalid={!!error}
        onChange={(e) => onChange(e.target.value, name)}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value} disabled={o.disabled}>
            {o.label}
          </option>
        ))}
      </select>
      {error && <div className="invalid-feedback">{error}</div>}
      {hint && !error && <div className="form-text">{hint}</div>}
    </div>
  );
}
