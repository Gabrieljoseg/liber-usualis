// Liber Usualis digital: folha do dia renderizada como folheto (peça após
// peça, na ordem de canto), catálogo em português e busca em todos os
// cantos do GregoBase. Toda partitura é clicável nota a nota.
//
// Como o jgabc mapeia notas (estudado em propers.js/util.js/exsurge):
// o exsurge renderiza cada neuma como <use source-index="N"> dentro de
// <g class="chantLine">, e guarda no próprio elemento DOM a referência
// element.source = objeto exsurge.Note (com .neume, .pitch, .svgNode);
// o <svg> guarda svg.source = ChantScore. A altura que soa vem de
// getPlaybackPitchData(score).pitches (Map nota -> inteiro), deslocada
// pela transposição (score.defaultStartPitch). No toque, a Propers Tool
// usa findChantElementNear(svg, pageX, pageY) para achar a nota mais
// próxima do dedo e cancela se o dedo rolar a página (>10px); aqui
// fazemos o mesmo, tocando a nota e explicando o neuma.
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
  function stripHeader(gabc) {
    var marker = gabc.indexOf('%%');
    return marker > -1 ? gabc.slice(marker + 2).trim() : gabc;
  }
  function campoCabecalho(gabc, campo) {
    var m = new RegExp('^' + campo + ':\\s*([^;]+);', 'mi').exec(gabc || '');
    return m ? m[1].trim() : null;
  }
  // iPhone: o áudio só destrava dentro do gesto do usuário.
  function garantirAudio() {
    if (window.Tone && Tone.start) return Tone.start().catch(function () {});
    return Promise.resolve();
  }
  function pararAudio() { if (window.stopScore) stopScore(); }

  // ---------- vista de um canto: partitura + controles + notas clicáveis --
  var ABREV_PARTE = {
    introitus: 'Intr.', graduale: 'Grad.', tractus: 'Tract.',
    offertorium: 'Offert.', communio: 'Comm.', sequentia: 'Seq.',
    antiphona: 'Ant.', hymnus: 'Hymn.', responsorium: 'Resp.',
    alleluia: 'All.', kyriale: ''
  };
  var ROMANO = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

  function criarVistaCanto() {
    var vista = { zoom: 1.25, score: null, gabc: null, corpo: null, alturas: null };

    var root = el('div', 'vista-canto');
    var controles = el('div', 'audio-controls hide-print');
    function botao(rotulo, titulo) {
      var b = el('button', 'btn btn-default btn-sm', rotulo);
      b.type = 'button';
      if (titulo) b.title = titulo;
      controles.appendChild(b);
      return b;
    }
    var btnOuvir = botao('▶ Ouvir', 'Ouvir a melodia com destaque sincronizado');
    btnOuvir.className = 'btn btn-primary btn-sm';
    var btnPausar = botao('❚❚', 'Pausar / continuar');
    var btnParar = botao('■', 'Parar');
    var btnNota = botao('Nota inicial', 'Ouvir a altura de partida');
    controles.appendChild(el('span', null, 'Altura: '));
    var btnMenos = botao('−', 'Descer um semitom');
    var alturaLabel = el('span', 'altura-label', '');
    controles.appendChild(alturaLabel);
    var btnMais = botao('+', 'Subir um semitom');
    controles.appendChild(el('span', null, 'Partitura: '));
    var btnZoomMenos = botao('A−', 'Diminuir a partitura');
    var btnZoomMais = botao('A+', 'Aumentar a partitura');

    var referencia = el('div', 'referencia-canto');
    var info = el('div', 'neuma-info');
    info.setAttribute('aria-live', 'polite');
    var scoreEl = el('div', 'chant-score');
    scoreEl.appendChild(el('p', 'chant-status', 'carregando partitura…'));

    root.appendChild(controles);
    root.appendChild(referencia);
    root.appendChild(info);
    root.appendChild(scoreEl);
    vista.root = root;
    vista.scoreEl = scoreEl;

    function atualizarAltura() {
      alturaLabel.textContent = vista.score && vista.score.defaultStartPitch
        ? Neumas.nomeNota(vista.score.defaultStartPitch.toInt()) : '';
    }
    vista.renderizar = function () {
      if (!vista.gabc) return;
      pararAudio();
      var ctxt = makeExsurgeChantContext();
      ctxt.width = Math.max(320, scoreEl.clientWidth || 900);
      if (ctxt.setGlyphScaling) ctxt.setGlyphScaling(vista.zoom / 16);
      if (ctxt.setFont) ctxt.setFont("'Crimson Text', serif", (19.2 / 0.9) * vista.zoom);
      vista.corpo = stripHeader(vista.gabc);
      var mappings = exsurge.Gabc.createMappingsFromSource(ctxt, vista.corpo);
      var score = new exsurge.ChantScore(ctxt, mappings, true);
      // Anotação sobre a letra inicial, como na Propers Tool: "Intr. II".
      var parte = (campoCabecalho(vista.gabc, 'office-part') || '').toLowerCase();
      var modo = parseInt(campoCabecalho(vista.gabc, 'mode'), 10);
      var abrev = ABREV_PARTE[parte];
      if (exsurge.Annotations && (abrev || modo)) {
        score.annotation = abrev && modo
          ? new exsurge.Annotations(ctxt, '%' + abrev + '%', '%' + ROMANO[modo] + '%')
          : new exsurge.Annotations(ctxt, '%' + (abrev || ROMANO[modo]) + '%');
      }
      var comentario = campoCabecalho(vista.gabc, 'commentary');
      referencia.textContent = comentario && /^(Ps|Matth|Luc|Ioan|Marc|Apoc|Is|Gen|Exod|Rom|Cor|Hebr|Act)/.test(comentario)
        ? comentario : '';
      score.performLayout(ctxt);
      scoreEl.innerHTML = '';
      scoreEl.appendChild(score.createSvgNode(ctxt));
      var anterior = vista.score;
      vista.score = score;
      vista.alturas = null;
      try {
        var dados = getPlaybackPitchData(score);
        vista.alturas = dados;
        if (dados.pitches.size) {
          score.defaultStartPitch = anterior && anterior.playbackStartPitchIsManual
            ? anterior.defaultStartPitch
            : calculateDefaultStartPitch(dados.startPitch, dados.lowPitch, dados.highPitch);
          score.playbackStartPitchIsManual = !!(anterior && anterior.playbackStartPitchIsManual);
        }
      } catch (e) { /* sem alturas: partitura fica, áudio indisponível */ }
      atualizarAltura();
    };
    vista.definirGabc = function (gabc) {
      vista.gabc = gabc;
      vista.score = null;
      vista.renderizar();
    };
    vista.erro = function (mensagem) {
      scoreEl.innerHTML = '';
      scoreEl.appendChild(el('p', 'chant-status', mensagem));
    };

    btnOuvir.addEventListener('click', function () {
      if (!vista.score) return;
      garantirAudio().then(function () {
        pararAudio();
        playScore(vista.score, vista.score.defaultStartPitch);
      });
    });
    btnPausar.addEventListener('click', function () {
      if (window.playPauseScore) playPauseScore();
    });
    btnParar.addEventListener('click', pararAudio);
    btnNota.addEventListener('click', function () {
      if (!vista.score || !vista.score.defaultStartPitch || !window.tones) return;
      garantirAudio().then(function () {
        tones.play(vista.score.defaultStartPitch, { length: 900, release: 300 });
      });
    });
    function transpor(semitons) {
      if (!vista.score || !vista.score.defaultStartPitch) return;
      vista.score.defaultStartPitch =
        new exsurge.Pitch(vista.score.defaultStartPitch.toInt() + semitons);
      vista.score.playbackStartPitchIsManual = true;
      atualizarAltura();
    }
    btnMenos.addEventListener('click', function () { transpor(-1); });
    btnMais.addEventListener('click', function () { transpor(1); });
    btnZoomMenos.addEventListener('click', function () {
      vista.zoom = Math.max(0.8, vista.zoom - 0.2); vista.renderizar();
    });
    btnZoomMais.addEventListener('click', function () {
      vista.zoom = Math.min(2.4, vista.zoom + 0.2); vista.renderizar();
    });

    // ----- clique/toque numa nota: toca, destaca e explica o neuma -----
    function limparDestaque() {
      scoreEl.querySelectorAll('.active').forEach(function (n) {
        n.classList.remove('active', 'porrectus-left', 'porrectus-right');
      });
    }
    function mostrarInfo(nota, alturaSoa) {
      var grupo = nota && nota.sourceIndex != null
        ? Neumas.grupoDoIndice(vista.corpo, nota.sourceIndex) : null;
      info.innerHTML = '';
      info.style.display = 'block';
      if (alturaSoa != null) {
        var silaba = '';
        try {
          var letras = nota.neume && nota.neume.lyrics;
          if (letras && letras[0] && letras[0].text) silaba = ' · sílaba “' + letras[0].text + '”';
        } catch (e) {}
        var cab = el('p', null, '');
        cab.appendChild(el('strong', null, Neumas.nomeNota(alturaSoa)));
        cab.appendChild(document.createTextNode(silaba));
        info.appendChild(cab);
      }
      if (grupo) {
        Neumas.classificarGrupo(grupo).forEach(function (c) {
          var p = el('p', null, '');
          p.appendChild(el('strong', null, c.nome + ' — '));
          p.appendChild(document.createTextNode(c.como));
          info.appendChild(p);
        });
        var sinais = Neumas.sinaisDoGrupo(grupo);
        if (sinais.length)
          info.appendChild(el('p', null, 'Sinais aqui: ' + sinais.join('; ') + '.'));
      }
    }
    function ativarElemento(elem) {
      if (!elem || !vista.score) return;
      var fonte = elem.source;
      var nota = fonte && fonte.neume ? fonte : null;
      if (!nota && elem.parentNode && elem.parentNode.querySelectorAll) {
        // Toque na sílaba (text): vale a primeira nota do grupo.
        var usos = elem.parentNode.querySelectorAll('use[source-index]');
        for (var i = 0; i < usos.length; i++)
          if (usos[i].source && usos[i].source.neume) { nota = usos[i].source; elem = usos[i]; break; }
      }
      limparDestaque();
      if (window.setActiveChantElement) setActiveChantElement(elem);
      else if (elem.classList) elem.classList.add('active');
      // Destaca também a sílaba, como faz a reprodução do util.js.
      try {
        var silabaEl = elem.parentNode && elem.parentNode.parentNode &&
          elem.parentNode.parentNode.querySelector('text');
        if (silabaEl && silabaEl.classList) silabaEl.classList.add('active');
      } catch (e) {}
      var alturaSoa = null;
      if (nota && vista.alturas && vista.alturas.pitches.has(nota) &&
          vista.score.defaultStartPitch) {
        alturaSoa = Neumas.notaTransposta(
          vista.alturas.pitches.get(nota),
          vista.alturas.startPitch,
          vista.score.defaultStartPitch.toInt());
        garantirAudio().then(function () {
          if (window.tones)
            tones.play(new exsurge.Pitch(alturaSoa), { length: 900, release: 300 });
        });
      }
      mostrarInfo(nota || fonte, alturaSoa);
    }
    vista.ativarElemento = ativarElemento;

    var suprimirCliqueAte = 0;
    scoreEl.addEventListener('click', function (ev) {
      if (Date.now() < suprimirCliqueAte) return;
      var alvo = ev.target.closest
        ? ev.target.closest('use[source-index],text[source-index]') : null;
      if (alvo) ativarElemento(alvo);
    });
    // Toque no celular, como na Propers Tool: acha a nota mais próxima do
    // dedo, mas se o dedo rolar a página o toque é cancelado — rolar a
    // folha nunca dispara nota.
    var toque = null;
    scoreEl.addEventListener('touchstart', function (ev) {
      if (!ev.touches || ev.touches.length !== 1 || !window.findChantElementNear) return;
      var svg = scoreEl.querySelector('svg');
      if (!svg) return;
      var t = ev.touches[0];
      toque = { x: t.clientX, y: t.clientY,
                elem: findChantElementNear(svg, t.pageX, t.pageY) };
    }, { passive: true });
    scoreEl.addEventListener('touchmove', function (ev) {
      if (!toque || !ev.touches || !ev.touches.length) return;
      var t = ev.touches[0];
      if (Math.abs(t.clientY - toque.y) > 10 || Math.abs(t.clientX - toque.x) > 10)
        toque = null;
    }, { passive: true });
    scoreEl.addEventListener('touchend', function (ev) {
      if (!toque || !toque.elem) { toque = null; return; }
      ev.preventDefault();
      suprimirCliqueAte = Date.now() + 500;
      var elem = toque.elem;
      toque = null;
      ativarElemento(elem);
    });

    return vista;
  }

  // ---------- detalhe (canto aberto pela busca/catálogo) -------------------
  var detail = document.getElementById('chant-detail');
  var detailTitle = document.getElementById('chant-title');
  var detailStatus = document.getElementById('chant-status');
  var detailLinks = document.getElementById('chant-links');
  var vistaDetalhe = criarVistaCanto();
  document.getElementById('chant-view').appendChild(vistaDetalhe.root);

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

  function openScore(title, status, filePath, downloadName, extraLinks, gregoBaseId) {
    detail.classList.add('open');
    detailTitle.textContent = title;
    detailStatus.textContent = status || '';
    detailLinks.innerHTML = '';
    (extraLinks || []).forEach(function (link) { addLink(link[0], link[1]); });
    detail.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (!filePath && !gregoBaseId) return Promise.resolve(false);
    return buscarGabc(filePath, gregoBaseId)
      .then(function (gabc) {
        vistaDetalhe.definirGabc(gabc);
        var blob = new Blob([gabc], { type: 'text/plain;charset=utf-8' });
        addLink('Baixar .gabc', URL.createObjectURL(blob), downloadName || 'canto.gabc');
        return true;
      })
      .catch(function () {
        vistaDetalhe.erro('Partitura indisponível localmente e no GregoBase.');
        detailStatus.textContent = (status ? status + ' · ' : '') +
          'partitura ainda não disponível (' + (filePath || gregoBaseId) + ')';
        return false;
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
        'Todos os cantos do GregoBase para buscar, ouvir e cantar · ' +
        catalogTotal + ' cantos no catálogo em português';
      document.getElementById('syncStatus').textContent =
        'Última sincronização: dump de ' + manifest.generated +
        ' · ' + manifest.chants_in_dump + ' cantos · licença ' + manifest.license +
        ' · fonte: ' + manifest.source_page;
    })
    .catch(function () {});

  // ---------- folha do dia: a missa renderizada em sequência ---------------
  // Não é lista de títulos: cada peça entra com a partitura aberta, na
  // ordem de canto, como um folheto. Renderização progressiva: as duas
  // primeiras peças de imediato, as demais ao se aproximarem da tela
  // (IntersectionObserver) ou em fila, sem travar o celular.
  var hojeData = document.getElementById('hojeData');
  var hojeOrdinario = document.getElementById('hojeOrdinario');
  var hojeCredo = document.getElementById('hojeCredo');
  var hojeConteudo = document.getElementById('hojeConteudo');
  (window.massOrdinary || []).slice(0, 18).forEach(function (missa, i) {
    var option = el('option', null,
      'Kyriale ' + ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII'][i] +
      (missa.name ? ' — ' + missa.name : ''));
    option.value = i + 1;
    hojeOrdinario.appendChild(option);
  });
  ((window.ordinaryAdLib || {}).credo || []).forEach(function (credo) {
    var option = el('option', null, credo.name);
    option.value = credo.id;
    hojeCredo.appendChild(option);
  });

  var geracaoFolha = 0;
  var pendentesFolha = [];
  function renderHoje() {
    if (!hojeData.value) return;
    var opcoes = {};
    if (hojeOrdinario.value) opcoes.ordinario = Number(hojeOrdinario.value);
    if (hojeCredo.value) opcoes.credo = hojeCredo.value === 'nenhum' ? 'nenhum' : Number(hojeCredo.value);
    var folha;
    try { folha = FolhaDoDia.montar(hojeData.value, opcoes); }
    catch (e) { hojeConteudo.textContent = 'Não consegui montar este dia.'; return; }
    pararAudio();
    var geracao = ++geracaoFolha;
    pendentesFolha = [];
    history.replaceState(null, '', '#hoje/' + folha.data);
    hojeConteudo.innerHTML = '';
    if (!folha.escolhido) {
      hojeConteudo.appendChild(el('p', null,
        'Sem missa própria conhecida para esta data nos dados atuais.'));
    } else {
      hojeConteudo.appendChild(el('h3', 'hoje-titulo',
        FolhaDoDia.tituloPortugues(folha.escolhido.titulo, folha.data)));
      hojeConteudo.appendChild(el('p', 'chant-status',
        folha.camada + ' · Kyriale ' + folha.ordinario.numero +
        (folha.ordinario.nome ? ' (' + folha.ordinario.nome + ')' : '') +
        (folha.credo ? ' · ' + folha.credo : ' · sem Credo') +
        ' · toque numa nota para ouvi-la e saber como se canta'));

      // Índice enxuto só para saltar; o corpo da folha é partitura.
      var indice = el('nav', 'indice-folha hide-print');
      indice.setAttribute('aria-label', 'Peças da missa');
      var secoes = [];
      folha.partes.forEach(function (parte, i) {
        var idSecao = 'peca-' + parte.parte + '-' + i;
        var salto = el('a', 'salto-peca', parte.rotulo);
        salto.href = '#' + idSecao;
        salto.addEventListener('click', function (ev) {
          ev.preventDefault();
          var alvo = document.getElementById(idSecao);
          if (alvo && alvo.scrollIntoView) alvo.scrollIntoView({ behavior: 'smooth' });
        });
        indice.appendChild(salto);

        var secao = el('section', 'peca');
        secao.id = idSecao;
        var cabecalho = el('div', 'peca-cabecalho');
        cabecalho.appendChild(el('span', 'peca-funcao', parte.rotulo));
        var nomeEl = el('span', 'peca-nome', parte.nome || '');
        cabecalho.appendChild(nomeEl);
        if (parte.rubrica) cabecalho.appendChild(badge(parte.rubrica));
        var links = el('span', 'peca-links hide-print');
        var gb = el('a', null, 'GregoBase');
        gb.href = 'https://gregobase.net/chant/' + parte.id;
        gb.target = '_blank'; gb.rel = 'noopener';
        links.appendChild(gb);
        cabecalho.appendChild(links);
        secao.appendChild(cabecalho);

        var vista = criarVistaCanto();
        secao.appendChild(vista.root);
        secoes.push({ secao: secao, parte: parte, vista: vista, nomeEl: nomeEl, links: links });
      });
      hojeConteudo.appendChild(indice);
      secoes.forEach(function (item) { hojeConteudo.appendChild(item.secao); });

      var observador = null;
      function carregar(item) {
        if (item.carregado) return item.carregado;
        item.carregado = buscarGabc('gabc/' + item.parte.id + '.gabc', item.parte.id)
          .then(function (gabc) {
            if (geracao !== geracaoFolha) return;
            if (!item.parte.nome)
              item.nomeEl.textContent = campoCabecalho(gabc, 'name') || '';
            var blob = new Blob([gabc], { type: 'text/plain;charset=utf-8' });
            var baixar = el('a', null, 'Baixar .gabc');
            baixar.href = URL.createObjectURL(blob);
            baixar.setAttribute('download', item.parte.id + '.gabc');
            item.links.appendChild(document.createTextNode(' · '));
            item.links.appendChild(baixar);
            item.vista.definirGabc(gabc);
          })
          .catch(function () {
            if (geracao === geracaoFolha)
              item.vista.erro('Partitura indisponível localmente e no GregoBase.');
          });
        return item.carregado;
      }
      pendentesFolha = secoes.map(function (item) {
        return function () { return carregar(item); };
      });
      secoes.slice(0, 2).forEach(carregar);
      if (window.IntersectionObserver) {
        observador = new IntersectionObserver(function (entradas) {
          entradas.forEach(function (entrada) {
            if (!entrada.isIntersecting) return;
            var item = secoes.filter(function (s) { return s.secao === entrada.target; })[0];
            if (item) { carregar(item); observador.unobserve(entrada.target); }
          });
        }, { rootMargin: '800px 0px' });
        secoes.slice(2).forEach(function (item) { observador.observe(item.secao); });
      } else {
        // Sem IntersectionObserver: fila sequencial, uma peça por vez.
        var fila = Promise.resolve();
        secoes.slice(2).forEach(function (item) {
          fila = fila.then(function () {
            return new Promise(function (resolve) {
              setTimeout(function () { carregar(item).then(resolve, resolve); }, 0);
            });
          });
        });
      }
    }
    folha.avisos.forEach(function (aviso) {
      hojeConteudo.appendChild(el('p', 'chant-status', aviso));
    });
  }
  var hojeISO = new Date();
  hojeData.value = hojeISO.getFullYear() + '-' +
    String(hojeISO.getMonth() + 1).padStart(2, '0') + '-' +
    String(hojeISO.getDate()).padStart(2, '0');
  [hojeData, hojeOrdinario, hojeCredo].forEach(function (campo) {
    campo.addEventListener('change', renderHoje);
  });
  document.getElementById('hojeImprimir').addEventListener('click', function () {
    // Imprimir a folha inteira: carrega o que ainda não renderizou antes.
    document.body.classList.add('print-folha');
    Promise.all(pendentesFolha.map(function (f) { return f(); }))
      .then(function () { window.print(); });
  });
  if (window.addEventListener)
    window.addEventListener('afterprint', function () {
      document.body.classList.remove('print-folha');
    });
  renderHoje();

  // ---------- hash ----------------------------------------------------------
  function openFromHash() {
    var hash = decodeURIComponent(location.hash.replace(/^#/, ''));
    var hoje = hash.match(/^hoje\/(\d{4}-\d{2}-\d{2})$/);
    if (hoje) {
      if (hojeData.value !== hoje[1]) {
        hojeData.value = hoje[1];
        hojeData.dispatchEvent(new Event('change'));
      }
      return;
    }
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
