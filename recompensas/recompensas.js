(function () {
  'use strict';

  function $(s) { return document.querySelector(s); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var timer;
  function aviso(txt) {
    var t = $('#toast');
    t.textContent = txt;
    t.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(function () { t.classList.remove('show'); }, 3200);
  }

  /* ---------- XP (o mesmo da página Desafios) ----------
     10 de base + o XP de cada evento com participação confirmada. */
  var CHAVE_EVENTOS = 'pausae-eventos';
  var CHAVE_ATIVA = 'pausae-recompensa';
  var XP_BASE = 10;
  var XP_EVENTO = {
    'exposicao': 20, 'cinema-sala': 15, 'cinema-ar-livre': 20, 'musica': 20,
    'caminhada': 10, 'ceramica': 25, 'feira': 15
  };

  function xpTotal() {
    var conf = [];
    try {
      var v = JSON.parse(localStorage.getItem(CHAVE_EVENTOS) || '[]');
      if (Array.isArray(v)) conf = v;
    } catch (e) {}
    var xp = XP_BASE;
    Object.keys(XP_EVENTO).forEach(function (id) { if (conf.indexOf(id) !== -1) xp += XP_EVENTO[id]; });
    return xp;
  }

  /* ---------- RECOMPENSAS (exemplos) ---------- */
  var REWARDS = [
    { id: 'lavanda',    n: 'Lavanda',             d: 'Seu espaço, mais leve.',               cost: 0,   art: 'cards',  bg: 'art-lav',    note: 'Disponível desde o começo' },
    { id: 'menta',      n: 'Menta fresca',        d: 'Uma nova cor para recomeçar.',         cost: 10,  art: 'cards',  bg: 'art-mint' },
    { id: 'por-do-sol', n: 'Pôr do sol',          d: 'Um toque de calor no seu dia.',        cost: 50,  art: 'cards',  bg: 'art-sun' },
    { id: 'broto',      n: 'Broto de equilíbrio', d: 'Um avatar para quem está crescendo.',  cost: 20,  art: 'sprout', bg: 'art-lav',    ink: 'ink-sprout' },
    { id: 'raio',       n: 'Raio de sol',         d: 'Leve essa energia com você.',          cost: 60,  art: 'sun',    bg: 'art-lav',    ink: 'ink-sun' },
    { id: 'cards',      n: 'Cards aconchegantes', d: 'Cartões com um toque de cor.',         cost: 35,  art: 'cards',  bg: 'art-lav' },
    { id: 'jardim',     n: 'Jardim tranquilo',    d: 'Um fundo que convida a respirar.',     cost: 100, art: 'sprout', bg: 'art-garden', ink: 'ink-garden' }
  ];

  function ic(n, c) { return '<svg class="i ' + (c || '') + '"><use href="#i-' + n + '"/></svg>'; }

  var CARDS_SVG = '<svg viewBox="0 0 140 80" width="136" height="76" aria-hidden="true">' +
    '<g transform="rotate(-6 30 40)"><rect x="6" y="8" width="46" height="56" rx="6" fill="#fff"/><rect x="12" y="16" width="20" height="5" rx="2.5" fill="#cbb6e8"/><rect x="12" y="28" width="34" height="26" rx="4" fill="#ece4f7"/></g>' +
    '<g transform="rotate(5 95 40)"><rect x="62" y="14" width="64" height="56" rx="6" fill="#fff"/><rect x="70" y="24" width="26" height="6" rx="3" fill="#cbb6e8"/><rect x="72" y="40" width="7" height="18" rx="3.5" fill="#b69ae0"/><rect x="84" y="46" width="7" height="12" rx="3.5" fill="#b69ae0"/><circle cx="100" cy="55" r="3.5" fill="#b69ae0"/></g>' +
    '</svg>';

  function arte(r) {
    return r.art === 'cards' ? CARDS_SVG : '<span class="' + (r.ink || '') + '">' + ic(r.art, 'big') + '</span>';
  }

  /* ---------- RECOMPENSA EM USO (salva neste navegador) ---------- */
  var xp = xpTotal();

  function lerAtiva() {
    var id = null;
    try { id = localStorage.getItem(CHAVE_ATIVA); } catch (e) {}
    var r = REWARDS.filter(function (x) { return x.id === id; })[0];
    return r && r.cost <= xp ? r.id : 'lavanda';       /* só vale se estiver desbloqueada */
  }
  var ativa = lerAtiva();

  var grid = $('#rewardGrid');

  function desenhar() {
    $('#xpTotal').textContent = xp + ' XP';
    grid.innerHTML = REWARDS.map(function (r) {
      var aberta = r.cost <= xp;
      var estado = r.id === ativa ? 'on' : aberta ? '' : 'locked';
      var icone = r.id === ativa ? 'check' : aberta ? '' : 'lock';
      var texto = r.id === ativa ? 'Em uso' : aberta ? 'Aplicar personalização' : 'Continue conquistando';
      return '<article class="rw">' +
        '<div class="rw-art ' + r.bg + '">' + arte(r) + '<span class="rw-badge">' + ic(aberta ? 'check' : 'lock') + '</span></div>' +
        '<h3>' + esc(r.n) + '</h3>' +
        '<p class="desc">' + esc(r.d) + '</p>' +
        '<p class="rw-meta"><span>' + (r.note || r.cost + ' XP para desbloquear') + '</span><span>' +
          (aberta ? 'Desbloqueado' : 'Faltam ' + (r.cost - xp) + ' XP') + '</span></p>' +
        '<button type="button" class="rw-btn ' + estado + '" data-id="' + r.id + '"' + (estado ? ' aria-disabled="true"' : '') + '>' +
          (icone ? ic(icone) : '') + texto + '</button>' +
      '</article>';
    }).join('');
  }

  grid.addEventListener('click', function (e) {
    var b = e.target.closest('.rw-btn');
    if (!b) return;
    var r = REWARDS.filter(function (x) { return x.id === b.getAttribute('data-id'); })[0];
    if (!r) return;
    if (b.classList.contains('locked')) { aviso('Faltam ' + (r.cost - xp) + ' XP para desbloquear “' + r.n + '”.'); return; }
    if (b.classList.contains('on')) return;
    ativa = r.id;
    try { localStorage.setItem(CHAVE_ATIVA, ativa); } catch (err) {}
    desenhar();
    var novo = grid.querySelector('[data-id="' + r.id + '"]');
    if (novo) novo.focus();
    aviso('“' + r.n + '” aplicada. Por enquanto é uma demonstração: a personalização ainda não muda o resto do site.');
  });

  /* ---------- TEMA ESCURO (mesma chave das outras páginas) ---------- */
  var themeBtn = $('#themeBtn');
  function setTheme(dark) {
    if (dark) document.documentElement.setAttribute('data-theme', 'dark');
    else document.documentElement.removeAttribute('data-theme');
    themeBtn.setAttribute('aria-pressed', dark ? 'true' : 'false');
    try { localStorage.setItem('pausae-theme', dark ? 'dark' : 'light'); } catch (e) {}
  }
  themeBtn.setAttribute('aria-pressed', document.documentElement.getAttribute('data-theme') === 'dark' ? 'true' : 'false');
  themeBtn.addEventListener('click', function () {
    setTheme(document.documentElement.getAttribute('data-theme') !== 'dark');
  });

  /* ---------- MENU NO CELULAR ---------- */
  var menu = $('#menu'), scrim = $('#scrim'), menuBtn = $('#menuBtn');
  function menuAberto(abrir) {
    menu.classList.toggle('open', abrir);
    scrim.classList.toggle('show', abrir);
    menuBtn.setAttribute('aria-expanded', abrir ? 'true' : 'false');
  }
  menuBtn.addEventListener('click', function () { menuAberto(!menu.classList.contains('open')); });
  scrim.addEventListener('click', function () { menuAberto(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') menuAberto(false); });

  /* ---------- LINKS AINDA NÃO LIGADOS ---------- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-soon]');
    if (!el) return;
    e.preventDefault();
    aviso('Disponível na versão completa.');
  });

  /* ao voltar pelo botão "voltar", recalcula o XP (pode ter mudado no Desafios) */
  window.addEventListener('pageshow', function () {
    xp = xpTotal();
    ativa = lerAtiva();
    desenhar();
  });

  desenhar();
})();
