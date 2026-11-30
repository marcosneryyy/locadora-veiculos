import type { ReactNode } from "react";

interface CardProps {
  title?: string;
  icon?: string;
  /** Conteúdo à direita do título (botões, badges). */
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  /** Remove o padding interno (útil para tabelas). */
  flush?: boolean;
}

export function Card({ title, icon, actions, children, className = "", flush }: CardProps) {
  return (
    <section className={`card cartao ${className}`}>
      {(title || actions) && (
        <header className="cartao-topo">
          {title && (
            <h2 className="cartao-titulo">
              {icon && <i className={`bi bi-${icon}`} aria-hidden="true" />}
              {title}
            </h2>
          )}
          {actions && <div className="d-flex gap-2 flex-wrap">{actions}</div>}
        </header>
      )}
      <div className={flush ? "" : "card-body"}>{children}</div>
    </section>
  );
}
