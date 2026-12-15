(function () {
  'use strict';
  var user = UI.requireRole('merchant');
  if (!user) return;
  UI.renderChrome('merchant', { noBottomNav: true });

  var shop = SB.merchant();
  var $ = function (id) { return document.getElementById(id); };
  $('hello').textContent = 'Bonjour, ' + shop.name;
  $('place').textContent = UI.catLabel(shop.category) + ' à ' + shop.quartier + ', ' + shop.address;
  $('new-bag').innerHTML = UI.icon('plus', 18) + 'Nouveau panier';

  /* ---------- indicateurs ---------- */
  function renderKpis(s) {
    $('kpis').innerHTML =
      '<div class="kpi accent"><div class="v">' + UI.num(s.revenueToday) + ' <small>FCFA</small></div><div class="l">Chiffre d’affaires du jour</div></div>' +
      '<div class="kpi"><div class="v">' + s.soldToday + '</div><div class="l">Paniers vendus aujourd’hui</div></div>' +
      '<div class="kpi"><div class="v">' + s.pending + '</div><div class="l">À remettre aux clients</div></div>' +
      '<div class="kpi"><div class="v">' + String(s.co2Total).replace('.', ',') + ' <small>kg</small></div><div class="l">CO₂ évités au total</div></div>';
  }

  function renderChart(days) {
    var W = 560, H = 190, pad = 28, bw = 44, max = Math.max.apply(null, days.map(function (d) { return d.qty; }).concat([4]));
    var step = (W - pad * 2) / days.length, out = '';
    days.forEach(function (d, i) {
      var h = Math.round((d.qty / max) * (H - 60)), x = pad + i * step + (step - bw) / 2, y = H - 30 - h;
      out += '<rect class="' + (d.today ? 'bar today' : 'bar') + '" x="' + x + '" y="' + y + '" width="' + bw + '" height="' + Math.max(h, 2) + '" rx="8"/>' +
        '<text class="val" x="' + (x + bw / 2) + '" y="' + (y - 8) + '" text-anchor="middle">' + d.qty + '</text>' +
        '<text x="' + (x + bw / 2) + '" y="' + (H - 8) + '" text-anchor="middle"' + (d.today ? ' class="val"' : '') + '>' + UI.esc(d.today ? 'Auj.' : d.label) + '</text>';
    });
    var summary = days.map(function (d) { return d.label + ' : ' + d.qty; }).join(', ');
    $('chart').innerHTML = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Paniers vendus par jour. ' + UI.esc(summary) + '"><line x1="' + pad + '" x2="' + (W - pad) + '" y1="' + (H - 30) + '" y2="' + (H - 30) + '" stroke="#dce2d8"/>' + out + '</svg>';
  }

  /* ---------- retraits ---------- */
  function renderPending(orders) {
    var rows = orders.filter(function (o) { return o.status === 'confirmed'; }).reverse();
    $('pending-count').textContent = rows.length + ' en attente';
    $('pending').innerHTML = rows.length ? rows.map(function (o) {
      return '<div class="pick-row"><div class="who"><b>' + UI.esc(o.customerName) + '</b><span>' + UI.esc(o.bagTitle) + (o.qty > 1 ? ' (x' + o.qty + ')' : '') + ', ' + UI.fcfa(o.total) + '</span></div>' +
        '<span class="code">' + UI.esc(o.code) + '</span><button class="btn btn-primary btn-sm" data-collect="' + o.id + '">Marquer remis</button></div>';
    }).join('') : '<div class="empty" style="padding:24px 10px">' + UI.icon('ticket', 36) + '<h3>Aucun retrait en attente</h3><p>Les réservations de vos clients apparaîtront ici avec leur code.</p></div>';
  }

  /* ---------- paniers ---------- */
  var STATUS = { open: ['En vente', ''], upcoming: ['Bientôt ouvert', 'warn'], soldout: ['Épuisé', 'mute'], expired: ['Terminé', 'mute'], paused: ['En pause', 'mute'] };
  function renderBags(bags) {
    if (!bags.length) { $('bags').innerHTML = '<div class="empty" style="padding:24px 10px">' + UI.icon('bag', 36) + '<h3>Aucun panier publié</h3><p>Publiez votre premier panier pour que les clients de votre quartier puissent le réserver.</p></div>'; return; }
    $('bags').innerHTML = bags.map(function (b) {
      var s = STATUS[b.status] || ['', ''];
      return '<div class="bag-row"><div class="bag-row-top"><div><h3>' + UI.esc(b.title) + '</h3><p>' + UI.hhmm(b.start) + ' à ' + UI.hhmm(b.end) + ', ' + UI.fcfa(b.price) + ' <s>' + UI.num(b.originalPrice) + '</s></p></div>' +
        '<span class="chip' + (s[1] ? ' chip-' + s[1] : '') + '">' + s[0] + '</span></div>' +
        '<div class="bag-row-bottom"><div class="stepper" role="group" aria-label="Stock de ' + UI.esc(b.title) + '"><button type="button" data-qty="-1" data-id="' + b.id + '" aria-label="Retirer un panier"' + (b.qty <= 0 ? ' disabled' : '') + '>' + UI.icon('minus', 16) + '</button><output aria-live="polite">' + b.qty + '</output><button type="button" data-qty="1" data-id="' + b.id + '" aria-label="Ajouter un panier">' + UI.icon('plus', 16) + '</button></div>' +
        '<div style="display:flex;gap:6px"><button class="btn btn-ghost btn-sm" data-edit="' + b.id + '">' + UI.icon('edit', 15) + 'Modifier</button>' +
        (b.status !== 'expired' ? '<button class="btn btn-ghost btn-sm" data-pause="' + b.id + '">' + (b.active ? UI.icon('pause', 15) + 'Mettre en pause' : UI.icon('play', 15) + 'Reprendre') + '</button>' : '') + '</div></div></div>';
    }).join('');
  }

  var cache = { bags: [] };
  async function refresh() {
    var res = await Promise.all([SB.merchantStats(), SB.merchantOrders(), SB.merchantBags()]);
    renderKpis(res[0]); renderChart(res[0].days); renderPending(res[1]); cache.bags = res[2]; renderBags(res[2]);
  }

  /* ---------- actions ---------- */
  $('scan').addEventListener('submit', async function (e) {
    e.preventDefault();
    var err = $('scan-err'), v = $('code').value;
    err.classList.add('hidden');
    if (!v.trim()) { err.textContent = 'Saisissez le code affiché sur le téléphone du client.'; err.classList.remove('hidden'); return; }
    try { var o = await SB.collectOrder(v); $('code').value = ''; UI.toast('Retrait validé pour ' + o.customerName); refresh(); }
    catch (ex) { err.textContent = ex.userMessage || 'Validation impossible.'; err.classList.remove('hidden'); }
  });
  $('pending').addEventListener('click', async function (e) {
    var b = e.target.closest('[data-collect]'); if (!b) return;
    try { var o = await SB.collectOrder(b.dataset.collect); UI.toast('Retrait validé pour ' + o.customerName); refresh(); }
    catch (ex) { UI.toast(ex.userMessage || 'Validation impossible', 'error'); }
  });
  $('bags').addEventListener('click', async function (e) {
    var q = e.target.closest('[data-qty]'), p = e.target.closest('[data-pause]'), ed = e.target.closest('[data-edit]');
    try {
      if (q) { await SB.adjustQty(q.dataset.id, parseInt(q.dataset.qty, 10)); refresh(); }
      else if (p) { var b = await SB.togglePause(p.dataset.pause); UI.toast(b.active ? 'Panier de nouveau en vente' : 'Panier mis en pause'); refresh(); }
      else if (ed) { bagForm(cache.bags.filter(function (x) { return x.id === ed.dataset.edit; })[0]); }
    } catch (ex) { UI.toast(ex.userMessage || 'Action impossible', 'error'); }
  });
  $('new-bag').addEventListener('click', function () { bagForm(null); });

  /* ---------- formulaire panier ---------- */
  function timeValue(ms) { var d = new Date(ms); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
  function todayAt(hhmm) { var p = hhmm.split(':'); var d = new Date(); d.setHours(+p[0], +p[1], 0, 0); return d.toISOString(); }

  function bagForm(b) {
    var edit = !!b, now = Date.now();
    var startV = b ? timeValue(new Date(b.start)) : timeValue(Math.ceil((now + 20 * 60000) / 900000) * 900000);
    var endV = b ? timeValue(new Date(b.end)) : timeValue(Math.ceil((now + 140 * 60000) / 900000) * 900000);
    var d = UI.openDialog(
      '<div class="dialog-head"><h2>' + (edit ? 'Modifier le panier' : 'Nouveau panier') + '</h2><button class="icon-btn" data-close aria-label="Fermer">' + UI.icon('x') + '</button></div>' +
      '<form id="bag-form" novalidate>' +
        '<div class="field"><label for="f-title">Titre du panier</label><input id="f-title" maxlength="100" placeholder="Panier surprise viennoiseries" value="' + UI.esc(b ? b.title : '') + '"></div>' +
        '<div class="field"><label for="f-desc">Description</label><textarea id="f-desc" maxlength="300" placeholder="Que peut contenir le panier ? Les clients aiment savoir à quoi s’attendre.">' + UI.esc(b ? b.description : '') + '</textarea></div>' +
        '<div class="row"><div class="field"><label for="f-op">Valeur initiale (FCFA)</label><input id="f-op" type="number" inputmode="numeric" min="100" step="100" value="' + (b ? b.originalPrice : '') + '"></div>' +
        '<div class="field"><label for="f-price">Prix SaveBite (FCFA)</label><input id="f-price" type="number" inputmode="numeric" min="100" step="100" value="' + (b ? b.price : '') + '"></div></div>' +
        '<div class="row"><div class="field"><label for="f-start">Retrait dès</label><input id="f-start" type="time" value="' + startV + '"></div>' +
        '<div class="field"><label for="f-end">Retrait jusqu’à</label><input id="f-end" type="time" value="' + endV + '"></div></div>' +
        '<div class="field"><label for="f-qty">Nombre de paniers</label><input id="f-qty" type="number" inputmode="numeric" min="1" max="99" value="' + (b ? b.qty : 5) + '"><p class="hint">Les horaires s’appliquent à aujourd’hui.</p></div>' +
        '<p class="form-error hidden" id="f-err" role="alert"></p>' +
        '<button class="btn btn-primary btn-block" type="submit">' + (edit ? 'Enregistrer les modifications' : 'Publier le panier') + '</button>' +
      '</form>');
    d.querySelector('#bag-form').addEventListener('submit', async function (e) {
      e.preventDefault();
      var g = function (id) { return d.querySelector('#' + id).value; };
      try {
        await SB.saveBag({ id: b && b.id, title: g('f-title'), description: g('f-desc'), originalPrice: g('f-op'), price: g('f-price'), qty: g('f-qty'), start: todayAt(g('f-start')), end: todayAt(g('f-end')) });
        d.close(); UI.toast(edit ? 'Panier modifié' : 'Panier publié'); refresh();
      } catch (ex) { var er = d.querySelector('#f-err'); er.textContent = ex.userMessage || 'Enregistrement impossible.'; er.classList.remove('hidden'); }
    });
    d.querySelector('#f-title').focus();
  }

  refresh();
  setInterval(refresh, 60000);
})();
