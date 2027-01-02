/* The student inside the cell, drawn in light. Semester 1: arriving at a door. Semester 5: listening to a patient.
   Units run from -1 to 1. draw(g, n, x, y, r, t): n is the semester, 1 to 8. */
(function () {
  'use strict';
  var SKIN = '#eafff7', MINT = '#2ceaa3', GOLD = '#ffd479', BLUE = '#7fd4ff', ROSE = '#ff8fa3';
  function stroke(g, colour, w, path) { g.strokeStyle = colour; g.lineWidth = w; g.shadowColor = colour; g.shadowBlur = 16; g.beginPath(); path(); g.stroke(); }
  function limb(g, colour, w, p) { stroke(g, colour, w, function () { g.moveTo(p[0], p[1]); if (p.length === 6) g.quadraticCurveTo(p[2], p[3], p[4], p[5]); else g.bezierCurveTo(p[2], p[3], p[4], p[5], p[6], p[7]); }); }
  function fill(g, colour, path) { g.fillStyle = colour; g.shadowColor = colour; g.shadowBlur = 16; g.beginPath(); path(); g.fill(); }
  function head(g, x, y, r) { var f = g.createRadialGradient(x - r * .35, y - r * .35, r * .1, x, y, r); f.addColorStop(0, '#fff'); f.addColorStop(1, '#6fe8c4'); fill(g, f, function () { g.arc(x, y, r, 0, 7); }); }
  function torso(g, top, hip, wTop, wHip, colour) {
    var f = g.createLinearGradient(top[0], top[1], hip[0], hip[1]); f.addColorStop(0, colour); f.addColorStop(1, 'rgba(30,150,120,.75)');
    fill(g, f, function () {
      g.moveTo(top[0] - wTop, top[1]); g.quadraticCurveTo(top[0], top[1] - .1, top[0] + wTop, top[1]);
      g.quadraticCurveTo(hip[0] + wHip * 1.5, (top[1] + hip[1]) / 2, hip[0] + wHip, hip[1]);
      g.quadraticCurveTo(hip[0], hip[1] + .06, hip[0] - wHip, hip[1]);
      g.quadraticCurveTo(hip[0] - wHip * 1.5, (top[1] + hip[1]) / 2, top[0] - wTop, top[1]);
    });
  }
  var FIG = {
    /* first step: a tall lit doorway, a backpack, head tipped up, one foot forward */
    1: function (g, t) {
      var glow = g.createLinearGradient(.2, 0, .85, 0); glow.addColorStop(0, 'rgba(255,212,121,.05)'); glow.addColorStop(.5, 'rgba(255,236,190,.55)'); glow.addColorStop(1, 'rgba(255,212,121,.12)');
      fill(g, glow, function () { g.moveTo(.24, .72); g.lineTo(.24, -.46); g.quadraticCurveTo(.52, -.86, .8, -.46); g.lineTo(.8, .72); });
      stroke(g, GOLD, .035, function () { g.moveTo(.24, .72); g.lineTo(.24, -.46); g.quadraticCurveTo(.52, -.86, .8, -.46); g.lineTo(.8, .72); });
      fill(g, 'rgba(255,212,121,.22)', function () { g.moveTo(.24, .72); g.lineTo(.8, .72); g.lineTo(.55, .9); g.lineTo(-.55, .9); });
      fill(g, BLUE, function () { g.ellipse(-.49, -.02, .13, .22, .12, 0, 7); });
      limb(g, MINT, .11, [-.3, .3, -.38, .52, -.44, .74]);
      limb(g, MINT, .11, [-.24, .3, -.1, .46, -.06, .73]);
      torso(g, [-.27, -.2], [-.28, .32], .15, .11, MINT);
      limb(g, BLUE, .04, [-.36, -.18, -.25, -.02, -.4, .16]);
      limb(g, SKIN, .07, [-.16, -.14, -.02, .06, -.03, .24]);
      head(g, -.22, -.42, .14);
      [0, 1, 2].forEach(function (i) { var a = (t * .35 + i / 3) % 1; g.globalAlpha = 1 - a; fill(g, GOLD, function () { g.arc(.5 - a * .45, -.15 + i * .24 - a * .2, .018, 0, 7); }); }); g.globalAlpha = 1;
    },
    /* listening: sitting level with a patient, stethoscope to their chest, the heartbeat showing */
    5: function (g, t) {
      stroke(g, 'rgba(127,212,255,.8)', .035, function () { g.moveTo(.72, .06); g.lineTo(.72, .6); g.lineTo(.3, .6); g.moveTo(.32, .6); g.lineTo(.3, .86); g.moveTo(.7, .6); g.lineTo(.72, .86); });
      limb(g, ROSE, .11, [.56, .5, .24, .46, .22, .84]);
      torso(g, [.52, -.02], [.56, .5], .15, .12, ROSE);
      limb(g, SKIN, .065, [.44, .06, .3, .3, .2, .34]);
      head(g, .5, -.24, .13);
      limb(g, MINT, .12, [-.5, .46, -.18, .44, -.2, .86]);
      torso(g, [-.38, -.1], [-.52, .48], .16, .12, MINT);
      limb(g, SKIN, .075, [-.3, -.02, -.08, .28, .14, .12, .4, .14]);
      head(g, -.28, -.34, .14);
      limb(g, GOLD, .026, [-.28, -.16, -.16, .36, .14, .34, .42, .14]);
      fill(g, GOLD, function () { g.arc(.43, .13, .045, 0, 7); });
      var beat = (t * 1.1) % 1;
      g.globalAlpha = 1 - beat; stroke(g, ROSE, .018, function () { g.arc(.44, .13, .06 + beat * .2, 0, 7); }); g.globalAlpha = 1;
      stroke(g, ROSE, .028, function () { [[-.62, -.72], [-.28, -.72], [-.2, -.82], [-.1, -.54], [.02, -.9], [.12, -.64], [.2, -.72], [.66, -.72]].forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); });
    }
  };
  window.NFIG = {
    has: function (n) { return !!FIG[n]; },
    draw: function (g, n, x, y, r, t) {
      if (!FIG[n]) return;
      g.save(); g.translate(x, y); g.scale(r, r); g.lineCap = 'round'; g.lineJoin = 'round'; g.globalCompositeOperation = 'source-over';
      FIG[n](g, t); g.restore(); g.shadowBlur = 0;
    }
  };
})();
