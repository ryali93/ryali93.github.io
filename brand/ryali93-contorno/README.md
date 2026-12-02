# ryali93 · Contorno, segunda entrada

[Ver y repetir la animación](contorno.html) · [Ver el logo estático](comparativa.png)

El marco se dibuja en 820 ms y el monograma `ry` entra suavemente. El fragmento de la cola se desliza bajo la `r` y el detalle plateado de la esquina aparece con una escala breve en claro. La firma `ryali93` aparece carácter por carácter y el cursor se oculta al terminar, en aproximadamente 1,6 segundos.

## Archivos recomendados

- `exports/contorno/firma-animado-auto.svg`: firma completa, con esquema de color automático.
- `firma-animado-claro.svg` y `firma-animado-oscuro.svg`: para un selector de tema propio.
- `monograma-animado-*.svg`: solo el marco y el símbolo, sin texto.
- `firma-*.svg`, `monograma-*.svg` y los PNG transparentes: versiones estáticas para documentos, favicon y avatar. Los PNG del monograma se incluyen en 16, 32, 64 y 512 px.

El SVG contiene únicamente contornos y CSS. Con movimiento reducido, toda la firma se ve de inmediato y el cursor no aparece. La cabecera del sitio usa este SVG y permite repetir la animación al pasar el puntero o al enfocarla con el teclado.

Regenera esta versión desde el repositorio con `node scripts/export-ryali93-finals.mjs --contorno-v2` (usa Sharp y el extractor de contornos con Python/FontTools).
