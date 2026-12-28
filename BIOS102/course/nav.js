/* BIOS102 navbar: Weeks 1-11 on the first row; inside a week, Pre-Lab / In-Lab / Post-Lab on the second. */
(function () {
  window.WEEKS.sort(function (a, b) { return a.n - b.n; });
  var STAGE = { pre: ['Pre-Lab', '#a24b28'], in: ['In-Lab', '#1b4d3e'], post: ['Post-Lab', '#17241f'] };
  window.STAGES = STAGE;
  window.drawNav = function (week, stage) {
    var nav = document.querySelector('nav.nav');
    var h = '<div class="row"><a class="home" href="/BIOS102/">BIOS102</a>' + WEEKS.map(function (w) {
      return '<a class="wk' + (w.n === week ? ' here' : '') + '" href="/BIOS102/lab.html?w=' + w.n + '&s=pre"' + (w.n === week ? ' aria-current="page"' : '') + '>Week ' + w.n + '<small>' + w.short + '</small></a>';
    }).join('') + '</div>';
    if (week) {
      h += '<div class="row row2"><b>' + WEEKS[week - 1].title + '</b>' + Object.keys(STAGE).map(function (k) {
        return '<a class="' + (k === stage ? 'here' : '') + '" href="/BIOS102/lab.html?w=' + week + '&s=' + k + '">' + STAGE[k][0] + '</a>';
      }).join('') + '</div>';
      nav.style.setProperty('--stage', STAGE[stage][1]);
    }
    nav.innerHTML = h;
    var here = nav.querySelector('.wk.here');
    if (here) here.parentNode.scrollLeft = here.offsetLeft - 100;
  };
})();
