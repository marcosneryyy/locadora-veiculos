import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { Navbar } from "./components/Navbar";
import { Rodape } from "./components/Rodape";
import { FundoAnimado } from "./components/FundoAnimado";
import { Home } from "./pages/Home";
import { NaoEncontrada } from "./pages/NaoEncontrada";
import { MarcaList } from "./pages/marcas/MarcaList";
import { MarcaForm } from "./pages/marcas/MarcaForm";
import { CategoriaList } from "./pages/categorias/CategoriaList";
import { CategoriaForm } from "./pages/categorias/CategoriaForm";
import { ModeloList } from "./pages/modelos/ModeloList";
import { ModeloForm } from "./pages/modelos/ModeloForm";
import { VeiculoList } from "./pages/veiculos/VeiculoList";
import { VeiculoForm } from "./pages/veiculos/VeiculoForm";
import { VeiculoDetalhe } from "./pages/veiculos/VeiculoDetalhe";
import { ManutencaoList } from "./pages/manutencoes/ManutencaoList";
import { ManutencaoForm } from "./pages/manutencoes/ManutencaoForm";
import { ClienteList } from "./pages/clientes/ClienteList";
import { ClienteForm } from "./pages/clientes/ClienteForm";
import { LocacaoList } from "./pages/locacoes/LocacaoList";
import { LocacaoForm } from "./pages/locacoes/LocacaoForm";
import { LocacaoDetalhe } from "./pages/locacoes/LocacaoDetalhe";
import { DevolucaoForm } from "./pages/locacoes/DevolucaoForm";

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  // o início e a página de cada carro já têm os próprios fundos
  const cinematografica = pathname === "/" || /^\/veiculos\/(?!novo$)[^/]+$/.test(pathname);

  return (
    <div className="app">
      {!cinematografica && <FundoAnimado tipos={["luzes"]} fixo />}
      <Navbar />
      <main className="conteudo container-site">
        <div className="conteudo-interno" key={pathname}>
          <Routes>
            <Route path="/" element={<Home />} />

            <Route path="/marcas" element={<MarcaList />} />
            <Route path="/marcas/nova" element={<MarcaForm />} />
            <Route path="/marcas/:id/editar" element={<MarcaForm />} />

            <Route path="/categorias" element={<CategoriaList />} />
            <Route path="/categorias/nova" element={<CategoriaForm />} />
            <Route path="/categorias/:id/editar" element={<CategoriaForm />} />

            <Route path="/modelos" element={<ModeloList />} />
            <Route path="/modelos/novo" element={<ModeloForm />} />
            <Route path="/modelos/:id/editar" element={<ModeloForm />} />

            <Route path="/veiculos" element={<VeiculoList />} />
            <Route path="/veiculos/novo" element={<VeiculoForm />} />
            <Route path="/veiculos/:id" element={<VeiculoDetalhe />} />
            <Route path="/veiculos/:id/editar" element={<VeiculoForm />} />

            <Route path="/manutencoes" element={<ManutencaoList />} />
            <Route path="/manutencoes/nova" element={<ManutencaoForm />} />
            <Route path="/manutencoes/:id/editar" element={<ManutencaoForm />} />

            <Route path="/clientes" element={<ClienteList />} />
            <Route path="/clientes/novo" element={<ClienteForm />} />
            <Route path="/clientes/:id/editar" element={<ClienteForm />} />

            <Route path="/locacoes" element={<LocacaoList />} />
            <Route path="/locacoes/nova" element={<LocacaoForm />} />
            <Route path="/locacoes/:id" element={<LocacaoDetalhe />} />
            <Route path="/locacoes/:id/devolucao" element={<DevolucaoForm />} />

            <Route path="*" element={<NaoEncontrada />} />
          </Routes>
        </div>
      </main>
      <Rodape />
    </div>
  );
}
