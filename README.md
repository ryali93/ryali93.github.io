# Roy Yali Samaniego - ryali93.github.io

Sitio personal y académico en React/Vite para `https://ryali93.github.io/`, enfocado en geoinformática, ciencia de datos espaciales, observación de la Tierra, WebGIS, fotogrametría, IA aplicada y ciencia abierta.

## Stack

- React 18 + Vite
- MapLibre GL JS con OpenFreeMap / OpenMapTiles / OpenStreetMap para el GeoCV
- Blog gestionado desde Markdown en `hugo-drafts/content/blog/`
- Configuración tipo Hugo en `site.config.toml`
- Modo claro/oscuro y selector español/inglés
- GitHub Pages con GitHub Actions

La interfaz toma como referencia estructural el enfoque de
[`academic-homepage`](https://github.com/luost26/academic-homepage): perfil lateral,
módulos académicos compactos y listados editoriales. El sitio mantiene su arquitectura
React/Vite y amplía ese patrón para incluir investigación, ingeniería geoespacial,
software, docencia, experiencia institucional y el GeoCV interactivo.

## Desarrollo local

Para descargar el proyecto desde cero:

```powershell
git clone https://github.com/ryali93/ryali93.github.io.git
cd ryali93.github.io
npm ci
```

Para trabajar con recarga automática:

```bash
npm run dev
```

URL local habitual:

```text
http://127.0.0.1:5173/
```

## Build

```bash
npm ci && npm run build
```

El sitio final se genera en `dist/`. Para `ryali93.github.io`, Vite construye con base `/`.

Si necesitas forzar la base desde PowerShell:

```powershell
$env:VITE_BASE='/'; npm run build
```

Para abrir localmente exactamente la salida estática que se publica en GitHub Pages:

```powershell
$env:VITE_BASE='/'; npm run build
npm run preview -- --port 4173
```

La vista de producción estará en `http://127.0.0.1:4173/`.

## GitHub Pages

El workflow `.github/workflows/deploy.yml` publica `dist/` usando GitHub Actions. En el repositorio `ryali93/ryali93.github.io`, revisa en GitHub:

```text
Settings -> Pages -> Build and deployment -> Source: GitHub Actions
```

Luego basta subir cambios a `main` o `master`.

Si GitHub Pages queda configurado como `Deploy from a branch` con carpeta `docs/`, Pages intentara usar Jekyll sobre `docs`. Para ese modo clasico, genera y versiona el build con:

```bash
npm run build:docs
git add docs
git commit -m "Build static docs for GitHub Pages"
git push
```

La opcion recomendada para este proyecto es `Source: GitHub Actions`, porque evita mantener `docs/` versionado.

## Configuración visible

El archivo `site.config.toml` permite activar u ocultar secciones, páginas y acciones sin tocar React.

```toml
[sections]
hero = true
education = true
organizations = false
expertise = true
mindmap = false
geocv = true
projects = true
blogPreview = false
publications = true

[pages]
cv = true
blog = true
teaching = true
personal = true

[features]
languageToggle = true
themeToggle = true
geojsonDownload = true
linkedinShare = true

[defaults]
language = "en"
theme = "light"
palette = "contorno"
```

Prueba `contorno` (ultramar y plata en claro, azul tinta en oscuro) o `folio`
(papel gris y pizarra), ambas pensadas para el nuevo logo. Las paletas
`atlas`, `ink` y `oxide` siguen disponibles. Cambia `[defaults] palette`
para elegirla sin alterar el tema claro u oscuro guardado por el visitante.

### Identidad visual

Contorno es el logo de la cabecera. El SVG escribe `ryali93`, adapta el color
al tema del sitio y repite su entrada al pasar el puntero o enfocar el enlace
con el teclado. Respeta la preferencia de movimiento reducido. El favicon es
estático. Los originales y la vista previa están en `brand/ryali93-contorno/`.

## CV académico

El CV bilingüe está en `#/cv`. La experiencia se lee por institución y periodo,
con aportaciones y enlaces visibles. El globo 3D se muestra después como mapa
de referencias institucionales. Al imprimir se incluyen la
experiencia, la docencia y la bibliografía en texto, sin el mapa. La acción
`Imprimir / PDF` abre el diálogo del navegador con una composición A4 sin menús,
fotografía ni controles. No requiere LaTeX ni servicios externos en GitHub Pages.

- `src/data/portfolio.js`: datos compartidos con la página principal.
- `src/data/cv.js`: selección de experiencias, formación adicional e idiomas.
- `site.config.toml`: `[pages] cv = true` y `[features] cvPrint = true`.

Las fechas y aportaciones añadidas proceden del CV LaTeX facilitado en noviembre
de 2026. Conviene revisar afiliaciones y fechas al actualizar el currículum. No se
publican números de teléfono, referencias personales ni métricas de citas.

### Imágenes y comprobaciones

```bash
npm run images:optimize
npm test
npm run build
```

La optimización sigue el enfoque de
[Baoyu Image Compressor](https://github.com/JimLiu/baoyu-skills/tree/main/skills/baoyu-compress-image):
WebP, calidad 80 y procesamiento local con Sharp, conservando originales y
animaciones. Las referencias de `portfolio.js` apuntan a las versiones WebP.

La estructura del CV toma como guía
[Academic CV Builder](https://github.com/Paramchoudhary/ResumeSkills/tree/main/skills/academic-cv-builder):
formación y experiencia en orden cronológico inverso, publicaciones con DOI y
una trayectoria que incluye docencia. Los skills se han consultado
como referencia; no se han instalado globalmente.

## Blog y recursos

Las entradas se gestionan como Markdown en:

```text
hugo-drafts/content/blog/
```

Cada entrada usa frontmatter TOML entre `+++` y Markdown completo (tablas, código,
imágenes, listas, citas y enlaces). Se compila con Vite: no necesitas ejecutar Hugo.
Escribe LaTeX con `$...$` en línea o con `$$` en líneas separadas para una
ecuación en bloque. KaTeX y sus fuentes se sirven desde el build, sin CDN, y
solo se cargan al abrir un artículo.
El archivo reúne entradas, proyectos y consultorías, con búsqueda, tipo,
etiquetas temáticas y paginación. Cada entrada tiene su
página de lectura, índice, figuras ampliables y enlaces para compartir:

```text
#/blog/<slug>
```

Los thumbnails pueden guardarse en:

```text
public/assets/blog/
```

### Publicar o editar una entrada

1. Parte de `hugo-drafts/archetypes/blog.md` y crea `mi-entrada.es.md` en la carpeta del blog.
2. Usa el mismo `slug` en `mi-entrada.en.md` para la traducción inglesa.
3. Cambia `draft = false` cuando esté lista. Los borradores no aparecen en el sitio.
4. Usa una categoría: `tutorial`, `development`, `teaching`, `news`, `analysis`, `research` o `consulting`.
5. Añade `thumbnail`, `imageAlt`, `caption`, `credit`, `creditUrl` y `license` cuando corresponda.
6. Para agrupar el contenido en el archivo, usa en `tags` uno o más temas
   del catálogo: `earth`, `vision`, `software`, `data`, `environment`, `teaching`.

Las cuatro entradas iniciales son notas técnicas y materiales de partida para
revisar con tu voz antes de publicarlas. Los tres ejemplos genéricos antiguos
se conservan como borradores. Las figuras externas tienen fuentes en
`public/assets/blog/ATTRIBUTION.md`; no se hace hotlinking de las imágenes.

El feed se genera en `feed.xml` y `feed.es.xml`. El contenido se recompila al
cambiar los archivos Markdown durante el desarrollo.

### Revisar consultorías en local

Ejecuta `npm.cmd run dev -- --mode editorial` (o `npm run dev -- --mode editorial`
fuera de Windows) y abre `/#/blog?kind=consulting`. Este modo muestra las
entradas con `draft = true` y `review = true`, sin compartirlas ni añadirlas al
feed. El servidor de revisión escucha solo en localhost con ese comando.

Las notas de SERNANP, SERFOR, el análisis sectorial y las tres notas de publicaciones
(VHR, InSAR y deslizamientos) están en ese modo. Las fichas bibliográficas públicas
enlazan a las fuentes; su enlace a «Nota técnica» aparece solo si la nota está disponible.
Sus cuadros y figuras de revisión están junto al Markdown, fuera de `public/`.
Los bloques `case-view` insertan el atlas, los comparadores y la cronología solo
en modo editorial. El build y el RSS excluyen los borradores.
Tras verificar el permiso de difusión, prepara una versión pública del contenido:
cambia los bloques `case-view` por texto y figuras autorizadas, o habilita
componentes con datos aptos para publicar. Mueve **solo** esas figuras a
`public/assets/blog/`, actualiza sus rutas en ambos idiomas y cambia
`draft = false` en las dos traducciones.
Un artículo `consulting` con el mismo `slug` sustituye la ficha corta en el archivo
sin romper su enlace anterior.

### Comentarios y reacciones

Por ahora `[discussion] provider = "local"`: los comentarios y la reacción de
cada entrada viven solo en el navegador, en `localStorage`. La interfaz lo indica
expresamente. No hay contadores de popularidad simulados ni peticiones a Giscus.

Para una futura publicación, Giscus admite comentarios y reacciones compartidos
mediante GitHub Discussions. No se ha activado ni modificado nada en GitHub.
Cuando decidas activarlo, instala Giscus en tu repositorio público, habilita
Discussions y completa los IDs que proporciona https://giscus.app/:

```toml
[discussion]
enabled = true
provider = "giscus"
repo = "ryali93/ryali93.github.io"
repoId = "ID real del repositorio"
category = "Blog"
categoryId = "ID real de la categoría"
```

La correspondencia usa un término estable `post:<slug>`, no `pathname`: el sitio
usa rutas hash y todas las entradas compartirían el mismo pathname. Los comentarios
locales de prueba no se migran automáticamente a GitHub.

## Estructura del sitio

- Inicio: perfil, intereses de investigación, tres artículos seleccionados,
  últimas entradas y apartado Personal. La presentación y la selección de
  artículos están en `src/data/home.js`.
- Blog: archivo compacto por etiquetas, artículos y fichas de proyectos y consultorías.
- Publicaciones: bibliografía filtrable por texto, año y palabra clave.
- Docencia: semestres y cursos desplegables con sus materiales, y asesorías.
- CV: formación, experiencia profesional en texto y globo de instituciones.

Los enlaces antiguos `#projects` y `#/projects/<id>` apuntan ahora al Blog.
`#/personal` lleva al apartado Personal de Inicio y `#geocv` al mapa del CV.

## Proyectos y docencia

Para publicar una ficha, añade un objeto a `projects` en `src/data/portfolio.js`
con un `id` estable, una `category` (`research`, `software` o `consulting`),
resumen, nota, año, enlaces y `topics` con las mismas claves temáticas del blog.
La ficha queda en `#/blog/projects/<id>`. Las dos
consultorías existentes se leen de las entradas correspondientes de `geocvActivities`.

En `src/data/teaching.js`, añade cursos a `teachingCourses` y asígnalos
a `semesters` con `term` (formato `AAAA-N`) y `courseIds`. Los cursos
sin semestre confirmado conservan el periodo conocido por institución.
Para añadir material a un curso, usa `teachingMaterials` con `id`, `courseId`
y bien `title: { es, en }` y `href`, o bien `blogSlug` para reutilizar una
entrada publicada. `kind` (`guide` o `repository`) identifica el tipo de recurso.
Las asesorías se registran en `advising` con `id`, `year`,
`title: { es, en }` y, opcionalmente, `description: { es, en }` y `href`.

## Datos principales

La información principal vive en `src/data/portfolio.js`:

- `profile`: nombre, título, logo, resumen, links y métricas
- `education`: formación académica
- `expertise`: áreas y capacidades
- `mindMap`: mapa mental
- `geocvActivities`: trayectoria georreferenciada
- `projects`: proyectos seleccionados con thumbnails y enlaces
- `publications`: papers y software científico
- `personalProfile.photo`: retrato de Inicio

Para añadir fotos personales, colócalas en `public/assets/personal/` y añade
una entrada a `src/data/personalGallery.js`. `src` es relativo a `public/`,
sin barra inicial. Incluye `alt` y `caption` con las variantes `es` y `en`.

Assets migrados del sitio Hugo anterior:

```text
public/assets/profile-photo.jpg
public/assets/ryali93-logo.png
public/assets/ryali93-mark.png
public/assets/projects/
public/favicon.ico
```

## GeoCV

La trayectoria se alimenta desde `geocvActivities` y `src/data/careerGeography.js`.
Este último distingue zonas de proyecto documentadas (`kind: "project"`) de
referencias institucionales (`kind: "institution"`). Para una nueva zona, añade
la fuente, el punto representativo como `[latitud, longitud]` y el zoom. Un punto
institucional no significa que el trabajo se realizara allí.

En el CV, **Ubicar en el mapa** centra la sede de una experiencia o de un
programa académico. Seleccionar una sede muestra el trabajo, la docencia
y la formación asociados; cada elemento lleva a su ficha de origen.
Los [PNG institucionales](public/assets/institutions/SOURCES.md) se sirven
localmente en el CV y en Docencia.

El globo y la descarga `roy-yali-institutions.geojson` solo incluyen referencias
institucionales, con un marcador por institución. Las zonas de proyecto
documentadas se conservan en los datos, pero no se muestran en el CV.

MapLibre 6 requiere un worker ESM explícito en Vite. La integración está en
`src/maps/loadMap.js`, usando `?worker&url` según la documentación oficial.
`npm run check` verifica que el build incluya el worker; su ausencia causaba un
mapa vacío aunque la compilación terminase correctamente. La lista de experiencias
sigue disponible si falla WebGL o la red.

## Subida rápida

```bash
git remote add origin https://github.com/ryali93/ryali93.github.io.git
git branch -M master
git add .
git commit -m "Build React portfolio for GitHub Pages"
git push -u origin master
```

Si el remoto ya existe, usa:

```bash
git remote set-url origin https://github.com/ryali93/ryali93.github.io.git
git push -u origin master
```
