(function () {
  var P = Pool;
  document.getElementById('icono-app').innerHTML = P.ICONOS.autobus.replace('width="24" height="24"', 'width="28" height="28"');
  var cont = document.getElementById('turnos');

  P.config().then(function (cfg) {
    // Turnos (se agregan nuevos desde config.json)
    var turnos = (cfg.turnos || []).filter(function (t) { return t.activo !== false; });
    if (!turnos.length) { cont.innerHTML = '<p class="vacio">No hay turnos disponibles por el momento.</p>'; }
    else {
      cont.style.cssText = 'display:flex;flex-direction:column;gap:12px';
      cont.innerHTML = turnos.map(function (t) {
        var icono = P.ICONOS[t.icono] ? t.icono : 'autobus';
        return '<a class="tarjeta-turno" href="turno.html?t=' + encodeURIComponent(t.id) + '">' +
          '<span class="insignia ' + (icono === 'sol' ? 'sol' : 'luna') + '">' + P.ICONOS[icono] + '</span>' +
          '<span class="txt"><span class="nombre">' + P.esc(t.nombre) + '</span>' +
          '<span class="detalle">' + P.esc(t.detalle || 'Ver rutas y horarios') + '</span></span>' +
          P.ICONOS.flecha + '</a>';
      }).join('');
    }
    // Fecha de actualización y vigencia
    var act = document.getElementById('actualizado');
    var partes = [];
    if (cfg.ultimaActualizacion) partes.push('Última actualización: <strong>' + P.esc(P.fechaLarga(cfg.ultimaActualizacion)) + '</strong>');
    if (cfg.vigencia) partes.push('Vigencia: <strong>' + P.esc(cfg.vigencia) + '</strong>');
    if (partes.length) { act.innerHTML = partes.join('<br>'); act.classList.remove('oculto'); }
    // Avisos activos (fuera de fechas se ocultan solos)
    var hoy = P.hoyISO();
    var activos = (cfg.avisos || []).filter(function (a) {
      return a.activo !== false && a.texto && (!a.desde || a.desde <= hoy) && (!a.hasta || a.hasta >= hoy);
    });
    if (activos.length) {
      var sec = document.getElementById('avisos');
      sec.style.cssText = 'display:flex;flex-direction:column;gap:10px';
      sec.innerHTML = activos.map(function (a) {
        return '<div class="aviso">' + P.ICONOS.aviso + '<div><strong>' + P.esc(a.titulo || 'Aviso importante') +
          '</strong><p>' + P.esc(a.texto) + '</p></div></div>';
      }).join('');
      sec.classList.remove('oculto');
    }
  }).catch(function () {
    P.mensaje(cont, 'No se pudo cargar la información', 'Revisa tu conexión a internet e intenta de nuevo.', 'index.html');
  });
})();
