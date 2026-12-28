// A lab sketch pad for tablets, phones and computers.
// Pencil and crayon (stylus pressure, resting palm ignored), oval, arrow and bracket that ask for their
// label, typed labels, move, eraser, undo, redo and a full screen view.
// The drawing is kept as a list of things on a 600 x 360 sheet, so it looks the same on every screen.
// Use: const pad = SketchPad(document.getElementById('box'), { onChange });
//      pad.data() to save, pad.load(data, oldPicture) to bring back, pad.labels() and pad.has('bracket') to check.
(function () {
    const W = 600, H = 360;
    // The colors of each drawing, taken from the slide photo on its page or from the lab manual. Use: SketchPad(box, { colors: 'tongue' }).
    // Black is always first: outlines and names. In bench.js, bench4.js and bench5.js a drawing step says colors: 'tongue'.
    const SETS = {
        plain: [['#000000', 'Black'], ['#1b4d3e', 'Green'], ['#1F6FD1', 'Blue'], ['#6B4C9A', 'Purple'], ['#A4243B', 'Red'], ['#B07800', 'Gold'], ['#7A5230', 'Brown']],
        anabaena: [['#000000', 'Black'], ['#1F5A3D', 'Dark green'], ['#3E8E5A', 'Green'], ['#8CC49A', 'Light green'], ['#C9A15A', 'Tan'], ['#7A5A2E', 'Brown']],
        cheek: [['#000000', 'Black'], ['#3F2A85', 'Dark purple'], ['#725BA7', 'Purple'], ['#BFA3D6', 'Light purple'], ['#1F6FD1', 'Blue'], ['#8FBCEB', 'Light blue']],
        potato: [['#000000', 'Black'], ['#1B2A5E', 'Dark blue'], ['#5B1A8B', 'Purple'], ['#B190D0', 'Light purple'], ['#B87410', 'Amber'], ['#8A8A8A', 'Gray']],
        sunflower: [['#000000', 'Black'], ['#7D1226', 'Dark red'], ['#CF3B45', 'Red'], ['#2F6B47', 'Dark green'], ['#5DA67C', 'Green'], ['#A9D3B5', 'Light green']],
        pear: [['#000000', 'Black'], ['#6B3A2A', 'Dark brown'], ['#B5583F', 'Red brown'], ['#DEA486', 'Tan'], ['#828880', 'Gray']],
        tongue: [['#000000', 'Black'], ['#3D2270', 'Dark purple'], ['#7350B5', 'Purple'], ['#B79BE3', 'Light purple'], ['#8B5A3C', 'Brown'], ['#E3A0BE', 'Pink']],
        blood: [['#000000', 'Black'], ['#4B2A8A', 'Dark purple'], ['#8A6BB8', 'Purple'], ['#C05A7E', 'Dark pink'], ['#E8A9BD', 'Pink']],
        amino: [['#000000', 'Black'], ['#1F6FD1', 'Blue'], ['#C8202F', 'Red'], ['#8A8A8A', 'Gray'], ['#F2C200', 'Yellow']],
        adipose: [['#000000', 'Black'], ['#5A3E6B', 'Dark purple'], ['#B5628A', 'Dark pink'], ['#DFA3BF', 'Pink'], ['#E8CF6A', 'Pale yellow']],
        membrane: [['#000000', 'Black'], ['#8A8F98', 'Gray'], ['#D9942B', 'Gold'], ['#6B4C9A', 'Purple'], ['#1b4d3e', 'Green'], ['#1F6FD1', 'Blue'], ['#A4243B', 'Red']],
        redonion: [['#000000', 'Black'], ['#740D3A', 'Dark red'], ['#A9105F', 'Dark magenta'], ['#D7087F', 'Magenta'], ['#E97DB0', 'Pink'], ['#B07DB6', 'Light purple'], ['#B3C2AE', 'Pale gray green']],
        lily: [['#000000', 'Black'], ['#1B8273', 'Dark blue green'], ['#4FB8A6', 'Blue green'], ['#A8DCD3', 'Light blue green'], ['#7D4B86', 'Purple'], ['#343F4B', 'Dark gray']],
        hbond: [['#000000', 'Black'], ['#1F6FD1', 'Blue'], ['#C8202F', 'Red'], ['#8A8A8A', 'Gray']],
        fork: [['#000000', 'Black'], ['#1A7199', 'Dark blue'], ['#8FB4D6', 'Light blue'], ['#E2502E', 'Orange red'], ['#E0A83A', 'Gold']],
        tube: [['#000000', 'Black'], ['#1F5A2A', 'Dark green'], ['#4E9A3F', 'Green'], ['#A9D08E', 'Light green'], ['#9CC8E8', 'Light blue'], ['#9A9A9A', 'Gray']],
        chromosome: [['#000000', 'Black'], ['#3D2270', 'Dark purple'], ['#7350B5', 'Purple'], ['#B79BE3', 'Light purple'], ['#C8202F', 'Red'], ['#1F6FD1', 'Blue']],
        oniontip: [['#000000', 'Black'], ['#2B2F55', 'Dark blue'], ['#6A5A9E', 'Purple'], ['#B46A35', 'Orange brown'], ['#D9AE90', 'Tan'], ['#DDB4C4', 'Pink']],
        squash: [['#000000', 'Black'], ['#1D2F6F', 'Dark blue'], ['#3D68B8', 'Blue'], ['#A3C0E8', 'Light blue'], ['#6A4FA0', 'Purple'], ['#8A8A8A', 'Gray']],
        whitefish: [['#000000', 'Black'], ['#3A2460', 'Dark purple'], ['#8E6BB5', 'Purple'], ['#A5524C', 'Red brown'], ['#E09A6A', 'Orange'], ['#F0D27A', 'Yellow']],
        ascaris: [['#000000', 'Black'], ['#3D2256', 'Dark purple'], ['#7A5590', 'Purple'], ['#A05F80', 'Red purple'], ['#E4BFD2', 'Pink'], ['#8CCBDD', 'Light blue']],
        hydra: [['#000000', 'Black'], ['#1F3A1D', 'Dark green'], ['#5E7F45', 'Green'], ['#A2BE55', 'Light green'], ['#C8102E', 'Red'], ['#F3A6C8', 'Light pink']],
        anther: [['#000000', 'Black'], ['#22656B', 'Dark blue green'], ['#3F9AA0', 'Blue green'], ['#A5D0D0', 'Light blue green'], ['#7D3F5E', 'Red purple'], ['#E0B8BC', 'Pink']],
        testis: [['#000000', 'Black'], ['#4E3E2C', 'Dark brown'], ['#8A7355', 'Brown'], ['#C4AE8D', 'Tan'], ['#53508B', 'Dark purple'], ['#A99AC8', 'Light purple']],
        cycle: [['#000000', 'Black'], ['#35A9A4', 'Blue green'], ['#D98C7A', 'Pink'], ['#F2C230', 'Yellow'], ['#3E8E5A', 'Green'], ['#7A5230', 'Brown']],
        beads: [['#000000', 'Black'], ['#3F7FD6', 'Blue'], ['#F2C200', 'Yellow'], ['#D62F2F', 'Red'], ['#7568B5', 'Purple'], ['#F0A763', 'Orange']],
        punnett: [['#000000', 'Black'], ['#3F7FD6', 'Blue'], ['#D62F2F', 'Red'], ['#7350B5', 'Purple'], ['#8A8A8A', 'Gray']]
    };
    // a name in a pale color cannot be read on white: it is written in black
    const readable = hex => { const v = [1, 3, 5].map(i => parseInt(hex.substr(i, 2), 16) / 255).map(x => x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return 1.05 / (.2126 * v[0] + .7152 * v[1] + .0722 * v[2] + .05) >= 4.5 ? hex : '#000000'; };
    const TOOLS = [['pencil', '✏️ Pencil'], ['crayon', '🖍️ Crayon'], ['oval', '⬭ Oval'], ['arrow', '➔ Arrow'], ['bracket', '⎴ Bracket'], ['label', 'Aa Label'], ['move', '✥ Move'], ['eraser', '⌫ Eraser']];
    const HINTS = {
        pencil: 'Draw what you see. Use clean, single lines.',
        crayon: 'Color in with light strokes.',
        oval: 'Drag corner to corner to make a cell shape.',
        arrow: 'Start ON the part. Drag out to empty space. Then type its name.',
        bracket: 'Drag from one end to the other. Then type the name.',
        label: 'Tap the picture, type the name, press Enter. Tap a name to change it.',
        move: 'Drag any line, shape or name to a new place.',
        eraser: 'Tap or rub across anything to remove it.'
    };
    const TWO_POINT = ['oval', 'arrow', 'bracket'];
    const css = `.sp{margin:4px 0}
.sp-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 6px}
.sp .sp-bar button{min-height:44px!important;margin:0!important;padding:4px 10px!important;border:2px solid #1b4d3e!important;border-radius:8px;background:#fff;color:#000;font:inherit;font-weight:600;cursor:pointer}
.sp .sp-bar button[aria-pressed="true"]{background:#1b4d3e;color:#fff}
.sp .sp-bar button:disabled{border-color:#8a8a8a!important;cursor:default;text-decoration:line-through}
.sp .sp-bar button.sp-color{width:44px;height:44px;padding:0!important;border-radius:50%;border-color:#CCC!important}
.sp .sp-bar button.sp-any{background:radial-gradient(#fff 0 32%,transparent 34%),conic-gradient(#e6194b,#f58231,#ffe119,#3cb44b,#42d4f4,#4363d8,#911eb4,#f032e6,#e6194b);color:#000;font-weight:700;font-size:1.1rem;line-height:1;border-color:#000!important}
.sp-picker{position:fixed!important;opacity:0!important;pointer-events:none;margin:0!important;padding:0!important;border:0!important;width:44px!important;height:44px!important}
.sp .sp-bar button.sp-color[aria-pressed="true"]{background-clip:border-box;border:3px solid #000!important;box-shadow:inset 0 0 0 3px #fff}
.sp-gap{width:8px}
.sp .sp-hint{margin:0 0 4px;font-weight:600}
.sp-sheet{position:relative;max-width:900px}
.sp-sheet canvas{display:block;width:100%;aspect-ratio:${W}/${H};background:#fff;border:2px solid #6b8f7a;border-radius:6px;touch-action:none;cursor:crosshair;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.sp-sheet input{position:absolute;width:13em!important;max-width:80%;margin:0!important;padding:4px 6px!important;border:2px solid #1b4d3e!important;border-radius:4px;font-size:16px!important;background:#fff;color:#000}
.sp.big{position:fixed;inset:0;z-index:2000;background:#EFECE2;margin:0;padding:8px;overflow:auto}
.sp.big .sp-sheet{max-width:min(100%, calc((100vh - 190px) * ${W / H}));margin:0 auto}
html.sp-open{overflow:hidden}
@media print{.sp-bar,.sp-hint{display:none}}
/* the pad with its tools, labels and button beside it: SketchPad.beside(host, box) */
.padbig{display:none}
html body .sp-beside:not([hidden]){display:block;position:relative;box-sizing:border-box}
html body .sp-beside .sk-pad,html body .sp-beside .sp:not(.big){position:static}
html body .sp-wide{padding-left:calc(var(--padl) + var(--pad) + 16px)!important;min-height:var(--tall)}
html body .sp-wide .sp:not(.big){margin:0}
html body .sp-wide .sp:not(.big)>.sp-sheet{position:absolute;left:var(--padl);top:var(--padt);width:var(--pad);max-width:none;margin:0}
html body .sp-wide .sp-under{position:absolute;left:var(--padl);width:var(--pad);max-width:none;box-sizing:border-box;margin:0!important}
html body .sp-wide .sp:not(.big) .sp-bar{gap:5px}
html body .sp-wide .sp:not(.big) .sp-bar button:not(.sp-color){padding:4px 7px!important}
html body .sp-wide .sp:not(.big) .sp-gap{display:none}
html body .sk.sp-wide>div:last-child{display:flex;flex-wrap:wrap;gap:0 20px;align-content:start}
html body .sk.sp-wide>div:last-child>:not(.tick){flex:0 0 100%;box-sizing:border-box}
html body .sk.sp-wide>div:last-child>.tiny{order:2}
html body .sk.sp-wide .tick{padding:2px 0;margin:0}
html body .sk.sp-wide .q{margin:4px 0}
/* finished questions stand in one row, so the pad starts higher */
html body .seq:has(>.now .sp-wide){display:flex;flex-wrap:wrap;gap:0 14px}
html body .seq:has(>.now .sp-wide)>.now{flex:0 0 100%;min-width:0;box-sizing:border-box}
html body .seq:has(>.now .sp-wide)>.done{flex:0 0 auto}
html body .seq:has(>.now .sp-wide)>.done button{width:auto}
/* a short laptop screen with a mouse: smaller tools, so the button stays on the screen */
@media (max-height:740px) and (pointer:fine){
html body .sp-wide .sp:not(.big) .sp-bar{margin-bottom:4px}
html body .sp-wide .sp:not(.big) .sp-bar button{min-height:34px!important;padding-block:1px!important}
html body .sp-wide .sp:not(.big) .sp-bar button.sp-color{width:34px;height:34px}
html body .sp-wide .tick{min-height:34px}html body .sp-wide [data-ok5]{margin-top:2px}}
/* a phone: one big button opens the pad on the full screen; the small sheet only shows the drawing */
html body .sp-phone .padbig{display:block;width:100%;min-height:48px;margin:4px 0 8px;padding:8px 14px;border:0;border-radius:10px;background:#1b4d3e;color:#fff;font:inherit;font-weight:700;cursor:pointer}
html body .sp-phone .sp:not(.big)>.sp-bar,html body .sp-phone .sp:not(.big)>.sp-hint{display:none}
html body .sp-phone .sp:not(.big) .sp-sheet{max-width:900px;cursor:pointer}
html body .sp-phone .sp:not(.big) canvas{pointer-events:none;touch-action:auto}
html body .sp-phone .sp.big .sp-bar{flex-wrap:nowrap;overflow-x:auto}
html body .sp-phone .sp.big .sp-bar button{flex:none;white-space:nowrap}
html body .sp-phone .sp.big .sp-any{position:sticky;left:0;right:0;z-index:1}
html body .sp-phone .sp.big [data-act="big"]{order:-1;background:#1b4d3e;color:#fff}
html body .sp-phone .sp.big .sp-sheet{max-width:min(100%,calc((100vh - 130px)*5/3));max-width:min(100%,calc((100dvh - 130px)*5/3))}
@media (orientation:portrait){html body .sp-phone .sp.big::after{content:'Turn it sideways for a bigger sheet.';display:block;margin-top:8px;color:#000}}
@media (orientation:landscape){html body .sp-phone .sp.big .sp-hint{display:none}}
@media print{html body .padbig{display:none!important}html body .sp-wide{padding-left:0!important;min-height:0}html body .sp-wide .sp-sheet,html body .sp-wide .sp-under{position:static!important;width:auto!important}}`;

    window.SketchPad = function (box, opts) {
        const onChange = (opts && opts.onChange) || function () {};
        const want = opts && opts.colors, COLORS = Array.isArray(want) ? want : SETS[want] || SETS.plain;
        let items = [], base = null, past = [], future = [], tool = 'pencil', color = COLORS[0][0];
        let picks = [];   // the student's own colors, the last three
        let live = null, typing = null, drag = null, pointer = null, penSeen = false;

        document.head.insertAdjacentHTML('beforeend', '<style>' + css + '</style>');
        box.classList.add('sp');
        const button = t => `<button type="button" data-tool="${t[0]}">${t[1]}</button>`;
        box.innerHTML = '<div class="sp-bar" role="group" aria-label="Drawing tools">' + TOOLS.map(button).join('') + '</div>' +
            '<div class="sp-bar" role="group" aria-label="Colors and actions">' +
            COLORS.map(c => `<button type="button" class="sp-color color-btn" data-color="${c[0]}" style="background-color:${c[0]}" aria-label="${c[1]}" title="${c[1]}"></button>`).join('') +
            '<span class="sp-mine" style="display:contents"></span><button type="button" class="sp-color sp-any" data-act="pick" aria-label="Pick any color" title="Pick any color">+</button>' +
            '<span class="sp-gap"></span><button type="button" data-act="undo">↶ Undo</button><button type="button" data-act="redo">↷ Redo</button>' +
            '<button type="button" data-act="clear" id="clearCanvas">Clear</button><button type="button" data-act="big">⛶ Full screen</button></div>' +
            '<p class="sp-hint" role="status"></p>' +
            `<div class="sp-sheet"><canvas id="sketchCanvas" aria-label="Your sketch"></canvas></div>`;
        const canvas = box.querySelector('canvas'), ctx = canvas.getContext('2d'), sheet = box.querySelector('.sp-sheet');
        const baseImg = new Image();
        baseImg.onload = () => draw();

        const shown = () => canvas.clientWidth || W;
        // words stay at least 16px on the screen, however small the sheet is shown
        const fontSize = () => Math.max(16, 16 * W / shown());
        const font = () => `600 ${fontSize()}px system-ui, sans-serif`;
        function labelBox(c, it) {
            c.font = font();
            const w = c.measureText(it.text).width, h = fontSize() * 1.3;
            return { x: Math.max(2, Math.min(it.x, W - w - 2)), y: Math.max(h / 2, Math.min(it.y, H - h / 2)), w, h };
        }

        // a smooth line through the points
        function curve(c, pts, dx, dy) {
            c.beginPath();
            c.moveTo(pts[0][0] + dx, pts[0][1] + dy);
            for (let i = 1; i < pts.length - 1; i++)
                c.quadraticCurveTo(pts[i][0] + dx, pts[i][1] + dy, (pts[i][0] + pts[i + 1][0]) / 2 + dx, (pts[i][1] + pts[i + 1][1]) / 2 + dy);
            const last = pts[pts.length - 1];
            c.lineTo(last[0] + dx + .1, last[1] + dy);
            c.stroke();
        }
        const line = (c, pts) => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(p => c.lineTo(p[0], p[1])); c.stroke(); };
        function paint(c, it) {
            c.strokeStyle = c.fillStyle = it.color;
            c.lineCap = c.lineJoin = 'round';
            c.globalAlpha = 1;
            c.lineWidth = 2.5;
            if (it.type === 'pencil') {
                if (it.pts.length > 1 && it.pts[0].length > 2) {   // a stylus: press harder, darker and wider
                    for (let i = 1; i < it.pts.length; i++) { c.lineWidth = 1 + 4 * it.pts[i][2]; line(c, [it.pts[i - 1], it.pts[i]]); }
                } else curve(c, it.pts, 0, 0);
            } else if (it.type === 'crayon') {   // a few faint strokes side by side look waxy
                c.globalAlpha = .42; c.lineWidth = 6;
                [[0, 0], [3, 2], [-3, 1], [1, -3], [-1, 3]].forEach(o => curve(c, it.pts, o[0], o[1]));
                c.globalAlpha = 1;
            } else if (it.type === 'label') {
                const b = labelBox(c, it);
                c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(b.x - 2, b.y - b.h / 2, b.w + 4, b.h);
                c.fillStyle = it.color; c.textBaseline = 'middle'; c.fillText(it.text, b.x, b.y);
            } else {
                const [a, b] = it.pts;
                if (it.type === 'oval') {
                    c.beginPath();
                    c.ellipse((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.abs(b[0] - a[0]) / 2, Math.abs(b[1] - a[1]) / 2, 0, 0, Math.PI * 2);
                    c.stroke();
                } else if (it.type === 'arrow') {   // the head is at a, on the part
                    const ang = Math.atan2(a[1] - b[1], a[0] - b[0]);
                    line(c, [a, b]);
                    line(c, [[a[0] - 14 * Math.cos(ang - .45), a[1] - 14 * Math.sin(ang - .45)], a, [a[0] - 14 * Math.cos(ang + .45), a[1] - 14 * Math.sin(ang + .45)]]);
                } else {   // bracket: a bar with a short leg at each end
                    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = -Math.sin(ang) * 12, ny = Math.cos(ang) * 12;
                    line(c, [[a[0] + nx, a[1] + ny], a, b, [b[0] + nx, b[1] + ny]]);
                }
            }
        }
        function render(c) {
            c.globalAlpha = 1;
            c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
            if (base && baseImg.complete && baseImg.naturalWidth) c.drawImage(baseImg, 0, 0, W, H);
            items.forEach(it => paint(c, it));
        }
        function draw() {
            const dpr = window.devicePixelRatio || 1, w = Math.round(shown() * dpr), h = Math.round(w * H / W);
            if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }   // sharp on any screen
            ctx.setTransform(w / W, 0, 0, h / H, 0, 0);
            render(ctx);
            if (live) paint(ctx, live);
        }
        const known = v => (COLORS.find(c => c[0].toLowerCase() === v.toLowerCase()) || [])[0] || picks.find(c => c === v.toLowerCase());
        function mine() {
            box.querySelector('.sp-mine').innerHTML = picks.map((c, i) => `<button type="button" class="sp-color" data-color="${c}" style="background-color:${c}" aria-label="My color ${i + 1}" title="My color ${i + 1}"></button>`).join('');
        }
        // The device's own color picker, beside the set colors (Stephen, 12/28/2026). Its input stands outside the page's form fields, so no page saves it.
        function pickColor(b) {
            document.querySelectorAll('.sp-picker').forEach(e => e.remove());
            const el = document.createElement('input'), r = b.getBoundingClientRect();
            let added = null;   // moving through the picker changes one circle, it does not add many
            el.type = 'color'; el.className = 'sp-picker'; el.value = color.toLowerCase(); el.tabIndex = -1; el.setAttribute('aria-label', 'Pick any color');
            el.style.left = r.left + 'px'; el.style.top = r.top + 'px';
            const take = e => {
                e.stopPropagation();
                const v = el.value.toLowerCase();
                if (added && added !== v) { picks = picks.filter(c => c !== added); added = null; }
                if (!known(v)) { picks.push(v); added = v; if (picks.length > 3) picks.shift(); }
                color = known(v);
                if (tool === 'eraser' || tool === 'move') tool = 'pencil';
                mine(); mark();
            };
            el.addEventListener('input', take);
            el.addEventListener('change', take);
            document.body.appendChild(el);
            try { el.showPicker(); } catch (err) { el.click(); }
        }
        function mark() {
            box.querySelectorAll('[data-tool]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tool === tool));
            box.querySelectorAll('[data-color]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.color === color); b.classList.toggle('active', b.dataset.color === color); });
            box.querySelector('[data-act="undo"]').disabled = !past.length;
            box.querySelector('[data-act="redo"]').disabled = !future.length;
            box.querySelector('.sp-hint').textContent = HINTS[tool] + (tool === 'move' || tool === 'eraser' ? '' : ' Color: ' + (COLORS.find(c => c[0] === color) || [0, 'yours'])[1] + '.');
        }
        const snap = () => ({ items: JSON.parse(JSON.stringify(items)), base });
        const keep = before => { past.push(before || snap()); if (past.length > 60) past.shift(); future = []; };
        const changed = () => { draw(); mark(); onChange(); };
        function step(from, to) {
            if (!from.length) return;
            to.push(snap());
            const was = from.pop();
            items = was.items; base = was.base;
            if (base) baseImg.src = base;
            changed();
        }

        const at = e => {
            const r = canvas.getBoundingClientRect(), edge = canvas.clientLeft;
            return [Math.round((e.clientX - r.left - edge) * W / canvas.clientWidth), Math.round((e.clientY - r.top - edge) * H / canvas.clientHeight)];
        };
        const stroke = e => e.pointerType === 'pen' && e.pressure ? [...at(e), Math.round(e.pressure * 100) / 100] : at(e);
        function near(p, a, b) {   // how far a point is from the line a to b
            const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)));
            return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
        }
        function touches(it, p) {
            const reach = 14 * Math.max(1, W / shown() * .8);
            if (it.type === 'label') { const b = labelBox(ctx, it); return p[0] >= b.x - 6 && p[0] <= b.x + b.w + 6 && Math.abs(p[1] - b.y) <= b.h / 2 + 6; }
            if (it.type === 'oval') {
                const [a, b] = it.pts, rx = Math.abs(b[0] - a[0]) / 2 || 1, ry = Math.abs(b[1] - a[1]) / 2 || 1;
                return Math.abs(Math.hypot((p[0] - (a[0] + b[0]) / 2) / rx, (p[1] - (a[1] + b[1]) / 2) / ry) - 1) * Math.min(rx, ry) <= reach;
            }
            return it.pts.some((q, k) => near(p, q, it.pts[k + 1] || q) <= reach);
        }
        const hit = p => { for (let i = items.length - 1; i >= 0; i--) if (touches(items[i], p)) return i; return -1; };

        function closeInput(save) {
            if (!typing) return;
            const { el, p, old, ink } = typing, text = el.value.trim();
            typing = null;
            el.remove();
            if (!save || text === (old ? old.text : '')) return draw();
            keep();
            if (old) { if (text) old.text = text; else items.splice(items.indexOf(old), 1); }
            else items.push({ type: 'label', x: p[0], y: p[1], text, color: ink });
            changed();
        }
        function openInput(p, old) {
            const el = document.createElement('input');
            el.type = 'text'; el.maxLength = 40; el.setAttribute('aria-label', 'Name this part'); el.placeholder = 'Name this part'; el.value = old ? old.text : '';
            el.autocapitalize = 'off';
            sheet.appendChild(el);
            const k = canvas.clientWidth / W;
            el.style.left = Math.max(0, Math.min(p[0] * k, canvas.clientWidth - el.offsetWidth)) + 'px';
            el.style.top = Math.max(0, Math.min(p[1] * k - el.offsetHeight / 2, canvas.clientHeight - el.offsetHeight)) + 'px';
            typing = { el, p, old, ink: readable(color) };
            el.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); closeInput(true); } if (e.key === 'Escape') { e.stopPropagation(); closeInput(false); } });
            el.addEventListener('blur', () => closeInput(true));
            el.addEventListener('input', e => e.stopPropagation());
            el.focus();
        }
        function erase(p) {
            const i = hit(p);
            if (i < 0) return;
            if (!drag.saved) { keep(); drag.saved = true; }
            items.splice(i, 1);
            changed();
        }

        canvas.addEventListener('pointerdown', e => {
            if (e.pointerType === 'pen') penSeen = true;
            // with a stylus in use, a hand resting on the screen draws nothing
            if ((penSeen && e.pointerType === 'touch') || pointer !== null) return;
            if (typing) { e.preventDefault(); return closeInput(true); }
            if (tool === 'label') return;   // opens on the click, so the tablet keyboard comes up
            e.preventDefault();
            pointer = e.pointerId;
            try { canvas.setPointerCapture(pointer); } catch (err) { /* the stroke still works */ }
            const p = at(e);
            if (tool === 'eraser') { drag = {}; erase(p); }
            else if (tool === 'move') { const i = hit(p); if (i >= 0) drag = { it: items[i], from: p, before: snap(), was: JSON.parse(JSON.stringify(items[i])) }; }
            else { live = { type: tool, color, pts: TWO_POINT.includes(tool) ? [p, p] : [stroke(e)] }; draw(); }
        });
        canvas.addEventListener('pointermove', e => {
            if (e.pointerId !== pointer) return;
            if (live) {
                if (TWO_POINT.includes(live.type)) live.pts[1] = at(e);
                else (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach(m => live.pts.push(stroke(m)));
                draw();
            } else if (drag && tool === 'eraser') erase(at(e));
            else if (drag) {
                const p = at(e), dx = p[0] - drag.from[0], dy = p[1] - drag.from[1];
                drag.moved = drag.moved || Math.hypot(dx, dy) > 3;
                if (!drag.moved) return;
                if (drag.it.type === 'label') { drag.it.x = drag.was.x + dx; drag.it.y = drag.was.y + dy; }
                else drag.it.pts = drag.was.pts.map(q => [q[0] + dx, q[1] + dy, ...q.slice(2)]);
                draw();
            }
        });
        const end = e => {
            if (e.pointerId !== pointer) return;
            pointer = null;
            if (drag && drag.moved) { keep(drag.before); changed(); }
            drag = null;
            if (!live) return;
            const it = live;
            live = null;
            const two = TWO_POINT.includes(it.type);
            if (two && Math.hypot(it.pts[1][0] - it.pts[0][0], it.pts[1][1] - it.pts[0][1]) < 15) return draw();
            keep(); items.push(it); changed();
            // an arrow or bracket asks for its name right away
            if (e.type === 'pointerup' && it.type === 'arrow') openInput(it.pts[1]);
            if (e.type === 'pointerup' && it.type === 'bracket') openInput([(it.pts[0][0] + it.pts[1][0]) / 2 - 40, (it.pts[0][1] + it.pts[1][1]) / 2 - fontSize() * 1.2]);
        };
        canvas.addEventListener('pointerup', end);
        canvas.addEventListener('pointercancel', end);
        canvas.addEventListener('click', e => {
            if (tool !== 'label' || typing) return;
            const p = at(e), i = hit(p), old = i >= 0 && items[i].type === 'label' ? items[i] : null;
            openInput(old ? [old.x, old.y] : p, old);
        });

        function full(on) {
            box.classList.toggle('big', on);
            document.documentElement.classList.toggle('sp-open', on);
            box.querySelector('[data-act="big"]').textContent = on ? '✓ Done' : '⛶ Full screen';
            draw();
        }
        // A finger or stylus acts when it lifts: right after a quick stroke the browser can swallow the click
        let lifted = null;
        box.addEventListener('pointerup', e => {
            const b = e.target.closest('.sp-bar button');
            if (!b || e.pointerType === 'mouse' || b.disabled || b.dataset.act === 'pick') return;   // the color picker opens on the click
            lifted = { b, at: Date.now() };
            press(b);
        });
        box.addEventListener('click', e => {
            const b = e.target.closest('button');
            if (!b) return;
            if (lifted && lifted.b === b && Date.now() - lifted.at < 700) { lifted = null; return; }
            press(b);
        });
        function press(b) {
            closeInput(true);
            const d = b.dataset;
            if (d.tool) tool = d.tool;
            if (d.color) { color = d.color; if (tool === 'eraser' || tool === 'move') tool = 'pencil'; }
            if (d.act === 'undo') step(past, future);
            if (d.act === 'redo') step(future, past);
            if (d.act === 'clear' && (items.length || base)) { keep(); items = []; base = null; changed(); }   // Undo brings it back
            if (d.act === 'pick') pickColor(b);
            if (d.act === 'big') full(!box.classList.contains('big'));
            mark();
        }
        document.addEventListener('keydown', e => { if (e.key === 'Escape' && box.classList.contains('big')) full(false); });
        window.addEventListener('beforeprint', () => full(false));
        window.addEventListener('resize', draw);
        if (window.ResizeObserver) new ResizeObserver(draw).observe(canvas);
        mark(); draw();

        return {
            data: () => ({ items, base }),
            load(data, oldPicture) {
                items = (data && data.items) || [];
                base = data ? data.base : oldPicture || null;   // a sketch saved before these tools stays as the background
                if (base) baseImg.src = base;
                items.forEach(i => { if (i.color && !known(i.color)) picks.push(i.color.toLowerCase()); });   // own colors of a saved drawing
                picks = picks.slice(-3); mine(); mark();
                draw();
            },
            labels: () => items.filter(i => i.type === 'label').map(i => i.text),
            has: type => items.some(i => i.type === type),
            // a photo as the background (null takes it away). same: the photo already there, only turned or bigger, so Undo skips it
            photo(src, same) {
                if (!same) { keep(); if (src) tool = 'arrow'; }
                base = src;
                if (base) baseImg.src = base;
                changed();
            },
            ready: () => base ? baseImg.decode().catch(() => {}) : Promise.resolve(),   // before picture(), when there is a background
            picture(k = 1) {
                const c = document.createElement('canvas');
                c.width = W * k; c.height = H * k;
                c.getContext('2d').scale(k, k);
                render(c.getContext('2d'));
                return c.toDataURL();
            }
        };
    };
    window.SketchPad.SETS = SETS;

    // The pad with its tools, labels and button beside it (Stephen, 12/27/2026). host: the block that holds the pad (d) and everything that belongs to it.
    // Computer: the pad on the left, as high as the screen allows; the rest of the host on the right; its first quotes, or .sp-under, under the pad.
    // Phone: one big button opens the pad on the full screen. Call it again each time the pad is put into a new host.
    window.SketchPad.beside = function (host, d) {
        if (!host || !d || !host.contains(d)) return;
        const sheet = d.querySelector('.sp-sheet'), big = d.querySelector('[data-act="big"]');
        host.classList.add('sp-beside');
        let b = [...d.parentNode.children].find(e => e.classList.contains('padbig'));
        if (!b) {
            b = document.createElement('button');
            b.type = 'button'; b.className = 'padbig'; b.textContent = '✏️ Draw on the full screen';
            b.addEventListener('click', () => big.click());
            d.parentNode.insertBefore(b, d);
        }
        if (!d.taps) { d.taps = 1; sheet.addEventListener('click', () => { if (d.closest('.sp-phone') && !d.classList.contains('big')) big.click(); }); }
        const first = host.firstElementChild, under = [...host.querySelectorAll('.sp-under')];
        if (!under.length && host.classList.contains('sk') && first && !first.contains(d)) [...first.children].forEach(e => { if (e.classList.contains('quote')) { e.classList.add('sp-under'); under.push(e); } });
        let seen = '';
        function size() {
            if (!host.isConnected) { window.removeEventListener('resize', size); if (eye) eye.disconnect(); return; }
            if (d.classList.contains('big') || !host.clientWidth) return;
            if (b.nextElementSibling !== d && b.parentNode === d.parentNode) d.parentNode.insertBefore(b, d);   // after "Draw here / On paper"
            const off = getComputedStyle(d).display === 'none', phone = window.innerWidth < 900, box = getComputedStyle(host);
            const wide = !off && !phone && host.clientWidth >= 800;
            host.classList.toggle('sp-phone', !off && phone);
            if (!wide) { host.classList.remove('sp-wide'); under.forEach(e => { e.style.top = ''; }); return; }
            const padl = parseFloat(box.paddingRight) || 0, padt = parseFloat(box.paddingTop) || 0, nav = document.querySelector('nav.bios-nav');
            let top = host.getBoundingClientRect().top + window.scrollY + padt;
            if (top > window.innerHeight * .5) top = (nav ? nav.offsetHeight : 60) + padt + 40;   // far down a long page: the student scrolls to it
            const w = Math.floor(Math.max(480, Math.min(900, (window.innerHeight - top - 24) * W / H, host.clientWidth - 2 * padl - 446)));
            host.style.setProperty('--padl', padl + 'px'); host.style.setProperty('--padt', padt + 'px'); host.style.setProperty('--pad', w + 'px');
            host.classList.add('sp-wide');
            // many labels: a smaller pad gives them two columns, so the button stays on the screen
            const last = [...host.querySelectorAll('.tick, .need-list, [data-ok5], .go')].filter(e => e.offsetParent), low = () => Math.max(0, ...last.map(e => e.getBoundingClientRect().bottom)) - host.getBoundingClientRect().top + top - padt;
            for (let v = w; low() > window.innerHeight && v > 520;) { v = Math.max(520, v - 40); host.style.setProperty('--pad', v + 'px'); }
            let y = padt + sheet.offsetHeight;
            under.forEach(e => { e.style.top = y + 6 + 'px'; y += 6 + e.offsetHeight; });
            const now = Math.ceil(y + (parseFloat(box.paddingBottom) || 0)) + 'px';
            if (now !== seen) { seen = now; host.style.setProperty('--tall', now); }
        }
        const eye = window.ResizeObserver ? new ResizeObserver(() => requestAnimationFrame(size)) : null;
        if (eye) { eye.observe(host); eye.observe(d); eye.observe(document.body); }   // the body too: the top bar can come later and move everything down
        window.addEventListener('resize', size);
        size(); setTimeout(size, 0);
    };
})();
