// neumas.js — classificador enxuto de neumas a partir do código GABC de um
// grupo (o conteúdo entre parênteses de uma sílaba), para explicar ao
// corista, ao toque, como aquele neuma se canta.
// Base: docs/gabc-e-neumas.md §7. Funciona no navegador (window.Neumas)
// e em Node (module.exports), para os testes.
(function (root) {
  'use strict';

  var NOMES_NOTA = ['dó', 'dó sustenido', 'ré', 'ré sustenido', 'mi', 'fá',
    'fá sustenido', 'sol', 'sol sustenido', 'lá', 'lá sustenido', 'si'];
  // exsurge usa inteiros MIDI-like com dó4 = 48.
  function nomeNota(pitchInt) {
    var pc = ((pitchInt % 12) + 12) % 12;
    var oitava = Math.floor(pitchInt / 12);
    return NOMES_NOTA[pc] + oitava;
  }

  // Extrai as notas (letras a-m/A-M) de um elemento GABC, ignorando claves,
  // barras, custos e sinais. Maiúscula = punctum inclinatum (losango).
  function notasDoElemento(elem) {
    var notas = [];
    var s = String(elem || '');
    for (var i = 0; i < s.length; i++) {
      var c = s[i];
      if (/[a-mA-M]/.test(c)) {
        // clave: c4, f3, cb3... — letra seguida de dígito não é nota
        if (/[cf]/i.test(c) && /[0-9]/.test(s[i + 1] || '')) continue;
        if (/[cf]/i.test(c) && s[i + 1] === 'b' && /[0-9]/.test(s[i + 2] || '')) continue;
        notas.push({ letra: c.toLowerCase(), inclinata: c === c.toUpperCase() });
      }
    }
    return notas;
  }

  function contorno(notas) {
    var dirs = [];
    for (var i = 1; i < notas.length; i++) {
      var d = notas[i].letra.charCodeAt(0) - notas[i - 1].letra.charCodeAt(0);
      dirs.push(d > 0 ? 1 : d < 0 ? -1 : 0);
    }
    return dirs;
  }

  var EXPLICACOES = {
    punctum: ['Punctum', 'Nota simples, valor normal da sílaba: nem acentuada, nem cortada.'],
    virga: ['Virga', 'Nota com haste: mesmo valor do punctum; a haste marca apoio dentro do grupo, não duração maior.'],
    inclinatum: ['Punctum inclinatum', 'Losango: nota de passagem, leve e ligada às vizinhas, sobretudo nas descidas.'],
    quilisma: ['Quilisma', 'Nota dentada, só em subida: leve e rápida; quem alonga é a nota anterior. Não é trinado.'],
    oriscus: ['Oriscus', 'Nota ondulada e leve, de chegada ou partida; a nota anterior alonga-se um pouco.'],
    stropha: ['Stropha', 'Repercussão leve da mesma nota, sem nota auxiliar; a última alonga um pouco.'],
    liquescente: ['Liquescente', 'Nota pequena que se funde na consoante seguinte (l, m, n, r): mais curta e suave, não se destaca.'],
    initio: ['Initio debilis', 'Começo fraco, quase uma apojatura da nota seguinte.'],
    podatus: ['Podatus (pes)', 'Duas notas subindo numa sílaba só: lê-se a de baixo primeiro.'],
    clivis: ['Clivis (flexa)', 'Duas notas descendo, da esquerda para a direita, sem rearticular a sílaba.'],
    epiphonus: ['Epiphonus', 'Podatus liquescente: a segunda nota funde-se na consoante seguinte.'],
    cephalicus: ['Cephalicus', 'Clivis liquescente: a segunda nota funde-se na consoante seguinte.'],
    bipunctum: ['Bipunctum', 'Duas notas no mesmo grau: repercutem-se, não se fundem numa só.'],
    torculus: ['Torculus', 'Sobe e desce numa sílaba: a nota do meio é o cume, sem acento brusco.'],
    porrectus: ['Porrectus', 'A haste oblíqua vale duas notas (topo e base); depois sobe à terceira. É o neuma que mais confunde.'],
    scandicus: ['Scandicus', 'Três notas subindo, em subida contínua numa sílaba.'],
    salicus: ['Salicus', 'Três notas subindo com apoio na do meio: a primeira é leve e lança para a segunda, que alonga.'],
    climacus: ['Climacus', 'Descida em losangos leves: a primeira nota apoia, as outras deslizam, contando cada uma.'],
    ancus: ['Ancus', 'Climacus liquescente: a descida funde-se na consoante seguinte.'],
    melisma: ['Melisma', 'Cadeia de neumas numa sílaba só: uma emissão contínua, sem rearticular a consoante.'],
    barra: ['Barra (divisio)', 'Respiração por graus: vírgula quase nada, ponto e vírgula pausa curta, dois pontos fim de frase, barra dupla fim do canto.'],
    custos: ['Custos (guia)', 'Não se canta: antecipa a altura da primeira nota da linha seguinte.'],
    clave: ['Clave', 'Marca onde fica o dó (clave de dó) ou o fá (clave de fá) na pauta.'],
    outro: ['Neuma', 'Grupo de notas de uma sílaba, cantado numa só emissão.']
  };

  // Classifica um elemento (trecho entre / ! ou espaço) ou um grupo inteiro.
  function classificarElemento(elem) {
    var s = String(elem || '').trim();
    if (!s) return null;
    if (/^[,;:]+$/.test(s) || s === '::') return chave('barra');
    if (/^[cf]b?[0-9]$/.test(s)) return chave('clave');
    var notas = notasDoElemento(s);
    if (!notas.length) return chave('outro');
    var dirs = contorno(notas);
    var temQuilisma = /w/.test(s);
    var temOriscus = /[oO]/.test(s.replace(/[a-m]/g, function (c) { return c === 'o' ? 'o' : ''; })) && /o/.test(s);
    var temStropha = /s/.test(s);
    var liquescente = /[~<>]/.test(s);
    var n = notas.length;

    if (n === 1) {
      if (temQuilisma) return chave('quilisma');
      if (/o/.test(s)) return chave('oriscus');
      if (temStropha) return chave('stropha');
      if (liquescente) return chave('liquescente');
      if (s[0] === '-') return chave('initio');
      if (/\+/.test(s)) return chave('custos');
      if (notas[0].inclinata) return chave('inclinatum');
      if (/[vV]/.test(s)) return chave('virga');
      return chave('punctum');
    }
    if (n === 2) {
      if (dirs[0] > 0) return chave(liquescente ? 'epiphonus' : 'podatus');
      if (dirs[0] < 0) return chave(liquescente ? 'cephalicus' : 'clivis');
      return chave(temStropha ? 'stropha' : 'bipunctum');
    }
    if (n === 3) {
      if (dirs[0] > 0 && dirs[1] < 0) return chave('torculus');
      if (dirs[0] < 0 && dirs[1] > 0) return chave('porrectus');
      if (dirs[0] > 0 && dirs[1] > 0) {
        // salicus: ictus ou oriscus na nota do meio
        var meio = s.split(/(?=[a-mA-M])/);
        return chave(/['oO]/.test(meio[1] || '') ? 'salicus' : 'scandicus');
      }
      if (dirs[0] < 0 && dirs[1] < 0) return chave(liquescente ? 'ancus' : 'climacus');
      if (dirs[0] === 0 && dirs[1] === 0) return chave(temStropha ? 'stropha' : 'bipunctum');
      return chave('melisma');
    }
    // 4+: compostos nomeados pelo contorno inicial, senão melisma
    if (dirs[0] < 0 && dirs[1] < 0 && notas.some(function (x) { return x.inclinata; }))
      return chave(liquescente ? 'ancus' : 'climacus');
    return chave('melisma');
  }
  function chave(k) {
    var e = EXPLICACOES[k] || EXPLICACOES.outro;
    return { tipo: k, nome: e[0], como: e[1] };
  }

  // Classifica o grupo inteiro de uma sílaba (pode ter vários elementos
  // separados por / ! ou espaço): devolve a lista, sem repetir vizinhos.
  function classificarGrupo(grupo) {
    var partes = String(grupo || '').split(/[\/!\s]+/).filter(Boolean);
    var resultado = [];
    partes.forEach(function (p) {
      var c = classificarElemento(p);
      if (c && (!resultado.length || resultado[resultado.length - 1].tipo !== c.tipo))
        resultado.push(c);
    });
    return resultado;
  }

  // Sinais presentes no grupo, para a explicação ao toque.
  function sinaisDoGrupo(grupo) {
    var s = String(grupo || '');
    var sinais = [];
    if (/'/.test(s)) sinais.push('ictus (′) — apoio do gesto, não acento');
    if (/_/.test(s)) sinais.push('episema horizontal — tenuto, leve alongamento');
    if (/\./.test(s.replace(/^[a-m]/, ''))) sinais.push('ponto de aumento — dobra a nota');
    if (/x/.test(s)) sinais.push('bemol');
    if (/y/.test(s)) sinais.push('natural');
    if (/w/.test(s)) sinais.push('quilisma — leve e rápido, alonga a nota anterior');
    if (/[~<>]/.test(s)) sinais.push('liquescência — funde-se na consoante seguinte');
    return sinais;
  }

  // Altura que a nota soa: altura escrita deslocada pela transposição
  // escolhida para o coro (nota inicial escolhida - nota inicial escrita).
  function notaTransposta(alturaEscrita, notaInicialEscrita, notaInicialEscolhida) {
    return alturaEscrita + (notaInicialEscolhida - notaInicialEscrita);
  }

  // Grupo GABC (conteúdo entre parênteses) ao qual pertence o índice
  // source-index de um elemento do SVG renderizado pelo exsurge.
  function grupoDoIndice(corpo, indice) {
    var s = String(corpo || '');
    var inicio = s.lastIndexOf('(', indice);
    var fim = s.indexOf(')', indice);
    if (inicio < 0 || fim < 0 || fim < inicio) return null;
    return s.slice(inicio + 1, fim);
  }

  var api = {
    nomeNota: nomeNota,
    notaTransposta: notaTransposta,
    grupoDoIndice: grupoDoIndice,
    classificarElemento: classificarElemento,
    classificarGrupo: classificarGrupo,
    sinaisDoGrupo: sinaisDoGrupo,
    notasDoElemento: notasDoElemento
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Neumas = api;
})(typeof window !== 'undefined' ? window : globalThis);
