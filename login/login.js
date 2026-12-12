(function () {
  'use strict';

  function $(s, r) { return (r || document).querySelector(s); }

  var timer;
  function say(txt) {
    var t = $('#toast');
    t.textContent = txt;
    t.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(function () { t.classList.remove('show'); }, 3600);
  }

  /* Depois de entrar, a pessoa vai para o Meu painel */
  var DESTINO = '../meu_painel/meuPainel.html';

  var form = $('#loginForm');
  var email = $('#email'), senha = $('#senha'), manter = $('#manter');

  /* Lembra só o e-mail (nunca a senha) quando "Manter conectado" estava marcado */
  try {
    var salvo = JSON.parse(localStorage.getItem('pausae-sessao'));
    if (salvo && salvo.manter && typeof salvo.email === 'string') {
      email.value = salvo.email;
      manter.checked = true;
    }
  } catch (e) {}

  function check(input, ok, msg) {
    var box = input.closest('.field');
    box.classList.toggle('bad', !ok);
    $('.err', box).textContent = ok ? '' : msg;
    input.setAttribute('aria-invalid', ok ? 'false' : 'true');
    return ok;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var okMail = check(email, /^\S+@\S+\.\S+$/.test(email.value.trim()) && email.checkValidity(), 'Digite um e-mail válido, como voce@exemplo.com.');
    var okSenha = check(senha, senha.value !== '', 'Digite sua senha.');
    if (!(okMail && okSenha)) { $('.bad input', form).focus(); return; }

    try {
      localStorage.setItem('pausae-sessao', JSON.stringify({
        email: email.value.trim(),
        manter: manter.checked,
        quando: new Date().toISOString()
      }));
    } catch (err) {}

    say('Tudo certo! Entrando no modo demonstração…');
    setTimeout(function () { window.location.href = DESTINO; }, 700);
  });

  /* Limpa o erro assim que a pessoa corrige o campo */
  [email, senha].forEach(function (inp) {
    inp.addEventListener('input', function () {
      if (inp.closest('.field').classList.contains('bad')) check(inp, true, '');
    });
  });

  $('#forgot').addEventListener('click', function () {
    say('Na demonstração, a recuperação de senha ainda não está disponível.');
  });

  /* ---------- Tema escuro (mesma chave das outras páginas) ---------- */
  var root = document.documentElement, themeBtn = $('#themeBtn');
  function sincTema() { themeBtn.setAttribute('aria-pressed', root.getAttribute('data-theme') === 'dark' ? 'true' : 'false'); }
  sincTema();
  themeBtn.addEventListener('click', function () {
    var dark = root.getAttribute('data-theme') !== 'dark';
    if (dark) root.setAttribute('data-theme', 'dark'); else root.removeAttribute('data-theme');
    try { localStorage.setItem('pausae-theme', dark ? 'dark' : 'light'); } catch (e) {}
    sincTema();
  });

  /* ---------- Links ainda não ligados ---------- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-soon]');
    if (!el) return;
    e.preventDefault();
    say('Disponível na versão completa.');
  });
})();
