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
  querySelectorAll() { return []; }
  dispatchEvent() {}
}
const ids = {};
['chant-status',
 'catalogSearch','catalogSection','catalogList','gbSearch','gbUsage','gbLoad',
 'gbStatus','gbResults','liber-stats','syncStatus','hojeData','hojeTitulo',
 'hojeResumo','hojeAvisos','hojeAbrir','diaOntem','diaHoje','diaAmanha'].forEach(id => { ids[id] = new El('div'); });
ids.hojeData.value = '2026-12-28';

global.document = {
  getElementById: id => ids[id],
  createElement: t => new El(t),
  createTextNode: t => ({ textContent: t }),
  querySelectorAll: () => [],
};
global.window = global; global.addEventListener = () => {}; global.document.body = new El('body'); global.Event = class {};
global.location = { hash: '#hoje/2026-12-28' };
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
const vm = require('vm');
vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'cantos-adicionais.js'), 'utf8'));
vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'propersdata.js'), 'utf8'));
vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'ordinarydata.js'), 'utf8'));
vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'lectiones.js'), 'utf8'));
vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'neumas.js'), 'utf8'));
vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'folha-do-dia.js'), 'utf8'));
vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'liber.js'), 'utf8'));

function assert(cond, msg) {
  if (!cond) { console.error('FALHOU:', msg); process.exit(1); }
  console.log('ok:', msg);
}

// ---- folha do dia: datas conhecidas ----
const F = global.FolhaDoDia;
function partes(folha) { return folha.partes.map(p => p.parte); }
let folha = F.montar('2026-12-20'); // IV do Advento
assert(folha.escolhido.chave === 'Adv4', 'folha: 2026-12-20 é IV do Advento');
assert(folha.gloriaOmitido && !partes(folha).includes('gloria'), 'folha: Advento sem Glória');
assert(folha.partes.find(p => p.parte === 'introitus').id === 79, 'folha: intróito Rorate caeli');
assert(folha.ordinario.numero === 17, 'folha: Kyriale XVII no Advento');
folha = F.montar('2026-12-25'); // Natal, missa do dia
assert(folha.escolhido.chave === 'Dec25_3', 'folha: Natal padrão é a missa do dia');
assert(partes(folha).includes('gloria') && partes(folha).includes('credo'), 'folha: Natal com Glória e Credo');
assert(folha.partes.find(p => p.parte === 'introitus').id === 72, 'folha: intróito Puer natus est');
folha = F.montar('2026-08-16'); // XII após Pentecostes
assert(folha.escolhido.chave === 'Pent12', 'folha: 2026-08-16 é XII após Pentecostes');
assert(folha.ordinario.numero === 11, 'folha: Kyriale XI Orbis factor no domingo comum');
assert(partes(folha).join(',') ===
  'asperges,introitus,kyrie,gloria,graduale,alleluia,credo,offertorium,sanctus,agnus,communio,ite',
  'folha: ordem de canto do domingo: ' + partes(folha).join(','));
folha = F.montar('2026-02-18'); // Quarta-feira de Cinzas
assert(partes(folha).includes('tractus') && !partes(folha).includes('alleluia'),
  'folha: Cinzas com trato e sem aleluia');
folha = F.montar('2026-12-28'); // Santos Inocentes
assert(folha.escolhido.chave === 'Dec28' && folha.ordinario.numero === 15,
  'folha: Inocentes com Kyriale XV');
// 29–31 dez: dias na Oitava (Puer natus), santo só comemoração (1962)
for (const [data, ord] of [['2026-12-29', 'V'], ['2026-12-30', 'VI'], ['2026-12-31', 'VII']]) {
  folha = F.montar(data);
  assert(folha.escolhido.chave === 'Dec25_3' &&
    folha.escolhido.titulo.startsWith(ord + ' die infra Octavam') &&
    folha.partes.find(p => p.parte === 'introitus').id === 72 &&
    folha.ordinario.numero === 15,
    'folha: ' + data + ' é dia na Oitava, Puer natus: ' + folha.escolhido.titulo);
}
assert(/Comemoração de St Thomas Becket/.test(F.montar('2026-12-29').avisos.join(' ')),
  'folha: 29 dez comemora Tomás Becket, não celebra o próprio dele');
assert(/Comemoração de St Sylvester/.test(F.montar('2026-12-31').avisos.join(' ')),
  'folha: 31 dez comemora Silvestre, não celebra o próprio dele');
// ferias do Tempo do Natal e da Epifania repetem Puer natus / Ecce advenit
folha = F.montar('2027-01-05');
assert(folha.escolhido.chave === 'Dec25_3' && !partes(folha).includes('credo') &&
  /Comemoração de St Telesphorus/.test(folha.avisos.join(' ')),
  'folha: 5 jan é feria do Natal (Puer natus, sem Credo), Telesforo comemorado');
