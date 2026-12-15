(function () {
  'use strict';
  UI.renderChrome('explore');

  var params = new URLSearchParams(location.search);
  var state = { q: '', quartier: params.get('quartier') || '', category: '', sort: 'ending', onlyAvailable: true, onlyFavs: false };

  var el = {
    q: document.getElementById('q'), sort: document.getElementById('sort'),
    fq: document.getElementById('f-quartier'), fc: document.getElementById('f-cat'),
    avail: document.getElementById('f-avail'), favs: document.getElementById('f-favs'),
    count: document.getElementById('count'), results: document.getElementById('results')
  };
  document.getElementById('q-icon').innerHTML = UI.icon('search', 18);

  function chips(target, items, key) {
    target.innerHTML = items.map(function (it) {
      return '<button type="button" class="chip-btn" data-v="' + UI.esc(it.id) + '" aria-pressed="' + (state[key] === it.id) + '">' + UI.esc(it.label) + '</button>';
    }).join('');
  }
  function renderFilters() {
    chips(el.fq, [{ id: '', label: 'Tous' }].concat(SB.QUARTIERS.map(function (q) { return { id: q, label: q }; })), 'quartier');
    chips(el.fc, [{ id: '', label: 'Tous' }].concat(SB.CATEGORIES), 'category');
  }

  async function render() {
    var list = await SB.listBags(state);
    el.count.textContent = list.length === 0 ? '' : list.length + (list.length > 1 ? ' paniers trouvés' : ' panier trouvé');
    if (!list.length) {
      var hasFilter = state.q || state.quartier || state.category || state.onlyFavs;
      el.results.style.display = 'block';
      el.results.innerHTML = '<div class="empty">' + UI.icon('bag', 40) + '<h3>' + (state.onlyFavs ? 'Aucun favori pour le moment' : 'Aucun panier ne correspond') + '</h3><p>' +
        (hasFilter ? 'Essayez un autre quartier, un autre type de commerce ou effacez la recherche.' : 'Revenez un peu plus tard : les commerçants publient de nouveaux paniers chaque jour.') + '</p>' +
        (hasFilter ? '<button class="btn btn-primary" id="reset">Effacer les filtres</button>' : '') + '</div>';
      var r = document.getElementById('reset');
      if (r) r.onclick = function () { state.q = ''; state.quartier = ''; state.category = ''; state.onlyFavs = false; el.q.value = ''; el.favs.checked = false; renderFilters(); render(); };
      return;
    }
    el.results.style.display = '';
    el.results.innerHTML = list.map(function (b) { return UI.ticket(b); }).join('');
  }

  el.fq.addEventListener('click', function (e) { var b = e.target.closest('[data-v]'); if (!b) return; state.quartier = b.dataset.v; renderFilters(); render(); });
  el.fc.addEventListener('click', function (e) { var b = e.target.closest('[data-v]'); if (!b) return; state.category = b.dataset.v; renderFilters(); render(); });
  var t; el.q.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { state.q = el.q.value; render(); }, 180); });
  el.sort.addEventListener('change', function () { state.sort = el.sort.value; render(); });
  el.avail.addEventListener('change', function () { state.onlyAvailable = el.avail.checked; render(); });
  el.favs.addEventListener('change', function () { state.onlyFavs = el.favs.checked; render(); });
  UI.bindTickets(el.results, openDetail, function () { if (state.onlyFavs) render(); });
  setInterval(render, 60000);

  /* ---------- fiche détail ---------- */
  async function openDetail(id, thenReserve) {
    var b = await SB.getBag(id); if (!b) return;
    var t = UI.timing(b);
    var canBuy = b.status === 'open' || b.status === 'upcoming';
    var d = UI.openDialog(
      '<div class="dialog-head"><div><h2>' + UI.esc(b.merchant.name) + '</h2><p class="muted">' + UI.esc(UI.catLabel(b.merchant.category)) + ' à ' + UI.esc(b.merchant.quartier) + '</p></div><button class="icon-btn" data-close aria-label="Fermer">' + UI.icon('x') + '</button></div>' +
      '<div class="detail-art cat-' + b.merchant.category + '">' + UI.art(b.merchant.category) + '</div>' +
      '<h3 style="font-size:20px;margin-bottom:8px">' + UI.esc(b.title) + '</h3>' +
      '<p class="muted">' + UI.esc(b.description) + '</p>' +
      '<div class="detail-facts">' +
        '<div>' + UI.icon('clock') + '<span><b>' + UI.esc(UI.dayWord(b.start)) + ', de ' + UI.hhmm(b.start) + ' à ' + UI.hhmm(b.end) + '</b><br><span class="muted">' + UI.esc(t.text) + '</span></span></div>' +
        '<div>' + UI.icon('pin') + '<span>' + UI.esc(b.merchant.address) + '</span></div>' +
        '<div>' + UI.icon('bag') + '<span>' + (b.qty > 0 ? b.qty + ' panier' + (b.qty > 1 ? 's' : '') + ' disponible' + (b.qty > 1 ? 's' : '') : 'Plus aucun panier disponible') + '</span></div>' +
      '</div>' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">' +
        '<div class="price"><strong>' + UI.fcfa(b.price) + '</strong><s>' + UI.num(b.originalPrice) + '</s><span class="chip">-' + b.saving + '%</span></div>' +
        '<button class="btn btn-primary" id="reserve"' + (canBuy ? '' : ' disabled') + '>' + (canBuy ? 'Réserver ce panier' : (b.status === 'soldout' ? 'Épuisé' : 'Terminé')) + '</button>' +
      '</div>'
    );
    d.querySelector('#reserve').addEventListener('click', function () { d.close(); startCheckout(b.id); });
    if (thenReserve && canBuy) { d.close(); startCheckout(b.id); }
  }

  /* ---------- réservation et paiement ---------- */
  function startCheckout(id) {
    var u = SB.session();
    if (!u) {
      location.href = 'login.html?next=' + encodeURIComponent('explore.html?bag=' + id + '&reserve=1') + '&role=client';
      return;
    }
    if (u.role !== 'client') { UI.toast('Connectez-vous avec un compte client pour réserver.', 'error'); return; }
    SB.getBag(id).then(function (b) { if (b) checkout(b, u); });
  }

  function checkout(b, user) {
    var max = Math.min(3, b.qty), qty = 1;
    var d = UI.openDialog(
      '<div id="step-form">' +
        '<div class="dialog-head"><h2>Réserver</h2><button class="icon-btn" data-close aria-label="Fermer">' + UI.icon('x') + '</button></div>' +
        '<div class="summary">' +
          '<div class="summary-line"><span>' + UI.esc(b.merchant.name) + '<br><span class="muted">' + UI.esc(b.title) + '</span></span>' +
          '<span class="qty" role="group" aria-label="Quantité"><button type="button" id="minus" aria-label="Moins" disabled>' + UI.icon('minus', 16) + '</button><output id="qty" aria-live="polite">1</output><button type="button" id="plus" aria-label="Plus"' + (max < 2 ? ' disabled' : '') + '>' + UI.icon('plus', 16) + '</button></span></div>' +
          '<div class="summary-line"><span class="muted">Retrait</span><span>' + UI.esc(UI.dayWord(b.start)) + ', ' + UI.hhmm(b.start) + ' à ' + UI.hhmm(b.end) + '</span></div>' +
          '<div class="summary-line total"><span>Total</span><span id="total">' + UI.fcfa(b.price) + '</span></div>' +
        '</div>' +
        '<form id="pay" novalidate>' +
          '<p class="label">Payer avec</p>' +
          '<div class="op-grid">' +
            '<label class="op"><input type="radio" name="op" value="mtn" checked><span class="mtn">MTN MoMo<small>Mobile Money</small></span></label>' +
            '<label class="op"><input type="radio" name="op" value="om"><span class="om">Orange Money<small>Orange</small></span></label>' +
          '</div>' +
          '<div class="field" id="phone-field"><label for="phone">Numéro de téléphone</label><input id="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="6 77 12 34 56" value="' + UI.esc(user.phone ? user.phone.replace(/(\d)(\d{2})(\d{2})(\d{2})(\d{2})/, '$1 $2 $3 $4 $5') : '') + '"><p class="error hidden" id="phone-err"></p></div>' +
          '<p class="form-error hidden" id="form-err" role="alert"></p>' +
          '<button class="btn btn-primary btn-block" type="submit" id="confirm">Payer ' + UI.fcfa(b.price) + '</button>' +
          '<p class="muted" style="font-size:13px;margin-top:12px;text-align:center">Paiement simulé dans cette version de démonstration. Aucun argent n’est débité.</p>' +
        '</form>' +
      '</div>' +
      '<div id="step-wait" class="hidden" style="text-align:center;padding:24px 0"><div class="spinner" aria-hidden="true"></div><h2 style="font-size:22px;margin-bottom:8px">Validez sur votre téléphone</h2><p class="muted" id="wait-msg"></p></div>'
    );
    var $ = function (s) { return d.querySelector(s); };

    function sync() {
      $('#qty').textContent = qty; $('#total').textContent = UI.fcfa(b.price * qty);
      $('#minus').disabled = qty <= 1; $('#plus').disabled = qty >= max;
      $('#confirm').textContent = 'Payer ' + UI.fcfa(b.price * qty);
    }
    $('#minus').onclick = function () { if (qty > 1) { qty--; sync(); } };
    $('#plus').onclick = function () { if (qty < max) { qty++; sync(); } };
    $('#phone').addEventListener('input', function () {
      var op = SB.operatorFor(this.value);
      if (op) d.querySelector('input[name=op][value=' + op + ']').checked = true;
    });

    $('#pay').addEventListener('submit', async function (e) {
      e.preventDefault();
      var phone = $('#phone').value, op = d.querySelector('input[name=op]:checked').value;
      $('#form-err').classList.add('hidden');
      if (!SB.validPhone(phone)) {
        $('#phone-field').classList.add('invalid');
        $('#phone-err').textContent = 'Entrez un numéro camerounais à 9 chiffres, par exemple 677 12 34 56.';
        $('#phone-err').classList.remove('hidden'); $('#phone').focus(); return;
      }
      $('#phone-field').classList.remove('invalid'); $('#phone-err').classList.add('hidden');
      $('#step-form').classList.add('hidden'); $('#step-wait').classList.remove('hidden');
      $('#wait-msg').textContent = 'Une demande de ' + UI.fcfa(b.price * qty) + ' a été envoyée au ' + SB.normPhone(phone).replace(/(\d)(\d{2})(\d{2})(\d{2})(\d{2})/, '$1 $2 $3 $4 $5') + '. Saisissez votre code secret pour confirmer.';
      try {
        var o = await SB.createOrder({ bagId: b.id, qty: qty, operator: op, phone: phone });
        o.start = b.start; o.end = b.end; o.address = b.merchant.address;
        d.querySelector('.dialog-inner').innerHTML =
          '<div style="text-align:center"><div class="success-mark">' + UI.icon('check', 30) + '</div><h2 style="font-size:24px">Réservation confirmée</h2>' +
          '<p class="muted" style="margin-top:6px">Retrait ' + UI.esc(UI.dayWord(b.start).toLowerCase()) + ', de ' + UI.hhmm(b.start) + ' à ' + UI.hhmm(b.end) + '</p></div>' +
          UI.passHTML(o, '<div class="detail-facts"><div>' + UI.icon('pin') + '<span>' + UI.esc(b.merchant.address) + '</span></div></div>') +
          '<div style="display:grid;gap:10px"><a class="btn btn-primary" href="orders.html">Voir mes commandes</a><button class="btn btn-ghost" data-close>Continuer à explorer</button></div>';
        render();
      } catch (err) {
        $('#step-wait').classList.add('hidden'); $('#step-form').classList.remove('hidden');
        $('#form-err').textContent = err.userMessage || 'Le paiement a échoué. Réessayez.'; $('#form-err').classList.remove('hidden');
        render();
      }
    });
    $('#phone').focus();
  }

  /* ---------- démarrage ---------- */
  renderFilters();
  render().then(function () {
    var bag = params.get('bag');
    if (bag) openDetail(bag, params.get('reserve') === '1');
  });
})();
