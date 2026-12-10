/* Página Recompensas (usa as funções say(), $ e $$ do script.js) */
const xp = 10; // XP atual (exemplo de demonstração)
const rewards = [
  { n: 'Lavanda', d: 'Seu espaço, mais leve.', cost: 0, art: 'cards', bg: '#eee6f8', note: 'Disponível desde o começo' },
  { n: 'Menta fresca', d: 'Uma nova cor para recomeçar.', cost: 10, art: 'cards', bg: '#e5f1ea' },
  { n: 'Pôr do sol', d: 'Um toque de calor no seu dia.', cost: 50, art: 'cards', bg: '#f8e8dd' },
  { n: 'Broto de equilíbrio', d: 'Um avatar para quem está crescendo.', cost: 20, art: 'sprout', bg: '#eee6f8', ink: '#6b6a5a' },
  { n: 'Raio de sol', d: 'Leve essa energia com você.', cost: 60, art: 'sun', bg: '#eee6f8', ink: '#8a7350' },
  { n: 'Cards aconchegantes', d: 'Cartões com um toque de cor.', cost: 35, art: 'cards', bg: '#eee6f8' },
  { n: 'Jardim tranquilo', d: 'Um fundo que convida a respirar.', cost: 100, art: 'sprout', bg: '#e3ede5', ink: '#5b7d6b' }
];
let active = 'Lavanda';

const ic = (n, c = '', s = '') => `<svg class="i ${c}" style="${s}"><use href="#i-${n}"/></svg>`;
const cards = `<svg viewBox="0 0 140 80" width="136" height="76" aria-hidden="true">
  <g transform="rotate(-6 30 40)"><rect x="6" y="8" width="46" height="56" rx="6" fill="#fff"/><rect x="12" y="16" width="20" height="5" rx="2.5" fill="#cbb6e8"/><rect x="12" y="28" width="34" height="26" rx="4" fill="#ece4f7"/></g>
  <g transform="rotate(5 95 40)"><rect x="62" y="14" width="64" height="56" rx="6" fill="#fff"/><rect x="70" y="24" width="26" height="6" rx="3" fill="#cbb6e8"/><rect x="72" y="40" width="7" height="18" rx="3.5" fill="#b69ae0"/><rect x="84" y="46" width="7" height="12" rx="3.5" fill="#b69ae0"/><circle cx="100" cy="55" r="3.5" fill="#b69ae0"/></g>
</svg>`;
const art = r => (r.art === 'cards' ? cards : ic(r.art, 'big', `color:${r.ink}`));

const grid = $('#rewardGrid');
function draw() {
  grid.innerHTML = rewards.map((r, i) => {
    const open = r.cost <= xp;
    const btn = r.n === active ? ['on', 'check', 'Em uso'] : open ? ['', '', 'Aplicar personalização'] : ['locked', 'lock', 'Continue conquistando'];
    return `<article class="rw">
      <div class="rw-art" style="background:${r.bg}">${art(r)}<span class="rw-badge">${ic(open ? 'check' : 'lock', 'sm')}</span></div>
      <h3>${r.n}</h3>
      <p class="desc">${r.d}</p>
      <p class="rw-meta"><span>${r.note || r.cost + ' XP para desbloquear'}</span><span class="${open ? 'ok' : ''}">${open ? 'Desbloqueado' : 'Faltam ' + (r.cost - xp) + ' XP'}</span></p>
      <button class="rw-btn ${btn[0]}" data-i="${i}" ${btn[0] ? 'aria-disabled="true"' : ''}>${btn[1] ? ic(btn[1], 'sm') : ''}${btn[2]}</button>
    </article>`;
  }).join('');
}

grid.addEventListener('click', e => {
  const b = e.target.closest('.rw-btn');
  if (!b) return;
  const r = rewards[b.dataset.i];
  if (b.classList.contains('locked')) return say(`Faltam ${r.cost - xp} XP para desbloquear “${r.n}”.`);
  if (b.classList.contains('on')) return;
  active = r.n;
  draw();
  $(`[data-i="${b.dataset.i}"]`, grid).focus();
  say(`“${r.n}” aplicada. É só uma demonstração: nada é salvo na sua conta.`);
});
draw();