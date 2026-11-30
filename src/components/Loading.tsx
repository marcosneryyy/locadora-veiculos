interface LoadingProps {
  message?: string;
}

export function Loading({ message = "Carregando..." }: LoadingProps) {
  return (
    <div className="carregando" role="status">
      <span className="spinner-border text-primary" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
