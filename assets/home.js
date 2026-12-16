/* Home page: period tabs, the split simulator and the fanned deck of screens. */
(function () {
  'use strict';

  // ---------- Period tabs (arrow keys move between tabs) ----------
  var tabs = [].slice.call(document.querySelectorAll('#results [role="tab"]'));
  function select(t) {
    tabs.forEach(function (x) {
      var on = x === t;
      x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { select(t); });
    t.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      var n = tabs[(i + d + tabs.length) % tabs.length]; select(n); n.focus(); e.preventDefault();
    });
  });

  // ---------- Split simulator ----------
  // Same rule as the app (Rules.kt, and split() in demo.js): each partner's share follows the capital they held on the day
  // the return was received; amounts are whole paisa, each share is rounded half up, and any leftover paisa goes to the
  // largest holder so the total always matches.
  var sim = document.getElementById('sim');
  if (sim) {
    var YEAR = 2026, PAISA = 100;
    var partners = [
      { name: 'Arif', color: '#2A78D6', day: 0, cap: 200000 * PAISA },
      { name: 'Nadia', color: '#EB6834', day: 59, cap: 100000 * PAISA },  // 1 March
      { name: 'Samir', color: '#1BAF7A', day: 151, cap: 100000 * PAISA }, // 1 June
    ];
    var amtIn = document.getElementById('sim-amt'), dayIn = document.getElementById('sim-day');
    var rowsEl = document.getElementById('sim-rows'), capEl = document.getElementById('sim-cap'), totEl = document.getElementById('sim-total');
    var dateOut = document.getElementById('sim-date'), note = document.getElementById('sim-note'), cursor = sim.querySelector('.cursor');
    var presets = [].slice.call(sim.querySelectorAll('.presets button'));
    var money = new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    var whole = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
    var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    function tk(p) { return money.format(p / PAISA); }
    function dayLabel(d) { var x = new Date(YEAR, 0, 1 + d); return x.getDate() + ' ' + MONTHS[x.getMonth()] + ' ' + YEAR; }
    function parseAmt(s) {
      var v = parseFloat(String(s).replace(/[৳,\s]/g, ''));
      return isFinite(v) ? Math.round(v * PAISA) : NaN;
    }

    // Build the rows once
    rowsEl.innerHTML = '';
    partners.forEach(function (p) {
      var tr = document.createElement('tr');
      tr.style.setProperty('--c', p.color);
      tr.innerHTML = '<td class="who"><i></i><span>' + p.name + '<small></small></span></td><td class="n"></td>' +
        '<td class="pc"><div class="bar"><i></i></div></td><td class="n"></td>';
      rowsEl.appendChild(tr);
      p.tr = tr; p.pct = tr.querySelector('small'); p.capTd = tr.children[1]; p.bar = tr.querySelector('.bar i'); p.payTd = tr.children[3];
    });

    function render() {
      var day = Number(dayIn.value), amt = parseAmt(amtIn.value);
      dateOut.textContent = 'Received ' + dayLabel(day);
      dayIn.setAttribute('aria-valuetext', dayLabel(day));
      cursor.style.left = (day + .5) / 365 * 100 + '%';
      presets.forEach(function (b) { b.setAttribute('aria-pressed', String(Math.round(Number(b.dataset.amt) * PAISA) === amt)); });

      var base = 0, top = null;
      partners.forEach(function (p) { p.held = day >= p.day ? p.cap : 0; base += p.held; if (p.held && (!top || p.held > top.held)) top = p; });
      var ok = amt > 0 && amt < 1e13, sum = 0;
      partners.forEach(function (p) {
        p.share = ok && p.held ? Math.floor(amt * p.held / base + 0.5) : 0;
        sum += p.share;
      });
      var left = ok ? amt - sum : 0;
      if (left) top.share += left;

      partners.forEach(function (p) {
        var pc = p.held / base * 100;
        p.tr.classList.toggle('out', !p.held);
        p.pct.textContent = p.held ? (Math.round(pc * 10) / 10) + '%' : 'Joins ' + dayLabel(p.day).replace(' ' + YEAR, '');
        p.capTd.textContent = p.held ? whole.format(p.held / PAISA) : '–';
        p.bar.style.width = (p.held ? pc : 0) + '%';
        p.payTd.textContent = tk(p.share);
      });
      capEl.textContent = whole.format(base / PAISA);
      totEl.textContent = ok ? tk(amt) : '–';

      var icon = '<svg class="ico" aria-hidden="true"><use href="#i-' + (ok ? 'check' : 'info') + '"/></svg>';
      var msg;
      if (!ok) msg = 'Type an amount above ৳0 to see the split.';
      else {
        msg = 'Adds up exactly to ৳' + tk(amt) + '.';
        if (left) msg += ' The odd ' + tk(Math.abs(left)) + ' went to ' + top.name + ', the largest holder.';
        var out = partners.filter(function (p) { return !p.held; }).map(function (p) { return p.name; });
        if (out.length) msg += ' ' + out.join(' and ') + ' had not joined by this date and ' + (out.length > 1 ? 'get' : 'gets') + ' nothing from this return.';
      }
      note.classList.toggle('warn', !ok);
      note.innerHTML = icon + '<span>' + msg + '</span>';
    }

    amtIn.addEventListener('input', render);
    amtIn.addEventListener('blur', function () { var a = parseAmt(amtIn.value); if (a > 0) amtIn.value = tk(a); });
    dayIn.addEventListener('input', render);
    presets.forEach(function (b) {
      b.addEventListener('click', function () { amtIn.value = tk(Math.round(Number(b.dataset.amt) * PAISA)); render(); });
    });
    // Clicking the chart moves the date too
    sim.querySelector('.tl-chart').addEventListener('click', function (e) {
      var r = e.currentTarget.getBoundingClientRect();
      dayIn.value = Math.max(0, Math.min(364, Math.round((e.clientX - r.left) / r.width * 365 - .5))); render();
    });
    render();
  }

  // ---------- Fanned deck of screens ----------
  var deck = document.getElementById('deck'), strip = document.querySelector('#screens .strip');
  if (deck && strip) {
    var figs = [].slice.call(strip.querySelectorAll('figure')).map(function (f) {
      var img = f.querySelector('img'), cap = f.querySelector('figcaption');
      var small = cap.querySelector('small');
      return { src: img.getAttribute('src'), alt: img.alt, title: cap.firstChild.textContent.trim(), desc: small ? small.textContent : '' };
    });
    var n = figs.length, cur = 0, cards = [], ticks = [];
    var nEl = document.getElementById('deck-n'), tEl = document.getElementById('deck-t'), dEl = document.getElementById('deck-d');
    var tickBox = document.getElementById('deck-ticks');
    deck.parentNode.querySelector('.deck-count span').textContent = '/ ' + String(n).padStart(2, '0');

    figs.forEach(function (f, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'card-s';
      b.innerHTML = '<img src="' + f.src + '" alt="" width="720" height="1280" loading="lazy" draggable="false">';
      b.addEventListener('click', function () {
        if (dragged) return;
        if (i === cur) { if (window.openLightbox) window.openLightbox(f.src, f.alt, b); }
        else go(i);
      });
      deck.appendChild(b); cards.push(b);
      var t = document.createElement('button');
      t.type = 'button'; t.setAttribute('aria-label', 'Show screen ' + (i + 1) + ': ' + f.title);
      t.addEventListener('click', function () { go(i); });
      tickBox.appendChild(t); ticks.push(t);
    });

    function go(i) {
      cur = (i + n) % n;
      cards.forEach(function (c, k) {
        var o = k - cur;
        if (o > n / 2) o -= n; else if (o < -n / 2) o += n;
        var a = Math.abs(o);
        c.style.setProperty('--o', o); c.style.setProperty('--a', a);
        c.classList.toggle('far', a >= 3);
        if (o === 0) { c.setAttribute('aria-current', 'true'); c.tabIndex = 0; c.setAttribute('aria-label', figs[k].alt + '. Open full size'); }
        else { c.removeAttribute('aria-current'); c.tabIndex = -1; c.setAttribute('aria-label', figs[k].alt + '. Bring to front'); }
      });
      ticks.forEach(function (t, k) { t.setAttribute('aria-current', String(k === cur)); });
      nEl.textContent = String(cur + 1).padStart(2, '0');
      tEl.textContent = figs[cur].title; dEl.textContent = figs[cur].desc;
    }
    document.querySelectorAll('.deck-ctrl .round').forEach(function (b) {
      b.addEventListener('click', function () { go(cur + Number(b.dataset.dir)); });
    });
    deck.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { go(cur + 1); e.preventDefault(); }
      else if (e.key === 'ArrowLeft') { go(cur - 1); e.preventDefault(); }
    });
    // Swipe
    var x0 = null, dragged = false;
    deck.addEventListener('pointerdown', function (e) { x0 = e.clientX; dragged = false; });
    deck.addEventListener('pointerup', function (e) {
      if (x0 === null) return;
      var dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) { dragged = true; go(cur + (dx < 0 ? 1 : -1)); setTimeout(function () { dragged = false; }, 0); }
    });
    go(0);
  }
})();
