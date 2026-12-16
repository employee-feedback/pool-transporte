(function () {
  var P = Pool;
  var id = P.param('t');
  var lista = document.getElementById('lista');
  var buscar = document.getElementById('buscar');
  var datos = [], turno, cfg;

  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
  }
  function enlace(params) {
    return 'visor.html?t=' + encodeURIComponent(id) + '&' + params;
  }
  function pintar() {
    var q = norm(buscar.value);
    var qSub = q.replace(/^ruta\s*/, '').replace(/\s/g, '');
    var html = datos.map(function (r) {
      var rutaCoincide = !q || String(r.ruta) === qSub || norm('ruta ' + r.ruta) === q;
      var coloniasVistas = [];
      var subs = r.subrutas.map(function (s) {
        var cSub = q && norm(s.id) === qSub;
        var cCol = q && q.length >= 3 && (s.colonias || []).filter(function (c) { return norm(c).indexOf(q) >= 0; });
        if (cCol && cCol.length) cCol.forEach(function (c) { coloniasVistas.push(s.id + ': ' + c); });
        return { s: s, marca: cSub || (cCol && cCol.length > 0) };
      });
      var hay = subs.some(function (x) { return x.marca; });
      if (!rutaCoincide && !hay) return '';
      var botones = subs.map(function (x) {
        return '<a class="subruta' + (x.marca ? ' coincide' : '') + '" href="' + enlace('s=' + encodeURIComponent(x.s.id)) +
          '" aria-label="Subruta ' + P.esc(x.s.id) + (x.s.colonias && x.s.colonias.length ? ': ' + P.esc(x.s.colonias.join(', ')) : '') + '">' + P.esc(x.s.id) + '</a>';
      }).join('');
      var n = r.subrutas.length;
      return '<li class="ruta"><div class="ruta-cab"><span class="ruta-num" aria-hidden="true">' + r.ruta + '</span>' +
        '<div><h2>Ruta ' + r.ruta + '</h2><span class="sub">' + n + (n === 1 ? ' subruta' : ' subrutas') + '</span></div>' +
        (r.rutaCompleta ? '<a class="completa" href="' + enlace('r=' + r.ruta) + '">Ruta completa</a>' : '') + '</div>' +
        (n ? '<div class="subrutas">' + botones + '</div>' : '') +
        (coloniasVistas.length ? '<p class="colonias-coinciden">' + P.esc(coloniasVistas.slice(0, 6).join(' · ')) + '</p>' : '') +
        '</li>';
    }).join('');
    lista.innerHTML = html || '<li class="vacio">No encontramos rutas con «' + P.esc(buscar.value) + '».<br>Prueba con el número de ruta, la subruta (ej. 1C) o el nombre de tu colonia.</li>';
  }

  P.config().then(function (c) {
    cfg = c; turno = P.turnoPorId(cfg, id);
    if (!turno) throw new Error('turno');
    document.title = turno.nombre + ' · Pool de Transporte';
    document.getElementById('titulo').textContent = turno.nombre;
    var ins = document.getElementById('insignia');
    var icono = P.ICONOS[turno.icono] ? turno.icono : 'autobus';
    ins.className = 'insignia ' + (icono === 'sol' ? 'sol' : 'luna');
    ins.innerHTML = P.ICONOS[icono];
    return P.json('datos/' + encodeURIComponent(id) + '.json');
  }).then(function (d) {
    datos = (d.rutas || []).slice().sort(function (a, b) { return a.ruta - b.ruta; });
    if (!datos.length) { lista.innerHTML = '<li class="vacio">Las rutas de este turno no están disponibles por el momento.</li>'; return; }
    var q = P.param('q'); if (q) buscar.value = q;
    pintar();
    buscar.addEventListener('input', pintar);
  }).catch(function (e) {
    var cont = document.querySelector('main');
    if (e && e.message === 'turno') P.mensaje(cont, 'Turno no encontrado', 'Este turno no existe o ya no está disponible.');
    else P.mensaje(cont, 'No se pudieron cargar las rutas', 'Revisa tu conexión a internet e intenta de nuevo.');
  });
})();
