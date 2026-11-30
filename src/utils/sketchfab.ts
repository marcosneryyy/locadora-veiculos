/**
 * Tipos e carregamento da API oficial de visualização do Sketchfab
 * (https://sketchfab.com/developers/viewer). Só o que o sistema usa está tipado.
 */

export interface SketchfabApi {
  start: (callback?: () => void) => void;
  stop: (callback?: () => void) => void;
  addEventListener: (evento: "viewerready", callback: () => void) => void;
  setPostProcessing: (opcoes: { enable: boolean }, callback?: () => void) => void;
  setBackground: (opcoes: { transparent: boolean }, callback?: () => void) => void;
  getCameraLookAt: (callback: (erro: unknown, camera: { position: number[]; target: number[] }) => void) => void;
  setCameraLookAt: (posicao: number[], alvo: number[], duracao: number, callback?: () => void) => void;
}

const semMovimento = (): boolean => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Distância usada em modelos que não foram medidos (folgada, para não cortar o carro). */
const DISTANCIA_PADRAO = 2.4;
/** Quanto da largura o carro pode ocupar no ponto mais largo do giro. */
const OCUPACAO = 0.9;

/**
 * Prepara a cena para ficar "solta" na página:
 * 1. desliga o pós-processamento (vinheta que desenha um quadrado em volta);
 * 2. força o fundo transparente;
 * 3. calcula o recuo da câmera para o carro caber inteiro durante todo o giro
 *    (de lado ele ocupa até 40% mais largura que na vista inicial). Cada modelo
 *    tem a sua `distancia`, medida em uma moldura quadrada; quanto mais larga a
 *    moldura, menos a câmera precisa recuar;
 * 4. entrada cinematográfica: a câmera começa longe e um pouco mais alta e
 *    desliza até a posição final.
 */
export function prepararCena(api: SketchfabApi, iframe: HTMLIFrameElement, distancia: number | undefined, pronto: () => void): void {
  const proporcao = iframe.clientWidth / Math.max(1, iframe.clientHeight);
  const recuo = Math.max(1, (distancia ?? DISTANCIA_PADRAO) / (OCUPACAO * Math.max(0.5, proporcao)));

  api.setPostProcessing({ enable: false }, () =>
    api.setBackground({ transparent: true }, () =>
      api.getCameraLookAt((erro, camera) => {
        if (erro || !camera) return pronto();
        const { position: p, target: t } = camera;
        const final = [0, 1, 2].map((i) => t[i] + (p[i] - t[i]) * recuo);
        if (semMovimento()) return api.setCameraLookAt(final, t, 0, pronto);

        const inicio = [0, 1, 2].map((i) => t[i] + (p[i] - t[i]) * recuo * 1.9);
        inicio[2] += Math.abs(p[2] - t[2]) * 0.6 + 0.5; // começa um pouco mais alta
        api.setCameraLookAt(inicio, t, 0, () => {
          pronto();
          window.setTimeout(() => api.setCameraLookAt(final, t, 2.2), 120);
        });
      }),
    ),
  );
}

export interface SketchfabInitOptions {
  success: (api: SketchfabApi) => void;
  error?: () => void;
  [parametro: string]: unknown;
}

export interface SketchfabClient {
  init: (uid: string, opcoes: SketchfabInitOptions) => void;
}

declare global {
  interface Window {
    Sketchfab?: new (iframe: HTMLIFrameElement) => SketchfabClient;
  }
}

const URL_API = "https://static.sketchfab.com/api/sketchfab-viewer-1.12.1.js";
let carregando: Promise<void> | null = null;

/** Carrega o script da API uma única vez para toda a aplicação. */
export function carregarApiSketchfab(): Promise<void> {
  if (window.Sketchfab) return Promise.resolve();
  carregando ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = URL_API;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      carregando = null;
      reject(new Error("Não foi possível carregar o visualizador 3D."));
    };
    document.head.appendChild(script);
  });
  return carregando;
}

/**
 * Parâmetros de desempenho e aparência usados em todos os visualizadores:
 * fundo transparente, sem interface extra, sem animação de câmera inicial
 * e texturas limitadas a 1024 px (bem mais leve).
 */
export const opcoesPadrao: Record<string, number> = {
  autostart: 1,
  preload: 1,
  transparent: 1,
  camera: 0,
  max_texture_size: 1024,
  scrollwheel: 0,
  dnt: 1,
  ui_infos: 0,
  ui_controls: 0,
  ui_stop: 0,
  ui_hint: 0,
  ui_watermark: 0,
  ui_watermark_link: 0,
  ui_inspector: 0,
  ui_settings: 0,
  ui_help: 0,
  ui_vr: 0,
  ui_ar: 0,
  ui_fullscreen: 0,
  ui_annotations: 0,
  ui_loading: 0,
  ui_start: 0,
};
