/* =====================================
   PAUSAÊ · HISTÓRICO
===================================== */
(function () {
  var $ = function (s) { return document.querySelector(s); };

  /* Os registros ficam guardados no navegador com este nome.
     A aba "Novo registro" deve gravar na mesma chave, neste formato:
     { id, app, categoria, minutos, data: 'AAAA-MM-DD', origem: 'manual' } */
  var CHAVE = 'pausae-registros';
  var PAGINA_EDICAO = '../novo_registro/novoRegistro.html';

  var APPS = {
    'Instagram': { icone: 'camera', cls: 'instagram', categoria: 'Redes sociais' },
    'TikTok':    { icone: 'note',   cls: 'tiktok',    categoria: 'Redes sociais' },
    'YouTube':   { icone: 'play',   cls: 'youtube',   categoria: 'Entretenimento' },
    'WhatsApp':  { icone: 'chat',   cls: 'whatsapp',  categoria: 'Comunicação' }
  };

  /* ---------- UTILITÁRIOS ---------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parse(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function br(s) { var p = s.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
  function fmt(t) {
    var h = Math.floor(t / 60), m = t % 60;
    return (h ? h + 'h' : '') + (h && m ? ' ' : '') + (m || !h ? m + 'min' : '');
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function hojeIso() { return iso(new Date()); }

  var timer;
  function aviso(txt) {
    var t = $('#toast');
    t.textContent = txt;
    t.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  /* ---------- DADOS ---------- */
  var contador = 0;
  function novoId() { contador++; return 'r' + Date.now().toString(36) + contador; }

  /* Dados de demonstração: 7 dias, 4 apps por dia (28 registros, 25h 30min) */
  function semente() {
    var dias = [
      [55, 40, 35, 25], [75, 60, 50, 30], [70, 55, 45, 30], [75, 50, 45, 30],
      [85, 70, 50, 35], [90, 65, 55, 35], [100, 70, 65, 40]
    ];
    var nomes = ['Instagram', 'TikTok', 'YouTube', 'WhatsApp'], lista = [];
    dias.forEach(function (mins, i) {
      var d = new Date(); d.setDate(d.getDate() - i);
      mins.forEach(function (m, k) {
        lista.push({ id: novoId(), app: nomes[k], categoria: APPS[nomes[k]].categoria, minutos: m, data: iso(d), origem: 'manual' });
      });
    });
    return lista;
  }

  function carregar() {
    try {
      var bruto = localStorage.getItem(CHAVE);
      if (bruto === null) { var s = semente(); salvar(s); return s; }
      var lista = JSON.parse(bruto);
      return Array.isArray(lista) ? lista : [];
    } catch (e) { return semente(); }
  }
  function salvar(lista) {
    try { localStorage.setItem(CHAVE, JSON.stringify(lista)); } catch (e) {}
  }

  var registros = carregar();

  /* ---------- LISTA ---------- */
  function filtros() {
    return { de: $('#fDe').value, ate: $('#fAte').value, app: $('#fApp').value, cat: $('#fCat').value };
  }

  function rotuloDia(d) {
    if (d === hojeIso()) return 'Hoje';
    return parse(d).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  }

  function linha(r) {
    var info = APPS[r.app] || { icone: 'sparkle', cls: '' };
    var nome = esc(r.app), tempo = fmt(r.minutos);
    return '<article class="record">' +
      '<span class="app-icon ' + info.cls + '"><svg class="i"><use href="#i-' + info.icone + '"/></svg></span>' +
      '<div class="record-info"><h3>' + nome + '</h3><p>' + esc(r.categoria) +
        ' <span class="manual-tag">' + esc(r.origem || 'manual') + '</span></p></div>' +
      '<span class="record-time">' + tempo + '</span>' +
      '<div class="record-actions">' +
        '<a class="act" href="' + PAGINA_EDICAO + '?editar=' + encodeURIComponent(r.id) + '" aria-label="Editar registro de ' + nome + ', ' + tempo + '"><svg class="i"><use href="#i-pencil"/></svg></a>' +
        '<button class="act delete" type="button" data-del="' + esc(r.id) + '" aria-label="Excluir registro de ' + nome + ', ' + tempo + '"><svg class="i"><use href="#i-trash"/></svg></button>' +
      '</div></article>';
  }

  function desenhar() {
    var f = filtros(), msg = '';
    var lista = registros.filter(function (r) {
      return (!f.de || r.data >= f.de) && (!f.ate || r.data <= f.ate) &&
             (!f.app || r.app === f.app) && (!f.cat || r.categoria === f.cat);
    });
    if (f.de && f.ate && f.de > f.ate) { lista = []; msg = 'A data inicial precisa ser anterior à data final.'; }

    var total = lista.reduce(function (s, r) { return s + r.minutos; }, 0);
    $('#resumo').textContent = lista.length + (lista.length === 1 ? ' registro' : ' registros') + ' · ' + fmt(total) + ' no período';

    if (!lista.length) {
      var vazio = registros.length === 0;
      $('#lista').innerHTML = '<div class="empty"><strong>' +
        (msg || (vazio ? 'Seu histórico ainda está vazio.' : 'Nenhum registro encontrado.')) + '</strong>' +
        (msg ? '' : (vazio ? 'Que tal <a href="' + PAGINA_EDICAO + '">fazer seu primeiro registro</a>?' : 'Tente mudar ou limpar os filtros.')) +
        '</div>';
      comparar();
      return;
    }

    var grupos = {};
    lista.forEach(function (r) { (grupos[r.data] = grupos[r.data] || []).push(r); });
    $('#lista').innerHTML = Object.keys(grupos).sort().reverse().map(function (d) {
      var dia = grupos[d], soma = dia.reduce(function (s, r) { return s + r.minutos; }, 0);
      return '<div class="day-group"><div class="day-heading"><h2>' + esc(rotuloDia(d)) + '</h2><span>' + fmt(soma) + '</span></div>' +
             dia.map(linha).join('') + '</div>';
    }).join('');
    comparar();
  }

  ['#fDe', '#fAte', '#fApp', '#fCat'].forEach(function (s) {
    $(s).addEventListener('input', desenhar);
    $(s).addEventListener('change', desenhar);
  });
  $('#limpar').addEventListener('click', function () {
    $('#fDe').value = ''; $('#fAte').value = '';
    $('#fApp').value = ''; $('#fCat').value = '';
    desenhar();
  });

  /* ---------- EXCLUIR (com confirmação) ---------- */
  var dlg = $('#delDlg'), alvo = null;

  $('#lista').addEventListener('click', function (e) {
    var b = e.target.closest('[data-del]');
    if (!b) return;
    alvo = registros.filter(function (r) { return r.id === b.getAttribute('data-del'); })[0];
    if (!alvo) return;
    $('#delText').textContent = alvo.app + ' · ' + fmt(alvo.minutos) + ' · ' + br(alvo.data) +
      '. Essa ação não pode ser desfeita.';
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
  });
  $('#delCancel').addEventListener('click', function () { dlg.close(); });
  $('#delOk').addEventListener('click', function () {
    if (alvo) {
      registros = registros.filter(function (r) { return r.id !== alvo.id; });
      salvar(registros);
      desenhar();
      aviso('Registro excluído.');
    }
    alvo = null;
    dlg.close();
  });

  /* ---------- COMPARAR DOIS DIAS ---------- */
  function totalDia(d) {
    var l = registros.filter(function (r) { return r.data === d; });
    return { min: l.reduce(function (s, r) { return s + r.minutos; }, 0), qtd: l.length };
  }
  function comparar() {
    var a = $('#cmpA').value, b = $('#cmpB').value, out = $('#cmpOut');
    if (!a || !b) { out.textContent = 'Escolha duas datas para comparar.'; return; }
    var ta = totalDia(a), tb = totalDia(b), dif = ta.min - tb.min, nota;
    if (dif === 0) nota = 'O tempo foi o mesmo nos dois dias.';
    else if (dif < 0) nota = fmt(-dif) + ' a menos no primeiro dia.';
    else nota = fmt(dif) + ' a mais no primeiro dia.';
    var sem = [];
    if (!ta.qtd) sem.push(br(a));
    if (!tb.qtd) sem.push(br(b));
    if (sem.length) nota += ' Sem registros em ' + sem.join(' e ') + '.';
    out.innerHTML = '<span>' + fmt(ta.min) + ' versus ' + fmt(tb.min) + '<small>' + esc(nota) + '</small></span>';
  }
  var ontem = new Date(); ontem.setDate(ontem.getDate() - 1);
  $('#cmpA').value = hojeIso();
  $('#cmpB').value = iso(ontem);
  $('#cmpA').addEventListener('input', comparar);
  $('#cmpB').addEventListener('input', comparar);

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
