import { useState } from "react";

interface Props {
  src: string;
  alt: string;
}

// Si la imagen no carga muestra un recuadro en lugar del ícono roto
const AssetImage = ({ src, alt }: Props) => {
  const [failedSrc, setFailedSrc] = useState("");

  if (failedSrc === src) return <div className="asset-image no-image">Sin imagen</div>;

  return (
    <img
      className="asset-image"
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailedSrc(src)}
    />
  );
};

export default AssetImage;
