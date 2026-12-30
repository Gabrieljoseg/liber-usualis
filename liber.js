// Liber Usualis digital — porta de entrada fina para o Chant Tools.
//
// O aplicativo é o Chant Tools (jgabc) melhorado, não uma página paralela:
// quem monta e renderiza a missa do dia é a Propers Tool (propers.html),
// quem renderiza um canto avulso é a Transcription Tool
// (transcriber.html, que aceita o GABC no hash). Aqui ficam só o que é
// nosso: o atalho para a missa de hoje já configurada, o catálogo em
// português e a busca em todos os cantos do GregoBase. Nenhuma partitura
// é renderizada nesta página.
(function () {
  'use strict';

  function normalize(text) {
    return String(text || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/æ/gi, 'ae')
      .replace(/œ/gi, 'oe')
      .toLowerCase();
  }
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }
  function badge(text) { return el('span', 'badge-soft', text); }
  var status = document.getElementById('chant-status');
  function avisar(msg) { if (status) status.textContent = msg; }

  // ---------- hoje: atalho para a Propers Tool configurada -----------------
  var hojeData = document.getElementById('hojeData');
  var hojeTitulo = document.getElementById('hojeTitulo');
  var hojeResumo = document.getElementById('hojeResumo');
  var hojeAbrir = document.getElementById('hojeAbrir');
  function atualizarHoje() {
    if (!hojeData.value) return;
    var link;
    try { link = FolhaDoDia.linkPropers(hojeData.value); }
    catch (e) { hojeTitulo.textContent = 'Data inválida.'; return; }
    hojeAbrir.href = link.href;
    if (!link.folha.escolhido) {
      hojeTitulo.textContent = 'Sem missa própria conhecida para esta data.';
      hojeResumo.textContent = 'Abra a Propers Tool e escolha o dia manualmente.';
      return;
    }
    hojeTitulo.textContent = link.titulo;
    var resumo = FolhaDoDia.resumoPortugues(link.folha);
    hojeResumo.textContent = resumo.linha;
    var avisos = document.getElementById('hojeAvisos');
    if (avisos) avisos.textContent = resumo.avisos.join(' ');
    history.replaceState(null, '', '#hoje/' + hojeData.value);
  }
  function isoLocal(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') +
      '-' + String(d.getDate()).padStart(2, '0');
  }
  function deslocarDia(n) {
    var base = hojeData.value ? new Date(hojeData.value + 'T12:00:00') : new Date();
    base.setDate(base.getDate() + n);
    hojeData.value = isoLocal(base);
    atualizarHoje();
  }
  hojeData.value = isoLocal(new Date());
  hojeData.addEventListener('change', atualizarHoje);
  document.getElementById('diaOntem').addEventListener('click', function () { deslocarDia(-1); });
  document.getElementById('diaAmanha').addEventListener('click', function () { deslocarDia(1); });
  document.getElementById('diaHoje').addEventListener('click', function () {
    hojeData.value = isoLocal(new Date());
    atualizarHoje();
  });
  atualizarHoje();

  // ---------- abrir um canto no Chant Tools --------------------------------
  // Download interativo direto do GregoBase (API oficial, CORS liberado).
  // Cantos com vários elementos GABC vêm fatiados (?elem=N): baixa todos
  // e remonta um arquivo só.
  function fetchGregoBaseGabc(id) {
    var base = 'https://gregobase.net/api/chants/' + id + '/gabc';
    return fetch(base).then(function (r) {
      if (r.ok) return r.text();
      return r.json().then(function (err) {
        var m = /choose one with \?elem=1 to (\d+)/.exec(err.error || '');
        if (!m) throw new Error(err.error || ('HTTP ' + r.status));
        var parts = [];
        var chain = Promise.resolve();
        for (var i = 1; i <= Number(m[1]); i++) {
          (function (n) {
            chain = chain.then(function () {
              return fetch(base + '?elem=' + n)
                .then(function (rr) { if (!rr.ok) throw new Error('elem ' + n); return rr.text(); })
                .then(function (t) { parts.push(t); });
            });
          })(i);
        }
        return chain.then(function () {
          var head = parts[0].slice(0, parts[0].indexOf('%%') + 2);
          var bodies = parts.map(function (t) { return t.slice(t.indexOf('%%') + 2).trim(); });
          return head + '\n' + bodies.join('\n\n') + '\n';
        });
      });
    });
  }
  // Busca o .gabc: arquivo local primeiro; sem ele (ex.: GitHub Pages,
  // onde os 20 mil arquivos não estão no repositório), API do GregoBase.
  function buscarGabc(filePath, gregoBaseId) {
    if (!filePath && !gregoBaseId) return Promise.reject(new Error('sem arquivo'));
    if (!filePath) return fetchGregoBaseGabc(gregoBaseId);
    return fetch(filePath)
      .then(function (r) { if (!r.ok) throw new Error('missing'); return r.text(); })
      .catch(function (e) {
        if (gregoBaseId) return fetchGregoBaseGabc(gregoBaseId);
        throw e;
      });
  }
  // A Transcription Tool do Chant Tools abre com o GABC no hash e faz
  // todo o resto: renderiza, toca, nota clicável, PDF.
  function abrirCanto(titulo, filePath, gregoBaseId, hrefExterno) {
    if (!filePath && !gregoBaseId) {
      if (hrefExterno) { window.open(hrefExterno, '_blank', 'noopener'); return; }
      avisar(titulo + ': partitura ainda não disponível.');
      return;
    }
    avisar('Abrindo ' + titulo + ' no Chant Tools…');
    buscarGabc(filePath, gregoBaseId)
      .then(function (gabc) {
        location.href = 'transcriber.html#' + encodeURIComponent(gabc);
      })
      .catch(function () {
        avisar(titulo + ': partitura indisponível localmente e no GregoBase.' +
          (hrefExterno ? ' Há uma fonte externa no catálogo.' : ''));
      });
  }

  // ---------- catálogo em português ---------------------------------------
  var sections = Object.keys(cantosAdicionais).map(function (key) {
    return { key: key, title: cantosAdicionais[key].title, chants: cantosAdicionais[key].chants || [] };
  });
  var catalogueMapping = {};
  fetch('data/catalogue-report.json')
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (report) { if (report) catalogueMapping = report.mapping || {}; })
    .catch(function () {});

  var catalogSearch = document.getElementById('catalogSearch');
  var catalogSection = document.getElementById('catalogSection');
  var catalogList = document.getElementById('catalogList');
  sections.forEach(function (section) {
    var option = el('option', null, section.title + ' (' + section.chants.length + ')');
    option.value = section.key;
    catalogSection.appendChild(option);
  });

  function openCatalogChant(section, chant) {
    var gid = catalogueMapping[section.key + '/' + chant.title];
    var file = chant.gabc ? 'gabc/' + chant.gabc + '.gabc'
      : (gid ? 'data/gregobase/by-id/' + gid + '.gabc' : null);
    abrirCanto(chant.title, file, gid, chant.href);
  }

  function renderCatalog() {
    var filter = normalize(catalogSearch.value.trim());
    var only = catalogSection.value;
    catalogList.innerHTML = '';
    sections.forEach(function (section) {
      if (only && section.key !== only) return;
      var matches = section.chants.filter(function (chant) {
        return !filter || normalize(chant.title).indexOf(filter) > -1;
      });
      if (!matches.length) return;
      var div = el('div', 'liber-section');
      var h3 = el('h3', null, section.title + ' ');
      h3.appendChild(el('span', 'count', matches.length + ' cantos'));
      div.appendChild(h3);
      var ul = el('ul', 'chants');
      matches.forEach(function (chant) {
        var li = el('li');
        var button = el('button', 'chant', chant.title);
        button.type = 'button';
        button.addEventListener('click', function () { openCatalogChant(section, chant); });
        li.appendChild(button);
        if (chant.page) li.appendChild(badge('p. ' + chant.page));
        if (chant.gabc) li.appendChild(badge('GABC'));
        if (chant.href) li.appendChild(badge('fonte externa'));
        ul.appendChild(li);
      });
      div.appendChild(ul);
      catalogList.appendChild(div);
    });
  }
  catalogSearch.addEventListener('input', renderCatalog);
  catalogSection.addEventListener('change', renderCatalog);
  renderCatalog();

  // ---------- todo o GregoBase --------------------------------------------
  var gbSearch = document.getElementById('gbSearch');
  var gbUsage = document.getElementById('gbUsage');
  var gbLoad = document.getElementById('gbLoad');
  var gbStatus = document.getElementById('gbStatus');
  var gbResults = document.getElementById('gbResults');
  var gbIndex = null;
  var gbLoading = null;

  function loadGregoBase() {
    if (gbIndex) return Promise.resolve(gbIndex);
    if (gbLoading) return gbLoading;
    gbStatus.textContent = 'Carregando índice completo do GregoBase…';
    gbLoading = fetch('data/gregobase/index.json')
      .then(function (r) { if (!r.ok) throw new Error('index'); return r.json(); })
      .then(function (data) {
        if (!data.chant_parts) return data;
        return Promise.all(data.chant_parts.map(function (part) {
          return fetch('data/gregobase/' + part)
            .then(function (r) { if (!r.ok) throw new Error('index'); return r.json(); });
        })).then(function (parts) {
          data.chants = [].concat.apply([], parts);
          return data;
        });
      })
      .then(function (data) {
        gbIndex = data;
        (data.usages || []).forEach(function (usage) {
          var option = el('option', null, usage.label + ' (' + usage.code + ')');
          option.value = usage.code;
          gbUsage.appendChild(option);
        });
        var withFile = data.chants.filter(function (c) { return c.file; }).length;
        gbStatus.textContent = data.chants.length + ' cantos no índice, ' +
          withFile + ' com arquivo GABC local · dump de ' + data.generated +
          ' · licença ' + data.license;
        gbLoad.disabled = true;
        gbLoad.textContent = 'Índice carregado';
        return data;
      })
      .catch(function () {
        gbLoading = null;
        gbStatus.textContent = 'Índice não encontrado. Rode: python3 tools/sync-gregobase.py';
        throw new Error('index');
      });
    return gbLoading;
  }

  function renderGregoBase() {
    if (!gbIndex) return;
    var filter = normalize(gbSearch.value.trim());
    var usage = gbUsage.value;
    var matches = gbIndex.chants.filter(function (chant) {
      if (usage && chant.usage !== usage) return false;
      return !filter || normalize(chant.incipit).indexOf(filter) > -1;
    });
    gbResults.innerHTML = '';
    var shown = matches.slice(0, 100);
    gbResults.appendChild(el('p', 'chant-status',
      matches.length + ' canto(s) encontrado(s)' +
      (matches.length > shown.length ? ' — mostrando os primeiros ' + shown.length : '')));
    var ul = el('ul', 'chants');
    shown.forEach(function (chant) {
      var li = el('li');
      var button = el('button', 'chant', chant.incipit);
      button.type = 'button';
      button.addEventListener('click', function () {
        abrirCanto(chant.incipit, chant.file, chant.id, chant.url);
      });
      li.appendChild(button);
      if (chant.usage_label) li.appendChild(badge(chant.usage_label));
      if (chant.mode) li.appendChild(badge('modo ' + chant.mode));
      var liber = (chant.sources || []).filter(function (s) { return s.id === 3; })[0];
      if (liber) li.appendChild(badge('Liber Usualis' + (liber.page ? ' p. ' + liber.page : '')));
      if (!chant.file) li.appendChild(badge('sem GABC'));
      ul.appendChild(li);
    });
    gbResults.appendChild(ul);
  }

  gbLoad.addEventListener('click', function () { loadGregoBase().then(renderGregoBase); });
  gbSearch.addEventListener('input', function () { loadGregoBase().then(renderGregoBase); });
  gbUsage.addEventListener('change', function () { loadGregoBase().then(renderGregoBase); });
  document.querySelectorAll('.part[data-usage]').forEach(function (part) {
    part.addEventListener('click', function () {
      loadGregoBase().then(function () {
        gbUsage.value = part.getAttribute('data-usage');
        renderGregoBase();
      });
    });
  });

  // ---------- estatísticas / sincronização ---------------------------------
  fetch('data/gregobase/manifest.json')
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (manifest) {
      var catalogTotal = sections.reduce(function (n, s) { return n + s.chants.length; }, 0);
      if (!manifest) {
        document.getElementById('liber-stats').textContent =
          catalogTotal + ' cantos no catálogo em português · GregoBase ainda não sincronizado';
        return;
      }
      document.getElementById('liber-stats').textContent =
        'Todos os cantos do GregoBase para buscar, ouvir e cantar · ' +
        catalogTotal + ' cantos no catálogo em português';
      document.getElementById('syncStatus').textContent =
        'Última sincronização: dump de ' + manifest.generated +
        ' · ' + manifest.chants_in_dump + ' cantos · licença ' + manifest.license +
        ' · fonte: ' + manifest.source_page;
    })
    .catch(function () {});

  // ---------- hash: #hoje/AAAA-MM-DD só ajusta a data do atalho ------------
  function openFromHash() {
    var m = /^#hoje\/(\d{4}-\d{2}-\d{2})$/.exec(location.hash);
    if (m && hojeData.value !== m[1]) {
      hojeData.value = m[1];
      atualizarHoje();
    }
  }
  window.addEventListener('hashchange', openFromHash);
  openFromHash();
})();
