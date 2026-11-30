import { useNavigate } from "react-router-dom";
import { Button } from "../components/Button";

export function NaoEncontrada() {
  const navigate = useNavigate();
  return (
    <div className="estado-vazio py-5">
      <i className="bi bi-signpost-split" aria-hidden="true" />
      <h1 className="h4">Página não encontrada</h1>
      <p>O endereço acessado não existe.</p>
      <Button label="Voltar ao painel" icon="house" onClick={() => navigate("/")} />
    </div>
  );
}
