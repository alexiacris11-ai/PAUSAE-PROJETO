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

  /* Depois de criar a conta, a pessoa vai para o Meu painel */
  var DESTINO = '../meu_painel/meuPainel.html';

  var form = $('#cadForm');
  var nome = $('#nome'), email = $('#email'), senha = $('#senha'), confirme = $('#confirme'), termos = $('#termos');

  function check(input, ok, msg) {
    var box = input.closest('.field');
    box.classList.toggle('bad', !ok);
    $('.err', box).textContent = ok ? '' : msg;
    input.setAttribute('aria-invalid', ok ? 'false' : 'true');
    return ok;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var n = nome.value.trim();
    var okNome = check(nome, n.length > 0, 'Conte como podemos te chamar.');
    var okMail = check(email, /^\S+@\S+\.\S+$/.test(email.value.trim()) && email.checkValidity(), 'Digite um e-mail válido, como voce@exemplo.com.');
    var okSenha = check(senha, senha.value.length >= 8, 'Use pelo menos 8 caracteres.');
    var okConf = check(confirme, confirme.value !== '' && confirme.value === senha.value, 'As senhas não são iguais.');
    var okTermos = check(termos, termos.checked, 'Aceite os termos para criar sua conta.');
    if (!(okNome && okMail && okSenha && okConf && okTermos)) { $('.bad input', form).focus(); return; }

    /* Fica salvo só neste navegador (a senha nunca é guardada).
       O Meu perfil lê nome e e-mail daqui. */
    try {
      localStorage.setItem('pausae-perfil', JSON.stringify({ nome: n, email: email.value.trim() }));
      localStorage.setItem('pausae-sessao', JSON.stringify({ email: email.value.trim(), manter: false, quando: new Date().toISOString() }));
    } catch (err) {}

    say('Conta criada! Entrando no modo demonstração…');
    setTimeout(function () { window.location.href = DESTINO; }, 800);
  });

  /* Limpa o erro assim que a pessoa corrige o campo */
  [nome, email, senha, confirme, termos].forEach(function (inp) {
    inp.addEventListener(inp === termos ? 'change' : 'input', function () {
      if (inp.closest('.field').classList.contains('bad')) {
        if (inp === confirme) return check(inp, inp.value === senha.value && inp.value !== '', 'As senhas não são iguais.');
        check(inp, true, '');
      }
    });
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
