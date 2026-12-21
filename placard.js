/* Placard · shared layout for the live sheet and the downloaded PDF.
 * Coordinates are points from the top left. One inch is exactly 72 points.
 * Local dependencies: jsPDF and qrcode-generator. No network requests.
 */
(function (root) {
  'use strict';

  const BLACK = '#111111', GREY = '#616161', SOLD = '#E8402F';
  /* (21 Dec 2026) the Spanish page (/es/placard/) prints Spanish labels and messages: T(english) gives the Spanish words there */
  const ES = !!(root.document && (root.document.documentElement.lang || '').slice(0, 2) === 'es');
  const WORDS = {
    'Sold': 'Vendida', 'Not for sale': 'No está a la venta', 'Price on request': 'Precio a consultar', 'Price list': 'Lista de precios',
    'Page %1 of %2': 'Página %1 de %2', 'Work %1. ': 'Obra %1. ', 'Wall labels': 'Etiquetas de pared', 'Choose a work to print.': 'Elige una obra para imprimir.',
    'Enter measurements as positive numbers to show both units.': 'Escribe las medidas como números positivos para mostrar las dos unidades.',
    'Shorten the %1 to fit.': 'Acorta %1 para que quepa.', 'title': 'el título', 'price': 'el precio', 'medium or year': 'la técnica o el año', 'artist name': 'el nombre del artista', 'year': 'el año', 'medium': 'la técnica', 'measurements': 'las medidas',
    'Use a shorter web address so the QR code is easy to scan.': 'Usa una dirección web más corta para que el código QR se lea fácil.',
    'Check the web address for the QR code.': 'Revisa la dirección web del código QR.', ' in': ' pulg.'
  };
  const T = (en, a, b) => String(ES && WORDS[en] != null ? WORDS[en] : en).replace('%1', a).replace('%2', b);
  root.PlacardT = T; root.PlacardES = ES;
  const FONT = "Helvetica, Arial, 'Liberation Sans', sans-serif";
  const clean = value => String(value ?? '').replace(/[\s\x00-\x1F]+/g, ' ').trim().normalize('NFC');
  const escape = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const round = n => Math.round(n * 10000) / 10000;

  function stock(settings) {
    const a4 = settings.paper === 'a4';
    const large = settings.size === '3x5';
    const [width, height] = a4 ? [595.28, 841.89] : [612, 792];
    const [w, h, cols, rows] = large ? [360, 216, 1, 3] : [288, 144, 2, 5];
    const gap = large ? 0 : (a4 ? 9 : 13.5);
    const left = (width - cols * w - gap * (cols - 1)) / 2;
    const top = (height - rows * h) / 2;
    return {width, height, cols, rows, left, top, gap, w, h, large, cut: a4 || Boolean(settings.cut)};
  }

  function newPage(sheet, kind) {
    return {width: sheet.width, height: sheet.height, kind, items: [], labels: []};
  }

  function dimensions(settings, work, warn) {
    const values = [work.height, work.width, work.depth].map(clean).filter(Boolean);
    if (!values.length) return [];
    const cm = settings.unit === 'cm';
    const lines = [values.join(' x ') + (cm ? ' cm' : T(' in'))];
    if (!settings.dual) return lines;
    const numbers = values.map(v => /^(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(v) ? Number(v.replace(',', '.')) : NaN);
    if (!numbers.every(n => Number.isFinite(n) && n > 0)) {
      warn(T('Enter measurements as positive numbers to show both units.'));
      return lines;
    }
    const other = numbers.map(n => {
      const value = cm ? n / 2.54 : n * 2.54;
      return Math.round(value * 10) / 10 || Number(value.toPrecision(2));
    });
    lines.push(other.join(' x ') + (cm ? T(' in') : ' cm'));
    return lines;
  }

  function sale(work) {
    switch (work.status) {
      case 'sold': return T('Sold');
      case 'nfs': return T('Not for sale');
      case 'request': return T('Price on request');
      default: return clean(work.price);
    }
  }

  // Keep ordinary text selectable. For scripts outside Helvetica's PDF encoding,
  // use the browser's own glyphs on a high-resolution transparent strip instead.
  const nativeText = s => /^[\x20-\x7e\xa0-\xffŒœŠšŸŽžƒˆ˜\u2013\u2014‘’‚“”„†‡•…‰‹›€™]*$/.test(s);
  let meter, canvas;
  function measure(text, size, bold) {
    if (!nativeText(text) && root.document) {
      canvas ||= document.createElement('canvas').getContext('2d');
      canvas.font = (bold ? 'bold ' : '') + '100px ' + FONT;
      return canvas.measureText(text).width * size / 100;
    }
    meter ||= new root.jspdf.jsPDF({unit: 'pt'});
    meter.setFont('helvetica', bold ? 'bold' : 'normal');
    meter.setFontSize(size);
    return meter.getTextWidth(text);
  }

  // Wrap at words first. If the type no longer fits, flag the field for editing
  // and show an ellipsis in the preview without ever modifying the artist's data.
  function lines(text, size, bold, width, limit, warn, field) {
    if (!text) return [];
    const fits = value => measure(value, size, bold) <= width * 0.97;
    const result = [];
    let rest = text;
    while (rest && result.length < limit) {
      if (fits(rest)) {
        result.push(rest);
        break;
      }
      const last = result.length + 1 === limit;
      const chars = Array.from(rest);
      const suffix = last ? '...' : '';
      let low = 0, high = chars.length;
      while (low + 1 < high) {
        const mid = Math.floor((low + high) / 2);
        if (fits(chars.slice(0, mid).join('') + suffix)) low = mid;
        else high = mid;
      }
      const fit = chars.slice(0, low).join('');
      if (last) {
        result.push(fit.trimEnd() + suffix);
        warn(T('Shorten the %1 to fit.', T(field)));
        break;
      }
      const at = fit.lastIndexOf(' ');
      const line = at > 0 && rest[fit.length] !== ' ' ? fit.slice(0, at) : fit;
      result.push(line.trimEnd());
      rest = rest.slice(line.length).trimStart();
    }
    return result;
  }

  function text(page, value, x, y, size, bold = false, color = BLACK, align = 'left') {
    if (value) page.items.push({type: 'text', value, x, y, size, bold, color, align});
  }

  function rule(page, x, y, width, height, color) {
    page.items.push({type: 'rect', x, y, w: width, h: height, color});
  }

  function soldDot(page, x, y, radius) {
    page.items.push({type: 'dot', x, y, radius, color: SOLD});
  }

  // Store runs of black modules as rectangles. Every side has a four-module
  // clear margin. Reuse the matrix when several labels point to the same work.
  function qrFor(value, cache, warn) {
    const raw = clean(value);
    if (!raw) return null;
    try {
      const url = new URL(/^[\w+.-]+:/.test(raw) ? raw : 'https://' + raw);
      if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) throw new Error();
      const address = url.href;
      if (cache.has(address)) return cache.get(address);
      // A long address would make modules too small for a compact printed label.
      if (address.length > 320) {
        warn(T('Use a shorter web address so the QR code is easy to scan.'));
        return null;
      }
      // Match the gallery example’s error correction on short links.
      // Longer links use M to keep the printed squares easy to scan.
      const code = root.qrcode(0, address.length <= 32 ? 'Q' : 'M');
      code.addData(address, 'Byte');
      code.make();
      const count = code.getModuleCount();
      const runs = [];
      for (let row = 0; row < count; row++) {
        let col = 0;
        while (col < count) {
          if (!code.isDark(row, col)) { col++; continue; }
          const left = col++;
          while (col < count && code.isDark(row, col)) col++;
          runs.push([left + 4, row + 4, col - left]);
        }
      }
      const matrix = {runs, span: count + 8};
      cache.set(address, matrix);
      return matrix;
    } catch (_) {
      warn(T('Check the web address for the QR code.'));
      return null;
    }
  }

  function label(page, sheet, index, settings, facts, matrix, warn) {
    const {large, left, top, cols, gap, w, h} = sheet;
    const x = left + index % cols * (w + gap);
    const y = top + Math.floor(index / cols) * h;
    page.labels.push({x, y, w, h});
    page.items.push({type: 'guide', x, y, w, h, print: sheet.cut});
    const scale = large ? 1.3 : 1;
    const pad = large ? 20 : 13;
    const codeSize = large ? 104 : 78;
    const tx = x + pad;
    let right = x + w - pad;
    if (matrix) {
      // Two clear modules inside the reference square, plus two in the
      // surrounding margin. Keep all four clear even with a short address.
      const step = Math.min(codeSize / (matrix.span - 4), (codeSize + pad / 2) / (matrix.span - 2));
      const size = matrix.span * step;
      const inset = pad / 2 - 2 * step;
      const qrX = x + w - inset - size;
      page.items.push({type: 'qr', x: qrX, y: y + h - inset - size, size, matrix});
      right = qrX - 4;
    }
    const width = right - tx;
    const sold = facts.sold;   // (21 Dec 2026) a sold work keeps its red dot even when prices are hidden
    const radius = h / 12;
    const dotTop = y + h - pad - radius * 2;

    let cursor = y + pad;
    function write(value, field, size, leading, count, bold, color) {
      const nearDot = sold && cursor + (leading * count + size * 0.25) * scale >= dotTop;
      const room = nearDot ? width - radius * 2 - 4 : width;
      for (const line of lines(value, size * scale, bold, room, count, warn, field)) {
        cursor += leading * scale;
        text(page, line, tx, cursor, size * scale, bold, color);
      }
    }
    write(facts.artist.toUpperCase(), 'artist name', 7, 7, 1, false, GREY);
    if (facts.artist) cursor += 6 * scale;
    write(facts.title, 'title', 11, 13, 2, true, BLACK);
    if (facts.title) cursor += 2 * scale;
    write(facts.year, 'year', 8.5, 11, 1, false, '#333333');
    write(facts.medium, 'medium', 8.5, 11, 2, false, '#333333');
    for (const value of facts.sizes) write(value, 'measurements', 8.5, 11, 1, false, '#333333');
    if (sold) soldDot(page, right - radius, y + h - pad - 3.6 * scale, radius);   // (21 Dec 2026) the dot is centred on the price / Sold line
    if (!settings.hidePrices && facts.price) {
      const price = lines(facts.price, 10 * scale, true, width, 1, warn, 'price')[0];
      text(page, price, tx, y + h - pad, 10 * scale, true);
    }
  }

  function photo(work) {
    if (!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(work.image)) return null;
    const w = Number(work.w), h = Number(work.h);
    if (!(w > 0 && h > 0 && Number.isFinite(w + h))) return null;
    const scale = 58 / Math.max(w, h);
    return {type: 'image', src: work.image, w: w * scale, h: h * scale};
  }

  function priceList(sheet, facts, pages, warnings) {
    const margin = 54, first = 102, right = sheet.width - margin;
    const pictures = facts.some(f => f.photo);
    const start = margin + (pictures ? 76 : 0);
    const width = right - start - 120;
    const sheets = [];
    let page, y;
    for (const f of facts) {
      const title = lines(f.title, 11, true, width, 2, f.warn, 'title');
      const detail = [f.medium, f.year].filter(Boolean).join(' · ');
      const medium = lines(detail, 9.5, false, width, 2, f.warn, 'medium or year');
      const price = lines(f.price, 11, true, 108, 2, f.warn, 'price');
      const count = title.length + f.sizes.length + medium.length;
      const height = Math.max(78, count * 13 + 20);
      if (!page || y + height > sheet.height - 34) {
        page = newPage(sheet, 'list');
        pages.push(page);
        sheets.push(page);
        const artist = lines(f.artist, 16, true, right - margin - 115, 1, s => warnings.add(s), 'artist name');
        text(page, artist[0], margin, 70, 16, true, BLACK);
        if (artist.length) text(page, T('Price list'), right, 70, 11, false, '#686868', 'right');
        else text(page, T('Price list'), margin, 70, 16, true, BLACK);
        rule(page, margin, 84, right - margin, 0.6, '#D2D2D7');
        y = first;
      } else {
        rule(page, margin, y - 10, right - margin, 0.5, '#E5E5EA');
      }
      if (f.photo) {
        page.items.push({...f.photo, x: margin + (58 - f.photo.w) / 2, y: y + (58 - f.photo.h) / 2});
      }
      let baseline = y + 16;
      for (const value of title) {
        text(page, value, start, baseline, 11, true, BLACK);
        baseline += 13;
      }
      if (title.length) baseline += 2;
      for (const value of [...f.sizes, ...medium]) {
        text(page, value, start, baseline, 9.5, false, '#4D4D4D');
        baseline += 13;
      }
      price.forEach((value, i) => text(page, value, right, y + 16 + i * 13, 11, true, BLACK, 'right'));
      if (f.sold) soldDot(page, right - measure(T('Sold'), 11, true) - 6.2, y + 12, 4.2);
      y += height;
    }
    if (sheets.length > 1) sheets.forEach((p, i) => {
      text(p, T('Page %1 of %2', i + 1, sheets.length), p.width / 2, p.height - 32, 8, false, GREY, 'center');
    });
  }

  function layout(settings, works) {
    const sheet = stock(settings);
    const perPage = sheet.cols * sheet.rows;
    const pages = [], warnings = new Set(), codes = new Map();
    const artist = clean(settings.artist);
    const facts = works.map((work, index) => {
      const warn = message => warnings.add((clean(work.title) ? (ES ? '«' + clean(work.title) + '». ' : '“' + clean(work.title) + '”. ') : T('Work %1. ', index + 1)) + message);   // (21 Dec 2026) named by its title
      const entry = {
        artist, title: clean(work.title), medium: clean(work.medium), year: clean(work.year),
        sold: work.status === 'sold', price: sale(work), sizes: dimensions(settings, work, warn), photo: settings.list ? photo(work) : null, warn
      };
      const address = settings.qr === 'all' ? settings.url : settings.qr === 'each' ? work.url : '';
      const matrix = qrFor(address, codes, warn);
      const slot = index % perPage;
      if (!slot) pages.push(newPage(sheet, 'labels'));
      label(pages[pages.length - 1], sheet, slot, settings, entry, matrix, warn);
      return entry;
    });
    if (settings.list) priceList(sheet, facts, pages, warnings);
    return {pages, warnings: Array.from(warnings)};
  }

  function svg(page, showGuides = true) {
    const {width, height} = page;
    const markup = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + width + ' ' + height + '" width="100%">',
      '<rect width="' + width + '" height="' + height + '" fill="#fff"/>'];
    for (const item of page.items) {
      const {type, x, y, w, h, color, size} = item;
      const pos = ' x="' + round(x) + '" y="' + round(y) + '"';
      if (type === 'text') {
        const anchor = {left: 'start', center: 'middle', right: 'end'}[item.align];
        markup.push('<text' + pos + ' fill="' + color + '" font-family="' + FONT + '" font-size="' + round(size) +
          '" font-weight="' + (item.bold ? 700 : 400) + '" letter-spacing="0" text-anchor="' + anchor + '">' + escape(item.value) + '</text>');
      } else if (type === 'dot') {
        markup.push('<circle cx="' + round(x) + '" cy="' + round(y) + '" r="' + round(item.radius) + '" fill="' + color + '"/>');
      } else if (type === 'qr') {
        const path = item.matrix.runs.map(([a, b, n]) => 'M' + a + ' ' + b + 'h' + n + 'v1h-' + n + 'Z').join('');
        markup.push('<path d="' + path + '" fill="' + BLACK + '" shape-rendering="crispEdges" transform="translate(' +
          round(x) + ' ' + round(y) + ') scale(' + size / item.matrix.span + ')"/>');
      } else {
        const bounds = pos + ' width="' + round(w) + '" height="' + round(h) + '"';
        if (type === 'image') markup.push('<image' + bounds + ' href="' + item.src + '"/>');
        if (type === 'rect') markup.push('<rect' + bounds + ' fill="' + color + '"/>');
        if (type === 'guide' && showGuides) markup.push('<rect' + bounds + ' rx="7" fill="none" stroke="#DCDCE0" stroke-width="0.6"/>');
      }
    }
    return markup.join('') + '</svg>';
  }

  function bitmapText(doc, item) {
    const {value, size, x, y, color, bold, align} = item;
    const strip = document.createElement('canvas');
    const ctx = strip.getContext('2d');
    const scale = 8;
    const font = (bold ? 'bold ' : '') + (size * scale) + 'px ' + FONT;
    ctx.font = font;
    const m = ctx.measureText(value);
    const left = Math.max(0, Math.ceil(m.actualBoundingBoxLeft)) + 1;
    const top = Math.ceil(m.actualBoundingBoxAscent) + 1;
    strip.width = left + Math.ceil(Math.max(m.actualBoundingBoxRight, m.width)) + 1;
    strip.height = top + Math.max(0, Math.ceil(m.actualBoundingBoxDescent)) + 1;
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.fillText(value, left, top);
    const offset = align === 'right' ? m.width : align === 'center' ? m.width / 2 : 0;
    doc.addImage(strip.toDataURL('image/png'), 'PNG', x - (left + offset) / scale,
      y - top / scale, strip.width / scale, strip.height / scale);
  }

  // Hex fills in jsPDF are rounded to two decimals. Pass decimal strings
  // so the PDF preserves the same RGB values as the on-screen proof.
  function rgb(hex) {
    return hex.slice(1).match(/../g).map(channel => (parseInt(channel, 16) / 255).toFixed(6));
  }

  function pdf(pages) {
    if (!pages.length) throw new Error(T('Choose a work to print.'));
    const doc = new root.jspdf.jsPDF({
      unit: 'pt', format: [pages[0].width, pages[0].height], compress: true, putOnlyUsedFonts: true
    });
    doc.setProperties({title: T('Wall labels'), creator: 'Placard'});
    pages.forEach((page, index) => {
      if (index) doc.addPage([page.width, page.height]);
      for (const item of page.items) {
        const {type, x, y, w, h, color, size} = item;
        if (type === 'text') {
          if (!nativeText(item.value)) {
            bitmapText(doc, item);
            continue;
          }
          doc.setFont('helvetica', item.bold ? 'bold' : 'normal');
          doc.setFontSize(size);
          doc.setTextColor(...rgb(color));
          doc.text(item.value, x, y, {align: item.align});
        } else if (type === 'guide' && item.print) {
          doc.setLineWidth(0.6);
          doc.setDrawColor(...rgb('#DCDCE0'));
          doc.roundedRect(x, y, w, h, 7, 7, 'S');
        } else if (type === 'dot') {
          doc.setFillColor(...rgb(color));
          doc.circle(x, y, item.radius, 'F');
        } else if (type === 'rect') {
          doc.setFillColor(...rgb(color));
          doc.rect(x, y, w, h, 'F');
        } else if (type === 'image') {
          doc.addImage(item.src, 'JPEG', x, y, w, h);
        } else if (type === 'qr') {
          doc.setFillColor(...rgb(BLACK));
          const step = size / item.matrix.span;
          for (const [a, b, n] of item.matrix.runs) {
            doc.rect(x + a * step, y + b * step, n * step, step, null);
          }
          doc.fill();
        }
      }
    });
    return doc;
  }

  root.PlacardPrint = {layout, svg, pdf};
})(window);
