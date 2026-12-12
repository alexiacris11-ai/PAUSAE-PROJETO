(function () {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- Aviso rápido (toast) ---------- */
  const toast = $('#toast');
  let toastTimer;
  function say(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
  }

  /* "Reduzir movimentos" (definido em Configurações) */
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || (() => {
    try { return localStorage.getItem('pausae-motion') === '1'; } catch (e) { return false; }
  })();

/* ---------- Personagens (SVG inline, no lugar das imagens do Figma) ---------- */
const cast = {
  voce:   { skin: '#bfc0cc', hair: '#bfc0cc', shirt: '#9b9cac', pants: '#7d7f92', shoes: '#4a4b57' },
  marina: { skin: '#e0a47c', hair: '#7c58a8', shirt: '#7fcab0', pants: '#8a8b9c', shoes: '#2f9a7f', long: true },
  rafael: { skin: '#8a5a3c', hair: '#3a2a22', shirt: '#4f7ea6', pants: '#c9ad8a', shoes: '#4a4b57' },
  bia:    { skin: '#f0c29a', hair: '#2a2220', shirt: '#9b7cc4', pants: '#8a8b9c', shoes: '#4a4b57', curly: true },
  lucas:  { skin: '#4a2f26', hair: '#7c58a8', shirt: '#7fcab0', pants: '#8a8b9c', shoes: '#4a4b57', cap: true }
};
const hairShape = c => c.curly
  ? `<g fill="${c.hair}"><circle cx="32" cy="40" r="15"/><circle cx="48" cy="26" r="16"/><circle cx="72" cy="26" r="16"/><circle cx="88" cy="40" r="15"/><circle cx="60" cy="24" r="16"/></g>`
  : c.cap
  ? `<path d="M24 50a36 34 0 0 1 72 0z" fill="${c.hair}"/><rect x="20" y="46" width="62" height="8" rx="4" fill="${c.hair}"/>`
  : `<path d="M26 50a34 34 0 0 1 68 0c-10-4-20-14-26-20-8 12-24 18-42 20z" fill="${c.hair}"/>`;
const character = c => `<svg viewBox="0 0 120 250" aria-hidden="true">
  ${c.long ? `<rect x="22" y="22" width="76" height="115" rx="34" fill="${c.hair}"/>` : ''}
  <rect x="48" y="78" width="24" height="16" fill="${c.skin}"/>
  <rect x="14" y="96" width="16" height="66" rx="8" fill="${c.skin}" transform="rotate(8 22 100)"/>
  <rect x="90" y="96" width="16" height="66" rx="8" fill="${c.skin}" transform="rotate(-8 98 100)"/>
  <rect x="30" y="90" width="60" height="78" rx="18" fill="${c.shirt}"/>
  <rect x="38" y="160" width="20" height="74" rx="6" fill="${c.pants}"/>
  <rect x="62" y="160" width="20" height="74" rx="6" fill="${c.pants}"/>
  <ellipse cx="46" cy="238" rx="16" ry="7" fill="${c.shoes}"/>
  <ellipse cx="74" cy="238" rx="16" ry="7" fill="${c.shoes}"/>
  <circle cx="60" cy="52" r="34" fill="${c.skin}"/>
  ${hairShape(c)}
  <circle cx="48" cy="56" r="4" fill="#17213a"/><circle cx="72" cy="56" r="4" fill="#17213a"/>
  <path d="M53 70q7 6 14 0" stroke="#17213a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
</svg>`;
const paintChars = () => $$('[data-char]').forEach(el => (el.innerHTML = character(cast[el.dataset.char])));


  /* ---------- Seu nível de verdade (mesmo XP do Desafios) ---------- */
  (function nivelReal() {
    const XP = { 'exposicao': 20, 'cinema-sala': 15, 'cinema-ar-livre': 20, 'musica': 20, 'caminhada': 10, 'ceramica': 25, 'feira': 15 };
    let conf = [];
    try { const v = JSON.parse(localStorage.getItem('pausae-eventos') || '[]'); if (Array.isArray(v)) conf = v; } catch (e) {}
    const xp = Object.keys(XP).reduce((s, id) => s + (conf.indexOf(id) !== -1 ? XP[id] : 0), 10);
    const nivel = [0, 100, 250, 450].filter(m => xp >= m).length;
    const lvl = $('.person[data-name="Você"] .lvl');
    if (lvl) lvl.textContent = 'Nível ' + nivel + ' · sua prévia';
    const btn = $('.person[data-name="Você"]');
    if (btn) btn.setAttribute('aria-label', 'Você, nível ' + nivel + ', sua prévia');
  })();

/* ---------- Abas: trocam o conteúdo abaixo da praça ---------- */
const tabs = $$('[role=tab]');
const views = $$('.view');
function showView(name, scroll) {
  views.forEach(v => (v.hidden = v.id !== 'v-' + name));
  tabs.forEach(t => t.setAttribute('aria-selected', t.dataset.view === name));
  if (scroll) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
}
tabs.forEach(t => t.addEventListener('click', () => showView(t.dataset.view)));
document.addEventListener('click', e => {
  const go = e.target.closest('[data-go]');
  if (!go) return;
  e.preventDefault();
  showView(go.dataset.go, true);
});

/* ---------- Praça: selecionar, acenar, navegar ---------- */
const people = $$('.person');
const hint = $('#hint');
let current = -1;

function select(i) {
  current = (i + people.length) % people.length;
  people.forEach((p, n) => p.setAttribute('aria-pressed', n === current));
  const name = people[current].dataset.name;
  hint.textContent = current === 0 ? 'Este é o seu personagem (prévia).' : `Você se aproximou de ${name}.`;
}
people.forEach((p, i) => p.addEventListener('click', () => select(i)));
$('#prevBtn').addEventListener('click', () => select(current < 0 ? people.length - 1 : current - 1));
$('#nextBtn').addEventListener('click', () => select(current + 1));

$('#waveBtn').addEventListener('click', () => {
  if (current < 1) return say('Toque em Marina ou Rafael para acenar.');
  const p = people[current];
  p.classList.remove('wave');
  void p.offsetWidth; // reinicia a animação
  p.classList.add('wave');
  say(`Você acenou para ${p.dataset.name}. Vale só nesta visita: nada é enviado.`);
});

const icon = (n, c = '') => `<svg class="i ${c}"><use href="#i-${n}"/></svg>`;

/* ---------- Ranking semanal: reaproveita o cartão da aba Praça ---------- */
const rankCard = $('#ranking').cloneNode(true);
rankCard.removeAttribute('id');
$('.foot-link', rankCard).remove();
$('#v-ranking').append(rankCard);

/* ---------- Meus amigos ---------- */
const friendData = {
  friends: [
    { k: 'marina', n: 'Marina', l: 'Nível 3 · 240 XP', s: 'Amizade aceita', a: [['x', 'Remover']] },
    { k: 'rafael', n: 'Rafael', l: 'Nível 2 · 150 XP', s: 'Amizade aceita', a: [['x', 'Remover']] }
  ],
  received: [{ k: 'bia', n: 'Bia', l: 'Nível 2 · 120 XP', s: 'Aguardando sua resposta', a: [['check', 'Aceitar', 1], ['x', 'Recusar']] }],
  sent: [{ k: 'lucas', n: 'Lucas', l: 'Nível 1 · 80 XP', s: 'Aguardando resposta', a: [['x', 'Cancelar convite']] }]
};
$$('[data-list]').forEach(box => {
  box.innerHTML = friendData[box.dataset.list].map(f => `<article class="friend">
    <div class="friend-top"><span class="figure" data-char="${f.k}"></span>
      <div><h3>${f.n}</h3><p class="accent">${f.l}</p><p class="status">${f.s}</p><span class="chip outline sm">Perfil de exemplo</span></div></div>
    <div class="btns">${f.a.map(([i, t, p]) => `<button class="btn ${p ? 'solid' : 'soft'}" data-act="${t}" data-name="${f.n}">${icon(i)}${t}</button>`).join('')}</div>
  </article>`).join('');
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (b) say(`${b.dataset.act} · ${b.dataset.name}: ação de exemplo, nada muda nesta prévia.`);
});
$('#addForm').addEventListener('submit', e => {
  e.preventDefault();
  const input = $('#friendCode');
  const v = input.value.trim();
  if (!v) { say('Digite um nome de usuário ou código de amizade.'); return input.focus(); }
  say(`Convite para “${v}” é só um exemplo: nada é enviado.`);
  input.value = '';
});

/* ---------- Desafios cooperativos ---------- */
const challenges = [
  ['7 dias de equilíbrio', 'Vamos completar 20 metas juntos? Cada pequeno passo deixa nossa praça mais viva.', 10, 20, 'Juntos pelo equilíbrio'],
  ['Uma pausa por dia, juntos', 'Um respiro entre as tarefas. Sem pressa, sem cobranças.', 2, 5, 'Uma pausa em equipe'],
  ['Cinco dias de acompanhamento', 'Estar presente na própria jornada também é uma conquista.', 1, 5, 'Pequenos passos'],
  ['Um momento fora das telas', 'Uma conversa, uma caminhada ou um capítulo do seu livro.', 0, 1, 'Mais presença']
];
$('#challengeList').innerHTML = challenges.map(([t, d, n, total, seal]) => {
  const pct = Math.round((n / total) * 100), m = Math.round(n * 0.6), r = n - m;
  const w = x => (n ? (x / n) * 100 : 0);
  return `<section class="card panel">
    <div class="panel-pad head-green"><div class="row-between"><p class="kicker green">${icon('heart', 'sm')}Desafio cooperativo</p><span class="chip outline green">Exemplo</span></div><h3>${t}</h3><p class="muted">${d}</p></div>
    <div class="panel-pad">
      <div class="row-between goal"><p><strong>${n}</strong><span class="muted"> / ${total} metas juntos</span></p><b class="green">${pct}%</b></div>
      <div class="bar thick" style="--v:${pct}%"><i></i></div>
      <p class="meta muted"><span>${icon('users', 'sm')}<span class="parts">2 participantes fictícios</span></span><span>${icon('clock', 'sm')}7 dias após entrar · exemplo</span></p>
      <p class="seal">${icon('gift')}<span><b>Selo “${seal}”</b><small class="muted">Recompensa coletiva ilustrativa, sem XP ou moedas reais.</small></span></p>
      <details class="more"><summary>Progresso dos participantes${icon('chev')}</summary><ul>
        <li><div class="row-between"><span>Marina · exemplo</span><b>${m} metas</b></div><div class="bar" style="--v:${w(m)}%"><i></i></div></li>
        <li><div class="row-between"><span>Rafael · exemplo</span><b>${r} metas</b></div><div class="bar" style="--v:${w(r)}%"><i></i></div></li>
      </ul></details>
      <button class="btn solid join" aria-pressed="false">${icon('plus')}<span>Participar da prévia</span></button>
      <p class="muted small">Participar não envia convites nem comprova atividades.</p>
    </div></section>`;
}).join('');

/* ---------- Participar da prévia (vale para todos os desafios) ---------- */
document.addEventListener('click', e => {
  const btn = e.target.closest('.join');
  if (!btn) return;
  const joined = btn.getAttribute('aria-pressed') !== 'true';
  btn.setAttribute('aria-pressed', joined);
  $('span', btn).textContent = joined ? 'Você está na prévia · Sair' : 'Participar da prévia';
  $('.parts', btn.closest('.panel')).textContent = joined ? 'Você e 2 participantes fictícios' : '2 participantes fictícios';
  say(joined ? 'Você entrou na prévia. Nada é enviado nem comprovado.' : 'Você saiu da prévia.');
});


  paintChars();

  /* ---------- Tema escuro (mesma chave das outras páginas) ---------- */
  const root = document.documentElement, themeBtn = $('#themeBtn');
  const sincTema = () => themeBtn.setAttribute('aria-pressed', root.getAttribute('data-theme') === 'dark' ? 'true' : 'false');
  sincTema();
  themeBtn.addEventListener('click', () => {
    const dark = root.getAttribute('data-theme') !== 'dark';
    if (dark) root.setAttribute('data-theme', 'dark'); else root.removeAttribute('data-theme');
    try { localStorage.setItem('pausae-theme', dark ? 'dark' : 'light'); } catch (e) {}
    sincTema();
  });

  /* ---------- Menu no celular ---------- */
  const menu = $('#menu'), scrim = $('#scrim'), menuBtn = $('#menuBtn');
  function menuAberto(abrir) {
    menu.classList.toggle('open', abrir);
    scrim.classList.toggle('show', abrir);
    menuBtn.setAttribute('aria-expanded', abrir ? 'true' : 'false');
  }
  menuBtn.addEventListener('click', () => menuAberto(!menu.classList.contains('open')));
  scrim.addEventListener('click', () => menuAberto(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') menuAberto(false); });

  /* ---------- Links ainda não ligados ---------- */
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-soon]');
    if (!el) return;
    e.preventDefault();
    say('Disponível na versão completa.');
  });
})();
