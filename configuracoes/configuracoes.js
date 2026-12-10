/* Página Configurações (usa $, $$, say(), prefs, setTheme() e applyPrefs() do script.js) */
const root = document.documentElement;

/* ---------- Tema ---------- */
const themeSel = $('#themeSel');
const syncTheme = () => (themeSel.value = root.dataset.theme === 'dark' ? 'escuro' : 'claro');
syncTheme();
themeSel.addEventListener('change', () => setTheme(themeSel.value === 'escuro'));
$('#themeBtn').addEventListener('click', syncTheme); // mantém o menu em dia com o botão da lua

/* ---------- Tamanho do texto ---------- */
$$('input[name=texto]').forEach(r => {
  r.checked = r.value === prefs.get('text', 'padrao');
  r.addEventListener('change', () => {
    prefs.set('text', r.value);
    applyPrefs();
    say('Tamanho do texto atualizado.');
  });
});

/* ---------- Reduzir movimentos ---------- */
const motion = $('#motion');
motion.checked = prefs.get('motion', '0') === '1';
motion.addEventListener('change', () => {
  prefs.set('motion', motion.checked ? '1' : '0');
  applyPrefs();
  say(motion.checked ? 'Movimentos reduzidos em todas as páginas.' : 'Movimentos normais de volta.');
});

/* ---------- Lembretes gentis ---------- */
const sw = $('#reminders');
sw.setAttribute('aria-checked', prefs.get('reminders', '0') === '1');
sw.addEventListener('click', () => {
  const on = sw.getAttribute('aria-checked') !== 'true';
  sw.setAttribute('aria-checked', on);
  prefs.set('reminders', on ? '1' : '0');
  say(on ? 'Lembretes gentis ligados. Eles aparecem só dentro do Pausaê.' : 'Lembretes gentis desligados.');
});

/* ---------- Alterar senha (demonstração) ---------- */
function check(input, ok, msg) {
  const box = input.closest('.pf');
  box.classList.toggle('bad', !ok);
  $('.err', box).textContent = ok ? '' : msg;
  input.setAttribute('aria-invalid', !ok);
  return ok;
}
$('#pwForm').addEventListener('submit', e => {
  e.preventDefault();
  const cur = $('#pwCur'), nw = $('#pwNew'), cf = $('#pwConf');
  const short = nw.value.length < 8, same = nw.value === cur.value;
  const a = check(cur, cur.value !== '', 'Digite sua senha atual.');
  const b = check(nw, !short && !same, short ? 'Use pelo menos 8 caracteres.' : 'A nova senha precisa ser diferente da atual.');
  const c = check(cf, cf.value !== '' && cf.value === nw.value, 'As senhas não são iguais.');
  if (!(a && b && c)) return $('.bad input', e.target).focus();
  e.target.reset();
  say('Tudo certo com os campos. Na demonstração, sua senha não é alterada.');
});

/* ---------- Exportar meus dados: baixa um arquivo com as preferências deste navegador ---------- */
$('#exportBtn').addEventListener('click', () => {
  const data = {
    gerado_em: new Date().toISOString(),
    modo: 'demonstração',
    preferencias: {
      tema: root.dataset.theme === 'dark' ? 'escuro' : 'claro',
      tamanho_do_texto: prefs.get('text', 'padrao'),
      reduzir_movimentos: prefs.get('motion', '0') === '1',
      lembretes_gentis: prefs.get('reminders', '0') === '1'
    }
  };
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: 'pausae-meus-dados.json' });
  document.body.append(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  say('Arquivo gerado com as preferências deste navegador.');
});

/* ---------- Excluir conta (só confirmação, demonstração) ---------- */
const dlg = $('#delDlg');
$('#delBtn').addEventListener('click', () => dlg.showModal());
$('#delCancel').addEventListener('click', () => dlg.close());
$('#delOk').addEventListener('click', () => {
  dlg.close();
  say('Na demonstração, nenhuma conta foi excluída.');
});
dlg.addEventListener('click', e => e.target === dlg && dlg.close());
