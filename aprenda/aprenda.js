(function () {
  'use strict';

  function $(s) { return document.querySelector(s); }
  function $$(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function iso(d) {
    var m = d.getMonth() + 1, dia = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (dia < 10 ? '0' : '') + dia;
  }

  var timer;
  function aviso(txt) {
    var t = $('#toast');
    t.textContent = txt;
    t.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(function () { t.classList.remove('show'); }, 3000);
  }

  /* ---------- CHAVES SALVAS NO NAVEGADOR ---------- */
  var CHAVE_RESERVA = 'pausae-reserva-min';      /* minutos por dia (igual ao Meu progresso) */
  var CHAVE_REGISTROS = 'pausae-registros';      /* registros de uso (Novo registro / Histórico) */
  var CHAVE_LISTA = 'pausae-aprenda-lista';      /* cursos salvos: [{ id, min }] */

  function lerJson(chave, padrao) {
    try {
      var v = JSON.parse(localStorage.getItem(chave) || 'null');
      return v === null ? padrao : v;
    } catch (e) { return padrao; }
  }
  function gravar(chave, valor) {
    try { localStorage.setItem(chave, JSON.stringify(valor)); } catch (e) {}
  }

  /* ---------- FORMATOS ---------- */
  /* minutos por dia -> horas por mês (30 dias): 30 min/dia = 15h/mês */
  function fmtMes(min) {
    var total = min * 30;                 /* minutos no mês */
    var h = Math.floor(total / 60), r = total % 60;
    return r ? h + 'h' + r : h + 'h';
  }
  function fmtMin(m) {
    var h = Math.floor(m / 60), r = m % 60;
    if (h && r) return h + 'h ' + r + 'min';
    if (h) return h + 'h';
    return r + 'min';
  }

  /* ---------- TEXTO COM O APP MAIS USADO (últimos 30 dias) ---------- */
  function appMaisUsado() {
    var regs = lerJson(CHAVE_REGISTROS, []);
    if (!Array.isArray(regs)) return null;
    var fim = new Date(); fim.setHours(0, 0, 0, 0);
    var ini = new Date(fim); ini.setDate(ini.getDate() - 29);
    var a = iso(ini), b = iso(fim), tot = {};
    regs.forEach(function (r) {
      if (!r || typeof r.app !== 'string' || !(r.minutos > 0)) return;
      if (typeof r.data !== 'string' || r.data < a || r.data > b) return;
      tot[r.app] = (tot[r.app] || 0) + Number(r.minutos);
    });
    var melhor = null;
    Object.keys(tot).forEach(function (k) {
      if (!melhor || tot[k] > melhor.min) melhor = { app: k, min: tot[k] };
    });
    return melhor;
  }
  (function textoTempo() {
    var top = appMaisUsado();
    var base = 'Nem todo tempo conectado precisa mudar. Você escolhe se quer reservar uma parte para aprender.';
    $('#descTempo').textContent = top
      ? 'Você registrou ' + fmtMin(top.min) + ' no ' + top.app.replace(/\s*\(Twitter\)$/i, '') + ' nos últimos 30 dias. ' + base
      : base + ' Registre seu tempo para ver quanto dele pode virar aprendizado.';
  })();

  /* ---------- TEMPO RESERVADO ---------- */
  var meta = $('#meta'), valor = $('#valor'), horas = $('#horas');
  var duracao = $('#duracao'), cabem = $('#cabem'), soCabem = $('#soCabem');
  var minutos = 30;

  function lerReserva() {
    var v = parseInt(localStorage.getItem(CHAVE_RESERVA), 10);
    if (isNaN(v)) return 30;
    v = Math.max(0, Math.min(120, v));
    return Math.round(v / 15) * 15;
  }
  try { minutos = lerReserva(); } catch (e) { minutos = 30; }

  function mesHoras() { return minutos / 2; }   /* 30 min/dia = 15 h/mês */

  function atualizaTempo(salvar) {
    valor.textContent = minutos + ' min';
    horas.textContent = fmtMes(minutos);
    cabem.textContent = 'Só durações que cabem em ' + fmtMes(minutos) + '/mês';
    meta.value = minutos;
    meta.style.setProperty('--p', (minutos / 120 * 100) + '%');
    meta.setAttribute('aria-valuetext', minutos + ' minutos por dia');
    if (duracao.querySelector('option[value="' + minutos + '"]')) duracao.value = String(minutos);
    if (salvar) { try { localStorage.setItem(CHAVE_RESERVA, String(minutos)); } catch (e) {} }
    filtrar();
    desenharBotoes();
  }
  meta.addEventListener('input', function () { minutos = +meta.value; atualizaTempo(true); });
  duracao.addEventListener('change', function () { minutos = +duracao.value; atualizaTempo(true); });
  soCabem.addEventListener('change', filtrar);

  /* ---------- FILTROS ---------- */
  var cards = $$('.curso-card');
  var categoria = 'todas';

  function filtrar() {
    var visiveis = 0;
    cards.forEach(function (c) {
      var h = +c.getAttribute('data-horas');
      var cabe = h <= mesHoras();
      var okCat = categoria === 'todas' || c.getAttribute('data-cat') === categoria;
      var okTempo = !soCabem.checked || cabe;
      c.hidden = !(okCat && okTempo);
      if (!c.hidden) visiveis++;

      var obs = c.querySelector('[data-obs]');
      if (!cabe) obs.textContent = 'Você pode dividir o aprendizado em etapas.';
      else obs.textContent = c.getAttribute('data-demo') === 'sim'
        ? 'Exemplo compatível com o tempo escolhido'
        : 'Compatível com o tempo escolhido';
    });

    var vazio = $('#semCursos');
    if (visiveis) {
      vazio.hidden = true;
    } else {
      vazio.hidden = false;
      vazio.innerHTML = '<strong>Nenhuma sugestão por aqui ainda.</strong>' +
        (soCabem.checked
          ? 'Nada nesta categoria cabe no tempo escolhido. Aumente o tempo por dia ou desmarque a opção acima.'
          : 'Ainda não temos exemplos nesta categoria. Tente outra ou volte em breve.');
    }
  }

  $$('.categoria').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('.categoria').forEach(function (o) { o.classList.remove('ativa'); o.setAttribute('aria-pressed', 'false'); });
      b.classList.add('ativa');
      b.setAttribute('aria-pressed', 'true');
      categoria = b.getAttribute('data-cat');
      filtrar();
    });
  });

  /* ---------- LISTA DE METAS ---------- */
  var lista = [];

  function dadosDoCard(c) {
    return {
      id: c.getAttribute('data-id'),
      titulo: c.querySelector('h4').textContent.trim(),
      inst: c.querySelector('h3').textContent.trim(),
      cat: c.getAttribute('data-cat'),
      horas: +c.getAttribute('data-horas'),
      demo: c.getAttribute('data-demo') === 'sim'
    };
  }
  function cardPorId(id) {
    return cards.filter(function (c) { return c.getAttribute('data-id') === id; })[0];
  }

  function carregarLista() {
    var salvo = lerJson(CHAVE_LISTA, []);
    lista = [];
    if (!Array.isArray(salvo)) return;
    salvo.forEach(function (e) {
      if (!e || !cardPorId(e.id) || !(e.min > 0 && e.min <= 120)) return;
      if (lista.some(function (x) { return x.id === e.id; })) return;
      lista.push({ id: e.id, min: Math.round(e.min) });
    });
  }

  function desenharLista() {
    var ul = $('#metasLista');
    ul.innerHTML = lista.map(function (e) {
      var d = dadosDoCard(cardPorId(e.id));
      var dias = Math.ceil(d.horas * 60 / e.min);
      return '<li class="meta-item" data-id="' + esc(e.id) + '">' +
        '<div>' +
          '<strong>' + esc(d.titulo) + '</strong>' +
          '<small>' + esc(d.inst) + ' · ' + esc(d.cat) + ' · ' + d.horas + 'h' + (d.demo ? ' · demonstrativo' : '') + '</small>' +
          '<p class="meta-plano">Meta: ' + e.min + ' min por dia · cerca de ' + dias + (dias === 1 ? ' dia' : ' dias') +
            ' para chegar a ' + d.horas + 'h (estimativa sua, não medida)</p>' +
        '</div>' +
        '<button type="button" class="meta-remover" data-remover="' + esc(e.id) + '">Remover</button>' +
      '</li>';
    }).join('');
    $('#listaVazia').hidden = lista.length > 0;
    $('#listaQtd').textContent = lista.length;
  }

  function desenharBotoes() {
    cards.forEach(function (c) {
      var salvo = lista.some(function (e) { return e.id === c.getAttribute('data-id'); });
      var b = c.querySelector('[data-salvar]');
      b.querySelector('span').textContent = salvo ? 'Atualizar meta com este tempo' : 'Salvar e definir meta';
    });
  }

  $('#cursos').addEventListener('click', function (e) {
    var b = e.target.closest('[data-salvar]');
    if (!b) return;
    if (minutos <= 0) { aviso('Escolha mais de 0 min por dia para definir uma meta.'); return; }
    var c = b.closest('.curso-card');
    var d = dadosDoCard(c);
    var existente = lista.filter(function (x) { return x.id === d.id; })[0];
    if (existente) {
      existente.min = minutos;
      aviso('Meta atualizada: ' + minutos + ' min por dia em "' + d.titulo + '".');
    } else {
      lista.push({ id: d.id, min: minutos });
      aviso('Salvo na sua lista, com meta de ' + minutos + ' min por dia.');
    }
    gravar(CHAVE_LISTA, lista);
    desenharLista();
    desenharBotoes();
  });

  $('#metasLista').addEventListener('click', function (e) {
    var b = e.target.closest('[data-remover]');
    if (!b) return;
    var id = b.getAttribute('data-remover');
    lista = lista.filter(function (x) { return x.id !== id; });
    gravar(CHAVE_LISTA, lista);
    desenharLista();
    desenharBotoes();
    aviso('Removido da sua lista.');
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

  /* ---------- INÍCIO ---------- */
  carregarLista();
  desenharLista();
  atualizaTempo(false);
})();
