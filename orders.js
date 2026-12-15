(function () {
  'use strict';
  var user = UI.requireRole('client');
  if (!user) return;
  UI.renderChrome('orders');

  var tab = 'active', all = [];
  var list = document.getElementById('list');

  var STATUS = {
    confirmed: ['À récupérer', 'warn'], collected: ['Récupérée', ''], cancelled: ['Annulée', 'mute']
  };

  function stats() {
    var done = all.filter(function (o) { return o.status === 'collected'; });
    var n = done.reduce(function (s, o) { return s + o.qty; }, 0);
    var spent = done.reduce(function (s, o) { return s + o.total; }, 0);
    document.getElementById('stats').innerHTML =
      '<div class="stat-pill"><b>' + n + '</b> panier' + (n > 1 ? 's' : '') + ' sauvé' + (n > 1 ? 's' : '') + '</div>' +
      '<div class="stat-pill"><b>' + (Math.round(n * SB.CO2_PER_BASKET * 10) / 10).toLocaleString('fr-FR') + ' kg</b> de CO₂ évités</div>' +
      '<div class="stat-pill"><b>' + UI.fcfa(spent) + '</b> dépensés</div>';
  }

  function render() {
    document.querySelectorAll('.tab').forEach(function (t) { t.setAttribute('aria-selected', t.dataset.tab === tab); });
    var rows = all.filter(function (o) { return tab === 'active' ? o.status === 'confirmed' : o.status !== 'confirmed'; });
    if (!rows.length) {
      list.innerHTML = '<div class="empty">' + UI.icon('ticket', 40) + '<h3>' + (tab === 'active' ? 'Aucun panier à récupérer' : 'Pas encore d’historique') + '</h3><p>' +
        (tab === 'active' ? 'Réservez un panier pour recevoir votre ticket de retrait.' : 'Vos commandes terminées ou annulées apparaîtront ici.') + '</p>' +
        '<a class="btn btn-primary" href="explore.html">Découvrir les paniers</a></div>';
      return;
    }
    list.innerHTML = rows.map(function (o) {
      var s = STATUS[o.status] || ['', ''];
      var when = o.start ? UI.dayWord(o.start) + ', ' + UI.hhmm(o.start) + ' à ' + UI.hhmm(o.end) : UI.dateFr(o.createdAt);
      var actions = '';
      if (o.status === 'confirmed') {
        actions = '<button class="btn btn-primary btn-sm" data-pass="' + o.id + '">Voir le ticket</button>' +
          (o.canCancel ? '<button class="btn btn-ghost btn-sm" data-cancel="' + o.id + '">Annuler</button>' : '');
      }
      return '<article class="order"><div class="order-art cat-' + UI.esc(o.category || 'restaurant') + '">' + UI.art(o.category || 'restaurant') + '</div>' +
        '<div class="order-main"><h3>' + UI.esc(o.merchantName) + '</h3>' +
        '<p>' + UI.esc(o.bagTitle) + (o.qty > 1 ? ' (x' + o.qty + ')' : '') + '</p>' +
        '<p>' + UI.esc(when) + ' · ' + UI.fcfa(o.total) + '</p></div>' +
        '<div class="order-actions"><span class="chip' + (s[1] ? ' chip-' + s[1] : '') + '">' + s[0] + '</span>' + actions + '</div></article>';
    }).join('');
  }

  async function load() { all = await SB.listOrders(); stats(); render(); }

  document.querySelector('.tabs').addEventListener('click', function (e) {
    var t = e.target.closest('[data-tab]'); if (!t) return; tab = t.dataset.tab; render();
  });
  list.addEventListener('click', async function (e) {
    var p = e.target.closest('[data-pass]');
    if (p) { UI.showPass(all.filter(function (o) { return o.id === p.dataset.pass; })[0]); return; }
    var c = e.target.closest('[data-cancel]');
    if (c) {
      var d = UI.openDialog('<div class="dialog-head"><h2>Annuler cette commande ?</h2><button class="icon-btn" data-close aria-label="Fermer">' + UI.icon('x') + '</button></div>' +
        '<p class="muted" style="margin-bottom:20px">Le panier sera remis en vente et votre ticket ne sera plus valable.</p>' +
        '<div style="display:grid;gap:10px"><button class="btn btn-danger" id="yes">Oui, annuler</button><button class="btn btn-ghost" data-close>Garder ma commande</button></div>');
      d.querySelector('#yes').onclick = async function () {
        try { await SB.cancelOrder(c.dataset.cancel); d.close(); UI.toast('Commande annulée'); load(); }
        catch (err) { d.close(); UI.toast(err.userMessage || 'Annulation impossible', 'error'); load(); }
      };
    }
  });

  load();
})();
