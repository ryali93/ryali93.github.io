# ryali93 · Finalistas

Abre [finalistas.html](finalistas.html) para ver y repetir la entrada de cada diseño, o la [lámina estática](comparativa.png) para comparar la firma a 120 px y los símbolos a 16, 32 y 64 px.

- **Contorno**: el marco abierto de Interlínea con el `ry` inclinado de Sesgo libre. La firma más fiel a la combinación.
- **Esquinas**: dos esquinas enfrentadas con un monograma más grande. Alternativa para un favicon pequeño.
- **Margen**: un marco en L y una firma de serifa con el `93` elevado.

En claro se conserva la pareja de Folio: ultramar `#18128F` y plata `#BFCBDF`. En oscuro se usa el blanco frío de Interlínea, `#F7F9FF`, sin el punto plateado. El fondo azul tinta `#0C1222` es solo para la vista previa; los entregables son transparentes.

## Qué archivo usar

- **Cabecera web**: `firma-animado-auto.svg` contiene sus propios estilos y adapta el color al esquema de fondo. La entrada dura medio segundo, no se repite y se desactiva con `prefers-reduced-motion`.
- **Tema manual**: cuando el sitio tenga su propio selector, puedes elegir `firma-animado-claro.svg` o `firma-animado-oscuro.svg` según el tema activo. Para un SVG en línea, el archivo auto permite fijar el atributo `data-look` a `claro` u `oscuro`.
- **Favicon y avatar**: usa el `monograma-*.svg` estático o los PNG transparentes a 16, 32, 64 y 512 px. No recomiendo animar el favicon.

También se incluyen monogramas animados, firmas estáticas y PNG de firma de 120 y 960 px. Ningún SVG depende de una fuente ni de un script externo. El logo del sitio no se ha cambiado.

Desde el repositorio puedes regenerar los archivos con `node scripts/export-ryali93-finals.mjs` (Python con FontTools, fuentes locales de Windows y Sharp).
