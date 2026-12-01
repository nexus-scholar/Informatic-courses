// Inline SVG diagrams referenced from lesson data as { type: 'diagram', name, opts }.
// Every function returns a self-contained SVG string (used in the PDF sheets,
// and rasterised to PNG for the slides). Text is Arabic-first; colours come from config.
const cfg = require('../config');
const C = cfg.colors;
const FONT = cfg.fonts.svg;
const hex = (c) => '#' + c;
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// strip the lesson markup ([[..]], **..**, `..`) that may appear in diagram labels
const clean = (s) => String(s ?? '').replace(/\[\[|\]\]|\*\*|`/g, '');

function svg(w, h, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="${FONT}">
  <defs>
    <marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${hex(C.ink)}"/></marker>
    <marker id="ahr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${hex(C.key)}"/></marker>
  </defs>${body}</svg>`;
}

// Multi-line centred text (lines split on \n).
function label(x, y, text, o = {}) {
  const lines = clean(text).split('\n');
  const size = o.size || 13, lh = size * 1.25;
  const y0 = y - ((lines.length - 1) * lh) / 2;
  return lines
    .map((l, i) => `<text x="${x}" y="${y0 + i * lh}" font-size="${size}" font-weight="${o.weight || 700}" fill="${hex(o.color || C.text)}" text-anchor="${o.anchor || 'middle'}" dominant-baseline="central" direction="${o.ltr ? 'ltr' : 'rtl'}" ${o.ltr ? '' : 'unicode-bidi="plaintext"'}>${esc(l)}</text>`)
    .join('');
}

// ---------------------------------------------------------------- network
function pc(x, y, text, color = C.key) {
  return `
  <g transform="translate(${x - 18},${y - 14})">
    <rect x="0" y="0" width="36" height="24" rx="3" fill="${hex(C.ink)}"/>
    <rect x="3" y="3" width="30" height="18" rx="1.5" fill="${hex(C.blueSoft)}"/>
    <rect x="14" y="24" width="8" height="4" fill="${hex(C.ink)}"/>
    <rect x="8" y="28" width="20" height="3" rx="1.5" fill="${hex(C.ink)}"/>
  </g>
  ${text ? label(x, y + 30, text, { size: 11, color, ltr: true }) : ''}`;
}

function hubBox(x, y, text = 'Switch') {
  return `
  <rect x="${x - 38}" y="${y - 14}" width="76" height="28" rx="6" fill="${hex(C.teal)}"/>
  ${[0, 1, 2, 3, 4].map((i) => `<circle cx="${x - 22 + i * 11}" cy="${y + 6}" r="2.2" fill="#B9F5D0"/>`).join('')}
  ${label(x, y - 4, text, { size: 10, color: C.white, ltr: true })}`;
}

function star({ ips = false, center = 'Switch', n = 5 } = {}) {
  const w = 320, h = 240, cx = w / 2, cy = h / 2 - 10, r = 84;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (-90 + (360 / n) * i) * (Math.PI / 180);
    return [cx + r * 1.35 * Math.cos(a), cy + r * Math.sin(a)];
  });
  const lines = pts.map(([x, y]) => `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="${hex(C.muted)}" stroke-width="2.5"/>`).join('');
  const pcs = pts.map(([x, y], i) => pc(x, y, ips ? `192.168.1.${i + 1}` : `PC${i + 1}`, ips ? C.key : C.ink)).join('');
  return svg(w, h, lines + hubBox(cx, cy, center) + pcs);
}

function bus() {
  const w = 260, h = 120, y = 86, xs = [44, 101, 158, 215];
  return svg(w, h, `
    <line x1="14" y1="${y}" x2="${w - 14}" y2="${y}" stroke="${hex(C.ink)}" stroke-width="5"/>
    <rect x="8" y="${y - 7}" width="10" height="14" fill="${hex(C.key)}"/><rect x="${w - 18}" y="${y - 7}" width="10" height="14" fill="${hex(C.key)}"/>
    ${xs.map((x) => `<line x1="${x}" y1="${y}" x2="${x}" y2="50" stroke="${hex(C.muted)}" stroke-width="2.5"/>${pc(x, 34, '')}`).join('')}`);
}

