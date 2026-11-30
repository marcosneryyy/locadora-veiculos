import { useState } from "react";
import type { FotoFicha } from "../models/FichaTecnica";

interface FotoDetalheProps {
  /** Foto real do detalhe. Sem ela (ou se falhar), mostra a imagem do carro. */
  foto?: FotoFicha;
  /** Imagem do carro sem fundo, usada como reserva. */
  imagem?: string;
  /** Ponto do carro em que o "zoom" da imagem de reserva foca, em CSS. */
  foco?: string;
}

/** Conteúdo da moldura dos capítulos: foto real com crédito ou, na falta dela, o carro. */
export function FotoDetalhe({ foto, imagem, foco }: FotoDetalheProps) {
  const [urlComErro, setUrlComErro] = useState("");
  const [urlCarregada, setUrlCarregada] = useState("");

  if (!foto || foto.url === urlComErro) return imagem ? <img src={imagem} alt="" loading="lazy" style={{ transformOrigin: foco }} /> : null;

  return (
    <>
      <img
        className={`foto-real ${urlCarregada === foto.url ? "carregada" : ""}`}
        src={foto.url}
        onLoad={() => setUrlCarregada(foto.url)}
        alt={foto.legenda}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        style={{ objectPosition: foto.posicao }}
        onError={() => setUrlComErro(foto.url)}
      />
      <p className="foto-credito">
        <span>{foto.legenda}</span>
        <a href={foto.fonte} target="_blank" rel="noreferrer">
          Foto: {foto.autor}
        </a>
        {foto.licencaUrl ? (
          <a href={foto.licencaUrl} target="_blank" rel="noreferrer">
            {foto.licenca}
          </a>
        ) : (
          <span>{foto.licenca}</span>
        )}
      </p>
    </>
  );
}
