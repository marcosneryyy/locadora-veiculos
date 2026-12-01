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

/**
 * Menu de navegação superior, feito com a navbar e o dropdown do Bootstrap.
 * O React controla a classe "show" (abrir e fechar), então não precisa do JavaScript do Bootstrap.
 */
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
    <header className="topo sticky-top">
      <div className="topo-faixa">
        <div className="container-site d-flex justify-content-between align-items-center">
          <span className="topo-data">{hoje}</span>
          <span className="d-none d-sm-inline">
            <i className="bi bi-clock me-1" aria-hidden="true" />
            Central de reservas · todos os dias, 8h às 22h
          </span>
        </div>
      </div>

      <nav className="navbar navbar-expand-lg topo-nav" aria-label="Menu principal">
        <div className="container-fluid container-site justify-content-start gap-4">
          <NavLink to="/" className="navbar-brand logo" aria-label="Sun7 Motors — início">
            <span className="logo-marca" aria-hidden="true">
              7
            </span>
            <span className="logo-texto">
              Sun7
              <small>MOTORS</small>
            </span>
          </NavLink>

          <div id="menu-principal" className={`collapse navbar-collapse ${aberto ? "show" : ""}`}>
            <ul className="navbar-nav">
              {principais.map((item) => (
                <li key={item.to} className="nav-item">
                  <NavLink to={item.to} end={item.to === "/"} className="nav-link">
                    {item.label}
                  </NavLink>
                </li>
              ))}
              <li className="nav-item dropdown" ref={refCadastros}>
                <button
                  type="button"
                  className={`nav-link dropdown-toggle ${emCadastros ? "active" : ""}`}
                  aria-expanded={cadastrosAberto}
                  onClick={() => setCadastrosAberto(!cadastrosAberto)}
                >
                  Cadastros <i className="bi bi-chevron-down" aria-hidden="true" />
                </button>
                <ul className={`dropdown-menu ${cadastrosAberto ? "show" : ""}`}>
                  {cadastros.map((item) => (
                    <li key={item.to}>
                      <NavLink to={item.to} className="dropdown-item">
                        {item.label}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </li>
            </ul>
          </div>

          <div className="ms-auto d-flex align-items-center gap-2">
            <Button
              label={tema === "escuro" ? "Ativar modo claro" : "Ativar modo escuro"}
              icon={tema === "escuro" ? "sun" : "moon-stars"}
              variant="light"
              iconOnly
              onClick={alternar}
            />
            <Button label="Alugar agora" variant="warning" className="d-none d-sm-inline-flex" onClick={() => navigate("/locacoes/nova")} />
            <button
              type="button"
              className="navbar-toggler btn btn-light btn-icon"
              aria-controls="menu-principal"
              aria-expanded={aberto}
              aria-label={aberto ? "Fechar menu" : "Abrir menu"}
              title={aberto ? "Fechar menu" : "Abrir menu"}
              onClick={() => setAberto(!aberto)}
            >
              <i className={`bi bi-${aberto ? "x-lg" : "list"}`} aria-hidden="true" />
            </button>
          </div>
        </div>
      </nav>
    </header>
  );
}
