# Identidad visual de Roy Yali Samaniego

Abre `comparativa.png` al 100 % para comparar las pruebas de favicon a 16, 32 y 64 px y la firma a 120 px de ancho.

| Dirección | Idea | Carpeta |
| --- | --- | --- |
| Firma editorial | `93` como índice cartográfico, con un símbolo numérico subrayado | `exports/editorial/` |
| Monograma RY | Iniciales con una separación que remite a una curva de nivel | `exports/monogram/` |
| Punto geodésico | Retícula asimétrica con un punto separado | `exports/geodetic/` |

**Recomendación:** punto geodésico. Sus dos travesaños desiguales y el punto aislado siguen diferenciándose a 16 px, incluso en monocromo.

Cada carpeta contiene la firma horizontal y el símbolo cuadrado en **color** (petróleo `#17625A` y cobre `#8A412A`), **monocromo** y **blanco invertido**. Los SVG contienen geometría editable sin fuentes ni imágenes incrustadas. Los PNG son transparentes:

- `horizontal-<variante>.png`: firma a 960 px de ancho.
- `horizontal-<variante>-120.png`: prueba para cabeceras compactas.
- `symbol-<variante>-512.png`: avatar.
- `symbol-<variante>-{16,32,64}.png`: favicons y pruebas.

Para el tema claro, usa `color` o `mono`. Para el oscuro, usa `reverse`. Las exploraciones originales de ImageGen están en `concepts/` y sus instrucciones exactas, en `prompts.md`. Para producción usa `exports/`.

En el repositorio, regenera los archivos desde la raíz con `node scripts/export-ryali93-identity.mjs`. La identidad actual del sitio no se ha cambiado.