function ring() {
  const w = 260, h = 160, cx = w / 2, cy = h / 2, r = 56;
  const pts = Array.from({ length: 5 }, (_, i) => {
    const a = (-90 + 72 * i) * (Math.PI / 180);
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
  return svg(w, h, `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${hex(C.ink)}" stroke-width="5"/>${pts.map(([x, y]) => pc(x, y + 4, '')).join('')}`);
}

// Hub (sends to everyone) vs Switch (sends to the destination only)
function hubSwitch() {
  const w = 560, h = 210;
  const panel = (ox, title, sw, all) => {
    const cx = ox + 135, cy = 110;
    const pts = [[cx - 95, 60], [cx + 95, 60], [cx - 95, 170], [cx + 95, 170]];
    const src = pts[0], dst = pts[3];
    const links = pts.map(([x, y]) => `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="${hex(C.line)}" stroke-width="3"/>`).join('');
    const sends = pts.slice(1).filter((p) => all || p === dst)
      .map(([x, y]) => `<line x1="${cx}" y1="${cy}" x2="${cx + (x - cx) * 0.72}" y2="${cy + (y - cy) * 0.72}" stroke="${hex(C.key)}" stroke-width="3.5" marker-end="url(#ahr)"/>`).join('');
    return `<rect x="${ox}" y="6" width="270" height="${h - 12}" rx="14" fill="${hex(all ? C.keySoft : C.greenSoft)}"/>
      ${label(cx, 26, title, { size: 15, color: all ? C.key : C.green })}
      ${links}<line x1="${src[0]}" y1="${src[1]}" x2="${cx - 22}" y2="${cy - 10}" stroke="${hex(C.blue)}" stroke-width="3.5" marker-end="url(#ah)"/>${sends}
      ${hubBox(cx, cy, sw)}${pts.map(([x, y], i) => pc(x, y, i === 0 ? 'المرسل' : i === 3 ? 'المستقبل' : '', i === 0 ? C.blue : C.ink)).join('')}`;
  };
  return svg(w, h, panel(286, 'الموزّع: يرسل للجميع', 'Hub', true) + panel(4, 'المحوّل: يرسل للمعني فقط', 'Switch', false));
}

// ---------------------------------------------------------------- generic: process chain (right to left)
// opts: { items: [{ icon, text, sub, tone }], ops: ['+', '→' ...] }
function processChain({ items, ops = [], boxW = 128, boxH = 92 } = {}) {
  const gap = 46, n = items.length;
  const w = n * boxW + (n - 1) * gap + 8, h = boxH + 16;
  const tones = { teal: [C.tealSoft, C.teal], amber: [C.amberSoft, C.amberDark], blue: [C.blueSoft, C.blue], plum: [C.plumSoft, C.plum], key: [C.keySoft, C.key], green: [C.greenSoft, C.green] };
  let body = '';
  items.forEach((it, i) => {
    const x = w - 4 - (i + 1) * boxW - i * gap; // first item on the right
    const [fill, stroke] = tones[it.tone || 'teal'];
    body += `<rect x="${x}" y="8" width="${boxW}" height="${boxH}" rx="12" fill="${hex(fill)}" stroke="${hex(stroke)}" stroke-width="2"/>`;
    if (it.icon) body += `<text x="${x + boxW / 2}" y="${8 + 26}" font-size="24" text-anchor="middle" dominant-baseline="central">${it.icon}</text>`;
    body += label(x + boxW / 2, 8 + (it.icon ? 58 : boxH / 2 - (it.sub ? 8 : 0)), it.text, { size: 13, color: stroke });
    if (it.sub) body += label(x + boxW / 2, 8 + (it.icon ? 78 : boxH / 2 + 14), it.sub, { size: 10, color: C.muted, weight: 500, ltr: /^[A-Za-z]/.test(it.sub) });
    if (i < n - 1) {
      const op = ops[i] || '→';
      const ax = x - gap / 2;
      if (op === '→') body += `<line x1="${x - 6}" y1="${8 + boxH / 2}" x2="${x - gap + 8}" y2="${8 + boxH / 2}" stroke="${hex(C.ink)}" stroke-width="3" marker-end="url(#ah)"/>`;
      else body += label(ax, 8 + boxH / 2, op, { size: 26, color: C.ink, ltr: true });
    }
  });
  return svg(w, h, body);
}

// ---------------------------------------------------------------- generic: tree (top-down, up to 3 levels)
// opts: { root, children: [{ text, sub, children: [{ text }] }] }
function tree({ root, children = [], leafW = 70 } = {}) {
  const leafCount = (n) => (n.children?.length ? n.children.reduce((a, c) => a + leafCount(c), 0) : 1);
  const total = children.reduce((a, c) => a + leafCount(c), 0);
  const hasL3 = children.some((c) => c.children?.length);
  const w = Math.max(total * (leafW + 10), 260), h = hasL3 ? 230 : 150;
  const box = (x, y, bw, text, sub, tone) => {
    const [fill, stroke] = tone;
    return `<rect x="${x - bw / 2}" y="${y - 20}" width="${bw}" height="40" rx="10" fill="${hex(fill)}" stroke="${hex(stroke)}" stroke-width="2"/>${label(x, y - (sub ? 6 : 0), text, { size: 12.5, color: stroke })}${sub ? label(x, y + 11, sub, { size: 9.5, color: C.muted, weight: 500, ltr: /^[A-Za-z]/.test(sub) }) : ''}`;
  };
  let body = '';
  const rootX = w / 2;
  body += box(rootX, 26, 190, root, null, [C.ink, C.white]).replace(`fill="#${C.white}"`, `fill="#${C.white}"`);
  let cursor = w; // right-to-left placement
  const unit = w / total;
  children.forEach((c) => {
    const span = leafCount(c) * unit;
    const cx = cursor - span / 2;
    body += `<path d="M${rootX},46 V62 H${cx} V${hasL3 ? 82 : 92}" fill="none" stroke="${hex(C.ink)}" stroke-width="2"/>`;
    body += box(cx, hasL3 ? 102 : 112, Math.min(span - 8, 170), c.text, c.sub, [C.tealSoft, C.teal]);
    if (c.children?.length) {
      let cc = cursor;
      c.children.forEach((g) => {
        const gx = cc - unit / 2;
        body += `<path d="M${cx},122 V138 H${gx} V170" fill="none" stroke="${hex(C.muted)}" stroke-width="1.6"/>`;
        body += box(gx, 190, unit - 8, g.text, g.sub, [C.amberSoft, C.amberDark]);
        cc -= unit;
      });
    }
    cursor -= span;
  });
  // root box: dark fill with white text
  body = body.replace(`fill="#${C.ink}" stroke="#${C.white}"`, `fill="#${C.ink}" stroke="#${C.ink}"`);
  return svg(w, h, body);
}

// ---------------------------------------------------------------- generic: flowchart (vertical, supports if / while)
// opts: { steps: [ {t:'start'|'end'|'io'|'proc', text}, {t:'if', text, yes:[...], no:[...]}, {t:'while', text, body:[...]} ] }
const NW = 168, NH = 40, VG = 20;
function measureSeq(seq) {
  let w = NW, h = 0;
  seq.forEach((s, i) => {
    const m = measureNode(s);
    w = Math.max(w, m.w);
    h += m.h + (i ? VG : 0);
  });
  return { w, h };
}
function measureNode(s) {
  if (s.t === 'if') {
    const a = measureSeq(s.yes || []), b = measureSeq(s.no || []);
    const bw = Math.max(a.w, NW * 0.6), cw = Math.max(b.w, NW * 0.6);
    return { w: Math.max(bw + cw + 40, NW + 60), h: NH + 20 + Math.max(a.h, b.h, 10) + 34, bw, cw };
  }
  if (s.t === 'while') {
    const b = measureSeq(s.body || []);
    return { w: b.w + 120, h: NH + VG + b.h + VG + 26 };
  }
  return { w: NW, h: NH };
}
function shape(s, cx, y) {
  const x = cx - NW / 2, t = s.t;
  const styles = {
    start: [C.greenSoft, C.green], end: [C.keySoft, C.key], io: [C.blueSoft, C.blue], proc: [C.amberSoft, C.amberDark], dec: [C.plumSoft, C.plum],
  };
  const [fill, stroke] = styles[t === 'if' || t === 'while' ? 'dec' : t] || styles.proc;
  let g = '';
  if (t === 'start' || t === 'end') g = `<rect x="${x + 10}" y="${y}" width="${NW - 20}" height="${NH}" rx="${NH / 2}" fill="${hex(fill)}" stroke="${hex(stroke)}" stroke-width="2.2"/>`;
  else if (t === 'io') g = `<polygon points="${x + 18},${y} ${x + NW},${y} ${x + NW - 18},${y + NH} ${x},${y + NH}" fill="${hex(fill)}" stroke="${hex(stroke)}" stroke-width="2.2"/>`;
  else if (t === 'if' || t === 'while') g = `<polygon points="${cx},${y - 6} ${x + NW + 6},${y + NH / 2} ${cx},${y + NH + 6} ${x - 6},${y + NH / 2}" fill="${hex(fill)}" stroke="${hex(stroke)}" stroke-width="2.2"/>`;
  else g = `<rect x="${x}" y="${y}" width="${NW}" height="${NH}" rx="4" fill="${hex(fill)}" stroke="${hex(stroke)}" stroke-width="2.2"/>`;
  const base = t === 'if' || t === 'while' ? 11.5 : 12.5;
  const room = t === 'if' || t === 'while' ? NW - 56 : t === 'io' ? NW - 44 : NW - 18;
  const longest = Math.max(...clean(s.text).split(/\n/).map((l) => l.length));
  const size = Math.max(8.5, Math.min(base, room / (longest * 0.58)));
  return g + label(cx, y + NH / 2, s.text, { size, color: stroke, ltr: s.ltr });
}
const vline = (x, y1, y2, arrow = true) => `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="${hex(C.ink)}" stroke-width="2" ${arrow ? 'marker-end="url(#ah)"' : ''}/>`;
function drawSeq(seq, cx, y) {
  let out = '';
  seq.forEach((s, i) => {
    if (i) { out += vline(cx, y, y + VG - 2); y += VG; }
    const r = drawNode(s, cx, y);
    out += r.svg;
    y = r.y;
  });
  return { svg: out, y };
}
function drawNode(s, cx, y) {
  const m = measureNode(s);
  if (s.t === 'if') {
    let out = shape(s, cx, y);
    const yesX = cx + (m.w / 2 - m.bw / 2 - 4); // yes on the right (Arabic reading order)
    const noX = cx - (m.w / 2 - m.cw / 2 - 4);
    const by = y + NH + 20;
    out += `<path d="M${cx + NW / 2 + 6},${y + NH / 2} H${yesX} V${by - 2}" fill="none" stroke="${hex(C.ink)}" stroke-width="2" marker-end="url(#ah)"/>`;
    out += `<path d="M${cx - NW / 2 - 6},${y + NH / 2} H${noX} V${by - 2}" fill="none" stroke="${hex(C.ink)}" stroke-width="2" marker-end="url(#ah)"/>`;
    out += label(cx + NW / 2 + 22, y + NH / 2 - 10, 'نعم', { size: 11, color: C.green }) + label(cx - NW / 2 - 22, y + NH / 2 - 10, 'لا', { size: 11, color: C.key });
    const a = drawSeq(s.yes || [], yesX, by), b = drawSeq(s.no || [], noX, by);
    out += a.svg + b.svg;
    const my = Math.max(a.y, b.y, by) + 18;
    out += `<path d="M${yesX},${(s.yes || []).length ? a.y : by - 2} V${my} H${cx}" fill="none" stroke="${hex(C.ink)}" stroke-width="2"/>`;
    out += `<path d="M${noX},${(s.no || []).length ? b.y : by - 2} V${my} H${cx}" fill="none" stroke="${hex(C.ink)}" stroke-width="2"/>`;
    out += `<circle cx="${cx}" cy="${my}" r="4" fill="${hex(C.ink)}"/>`;
    return { svg: out, y: my + 4 };
  }
  if (s.t === 'while') {
    let out = shape(s, cx, y);
    const by = y + NH + VG;
    out += vline(cx, y + NH + 6, by - 2) + label(cx - 20, y + NH + 15, 'نعم', { size: 11, color: C.green });
    const b = drawSeq(s.body || [], cx, by);
    out += b.svg;
    const left = cx - m.w / 2 + 10, right = cx + m.w / 2 - 10;
    out += `<path d="M${cx},${b.y} V${b.y + 12} H${left} V${y + NH / 2} H${cx - NW / 2 - 8}" fill="none" stroke="${hex(C.ink)}" stroke-width="2" marker-end="url(#ah)"/>`;
    const ey = b.y + 26;
    out += `<path d="M${cx + NW / 2 + 6},${y + NH / 2} H${right} V${ey} H${cx}" fill="none" stroke="${hex(C.ink)}" stroke-width="2"/>`;
    out += label(cx + NW / 2 + 22, y + NH / 2 - 10, 'لا', { size: 11, color: C.key });
    return { svg: out, y: ey };
  }
  return { svg: shape(s, cx, y), y: y + NH };
}
function flow({ steps = [] } = {}) {
  const m = measureSeq(steps);
  const w = m.w + 30, h = m.h + 24;
  return svg(w, h, drawSeq(steps, w / 2, 12).svg);
}

// Flowchart symbol legend: the six symbols, an example inside each, the shape name below.
function flowSymbols() {
  const items = [
    { t: 'start', text: 'بداية', name: 'شكل بيضوي' },
    { t: 'io', text: 'Read(x)', ltr: true, name: 'متوازي أضلاع' },
    { t: 'proc', text: 'y ← x * 2', ltr: true, name: 'مستطيل' },
    { t: 'if', text: 'x > 0 ?', ltr: true, name: 'معيّن' },
    { t: 'line', name: 'سهم' },
    { t: 'conn', text: 'A', name: 'دائرة صغيرة' },
  ];
  const colW = 214, rowH = 104, w = 3 * colW, h = 2 * rowH + 4;
  let body = '';
  items.forEach((it, i) => {
    const cx = w - colW / 2 - (i % 3) * colW; // right-to-left reading order
    const y = 12 + Math.floor(i / 3) * rowH;
    if (it.t === 'line') body += `<line x1="${cx + 60}" y1="${y + NH / 2}" x2="${cx - 60}" y2="${y + NH / 2}" stroke="${hex(C.ink)}" stroke-width="2.5" marker-end="url(#ah)"/>`;
    else if (it.t === 'conn') body += `<circle cx="${cx}" cy="${y + NH / 2}" r="17" fill="${hex(C.sand)}" stroke="${hex(C.ink)}" stroke-width="2.2"/>` + label(cx, y + NH / 2, it.text, { size: 13, color: C.ink, ltr: true });
    else body += shape(it, cx, y);
    body += label(cx, y + NH + 22, it.name, { size: 12.5, color: C.muted, weight: 600 });
  });
  return svg(w, h, body);
}

// ---------------------------------------------------------------- generic: spreadsheet grid
// opts: { cols: ['A','B','C'], rows: [[..],[..]], hi: ['C2'], fx: '=A2*B2', head: true, widths: [..], sel }
function grid({ cols, rows, hi = [], fx, head = true, widths, sorted } = {}) {
  const rowH = 30, colHead = 26, numW = 34;
  const cw = widths || cols.map(() => 104);
  const fxH = fx ? 34 : 0;
  const w = numW + cw.reduce((a, b) => a + b, 0) + 2, h = fxH + colHead + rows.length * rowH + 2;
  let body = '';
  if (fx) {
    body += `<rect x="1" y="1" width="${w - 2}" height="26" rx="4" fill="#fff" stroke="${hex(C.line)}" stroke-width="1.5"/>`;
    body += `<text x="10" y="15" font-size="13" font-style="italic" font-weight="700" fill="${hex(C.green)}" dominant-baseline="central" font-family="Segoe UI">fx</text>`;
    body += `<text x="36" y="15" font-size="14" font-weight="700" fill="${hex(C.key)}" dominant-baseline="central" font-family="Consolas, monospace" direction="ltr">${esc(fx)}</text>`;
  }
  const y0 = fxH;
  body += `<rect x="1" y="${y0}" width="${w - 2}" height="${colHead}" fill="${hex(C.sand)}"/>`;
  let x = numW + 1;
  cols.forEach((c, i) => {
    body += `<rect x="${x}" y="${y0}" width="${cw[i]}" height="${colHead}" fill="${hex(C.sand)}" stroke="${hex(C.line)}"/>`;
    body += label(x + cw[i] / 2, y0 + colHead / 2, c, { size: 12, color: C.muted, ltr: true });
    x += cw[i];
  });
  rows.forEach((r, ri) => {
    const y = y0 + colHead + ri * rowH;
    body += `<rect x="1" y="${y}" width="${numW}" height="${rowH}" fill="${hex(C.sand)}" stroke="${hex(C.line)}"/>`;
    body += label(numW / 2 + 1, y + rowH / 2, String(ri + 1), { size: 12, color: C.muted, ltr: true });
    let xx = numW + 1;
    r.forEach((v, ci) => {
      const ref = cols[ci] + (ri + 1);
      const isHi = hi.includes(ref);
      const isHead = head && ri === 0;
      const isNum = typeof v === 'number' || /^[\d.,\s=]+$/.test(String(v));
      body += `<rect x="${xx}" y="${y}" width="${cw[ci]}" height="${rowH}" fill="${isHi ? hex(C.amberSoft) : isHead ? hex(C.tealSoft) : '#fff'}" stroke="${isHi ? hex(C.amberDark) : hex(C.line)}" stroke-width="${isHi ? 2.5 : 1}"/>`;
      const ltr = isNum && !/[؀-ۿ]/.test(String(v));
      body += label(xx + cw[ci] - 8, y + rowH / 2, String(v), { size: 13, color: isHi ? C.key : isHead ? C.teal : C.text, weight: isHead || isHi ? 700 : 500, anchor: ltr ? 'end' : 'start', ltr });
      xx += cw[ci];
    });
  });
  if (sorted) body += label(w - 10, h - 8, '', {});
  return svg(w, h, body);
}

// ---------------------------------------------------------------- generic: horizontal bar chart
// opts: { items: [[label, value]], unit: '', max, title, tone }
function bars({ items, unit = '', max, title, tone = 'teal' } = {}) {
  const mx = max || Math.max(...items.map((i) => i[1]));
  const rowH = 34, labW = 150, barMax = 300, top = title ? 30 : 6;
  const w = labW + barMax + 70, h = top + items.length * rowH + 6;
  const col = { teal: C.teal, amber: C.amber, blue: C.blue, plum: C.plum }[tone] || C.teal;
  let body = title ? label(w / 2, 14, title, { size: 14, color: C.ink }) : '';
  items.forEach(([l, v, hi], i) => {
    const y = top + i * rowH;
    const bw = Math.max(4, (v / mx) * barMax);
    body += label(w - 6, y + rowH / 2, l, { size: 13, color: C.text, anchor: 'start' });
    body += `<rect x="${w - labW - bw}" y="${y + 6}" width="${bw}" height="${rowH - 12}" rx="5" fill="${hex(hi ? C.key : col)}"/>`;
    const arUnit = /[؀-ۿ]/.test(unit);
    body += label(w - labW - bw - 6, y + rowH / 2, `${v}${unit}`, { size: 12.5, color: hi ? C.key : C.ink, anchor: arUnit ? 'start' : 'end', ltr: !arUnit });
  });
  return svg(w, h, body);
}

// ---------------------------------------------------------------- generic: document page mock (styles, sections...)
// opts: { lines: [{ s: 'title'|'h1'|'h2'|'p'|'break'|'toc', text, tag }], w, h }
function page({ lines = [], w = 300, tagW = 96 } = {}) {
  const pw = w, x0 = tagW + 10;
  const sty = {
    title: { size: 18, color: C.ink, h: 34, weight: 800 },
    h1: { size: 15, color: C.blue, h: 28, weight: 800 },
    h2: { size: 13, color: C.teal, h: 24, weight: 700 },
    p: { size: 11, color: C.muted, h: 18, weight: 500 },
    toc: { size: 11, color: C.ink, h: 18, weight: 600 },
    break: { size: 10, color: C.key, h: 22, weight: 700 },
  };
  let y = 18, body = '';
  lines.forEach((ln) => {
    const st = sty[ln.s] || sty.p;
    if (ln.s === 'break') {
      body += `<line x1="${x0 + 10}" y1="${y + 8}" x2="${x0 + pw - 10}" y2="${y + 8}" stroke="${hex(C.key)}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
      body += `<rect x="${x0 + pw / 2 - 44}" y="${y}" width="88" height="16" fill="#fff"/>` + label(x0 + pw / 2, y + 8, ln.text, { size: 10, color: C.key });
    } else if (ln.s === 'p' && !ln.text) {
      body += `<rect x="${x0 + 14}" y="${y + 4}" width="${pw - 28}" height="5" rx="2" fill="${hex(C.line)}"/><rect x="${x0 + 60}" y="${y + 12}" width="${pw - 74}" height="5" rx="2" fill="${hex(C.line)}"/>`;
      y += 6;
    } else {
      body += label(x0 + pw - 14, y + st.h / 2, ln.text, { size: st.size, color: st.color, anchor: 'start', weight: st.weight });
    }
    if (ln.tag) {
      body += `<line x1="${x0 - 2}" y1="${y + st.h / 2}" x2="${tagW - 2}" y2="${y + st.h / 2}" stroke="${hex(C.amber)}" stroke-width="1.5" stroke-dasharray="3 3"/>`;
      body += `<rect x="2" y="${y + st.h / 2 - 11}" width="${tagW - 6}" height="22" rx="11" fill="${hex(C.amberSoft)}" stroke="${hex(C.amberDark)}"/>`;
      body += label(2 + (tagW - 6) / 2, y + st.h / 2, ln.tag, { size: 10.5, color: C.amberDark, ltr: /^[A-Za-z]/.test(ln.tag) });
    }
    y += st.h;
  });
  const h = y + 14;
  return svg(x0 + pw + 4, h, `<rect x="${x0}" y="4" width="${pw}" height="${h - 8}" rx="6" fill="#fff" stroke="${hex(C.line)}" stroke-width="1.5"/>` + body);
}

// ---------------------------------------------------------------- web: URL anatomy (left to right, like a real address)
// opts: { parts: [{ text: 'https://', label: 'البروتوكول', tone: 'blue' }, ...] }
function urlParts({ parts = [] } = {}) {
  const tones = { teal: [C.tealSoft, C.teal], amber: [C.amberSoft, C.amberDark], blue: [C.blueSoft, C.blue], plum: [C.plumSoft, C.plum], key: [C.keySoft, C.key], green: [C.greenSoft, C.green] };
  const cw = 8.6; // monospace char width at 15px
  const widths = parts.map((p) => Math.max(clean(p.text).length * cw + 18, 86));
  const w = widths.reduce((a, b) => a + b, 0) + 12, h = 104;
  let x = 6, body = '';
  parts.forEach((p, i) => {
    const [fill, stroke] = tones[p.tone || ['blue', 'teal', 'amber', 'plum', 'green', 'key'][i % 6]];
    const bw = widths[i];
    body += `<rect x="${x}" y="10" width="${bw - 4}" height="38" rx="7" fill="${hex(fill)}" stroke="${hex(stroke)}" stroke-width="2"/>`;
    body += `<text x="${x + (bw - 4) / 2}" y="29" font-size="15" font-weight="700" fill="${hex(stroke)}" text-anchor="middle" dominant-baseline="central" font-family="Consolas, monospace" direction="ltr">${esc(clean(p.text))}</text>`;
    body += `<path d="M${x + 6},56 V62 H${x + bw - 10} V56" fill="none" stroke="${hex(stroke)}" stroke-width="1.6"/>`;
    body += label(x + (bw - 4) / 2, 80, p.label, { size: 12.5, color: stroke });
    x += bw;
  });
  return svg(w, h, body);
}

// ---------------------------------------------------------------- web: browser window showing a rendered page
// opts: { url, tab, lines: [{ s: 'h1'|'h2'|'p'|'link'|'li'|'oli'|'img'|'btn'|'table', text }], ltr, w }
function browser({ url = 'https://', tab = 'صفحتي', lines = [], ltr = false, w = 420 } = {}) {
  const pad = 16, x0 = 8, top = 74;
  let y = top + 12, body = '';
  const ax = ltr ? x0 + pad : w - x0 - pad, anchor = 'start';
  let n = 0;
  lines.forEach((ln) => {
    const t = clean(ln.text);
    if (ln.s === 'h1') { body += label(ax, y + 12, t, { size: 20, color: C.ink, anchor, weight: 800, ltr }); y += 34; }
    else if (ln.s === 'h2') { body += label(ax, y + 10, t, { size: 15.5, color: C.teal, anchor, weight: 800, ltr }); y += 28; }
    else if (ln.s === 'link') { body += label(ax, y + 9, t, { size: 13, color: '1A4FC4', anchor, weight: 600, ltr }); const tw = t.length * 6.6; body += `<line x1="${ltr ? ax : ax - tw}" y1="${y + 18}" x2="${ltr ? ax + tw : ax}" y2="${y + 18}" stroke="#1A4FC4" stroke-width="1.2"/>`; y += 24; }
    else if (ln.s === 'li' || ln.s === 'oli') { n = ln.s === 'oli' ? n + 1 : 0; const bx = ltr ? ax + 6 : ax - 6; body += ln.s === 'li' ? `<circle cx="${bx}" cy="${y + 9}" r="3" fill="${hex(C.text)}"/>` : label(bx, y + 9, `${n}.`, { size: 12.5, color: C.text, ltr: true }); body += label(ltr ? ax + 18 : ax - 18, y + 9, t, { size: 12.5, color: C.text, anchor, weight: 500, ltr }); y += 22; }
    else if (ln.s === 'img') { const iw = 150, ih = 82, ix = ltr ? ax : ax - iw; body += `<rect x="${ix}" y="${y + 2}" width="${iw}" height="${ih}" rx="6" fill="${hex(C.blueSoft)}" stroke="${hex(C.blue)}"/><path d="M${ix + 14},${y + ih - 10} l34,-34 l22,22 l14,-12 l30,24 z" fill="${hex(C.teal)}" opacity=".75"/><circle cx="${ix + iw - 28}" cy="${y + 22}" r="9" fill="${hex(C.amber)}"/>${t ? label(ix + iw / 2, y + ih + 12, t, { size: 10.5, color: C.muted, weight: 500 }) : ''}`; y += ih + (t ? 26 : 12); }
    else if (ln.s === 'btn') { const bw = Math.max(80, t.length * 8 + 24), bx = ltr ? ax : ax - bw; body += `<rect x="${bx}" y="${y + 2}" width="${bw}" height="26" rx="6" fill="${hex(C.teal)}"/>` + label(bx + bw / 2, y + 15, t, { size: 12.5, color: C.white }); y += 34; }
    else if (ln.s === 'table') { const rows = t.split('|').map((r) => r.split(',')); const cw = Math.min(110, (w - 2 * x0 - 2 * pad) / rows[0].length); const tw = cw * rows[0].length, tx = ltr ? ax : ax - tw; rows.forEach((r, ri) => { r.forEach((c, ci) => { const cx = ltr ? tx + ci * cw : tx + tw - (ci + 1) * cw; body += `<rect x="${cx}" y="${y}" width="${cw}" height="24" fill="${ri ? '#fff' : hex(C.tealSoft)}" stroke="${hex(C.line)}"/>` + label(cx + cw / 2, y + 12, c.trim(), { size: 11.5, color: ri ? C.text : C.teal, weight: ri ? 500 : 800 }); }); y += 24; }); y += 10; }
    else { body += label(ax, y + 9, t, { size: 12.5, color: C.muted, anchor, weight: 500, ltr }); y += 22; }
  });
  const h = y + 14;
  const frame = `<rect x="${x0}" y="6" width="${w - 2 * x0}" height="${h - 10}" rx="10" fill="#fff" stroke="${hex(C.ink)}" stroke-width="2"/>
    <path d="M${x0},${top - 2} H${w - x0}" stroke="${hex(C.line)}" stroke-width="1.5"/>
    <rect x="${x0 + 1}" y="7" width="${w - 2 * x0 - 2}" height="${top - 10}" rx="9" fill="${hex(C.sand)}"/>
    <circle cx="${x0 + 16}" cy="20" r="5" fill="#E5534B"/><circle cx="${x0 + 32}" cy="20" r="5" fill="#E9B43A"/><circle cx="${x0 + 48}" cy="20" r="5" fill="#3FB950"/>
    <rect x="${x0 + 64}" y="10" width="150" height="22" rx="6" fill="#fff" stroke="${hex(C.line)}"/>${label(x0 + 139, 21, tab, { size: 11, color: C.ink })}
    <rect x="${x0 + 10}" y="38" width="${w - 2 * x0 - 20}" height="26" rx="13" fill="#fff" stroke="${hex(C.line)}"/>
    <text x="${x0 + 22}" y="51" font-size="12.5" font-weight="600" fill="${hex(C.text)}" dominant-baseline="central" font-family="Consolas, monospace" direction="ltr">🔒 ${esc(clean(url))}</text>`;
  return svg(w, h, frame + body);
}

const registry = {
  url: (o) => urlParts(o),
  browser: (o) => browser(o),
  star: (o) => star(o),
  'star-ip': (o) => star({ ...o, ips: true }),
  bus: () => bus(),
  ring: () => ring(),
  'hub-switch': () => hubSwitch(),
  process: (o) => processChain(o),
  tree: (o) => tree(o),
  flow: (o) => flow(o),
  'flow-symbols': () => flowSymbols(),
  grid: (o) => grid(o),
  bars: (o) => bars(o),
  page: (o) => page(o),
};

function render(name, opts = {}) {
  const fn = registry[name];
  if (!fn) throw new Error(`Unknown diagram: ${name}`);
  return fn(opts);
}

module.exports = { render, registry };
