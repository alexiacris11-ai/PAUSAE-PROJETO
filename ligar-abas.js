/*
  Liga as abas do Pausaê: troca os links "em breve" (data-soon) pelos caminhos reais.
  Como usar (no terminal, dentro da pasta PAUSAE-PROJETO):
      node ligar-abas.js --ver     -> só mostra o que mudaria (não altera nada)
      node ligar-abas.js           -> faz as trocas
  Para adicionar mais links depois, é só incluir uma linha na lista LIGACOES.
*/
const fs = require('fs');
const path = require('path');

/* texto do link (sem acento, minúsculo)  ->  para onde ele vai */
const LIGACOES = {
  'desafios':            '../desafios/desafios.html',
  'desafios7':           '../desafios/desafios.html',
  'ver desafios':        '../desafios/desafios.html',
  'ver todos os eventos':'../desafios/desafios.html',
  'ver detalhes':        '../desafios/desafios.html',
  'recompensas':         '../recompensas/recompensas.html',
  'explorar recompensas':'../recompensas/recompensas.html',
  'meu perfil':          '../perfil/perfil.html',
  'editar meu perfil':   '../perfil/perfil.html',
  'configuracoes':       '../configuracoes/configuracoes.html',
  'comunidade':          '../comunidade/comunidade.html'
};

const soVer = process.argv.includes('--ver');

function normaliza(t) {
  return t.replace(/<[^>]+>/g, '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^A-Za-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ').trim().toLowerCase();
}

function paginas(dir) {
  let lista = [];
  for (const nome of fs.readdirSync(dir, { withFileTypes: true })) {
    if (nome.name === 'node_modules' || nome.name.startsWith('.')) continue;
    const p = path.join(dir, nome.name);
    if (nome.isDirectory()) lista = lista.concat(paginas(p));
    else if (nome.name.endsWith('.html')) lista.push(p);
  }
  return lista;
}

let total = 0;
for (const arq of paginas(process.cwd())) {
  const original = fs.readFileSync(arq, 'utf8');
  const feitos = [];
  const novo = original.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/g, (m, attrs, dentro) => {
    if (!/\bdata-soon\b/.test(attrs) || !/href="#"/.test(attrs)) return m;
    const alvo = LIGACOES[normaliza(dentro)];
    if (!alvo) return m;
    feitos.push(normaliza(dentro));
    const a = attrs.replace(/\s*\bdata-soon\b/, '').replace('href="#"', 'href="' + alvo + '"');
    return '<a' + a + '>' + dentro + '</a>';
  });
  if (feitos.length) {
    total += feitos.length;
    console.log(path.relative(process.cwd(), arq) + ': ' + feitos.length + ' link(s) -> ' + feitos.join(', '));
    if (!soVer) fs.writeFileSync(arq, novo, 'utf8');
  }
}
console.log('\n' + (soVer ? 'Mudariam' : 'Trocados') + ': ' + total + ' link(s).' + (soVer ? ' (nada foi alterado)' : ''));
