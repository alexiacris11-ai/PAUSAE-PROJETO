/* =====================================
   PAUSAÊ · MEU PAINEL
===================================== */
(function () {
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- DADOS (troque por sua API depois) ---------- */
  var META_MIN = 180; // meta diária em minutos

  var apps = [
    { nome: 'Instagram', min: 55, cor: '#b494dc', fundo: '#f6e6f0', icone: 'camera', variacao: '27% menos que ontem' },
    { nome: 'TikTok',    min: 40, cor: '#5fc1ad', fundo: '#e9e8ef', icone: 'note',   variacao: '33% menos que ontem' },
    { nome: 'YouTube',   min: 35, cor: '#f0ab96', fundo: '#fbe8e3', icone: 'play',   variacao: '30% menos que ontem' },
    { nome: 'WhatsApp',  min: 25, cor: '#9bb4e0', fundo: '#e6f2ea', icone: 'chat',   variacao: '17% menos que ontem' }
  ];

  /* ---------- UTILITÁRIOS ---------- */
  function fmt(t) {
    var h = Math.floor(t / 60), m = t % 60;
    return (h ? h + 'h' : '') + (h && m ? ' ' : '') + (m || !h ? m + 'min' : '');
  }

  var timer;
  function aviso(txt) {
    var t = $('toast');
    t.textContent = txt;
    t.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  /* ---------- DATA DE HOJE ---------- */
  $('hoje').textContent = new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });

  /* ---------- INDICADORES ---------- */
  var total = apps.reduce(function (s, a) { return s + a.min; }, 0);
  var pct = Math.round(total / META_MIN * 100);
  $('tempo-hoje').textContent = fmt(total);
  $('meta-pct').textContent = pct + '% da meta utilizada';
  $('meta-livre').textContent = fmt(Math.max(META_MIN - total, 0)) + ' livres';
  $('meta-bar').style.width = Math.min(pct, 100) + '%';

  /* ---------- ROSCA (SVG, com pequenos espaços entre as fatias) ---------- */
  var R = 40, C = 2 * Math.PI * R, GAP = 12, inicio = 0, fatias = '';
  apps.forEach(function (a) {
    var len = a.min / total * C;
    fatias += '<circle cx="50" cy="50" r="' + R + '" stroke="' + a.cor + '"' +
              ' stroke-dasharray="' + Math.max(len - GAP, 1) + ' ' + C + '"' +
              ' stroke-dashoffset="' + -(inicio + GAP / 2) + '"/>';
    inicio += len;
  });
  $('rosca').innerHTML = fatias;
  $('rosca-total').textContent = fmt(total);
  $('rosca-legenda').innerHTML = apps.map(function (a) {
    return '<li><i style="background:' + a.cor + '"></i><span>' + a.nome + '</span><b>' + Math.round(a.min / total * 100) + '%</b></li>';
  }).join('');

  /* ---------- CARTÕES DE APPS ---------- */
  $('apps').innerHTML = apps.map(function (a) {
    var p = Math.round(a.min / total * 100);
    return '<article class="card app-card">' +
      '<div class="app-top"><span class="app-ico" style="background:' + a.fundo + '"><svg class="i"><use href="#i-' + a.icone + '"/></svg></span>' +
      '<span class="muted">' + p + '% do total</span></div>' +
      '<div class="app-mid"><span>' + a.nome + '</span><strong>' + a.min + 'min</strong></div>' +
      '<div class="bar"><i style="width:' + p + '%;background:' + a.cor + '"></i></div>' +
      '<p class="note good"><svg class="i xs"><use href="#i-down"/></svg>' + a.variacao + '</p></article>';
  }).join('');

  /* ---------- TEMA ESCURO (mesma chave usada nas outras páginas) ---------- */
  var themeBtn = $('themeBtn');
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
  var menu = $('menu'), scrim = $('scrim'), menuBtn = $('menuBtn');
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

  /* ---------- AÇÕES ---------- */
  $('descobrir').addEventListener('click', function () {
    aviso('Em breve você poderá descobrir eventos reais perto de você.');
  });
})();
