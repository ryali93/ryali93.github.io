# Consultorías y notas derivadas

## SERNANP: coberturas de la tierra

**Nota principal:** el entregable 3 documenta la línea base de 2023 para 13 ANP y sus zonas de amortiguamiento. Para el blog interesa mostrar cómo una serie mensual se convierte en un producto cartográfico revisado, sin confundir resolución con exactitud ni la moda anual con un mapa de cambios.

- **Ya en el borrador:** tabla conjunta con las 13 áreas y barras de composición calculadas de los cuadros mensuales EMF. Un control común alterna entre interior e interior con amortiguamiento; cada fila abre la lámina anual y una tabla de enero a diciembre. Zárate y Huayhuash solo tienen cuadro interior. Chacamarca conserva su lámina, pero sus cuadros repiten los de Pagaibamba y quedan fuera hasta validar los originales.
- **Localización:** puntos del centro de la extensión de los polígonos en el catastro SERNANP (capas nacionales definitiva y reservada, WGS84), con contorno de Natural Earth a escala 1:110m. Son referencias de ubicación, no límites de gestión.
- **Nota derivada:** «Qué conserva y qué pierde la moda anual». Contrastar agua y totorales en Junín, o usar una serie sintética para demostrar cómo P01 y P02 alteran la duración aparente de una clase. No llamar validación independiente a la revisión con las jefaturas.

## SERFOR: del diagnóstico al prototipo

**Nota principal:** el entregable 1 describe el flujo institucional y sus brechas; el 2 compara nueve experiencias y propone separar segmentación espacial y detección temporal; el 4 documenta el prototipo, su validación y la arquitectura de tres servicios.

- **Ya en el borrador:** comparadores de insumos, entrenamiento y cambio temporal (figuras 1, 3 y 9), pérdida e incendios (figura 8) y una máscara didáctica de ganancia calculada con datos sintéticos. Los compuestos de Loreto (figura 4) quedan como fuente separada: no contienen una máscara de ganancia. El gráfico de validación procede de la tabla 3 y no da métricas para ganancia.
- **Antes de añadir curvas:** la figura 6 termina con F1 0,777 y mIoU 0,647 para pérdida, mientras que la tabla 3 reporta 0,774 y 0,643. No atribuir la diferencia a un checkpoint sin comprobarlo.
- **Detalles de entrada:** el panel derecho de la figura 1 sí identifica los 11 canales, incluidos SWIR1 y SWIR2. La figura de la U-Net dibuja 128 × 128, mientras que el flujo describe teselas de 256 × 256. Confirmar la relación entre tesela y entrada del modelo antes de publicar una dimensión final.
- **Nota derivada:** «Delimitar un cambio no es fecharlo». Mostrar una serie sintética con ventanas antes y después del evento y explicar por qué KLIEP puede tardar en confirmarlo. Diferenciar recuperación piloto de los dos modelos evaluados.

## IA en Perú a partir de evidencia pública

La nota sectorial separa el diagnóstico forestal de 2025 de los documentos públicos de 2026. Para un artículo nacional, el punto de partida sería el [Catálogo de aplicaciones de la PCM](https://www.gob.pe/institucion/pcm/informes-publicaciones/6879780-catalogo-de-aplicaciones-con-inteligencia-artificial-en-el-estado-peruano) y la [Estrategia Nacional 2026–2030](https://www.gob.pe/institucion/pcm/informes-publicaciones/8408055-estrategia-nacional-de-inteligencia-artificial-2026-2030). Haría un inventario con fecha de corte, sector, institución, tarea, tipo de evidencia, estado operativo y método de evaluación. Mostraría el número de casos por sector y nivel de evidencia, no un índice de madurez a partir de un catálogo que no es un censo.

## Notas de publicaciones

- **VHR · cap. 8:** figuras 8.12 y 8.13; métricas de las tablas 8.2 y 8.3. La tabla 8.5 no reconcilia el total con los subtotales; la nota da los recuentos por clase.
- **InSAR · cap. 22:** series de las figuras 22.11 y 22.14. La propuesta de cribado usa EGMS Ortho; los dos casos seleccionan puntos a partir de EGMS Calibrated. El catálogo editorial fecha el libro en noviembre de 2026; las pruebas de ambos capítulos llevan copyright de 2027. Los DOI se transcribieron de los PDF.
- **Deslizamientos · Latinx in AI:** figuras 3 y 4. Las tablas 2 y 3 distinguen el F1 de L4S del F1 del conjunto combinado. El evento fue NeurIPS 2023; el nombre local del PDF no se usó como año bibliográfico.

## Revisión antes de hacer público

Validar el alcance de la difusión con cada institución. El entregable 4 de SERFOR atribuye la titularidad del código y la documentación a SERFOR. Las figuras extraídas quedan en revisión local junto a los Markdown, fuera de `public/`. No se incorporaron entregables completos, código de la consultoría, enlaces de transferencia ni credenciales. Antes de subir al repositorio público, revisar también qué archivos fuente se pueden incluir: excluirlos del build no evita que se vean si se suben a GitHub.
