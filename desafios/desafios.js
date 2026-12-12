(function () {
  'use strict';

  function $(s) { return document.querySelector(s); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function iso(d) {
    var m = d.getMonth() + 1, dia = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (dia < 10 ? '0' : '') + dia;
  }
  /* Tira acentos e maiúsculas para a busca por local */
  function norm(s) {
    return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  }

  var timer;
  function aviso(txt) {
    var t = $('#toast');
    t.textContent = txt;
    t.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(function () { t.classList.remove('show'); }, 3200);
  }

  /* ---------- CHAVES SALVAS NO NAVEGADOR ---------- */
  var CHAVE = 'pausae-eventos';        /* ids dos eventos com participação confirmada */
  var XP_BASE = 10;                    /* XP que o visitante já tem (desafio anterior) */

  function lerConfirmados() {
    try {
      var v = JSON.parse(localStorage.getItem(CHAVE) || '[]');
      return Array.isArray(v) ? v : [];
    } catch (e) { return []; }
  }
  function salvarConfirmados(lista) {
    try { localStorage.setItem(CHAVE, JSON.stringify(lista)); } catch (e) {}
  }

  /* ---------- EVENTOS (exemplos) ----------
     "dia" = quantos dias a partir de hoje. Para usar datas fixas, troque por
     data: 'AAAA-MM-DD' e ajuste a função dataDoEvento(). */
  var EVENTOS = [
    { id: 'exposicao', dia: 1, cat: 'Cultura', xp: 20, img: 'evento-exposicao.png',
      alt: 'Barracas de madeira com artesanato em uma praça arborizada, com pessoas conversando (imagem ilustrativa gerada por IA)',
      titulo: 'Exposição criativa na praça', org: 'Coletivo Vizinhança Criativa',
      desc: 'Exemplo de exposição ao ar livre com obras de artistas locais, pensada para uma tarde de pausa, olhar atento e conversa sem pressa. Organização fictícia.',
      ini: '15:00', fim: '17:00', cidade: 'São Paulo', bairro: 'Centro', end: 'Praça dos Encontros, 70', preco: 0 },
    { id: 'cinema-sala', dia: 2, cat: 'Cinema', xp: 15, img: 'evento-cinema-sala.png',
      alt: 'Pequena plateia assistindo a uma projeção em uma sala de cinema comunitária (imagem ilustrativa gerada por IA)',
      titulo: 'Uma sessão de cinema, um novo olhar', org: 'Centro Cultural Horizonte',
      desc: 'Exemplo de sessão de cinema comunitária seguida de uma conversa curta sobre o que cada pessoa sentiu. Programação ilustrativa. Organização fictícia.',
      ini: '19:00', fim: '21:00', cidade: 'São Paulo', bairro: 'Centro', end: 'Rua dos Encontros, 120', preco: 0 },
    { id: 'cinema-ar-livre', dia: 3, cat: 'Cinema', xp: 20, img: 'evento-cinema-ar-livre.png',
      alt: 'Pessoas sentadas na grama assistindo a um filme em uma tela ao ar livre, ao entardecer (imagem ilustrativa gerada por IA)',
      titulo: 'Cinema sob as estrelas', org: 'Coletivo Tela Aberta',
      desc: 'Exemplo de sessão ao ar livre em um parque, para levar manta, sentar na grama e assistir com outras pessoas. Organização fictícia.',
      ini: '18:00', fim: '20:00', cidade: 'Campinas', bairro: 'Jardim das Flores', end: 'Parque dos Ipês, Alameda da Lua, 40', preco: 0 },
    { id: 'musica', dia: 4, cat: 'Cultura', xp: 20, img: 'evento-musica.png.webp',
      alt: 'Pessoas ouvindo música ao vivo em uma praça (imagem ilustrativa gerada por IA)',
      titulo: 'Cultura que ocupa a praça', org: 'Associação Cultural Entrelaços',
      desc: 'Exemplo de tarde de música e conversa ao ar livre, com artistas da vizinhança e espaço para ouvir sem pressa. Organização fictícia.',
      ini: '16:00', fim: '18:00', cidade: 'São Paulo', bairro: 'Zona Oeste', end: 'Praça do Reencontro, 55', preco: 0 },
    { id: 'caminhada', dia: 5, cat: 'Movimento e bem-estar', xp: 10, img: 'evento-caminhada.png.webp',
      alt: 'Grupo caminhando devagar por um parque pela manhã (imagem ilustrativa gerada por IA)',
      titulo: 'Um respiro e um passo no parque', org: 'Grupo Movimento Gentil',
      desc: 'Exemplo de caminhada leve e alongamento em grupo, sem competição, para começar o dia longe da tela. Organização fictícia.',
      ini: '08:00', fim: '10:00', cidade: 'Santos', bairro: 'Jardim do Mar', end: 'Parque da Presença, Entrada do Sol, 10', preco: 0 },
    { id: 'ceramica', dia: 6, cat: 'Arte e criatividade', xp: 25, img: 'evento-ceramica.png.webp',
      alt: 'Pessoas modelando argila em uma oficina de cerâmica (imagem ilustrativa gerada por IA)',
      titulo: 'Mãos na arte, presença no agora', org: 'Ateliê Mãos Abertas',
      desc: 'Exemplo de oficina introdutória de cerâmica, para sentir a textura da argila e criar algo com as próprias mãos. Organização fictícia.',
      ini: '14:00', fim: '16:00', cidade: 'Campinas', bairro: 'Centro', end: 'Rua das Cores, 215', preco: 15 },
    { id: 'feira', dia: 7, cat: 'Feiras e comunidade', xp: 15, img: 'evento-exposicao.png',
      alt: 'Feira de rua com barracas de madeira e pessoas passeando (imagem ilustrativa gerada por IA)',
      titulo: 'Feira criativa da vizinhança', org: 'Coletivo Feira dos Afetos',
      desc: 'Exemplo de feira de bairro com artesanato, plantas e comidas feitas por quem mora por perto. Uma desculpa boa para caminhar e conversar. Organização fictícia.',
      ini: '10:00', fim: '12:00', cidade: 'São Paulo', bairro: 'Zona Norte', end: 'Praça dos Saberes, 88', preco: 10 }
  ];

  var CATEGORIAS = ['Cultura', 'Cinema', 'Movimento e bem-estar', 'Arte e criatividade', 'Feiras e comunidade'];

  function dataDoEvento(ev) {
    var d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + ev.dia);
    return d;
  }
  function dataTexto(ev) {
    return dataDoEvento(ev).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
  }
  function precoTexto(ev) {
    if (!ev.preco) return 'Gratuito · exemplo';
    return 'R$ ' + ev.preco.toFixed(2).replace('.', ',') + ' · valor ilustrativo · exemplo';
  }

  /* ---------- NÍVEL E XP ---------- */
  var NIVEIS = [
    { min: 0, nome: 'Primeiros passos' },
    { min: 100, nome: 'Ganhando ritmo' },
    { min: 250, nome: 'Em movimento' },
    { min: 450, nome: 'Presença plena' }
  ];
  function xpTotal(confirmados) {
    var soma = XP_BASE;
    EVENTOS.forEach(function (ev) { if (confirmados.indexOf(ev.id) !== -1) soma += ev.xp; });
    return soma;
  }
  function nivelDe(xp) {
    var idx = 0;
    NIVEIS.forEach(function (n, i) { if (xp >= n.min) idx = i; });
    return idx;
  }

  function desenharNivel() {
    var conf = lerConfirmados();
    var xp = xpTotal(conf);
    var i = nivelDe(xp);
    var atual = NIVEIS[i], prox = NIVEIS[i + 1];
    var pct = prox ? Math.round((xp - atual.min) / (prox.min - atual.min) * 100) : 100;
    var conquistas = 1 + conf.length;

    $('#nivelNome').textContent = 'Nível ' + (i + 1) + ' · ' + atual.nome;
    $('#nivelTexto').textContent = conquistas + (conquistas === 1 ? ' conquista registrada' : ' conquistas registradas') +
      ', incluindo desafios anteriores. Seu progresso continua com você.';
    $('#xpTotal').textContent = xp;
    $('#nivelPreench').style.width = pct + '%';
    $('#nivelBarra').setAttribute('aria-valuenow', pct);
    $('#nivelBarra').setAttribute('aria-valuetext', pct + '% do nível ' + (i + 1));
  }

  /* ---------- LISTA ---------- */
  var lista = $('#lista');
  var fCat = $('#fCat'), fData = $('#fData'), fLocal = $('#fLocal'), fPart = $('#fPart');

  CATEGORIAS.forEach(function (c) {
    var o = document.createElement('option');
    o.value = c; o.textContent = c;
    fCat.appendChild(o);
  });

  function cartao(ev, conf) {
    var ok = conf.indexOf(ev.id) !== -1;
    var endereco = ev.end ? '<br>' + esc(ev.end) + ' — endereço fictício' : '';
    return '' +
      '<article class="ev" data-id="' + ev.id + '">' +
        '<div class="ev-photo">' +
          '<img src="./img/' + ev.img + '" alt="' + esc(ev.alt) + '" loading="lazy">' +
          '<span class="ev-badge">Demonstrativo</span>' +
        '</div>' +
        '<div class="ev-body">' +
          '<div class="ev-top"><span class="chip">' + esc(ev.cat) + '</span>' +
            '<span class="chip"><svg class="i"><use href="#i-sparkle"/></svg>+' + ev.xp + ' XP</span></div>' +
          '<h3>' + esc(ev.titulo) + '</h3>' +
          '<p class="ev-org"><svg class="i"><use href="#i-building"/></svg><span>' + esc(ev.org) + ' · organização fictícia</span></p>' +
          '<p class="ev-desc">' + esc(ev.desc) + '</p>' +
          '<div class="ev-meta">' +
            '<p><svg class="i"><use href="#i-cal"/></svg><span>' + dataTexto(ev) + '<br>' + ev.ini + ' às ' + ev.fim + ' · Brasília · exemplo</span></p>' +
            '<p><svg class="i"><use href="#i-pin"/></svg><span>' + esc(ev.cidade) + ' · ' + esc(ev.bairro) + endereco + '</span></p>' +
          '</div>' +
          '<span class="price ' + (ev.preco ? 'paid' : 'free') + '">' + precoTexto(ev) + '</span>' +
          '<div class="ev-actions">' +
            '<button type="button" class="btn-outline" data-ver="' + ev.id + '">Ver detalhes <svg class="i"><use href="#i-arrow"/></svg></button>' +
            (ok
              ? '<button type="button" class="btn-solid" disabled><svg class="i"><use href="#i-check"/></svg>Participação confirmada</button>'
              : '<button type="button" class="btn-solid" data-part="' + ev.id + '"><svg class="i"><use href="#i-award"/></svg>Participar e ganhar XP</button>') +
          '</div>' +
        '</div>' +
      '</article>';
  }

  function filtrados() {
    var conf = lerConfirmados();
    var cat = fCat.value, data = fData.value, local = norm(fLocal.value), part = fPart.value;
    return EVENTOS.filter(function (ev) {
      if (cat && ev.cat !== cat) return false;
      if (data && iso(dataDoEvento(ev)) !== data) return false;
      if (local && norm([ev.cidade, ev.bairro, ev.end || ''].join(' ')).indexOf(local) === -1) return false;
      var ok = conf.indexOf(ev.id) !== -1;
      if (part === 'confirmados' && !ok) return false;
      if (part === 'pendentes' && ok) return false;
      return true;
    });
  }

  function desenhar() {
    var conf = lerConfirmados();
    var itens = filtrados();
    if (!itens.length) {
      lista.innerHTML = '<div class="vazio"><strong>Nenhuma experiência encontrada.</strong>Tente outra data, outro local ou limpe os filtros para ver todos os convites.</div>';
    } else {
      lista.innerHTML = itens.map(function (ev) { return cartao(ev, conf); }).join('');
    }
    $('#contagem').textContent = itens.length + (itens.length === 1 ? ' experiência nesta seleção' : ' experiências nesta seleção');
    desenharNivel();
  }

  /* Foto que não carregar some e deixa o fundo lilás no lugar */
  document.addEventListener('error', function (e) {
    var el = e.target;
    if (el && el.tagName === 'IMG' && el.closest('.ev-photo, .det-foto')) el.style.visibility = 'hidden';
  }, true);

  [fCat, fData, fPart].forEach(function (el) { el.addEventListener('input', desenhar); });
  fLocal.addEventListener('input', desenhar);
  $('#fLimpar').addEventListener('click', function () {
    fCat.value = ''; fData.value = ''; fLocal.value = ''; fPart.value = '';
    desenhar();
  });

  /* ---------- DETALHES ---------- */
  var detDlg = $('#detDlg');
  function porId(id) { return EVENTOS.filter(function (e) { return e.id === id; })[0]; }

  function abrirDetalhes(id, gatilho) {
    var ev = porId(id);
    if (!ev) return;
    var ok = lerConfirmados().indexOf(id) !== -1;
    var endereco = ev.end ? '<br>' + esc(ev.end) + ' — endereço fictício' : '';
    $('#detCorpo').innerHTML = '' +
      '<div class="det-foto"><img src="./img/' + ev.img + '" alt="' + esc(ev.alt) + '"><span class="ev-badge">Demonstrativo</span></div>' +
      '<div class="det-corpo">' +
        '<div class="ev-top"><span class="chip">' + esc(ev.cat) + '</span>' +
          '<span class="chip"><svg class="i"><use href="#i-sparkle"/></svg>+' + ev.xp + ' XP</span></div>' +
        '<h2 id="detTitulo">' + esc(ev.titulo) + '</h2>' +
        '<p class="ev-org"><svg class="i"><use href="#i-building"/></svg><span>' + esc(ev.org) + ' · organização fictícia</span></p>' +
        '<p class="ev-desc">' + esc(ev.desc) + '</p>' +
        '<div class="ev-meta">' +
          '<p><svg class="i"><use href="#i-cal"/></svg><span>' + dataTexto(ev) + '<br>' + ev.ini + ' às ' + ev.fim + ' · Brasília · exemplo</span></p>' +
          '<p><svg class="i"><use href="#i-pin"/></svg><span>' + esc(ev.cidade) + ' · ' + esc(ev.bairro) + endereco + '</span></p>' +
        '</div>' +
        '<span class="price ' + (ev.preco ? 'paid' : 'free') + '">' + precoTexto(ev) + '</span>' +
        '<p class="det-aviso">Este é um evento de demonstração: organização, data, horário, endereço e preço são exemplos, não uma programação confirmada. A imagem foi gerada por IA e é apenas ilustrativa. Não realizamos inscrições nem verificamos presença.</p>' +
        '<div class="dlg-actions">' +
          '<button type="button" class="dlg-btn" data-fechar>Fechar</button>' +
          (ok
            ? '<button type="button" class="dlg-btn" disabled>Participação confirmada</button>'
            : '<button type="button" class="dlg-btn primary" data-part-det="' + ev.id + '">Participar e ganhar XP</button>') +
        '</div>' +
      '</div>';
    detDlg.showModal();
  }
  detDlg.addEventListener('click', function (e) {
    if (e.target === detDlg || e.target.closest('[data-fechar]')) { detDlg.close(); return; }
    var b = e.target.closest('[data-part-det]');
    if (b) {
      var id = b.getAttribute('data-part-det');
      detDlg.close();
      pedirConfirmacao(id);
    }
  });

  /* ---------- CONFIRMAR PARTICIPAÇÃO ---------- */
  var confDlg = $('#confDlg');
  var pendente = null;

  function pedirConfirmacao(id) {
    var ev = porId(id);
    if (!ev || lerConfirmados().indexOf(id) !== -1) return;
    pendente = id;
    $('#confTexto').textContent = 'Você está declarando que participou de "' + ev.titulo + '" (evento de demonstração). ' +
      'Isso não faz inscrição, não reserva vaga e não comprova presença. Você ganha +' + ev.xp + ' XP uma única vez por evento.';
    confDlg.showModal();
  }
  $('#confCancel').addEventListener('click', function () { pendente = null; confDlg.close(); });
  confDlg.addEventListener('click', function (e) { if (e.target === confDlg) { pendente = null; confDlg.close(); } });
  confDlg.addEventListener('close', function () { pendente = null; });

  $('#confOk').addEventListener('click', function () {
    var id = pendente;
    confDlg.close();
    if (!id) return;
    var conf = lerConfirmados();
    if (conf.indexOf(id) !== -1) return;           /* nunca repete o XP */
    var antes = nivelDe(xpTotal(conf));
    conf.push(id);
    salvarConfirmados(conf);
    var ev = porId(id);
    var depois = nivelDe(xpTotal(conf));
    desenhar();
    if (depois > antes) aviso('Participação confirmada: +' + ev.xp + ' XP. Você chegou ao nível ' + (depois + 1) + ' · ' + NIVEIS[depois].nome + '!');
    else aviso('Participação confirmada: +' + ev.xp + ' XP.');
  });

  /* Clique nos botões dos cartões */
  lista.addEventListener('click', function (e) {
    var v = e.target.closest('[data-ver]');
    if (v) { abrirDetalhes(v.getAttribute('data-ver')); return; }
    var p = e.target.closest('[data-part]');
    if (p) pedirConfirmacao(p.getAttribute('data-part'));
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

  desenhar();
})();
