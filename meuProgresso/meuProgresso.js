/* =====================================
   PAUSAÊ · MEU PROGRESSO
   Tudo aqui é calculado a partir dos registros feitos em "Novo registro"
   (os mesmos que aparecem no "Histórico").
===================================== */
(function () {
  var $ = function (s) { return document.querySelector(s); };

  var CHAVE = 'pausae-registros';
  var CHAVE_META = 'pausae-meta-min';       // meta diária, em minutos
  var CHAVE_RESERVA = 'pausae-reserva-min'; // minutos por dia reservados para aprender
  var META_PADRAO = 180;                    // 3h

  /* ---------- UTILITÁRIOS ---------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function fmt(t) {
    t = Math.round(t);
    var h = Math.floor(t / 60), m = t % 60;
    return (h ? h + 'h' : '') + (h && m ? ' ' : '') + (m || !h ? m + 'min' : '');
  }
  function plural(n, um, varios) { return n + ' ' + (n === 1 ? um : varios); }
  function horasBr(v) { return (v % 1 ? v.toFixed(1) : String(v)).replace('.', ',') + 'h'; }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var timer;
  function aviso(txt) {
    var t = $('#toast');
    t.textContent = txt;
    t.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(function () { t.classList.remove('show'); }, 2800);
  }

  /* ---------- DADOS ---------- */
  var contador = 0;
  function novoId() { contador++; return 'r' + Date.now().toString(36) + contador; }

  /* Mesmos dados de demonstração do Histórico (7 dias × 4 apps). */
  function semente() {
    var cats = { 'Instagram': 'Redes sociais', 'TikTok': 'Redes sociais', 'YouTube': 'Entretenimento', 'WhatsApp': 'Comunicação' };
    var nomes = ['Instagram', 'TikTok', 'YouTube', 'WhatsApp'], lista = [];
    var dias = [
      [55, 40, 35, 25], [75, 60, 50, 30], [70, 55, 45, 30], [75, 50, 45, 30],
      [85, 70, 50, 35], [90, 65, 55, 35], [100, 70, 65, 40]
    ];
    dias.forEach(function (mins, i) {
      var d = new Date(); d.setDate(d.getDate() - i);
      mins.forEach(function (m, k) {
        lista.push({ id: novoId(), app: nomes[k], categoria: cats[nomes[k]], minutos: m, data: iso(d), origem: 'manual' });
      });
    });
    return lista;
  }
  function carregar() {
    try {
      var bruto = localStorage.getItem(CHAVE);
      if (bruto === null) {
        var s = semente();
        try { localStorage.setItem(CHAVE, JSON.stringify(s)); } catch (e) {}
        return s;
      }
      var lista = JSON.parse(bruto);
      return Array.isArray(lista) ? lista : [];
    } catch (e) { return []; }
  }

  function lerNumero(chave, padrao, min, max) {
    try {
      var v = parseInt(localStorage.getItem(chave), 10);
      return isFinite(v) && v >= min && v <= max ? v : padrao;
    } catch (e) { return padrao; }
  }
  function gravarNumero(chave, v) {
    try { localStorage.setItem(chave, String(v)); } catch (e) {}
  }

  var registros = carregar().filter(function (r) {
    return r && typeof r.data === 'string' && isFinite(r.minutos) && r.minutos > 0;
  });
  var meta = lerNumero(CHAVE_META, META_PADRAO, 30, 480);

  /* minutos e quantidade de registros por dia */
  var porDia = {};
  registros.forEach(function (r) {
    var o = porDia[r.data] || (porDia[r.data] = { min: 0, n: 0 });
    o.min += Number(r.minutos);
    o.n++;
  });
  function dataAtras(n) { var d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - n); return d; }
  function dia(n) { return porDia[iso(dataAtras(n))] || { min: 0, n: 0 }; }
  var SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

  /* ---------- INDICADORES ---------- */
  function indicadores() {
    var semana = [], i;
    for (i = 6; i >= 0; i--) { var d = dia(i); semana.push({ min: d.min, n: d.n }); }
    var reg = semana.filter(function (x) { return x.n > 0; });
    var soma = reg.reduce(function (s, x) { return s + x.min; }, 0);
    var media = reg.length ? soma / reg.length : null;
    var abaixo = reg.reduce(function (s, x) { return s + Math.max(0, meta - x.min); }, 0);
    var dentro = reg.filter(function (x) { return x.min <= meta; }).length;

    /* Sequência: dias seguidos, até hoje, registrados e dentro da meta.
       Se hoje ainda não tem registro, a conta começa por ontem. */
    var seq = 0;
    for (i = dia(0).n ? 0 : 1; i < 400; i++) {
      var x = dia(i);
      if (x.n > 0 && x.min <= meta) seq++; else break;
    }

    $('#stMedia').textContent = media === null ? '—' : fmt(media);
    $('#stAbaixo').textContent = fmt(abaixo);
    $('#stSeq').textContent = plural(seq, 'dia', 'dias');
    $('#stMeta').textContent = fmt(meta);
    $('#metaRotulo').textContent = 'meta ' + fmt(meta);
    $('#winRitmo').textContent = dentro
      ? plural(dentro, 'dia registrado', 'dias registrados') + ' dentro da meta nesta semana.'
      : 'Nenhum dia registrado dentro da meta nesta semana ainda. Cada registro ajuda a enxergar o seu ritmo.';
  }

  /* ---------- APLICATIVOS NOS ÚLTIMOS 30 DIAS ---------- */
  var LEGENDA = [
    { nome: 'Instagram', cor: '#b494dc' },
    { nome: 'TikTok',    cor: '#5fc1ad' },
    { nome: 'YouTube',   cor: '#f0ab96' },
    { nome: 'WhatsApp',  cor: '#9bb4e0' },
    { nome: 'X',         cor: '#8e8a99' },
    { nome: 'Facebook',  cor: '#5b7fd1' },
    { nome: 'Outros',    cor: '#d8cfae' }
  ];
  function grupoApp(nome) {
    var n = String(nome).trim().toLowerCase();
    if (n === 'x' || n === 'x (twitter)' || n === 'twitter') return 'X';
    for (var i = 0; i < LEGENDA.length - 1; i++) if (LEGENDA[i].nome.toLowerCase() === n) return LEGENDA[i].nome;
    return 'Outros';
  }

  function aplicativos() {
    var de = iso(dataAtras(29)), ate = iso(dataAtras(0));
    var minPorApp = {}, total = 0;
    registros.forEach(function (r) {
      if (r.data < de || r.data > ate) return;
      var g = grupoApp(r.app);
      minPorApp[g] = (minPorApp[g] || 0) + Number(r.minutos);
      total += Number(r.minutos);
    });
    var lista = LEGENDA.map(function (a) { return { nome: a.nome, cor: a.cor, min: minPorApp[a.nome] || 0 }; });

    /* Rosca em SVG, com pequenos espaços entre as fatias */
    var R = 40, C = 2 * Math.PI * R, GAP = 12, inicio = 0, fatias = '';
    if (total > 0) {
      lista.forEach(function (a) {
        if (!a.min) return;
        var len = a.min / total * C;
        fatias += '<circle cx="50" cy="50" r="' + R + '" stroke="' + a.cor + '"' +
                  ' stroke-dasharray="' + Math.max(len - GAP, 1) + ' ' + C + '"' +
                  ' stroke-dashoffset="' + -(inicio + GAP / 2) + '"/>';
        inicio += len;
      });
    } else {
      fatias = '<circle cx="50" cy="50" r="' + R + '" stroke="var(--line)"/>';
    }
    $('#rosca').innerHTML = fatias;
    $('#roscaTotal').textContent = fmt(total);
    $('#roscaLegenda').innerHTML = lista.map(function (a) {
      return '<li><i style="background:' + a.cor + '"></i><span>' + esc(a.nome) + '</span><b>' + fmt(a.min) + '</b></li>';
    }).join('');
    $('#roscaImg').setAttribute('aria-label', 'Tempo por aplicativo nos últimos 30 dias: ' +
      lista.filter(function (a) { return a.min; }).map(function (a) { return a.nome + ' ' + fmt(a.min); }).join(', ') +
      (total ? '' : 'nenhum registro') + '.');

    $('#winTodo').textContent = total
      ? fmt(total) + ' registrados nos últimos 30 dias. Mais registros ajudam a construir comparações.'
      : 'Ainda não há registros nos últimos 30 dias. Comece pelo primeiro em Novo registro.';

    var insta = minPorApp['Instagram'] || 0;
    $('#possibTexto').textContent = (insta
      ? 'Você registrou ' + fmt(insta) + ' no Instagram nos últimos 30 dias. '
      : '') + 'Nem todo tempo conectado precisa mudar. Você escolhe se quer reservar uma parte para aprender.';
  }

  /* ---------- GRÁFICO DE BARRAS ---------- */
  function desenharBarras(tipo) {
    var itens = [], i, k;
    if (tipo === 'mensal') {
      /* 4 semanas: cada barra é a média diária dos dias registrados da semana */
      for (k = 3; k >= 0; k--) {
        var soma = 0, dias = 0;
        for (i = k * 7; i < k * 7 + 7; i++) { var d = dia(i); if (d.n) { soma += d.min; dias++; } }
        itens.push({ rotulo: 'sem ' + (4 - k), min: dias ? soma / dias : 0, vazio: !dias, media: true });
      }
    } else {
      for (i = 6; i >= 0; i--) {
        var x = dia(i);
        itens.push({ rotulo: SEMANA[dataAtras(i).getDay()], min: x.min, vazio: !x.n, media: false });
      }
    }

    /* escala do eixo: 4 intervalos iguais */
    var maiorH = Math.max.apply(null, itens.map(function (a) { return a.min / 60; }).concat([meta / 60]));
    var topos = [6, 8, 12, 16, 24], topo = 24;
    for (i = 0; i < topos.length; i++) { if (topos[i] >= maiorH * 1.05) { topo = topos[i]; break; } }

    var eixo = [];
    for (i = 4; i >= 0; i--) eixo.push('<span>' + horasBr(topo / 4 * i) + '</span>');
    $('#eixoY').innerHTML = eixo.join('');
    $('#metaLinha').style.bottom = 'calc(26px + (100% - 26px) * ' + (meta / 60 / topo) + ')';

    $('#barras').innerHTML = itens.map(function (a, n) {
      var agora = n === itens.length - 1;
      var tip = a.rotulo + ': ' + (a.vazio ? 'sem registros' : (a.media ? 'média de ' : '') + fmt(a.min) + (a.media ? ' por dia registrado' : ''));
      return '<div class="col"><div class="bar-v' + (agora ? ' now' : '') + '" style="height:' + (a.min / 60 / topo * 100) +
             '%" title="' + esc(tip) + '"></div><span>' + esc(a.rotulo) + '</span></div>';
    }).join('');

    $('#chartSub').textContent = tipo === 'mensal'
      ? 'Média diária de cada semana (dias registrados) e sua meta atual.'
      : 'Tempo de tela diário e sua meta atual.';
    $('#barras').setAttribute('aria-label', 'Gráfico de barras. ' + itens.map(function (a) {
      return a.rotulo + ': ' + (a.vazio ? 'sem registros' : fmt(a.min));
    }).join('; ') + '. Meta: ' + fmt(meta) + '.');
  }
  $('#comparacao').addEventListener('change', function (e) { desenharBarras(e.target.value); });

  /* ---------- RESERVA PARA APRENDER (controle deslizante) ---------- */
  var slider = $('#reserva');
  slider.value = lerNumero(CHAVE_RESERVA, 30, 0, 120);
  function atualizaReserva() {
    var v = parseInt(slider.value, 10);
    $('#reservaValor').textContent = v + ' min';
    $('#reservaTotal').textContent = fmt(v * 30);
    slider.style.setProperty('--pct', (v / slider.max * 100) + '%');
    slider.setAttribute('aria-valuetext', v + ' minutos por dia');
  }
  slider.addEventListener('input', atualizaReserva);
  atualizaReserva();
  $('#aproveitar').addEventListener('click', function () {
    gravarNumero(CHAVE_RESERVA, slider.value);
    aviso('Combinado: ' + slider.value + ' min por dia para algo novo.');
  });

  /* ---------- AJUSTAR A META DIÁRIA ---------- */
  var dlg = $('#metaDlg'), sel = $('#metaSel');
  for (var m = 30; m <= 480; m += 30) {
    var o = document.createElement('option');
    o.value = m;
    o.textContent = fmt(m);
    sel.appendChild(o);
  }
  $('#ajustarMeta').addEventListener('click', function () {
    sel.value = String(meta);
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
  });
  $('#metaCancel').addEventListener('click', function () { dlg.close(); });
  $('#metaOk').addEventListener('click', function () {
    meta = parseInt(sel.value, 10) || META_PADRAO;
    gravarNumero(CHAVE_META, meta);
    dlg.close();
    desenhar();
    aviso('Meta atualizada: ' + fmt(meta) + ' por dia.');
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

  /* ---------- DESENHAR TUDO ---------- */
  function desenhar() {
    indicadores();
    aplicativos();
    desenharBarras($('#comparacao').value);
  }
  desenhar();
})();
