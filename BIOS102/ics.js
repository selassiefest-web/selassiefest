/* ICS.download(title, 'YYYY-MM-DD'): saves a one-day calendar file made on the device. Nothing is sent anywhere.
   Returns false, and saves nothing, if the date is not a real date. */
(function () {
  'use strict';
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function day(d) { return d.getUTCFullYear() + two(d.getUTCMonth() + 1) + two(d.getUTCDate()); }

  function parse(iso) {
    var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(String(iso || ''));
    if (!m) return null;
    var d = new Date(Date.UTC(+m[1], m[2] - 1, +m[3]));
    return day(d) === m[1] + m[2] + m[3] ? d : null;
  }

  function text(s) {
    return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,')
      .replace(/\r\n|\r|\n/g, '\\n').replace(/[\x00-\x08\x0b-\x1f\x7f]/g, ' ');
  }

  // no line over 75 bytes (RFC 5545); a character is never cut in two
  function fold(line) {
    var out = '', size = 0;
    (line.match(/[\ud800-\udbff][\udc00-\udfff]|[\s\S]/g) || []).forEach(function (c) {
      var u = c.charCodeAt(0), n = c.length === 2 ? 4 : u < 128 ? 1 : u < 2048 ? 2 : 3;
      if (size + n > 75) { out += '\r\n '; size = 1; }
      out += c; size += n;
    });
    return out;
  }

  // the same title and date give the same id, so adding it twice does not make two events
  function hash(s) {
    var h = 5381, i;
    for (i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }

  window.ICS = {
    download: function (title, isoDate) {
      var start = parse(isoDate);
      if (!start) return false;
      var name = String(title == null ? '' : title).trim() || 'My next step';
      var now = new Date();
      var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//BIOS102//My Path//EN', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
        'UID:' + day(start) + '-' + hash(name) + '@selassiefest.com',
        'DTSTAMP:' + day(now) + 'T' + two(now.getUTCHours()) + two(now.getUTCMinutes()) + two(now.getUTCSeconds()) + 'Z',
        'DTSTART;VALUE=DATE:' + day(start),
        'DTEND;VALUE=DATE:' + day(new Date(start.getTime() + 86400000)),
        'SUMMARY:' + text(name),
        'TRANSP:TRANSPARENT',
        'END:VEVENT', 'END:VCALENDAR'];
      var url = URL.createObjectURL(new Blob([lines.map(fold).join('\r\n') + '\r\n'], { type: 'text/calendar;charset=utf-8' }));
      var a = document.createElement('a');
      a.href = url;
      a.download = (name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'my-next-step') + '.ics';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      // phones read the file after the tap returns
      setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
      return true;
    }
  };
})();
