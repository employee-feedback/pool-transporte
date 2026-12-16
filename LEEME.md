# Pool de Transporte: consulta de rutas y horarios

Sitio web estático para consultar las rutas del transporte desde el celular. No usa base de datos, no pide datos personales y se publica gratis en GitHub Pages.

## Estructura

```
index.html                 Pantalla principal (elige turno)
turno.html                 Rutas y subrutas de un turno, con buscador
visor.html                 Muestra el PDF (ampliar, descargar, abrir en navegador)
config.json                Fechas, avisos y turnos  ← lo que más vas a editar
datos/primer-turno.json    Rutas, subrutas y colonias del primer turno
datos/segundo-turno.json   Rutas, subrutas y colonias del segundo turno
pdf/primer-turno/          1a.pdf, 1b.pdf … y ruta-1.pdf (ruta completa)
pdf/segundo-turno/         igual que el anterior
assets/                    Estilos, código e íconos (no hace falta tocarlo)
herramientas/              Generador del QR y del listado de subrutas
.nojekyll                  Necesario para GitHub Pages, no lo borres
```

## Publicar en GitHub Pages (una sola vez)

1. Entra a github.com con tu cuenta y crea un repositorio nuevo, por ejemplo `pool-transporte`.
   - Márcalo como **Public**. GitHub Pages gratuito solo funciona con repositorios públicos, y el portal es público de todas formas.
2. Sube **todo el contenido de esta carpeta** (no la carpeta en sí) a la raíz del repositorio.
   - Hay más de 250 PDF. La página web de GitHub acepta hasta 100 archivos por carga, así que lo más fácil es usar **GitHub Desktop** (desktop.github.com): clonas el repositorio, copias estos archivos dentro, haces *Commit* y luego *Push*.
   - Si usas la página web: «Add file › Upload files», y sube por partes (primero todo menos `pdf/`, luego cada carpeta de PDF en grupos de menos de 100).
   - Incluye el archivo oculto `.nojekyll`. En Windows o Mac puede no verse; GitHub Desktop sí lo sube.
3. En el repositorio entra a **Settings › Pages**.
   - En *Source* elige **Deploy from a branch**.
   - En *Branch* elige **main** y la carpeta **/ (root)**. Guarda.
4. Espera 1 o 2 minutos. Arriba de esa página aparecerá la dirección, por ejemplo
   `https://tuusuario.github.io/pool-transporte/`. Ábrela en tu celular para probar.
5. Genera el QR con esa dirección (siguiente sección).

> Consejo: usa un nombre de usuario u organización que no vaya a cambiar. Si cambia el usuario o el nombre del repositorio, cambia la dirección y habría que imprimir un QR nuevo.

## Código QR definitivo

1. Abre `https://tuusuario.github.io/pool-transporte/herramientas/generar-qr.html`
   (o abre el archivo `herramientas/generar-qr.html` en tu computadora).
2. Escribe o confirma la dirección de la página principal.
3. Descarga **PNG** (3000 × 3000 px, para imprimir) y **SVG** (vectorial, para diseño).
4. Escanéalo con varios celulares antes de imprimir.

El QR apunta solo a la página principal. Nunca cambia aunque actualices PDFs, fechas o avisos.

Para actualizar horarios y avisos, consulta **ACTUALIZAR.md**.
