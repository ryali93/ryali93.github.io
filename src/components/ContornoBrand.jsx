import { useState } from "react";
import contorno from "../../brand/ryali93-contorno/exports/contorno/firma-animado-auto.svg?raw";

const marks = {
  light: { __html: contorno.replace('data-look="auto"', 'data-look="claro"') },
  dark: { __html: contorno.replace('data-look="auto"', 'data-look="oscuro"') },
};

export default function ContornoBrand({ language, theme }) {
  const [replayId, setReplayId] = useState(0);

  function replay() {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setReplayId((id) => id + 1);
    }
  }

  return (
    <a
      className="brand"
      href="#top"
      aria-label={language === "es" ? "Ir al inicio" : "Go to home"}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse" || event.pointerType === "pen") replay();
      }}
      onFocus={(event) => {
        if (event.currentTarget.matches(":focus-visible")) replay();
      }}
    >
      <span
        key={replayId}
        className="brand-wordmark"
        aria-hidden="true"
        dangerouslySetInnerHTML={marks[theme]}
      />
    </a>
  );
}
