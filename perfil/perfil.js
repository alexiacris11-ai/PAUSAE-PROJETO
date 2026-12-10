/* Página Meu perfil (usa as funções say(), $ e $$ do script.js) */
const xp = 10; // XP atual (exemplo de demonstração)

/* ---------- Formulário "Sobre você" ---------- */
const form = $('#profileForm');
const nameIn = $('#pName'), mailIn = $('#pMail'), goalIn = $('#pGoal');

function check(input, ok, msg) {
  const box = input.closest('.f');
  box.classList.toggle('bad', !ok);
  $('.err', box).textContent = ok ? '' : msg;
  input.setAttribute('aria-invalid', !ok);
  return ok;
}

form.addEventListener('submit', e => {
  e.preventDefault();
  const name = nameIn.value.trim();
  const goal = Number(goalIn.value);
  const okName = check(nameIn, name.length > 0, 'Conte como podemos te chamar.');
  const okMail = check(mailIn, mailIn.value.trim() !== '' && mailIn.checkValidity(), 'Digite um e-mail válido, como nome@exemplo.com.');
  const okGoal = check(goalIn, Number.isInteger(goal) && goal >= 1 && goal <= 1440, 'Use um número de 1 a 1440 minutos.');
  if (!(okName && okMail && okGoal)) return $('.bad input', form).focus();

  $$('[data-name]').forEach(el => (el.textContent = name));
  $$('[data-initial]').forEach(el => (el.textContent = Array.from(name)[0].toUpperCase()));
  say('Perfil atualizado. Na demonstração, nada é salvo na sua conta.');
});

/* ---------- Avatares ---------- */
const avatars = $$('.av');
avatars.forEach(b => b.addEventListener('click', () => {
  const need = Number(b.dataset.cost);
  if (need > xp) return say(`Faltam ${need - xp} XP para desbloquear este avatar.`);
  avatars.forEach(x => x.setAttribute('aria-pressed', x === b));
}));