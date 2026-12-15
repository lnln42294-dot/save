(function () {
  'use strict';
  UI.renderChrome('login', { noBottomNav: false });

  var params = new URLSearchParams(location.search);
  var next = params.get('next');
  // N'accepte qu'une redirection vers une page du site (jamais une URL externe)
  if (next && !/^[a-z]+\.html(\?[^\s]*)?$/i.test(next)) next = null;

  var loginForm = document.getElementById('login-form');
  var signupForm = document.getElementById('signup-form');

  function homeFor(u) { return u.role === 'merchant' ? 'merchant.html' : 'explore.html'; }
  function go(u) {
    var dest = next && !(u.role === 'merchant' && /explore|orders/.test(next)) && !(u.role === 'client' && /merchant/.test(next)) ? next : homeFor(u);
    location.href = dest;
  }

  // Si déjà connecté et pas de redirection forcée
  var current = SB.session();
  if (current && !params.get('wrong')) { go(current); return; }
  if (params.get('wrong')) {
    var w = document.getElementById('wrong');
    w.textContent = 'Cette page est réservée à un autre type de compte. Connectez-vous avec le bon compte pour continuer.';
    w.classList.remove('hidden'); w.style.marginTop = '12px';
  }

  document.getElementById('r-client').innerHTML = UI.icon('user', 20) + 'Client';
  document.getElementById('r-merchant').innerHTML = UI.icon('store', 20) + 'Commerçant';
  document.getElementById('s-cat').innerHTML = SB.CATEGORIES.map(function (c) { return '<option value="' + c.id + '">' + c.label + '</option>'; }).join('');
  document.getElementById('s-quartier').innerHTML = SB.QUARTIERS.map(function (q) { return '<option>' + q + '</option>'; }).join('');

  // Ticket décoratif
  SB.listBags({ onlyAvailable: true, sort: 'ending' }).then(function (l) {
    if (l[0]) document.getElementById('side-ticket').innerHTML = UI.ticket(l[0], { noFav: true });
  });

  function setMode(mode) {
    var signup = mode === 'signup';
    loginForm.classList.toggle('hidden', signup); signupForm.classList.toggle('hidden', !signup);
    document.getElementById('tab-login').setAttribute('aria-selected', !signup);
    document.getElementById('tab-signup').setAttribute('aria-selected', signup);
    document.getElementById('title').textContent = signup ? 'Rejoignez SaveBite' : 'Bon retour';
    document.getElementById('subtitle').textContent = signup ? 'Un compte gratuit en moins d’une minute.' : 'Connectez-vous pour retrouver vos commandes.';
  }
  function setRole(role) {
    var m = role === 'merchant';
    signupForm.querySelector('input[value=' + role + ']').checked = true;
    document.getElementById('merchant-fields').classList.toggle('hidden', !m);
    document.getElementById('s-name-label').textContent = m ? 'Nom du commerce' : 'Nom complet';
    document.getElementById('s-name').placeholder = m ? 'Boulangerie Centrale' : 'Aïcha Nkoulou';
  }
  document.getElementById('tab-login').onclick = function () { setMode('login'); };
  document.getElementById('tab-signup').onclick = function () { setMode('signup'); };
  signupForm.querySelectorAll('input[name=role]').forEach(function (r) { r.onchange = function () { setRole(r.value); }; });
  setMode(params.get('mode') === 'signup' ? 'signup' : 'login');
  setRole(params.get('role') === 'merchant' ? 'merchant' : 'client');

  /* Validation champ par champ, messages sous le champ */
  function fieldErr(input, msg) {
    var f = input.closest('.field'), p = f.querySelector('.error');
    f.classList.toggle('invalid', !!msg); p.textContent = msg || ''; p.classList.toggle('hidden', !msg);
  }
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  loginForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    var em = document.getElementById('l-email'), pw = document.getElementById('l-pass'), bad = false;
    fieldErr(em, EMAIL.test(em.value.trim()) ? '' : 'Entrez une adresse e-mail valide.'); if (!EMAIL.test(em.value.trim())) bad = true;
    fieldErr(pw, pw.value ? '' : 'Entrez votre mot de passe.'); if (!pw.value) bad = true;
    if (bad) return;
    try { var u = await SB.login(em.value); go(u); }
    catch (err) { var el = document.getElementById('l-err'); el.textContent = err.userMessage || 'Connexion impossible.'; el.classList.remove('hidden'); }
  });

  signupForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    var role = signupForm.querySelector('input[name=role]:checked').value;
    var f = { name: document.getElementById('s-name'), phone: document.getElementById('s-phone'), email: document.getElementById('s-email'), pass: document.getElementById('s-pass'), address: document.getElementById('s-address') };
    var bad = false;
    function chk(input, ok, msg) { fieldErr(input, ok ? '' : msg); if (!ok) bad = true; }
    chk(f.name, f.name.value.trim().length >= 2, 'Entrez votre nom.');
    chk(f.phone, SB.validPhone(f.phone.value), 'Entrez un numéro camerounais à 9 chiffres, par exemple 677 12 34 56.');
    chk(f.email, EMAIL.test(f.email.value.trim()), 'Entrez une adresse e-mail valide.');
    chk(f.pass, f.pass.value.length >= 8, 'Le mot de passe doit contenir au moins 8 caractères.');
    if (role === 'merchant') chk(f.address, f.address.value.trim().length >= 5, 'Indiquez l’adresse de votre commerce pour que les clients vous trouvent.');
    if (bad) return;
    try {
      var u = await SB.signup({ role: role, name: f.name.value, phone: f.phone.value, email: f.email.value, password: f.pass.value, address: f.address.value, category: document.getElementById('s-cat').value, quartier: document.getElementById('s-quartier').value });
      go(u);
    } catch (err) { var el = document.getElementById('s-err'); el.textContent = err.userMessage || 'Inscription impossible.'; el.classList.remove('hidden'); }
  });

  document.querySelectorAll('[data-demo]').forEach(function (b) {
    b.addEventListener('click', async function () { var u = await SB.demoLogin(b.dataset.demo); go(u); });
  });
})();
