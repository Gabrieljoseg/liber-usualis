// folha-do-dia.js — traduz a data (calendário de 1962) para a chave do
// dia e o Kyriale, a partir dos dados herdados do jgabc (propersdata.js,
// ordinarydata.js, lectiones.js, carregados como globais antes deste).
// Quem monta e renderiza a missa é a Propers Tool do Chant Tools
// (propers.html); linkPropers() só aponta para ela já configurada.
//
// É o "compilador" que o Liber impresso faz com remissivas: próprio +
// ordinário (Kyriale) + omissões, já resolvidos. Lógica pura, sem DOM:
// funciona no navegador (window.FolhaDoDia) e em Node (module.exports),
// onde os testes carregam os dados e chamam montar().
//
// Cobertura declarada (esqueleto da Fase 1): domingos e festas maiores
// bem cobertos; precedência simplificada e dita nos avisos; feria comum
// repete o domingo anterior (sábado: missa de Nossa Senhora da estação);
// comemorações e calendário local ainda não entram.
(function (root) {
  'use strict';

  // ---------- datas (sem moment) -------------------------------------------
  function dataUTC(y, m, d) { return new Date(Date.UTC(y, m - 1, d)); }
  function addDias(d, n) { var r = new Date(d.getTime()); r.setUTCDate(r.getUTCDate() + n); return r; }
  function iso(d) { return d.toISOString().slice(0, 10); }
  function parseISO(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
    return m ? dataUTC(+m[1], +m[2], +m[3]) : null;
  }
  // Computus gregoriano (domingo de Páscoa).
  function pascoa(ano) {
    var a = ano % 19, b = Math.floor(ano / 100), c = ano % 100;
    var d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
    var g = Math.floor((b - f + 1) / 3);
    var h = (19 * a + b - d - g + 15) % 30;
    var i = Math.floor(c / 4), k = c % 4;
    var l = (32 + 2 * e + 2 * i - h - k) % 7;
    var m = Math.floor((a + 11 * h + 22 * l) / 451);
    var mes = Math.floor((h + l - 7 * m + 114) / 31);
    var dia = ((h + l - 7 * m + 114) % 31) + 1;
    return dataUTC(ano, mes, dia);
  }
  var cacheAnos = {};
  function ancoras(ano) {
    if (cacheAnos[ano]) return cacheAnos[ano];
    var pascha = pascoa(ano);
    var septuagesima = addDias(pascha, -63);
    var pentecostes = addDias(pascha, 49);
    var natal = dataUTC(ano, 12, 25);
    var advento1 = addDias(natal, -((natal.getUTCDay() || 7) + 21));
    var epifania = dataUTC(ano, 1, 6);
    var familia = addDias(epifania, 7 - epifania.getUTCDay());
    var cristoRei = dataUTC(ano, 10, 31);
    cristoRei = addDias(cristoRei, -cristoRei.getUTCDay());
    var r = {
      ano: ano, pascha: pascha, septuagesima: septuagesima,
      pentecostes: pentecostes, natal: natal, advento1: advento1,
      epifania: epifania, sagradaFamilia: familia, cristoRei: cristoRei,
      ascensao: addDias(pascha, 39),
      corpusChristi: addDias(pentecostes, 11),
      sagradoCoracao: addDias(pentecostes, 19),
      domingosAposPentecostes: Math.round((advento1 - pentecostes) / 6048e5) - 1,
      domingosAposEpifania: Math.round((septuagesima - familia) / 6048e5)
    };
    cacheAnos[ano] = r;
    return r;
  }
  var DIAS_SEMANA = { m: 1, t: 2, w: 3, h: 4, f: 5, s: 6 };
  var MESES = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7,
    Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12 };

  // Chave do Próprio do Tempo -> data no ano (porte de dateForSundayKey).
  function dataDaChave(chave, anc) {
    var m;
    if ((m = /^([A-Z][a-z]{2})(\d{1,2})/.exec(chave)) && MESES[m[1]])
      return dataUTC(anc.ano, MESES[m[1]], +m[2]);
    if ((m = /^Adv(\d)([wfs])?$/.exec(chave)))
      return addDias(anc.advento1, (+m[1] - 1) * 7 + (m[2] ? DIAS_SEMANA[m[2]] : 0));
    if ((m = /^Epi(\d)([mtwhfs])?$/.exec(chave))) {
      var base = addDias(anc.epifania, +m[1] * 7);
      base = addDias(base, -base.getUTCDay());
      return addDias(base, m[2] ? DIAS_SEMANA[m[2]] : 0);
    }
    if ((m = /^Quad(\d)([mtwhfs])?/.exec(chave)))
      return addDias(anc.septuagesima, (2 + +m[1]) * 7 + (m[2] ? DIAS_SEMANA[m[2]] : 0));
    if ((m = /^Pasc(\d)([mtwhfs])?$/.exec(chave)))
      return addDias(anc.pascha, +m[1] * 7 + (m[2] ? DIAS_SEMANA[m[2]] : 0));
    if ((m = /^PentEpi([3456])$/.exec(chave))) {
      var faltam = 31 - anc.domingosAposPentecostes;
      return addDias(anc.pentecostes, (24 + (+m[1] - faltam)) * 7);
    }
    if ((m = /^Pent(\d+)([mtwhfs])?$/.exec(chave))) {
      if (+m[1] === 24) return addDias(anc.advento1, -7);
      return addDias(anc.pentecostes, +m[1] * 7 + (m[2] ? DIAS_SEMANA[m[2]] : 0));
    }
    if ((m = /^([765])a([mtwhfs])?/.exec(chave)))
      return addDias(anc.septuagesima, (7 - +m[1]) * 7 + (m[2] ? DIAS_SEMANA[m[2]] : 0));
    switch (chave) {
      case 'Nat1': {
        var d = addDias(anc.natal, 7);
        return addDias(d, -d.getUTCDay());
      }
      case 'Nat2': {
        var jan6 = dataUTC(anc.ano, 1, 6);
        var dom = addDias(jan6, -jan6.getUTCDay());
        if (dom >= jan6 || dom <= dataUTC(anc.ano, 1, 1)) return dataUTC(anc.ano, 1, 2);
        return dom;
      }
      case 'Epi': return anc.epifania;
      case 'Asc': return anc.ascensao;
      case 'CorpusChristi': return anc.corpusChristi;
      case 'SCJ': return anc.sagradoCoracao;
      case 'ChristusRex': return anc.cristoRei;
      case 'EmbWedSept': case 'EmbFriSept': case 'EmbSatSept': case 'EmbSatSeptS': {
        var set21 = dataUTC(anc.ano, 9, 21);
        var domingo = addDias(set21, -set21.getUTCDay());
        return addDias(domingo, { EmbWedSept: 3, EmbFriSept: 5, EmbSatSept: 6, EmbSatSeptS: 6 }[chave]);
      }
    }
    return null;
  }

  function tempusDaData(data) {
    var anc = ancoras(data.getUTCFullYear());
    if (data >= anc.septuagesima && data < anc.pascha) return 'Quad';
    if (data >= anc.pascha && data < addDias(anc.pentecostes, 7)) return 'Pasch';
    return '';
  }

  // ---------- dados globais (propersdata.js etc.) ---------------------------
  function dados() {
    return {
      sundayKeys: root.sundayKeys || [],
      ultimae: root.ultimaeDominicaePostPentecosten || [],
      saintKeys: root.saintKeys || [],
      otherKeys: root.otherKeys || [],
      proprium: root.proprium || {},
      massOrdinary: root.massOrdinary || [],
      ordinaryAdLib: root.ordinaryAdLib || {},
      lectiones: root.lectiones || {}
    };
  }
  function tituloDe(chave) {
    var d = dados();
    var listas = [d.sundayKeys, d.ultimae, d.saintKeys, d.otherKeys];
    for (var i = 0; i < listas.length; i++)
      for (var j = 0; j < listas[i].length; j++)
        if (listas[i][j].key === chave) return listas[i][j];
    return { key: chave, title: chave };
  }

  // Candidatos do dia: Tempo (chave cuja data é hoje) e Santos (MMMD).
  function candidatos(data) {
    var d = dados();
    var anc = ancoras(data.getUTCFullYear());
    var alvo = iso(data);
    var temporum = [];
    d.sundayKeys.concat(d.ultimae).forEach(function (item) {
      if (!item.key || /_v$|ss$|-lotio$|_sd$/.test(item.key)) return;
      var quando = dataDaChave(item.key, anc);
      if (quando && iso(quando) === alvo)
        temporum.push({ chave: item.key, titulo: item.title, fonte: 'temporum' });
    });
    var mesesAbrev = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    var chaveSanto = mesesAbrev[data.getUTCMonth()] + data.getUTCDate();
    var sanctorum = d.saintKeys.filter(function (item) { return item.key === chaveSanto; })
      .map(function (item) {
        return { chave: item.key, titulo: item.title, fonte: 'sanctorum', classe: item.class || null };
      });
    return { temporum: temporum, sanctorum: sanctorum };
  }

  function ehDomingo(data) { return data.getUTCDay() === 0; }
  function ehPenitencial(chave) { return /^(Adv|Quad|[765]a)/.test(chave || ''); }

  // Precedência simplificada e declarada (ver avisos no resultado).
  function escolher(data, cand, opcoes) {
    var avisos = [];
    if (opcoes.chave) {
      var forcado = cand.temporum.concat(cand.sanctorum)
        .filter(function (c) { return c.chave === opcoes.chave; })[0];
      return { escolhido: forcado || { chave: opcoes.chave, titulo: tituloDe(opcoes.chave).title, fonte: 'manual' },
               avisos: avisos };
    }
    // Tempo do Natal (1962): 29–31 dez são dias na Oitava (II classe) e
    // 4–5 jan ferias do Tempo do Natal — a missa é a dos dias na oitava,
    // Puer natus est nobis (os mesmos cantos da missa do dia de Natal,
    // Dec25_3, nos dados do Chant Tools); Tomás Becket (29), Silvestre
    // (31) e Telesforo (5 jan) entram só como comemoração. As ferias da
    // Epifania (7, 8, 11, 12 jan) repetem a missa da Epifania. Sem isto,
    // o app abria o próprio do santo comemorado ou repetia o domingo
    // anterior (Dum medium / Santíssimo Nome), que não é a missa do dia.
    if (!ehDomingo(data)) {
      var mes = data.getUTCMonth() + 1, dia = data.getUTCDate();
      var santoComemorado = cand.sanctorum[0];
      var avisoComemoracao = santoComemorado
        ? ['Comemoração de ' + santoComemorado.titulo.replace(/^[A-Z][a-z]{2} \d{1,2}:\s*/, '') +
           ' (não montada neste esqueleto).'] : [];
      if (mes === 12 && dia >= 29) {
        var ordinal = { 29: 'V', 30: 'VI', 31: 'VII' }[dia];
        return { escolhido: { chave: 'Dec25_3', fonte: 'temporum', classe: 2,
                              ordinarioForcado: 15,
                              titulo: ordinal + ' die infra Octavam Nativitatis' },
                 avisos: ['Dia na Oitava do Natal: missa Puer natus est nobis.']
                   .concat(avisoComemoracao) };
      }
      if (mes === 1 && (dia === 4 || dia === 5)) {
        return { escolhido: { chave: 'Dec25_3', fonte: 'feria', classe: 4,
                              ordinarioForcado: 15, semCredo: true,
                              titulo: 'Feria do Tempo do Natal' },
                 avisos: ['Feria do Tempo do Natal: missa Puer natus est nobis.']
                   .concat(avisoComemoracao) };
      }
      if (mes === 1 && (dia === 7 || dia === 8 || dia === 11 || dia === 12)) {
        return { escolhido: { chave: 'Epi', fonte: 'feria', classe: 4,
                              ordinarioForcado: 15, semCredo: true,
                              titulo: 'Feria da Epifania' },
                 avisos: ['Feria da Epifania: repete-se a missa da Epifania, Ecce advenit.']
                   .concat(avisoComemoracao) };
      }
    }
    // Natal: três missas; padrão a do dia, escolha do mestre de coro.
    var natal = cand.temporum.filter(function (c) { return /^Dec25_/.test(c.chave); });
    if (natal.length) {
      var quer = 'Dec25_' + (opcoes.missaNatal || 3);
      return { escolhido: natal.filter(function (c) { return c.chave === quer; })[0] || natal[0],
               avisos: ['Natal tem três missas próprias; mostrando a escolhida.'] };
    }
    var tempo = cand.temporum[0];
    var santo = cand.sanctorum[0];
    if (tempo && santo) {
      if (santo.classe === 1 && !ehDomingo(data)) {
        avisos.push('Festa de I classe prevalece sobre a feria do Tempo; ' +
          tempo.titulo + ' fica como comemoração (não montada neste esqueleto).');
        return { escolhido: santo, avisos: avisos };
      }
      avisos.push('Também é ' + santo.titulo + ' — neste esqueleto o Próprio do Tempo ' +
        'prevalece e o santo entraria como comemoração.');
      return { escolhido: tempo, avisos: avisos };
    }
    if (tempo) return { escolhido: tempo, avisos: avisos };
    if (santo) return { escolhido: santo, avisos: avisos };
    // Feria comum: sábado = Nossa Senhora da estação; senão repete o domingo.
    if (data.getUTCDay() === 6) {
      var tempus = tempusDaData(data);
      var chaveSM = data < dataUTC(data.getUTCFullYear(), 12, 25) &&
          data >= ancoras(data.getUTCFullYear()).advento1 ? 'SMadvent'
        : tempus === 'Quad' ? 'SMlent'
        : tempus === 'Pasch' ? 'SMeaster'
        : data.getUTCMonth() === 0 ? 'SMchristmas' : 'SMpentecost';
      avisos.push('Sábado sem festa: missa de Nossa Senhora no sábado, da estação.');
      return { escolhido: { chave: chaveSM, titulo: tituloDe(chaveSM).title, fonte: 'feria' }, avisos: avisos };
    }
    for (var i = 1; i <= 7; i++) {
      var anterior = addDias(data, -i);
      var candAnt = candidatos(anterior);
      var domingo = candAnt.temporum.filter(function (c) { return ehDomingo(anterior); })[0];
      if (domingo) {
        avisos.push('Feria sem próprio: repete-se a missa do domingo anterior (' +
          domingo.titulo + '), como manda a rubrica das ferias comuns.');
        return { escolhido: { chave: domingo.chave, titulo: domingo.titulo + ' (feria)', fonte: 'feria' },
                 avisos: avisos };
      }
    }
    avisos.push('Sem próprio conhecido para esta data nos dados herdados.');
    return { escolhido: null, avisos: avisos };
  }

  // Resolve o proprium da chave (ref, variantes de tempo) sem mutar os dados.
  function resolverProprium(chave, tempus) {
    var proprium = dados().proprium;
    var entrada = proprium[chave + tempus] || proprium[chave];
    if (!entrada) return null;
    var resultado = {};
    var base = entrada.ref ? (proprium[entrada.ref + tempus] || proprium[entrada.ref] || {}) : {};
    [base, entrada].forEach(function (fonte) {
      Object.keys(fonte).forEach(function (k) { resultado[k] = fonte[k]; });
    });
    if (tempus === 'Quad') {
      delete resultado.alID;
      ['in', 'gr', 'tr', 'of', 'co'].forEach(function (p) {
        if (resultado[p + 'QuadID']) resultado[p + 'ID'] = resultado[p + 'QuadID'];
        if (resultado[p + 'SeptID']) resultado[p + 'ID'] = resultado[p + 'SeptID'];
      });
    }
    if (tempus === 'Pasch') {
      if (resultado.alID && !resultado.grID) resultado.grID = resultado.alID;
      ['in', 'gr', 'al', 'of', 'co'].forEach(function (p) {
        if (resultado[p + 'PaschID']) resultado[p + 'ID'] = resultado[p + 'PaschID'];
      });
    }
    return resultado;
  }

  // Kyriale automático pelo dia/tempo (rótulos season do ordinarydata.js).
  function ordinarioAutomatico(data, escolhido, tempus) {
    var chave = escolhido ? escolhido.chave : '';
    if (/^Pasc|^Pent0/.test(chave)) return 1;                       // tempo pascal
    if (/^Dec25|^Jan1$|^Epi$|^Asc$|^CorpusChristi$|^SCJ$|^ChristusRex$/.test(chave)) return 2;
    if (escolhido && escolhido.classe === 1) return 2;             // I classe
    if (ehPenitencial(chave)) return ehDomingo(data) ? 17 : 18;    // Advento/Quaresma
    if (ehDomingo(data)) return 11;                                // Orbis factor
    if (/Virgin|Mary|B\.M\.V|Assumption|Immaculate|Nativity of.*Virgin/i.test(escolhido.titulo || '')) return 9;
    if (data.getUTCMonth() === 11 || data.getUTCMonth() === 0) return 15; // tempo do Natal
    if (escolhido && escolhido.fonte === 'sanctorum') return 12;   // III classe
    return 16;                                                     // ferias do ano
  }

  function temCredo(data, escolhido) {
    var chave = escolhido ? escolhido.chave : '';
    if (ehDomingo(data)) return true;
    if (/^Dec25|^Jan1$|^Epi$|^Asc$|^CorpusChristi$|^SCJ$|^ChristusRex$/.test(chave)) return true;
    if (escolhido && escolhido.classe === 1) return true;
    return false;
  }

  var ROTULOS = {
    asperges: 'Aspersão', introitus: 'Intróito', kyrie: 'Kyrie', gloria: 'Glória',
    graduale: 'Gradual', tractus: 'Trato', alleluia: 'Aleluia', sequentia: 'Sequência',
    credo: 'Credo', offertorium: 'Ofertório', sanctus: 'Sanctus', agnus: 'Agnus Dei',
    communio: 'Comunhão', ite: 'Ite, missa est', benedicamus: 'Benedicamus Domino'
  };

  // montar('2026-12-28', {ordinario: 11, credo: 749|'nenhum', missaNatal: 3, chave})
  function montar(dataISO, opcoes) {
    opcoes = opcoes || {};
    var data = parseISO(dataISO);
    if (!data) throw new Error('data inválida: ' + dataISO);
    var d = dados();
    var tempus = tempusDaData(data);
    var cand = candidatos(data);
    var escolha = escolher(data, cand, opcoes);
    var escolhido = escolha.escolhido;
    var avisos = escolha.avisos.slice();
    var partes = [];
    function parte(nome, id, nomeCanto, rubrica) {
      if (!id) return;
      partes.push({ parte: nome, rotulo: ROTULOS[nome] || nome, id: id,
                    nome: nomeCanto || null, rubrica: rubrica || null });
    }
    if (!escolhido) {
      return { data: dataISO, tempus: tempus, candidatos: cand, escolhido: null,
               partes: partes, avisos: avisos, camada: 'Calendário de 1962' };
    }
    var prop = resolverProprium(escolhido.chave, tempus) || {};
    if (!resolverProprium(escolhido.chave, tempus))
      avisos.push('Sem próprio nos dados para ' + escolhido.chave + '; só o ordinário é montado.');

    var numOrdinario = opcoes.ordinario || escolhido.ordinarioForcado ||
      ordinarioAutomatico(data, escolhido, tempus);
    var missa = d.massOrdinary[numOrdinario - 1] || {};
    function pecaOrdinario(campo) {
      var p = missa[campo];
      if (Array.isArray(p)) {
        var comRegra = p.filter(function (x) { return x.feast && x.feast.test(escolhido.chave); })[0];
        return comRegra || p[0];
      }
      return p;
    }
    var gloriaOmitido = prop.gloria === false ||
      (ehPenitencial(escolhido.chave) && prop.gloria !== true) || !missa.gloria;
    var credo = opcoes.credo === 'nenhum' ? null
      : opcoes.credo ? (d.ordinaryAdLib.credo || []).filter(function (c) { return c.id === opcoes.credo; })[0]
      : temCredo(data, escolhido)
        ? (d.ordinaryAdLib.credo || []).filter(function (c) { return c.id === 749; })[0]
        : null;
    if (prop.credo === false || escolhido.semCredo) credo = null;

    if (ehDomingo(data)) {
      var asp = tempus === 'Pasch'
        ? (d.ordinaryAdLib.asperges || []).filter(function (a) { return /Vidi aquam$/.test(a.name); })[0]
        : (d.ordinaryAdLib.asperges || [])[0];
      if (asp) parte('asperges', asp.id, asp.name, 'antes da missa, aos domingos');
    }
    parte('introitus', prop.inID);
    var kyrie = pecaOrdinario('kyrie');
    if (kyrie) parte('kyrie', kyrie.id, kyrie.name);
    if (!gloriaOmitido) {
      var gloria = pecaOrdinario('gloria');
      if (gloria) parte('gloria', gloria.id, gloria.name);
    } else if (missa.gloria) {
      avisos.push('Glória omitido hoje (tempo de penitência).');
    }
    parte('graduale', prop.grID);
    parte('tractus', prop.trID);
    parte('alleluia', prop.alID);
    parte('sequentia', prop.seqID);
    if (credo) parte('credo', credo.id, credo.name);
    parte('offertorium', prop.ofID);
    var sanctus = pecaOrdinario('sanctus');
    if (sanctus) parte('sanctus', sanctus.id, sanctus.name);
    var agnus = pecaOrdinario('agnus');
    if (agnus) parte('agnus', agnus.id, agnus.name);
    parte('communio', prop.coID);
    if (gloriaOmitido) {
      var ben = pecaOrdinario('benedicamus') || d.ordinaryAdLib.benedicamus;
      if (ben) parte('benedicamus', ben.id, ben.name, 'sem Glória, canta-se Benedicamus Domino');
    } else {
      var ite = pecaOrdinario('ite');
      if (ite) parte('ite', ite.id, ite.name);
    }

    return {
      data: dataISO,
      tempus: tempus,
      candidatos: cand,
      escolhido: escolhido,
      ordinario: { numero: numOrdinario, nome: missa.name || null, season: missa.season || null },
      gloriaOmitido: gloriaOmitido,
      credo: credo ? credo.name : null,
      partes: partes,
      leituras: d.lectiones[escolhido.chave] || null,
      avisos: avisos,
      camada: 'Calendário de 1962'
    };
  }


  // Título do dia em português: data por extenso + nome traduzido quando
  // é caso comum; senão, data em português + nome original sem o prefixo.
  var MESES_PT = ['janeiro','fevereiro','março','abril','maio','junho','julho',
    'agosto','setembro','outubro','novembro','dezembro'];
  var ROMANOS = { I:1, II:2, III:3, IV:4, V:5, VI:6, VII:7, VIII:8, IX:9, X:10,
    XI:11, XII:12, XIII:13, XIV:14, XV:15, XVI:16, XVII:17, XVIII:18, XIX:19,
    XX:20, XXI:21, XXII:22, XXIII:23, XXIV:24 };
  var FESTAS_PT = {
    'The Holy Innocents': 'Santos Inocentes',
    'Christmas': 'Natal', 'Christmas Day': 'Natal',
    'Christmas Eve': 'Vigília do Natal',
    'Epiphany': 'Epifania', 'The Epiphany': 'Epifania',
    'New Year': 'Circuncisão do Senhor', 'Circumcision': 'Circuncisão do Senhor',
    'Ash Wednesday': 'Quarta-feira de Cinzas',
    'Palm Sunday': 'Domingo de Ramos',
    'Easter': 'Domingo de Páscoa', 'Easter Sunday': 'Domingo de Páscoa',
    'Pentecost': 'Pentecostes', 'Ascension': 'Ascensão do Senhor',
    'Corpus Christi': 'Corpus Christi',
    'Christ the King': 'Cristo Rei',
    'All Saints': 'Todos os Santos', 'All Souls': 'Fiéis Defuntos',
    'Assumption': 'Assunção de Nossa Senhora',
    'Immaculate Conception': 'Imaculada Conceição',
    'Holy Family': 'Sagrada Família',
    'Septuagesima': 'Septuagésima', 'Sexagesima': 'Sexagésima',
    'Quinquagesima': 'Quinquagésima'
  };
  function traduzirTitulo(titulo) {
    var t = String(titulo || '').replace(/^[A-Z][a-z]{2} \d{1,2}:\s*/, '').trim();
    if (FESTAS_PT[t]) return FESTAS_PT[t];
    var m = /^(\d+)(?:st|nd|rd|th) Sunday (?:after|of) (.+)$/.exec(t) ||
            /^([IVX]+) Sunday (?:after|of) (.+)$/.exec(t);
    if (m) {
      var n = ROMANOS[m[1]] || +m[1];
      var tempos = { 'Pentecost': 'depois de Pentecostes', 'Epiphany': 'depois da Epifania',
        'Advent': 'do Advento', 'Lent': 'da Quaresma', 'Easter': 'depois da Páscoa' };
      if (tempos[m[2]]) return n + 'º domingo ' + tempos[m[2]];
    }
    m = /^Sunday (?:after|of) (.+)$/.exec(t);
    if (m && FESTAS_PT[m[1]]) return 'Domingo depois de ' + FESTAS_PT[m[1]];
    return t;
  }
  function tituloPortugues(titulo, dataISO) {
    var data = parseISO(dataISO);
    var nome = traduzirTitulo(titulo);
    if (!data) return nome;
    return data.getUTCDate() + ' de ' + MESES_PT[data.getUTCMonth()] +
      (nome ? ' — ' + nome : '');
  }

  // Link para a Propers Tool do Chant Tools já configurada para o dia:
  // é ela quem monta e renderiza a missa (hash #saint=/#sunday=/#mass=,
  // mais #ordinary= com o Kyriale e #tempus= na estação). Aqui só se
  // traduz a data para a chave que a ferramenta entende.
  function linkPropers(dataISO, opcoes) {
    var folha = montar(dataISO, opcoes);
    if (!folha.escolhido) return { folha: folha, href: 'propers.html', titulo: null };
    var chave = folha.escolhido.chave;
    var d = dados();
    function estaEm(lista) {
      return lista.some(function (item) { return item.key === chave; });
    }
    var param = folha.escolhido.fonte === 'sanctorum' || estaEm(d.saintKeys) ? 'saint'
      : estaEm(d.otherKeys) ? 'mass' : 'sunday';
    var hash = '#' + param + '=' + encodeURIComponent(chave);
    if (folha.ordinario && folha.ordinario.numero)
      hash += '#ordinary=' + folha.ordinario.numero;
    if (folha.tempus) hash += '#tempus=' + folha.tempus;
    return {
      folha: folha,
      href: 'propers.html' + hash,
      titulo: tituloPortugues(folha.escolhido.titulo, dataISO)
    };
  }

  // Resumo do dia em português, só com o que o dado sustenta: tempo
  // litúrgico, classe (quando conhecida), Kyriale, Glória/Credo e os
  // avisos de precedência/comemoração já calculados em montar().
  function tempoPortugues(folha) {
    var chave = folha.escolhido ? folha.escolhido.chave : '';
    var data = parseISO(folha.data);
    if (/^Adv/.test(chave)) return 'Tempo do Advento';
    if (/^5a[whfs]/.test(chave)) return 'Tempo da Quaresma'; // Cinzas em diante
    if (/^[765]a/.test(chave)) return 'Tempo da Septuagésima';
    if (/^Quad/.test(chave) || folha.tempus === 'Quad') return 'Tempo da Quaresma';
    if (/^Pasc/.test(chave) || folha.tempus === 'Pasch') return 'Tempo Pascal';
    if (/^Pent/.test(chave)) return 'Tempo depois de Pentecostes';
    if (/^Dec25|^Dec2[6-9]|^Dec3[01]|^Jan1$|^Nat/.test(chave) ||
        (data && data.getUTCMonth() === 11 && data.getUTCDate() >= 25) ||
        (data && data.getUTCMonth() === 0 && data.getUTCDate() <= 5))
      return 'Tempo do Natal';
    if (/^Epi/.test(chave) ||
        (data && data.getUTCMonth() === 0 && data.getUTCDate() >= 6 && data.getUTCDate() <= 13))
      return 'Tempo da Epifania';
    return null;
  }
  var CLASSES = { 1: 'I classe', 2: 'II classe', 3: 'III classe', 4: 'IV classe' };
  function resumoPortugues(folha) {
    if (!folha || !folha.escolhido) return { linha: '', avisos: (folha && folha.avisos) || [] };
    var pedacos = [folha.camada];
    var tempo = tempoPortugues(folha);
    if (tempo) pedacos.push(tempo);
    if (folha.escolhido.classe && CLASSES[folha.escolhido.classe])
      pedacos.push(CLASSES[folha.escolhido.classe]);
    if (folha.ordinario && folha.ordinario.numero)
      pedacos.push('Kyriale ' + folha.ordinario.numero +
        (folha.ordinario.nome ? ' (' + folha.ordinario.nome + ')' : ''));
    pedacos.push(folha.gloriaOmitido ? 'sem Glória' : 'com Glória');
    pedacos.push(folha.credo ? 'com Credo' : 'sem Credo');
    return { linha: pedacos.join(' · '), avisos: folha.avisos || [] };
  }

  var api = {
    montar: montar,
    linkPropers: linkPropers,
    resumoPortugues: resumoPortugues,
    tituloPortugues: tituloPortugues,
    traduzirTitulo: traduzirTitulo,
    candidatos: candidatos,
    dataDaChave: function (chave, ano) { return iso(dataDaChave(chave, ancoras(ano))); },
    pascoa: function (ano) { return iso(pascoa(ano)); },
    tempusDaData: function (dataISO) { return tempusDaData(parseISO(dataISO)); }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.FolhaDoDia = api;
})(typeof window !== 'undefined' ? window : globalThis);
