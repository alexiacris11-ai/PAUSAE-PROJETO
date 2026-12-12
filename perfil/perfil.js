(function () {
  'use strict';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  var timer;
  function say(txt) {
    var t = $('#toast');
    t.textContent = txt;
    t.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(function () { t.classList.remove('show'); }, 3200);
  }

  /* ---------- XP e nível (mesmas regras da página Desafios) ---------- */
  var XP_BASE = 10;
  var XP_EVENTO = { 'exposicao': 20, 'cinema-sala': 15, 'cinema-ar-livre': 20, 'musica': 20, 'caminhada': 10, 'ceramica': 25, 'feira': 15 };
  var NIVEIS = [0, 100, 250, 450];

  function eventosConfirmados() {
    try {
      var v = JSON.parse(localStorage.getItem('pausae-eventos') || '[]');
      if (Array.isArray(v)) return Object.keys(XP_EVENTO).filter(function (id) { return v.indexOf(id) !== -1; });
    } catch (e) {}
    return [];
  }
  function xpTotal() {
    return eventosConfirmados().reduce(function (s, id) { return s + XP_EVENTO[id]; }, XP_BASE);
  }

  var xp = 0;
  function desenharResumo() {
    xp = xpTotal();
    var n = eventosConfirmados().length;
    var nivel = 0;
    NIVEIS.forEach(function (min, i) { if (xp >= min) nivel = i; });
    var proximo = NIVEIS[nivel + 1];
    var pct = 100, txt = 'Você chegou ao último nível.';
    if (proximo !== undefined) {
      pct = Math.round(((xp - NIVEIS[nivel]) / (proximo - NIVEIS[nivel])) * 100);
      txt = (proximo - xp) + ' XP para o próximo nível';
    }
    $('#levelTxt').textContent = 'Nível ' + (nivel + 1);
    $('#statXp').textContent = xp;
    $('#statDesafios').textContent = n;
    $('#statDesafiosTxt').textContent = n === 1 ? 'Desafio concluído' : 'Desafios concluídos';
    var bar = $('#xpbar');
    bar.style.setProperty('--v', pct + '%');
    bar.setAttribute('aria-valuenow', pct);
    $('#nextTxt').textContent = txt;
    desenharAvatares();
  }

  /* ---------- Perfil salvo neste navegador ---------- */
  var CHAVE_PERFIL = 'pausae-perfil';
  var CHAVE_META = 'pausae-meta-min';
  var CHAVE_AVATAR = 'pausae-perfil-avatar';

  var nameIn = $('#pName'), mailIn = $('#pMail'), goalIn = $('#pGoal'), form = $('#profileForm');

  function mostrarNome(nome) {
    $$('[data-name]').forEach(function (el) { el.textContent = nome; });
    $$('[data-initial]').forEach(function (el) { el.textContent = Array.from(nome)[0].toUpperCase(); });
  }

  (function carregar() {
    var p = null;
    try { p = JSON.parse(localStorage.getItem(CHAVE_PERFIL)); } catch (e) {}
    if (p && typeof p === 'object') {
      if (typeof p.nome === 'string' && p.nome.trim()) nameIn.value = p.nome.trim().slice(0, 40);
      if (typeof p.email === 'string' && p.email) mailIn.value = p.email;
    }
    var m = null;
    try { m = Number(localStorage.getItem(CHAVE_META)); } catch (e) {}
    if (Number.isInteger(m) && m >= 1 && m <= 1440) goalIn.value = m;
    mostrarNome(nameIn.value.trim() || 'Júlia');
  })();

  function check(input, ok, msg) {
    var box = input.closest('.f');
    box.classList.toggle('bad', !ok);
    $('.err', box).textContent = ok ? '' : msg;
    input.setAttribute('aria-invalid', ok ? 'false' : 'true');
    return ok;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = nameIn.value.trim();
    var goal = Number(goalIn.value);
    var okName = check(nameIn, name.length > 0, 'Conte como podemos te chamar.');
    var okMail = check(mailIn, mailIn.value.trim() !== '' && mailIn.checkValidity(), 'Digite um e-mail válido, como nome@exemplo.com.');
    var okGoal = check(goalIn, goalIn.value !== '' && Number.isInteger(goal) && goal >= 1 && goal <= 1440, 'Use um número de 1 a 1440 minutos.');
    if (!(okName && okMail && okGoal)) { $('.bad input', form).focus(); return; }

    try {
      localStorage.setItem(CHAVE_PERFIL, JSON.stringify({ nome: name, email: mailIn.value.trim() }));
      localStorage.setItem(CHAVE_META, String(goal));
    } catch (err) {}
    mostrarNome(name);
    say('Perfil salvo neste navegador. Sua meta já vale no Meu progresso.');
  });

  /* ---------- Avatares ---------- */
  var avatares = $$('.av');

  function avatarSalvo() {
    var id = null;
    try { id = localStorage.getItem(CHAVE_AVATAR); } catch (e) {}
    var b = avatares.filter(function (x) { return x.dataset.id === id; })[0];
    return b && Number(b.dataset.cost) <= xp ? id : 'inicial';
  }

  function desenharAvatares() {
    var ativo = avatarSalvo();
    avatares.forEach(function (b) {
      var aberto = Number(b.dataset.cost) <= xp;
      b.classList.toggle('locked', !aberto);
      if (aberto) b.removeAttribute('aria-disabled'); else b.setAttribute('aria-disabled', 'true');
      b.setAttribute('aria-pressed', b.dataset.id === ativo ? 'true' : 'false');
      var small = $('small', b);
      if (small) small.hidden = aberto;
    });
  }

  avatares.forEach(function (b) {
    b.addEventListener('click', function () {
      var custo = Number(b.dataset.cost);
      if (custo > xp) { say('Faltam ' + (custo - xp) + ' XP para desbloquear este avatar.'); return; }
      try { localStorage.setItem(CHAVE_AVATAR, b.dataset.id); } catch (e) {}
      desenharAvatares();
    });
  });

  /* ---------- Tema escuro ---------- */
  var root = document.documentElement, themeBtn = $('#themeBtn');
  function sincTema() { themeBtn.setAttribute('aria-pressed', root.getAttribute('data-theme') === 'dark' ? 'true' : 'false'); }
  sincTema();
  themeBtn.addEventListener('click', function () {
    var dark = root.getAttribute('data-theme') !== 'dark';
    if (dark) root.setAttribute('data-theme', 'dark'); else root.removeAttribute('data-theme');
    try { localStorage.setItem('pausae-theme', dark ? 'dark' : 'light'); } catch (e) {}
    sincTema();
  });

  /* ---------- Menu no celular ---------- */
  var menu = $('#menu'), scrim = $('#scrim'), menuBtn = $('#menuBtn');
  function menuAberto(abrir) {
    menu.classList.toggle('open', abrir);
    scrim.classList.toggle('show', abrir);
    menuBtn.setAttribute('aria-expanded', abrir ? 'true' : 'false');
  }
  menuBtn.addEventListener('click', function () { menuAberto(!menu.classList.contains('open')); });
  scrim.addEventListener('click', function () { menuAberto(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') menuAberto(false); });

  /* ---------- Links ainda não ligados ---------- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-soon]');
    if (!el) return;
    e.preventDefault();
    say('Disponível na versão completa.');
  });

  window.addEventListener('pageshow', desenharResumo);
  desenharResumo();
})();
