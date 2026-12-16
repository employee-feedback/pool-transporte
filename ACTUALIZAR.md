# Cómo actualizar horarios, PDFs y avisos

Todo se hace editando o reemplazando archivos en el repositorio de GitHub. Los cambios se ven en el portal en 1 o 2 minutos. El código QR no cambia nunca.

Para editar un archivo en github.com: ábrelo, presiona el lápiz (*Edit*), haz el cambio y presiona **Commit changes**.

## 1. Cambió el horario o el recorrido de una subruta

1. Prepara el PDF nuevo con **exactamente el mismo nombre**, por ejemplo `7c.pdf`.
2. Súbelo en `pdf/primer-turno/` (o `pdf/segundo-turno/`) con «Add file › Upload files». GitHub reemplaza el anterior.
3. Actualiza la fecha en `config.json`:
   ```json
   "ultimaActualizacion": "2027-02-15",
   ```
   Formato año-mes-día. **No te saltes este paso**: la fecha se agrega al enlace de cada PDF y así los celulares descargan la versión nueva en lugar de mostrar la guardada (caché).

## 2. Vigencia

En `config.json` cambia el texto libre:
```json
"vigencia": "Febrero 2027",
```
Si no quieres mostrarla, déjala vacía: `"vigencia": ""`.

## 3. Avisos importantes

En `config.json`, dentro de `"avisos"`:
```json
"avisos": [
  {
    "activo": true,
    "titulo": "Cambio de horario",
    "texto": "Del 20 al 24 de febrero la subruta 3B sale 10 minutos antes.",
    "desde": "2027-02-18",
    "hasta": "2027-02-24"
  }
]
```
- El aviso solo aparece si `"activo": true` y la fecha de hoy está entre `desde` y `hasta`. Fuera de esas fechas se oculta solo.
- `desde` y `hasta` son opcionales. Si los quitas, el aviso se muestra mientras esté activo.
- Para varios avisos, sepáralos con coma: `[ {…}, {…} ]`.
- Si no hay avisos activos, la sección desaparece de la pantalla.

## 4. Nueva subruta o subruta eliminada

**Opción sencilla (sin programas):**
1. Sube o borra el PDF (por ejemplo `pdf/primer-turno/5k.pdf`).
2. Abre `datos/primer-turno.json`, busca la ruta y agrega o quita la subruta, por ejemplo:
   ```json
   { "id": "5K", "colonias": ["Nombre de colonia 1", "Nombre de colonia 2"] }
   ```
   Las colonias sirven para que el buscador encuentre la subruta.
3. Actualiza `ultimaActualizacion` en `config.json`.

**Opción automática (si tienes Python):** con todos los PDF en su carpeta, ejecuta
`python3 herramientas/generar-datos.py` y se rehacen los archivos de `datos/` a partir de los PDF.
Si además tienes un `subrutas.json` con colonias, pásalo: `python3 herramientas/generar-datos.py subrutas.json`.

## 5. Nombres de archivo (importante)

| Qué | Nombre | Ejemplo |
|---|---|---|
| PDF de una subruta | número + letra, en minúsculas | `12c.pdf` |
| PDF de la ruta completa (opcional) | `ruta-` + número | `ruta-12.pdf` |

Sin espacios, sin acentos y sin ceros a la izquierda (`1c.pdf`, no `01C.pdf`).
Si falta un PDF, el portal muestra «Documento no disponible» en lugar de un error.

## 6. Agregar un turno nuevo (por ejemplo, tercer turno)

1. En `config.json`, dentro de `"turnos"`, agrega:
   ```json
   { "id": "tercer-turno", "nombre": "Tercer turno", "icono": "tarde", "activo": true }
   ```
   Íconos disponibles: `sol`, `luna`, `tarde`, `autobus`.
2. Crea la carpeta `pdf/tercer-turno/` con sus PDF.
3. Crea `datos/tercer-turno.json` (copia uno existente y edítalo, o usa `generar-datos.py`).

Para ocultar un turno sin borrarlo: `"activo": false`.

## 7. Revisar un cambio

Después de guardar, espera 1 o 2 minutos y abre el portal. Si ves la versión anterior, recarga la página.
Si el portal deja de cargar después de editar `config.json`, casi siempre falta una coma o una comilla: pega el contenido en jsonlint.com para encontrar el error.
