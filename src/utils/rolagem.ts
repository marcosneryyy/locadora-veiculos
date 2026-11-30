/**
 * Motor de animações guiadas pela rolagem.
 *
 * Cada elemento registrado recebe a variável CSS --p (0 → 1), que diz quanto
 * da "cena" já foi percorrido. O CSS usa --p em transform/opacity, então a
 * animação acompanha o dedo/mouse do usuário sem re-renderizar o React.
 *
 * Fluidez:
 * - a roda do mouse rola "aos saltos" (100 px por clique). Para a animação não
 *   pular junto, --p não vai direto ao valor da rolagem: ele persegue esse
 *   valor com uma suavização exponencial (como um amortecedor), quadro a quadro;
 * - cada quadro primeiro LÊ todas as posições e só depois ESCREVE as variáveis,
 *   evitando que o navegador recalcule o layout várias vezes no mesmo quadro;
 * - o laço de requestAnimationFrame só roda enquanto alguma cena está se
 *   movendo e para sozinho quando tudo assenta;
 * - só escreve no DOM quando o valor muda.
 *
 * Modos:
 * - "fixo": a cena fica presa na tela (position: sticky) enquanto o trilho
 *   rola; --p vai de 0 (início do trilho) a 1 (fim do trilho);
 * - "passagem": --p vai de 0 (elemento entrando por baixo) a 1 (saindo por cima).
 *
 * Com "reduzir movimento" ativado no sistema, --p fica parado num valor fixo
 * (o estado em que a cena é legível) e nada se mexe com a rolagem.
 */

export type ModoRolagem = "fixo" | "passagem";

interface Item {
  modo: ModoRolagem;
  reduzido: number;
  /** Valor exibido (suavizado). */
  atual: number;
  /** Valor que a rolagem pede neste momento. */
  alvo: number;
  /** Ainda não recebeu nenhum valor (o primeiro é aplicado sem suavizar). */
  novo: boolean;
  ultimo: string;
  /** A cena está mesmo presa na tela? (no celular o CSS solta algumas) */
  presa: boolean;
}

/** Tempo de resposta da suavização, em ms (maior = mais "macio"). */
const SUAVIZACAO = 120;
const PARADO = 0.0003;

const itens = new Map<HTMLElement, Item>();
let quadro = 0;
let ultimoTempo = 0;
let ligado = false;
let alturaTopo = 0;

const consultaMovimento = typeof window !== "undefined" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

function medirLayout(): void {
  const raiz = document.documentElement;
  raiz.style.setProperty("--vw", `${raiz.clientWidth / 100}px`);
  alturaTopo = document.querySelector<HTMLElement>(".topo")?.offsetHeight ?? 0;
  raiz.style.setProperty("--altura-topo", `${alturaTopo}px`);
  itens.forEach((item, el) => {
    const filho = el.firstElementChild;
    item.presa = item.modo === "fixo" && !!filho && getComputedStyle(filho).position === "sticky";
  });
}

/** Fase de leitura: calcula o alvo de cada cena a partir da posição na tela. */
function lerAlvos(): void {
  const vh = window.innerHeight;
  const semMovimento = consultaMovimento?.matches ?? false;

  itens.forEach((item, el) => {
    let p = item.reduzido;
    if (!semMovimento) {
      const r = el.getBoundingClientRect();
      if (item.presa) {
        const percurso = r.height - (vh - alturaTopo);
        p = percurso > 1 ? (alturaTopo - r.top) / percurso : 1;
      } else if (item.modo === "fixo") {
        // cena solta (ex.: no celular): anima enquanto o topo sobe de 85% para 25% da tela
        p = (vh * 0.85 - r.top) / (vh * 0.6);
      } else {
        p = (vh - r.top) / (vh + r.height);
      }
      p = Math.min(1, Math.max(0, p));
    }
    item.alvo = p;
    if (item.novo || semMovimento) {
      item.atual = p;
      item.novo = false;
    }
  });
}

function passo(tempo: number): void {
  quadro = 0;
  const dt = ultimoTempo ? Math.min(64, tempo - ultimoTempo) : 16;
  ultimoTempo = tempo;
  const k = 1 - Math.exp(-dt / SUAVIZACAO);

  lerAlvos();

  // fase de escrita
  let movendo = false;
  itens.forEach((item, el) => {
    const diferenca = item.alvo - item.atual;
    if (Math.abs(diferenca) < PARADO) item.atual = item.alvo;
    else {
      item.atual += diferenca * k;
      movendo = true;
    }
    const valor = item.atual.toFixed(4);
    if (valor !== item.ultimo) {
      item.ultimo = valor;
      el.style.setProperty("--p", valor);
    }
  });

  if (movendo) quadro = requestAnimationFrame(passo);
  else ultimoTempo = 0;
}

function agendar(): void {
  if (quadro) return;
  quadro = requestAnimationFrame(passo);
}

function aoRedimensionar(): void {
  medirLayout();
  agendar();
}

function ligar(): void {
  if (ligado) return;
  ligado = true;
  medirLayout();
  window.addEventListener("scroll", agendar, { passive: true });
  window.addEventListener("resize", aoRedimensionar);
  consultaMovimento?.addEventListener("change", aoRedimensionar);
}

/** Passa a atualizar --p no elemento. Devolve a função que para de observar. */
export function observarRolagem(el: HTMLElement, modo: ModoRolagem, reduzido: number): () => void {
  ligar();
  itens.set(el, { modo, reduzido, atual: 0, alvo: 0, novo: true, ultimo: "", presa: false });
  medirLayout();
  agendar();
  return () => {
    itens.delete(el);
  };
}

/** Força um novo cálculo (ex.: depois que o conteúdo mudou de tamanho). */
export function recalcularRolagem(): void {
  medirLayout();
  agendar();
}
