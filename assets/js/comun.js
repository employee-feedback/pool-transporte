/* Funciones compartidas. No hace falta modificar este archivo para actualizar horarios. */
var Pool = (function () {
  var ICONOS = {
    sol: '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.2M12 19.8V22M2 12h2.2M19.8 12H22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/></svg>',
    luna: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>',
    tarde: '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M7 15a5 5 0 0 1 10 0"/><path d="M2 15h20M12 4v3M4.9 7.9l1.6 1.6M19.1 7.9l-1.6 1.6M5 19h14"/></svg>',
    autobus: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="15" rx="3"/><path d="M4 11h16M8 3v8M16 3v8"/><circle cx="8" cy="14.5" r="1"/><circle cx="16" cy="14.5" r="1"/><path d="M6 18v2M18 18v2"/></svg>',
    flecha: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>',
    aviso: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#8A5A00" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 2 20h20L12 3z"/><path d="M12 10v4M12 17h.01"/></svg>'
  };
  var MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];

  function esc(t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  // "2027-01-10" -> "10 de enero de 2027"
  function fechaLarga(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    if (!m) return iso || '';
    return parseInt(m[3], 10) + ' de ' + MESES[parseInt(m[2], 10) - 1] + ' de ' + m[1];
  }
  function hoyISO() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  // Descarga JSON sin usar la caché del navegador
  function json(url) {
    var sep = url.indexOf('?') < 0 ? '?' : '&';
    return fetch(url + sep + '_=' + Date.now(), { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error(url + ' (' + r.status + ')');
      return r.json();
    });
  }
  function config() { return json('config.json'); }
  function turnoPorId(cfg, id) {
    return (cfg.turnos || []).filter(function (t) { return t.id === id && t.activo !== false; })[0] || null;
  }
  // Versión para evitar PDFs viejos en caché: cambia cada vez que cambia la fecha
  function version(cfg, turno) {
    return encodeURIComponent((turno && turno.actualizado) || cfg.ultimaActualizacion || '1');
  }
  function param(nombre) { return new URLSearchParams(location.search).get(nombre); }
  function mensaje(el, titulo, texto, enlace) {
    el.innerHTML = '<div class="mensaje" role="alert"><h2>' + esc(titulo) + '</h2><p>' + esc(texto) + '</p>' +
      '<a class="btn btn-primario" href="' + (enlace || 'index.html') + '">Volver al inicio</a></div>';
  }
  return { ICONOS: ICONOS, esc: esc, fechaLarga: fechaLarga, hoyISO: hoyISO, json: json, config: config,
           turnoPorId: turnoPorId, version: version, param: param, mensaje: mensaje };
})();
