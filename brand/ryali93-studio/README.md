# ryali93 · Sello y firma

Abre [comparar.html](comparar.html) para combinar seis monogramas, seis firmas y cuatro paletas. Puedes limitar la vista a fondo claro u oscuro y descargar el SVG **de la combinación que estás viendo**. La [lámina](comparativa.png) incluye la firma a 120 px y los monogramas a 16, 32 y 64 px (abre al 100 %).

| Propuesta | Firma inicial |
| --- | --- |
| Sello sesgado: r e y inclinadas recortadas en un cuadrado | Compacta |
| Folio: r e y con más curva y una esquina recortada | Editorial, con serifa y el `93` elevado |
| Sesgo libre: la inclinación sin marco | Itálica |
| Cinta: trazo suave y continuo | Humanista |
| Nodo: dos iniciales angulares con un acento cuadrado | Monoespaciada, con el `93` elevado |
| Interlínea: marco abierto | Humanista de corte |

Paletas: índigo `#2111D8` con hielo `#78E7FF`, imperial `#2615E8` con jade frío `#68E8C0`, ultramar `#18128F` con plata `#BFCBDF` e índigo sin segundo color. En oscuro, los sellos conservan su azul profundo y muestran las iniciales en blanco; las firmas pasan a blanco sobre fondo azul tinta.

Las carpetas de `exports/` incluyen las combinaciones originales como SVG de contornos (no necesitan fuentes) y PNG transparentes, en color claro/oscuro y monocromo tinta/blanco. Para exportar una mezcla distinta, usa el comparador. El retrato y la marca actual del sitio no se cambiaron.

Para regenerar el kit desde el repositorio: `node scripts/export-ryali93-studio.mjs` (requiere Python con FontTools, las familias locales de Windows y Sharp). No se distribuyen archivos de fuentes.
