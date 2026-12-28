// Teste da lógica de liber.js com stub de DOM (node tests/test-liber.js).
// Não testa renderização visual do exsurge, só fluxo: catálogo, busca no
// GregoBase, abertura de canto e botão de download do .gabc.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

class El {
  constructor(tag) {
    this.tagName = tag; this.children = []; this.style = {};
    this.classList = { add: () => { this.open = true; } };
    this.listeners = {}; this.value = ''; this.disabled = false;
  }
  set innerHTML(v) { this.children = []; this._html = v; }
  get innerHTML() { return this._html || ''; }
  appendChild(c) { this.children.push(c); return c; }
  addEventListener(ev, fn) { this.listeners[ev] = fn; }
  setAttribute(k, v) { this[k] = v; }
  getAttribute(k) { return this[k]; }
  scrollIntoView() {}
}
const ids = {};
['chant-detail','chant-title','chant-status','chant-links','chant-score',
 'catalogSearch','catalogSection','catalogList','gbSearch','gbUsage','gbLoad',
 'gbStatus','gbResults','liber-stats','syncStatus'].forEach(id => { ids[id] = new El('div'); });

global.document = {
  getElementById: id => ids[id],
  createElement: t => new El(t),
  createTextNode: t => ({ textContent: t }),
  querySelectorAll: () => [],
};
global.window = { addEventListener: () => {} };
global.location = { hash: '#gregobase/1' };
global.history = { replaceState: () => {} };
global.Blob = class { constructor(parts) { this.parts = parts; } };
global.URL = { createObjectURL: () => 'blob:fake' };
global.fetch = url => {
  const file = path.join(ROOT, url);
  const ok = fs.existsSync(file);
  return Promise.resolve({
    ok,
    text: () => Promise.resolve(ok ? fs.readFileSync(file, 'utf8') : ''),
    json: () => Promise.resolve(JSON.parse(fs.readFileSync(file, 'utf8'))),
  });
};
let rendered = false;
global.makeExsurgeChantContext = () => ({ width: 0 });
global.exsurge = {
  Gabc: { createMappingsFromSource: (c, g) => {
    if (!g || g.length < 10) throw new Error('gabc vazio');
    return [];
  } },
  ChantScore: class {
    performLayout() {}
    createSvgNode() { rendered = true; return new El('svg'); }
  },
};

const vm = require('vm');
vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'cantos-adicionais.js'), 'utf8'));
vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'liber.js'), 'utf8'));

function assert(cond, msg) {
  if (!cond) { console.error('FALHOU:', msg); process.exit(1); }
  console.log('ok:', msg);
}

setTimeout(() => {
  assert(ids.catalogList.children.length === 23, 'catálogo renderiza 23 seções');
  assert(/20587 cantos do GregoBase/.test(ids['liber-stats'].textContent),
    'estatísticas vêm do manifesto: ' + ids['liber-stats'].textContent);
  assert(ids['chant-title'].textContent === 'Laudem Domini',
    'hash #gregobase/1 abre o canto: ' + ids['chant-title'].textContent);
  assert(rendered, 'partitura renderizou (exsurge stub)');
  const download = ids['chant-links'].children.find(c => c.download);
  assert(download && download.download === '1.gabc', 'botão de download do .gabc presente');

  // busca sem acento no catálogo
  ids.catalogSearch.value = 'hostia';
  ids.catalogSearch.listeners.input();
  assert(ids.catalogList.children.length > 0, 'busca "hostia" encontra seções');

  // busca em todo o GregoBase
  ids.gbSearch.value = 'rorate caeli';
  ids.gbSearch.listeners.input();
  setTimeout(() => {
    const text = JSON.stringify(ids.gbResults.children.map(c => c.textContent || ''));
    assert(/canto\(s\) encontrado/.test(text), 'busca GregoBase responde: ' + text.slice(0, 80));
    console.log('todos os testes passaram');
  }, 50);
}, 100);
