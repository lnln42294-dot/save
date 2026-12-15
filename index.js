(function () {
  'use strict';
  UI.renderChrome('home');

  // Icônes de la section commerçants et de la FAQ
  ['i1', 'i2', 'i3'].forEach(function (id) { document.getElementById(id).innerHTML = UI.icon('check', 20); });
  ['c1', 'c2', 'c3', 'c4'].forEach(function (id) { document.getElementById(id).innerHTML = UI.icon('chevron', 20); });
  document.getElementById('trust').innerHTML = UI.icon('phone', 18) + 'Paiement MTN MoMo et Orange Money. Retrait sur place avec un code.';

  var quartier = '';
  var chips = document.getElementById('board-chips');
  var list = document.getElementById('board-list');
  var count = document.getElementById('board-count');

  function renderChips() {
    var opts = [''].concat(['Bastos', 'Essos', 'Mokolo', 'Biyem-Assi', 'Omnisport']);
    chips.innerHTML = opts.map(function (q) {
      return '<button type="button" class="chip-btn" data-q="' + UI.esc(q) + '" aria-pressed="' + (quartier === q) + '">' + (q || 'Tous') + '</button>';
    }).join('');
  }

  async function renderBoard() {
    var bags = await SB.listBags({ quartier: quartier, onlyAvailable: true, sort: 'ending' });
    count.textContent = bags.length + (bags.length > 1 ? ' paniers' : ' panier');
    if (!bags.length) {
      list.innerHTML = '<p class="board-empty">Aucun panier disponible dans ce quartier pour le moment. Essayez un autre quartier.</p>';
      return;
    }
    list.innerHTML = bags.slice(0, 3).map(function (b) { return UI.ticket(b, { compact: true, noFav: true }); }).join('');
  }

  chips.addEventListener('click', function (e) {
    var b = e.target.closest('[data-q]'); if (!b) return;
    quartier = b.dataset.q; renderChips(); renderBoard();
  });
  UI.bindTickets(list, function (id) { location.href = 'explore.html?bag=' + encodeURIComponent(id); });

  var st = SB.stats();
  document.getElementById('impact-line').innerHTML =
    'À Yaoundé, <em>' + UI.num(st.baskets) + ' paniers</em> ont déjà évité <em>' + String(st.co2Tonnes).replace('.', ',') + ' tonnes de CO₂</em> et fait économiser <em>' + (Math.round(st.savedFcfa / 1e5) / 10).toLocaleString('fr-FR') + ' millions de FCFA</em> à leurs acheteurs.';

  renderChips(); renderBoard();
  setInterval(renderBoard, 60000);
})();
