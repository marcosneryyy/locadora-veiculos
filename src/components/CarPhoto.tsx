import { useState } from "react";

interface CarPhotoProps {
  src?: string;
  alt: string;
  /** Proporção da moldura, ex.: "16/10" */
  ratio?: string;
  className?: string;
}

/** Foto do carro com moldura fixa; se não houver imagem (ou falhar), mostra um ícone. */
export function CarPhoto({ src, alt, ratio = "16/10", className = "" }: CarPhotoProps) {
  const [erro, setErro] = useState(false);
  const temImagem = !!src && !erro;

  return (
    <div className={`foto-carro ${className}`} style={{ aspectRatio: ratio }}>
      {temImagem ? (
        <img src={src} alt={alt} loading="lazy" referrerPolicy="no-referrer" onError={() => setErro(true)} />
      ) : (
        <i className="bi bi-car-front" aria-label={alt} />
      )}
    </div>
  );
}
