/* Genus and species names are set in italics, on every BIOS102 page (gate.js loads this).
   Add a new organism to GENUS or EPITHET. Classes, phyla and common names stay upright. */
(function () {
  'use strict';
  var GENUS = 'Agaricus|Anabaena|Ancylostoma|Asterias|Aurelia|Azolla|Chlamydomonas|Clathrina|Colobonema|Cycas|Dermasterias|Dugesia|Echinococcus|Enterobius|Equisetum|Eudorina|Euglena|Euplectella|Eusthenopteron|Grantia|Hirudo|Homo|Hydra|Latimeria|Lilium|Limulus|Loligo|Lumbricus|Lycopodium|Marchantia|Metasequoia|Mnium|Nereis|Obelia|Oniscus|Oscillatoria|Paramecium|Peziza|Physalia|Pilobolus|Pinus|Plakinastrella|Plasmodium|Polytrichum|Praya|Psilotum|Pycnopodia|Rana|Scenedesmus|Scolopendra|Scypha|Selaginella|Spirogyra|Stomphia|Taenia|Tiktaalik|Trichinella|Trichuris|Trypanosoma|Volvox|Zamia';
  var EPITHET = 'asellus|aurita|bisporus|brucei|caudatum|chalumnae|clavatum|commune|cruzi|crystallinus|duodenale|elegans|falciparum|furfuracea|granulosus|knowlesi|lepidophylla|medicinalis|menadoensis|nudum|physalis|polymorpha|polyphemus|revoluta|roseae|sapiens|solium|spiralis|terrestris|trichiura|vermicularis|vivax|vulgaris';
  // a genus with its species, an initial with its species, or a name that can stand alone
  var NAME = new RegExp('\\b(?:(?:' + GENUS + ')(?:\\s+(?:' + EPITHET + '))?|[A-Z]\\.\\s+(?:' + EPITHET + ')|chalumnae|menadoensis)\\b', 'g');
  var SKIP = 'script,style,textarea,input,select,option,title,svg,i,em,sci-name,[contenteditable]';

  function mark(t) {
    var p = t.parentElement;
    if (!p || p.closest(SKIP)) return;
    var s = t.nodeValue, m, at = 0, out = document.createDocumentFragment();
    NAME.lastIndex = 0;
    while ((m = NAME.exec(s))) {
      if (m.index > at) out.appendChild(document.createTextNode(s.slice(at, m.index)));
      var n = document.createElement('sci-name'); n.style.fontStyle = 'italic'; n.textContent = m[0];
      out.appendChild(n); at = NAME.lastIndex;
    }
    if (!at) return;
    if (at < s.length) out.appendChild(document.createTextNode(s.slice(at)));
    // in a row of flexible boxes the pieces must stay one box, or the spaces between them are lost
    if (/flex|grid/.test(getComputedStyle(p).display)) { var one = document.createElement('span'); one.appendChild(out); out = one; }
    p.replaceChild(out, t);
  }
  function walk(e) {
    if (e.nodeType === 3) return mark(e);
    if (e.nodeType !== 1) return;
    var w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), list = [], t;
    while ((t = w.nextNode())) list.push(t);
    list.forEach(mark);
  }
  function start() {
    walk(document.body);
    new MutationObserver(function (l) {
      l.forEach(function (m) {
        if (m.type === 'characterData') { if (m.target.isConnected) mark(m.target); }
        else [].forEach.call(m.addedNodes, function (n) { if (n.isConnected) walk(n); });
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
