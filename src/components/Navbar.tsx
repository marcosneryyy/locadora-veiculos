import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { Button } from "./Button";
import { useTema } from "../hooks/useTema";

interface ItemMenu {
  to: string;
  label: string;
}

const principais: ItemMenu[] = [
  { to: "/", label: "Início" },
  { to: "/veiculos", label: "Frota" },
  { to: "/locacoes", label: "Locações" },
  { to: "/clientes", label: "Clientes" },
];

const cadastros: ItemMenu[] = [
  { to: "/modelos", label: "Modelos" },
  { to: "/marcas", label: "Marcas" },
  { to: "/categorias", label: "Categorias" },
  { to: "/manutencoes", label: "Manutenções" },
];

/** Menu de navegação superior (barra preta + barra branca), com menu recolhível no celular. */
export function Navbar() {
  const [aberto, setAberto] = useState(false);
  const [cadastrosAberto, setCadastrosAberto] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const refCadastros = useRef<HTMLLIElement>(null);
  const { tema, alternar } = useTema();

  useEffect(() => {
    setAberto(false);
    setCadastrosAberto(false);
  }, [location.pathname]);

  useEffect(() => {
    const fechar = (e: MouseEvent) => {
      if (refCadastros.current && !refCadastros.current.contains(e.target as Node)) setCadastrosAberto(false);
    };
    document.addEventListener("mousedown", fechar);
    return () => document.removeEventListener("mousedown", fechar);
  }, []);

  const emCadastros = cadastros.some((c) => location.pathname.startsWith(c.to));
  const hoje = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });

  return (
    <header className="topo">
      <div className="topo-faixa">
        <div className="container-site d-flex justify-content-between align-items-center">
          <span className="topo-data">{hoje}</span>
          <span className="d-none d-sm-inline">
            <i className="bi bi-clock me-1" aria-hidden="true" />
            Central de reservas · todos os dias, 8h às 22h
          </span>
        </div>
      </div>

      <nav className="topo-nav" aria-label="Menu principal">
        <div className="container-site d-flex align-items-center gap-4">
          <NavLink to="/" className="logo" aria-label="Sun7 Motors — início">
            <span className="logo-marca" aria-hidden="true">
              7
            </span>
            <span className="logo-texto">
              Sun7
              <small>MOTORS</small>
            </span>
          </NavLink>

          <ul className={`menu ${aberto ? "aberto" : ""}`}>
            {principais.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} end={item.to === "/"} className="menu-link">
                  {item.label}
                </NavLink>
              </li>
            ))}
            <li className="menu-suspenso" ref={refCadastros}>
              <button
                type="button"
                className={`menu-link ${emCadastros ? "active" : ""}`}
                aria-expanded={cadastrosAberto}
                onClick={() => setCadastrosAberto(!cadastrosAberto)}
              >
                Cadastros <i className="bi bi-chevron-down" aria-hidden="true" />
              </button>
              {cadastrosAberto && (
                <ul className="submenu">
                  {cadastros.map((item) => (
                    <li key={item.to}>
                      <NavLink to={item.to} className="submenu-link">
                        {item.label}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          </ul>

          <div className="ms-auto d-flex align-items-center gap-2">
            <Button
              label={tema === "escuro" ? "Ativar modo claro" : "Ativar modo escuro"}
              icon={tema === "escuro" ? "sun" : "moon-stars"}
              variant="light"
              iconOnly
              onClick={alternar}
            />
            <Button label="Alugar agora" variant="warning" className="d-none d-sm-inline-flex" onClick={() => navigate("/locacoes/nova")} />
            <div className="d-lg-none">
              <Button label={aberto ? "Fechar menu" : "Abrir menu"} icon={aberto ? "x-lg" : "list"} variant="light" iconOnly onClick={() => setAberto(!aberto)} />
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
