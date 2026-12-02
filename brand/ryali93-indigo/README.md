# ryali93 · Estudios de ligadura

Abre [comparar.html](comparar.html) para probar cualquiera de las cinco paletas en todos los monogramas. También puedes ver la [lámina PNG](comparativa.png) al 100 % para comparar la firma a 120 px y el símbolo a 16, 32 y 64 px.

| Monograma | Azul de la versión clara | Acento |
| --- | --- | --- |
| Sesgo | Imperial `#2000D8` | Hielo `#7DE7FF` |
| Continua | Índigo `#2B00F0` | Azafrán `#FFD24A` |
| Módulo | Orcela `#3900CB` | Rosa eléctrico `#FF65B6` |
| Enlace | Ultramar `#170099` | Kiwi `#BDF94A` |
| Sello | Medianoche `#160069` | Mandarina `#FF9051` |

Estos nombres describen las direcciones de color de esta ronda. Para fondo oscuro se ha aclarado el azul conservando su matiz. Las versiones monocromas también están disponibles.

Para el sitio, mi primera prueba es **Sesgo con la paleta Índigo + azafrán**. El gesto inclinado enlaza las letras y el azafrán queda limitado a una pequeña marca. Para avatar, la versión **Sello** conserva un contorno cuadrado y un recorte legible.

En `exports/<nombre>/` cada propuesta tiene SVG editables sin dependencias tipográficas y PNG transparentes. Se entregan la firma horizontal (120 y 960 px) y el monograma (16, 32, 64 y 512 px) para claro, oscuro, tinta y blanco. Los archivos descargables conservan la pareja original de la lámina; el selector permite comparar mezclas.

Las cinco variantes se dibujaron en vector. Para regenerar el kit desde el repositorio: `node scripts/export-ryali93-indigo.mjs`. No se sustituyó el logo del sitio.
