import type { ReactNode } from "react";
import { Button } from "./Button";

export interface TableColumn<T> {
  header: string;
  /** Campo exibido diretamente quando não há render. */
  field?: keyof T;
  render?: (item: T) => ReactNode;
  className?: string;
}

interface TableProps<T extends { id?: string }> {
  columns: TableColumn<T>[];
  data: T[];
  onEdit?: (item: T) => void;
  onDelete?: (item: T) => void;
  /** Ações extras por linha (antes de editar/excluir). */
  actions?: (item: T) => ReactNode;
  emptyMessage?: string;
  emptyIcon?: string;
  onRowClick?: (item: T) => void;
}

export function Table<T extends { id?: string }>({
  columns,
  data,
  onEdit,
  onDelete,
  actions,
  emptyMessage = "Nenhum registro encontrado.",
  emptyIcon = "inbox",
  onRowClick,
}: TableProps<T>) {
  const temAcoes = !!(onEdit || onDelete || actions);

  if (data.length === 0) {
    return (
      <div className="estado-vazio">
        <i className={`bi bi-${emptyIcon}`} aria-hidden="true" />
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="table-responsive">
      <table className="table tabela align-middle mb-0">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.header} className={c.className}>
                {c.header}
              </th>
            ))}
            {temAcoes && <th className="text-end">Ações</th>}
          </tr>
        </thead>
        <tbody>
          {data.map((item, i) => (
            <tr
              key={item.id ?? i}
              className={onRowClick ? "linha-clicavel" : undefined}
              onClick={onRowClick ? () => onRowClick(item) : undefined}
            >
              {columns.map((c) => (
                <td key={c.header} className={c.className}>
                  {c.render ? c.render(item) : c.field ? String(item[c.field] ?? "") : null}
                </td>
              ))}
              {temAcoes && (
                <td className="text-end text-nowrap" onClick={(e) => e.stopPropagation()}>
                  <div className="d-inline-flex gap-1">
                    {actions?.(item)}
                    {onEdit && (
                      <Button label="Editar" icon="pencil" variant="light" size="sm" iconOnly onClick={() => onEdit(item)} />
                    )}
                    {onDelete && (
                      <Button
                        label="Excluir"
                        icon="trash3"
                        variant="light"
                        size="sm"
                        iconOnly
                        className="btn-excluir"
                        onClick={() => onDelete(item)}
                      />
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
