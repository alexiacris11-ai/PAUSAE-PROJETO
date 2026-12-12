/* =====================================
   PAUSAÊ · NOVO REGISTRO
===================================== */
(function () {
  var $ = function (s) { return document.querySelector(s); };

  /* Os registros ficam no navegador, na mesma chave que o Histórico lê:
     { id, app, categoria, minutos, data: 'AAAA-MM-DD', origem: 'manual', observacao? } */
  var CHAVE = 'pausae-registros';
  var CHAVE_APPS = 'pausae-apps-extra';
  var PAGINA_HISTORICO = '../historico/historico.html';

  /* ---------- UTILITÁRIOS ---------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function hojeIso() { return iso(new Date()); }
  function fmt(t) {
    var h = Math.floor(t / 60), m = t % 60;
    return (h ? h + 'h' : '') + (h && m ? ' ' : '') + (m || !h ? m + 'min' : '');
  }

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

  /* Mesmos dados de demonstração do Histórico (7 dias × 4 apps).
     Assim, quem abre "Novo registro" primeiro não perde a demonstração.
     Se mudar a semente no historico.js, mude aqui também. */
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

  function gravar(lista) {
    try { localStorage.setItem(CHAVE, JSON.stringify(lista)); return true; }
    catch (e) { return false; }
  }
  function carregar() {
    try {
      var bruto = localStorage.getItem(CHAVE);
      if (bruto === null) { var s = semente(); gravar(s); return s; }
      var lista = JSON.parse(bruto);
      return Array.isArray(lista) ? lista : [];
    } catch (e) { return []; }
  }

  /* ---------- CAMPOS ---------- */
  var form = $('#form'), appSel = $('#app'), catSel = $('#cat');
  var h = $('#h'), m = $('#m'), d = $('#d'), obs = $('#obs');
  var total = $('#total'), err = $('#err');

  d.max = hojeIso();
  d.value = hojeIso();

  function numero(campo) {
    var v = String(campo.value).trim();
    return v === '' ? 0 : Number(v);
  }
  function atualizaTotal() {
    var t = Math.max(0, Math.floor(numero(h) || 0) * 60 + Math.floor(numero(m) || 0));
    total.textContent = fmt(t);
  }
  h.addEventListener('input', atualizaTotal);
  m.addEventListener('input', atualizaTotal);

  function garantirOpcao(sel, valor) {
    for (var i = 0; i < sel.options.length; i++) if (sel.options[i].value === valor) return;
    var o = document.createElement('option');
    o.textContent = valor;
    sel.appendChild(o);
  }

  function mostrarErro(msg, campos) {
    err.textContent = msg;
    [h, m, d].forEach(function (c) { c.removeAttribute('aria-invalid'); });
    campos.forEach(function (c) { c.setAttribute('aria-invalid', 'true'); });
    if (campos[0]) campos[0].focus();
  }
  function limparErro() {
    err.textContent = '';
    [h, m, d].forEach(function (c) { c.removeAttribute('aria-invalid'); });
  }

  function validar() {
    var hh = numero(h), mm = numero(m);
    var inteiro = function (n) { return isFinite(n) && Math.floor(n) === n; };
    if (!inteiro(hh) || !inteiro(mm) || hh < 0 || mm < 0)
      return { msg: 'Use apenas números inteiros, sem negativos, em horas e minutos.', campos: [h, m] };
    if (mm > 59)
      return { msg: 'Os minutos vão de 0 a 59. Use o campo de horas para o resto.', campos: [m] };
    var t = hh * 60 + mm;
    if (t <= 0)
      return { msg: 'Informe pelo menos 1 minuto de uso.', campos: [h, m] };
    if (t > 1440)
      return { msg: 'O tempo total não pode passar de 24 horas.', campos: [h, m] };
    if (!d.value)
      return { msg: 'Escolha a data do uso.', campos: [d] };
    if (d.value > hojeIso())
      return { msg: 'Escolha uma data válida, até hoje.', campos: [d] };
    return { minutos: t };
  }

  function limpar() {
    h.value = 0; m.value = 30; d.value = hojeIso(); obs.value = '';
    limparErro();
    atualizaTotal();
  }

  /* ---------- APLICATIVOS EXTRAS ("+ Adicionar aplicativo") ---------- */
  function lerExtras() {
    try {
      var l = JSON.parse(localStorage.getItem(CHAVE_APPS) || '[]');
      return Array.isArray(l) ? l : [];
    } catch (e) { return []; }
  }
  function gravarExtras(l) {
    try { localStorage.setItem(CHAVE_APPS, JSON.stringify(l)); } catch (e) {}
  }
  function inserirApp(nome) {
    var o = document.createElement('option');
    o.textContent = nome;
    var outro = null;
    for (var i = 0; i < appSel.options.length; i++) if (appSel.options[i].value === 'Outro') outro = appSel.options[i];
    appSel.insertBefore(o, outro);
    return o;
  }
  function acharApp(nome) {
    for (var i = 0; i < appSel.options.length; i++) {
      if (appSel.options[i].value.toLowerCase() === nome.toLowerCase()) return appSel.options[i];
    }
    return null;
  }
  lerExtras().forEach(function (n) { if (!acharApp(n)) inserirApp(n); });

  var addBtn = $('#addAppBtn'), addBox = $('#addApp'), addNome = $('#addAppNome');
  function abrirAdd(abrir) {
    addBox.hidden = !abrir;
    addBtn.setAttribute('aria-expanded', abrir ? 'true' : 'false');
    if (abrir) addNome.focus(); else addNome.value = '';
  }
  function adicionarApp() {
    var nome = addNome.value.replace(/\s+/g, ' ').trim();
    if (!nome) { aviso('Digite o nome do aplicativo.'); addNome.focus(); return; }
    var existente = acharApp(nome);
    if (existente) {
      appSel.value = existente.value;
      aviso('Esse aplicativo já está na lista.');
      abrirAdd(false);
      return;
    }
    var o = inserirApp(nome);
    appSel.value = o.value;
    var extras = lerExtras(); extras.push(nome); gravarExtras(extras);
    aviso('Aplicativo adicionado: ' + nome + '.');
    abrirAdd(false);
  }
  addBtn.addEventListener('click', function () { abrirAdd(addBox.hidden); });
  $('#addAppOk').addEventListener('click', adicionarApp);
  addNome.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); adicionarApp(); }
    if (e.key === 'Escape') { abrirAdd(false); addBtn.focus(); }
  });

  /* ---------- MODO EDIÇÃO (?editar=ID, vindo do lápis do Histórico) ---------- */
  var registros = carregar();
  var idEdicao = null;
  try { idEdicao = new URLSearchParams(location.search).get('editar'); } catch (e) {}
  var emEdicao = null;

  if (idEdicao) {
    registros.forEach(function (r) { if (r.id === idEdicao) emEdicao = r; });
    if (emEdicao) {
      garantirOpcao(appSel, emEdicao.app);
      garantirOpcao(catSel, emEdicao.categoria);
      appSel.value = emEdicao.app;
      catSel.value = emEdicao.categoria;
      h.value = Math.floor(emEdicao.minutos / 60);
      m.value = emEdicao.minutos % 60;
      d.value = emEdicao.data;
      if (emEdicao.data > d.max) d.max = emEdicao.data;
      obs.value = emEdicao.observacao || '';
      $('#titulo').textContent = 'Ajuste o seu registro.';
      $('#subtitulo').textContent = 'Corrija o que for preciso e salve. Nada se perde.';
      $('#tituloCard').textContent = 'Editar registro de uso';
      $('#salvarTxt').textContent = 'Salvar alterações';
      document.title = 'Editar registro | Pausaê';
    } else {
      aviso('Não encontramos esse registro. Você pode criar um novo.');
    }
  }
  atualizaTotal();

  /* ---------- SALVAR ---------- */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    limparErro();
    var r = validar();
    if (r.msg) { mostrarErro(r.msg, r.campos); return; }

    var texto = obs.value.trim();

    if (emEdicao) {
      emEdicao.app = appSel.value;
      emEdicao.categoria = catSel.value;
      emEdicao.minutos = r.minutos;
      emEdicao.data = d.value;
      if (texto) emEdicao.observacao = texto; else delete emEdicao.observacao;
      if (!gravar(registros)) { aviso('Não foi possível salvar neste navegador.'); return; }
      $('#salvar').disabled = true;
      aviso('Registro atualizado.');
      setTimeout(function () { location.href = PAGINA_HISTORICO; }, 900);
      return;
    }

    var novo = { id: novoId(), app: appSel.value, categoria: catSel.value, minutos: r.minutos, data: d.value, origem: 'manual' };
    if (texto) novo.observacao = texto;
    registros.push(novo);
    if (!gravar(registros)) { registros.pop(); aviso('Não foi possível salvar neste navegador.'); return; }
    aviso('Registro salvo: ' + fmt(r.minutos) + ' em ' + novo.app + '.');
    limpar();
  });

  $('#cancelar').addEventListener('click', function () {
    if (emEdicao) { location.href = PAGINA_HISTORICO; return; }
    limpar();
  });

  /* ---------- IMPORTAR POR CAPTURA DE TELA ----------
     A leitura automática (IA) ainda não existe: a captura só é mostrada aqui
     para a pessoa conferir e preencher o formulário. Nada é enviado a servidor. */
  var TIPOS = ['image/png', 'image/jpeg', 'image/webp'];
  var LIMITE = 10 * 1024 * 1024;
  var file = $('#file'), drop = $('#drop'), preview = $('#preview');
  var upStatus = $('#upStatus'), urlAtual = null;

  function passos(estado) {
    var li = document.querySelectorAll('#passos li');
    for (var i = 0; i < li.length; i++) {
      li[i].className = '';
      li[i].removeAttribute('aria-current');
    }
    if (estado === 'recebida') {
      li[0].className = 'feito';
      li[1].className = 'off';
      li[2].className = 'atual';
      li[2].setAttribute('aria-current', 'step');
    }
  }
  function statusUp(txt, erro) {
    upStatus.textContent = txt;
    upStatus.className = 'up-status' + (erro ? ' erro' : '');
  }
  function tamanho(b) {
    return b >= 1048576 ? (b / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
  }
  function removerCaptura() {
    if (urlAtual) { URL.revokeObjectURL(urlAtual); urlAtual = null; }
    $('#prevImg').removeAttribute('src');
    preview.hidden = true;
    file.value = '';
    passos('inicio');
    statusUp('', false);
  }
  function receber(f) {
    if (!f) return;
    if (TIPOS.indexOf(f.type) === -1) {
      removerCaptura();
      statusUp('Formato não aceito. Use uma imagem PNG, JPEG ou WebP.', true);
      return;
    }
    if (f.size > LIMITE) {
      removerCaptura();
      statusUp('A captura passa de 10 MB. Escolha uma imagem menor.', true);
      return;
    }
    if (urlAtual) URL.revokeObjectURL(urlAtual);
    urlAtual = URL.createObjectURL(f);
    $('#prevImg').src = urlAtual;
    $('#prevNome').textContent = f.name;
    $('#prevTam').textContent = tamanho(f.size);
    preview.hidden = false;
    passos('recebida');
    statusUp('Captura recebida. A análise automática ainda não está configurada, então olhe a imagem e preencha o formulário ao lado. Ela fica só no seu navegador.', false);
  }

  file.addEventListener('change', function () { receber(file.files[0]); });
  $('#prevRemover').addEventListener('click', removerCaptura);
  ['dragenter', 'dragover'].forEach(function (n) {
    drop.addEventListener(n, function (e) { e.preventDefault(); drop.classList.add('over'); });
  });
  ['dragleave', 'drop'].forEach(function (n) {
    drop.addEventListener(n, function (e) { e.preventDefault(); drop.classList.remove('over'); });
  });
  drop.addEventListener('drop', function (e) { receber(e.dataTransfer.files[0]); });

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
})();
