import type { ReactNode } from "react";
import { Link } from "react-router-dom";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  /** Link de volta, ex.: { to: "/marcas", label: "Marcas" } */
  back?: { to: string; label: string };
}

export function PageHeader({ title, subtitle, actions, back }: PageHeaderProps) {
  return (
    <div className="cabecalho">
      <div>
        {back && (
          <Link to={back.to} className="voltar">
            <i className="bi bi-arrow-left" aria-hidden="true" /> {back.label}
          </Link>
        )}
        <h1 className="cabecalho-titulo">{title}</h1>
        {subtitle && <p className="cabecalho-sub">{subtitle}</p>}
      </div>
      {actions && <div className="d-flex gap-2 flex-wrap">{actions}</div>}
    </div>
  );
}
