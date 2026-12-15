/* SaveBite — couche de données (mode démo).
 * Tout est stocké dans le navigateur (localStorage). Les fonctions sont asynchrones
 * pour pouvoir être remplacées plus tard par des appels à l'API (/api/...). */
(function () {
  'use strict';

  var KEY = 'savebite.demo.v2';
  var CO2_PER_BASKET = 2.5; // kg de CO2e évités par panier (estimation)
  var MIN = 60000;

  var QUARTIERS = ['Bastos', 'Essos', 'Mokolo', 'Biyem-Assi', 'Omnisport', 'Tsinga', 'Nlongkak', 'Mvan'];
  var CATEGORIES = [
    { id: 'boulangerie', label: 'Boulangerie' },
    { id: 'patisserie', label: 'Pâtisserie' },
    { id: 'restaurant', label: 'Restaurant' },
    { id: 'supermarche', label: 'Supermarché' },
    { id: 'cafe', label: 'Café' }
  ];

  /* ---------- utilitaires ---------- */
  function mulberry(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function uid(p) { return p + Math.random().toString(36).slice(2, 10); }
  function pickupCode() {
    var A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '';
    for (var i = 0; i < 5; i++) s += A[Math.floor(Math.random() * A.length)];
    return 'SB-' + s;
  }
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function roundQuarter(ms) { var q = 15 * MIN; return Math.round(ms / q) * q; }
  function iso(ms) { return new Date(ms).toISOString(); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  /* ---------- données de départ ---------- */
  var MERCHANTS = [
    { id: 'm1', name: "Le Fournil d'Or", category: 'boulangerie', quartier: 'Bastos', address: 'Rue 1.839, face Hôtel Hilton, Bastos' },
    { id: 'm2', name: 'Green Bar', category: 'restaurant', quartier: 'Nlongkak', address: 'Avenue Mvog-Fouda, Nlongkak' },
    { id: 'm3', name: 'Douceurs Sucrées', category: 'patisserie', quartier: 'Tsinga', address: 'Carrefour Tsinga, près de la pharmacie' },
    { id: 'm4', name: 'Chez Mama Ngono', category: 'restaurant', quartier: 'Mokolo', address: 'Rue du marché Mokolo, au pied du pont' },
    { id: 'm5', name: 'Marché Frais Express', category: 'supermarche', quartier: 'Essos', address: 'Boulevard de l’OUA, Essos' },
    { id: 'm6', name: 'Grillades du Carrefour', category: 'restaurant', quartier: 'Biyem-Assi', address: 'Carrefour Biyem-Assi, côté Total' },
    { id: 'm7', name: 'Pains & Délices', category: 'boulangerie', quartier: 'Omnisport', address: 'Rue de la Joie, derrière le stade Omnisport' },
    { id: 'm8', name: 'Café Kamer', category: 'cafe', quartier: 'Mvan', address: 'Route de Mvan, face gare routière' }
  ];

  // [merchantId, titre, description, prix initial, prix SaveBite, stock, début (min depuis maintenant), durée (min)]
  var BAG_SEEDS = [
    ['m1', 'Panier surprise viennoiseries et pains', 'Croissants, pains au chocolat et baguettes de la journée. La composition change chaque soir.', 7000, 2500, 3, -20, 120],
    ['m2', 'Bowl fraîcheur du jour', 'Un bowl de salade composée avec avocat, tomates, œuf et poulet grillé.', 6500, 3000, 5, 30, 90],
    ['m3', 'Assortiment de pâtisseries fines', 'Tartelettes, éclairs et gâteaux individuels préparés le jour même.', 12000, 4500, 1, 60, 90],
    ['m4', 'Plat du jour, ndolé et plantain', 'Une portion généreuse de ndolé aux crevettes, accompagnée de plantain mûr.', 5000, 2000, 6, 15, 120],
    ['m5', 'Panier fruits et légumes', 'Papayes, tomates, poivrons, plantains et légumes frais proches de la date de vente.', 8000, 3500, 4, 90, 150],
    ['m6', 'Poisson braisé et bâtons de manioc', 'Un demi-poisson braisé, sauce pimentée à part, avec deux bâtons de manioc.', 6000, 2500, 2, 45, 100],
    ['m7', 'Panier du boulanger', 'Pains, beignets et petites pâtisseries du jour. Idéal pour une famille.', 5500, 2000, 8, -10, 140],
    ['m8', 'Café et viennoiseries', 'Un café local en gobelet et deux viennoiseries.', 3500, 1500, 5, 120, 90]
  ];

  function buildBags(now) {
    var base = roundQuarter(now);
    return BAG_SEEDS.map(function (s, i) {
      var start = base + s[6] * MIN;
      return {
        id: 'b' + (i + 1), merchantId: s[0], title: s[1], description: s[2],
        originalPrice: s[3], price: s[4], qty: s[5], initialQty: s[5],
        start: iso(start), end: iso(start + s[7] * MIN), active: true, seed: true, createdAt: iso(now)
      };
    });
  }

  function seed() {
    var now = Date.now();
    var users = [
      { id: 'u-client', role: 'client', name: 'Aïcha Nkoulou', email: 'aicha@demo.savebite.cm', phone: '677123456' },
      { id: 'u-pro', role: 'merchant', name: 'Pains & Délices', email: 'pro@demo.savebite.cm', phone: '699000111', merchantId: 'm7' }
    ];
    var bags = buildBags(now);
    var orders = [];
    // Historique du commerçant démo (7 derniers jours) pour le graphique
    var rnd = mulberry(42);
    for (var d = 6; d >= 1; d--) {
      var n = 5 + Math.floor(rnd() * 9);
      for (var k = 0; k < n; k++) {
        var when = now - d * 86400000 + Math.floor(rnd() * 6) * 3600000;
        orders.push({
          id: uid('o'), code: pickupCode(), userId: 'seed', customerName: 'Client', bagId: 'b7', merchantId: 'm7',
          bagTitle: 'Panier du boulanger', merchantName: 'Pains & Délices', qty: 1, total: 2000,
          status: 'collected', createdAt: iso(when), collectedAt: iso(when + 3 * 3600000), operator: 'mtn'
        });
      }
    }
    // Deux commandes passées pour la cliente démo
    [['m1', 'Panier surprise viennoiseries et pains', "Le Fournil d'Or", 2500, 4], ['m4', 'Plat du jour, ndolé et plantain', 'Chez Mama Ngono', 2000, 9]].forEach(function (x) {
      var t = now - x[4] * 86400000;
      orders.push({
        id: uid('o'), code: pickupCode(), userId: 'u-client', customerName: 'Aïcha Nkoulou', bagId: 'b' + (x[0].slice(1)),
        merchantId: x[0], bagTitle: x[1], merchantName: x[2], qty: 1, total: x[3], status: 'collected',
        createdAt: iso(t), collectedAt: iso(t + 3 * 3600000), operator: 'mtn'
      });
    });
    // Commandes à retirer chez le commerçant démo
    [['Thomas Mbarga', 1], ['Léa Fouda', 2], ['Brice Tchamba', 1]].forEach(function (c) {
      orders.push({
        id: uid('o'), code: pickupCode(), userId: 'seed', customerName: c[0], bagId: 'b7', merchantId: 'm7',
        bagTitle: 'Panier du boulanger', merchantName: 'Pains & Délices', qty: c[1], total: 2000 * c[1],
        status: 'confirmed', createdAt: iso(now - 25 * MIN), operator: c[1] === 1 ? 'orange' : 'mtn'
      });
    });
    return { seedDay: dayKey(), users: users, session: null, bags: bags, orders: orders, favs: [], merchants: MERCHANTS };
  }

  /* ---------- stockage ---------- */
  var memory = null;
  function load() {
    if (memory) return memory;
    var s = null;
    try { var raw = localStorage.getItem(KEY); if (raw) s = JSON.parse(raw); } catch (e) { s = null; }
    if (!s || !s.bags) s = seed();
    if (s.seedDay !== dayKey()) {
      // Nouveau jour : on remet les paniers de départ à jour, on garde comptes et commandes.
      var custom = s.bags.filter(function (b) { return !b.seed; });
      s.bags = buildBags(Date.now()).concat(custom);
      s.seedDay = dayKey();
    }
    memory = s;
    return s;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(memory)); } catch (e) { /* stockage indisponible : on reste en mémoire */ } }

  /* ---------- règles métier ---------- */
  function merchantById(s, id) { return s.merchants.filter(function (m) { return m.id === id; })[0]; }
  function bagStatus(b, now) {
    now = now || Date.now();
    if (!b.active) return 'paused';
    if (now >= new Date(b.end).getTime()) return 'expired';
    if (b.qty <= 0) return 'soldout';
    if (now < new Date(b.start).getTime()) return 'upcoming';
    return 'open';
  }
  function decorate(s, b) {
    var m = merchantById(s, b.merchantId) || {};
    var out = clone(b);
    out.merchant = m;
    out.status = bagStatus(b);
    out.saving = Math.round((1 - b.price / b.originalPrice) * 100);
    out.fav = s.favs.indexOf(b.id) !== -1;
    return out;
  }
  function currentUser(s) {
    if (!s.session) return null;
    return s.users.filter(function (u) { return u.id === s.session; })[0] || null;
  }
  function fail(msg) { var e = new Error(msg); e.userMessage = msg; throw e; }
  function normEmail(e) { return String(e || '').trim().toLowerCase(); }
  function normPhone(p) { return String(p || '').replace(/[\s.\-()]/g, '').replace(/^\+?237/, ''); }
  function validPhone(p) { return /^6[5-9]\d{7}$/.test(normPhone(p)); }
  function operatorFor(p) {
    p = normPhone(p);
    if (/^(67|65[0-4]|68[0-4])/.test(p)) return 'mtn';
    if (/^(69|65[5-9])/.test(p)) return 'om';
    return null;
  }
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  /* ---------- API ---------- */
  var SB = {
    CO2_PER_BASKET: CO2_PER_BASKET,
    QUARTIERS: QUARTIERS,
    CATEGORIES: CATEGORIES,
    validPhone: validPhone,
    operatorFor: operatorFor,
    normPhone: normPhone,
    bagStatus: bagStatus,

    /* --- session --- */
    session: function () { var s = load(); var u = currentUser(s); return u ? clone(u) : null; },
    login: async function (email) {
      var s = load(); email = normEmail(email);
      if (!EMAIL_RE.test(email)) fail('Entrez une adresse e-mail valide.');
      var u = s.users.filter(function (x) { return x.email === email; })[0];
      if (!u) fail('Aucun compte avec cet e-mail. Créez un compte pour continuer.');
      s.session = u.id; save(); return clone(u);
    },
    demoLogin: async function (role) {
      var s = load();
      var u = s.users.filter(function (x) { return x.role === role; })[0];
      s.session = u.id; save(); return clone(u);
    },
    signup: async function (d) {
      var s = load(); var email = normEmail(d.email);
      if (!d.name || d.name.trim().length < 2) fail('Entrez votre nom.');
      if (!EMAIL_RE.test(email)) fail('Entrez une adresse e-mail valide.');
      if (!validPhone(d.phone)) fail('Entrez un numéro camerounais valide, par exemple 677 12 34 56.');
      if (!d.password || d.password.length < 8) fail('Le mot de passe doit contenir au moins 8 caractères.');
      if (s.users.some(function (u) { return u.email === email; })) fail('Un compte existe déjà avec cet e-mail. Connectez-vous.');
      var u = { id: uid('u'), role: d.role === 'merchant' ? 'merchant' : 'client', name: d.name.trim(), email: email, phone: normPhone(d.phone) };
      if (u.role === 'merchant') {
        var m = { id: uid('m'), name: u.name, category: d.category || 'restaurant', quartier: d.quartier || QUARTIERS[0], address: (d.address || '').trim() || 'Adresse à compléter' };
        s.merchants.push(m); u.merchantId = m.id;
      }
      s.users.push(u); s.session = u.id; save(); return clone(u);
    },
    logout: function () { var s = load(); s.session = null; save(); },

    /* --- catalogue --- */
    listBags: async function (f) {
      f = f || {}; var s = load(); var q = (f.q || '').trim().toLowerCase();
      var list = s.bags.map(function (b) { return decorate(s, b); }).filter(function (b) {
        if (b.status === 'paused') return false;
        if (!f.includeExpired && b.status === 'expired') return false;
        if (f.quartier && b.merchant.quartier !== f.quartier) return false;
        if (f.category && b.merchant.category !== f.category) return false;
        if (f.onlyAvailable && b.status === 'soldout') return false; // « bientôt ouvert » reste réservable
        if (f.onlyFavs && !b.fav) return false;
        if (q) {
          var hay = (b.title + ' ' + b.description + ' ' + b.merchant.name + ' ' + b.merchant.quartier).toLowerCase();
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      });
      var rank = { open: 0, upcoming: 1, soldout: 2, expired: 3 };
      list.sort(function (a, b) {
        if (f.sort === 'price') return a.price - b.price;
        if (f.sort === 'saving') return b.saving - a.saving;
        var ra = rank[a.status], rb = rank[b.status];
        if (ra !== rb) return ra - rb;
        return new Date(a.end) - new Date(b.end); // bientôt terminé en premier
      });
      return list;
    },
    getBag: async function (id) {
      var s = load(); var b = s.bags.filter(function (x) { return x.id === id; })[0];
      return b ? decorate(s, b) : null;
    },
    toggleFav: function (id) {
      var s = load(); var i = s.favs.indexOf(id);
      if (i === -1) s.favs.push(id); else s.favs.splice(i, 1);
      save(); return i === -1;
    },
    stats: function () {
      var s = load();
      var sold = s.orders.filter(function (o) { return o.status !== 'cancelled'; }).reduce(function (n, o) { return n + o.qty; }, 0);
      // Base de départ : chiffres illustratifs de la démo, à remplacer par les vrais totaux de l'API.
      var baskets = 1284 + sold;
      return { baskets: baskets, co2Tonnes: Math.round(baskets * CO2_PER_BASKET / 100) / 10, savedFcfa: baskets * 2400, merchants: s.merchants.length };
    },

    /* --- commandes client --- */
    createOrder: async function (d) {
      var s = load(); var u = currentUser(s);
      if (!u || u.role !== 'client') fail('Connectez-vous avec un compte client pour réserver.');
      var b = s.bags.filter(function (x) { return x.id === d.bagId; })[0];
      if (!b) fail('Ce panier n’existe plus.');
      var st = bagStatus(b);
      if (st === 'expired') fail('Le créneau de retrait de ce panier est terminé.');
      if (st === 'soldout' || b.qty <= 0) fail('Ce panier vient d’être épuisé.');
      if (st === 'paused') fail('Ce panier n’est plus disponible.');
      var qty = Math.max(1, parseInt(d.qty, 10) || 1);
      if (qty > b.qty) fail('Il ne reste que ' + b.qty + ' panier' + (b.qty > 1 ? 's' : '') + '.');
      if (qty > 3) fail('Vous pouvez réserver 3 paniers maximum par commande.');
      if (!validPhone(d.phone)) fail('Entrez un numéro camerounais valide, par exemple 677 12 34 56.');
      await wait(1800); // simulation de la validation sur le téléphone du client
      var s2 = load(); var b2 = s2.bags.filter(function (x) { return x.id === d.bagId; })[0];
      if (b2.qty < qty) fail('Ce panier vient d’être épuisé.');
      b2.qty -= qty;
      var m = merchantById(s2, b2.merchantId);
      var o = {
        id: uid('o'), code: pickupCode(), userId: u.id, customerName: u.name, bagId: b2.id, merchantId: b2.merchantId,
        bagTitle: b2.title, merchantName: m.name, qty: qty, total: b2.price * qty, status: 'confirmed',
        createdAt: new Date().toISOString(), operator: d.operator === 'om' ? 'om' : 'mtn'
      };
      s2.orders.push(o); save(); return clone(o);
    },
    listOrders: async function () {
      var s = load(); var u = currentUser(s); if (!u) return [];
      return s.orders.filter(function (o) { return o.userId === u.id; }).map(function (o) {
        var c = clone(o); var b = s.bags.filter(function (x) { return x.id === o.bagId; })[0];
        var m = merchantById(s, o.merchantId) || {};
        c.start = b && b.start; c.end = b && b.end; c.address = m.address; c.quartier = m.quartier; c.category = m.category;
        c.canCancel = o.status === 'confirmed' && b && Date.now() < new Date(b.start).getTime();
        return c;
      }).sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); });
    },
    cancelOrder: async function (id) {
      var s = load(); var u = currentUser(s);
      var o = s.orders.filter(function (x) { return x.id === id && u && x.userId === u.id; })[0];
      if (!o) fail('Commande introuvable.');
      var b = s.bags.filter(function (x) { return x.id === o.bagId; })[0];
      if (o.status !== 'confirmed') fail('Cette commande ne peut plus être annulée.');
      if (b && Date.now() >= new Date(b.start).getTime()) fail('Le créneau de retrait a commencé : l’annulation n’est plus possible.');
      o.status = 'cancelled'; if (b) b.qty += o.qty; save(); return clone(o);
    },

    /* --- espace commerçant --- */
    merchant: function () {
      var s = load(); var u = currentUser(s);
      if (!u || u.role !== 'merchant') return null;
      return clone(merchantById(s, u.merchantId));
    },
    merchantBags: async function () {
      var s = load(); var u = currentUser(s); if (!u || u.role !== 'merchant') return [];
      return s.bags.filter(function (b) { return b.merchantId === u.merchantId; }).map(function (b) { return decorate(s, b); })
        .sort(function (a, b) { return new Date(b.start) - new Date(a.start); });
    },
    saveBag: async function (d) {
      var s = load(); var u = currentUser(s);
      if (!u || u.role !== 'merchant') fail('Espace réservé aux commerçants.');
      var title = String(d.title || '').trim();
      if (title.length < 3) fail('Donnez un titre au panier (3 caractères minimum).');
      var op = Math.round(Number(d.originalPrice)), pr = Math.round(Number(d.price)), qty = Math.round(Number(d.qty));
      if (!(op > 0) || !(pr > 0)) fail('Entrez des prix valides en FCFA.');
      if (pr >= op) fail('Le prix SaveBite doit être inférieur à la valeur initiale.');
      if (!(qty >= 1) || qty > 99) fail('La quantité doit être comprise entre 1 et 99.');
      var st = new Date(d.start).getTime(), en = new Date(d.end).getTime();
      if (isNaN(st) || isNaN(en)) fail('Choisissez les heures de retrait.');
      if (en <= st) fail('L’heure de fin doit être après l’heure de début.');
      if (en <= Date.now()) fail('L’heure de fin est déjà passée.');
      var b;
      if (d.id) {
        b = s.bags.filter(function (x) { return x.id === d.id && x.merchantId === u.merchantId; })[0];
        if (!b) fail('Panier introuvable.');
      } else {
        b = { id: uid('b'), merchantId: u.merchantId, active: true, createdAt: new Date().toISOString() };
        s.bags.push(b);
      }
      b.title = title; b.description = String(d.description || '').trim(); b.originalPrice = op; b.price = pr;
      b.qty = qty; b.initialQty = Math.max(b.initialQty || 0, qty); b.start = iso(st); b.end = iso(en);
      save(); return decorate(s, b);
    },
    adjustQty: async function (id, delta) {
      var s = load(); var u = currentUser(s);
      var b = s.bags.filter(function (x) { return x.id === id && u && x.merchantId === u.merchantId; })[0];
      if (!b) fail('Panier introuvable.');
      b.qty = Math.max(0, Math.min(99, b.qty + delta)); if (b.qty > b.initialQty) b.initialQty = b.qty;
      save(); return decorate(s, b);
    },
    togglePause: async function (id) {
      var s = load(); var u = currentUser(s);
      var b = s.bags.filter(function (x) { return x.id === id && u && x.merchantId === u.merchantId; })[0];
      if (!b) fail('Panier introuvable.');
      b.active = !b.active; save(); return decorate(s, b);
    },
    merchantOrders: async function () {
      var s = load(); var u = currentUser(s); if (!u || u.role !== 'merchant') return [];
      return s.orders.filter(function (o) { return o.merchantId === u.merchantId; }).map(clone)
        .sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); });
    },
    collectOrder: async function (idOrCode) {
      var s = load(); var u = currentUser(s);
      if (!u || u.role !== 'merchant') fail('Espace réservé aux commerçants.');
      var key = String(idOrCode || '').trim().toUpperCase().replace(/\s/g, '');
      if (key && key.indexOf('SB-') !== 0 && /^[A-Z0-9]{5}$/.test(key)) key = 'SB-' + key;
      var o = s.orders.filter(function (x) { return x.merchantId === u.merchantId && (x.id === idOrCode || x.code === key); })[0];
      if (!o) fail('Aucune commande avec ce code dans votre commerce. Vérifiez le code du client.');
      if (o.status === 'collected') fail('Cette commande a déjà été remise.');
      if (o.status === 'cancelled') fail('Cette commande a été annulée par le client.');
      o.status = 'collected'; o.collectedAt = new Date().toISOString(); save(); return clone(o);
    },
    merchantStats: async function () {
      var orders = await SB.merchantOrders(); var today = dayKey();
      var live = orders.filter(function (o) { return o.status !== 'cancelled'; });
      var t = live.filter(function (o) { return dayKey(new Date(o.createdAt)) === today; });
      var days = [];
      for (var i = 6; i >= 0; i--) {
        var d = new Date(Date.now() - i * 86400000), k = dayKey(d);
        days.push({
          label: d.toLocaleDateString('fr-FR', { weekday: 'short' }).replace('.', ''),
          qty: live.filter(function (o) { return dayKey(new Date(o.createdAt)) === k; }).reduce(function (n, o) { return n + o.qty; }, 0),
          today: i === 0
        });
      }
      var totalQty = live.reduce(function (n, o) { return n + o.qty; }, 0);
      return {
        revenueToday: t.reduce(function (n, o) { return n + o.total; }, 0),
        soldToday: t.reduce(function (n, o) { return n + o.qty; }, 0),
        pending: orders.filter(function (o) { return o.status === 'confirmed'; }).length,
        co2Total: Math.round(totalQty * CO2_PER_BASKET * 10) / 10,
        days: days
      };
    },

    /* --- démo --- */
    resetDemo: function () { memory = seed(); save(); }
  };

  window.SB = SB;
})();
