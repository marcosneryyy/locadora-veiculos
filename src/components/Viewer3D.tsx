import { useEffect, useRef, useState } from "react";
import { CarPhoto } from "./CarPhoto";
import { carregarApiSketchfab, opcoesPadrao, prepararCena } from "../utils/sketchfab";

interface Viewer3DProps {
  /** Id do modelo no Sketchfab. Sem ele, mostra a imagem do carro. */
  modeloId?: string;
  /** Distância de câmera medida para este modelo (ver prepararCena). */
  distancia?: number;
  titulo: string;
  credito?: string;
  /** Imagem (render) mostrada enquanto o 3D carrega, ou se não houver 3D. */
  imagem?: string;
  ratio?: string;
  className?: string;
  /** Gira o carro sozinho devagar. */
  girar?: boolean;
}

type Estado = "aguardando" | "carregando" | "pronto" | "erro";

/**
 * Visualizador 3D interativo (API oficial do Sketchfab), com fundo transparente.
 * Otimizações: só carrega perto da tela e com a rolagem parada, renderiza a 70% da resolução,
 * com texturas limitadas, e a câmera se ajusta ao tamanho de cada carro.
 */
export function Viewer3D({ modeloId, distancia, titulo, credito, imagem, ratio = "16/10", className = "", girar = true }: Viewer3DProps) {
  const palcoRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [visivel, setVisivel] = useState(false);
  const [ativado, setAtivado] = useState(false);
  const [estado, setEstado] = useState<Estado>("aguardando");

  // só começa a carregar quando o visualizador entra na tela
  useEffect(() => {
    const palco = palcoRef.current;
    if (!palco || !modeloId) return;
    const observador = new IntersectionObserver(([entrada]) => setVisivel(entrada.isIntersecting), { rootMargin: "200px" });
    observador.observe(palco);
    return () => observador.disconnect();
  }, [modeloId]);

  // Carregar o 3D (baixar o modelo, montar a cena, enviar texturas para a placa
  // de vídeo) pesa. Por isso ele só começa quando o visualizador está perto da
  // tela E a página parou de rolar por um instante — nunca no meio de uma
  // animação de rolagem. Depois de ativado, continua ativado.
  useEffect(() => {
    if (!visivel || ativado) return;
    let espera = 0;
    const reiniciar = () => {
      window.clearTimeout(espera);
      espera = window.setTimeout(() => setAtivado(true), 350);
    };
    reiniciar();
    window.addEventListener("scroll", reiniciar, { passive: true });
    return () => {
      window.clearTimeout(espera);
      window.removeEventListener("scroll", reiniciar);
    };
  }, [visivel, ativado]);

  // inicia o visualizador uma única vez
  useEffect(() => {
    if (!ativado || !modeloId) return;
    let cancelado = false;
    setEstado("carregando");
    carregarApiSketchfab()
      .then(() => {
        const Sketchfab = window.Sketchfab;
        const iframe = iframeRef.current;
        if (cancelado || !Sketchfab || !iframe) return;
        new Sketchfab(iframe).init(modeloId, {
          ...opcoesPadrao,
          autospin: girar ? 0.12 : 0,
          success: (api) => {
            api.start();
            api.addEventListener("viewerready", () => prepararCena(api, iframe, distancia, () => !cancelado && setEstado("pronto")));
          },
          error: () => !cancelado && setEstado("erro"),
        });
      })
      .catch(() => !cancelado && setEstado("erro"));
    return () => {
      cancelado = true;
    };
  }, [ativado, modeloId, distancia, girar]);

  // Fora da tela não é preciso pausar: os navegadores já reduzem a renderização
  // de iframes de outro domínio que não estão visíveis. (Pausar com api.stop()
  // fazia o Sketchfab voltar com o botão "play" e a câmera inicial.)

  if (!modeloId) return <CarPhoto src={imagem} alt={titulo} ratio={ratio} className={className} />;

  return (
    <figure className={`visor-3d ${className}`}>
      <div ref={palcoRef} className={`visor-3d-palco ${estado === "pronto" ? "pronto" : ""}`} style={{ aspectRatio: ratio }}>
        {estado !== "pronto" && (
          <div className="visor-3d-espera">
            {imagem && <img src={imagem} alt="" />}
            {estado === "erro" ? (
              <span className="visor-3d-aviso">Não foi possível carregar o 3D</span>
            ) : (
              <span className="visor-3d-aviso">
                <span className="spinner-border spinner-border-sm" aria-hidden="true" /> Preparando o modelo 3D…
              </span>
            )}
          </div>
        )}
        <iframe ref={iframeRef} title={`Modelo 3D — ${titulo}`} allow="autoplay; fullscreen; xr-spatial-tracking" />
      </div>
      <figcaption>
        <span>
          <i className="bi bi-arrows-move me-1" aria-hidden="true" />
          Arraste para girar o carro
        </span>
        {credito && (
          <a href={`https://sketchfab.com/3d-models/${modeloId}`} target="_blank" rel="noreferrer">
            Modelo 3D: {credito}
          </a>
        )}
      </figcaption>
    </figure>
  );
}
