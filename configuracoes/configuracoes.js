(function () {
  'use strict';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  var root = document.documentElement;

  var timer;
  function say(txt) {
    var t = $('#toast');
    t.textContent = txt;
    t.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(function () { t.classList.remove('show'); }, 3200);
  }

  /* Preferências salvas neste navegador (mesmas chaves da primeira versão do site) */
  var prefs = {
    get: function (k, d) { try { var v = localStorage.getItem('pausae-' + k); return v === null ? d : v; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('pausae-' + k, v); } catch (e) {} }
  };
  var ZOOM = { padrao: 1, grande: 1.12, muito: 1.25 };

  function applyPrefs() {
    var t = prefs.get('text', 'padrao');
    root.style.zoom = ZOOM[t] || 1;
    root.setAttribute('data-calm', prefs.get('motion', '0') === '1' ? '1' : '0');
  }
  applyPrefs();

  /* ---------- Tema ---------- */
  var themeBtn = $('#themeBtn');
  var themeSel = $('#themeSel');
  function isDark() { return root.getAttribute('data-theme') === 'dark'; }
  function syncTheme() {
    themeSel.value = isDark() ? 'escuro' : 'claro';
    themeBtn.setAttribute('aria-pressed', isDark() ? 'true' : 'false');
  }
  function setTheme(dark) {
    if (dark) root.setAttribute('data-theme', 'dark'); else root.removeAttribute('data-theme');
    try { localStorage.setItem('pausae-theme', dark ? 'dark' : 'light'); } catch (e) {}
    syncTheme();
  }
  syncTheme();
  themeSel.addEventListener('change', function () { setTheme(themeSel.value === 'escuro'); });
  themeBtn.addEventListener('click', function () { setTheme(!isDark()); });

  /* ---------- Tamanho do texto ---------- */
  var textoAtual = prefs.get('text', 'padrao');
  $$('input[name=texto]').forEach(function (r) {
    r.checked = r.value === textoAtual;
    r.addEventListener('change', function () {
      prefs.set('text', r.value);
      applyPrefs();
      say('Tamanho do texto atualizado.');
    });
  });

  /* ---------- Reduzir movimentos ---------- */
  var motion = $('#motion');
  motion.checked = prefs.get('motion', '0') === '1';
  motion.addEventListener('change', function () {
    prefs.set('motion', motion.checked ? '1' : '0');
    applyPrefs();
    say(motion.checked ? 'Movimentos reduzidos.' : 'Movimentos normais de volta.');
  });

  /* ---------- Lembretes gentis ---------- */
  var sw = $('#reminders');
  sw.setAttribute('aria-checked', prefs.get('reminders', '0') === '1' ? 'true' : 'false');
  sw.addEventListener('click', function () {
    var on = sw.getAttribute('aria-checked') !== 'true';
    sw.setAttribute('aria-checked', on ? 'true' : 'false');
    prefs.set('reminders', on ? '1' : '0');
    say(on ? 'Lembretes gentis ligados. Eles aparecem só dentro do Pausaê.' : 'Lembretes gentis desligados.');
  });

  /* ---------- Alterar senha (demonstração) ---------- */
  function check(input, ok, msg) {
    var box = input.closest('.pf');
    box.classList.toggle('bad', !ok);
    $('.err', box).textContent = ok ? '' : msg;
    input.setAttribute('aria-invalid', ok ? 'false' : 'true');
    return ok;
  }
  $('#pwForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var cur = $('#pwCur'), nw = $('#pwNew'), cf = $('#pwConf');
    var curta = nw.value.length < 8, igual = nw.value === cur.value;
    var a = check(cur, cur.value !== '', 'Digite sua senha atual.');
    var b = check(nw, !curta && !igual, curta ? 'Use pelo menos 8 caracteres.' : 'A nova senha precisa ser diferente da atual.');
    var c = check(cf, cf.value !== '' && cf.value === nw.value, 'As senhas não são iguais.');
    if (!(a && b && c)) { $('.bad input', e.target).focus(); return; }
    e.target.reset();
    say('Tudo certo com os campos. Na demonstração, sua senha não é alterada.');
  });

  /* ---------- Exportar meus dados ---------- */
  function lerJSON(chave, padrao) {
    try { var v = JSON.parse(localStorage.getItem(chave)); return v === null ? padrao : v; } catch (e) { return padrao; }
  }
  $('#exportBtn').addEventListener('click', function () {
    var data = {
      gerado_em: new Date().toISOString(),
      modo: 'demonstração',
      preferencias: {
        tema: isDark() ? 'escuro' : 'claro',
        tamanho_do_texto: prefs.get('text', 'padrao'),
        reduzir_movimentos: prefs.get('motion', '0') === '1',
        lembretes_gentis: prefs.get('reminders', '0') === '1'
      },
      registros: lerJSON('pausae-registros', []),
      eventos_confirmados: lerJSON('pausae-eventos', []),
      personagem: lerJSON('pausae-personagem', null),
      recompensa_em_uso: prefs.get('recompensa', null),
      lista_aprenda: lerJSON('pausae-aprenda-lista', [])
    };
    var url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    var a = document.createElement('a');
    a.href = url; a.download = 'pausae-meus-dados.json';
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
    say('Arquivo gerado com os dados salvos neste navegador.');
  });

  /* ---------- Excluir conta (só confirmação, demonstração) ---------- */
  var dlg = $('#delDlg');
  $('#delBtn').addEventListener('click', function () { dlg.showModal(); });
  $('#delCancel').addEventListener('click', function () { dlg.close(); });
  $('#delOk').addEventListener('click', function () { dlg.close(); say('Na demonstração, nenhuma conta foi excluída.'); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });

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
})();