folha = F.montar('2027-01-11');
assert(folha.escolhido.chave === 'Epi' &&
  folha.partes.find(p => p.parte === 'introitus').id === 403 &&
  /Comemoração de St Hyginus/.test(folha.avisos.join(' ')),
  'folha: 11 jan é feria da Epifania (Ecce advenit), Higino comemorado');
assert(F.linkPropers('2026-12-29').href === 'propers.html#sunday=Dec25_3#ordinary=15',
  'folha: 29 dez abre na Propers Tool a missa Puer natus');
assert(F.pascoa(2026) === '2026-04-05', 'folha: Páscoa 2026 em 5 de abril');

// ---- neumas e transposição ----
const N = global.Neumas;
assert(N.classificarElemento('fg').tipo === 'podatus', 'neuma: fg é podatus');
assert(N.classificarElemento('gf').tipo === 'clivis', 'neuma: gf é clivis');
assert(N.classificarElemento('gfg').tipo === 'porrectus', 'neuma: gfg é porrectus');
assert(N.classificarElemento('fgf').tipo === 'torculus', 'neuma: fgf é torculus');
assert(N.classificarElemento('hvGF').tipo === 'climacus', 'neuma: hvGF é climacus');
assert(N.classificarElemento('gw').tipo === 'quilisma', 'neuma: gw é quilisma');
assert(N.nomeNota(48) === 'dó4' && N.nomeNota(55) === 'sol4', 'nota: dó4=48, sol4=55');
assert(N.notaTransposta(50, 48, 55) === 57, 'clique na nota: altura transposta para o coro');
assert(N.grupoDoIndice('Ex(gf) o(h)re(g)', 4) === 'gf', 'clique na nota: grupo GABC pelo source-index');
assert(F.tituloPortugues('Dec 28: The Holy Innocents', '2026-12-28') ===
  '28 de dezembro — Santos Inocentes', 'folha: título do dia em português');
assert(F.tituloPortugues('12th Sunday after Pentecost', '2026-08-16') ===
  '16 de agosto — 12º domingo depois de Pentecostes', 'folha: domingo em português');

setTimeout(() => {
  assert(ids.catalogList.children.length === 23, 'catálogo renderiza 23 seções');
  assert(/Todos os cantos do GregoBase/.test(ids['liber-stats'].textContent),
    'estatísticas vêm do manifesto: ' + ids['liber-stats'].textContent);
  // porta fina: hoje aponta para a Propers Tool do Chant Tools configurada
  assert(ids.hojeTitulo.textContent === '28 de dezembro — Santos Inocentes',
    'hoje: título em português na página');
  assert(ids.hojeAbrir.href === 'propers.html#saint=Dec28#ordinary=15',
    'hoje: link para a Propers Tool do dia: ' + ids.hojeAbrir.href);
  assert(F.linkPropers('2026-08-16').href ===
    'propers.html#sunday=Pent12#ordinary=11',
    'hoje: domingo comum aponta para #sunday=Pent12');
  assert(/tempus=Quad/.test(F.linkPropers('2026-02-18').href),
    'hoje: Cinzas leva o tempo da Quaresma para a Propers');
  // Cantos do dia: resumo em português com tempo/classe/Glória/Credo
  const oitava = F.linkPropers('2026-12-30');
  assert(/VI die infra Octavam/.test(oitava.titulo),
    'cantos do dia: 30 dez é VI dia na Oitava: ' + oitava.titulo);
  assert(/Tempo do Natal · II classe · Kyriale 15 .*com Glória · com Credo/
      .test(F.resumoPortugues(oitava.folha).linha),
    'cantos do dia: resumo da Oitava: ' + F.resumoPortugues(oitava.folha).linha);
  const cinzas = F.linkPropers('2026-02-18');
  assert(/Tempo da Quaresma/.test(F.resumoPortugues(cinzas.folha).linha) &&
    /sem Glória/.test(F.resumoPortugues(cinzas.folha).linha),
    'cantos do dia: Cinzas sem Glória: ' + F.resumoPortugues(cinzas.folha).linha);
  // botões ontem/hoje/amanhã deslocam a data sem perder o contexto
  ids.diaAmanha.listeners.click();
  assert(ids.hojeData.value === '2026-12-29' && /29 de dezembro/.test(ids.hojeTitulo.textContent),
    'cantos do dia: amanhã vai para 29 dez: ' + ids.hojeTitulo.textContent);
  ids.diaOntem.listeners.click();
  assert(ids.hojeData.value === '2026-12-28',
    'cantos do dia: ontem volta para 28 dez');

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
