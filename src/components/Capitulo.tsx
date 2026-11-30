import type { CSSProperties } from "react";
import type { Destaque } from "../models/FichaTecnica";
import { Cena } from "./Cena";

interface CapituloProps {
  numero: number;
  titulo: string;
  frase: string;
  icone: string;
  itens: Destaque[];
  imagem?: string;
  /** Ponto do carro em que o "zoom" foca, em CSS (ex.: "30% 60%"). */
  foco?: string;
  /** Imagem à direita (padrão) ou à esquerda. */
  invertido?: boolean;
}

/**
 * Capítulo da apresentação do modelo (tecnologia, design, conforto...).
 * Fica preso na tela enquanto a rolagem aproxima a câmera de um detalhe do carro
 * e revela os destaques um a um.
 */
export function Capitulo({ numero, titulo, frase, icone, itens, imagem, foco = "50% 55%", invertido = false }: CapituloProps) {
  return (
    <Cena altura={1.7} fundo={["luzes", "poeira"]} className={`cena-escura capitulo ${invertido ? "invertido" : ""}`} rotulo={titulo}>
      <div className="container-site capitulo-grade">
        <div className="capitulo-texto">
          <span className="capitulo-numero">{String(numero).padStart(2, "0")}</span>
          <h2>
            <i className={`bi bi-${icone}`} aria-hidden="true" /> {titulo}
          </h2>
          <p className="capitulo-frase">{frase}</p>
          <ul className="capitulo-itens">
            {itens.map((item, i) => (
              <li key={item.titulo} style={{ "--i": i } as CSSProperties}>
                <strong>{item.titulo}</strong>
                <span>{item.texto}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="capitulo-imagem" aria-hidden="true">
          {imagem && <img src={imagem} alt="" loading="lazy" style={{ transformOrigin: foco }} />}
          <span className="capitulo-mira" />
        </div>
      </div>
    </Cena>
  );
}
