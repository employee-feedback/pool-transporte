var P = window.Pool;
var t = P.param('t') || '';
var s = (P.param('s') || '').toUpperCase();
var r = P.param('r') || '';
var cargando = document.getElementById('cargando');
var paginasEl = document.getElementById('paginas');
var lienzo = document.getElementById('lienzo');

function noDisponible(texto) {
  cargando.innerHTML = '<div class="mensaje" role="alert" style="margin:20px"><h2>Documento no disponible</h2><p>' + P.esc(texto) +
    '</p><a class="btn btn-primario" href="' + (t ? 'turno.html?t=' + encodeURIComponent(t) : 'index.html') + '">Ver otras rutas</a></div>';
  cargando.classList.remove('oculto');
}

async function iniciar() {
  var cfg, turno;
  try { cfg = await P.config(); } catch (e) { noDisponible('Revisa tu conexión a internet e intenta de nuevo.'); return; }
  turno = P.turnoPorId(cfg, t);
  if (!turno || !(/^\d{1,3}[A-Z]$/.test(s) || /^\d{1,3}$/.test(r))) { noDisponible('El enlace no es válido.'); return; }

  var archivo = s ? s.toLowerCase() + '.pdf' : 'ruta-' + r + '.pdf';
  var url = 'pdf/' + encodeURIComponent(t) + '/' + archivo + '?v=' + P.version(cfg, turno);
  var titulo = s ? 'Subruta ' + s : 'Ruta ' + r + ' completa';
  var ruta = s ? s.replace(/[A-Z]$/, '') : r;
  document.title = titulo + ' · ' + turno.nombre;
  document.getElementById('titulo').textContent = titulo;
  document.getElementById('subtitulo').textContent = (s ? 'Ruta ' + ruta + ' · ' : '') + turno.nombre;
  document.getElementById('atras').href = 'turno.html?t=' + encodeURIComponent(t);
  var desc = document.getElementById('descargar');
  desc.href = url;
  desc.setAttribute('download', t + '-' + (s ? s.toLowerCase() : 'ruta-' + r) + '.pdf');
  document.getElementById('abrir').href = url;

  var pdfjs;
  try {
    pdfjs = await import('../vendor/pdfjs/pdf.min.mjs');
    pdfjs.GlobalWorkerOptions.workerSrc = new URL('../vendor/pdfjs/pdf.worker.min.mjs', import.meta.url).href;
  } catch (e) {
    cargando.innerHTML = '<span style="padding:0 24px;text-align:center">No se pudo mostrar el documento aquí. Usa «Abrir en navegador» o «Descargar».</span>';
    return;
  }
  var doc;
  try {
    doc = await pdfjs.getDocument({ url: url, isEvalSupported: false }).promise;
  } catch (e) {
    noDisponible(e && e.name === 'MissingPDFException'
      ? 'El horario de esta ruta aún no está publicado. Consulta más tarde o pregunta a Recursos Humanos.'
      : 'No se pudo abrir el documento. Revisa tu conexión o usa «Abrir en navegador».');
    return;
  }

  var paginas = [];
  for (var i = 1; i <= doc.numPages; i++) paginas.push(await doc.getPage(i));
  var zoom = 1, MIN = 0.5, MAX = 4, tareas = [];

  async function render() {
    tareas.forEach(function (tk) { tk.cancel(); });
    tareas = [];
    var ancho = Math.max(200, lienzo.clientWidth - 24);
    var dpr = Math.min(window.devicePixelRatio || 1, 3);
    var frag = document.createDocumentFragment(), lista = [];
    paginas.forEach(function (pg) {
      var base = pg.getViewport({ scale: 1 });
      var escala = (ancho / base.width) * zoom;
      var vp = pg.getViewport({ scale: escala });
      // Limita el tamaño del lienzo para no saturar la memoria del celular
      var calidad = Math.min(dpr, Math.sqrt(16e6 / (vp.width * vp.height)));
      var c = document.createElement('canvas');
      c.width = Math.floor(vp.width * calidad); c.height = Math.floor(vp.height * calidad);
      c.style.width = Math.floor(vp.width) + 'px'; c.style.height = Math.floor(vp.height) + 'px';
      c.setAttribute('role', 'img'); c.setAttribute('aria-label', titulo + ', página ' + pg.pageNumber);
      frag.appendChild(c);
      lista.push({ pg: pg, c: c, vp: pg.getViewport({ scale: escala * calidad }) });
    });
    paginasEl.replaceChildren(frag);
    for (var k = 0; k < lista.length; k++) {
      var tk = lista[k].pg.render({ canvasContext: lista[k].c.getContext('2d'), viewport: lista[k].vp });
      tareas.push(tk);
      try { await tk.promise; } catch (e) { return; }
    }
  }
  function cambiarZoom(nuevo) {
    var cx = (lienzo.scrollLeft + lienzo.clientWidth / 2) / (lienzo.scrollWidth || 1);
    var cy = (lienzo.scrollTop + lienzo.clientHeight / 2) / (lienzo.scrollHeight || 1);
    zoom = Math.min(MAX, Math.max(MIN, nuevo));
    render();
    lienzo.scrollLeft = cx * lienzo.scrollWidth - lienzo.clientWidth / 2;
    lienzo.scrollTop = cy * lienzo.scrollHeight - lienzo.clientHeight / 2;
  }
  document.getElementById('mas').onclick = function () { cambiarZoom(zoom * 1.4); };
  document.getElementById('menos').onclick = function () { cambiarZoom(zoom / 1.4); };
  document.getElementById('ajustar').onclick = function () { cambiarZoom(1); };
  var espera;
  window.addEventListener('resize', function () { clearTimeout(espera); espera = setTimeout(render, 200); });

  await render();
  cargando.classList.add('oculto');
  document.getElementById('zoom').classList.remove('oculto');
}
iniciar();
