/* Files a page makes on the device: a Word file, a download, a copy to the clipboard. Nothing is sent anywhere.
   PageFile.docx(blocks): each block is a line of text, { bold: 'heading' } or { table: [[cells]] }. */
(function () {
  'use strict';
  function give(blob, name) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  }
  function text(s, name, type) { give(new Blob([String(s).replace(/\r?\n/g, '\r\n')], { type: type || 'text/plain' }), name); }
  // a real .docx is a zip of three small XML files, stored without compression
  function crc(b) { var c, i, k, x = -1; for (i = 0; i < b.length; i++) { c = (x ^ b[i]) & 255; for (k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; x = (x >>> 8) ^ c; } return (x ^ -1) >>> 0; }
  function zip(files) {
    var enc = new TextEncoder(), parts = [], dir = [], off = 0;
    function bytes(list) { var out = []; list.forEach(function (p) { for (var i = 0; i < p[1]; i++) out.push((p[0] >>> (8 * i)) & 255); }); return new Uint8Array(out); }
    files.forEach(function (f) {
      var name = enc.encode(f[0]), data = enc.encode(f[1]), sum = crc(data);
      var head = bytes([[0x04034b50, 4], [20, 2], [0, 2], [0, 2], [0, 2], [0x21, 2], [sum, 4], [data.length, 4], [data.length, 4], [name.length, 2], [0, 2]]);
      dir.push(bytes([[0x02014b50, 4], [20, 2], [20, 2], [0, 2], [0, 2], [0, 2], [0x21, 2], [sum, 4], [data.length, 4], [data.length, 4], [name.length, 2], [0, 2], [0, 2], [0, 2], [0, 2], [0, 4], [off, 4]]), name);
      parts.push(head, name, data); off += head.length + name.length + data.length;
    });
    var size = dir.reduce(function (a, d) { return a + d.length; }, 0);
    return new Blob(parts.concat(dir, [bytes([[0x06054b50, 4], [0, 2], [0, 2], [files.length, 2], [files.length, 2], [size, 4], [off, 4], [0, 2]])]), { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  }
  function xml(t) { return String(t).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function para(t, bold) { return '<w:p><w:r>' + (bold ? '<w:rPr><w:b/></w:rPr>' : '') + '<w:t xml:space="preserve">' + xml(t) + '</w:t></w:r></w:p>'; }
  function table(rows) {
    var edge = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(function (s) { return '<w:' + s + ' w:val="single" w:sz="4" w:space="0" w:color="808080"/>'; }).join('');
    return '<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders>' + edge + '</w:tblBorders></w:tblPr><w:tblGrid>' + rows[0].map(function () { return '<w:gridCol/>'; }).join('') + '</w:tblGrid>' + rows.map(function (r, i) {
      return '<w:tr>' + r.map(function (c) { return '<w:tc>' + para(c, !i) + '</w:tc>'; }).join('') + '</w:tr>';
    }).join('') + '</w:tbl>' + para('');
  }
  function docx(blocks) {
    var body = blocks.map(function (b) { return typeof b === 'string' ? b.split(/\r?\n/).map(function (l) { return para(l); }).join('') : b.table ? table(b.table) : para(b.bold, true); }).join('');
    var X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
    return zip([
      ['[Content_Types].xml', X + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'],
      ['_rels/.rels', X + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
      ['word/document.xml', X + '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' + body + '</w:body></w:document>']
    ]);
  }
  function copy(area, done) {
    function old() { area.focus(); area.select(); done(document.execCommand('copy')); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(area.value).then(function () { done(true); }, old); else old();
  }
  window.PageFile = { give: give, text: text, docx: docx, copy: copy };
})();
