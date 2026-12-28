// liber-neumas.js — explicação do neuma ao tocar numa nota, DENTRO da
// Propers Tool do Chant Tools, usando o mecanismo que ela já tem: o
// clique em use[source-index] (que também abre a barra de ferramentas
// da nota em propers.js). Aqui só se acrescenta uma faixa discreta com
// o nome do neuma e como ele se canta (neumas.js). Nada é renderizado
// por este arquivo.
(function () {
  'use strict';
  if (!window.Neumas) return;

  var barra = null;
  function mostrar(html) {
    if (!barra) {
      barra = document.createElement('div');
      barra.id = 'neuma-info';
      barra.setAttribute('aria-live', 'polite');
      barra.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:1050;' +
        'padding:0.6em 1em;font-size:0.95em;background:rgba(127,127,127,0.18);' +
        'backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:none';
      document.body.appendChild(barra);
    }
    barra.innerHTML = html;
    barra.style.display = 'block';
  }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  }

  document.addEventListener('click', function (ev) {
    var alvo = ev.target.closest
      ? ev.target.closest('use[source-index], text[source-index]') : null;
    if (!alvo || !alvo.source || alvo.source.sourceIndex == null) return;
    var partEl = alvo.closest('[part]');
    var part = partEl && partEl.getAttribute('part');
    var prop = part && window.sel && sel[part];
    if (!prop || !prop.activeExsurge) return;
    var indice = prop.mapExsurgeToGabc
      ? prop.mapExsurgeToGabc(alvo.source.sourceIndex)
      : alvo.source.sourceIndex;
    var grupo = Neumas.grupoDoIndice(prop.activeExsurge, indice);
    if (!grupo) return;
    var partes = Neumas.classificarGrupo(grupo).map(function (c) {
      return '<strong>' + esc(c.nome) + ' —</strong> ' + esc(c.como);
    });
    var sinais = Neumas.sinaisDoGrupo(grupo);
    if (sinais.length) partes.push('Sinais aqui: ' + esc(sinais.join('; ')) + '.');
    if (partes.length) mostrar(partes.join('<br>'));
  });
})();
