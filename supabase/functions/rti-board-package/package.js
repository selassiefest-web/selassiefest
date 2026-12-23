// Builds the agreement package: the agreement typeset from line markup, then the
// certificate PDF's own pages. Holds no names or terms; those come from private files.
//
// Markup, one paragraph per line: "^ " centred bold, "## " heading, "- " bullet,
// "| label | value" table row, "@@page" page break, anything else body text.
// Every blank (four or more underscores) is shaded so it is easy to spot.
export async function buildPackage(lib, markup, coiBytes) {
  const { PDFDocument, StandardFonts, rgb } = lib;
  const doc = await PDFDocument.create();
  const regular = await doc.embedFont(StandardFonts.TimesRoman);
  const bold = await doc.embedFont(StandardFonts.TimesRomanBold);
  const W = 612, H = 792, M = 64, SIZE = 11, LEAD = 15;
  const ink = rgb(0.08, 0.08, 0.1), grey = rgb(0.4, 0.4, 0.45), shade = rgb(1, 0.91, 0.55);
  let page, y;
  const newPage = () => { page = doc.addPage([W, H]); y = H - M; };
  const need = (h) => { if (y - h < M) newPage(); };
  const wrap = (text, font, width) => {
    const out = [];
    let line = "";
    for (const word of text.split(/\s+/).filter(Boolean)) {
      const next = line ? line + " " + word : word;
      if (line && font.widthOfTextAtSize(next, SIZE) > width) { out.push(line); line = word; }
      else line = next;
    }
    if (line) out.push(line);
    return out;
  };
  const draw = (text, x, font) => {
    for (const m of text.matchAll(/_{4,}/g)) {
      page.drawRectangle({ x: x + font.widthOfTextAtSize(text.slice(0, m.index), SIZE), y: y - 4, width: font.widthOfTextAtSize(m[0], SIZE), height: LEAD, color: shade });
    }
    page.drawText(text, { x, y, size: SIZE, font, color: ink });
  };

  newPage();
  for (const raw of markup.split(/\r?\n/)) {
    if (!raw.trim()) continue;
    if (raw === "@@page") { newPage(); continue; }
    if (raw.startsWith("| ")) {
      const [label, ...rest] = raw.slice(2).split(" | ");
      const a = wrap(label, bold, 118), b = wrap(rest.join(" | "), regular, W - 2 * M - 130);
      const n = Math.max(a.length, b.length);
      need(n * LEAD + 6);
      for (let i = 0; i < n; i++) { if (a[i]) draw(a[i], M, bold); if (b[i]) draw(b[i], M + 130, regular); y -= LEAD; }
      y -= 4;
      continue;
    }
    const centred = raw.startsWith("^ "), head = raw.startsWith("## "), bullet = raw.startsWith("- ");
    const text = raw.replace(/^(\^ |## |- )/, "");
    const font = centred || head ? bold : regular;
    const indent = bullet ? 18 : 0;
    // Keep a heading with what follows it, and the whole signature block on one page.
    if (head) { need(text === "Signatures" ? 280 : LEAD * 4); y -= 6; }
    wrap(text, font, W - 2 * M - indent).forEach((line, i) => {
      need(LEAD);
      if (bullet && i === 0) draw("\u2022", M + 4, regular);
      const x = centred ? (W - font.widthOfTextAtSize(line, SIZE)) / 2 : M + indent;
      draw(line, x, font);
      y -= LEAD;
    });
    y -= /^(By|Name|Title|Date):/.test(text) ? 8 : 5;
  }

  const pages = doc.getPages();
  pages.forEach((p, i) => {
    p.drawText("PROPOSED AGREEMENT \u2014 NOT SIGNED", { x: M, y: H - 36, size: 8, font: bold, color: grey });
    const n = `Page ${i + 1} of ${pages.length}`;
    p.drawText(n, { x: W - M - regular.widthOfTextAtSize(n, 8), y: 32, size: 8, font: regular, color: grey });
  });

  const coi = await PDFDocument.load(coiBytes);
  for (const p of await doc.copyPages(coi, coi.getPageIndices())) doc.addPage(p);
  return await doc.save();
}
