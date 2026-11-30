interface TextAreaProps {
  label: string;
  name: string;
  value: string;
  onChange: (value: string, name: string) => void;
  rows?: number;
  placeholder?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
}

export function TextArea({ label, name, value, onChange, rows = 3, placeholder, error, required, disabled }: TextAreaProps) {
  const id = `campo-${name}`;
  return (
    <div className="campo">
      <label htmlFor={id} className="form-label">
        {label}
        {required && <span className="text-danger ms-1">*</span>}
      </label>
      <textarea
        id={id}
        name={name}
        className={`form-control ${error ? "is-invalid" : ""}`}
        rows={rows}
        value={value}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value, name)}
      />
      {error && <div className="invalid-feedback">{error}</div>}
    </div>
  );
}
