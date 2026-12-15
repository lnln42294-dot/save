/* SaveBite — composants d'interface partagés */
(function () {
  'use strict';

  /* ---------- icônes (traits, style uniforme) ---------- */
  var P = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    heart: '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.7 0-3 .8-4.5 2.5C10.5 3.8 9.2 3 7.5 3A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    store: '<path d="m3 9 1.5-5h15L21 9"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M5 21V12M19 21V12M3 21h18"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    ticket: '<path d="M3 9a2 2 0 0 0 0 6v3a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-3a2 2 0 0 1 0-6V6a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1z"/><path d="M13 5v2M13 11v2M13 17v2"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
    leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10z"/><path d="M2 21c0-3 1.9-5.3 5.3-7"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
    play: '<path d="m6 3 14 9-14 9z"/>',
    phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'
  };
  function icon(name, size) {
    size = size || 18;
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[name] || '') + '</svg>';
  }

  /* ---------- illustrations des paniers ---------- */
  var ART = {
    boulangerie: '<path d="M10 66c0-18 16-32 38-32s38 14 38 32v6H10z" fill="#c98a3b"/><path d="M10 66c0-18 16-32 38-32 6 0 12 1 17 3-30-2-47 12-50 31H10z" fill="#dba35a"/><path d="M34 44l6 14M50 40l5 15M64 44l4 13" stroke="#f6dca8" stroke-width="4" stroke-linecap="round"/><rect x="10" y="72" width="76" height="6" rx="3" fill="#a46c25"/>',
    patisserie: '<path d="M14 70h68l-8-30H22z" fill="#f2b8ae"/><path d="M22 40h52l-4-14H26z" fill="#fff3e6"/><path d="M26 26c4-8 14-8 22-8s18 0 22 8z" fill="#c93b26" opacity=".0"/><circle cx="48" cy="22" r="8" fill="#c93b26"/><path d="M48 14c0-6 4-9 8-10" stroke="#1f7a55" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M14 70h68v8H14z" fill="#d98e80"/><path d="M26 52h44" stroke="#fff3e6" stroke-width="4" stroke-linecap="round"/>',
    restaurant: '<path d="M10 48h76c0 20-14 32-38 32S10 68 10 48z" fill="#1f7a55"/><path d="M10 48h76" stroke="#0e3b2c" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="40" r="10" fill="#f4b63f"/><circle cx="52" cy="36" r="11" fill="#c93b26"/><circle cx="68" cy="42" r="8" fill="#fff3e6"/><path d="M22 44c6-4 12-4 18 0" stroke="#0e3b2c" stroke-width="3" fill="none" stroke-linecap="round" opacity=".0"/>',
    supermarche: '<path d="M16 40h64l-6 40H22z" fill="#b9a15f"/><path d="M30 40c0-14 8-22 18-22s18 8 18 22" stroke="#7a6a34" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="36" cy="34" r="10" fill="#c93b26"/><circle cx="58" cy="32" r="11" fill="#f4b63f"/><path d="M48 24c4-6 12-6 16-4-2 6-8 8-16 4z" fill="#1f7a55"/><path d="M30 54v18M48 54v18M66 54v18" stroke="#8d7a3e" stroke-width="3" stroke-linecap="round"/>',
    cafe: '<path d="M18 38h46v22c0 12-10 20-23 20S18 72 18 60z" fill="#fff3e6"/><path d="M64 44h8a8 8 0 0 1 0 18h-9" stroke="#fff3e6" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M18 38h46v8H18z" fill="#7a4a24"/><path d="M30 28c-4-6 4-8 0-14M44 28c-4-6 4-8 0-14M58 28c-4-6 4-8 0-14" stroke="#8d7a5f" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M14 84h54" stroke="#a88d6e" stroke-width="4" stroke-linecap="round"/>'
  };
  function art(cat) {
    return '<svg viewBox="0 0 96 96" role="img" aria-label="' + esc(catLabel(cat)) + '">' + (ART[cat] || ART.restaurant) + '</svg>';
  }
  function catLabel(id) {
    var c = SB.CATEGORIES.filter(function (x) { return x.id === id; })[0];
    return c ? c.label : 'Commerce';
  }

  /* ---------- formats ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function fcfa(n) { return Math.round(n).toLocaleString('fr-FR').replace(/ | /g, ' ') + ' FCFA'; }
  function num(n) { return Math.round(n).toLocaleString('fr-FR'); }
  function hhmm(iso) { return new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }).replace(':', 'h'); }
  function dateFr(iso) { return new Date(iso).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }); }
  function sameDay(a, b) { return a.toDateString() === b.toDateString(); }
  function dayWord(iso) {
    var d = new Date(iso), now = new Date();
    if (sameDay(d, now)) return 'Aujourd’hui';
    var t = new Date(now.getTime() + 86400000);
    if (sameDay(d, t)) return 'Demain';
    return dateFr(iso);
  }
  function duration(ms) {
    var m = Math.max(0, Math.round(ms / 60000));
    if (m >= 60) return Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0');
    return m + ' min';
  }
  /* Texte et ton du compte à rebours selon l'état du panier */
  function timing(b) {
    var now = Date.now(), st = new Date(b.start).getTime(), en = new Date(b.end).getTime();
    if (b.status === 'soldout') return { text: 'Épuisé', tone: 'mute' };
    if (now >= en || b.status === 'expired') return { text: 'Terminé', tone: 'mute' };
    if (now < st) return { text: 'Dans ' + duration(st - now), tone: '' };
    var left = en - now;
    return { text: 'Ferme dans ' + duration(left), tone: left <= 30 * 60000 ? 'alert' : left <= 60 * 60000 ? 'warn' : '' };
  }
  function tick(root) {
    (root || document).querySelectorAll('[data-timing]').forEach(function (el) {
      var t = timing({ start: el.dataset.start, end: el.dataset.end, status: el.dataset.status });
      el.textContent = t.text;
      el.className = 'chip' + (t.tone ? ' chip-' + t.tone : '');
    });
  }
  setInterval(function () { tick(); }, 30000);

  /* ---------- ticket (carte de panier) ---------- */
  function ticket(b, opt) {
    opt = opt || {};
    var t = timing(b), off = b.status === 'soldout' || b.status === 'expired';
    var stock = '';
    if (!off && b.qty <= 2) stock = '<span class="chip chip-alert">Plus que ' + b.qty + '</span>';
    return '<article class="ticket' + (opt.compact ? ' ticket-compact' : '') + (off ? ' is-off' : '') + '" data-bag="' + esc(b.id) + '" tabindex="0" role="button" aria-label="' + esc(b.merchant.name + ', ' + b.title + ', ' + fcfa(b.price)) + '">' +
      '<div class="ticket-art cat-' + esc(b.merchant.category) + '">' + art(b.merchant.category) + '</div>' +
      '<div class="ticket-body">' +
        '<div class="ticket-top"><h3>' + esc(b.merchant.name) + '</h3>' +
        (opt.noFav ? '' : '<button class="fav" type="button" data-fav="' + esc(b.id) + '" aria-pressed="' + b.fav + '" aria-label="' + (b.fav ? 'Retirer des favoris' : 'Ajouter aux favoris') + '">' + icon('heart', 20) + '</button>') + '</div>' +
        '<p class="ticket-sub">' + esc(b.title) + '</p>' +
        '<div class="ticket-meta"><span>' + icon('pin', 14) + esc(b.merchant.quartier) + '</span><span>' + icon('clock', 14) + hhmm(b.start) + ' à ' + hhmm(b.end) + '</span></div>' +
        '<div class="ticket-foot"><div class="price"><strong>' + fcfa(b.price) + '</strong><s>' + num(b.originalPrice) + '</s></div>' +
        '<span class="' + 'chip' + (t.tone ? ' chip-' + t.tone : '') + '" data-timing data-start="' + b.start + '" data-end="' + b.end + '" data-status="' + b.status + '">' + t.text + '</span>' + stock + '</div>' +
      '</div></article>';
  }

  /* ---------- dialogues et messages ---------- */
  function openDialog(html, opt) {
    opt = opt || {};
    var d = document.createElement('dialog');
    d.innerHTML = '<div class="dialog-inner">' + html + '</div>';
    document.body.appendChild(d);
    d.addEventListener('click', function (e) {
      if (e.target === d) d.close();
      var c = e.target.closest('[data-close]'); if (c) d.close();
    });
    d.addEventListener('close', function () { d.remove(); if (opt.onClose) opt.onClose(); });
    d.showModal();
    return d;
  }
  function toast(msg, kind) {
    var w = document.querySelector('.toast-wrap');
    if (!w) { w = document.createElement('div'); w.className = 'toast-wrap'; w.setAttribute('role', 'status'); w.setAttribute('aria-live', 'polite'); document.body.appendChild(w); }
    var t = document.createElement('div'); t.className = 'toast ' + (kind || 'ok');
    t.innerHTML = (kind === 'error' ? icon('info') : icon('check')) + '<span>' + esc(msg) + '</span>';
    w.appendChild(t);
    setTimeout(function () { t.remove(); }, 3800);
  }

  /* ---------- ticket de retrait (QR + code) ---------- */
  function qrSvg(text) {
    try {
      if (typeof window.qrcode !== 'function') return '';
      var q = window.qrcode(0, 'M'); q.addData(text); q.make();
      return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
    } catch (e) { return ''; }
  }
  function passHTML(o, extra) {
    var qr = qrSvg(o.code);
    return '<div class="pass">' +
      '<p class="pass-title">' + esc(o.merchantName) + '</p>' +
      '<p class="pass-sub">' + esc(o.bagTitle) + (o.qty > 1 ? ' (x' + o.qty + ')' : '') + '</p>' +
      (qr ? '<div class="qr" aria-label="QR code de retrait">' + qr + '</div>' : '') +
      '<p class="code" aria-label="Code de retrait">' + esc(o.code) + '</p>' +
      '<p class="pass-sub" style="margin-top:6px">Montrez ce code au commerçant</p></div>' + (extra || '');
  }
  function showPass(o) {
    var when = o.start ? '<div class="detail-facts"><div>' + icon('clock') + '<span><b>' + esc(dayWord(o.start)) + ', de ' + hhmm(o.start) + ' à ' + hhmm(o.end) + '</b></span></div>' +
      (o.address ? '<div>' + icon('pin') + '<span>' + esc(o.address) + '</span></div>' : '') + '</div>' : '';
    return openDialog('<div class="dialog-head"><h2>Votre ticket de retrait</h2><button class="icon-btn" data-close aria-label="Fermer">' + icon('x') + '</button></div>' + passHTML(o, when) +
      '<button class="btn btn-ghost btn-block" data-close>Fermer</button>');
  }

  /* ---------- en-tête, pied de page, navigation mobile ---------- */
  function renderChrome(active, opt) {
    opt = opt || {};
    var u = SB.session();
    var isPro = u && u.role === 'merchant';
    var links = isPro
      ? [['merchant.html', 'Tableau de bord', 'merchant']]
      : [['explore.html', 'Découvrir', 'explore'], ['orders.html', 'Mes commandes', 'orders']].concat(u ? [] : [['login.html?mode=signup&role=merchant', 'Commerçants', 'merchant']]);
    var nav = links.map(function (l) { return '<a href="' + l[0] + '"' + (active === l[2] ? ' aria-current="page"' : '') + '>' + l[1] + '</a>'; }).join('');
    var right;
    if (u) {
      right = '<details class="user-menu"><summary><span class="avatar">' + esc(u.name.trim()[0].toUpperCase()) + '</span><span>' + esc(u.name.split(' ')[0]) + '</span>' + icon('chevron', 16) + '</summary><div class="menu">' +
        (isPro ? '<a href="merchant.html">' + icon('store') + 'Tableau de bord</a>' : '<a href="orders.html">' + icon('ticket') + 'Mes commandes</a>') +
        '<button type="button" data-logout>' + icon('logout') + 'Se déconnecter</button></div></details>';
    } else {
      right = '<a class="btn btn-ghost btn-sm" href="login.html">Se connecter</a><a class="btn btn-primary btn-sm" href="login.html?mode=signup">Créer un compte</a>';
    }
    var banner = '<div class="demo-banner"><strong>Version de démonstration.</strong> Les paiements sont simulés et les données restent sur cet appareil.</div>';
    var header = banner + '<header class="site-header"><div class="container"><a class="logo" href="index.html" aria-label="SaveBite Yaoundé, accueil">' +
      '<svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><rect width="34" height="34" rx="10" fill="#0e3b2c"/><path d="M9 13h16l-1.4 12.2a1.5 1.5 0 0 1-1.5 1.3H11.9a1.5 1.5 0 0 1-1.5-1.3z" fill="#f4b63f"/><path d="M13 13v-1.5a4 4 0 0 1 8 0V13" stroke="#f4b63f" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M17 23c-2.6-.2-4-1.8-4-4 2.6 0 4 1.4 4 4zm0 0c0-2.6 1.4-4 4-4 0 2.4-1.5 3.8-4 4z" fill="#0e3b2c"/></svg>' +
      '<span>SaveBite <small>Yaoundé</small></span></a><nav class="nav" aria-label="Navigation principale">' + nav + '</nav><div class="header-actions">' + right + '</div></div></header>';
    var h = document.getElementById('site-header'); if (h) h.innerHTML = header;

    var f = document.getElementById('site-footer');
    if (f) f.innerHTML = '<footer class="site-footer"><div class="container"><div><a class="logo" href="index.html" style="color:#fff">SaveBite <small style="color:#9fbfae">Yaoundé</small></a><p style="margin-top:12px;max-width:34ch">Des paniers à petit prix pour sauver les invendus des commerces de Yaoundé.</p></div>' +
      '<div><h4>Pour les gourmands</h4><a href="explore.html">Découvrir les paniers</a><a href="orders.html">Mes commandes</a><a href="index.html#faq">Questions fréquentes</a></div>' +
      '<div><h4>Pour les commerçants</h4><a href="login.html?mode=signup&role=merchant">Devenir partenaire</a><a href="merchant.html">Espace commerçant</a></div>' +
      '<div class="legal">&copy; ' + new Date().getFullYear() + ' SaveBite Yaoundé. Ensemble contre le gaspillage alimentaire au Cameroun.</div></div></footer>';

    if (!isPro && !opt.noBottomNav) {
      var b = document.createElement('nav'); b.className = 'bottom-nav'; b.setAttribute('aria-label', 'Navigation mobile');
      b.innerHTML = '<a href="explore.html"' + (active === 'explore' ? ' aria-current="page"' : '') + '>' + icon('compass', 22) + 'Découvrir</a>' +
        '<a href="orders.html"' + (active === 'orders' ? ' aria-current="page"' : '') + '>' + icon('ticket', 22) + 'Commandes</a>' +
        '<a href="' + (u ? 'orders.html' : 'login.html') + '"' + (active === 'login' ? ' aria-current="page"' : '') + '>' + icon('user', 22) + (u ? 'Compte' : 'Connexion') + '</a>';
      document.body.appendChild(b); document.body.classList.add('has-bottom-nav');
    }
    document.querySelectorAll('[data-logout]').forEach(function (btn) {
      btn.addEventListener('click', function () { SB.logout(); location.href = 'index.html'; });
    });
  }

  /* Redirige vers la connexion si besoin. Renvoie l'utilisateur, ou null si redirigé. */
  function requireRole(role) {
    var u = SB.session();
    if (!u || (role && u.role !== role)) {
      var next = encodeURIComponent(location.pathname.split('/').pop() + location.search);
      location.replace('login.html?next=' + next + (role ? '&role=' + role : '') + (u ? '&wrong=1' : ''));
      return null;
    }
    return u;
  }

  /* Gestion commune des favoris + clic sur ticket */
  function bindTickets(root, onOpen, onFav) {
    root.addEventListener('click', function (e) {
      var fav = e.target.closest('[data-fav]');
      if (fav) {
        e.stopPropagation();
        var on = SB.toggleFav(fav.dataset.fav);
        fav.setAttribute('aria-pressed', on); fav.setAttribute('aria-label', on ? 'Retirer des favoris' : 'Ajouter aux favoris');
        if (onFav) onFav(fav.dataset.fav, on);
        return;
      }
      var t = e.target.closest('.ticket'); if (t) onOpen(t.dataset.bag);
    });
    root.addEventListener('keydown', function (e) {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('ticket')) { e.preventDefault(); onOpen(e.target.dataset.bag); }
    });
  }

  window.UI = { icon: icon, art: art, catLabel: catLabel, esc: esc, fcfa: fcfa, num: num, hhmm: hhmm, dayWord: dayWord, dateFr: dateFr, duration: duration, timing: timing, tick: tick, ticket: ticket, openDialog: openDialog, toast: toast, passHTML: passHTML, showPass: showPass, renderChrome: renderChrome, requireRole: requireRole, bindTickets: bindTickets };
})();
