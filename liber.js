// Liber Usualis digital: catálogo em português (cantos-adicionais.js) +
// busca em todos os cantos do GregoBase baixados localmente
// (data/gregobase/index.json + data/gregobase/by-id/<id>.gabc).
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

  // ---------- detalhe / partitura / download ------------------------------
  var detail = document.getElementById('chant-detail');
  var detailTitle = document.getElementById('chant-title');
  var detailStatus = document.getElementById('chant-status');
  var detailLinks = document.getElementById('chant-links');
  var detailScore = document.getElementById('chant-score');

  function stripHeader(gabc) {
    var marker = gabc.indexOf('%%');
    return marker > -1 ? gabc.slice(marker + 2).trim() : gabc;
  }
  function renderScore(gabc) {
    var ctxt = makeExsurgeChantContext();
    ctxt.width = Math.max(320, detailScore.clientWidth || 900);
    var mappings = exsurge.Gabc.createMappingsFromSource(ctxt, stripHeader(gabc));
    var score = new exsurge.ChantScore(ctxt, mappings, true);
    score.performLayout(ctxt);
    detailScore.innerHTML = '';
    detailScore.appendChild(score.createSvgNode(ctxt));
  }
  function addLink(label, href, downloadName) {
    var a = el('a', null, label);
    a.href = href;
    if (downloadName) a.setAttribute('download', downloadName);
    else { a.target = '_blank'; a.rel = 'noopener'; }
    if (detailLinks.children.length) detailLinks.appendChild(document.createTextNode(' · '));
    detailLinks.appendChild(a);
    return a;
  }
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
  function downloadFromGregoBase(id, filename) {
    return fetchGregoBaseGabc(id).then(function (gabc) {
      var blob = new Blob([gabc], { type: 'text/plain;charset=utf-8' });
      var a = el('a', null, '');
      a.href = URL.createObjectURL(blob);
      a.setAttribute('download', filename || (id + '.gabc'));
      document.body.appendChild(a);
      a.click();
    }).catch(function (e) {
      detailStatus.textContent += ' · falha ao baixar do GregoBase: ' + e.message;
    });
  }
  function addGregoBaseDownload(id, filename) {
    if (detailLinks.children.length) detailLinks.appendChild(document.createTextNode(' · '));
    var button = el('button', 'chant', 'Baixar do GregoBase');
    button.type = 'button';
    button.style.textDecoration = 'underline';
    button.addEventListener('click', function () { downloadFromGregoBase(id, filename); });
    detailLinks.appendChild(button);
  }

  // Abre um canto a partir de um caminho .gabc local (ou null).
  function openScore(title, status, filePath, downloadName, extraLinks, gregoBaseId) {
    detail.classList.add('open');
    detailTitle.textContent = title;
    detailStatus.textContent = status || '';
    detailLinks.innerHTML = '';
    detailScore.innerHTML = '';
    (extraLinks || []).forEach(function (link) { addLink(link[0], link[1]); });
    detail.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (!filePath) return Promise.resolve(false);
    return fetch(filePath)
      .then(function (r) { if (!r.ok) throw new Error('missing'); return r.text(); })
      .then(function (gabc) {
        renderScore(gabc);
        var blob = new Blob([gabc], { type: 'text/plain;charset=utf-8' });
        addLink('Baixar .gabc', URL.createObjectURL(blob), downloadName || 'canto.gabc');
        return true;
      })
      .catch(function () {
        // Sem o arquivo local (ex.: site no GitHub Pages, onde os 20 mil
        // .gabc não estão no repositório), busca o canto na API do GregoBase.
        if (!gregoBaseId) {
          detailStatus.textContent = (status ? status + ' · ' : '') +
            'partitura ainda não disponível localmente (' + filePath + ')';
          return false;
        }
        return fetchGregoBaseGabc(gregoBaseId).then(function (gabc) {
          renderScore(gabc);
          var blob = new Blob([gabc], { type: 'text/plain;charset=utf-8' });
          addLink('Baixar .gabc', URL.createObjectURL(blob), downloadName || 'canto.gabc');
          return true;
        }).catch(function () {
          detailStatus.textContent = (status ? status + ' · ' : '') +
            'partitura indisponível localmente e no GregoBase';
          return false;
        });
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
    var notes = [section.title];
    if (chant.page) notes.push('página ' + chant.page + ' do livro de origem');
    var links = [];
    if (chant.href) links.push(['Fonte externa', chant.href]);
    var gid = catalogueMapping[section.key + '/' + chant.title];
    if (gid) links.push(['GregoBase #' + gid, 'https://gregobase.net/chant/' + gid]);
    var file = chant.gabc ? 'gabc/' + chant.gabc + '.gabc'
      : (gid ? 'data/gregobase/by-id/' + gid + '.gabc' : null);
    history.replaceState(null, '', '#catalogo/' + section.key + '/' +
      (chant.gabc || normalize(chant.title).replace(/[^a-z0-9]+/g, '-')));
    openScore(chant.title, notes.join(' · '), file,
      (chant.gabc || 'canto') + '.gabc', links, gid).then(function (ok) {
        if (gid) addGregoBaseDownload(gid, (chant.gabc || gid) + '.gabc');
        if (!ok && gid && chant.gabc) {
          // slug sem arquivo, mas id conhecido: tenta o arquivo canônico
          openScore(chant.title, notes.join(' · '),
            'data/gregobase/by-id/' + gid + '.gabc', chant.gabc + '.gabc', links);
        }
      });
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

  function openGregoBaseChant(chant) {
    var notes = [chant.usage_label || chant.usage || ''];
    if (chant.mode) notes.push('modo ' + chant.mode);
    if (chant.version) notes.push(chant.version);
    (chant.sources || []).slice(0, 3).forEach(function (s) {
      notes.push(s.title + (s.year ? ' ' + s.year : '') + (s.page ? ', p. ' + s.page : ''));
    });
    history.replaceState(null, '', '#gregobase/' + chant.id);
    openScore(chant.incipit, notes.filter(Boolean).join(' · '), chant.file,
      chant.id + '.gabc', [['GregoBase #' + chant.id, chant.url]], chant.id)
      .then(function () { addGregoBaseDownload(chant.id, chant.id + '.gabc'); });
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
    var p = el('p', 'chant-status',
      matches.length + ' canto(s) encontrado(s)' +
      (matches.length > shown.length ? ' — mostrando os primeiros ' + shown.length : ''));
    gbResults.appendChild(p);
    var ul = el('ul', 'chants');
    shown.forEach(function (chant) {
      var li = el('li');
      var button = el('button', 'chant', chant.incipit);
      button.type = 'button';
      button.addEventListener('click', function () { openGregoBaseChant(chant); });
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

  // ---------- estatísticas / sincronização / hash --------------------------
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
        manifest.chants_with_gabc_file + ' cantos do GregoBase com GABC local · ' +
        manifest.gabc_files_by_source + ' arquivos .gabc por fonte · ' +
        catalogTotal + ' cantos no catálogo em português';
      document.getElementById('syncStatus').textContent =
        'Última sincronização: dump de ' + manifest.generated +
        ' · ' + manifest.chants_in_dump + ' cantos · licença ' + manifest.license +
        ' · fonte: ' + manifest.source_page;
    })
    .catch(function () {});

  function openFromHash() {
    var hash = decodeURIComponent(location.hash.replace(/^#/, ''));
    var gb = hash.match(/^gregobase\/(\d+)$/);
    if (gb) {
      loadGregoBase().then(function (data) {
        var chant = data.chants.filter(function (c) { return c.id === Number(gb[1]); })[0];
        if (chant) openGregoBaseChant(chant);
      });
      return;
    }
    var cat = hash.match(/^catalogo\/([^/]+)\/(.+)$/);
    if (cat) {
      var section = sections.filter(function (s) { return s.key === cat[1]; })[0];
      if (!section) return;
      var chant = section.chants.filter(function (c) {
        return c.gabc === cat[2] ||
          normalize(c.title).replace(/[^a-z0-9]+/g, '-') === cat[2];
      })[0];
      if (chant) openCatalogChant(section, chant);
    }
  }
  window.addEventListener('hashchange', openFromHash);
  openFromHash();
})();
