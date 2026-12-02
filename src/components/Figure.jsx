import { useRef, useState } from "react";
import { ImageOff, Maximize2, X } from "lucide-react";
import { assetUrl, localized } from "../utils/blogContent.js";

export default function Figure({
  src,
  alt = "",
  caption,
  credit,
  creditUrl,
  license,
  language = "en",
  eager = false,
}) {
  const dialog = useRef(null);
  const [failed, setFailed] = useState(false);
  const url = assetUrl(src, import.meta.env.BASE_URL);
  const es = language === "es";
  const creditText = localized(credit, language);
  return (
    <figure className="article-figure">
      {failed ? (
        <div className="figure-unavailable">
          <ImageOff size={25} />
          <span>{alt}</span>
        </div>
      ) : (
        <button
          className="figure-expand"
          type="button"
          title={es ? "Ampliar figura" : "Enlarge figure"}
          aria-label={`${es ? "Ampliar" : "Enlarge"}: ${alt}`}
          onClick={() => dialog.current?.showModal()}
        >
          <img
            src={url}
            alt={alt}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            onError={() => setFailed(true)}
          />
          <Maximize2 size={17} />
        </button>
      )}
      {(caption || creditText) && (
        <figcaption>
          {localized(caption, language)}
          {creditText && (
            <span className="figure-credit">
              {creditUrl ? (
                <a href={creditUrl} target="_blank" rel="noreferrer">
                  {creditText}
                </a>
              ) : (
                creditText
              )}
              {license && ` · ${license}`}
            </span>
          )}
        </figcaption>
      )}
      <dialog
        className="figure-dialog"
        ref={dialog}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <button
          className="figure-close"
          type="button"
          aria-label={es ? "Cerrar figura" : "Close figure"}
          title={es ? "Cerrar figura" : "Close figure"}
          onClick={() => dialog.current?.close()}
        >
          <X size={22} />
        </button>
        <img src={url} alt={alt} loading="lazy" />
        {caption && <p>{localized(caption, language)}</p>}
      </dialog>
    </figure>
  );
}
