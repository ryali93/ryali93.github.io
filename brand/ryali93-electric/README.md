# ryali93 · Azul eléctrico

Abre [comparar.html](comparar.html) para intercambiar el acento entre las seis formas y verlas en claro, oscuro o monocromo. La [comparativa PNG](comparativa.png), al 100 %, muestra cada firma a 120 px y cada símbolo a 16, 32 y 64 px.

| Propuesta | Acento | Idea |
| --- | --- | --- |
| Disco | Lima `#DAFFA5` | Barrido orbital; el más fácil de distinguir en pequeño. |
| Muestreo | Coral `#FF9573` | Tres celdas en diagonal, con un acento cálido. |
| Franja | Menta `#67E6D1` | Dos pasadas de captura desplazadas. |
| Ligadura ry | Lavanda `#D4B8FF` | Iniciales compartiendo trazo; la dirección más personal. |
| Apertura | Albaricoque `#FFCA8C` | Dos arcos que encuadran un espacio, en referencia a la óptica. |
| Relieve | Acero `#B0C4D8` | Perfil escalonado de un mapa ráster. |

El azul principal `#0040FF` procede de **Blue 23** y su adaptación a fondo oscuro `#5686FF`, de **Blue 12**. Los acentos toman muestras de **Blue and Brown 4**, **Blue and Brown 5**, **Blue 22** y **Beaded Pastel** del [catálogo de Esri](https://developers.arcgis.com/javascript/latest/visualization/symbols-color-ramps/esri-color-ramps/). Las seis parejas son combinaciones de esta propuesta, no rampas oficiales completas.

Cada carpeta de `exports/` contiene la marca horizontal `ryali93` y el símbolo cuadrado. Los SVG tienen contornos editables y no dependen de fuentes. Los PNG son transparentes: firma de 120 y 960 px, símbolo de 16, 32, 64 y 512 px. Usa `color` en fondo claro, `dark` en oscuro, `mono` para tinta y `reverse` para blanco. El selector de la comparativa es una prueba visual; los enlaces de descarga conservan los colores originales.

La exploración de ImageGen integrado está en `exploracion.png`, con su [prompt](prompt.md). Los archivos finales se redibujaron en SVG y se pueden regenerar desde el repositorio con `node scripts/export-ryali93-electric.mjs`. No se cambió el logo del sitio.
