/* La tabla de medicación (chronicfriends.org). Todo pasa aquí dentro, en tu navegador: no se envía ni se guarda nada. */
(function () {
  'use strict';
  var T = JSON.parse(document.getElementById('m-t').textContent), L = document.documentElement.lang;
  var id = function (x) { return document.getElementById(x); }, lista = id('m-lista'), molde = id('m-molde'), hueco = id('m-hueco'), quien = id('m-nombre');
  var uno = function (s, d) { return d.querySelector(s); }, todos = function (s, d) { return Array.prototype.slice.call(d.querySelectorAll(s)); };
  var sucio = false, primero = T.empieza;
  function nodo(t, clase, texto) { var n = document.createElement(t); if (clase) n.className = clase; if (texto) n.textContent = texto; return n; }

  /* la semana empieza el día que toca en el país de la persona; si no se sabe, como en la hoja en blanco */
  try {
    var mio = (navigator.languages || []).filter(function (x) { return x.indexOf('-') > 0 && x.toLowerCase().split('-')[0] === L; })[0];
    if (mio) { var z = new Intl.Locale(mio), w = z.getWeekInfo ? z.getWeekInfo() : z.weekInfo; if (w && w.firstDay) primero = w.firstDay - 1; }
  } catch (e) { /* navegador sin ese dato */ }
  var orden = [0, 1, 2, 3, 4, 5, 6].map(function (i) { return (primero + i) % 7; });
  function entero(i) { try { return new Date(Date.UTC(2024, 0, 1 + i)).toLocaleDateString(L, { weekday: 'long', timeZone: 'UTC' }); } catch (e) { return T.dias[i]; } }      /* el 1 de enero de 2024 fue lunes */

  function numera() {
    todos('.m-una', lista).forEach(function (c, i, a) { uno('legend', c).textContent = T.l_med + ' ' + (i + 1); uno('.m-quita', c).hidden = a.length < 2; });
  }
  function pon(foco) {
    var c = molde.content.firstElementChild.cloneNode(true), sitio = uno('.m-dias>div', c);
    orden.forEach(function (i) {
      var l = nodo('label', 'm-ch'), x = nodo('input');
      x.type = 'checkbox'; x.value = i; x.autocomplete = 'off'; x.setAttribute('aria-label', entero(i));
      l.appendChild(x); l.appendChild(nodo('span', '', T.dias[i])); sitio.appendChild(l);
    });
    lista.appendChild(c); numera();
    if (foco) uno('input', c).focus();
  }
  function lee(c) {
    var v = function (n) { return uno('[data-c="' + n + '"]', c).value.replace(/\s+/g, ' ').trim(); };
    return {
      c: c, med: v('med'), cuanto: v('cuanto'), nota: v('nota'),
      h: todos('.m-cuando input:checked', c).map(function (x) { return +x.value; }),
      d: uno('.m-dias input[value="t"]', c).checked ? orden : todos('.m-dias input:checked', c).map(function (x) { return +x.value; })
    };
  }
  /* lo que le falta a una medicina para poder imprimirla, o nada */
  function falta(m) {
    if (!m.med) return m.cuanto || m.nota || m.h.length || m.d.length ? 'falta_n' : '';
    if (!m.h.length) return 'falta';
    return !m.d.length && m.h.some(function (g) { return g < 4; }) ? 'falta_d' : '';
  }

  /* lo que escribe la persona va con dir=auto: en una página en árabe, «500 mg» no puede leerse al revés */
  function suyo(t, texto) { var n = nodo(t, '', texto); n.dir = 'auto'; return n; }
  function medicina(m) {
    var th = nodo('th'); th.scope = 'row';
    th.appendChild(suyo('b', m.med || '…'));
    if (m.cuanto) th.appendChild(suyo('span', m.cuanto));
    if (m.nota) th.appendChild(suyo('small', m.nota));
    return th;
  }
  function raya() {
    var td = nodo('td', 'x'), s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    s.setAttribute('viewBox', '0 0 10 10'); s.setAttribute('preserveAspectRatio', 'none'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', '—');
    p.setAttribute('d', 'M0 10L10 0'); p.setAttribute('stroke', '#93a794'); p.setAttribute('vector-effect', 'non-scaling-stroke'); s.appendChild(p); td.appendChild(s);
    return td;
  }
  /* una tabla por momento del día: si la hoja pasa a otra página, el papel repite «Noche» y los días encima de sus filas */
  function tabla(titulo, aclara, clase, con_dias) {
    var t = nodo('table', 'm-ta'), cg = nodo('colgroup'), cab = nodo('thead'), tr = nodo('tr', 'g' + (clase || '')), th = nodo('th', '', titulo), cuerpo = nodo('tbody');
    cg.appendChild(nodo('col', 'e')); for (var i = 0; i < 7; i++) cg.appendChild(nodo('col'));
    if (aclara) th.appendChild(nodo('small', '', aclara));
    if (!con_dias) th.colSpan = 8;
    tr.appendChild(th);
    if (con_dias) orden.forEach(function (d) {
      var x = nodo('th', 'dd'); x.scope = 'col'; x.abbr = entero(d);
      x.appendChild(nodo('span', T.cortos ? 'la' : '', T.dias[d])); if (T.cortos) x.appendChild(nodo('span', 'co', T.cortos[d])); tr.appendChild(x);
    });
    cab.appendChild(tr); t.appendChild(cg); t.appendChild(cab); t.appendChild(cuerpo); hueco.appendChild(t);
    return cuerpo;
  }
  function libre(cuerpo, m) { var f = nodo('tr'), td = nodo('td', 'l'); td.colSpan = 7; f.appendChild(medicina(m)); f.appendChild(td); cuerpo.appendChild(f); }
  function pinta() {
    var ms = todos('.m-una', lista).map(lee), con = ms.some(function (m) { return m.med; }), c;
    document.body.classList.toggle('m-lleno', con);
    id('m-quien').textContent = quien.value.trim(); id('m-quien').hidden = !quien.value.trim();
    hueco.textContent = '';
    if (!con) { hueco.appendChild(nodo('p', 'm-va', T.h_vacia)); return; }
    ['falta_n', 'falta', 'falta_d'].forEach(function (que) {      /* lo que está a medias se ve arriba, con lo que le falta: nunca se pierde callando */
      var suyas = ms.filter(function (m) { return falta(m) === que; }); if (!suyas.length) return;
      c = tabla(T[que], '', ' f'); suyas.forEach(function (m) { libre(c, m); });
    });
    [0, 1, 2, 3].forEach(function (g) {
      var suyas = ms.filter(function (m) { return m.med && m.d.length && m.h.indexOf(g) >= 0; }); if (!suyas.length) return;
      c = tabla(T.m[g], '', '', true);
      suyas.forEach(function (m) {
        var f = nodo('tr'); f.appendChild(medicina(m));
        orden.forEach(function (d) { if (m.d.indexOf(d) < 0) { f.appendChild(raya()); return; } var td = nodo('td'); td.appendChild(nodo('i')); f.appendChild(td); });
        c.appendChild(f);
      });
    });
    var libres = ms.filter(function (m) { return m.med && m.h.indexOf(4) >= 0; });
    if (libres.length) { c = tabla(T.m[4], T.h_sn); libres.forEach(function (m) { libre(c, m); }); }
  }

  function limpia(c) { todos('.m-falta', c || lista).forEach(function (n) { n.hidden = true; n.textContent = ''; }); }
  function avisa(c, que) {
    var n = uno('.m-falta.' + que, c); n.hidden = false; n.textContent = T[que];
    uno({ falta: '.m-cuando input', falta_d: '.m-dias input', falta_n: '[data-c="med"]' }[que], c).focus({ preventScroll: true }); n.scrollIntoView({ block: 'center' });
  }

  lista.addEventListener('change', function (e) {
    var x = e.target, g = x.closest && x.closest('.m-dias');
    if (!g) return;
    var cada = uno('input[value="t"]', g), dias = todos('input:not([value="t"])', g), n = dias.filter(function (d) { return d.checked; }).length;
    if (x === cada ? cada.checked : n === 7) { cada.checked = true; dias.forEach(function (d) { d.checked = false; }); }
    else if (n) cada.checked = false;
    pinta();
  });
  function toca(e) {
    sucio = true;
    var c = e.target.closest && e.target.closest('.m-una');
    if (c) {
      limpia(c);
      if (e.target.closest('.m-cuando')) { var h = lee(c).h; uno('.m-dias', c).hidden = h.length === 1 && h[0] === 4; }      /* «solo si hace falta» no tiene días */
    }
    pinta();
  }
  lista.addEventListener('input', toca); quien.addEventListener('input', toca);
  lista.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.m-quita'); if (!b) return;
    var c = b.closest('.m-una'), otra = c.previousElementSibling || c.nextElementSibling;
    lista.removeChild(c); numera(); pinta(); if (otra) uno('input', otra).focus();
  });
  id('m-otra').addEventListener('click', function () { pon(true); });
  id('m-vacia').addEventListener('click', function () {
    if (sucio && !window.confirm(T.c_vacia)) return;
    lista.textContent = ''; quien.value = ''; sucio = false; pon(true); pinta();
  });
  id('m-imprime').addEventListener('click', function () {
    limpia();
    var ms = todos('.m-una', lista).map(lee), malas = ms.filter(falta);
    if (malas.length) { malas.reverse().forEach(function (m) { avisa(m.c, falta(m)); }); return; }
    if (!ms.some(function (m) { return m.med; })) { avisa(ms[0].c, 'falta_n'); return; }
    abrio = false; id('m-no').hidden = true;
    try { window.print(); } catch (e) { /* sin impresión */ }
    setTimeout(function () { id('m-no').hidden = abrio; }, 1800);      /* no se ha abierto nada: se dice cómo */
  });
  var abrio = false;
  ['beforeprint', 'blur'].forEach(function (x) { window.addEventListener(x, function () { abrio = true; id('m-no').hidden = true; }); });
  window.addEventListener('afterprint', function () { sucio = false; });
  window.addEventListener('beforeunload', function (e) { if (sucio && document.body.classList.contains('m-lleno')) { e.preventDefault(); e.returnValue = ''; } });
  /* dentro de otra aplicación (Instagram, TikTok…) no se puede imprimir: se avisa antes de que escriba nada */
  var ua = navigator.userAgent;
  if (/; wv\)|Instagram|FBA[NV]|Bytedance|musical_ly|Line\/|MicroMessenger/i.test(ua) || (/iPhone|iPad/.test(ua) && !/Safari\//.test(ua))) id('m-dentro').hidden = false;
  pon(false); pinta();
})();
