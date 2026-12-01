// Classroom projection deck (teacher version) built from the same lesson data.
// Students copy the coloured key words onto their fill-in sheet.
const PptxGenJS = require('pptxgenjs');
const cfg = require('../config');
const { parse, plain, splitDir, codeParts } = require('./markup');
const C = cfg.colors;
const F = cfg.fonts.deck;

const SW = 13.333, SH = 7.5;
const MX = 0.6;               // side margin
const CW = SW - 2 * MX;       // content width
const TOP = 1.4, BOTTOM = 6.9;
const BODY = 21, NOTE = 19, SMALL = 17; // projection sizes: students copy from the screen

// ---------- text helpers ----------
// Arabic text is tagged ar-DZ (correct bidi for brackets and punctuation). Every Latin/number
// expression ("x = -b / a", "Read(x)", "RJ45") goes into ONE en-US run wrapped in LRE…PDF marks:
// PowerPoint orders neutral characters by the run's language, so splitting an expression into
// several runs flips it ("2 * x ← y"). en-US also keeps Western digits.
const LRE = String.fromCharCode(0x202a), RLE = String.fromCharCode(0x202b), PDF = String.fromCharCode(0x202c);
function textRuns(str, o = {}) {
  const out = [];
  // A text that is ONE instruction with an Arabic message, e.g. `Write("المجموع = ", s)` in a table
  // cell: PowerPoint orders runs by paragraph direction, so the paragraph itself must be left-to-right.
  const all = parse(str);
  if (o.rtl !== false && all.length === 1 && all[0].code && /[؀-ۿ]/.test(all[0].text)) return textRuns(str, { ...o, rtl: false });
  for (const r of parse(str)) {
    const options = {
      bold: !!(o.bold || r.bold || r.key),
      color: r.key ? (o.keyColor || C.key) : r.bold ? (o.boldColor || o.color || C.ink) : (o.color || C.text),
      fontFace: r.code ? 'Consolas' : F,
      rtlMode: o.rtl !== false,
    };
    if (o.rtl === false) {
      // code block: Latin in Consolas, Arabic phrases in the deck font (joined letters)
      // newlines are emitted as explicit breakLine runs (pptxgenjs mis-splits "\n" inside mixed runs)
      r.text.split('\n').forEach((line, li, lines) => {
        for (const part of codeParts(line)) {
          out.push({ text: part.ar ? RLE + part.text + PDF : part.text, options: { ...options, fontFace: part.ar ? F : 'Consolas', lang: part.ar ? 'ar-DZ' : 'en-US' } });
        }
        if (li < lines.length - 1) out.push({ text: '', options: { ...options, fontFace: 'Consolas', breakLine: true } });
      });
      continue;
    }
    if (r.code && !/[؀-ۿ]/.test(r.text)) {
      out.push({ text: LRE + r.text + PDF, options: { ...options, lang: 'en-US' } });
      continue;
    }
    for (const part of splitDir(r.text)) {
      if (!part.text) continue;
      // Arabic inside inline code (e.g. "ناجح") uses the deck font so its letters join
      const face = r.code && !part.ltr ? F : options.fontFace;
      out.push({ text: part.ltr ? LRE + part.text + PDF : part.text, options: { ...options, fontFace: face, lang: part.ltr ? 'en-US' : 'ar-DZ' } });
    }
  }
  return out.length ? out : [{ text: '', options: {} }];
}

// Rough height estimate (inches) for Arabic text at a given width/size.
function estH(str, wIn, pt, lineH = 1.4) {
  const charsPerLine = Math.max(8, (wIn * 72) / (pt * 0.46));
  const paras = String(plain(str)).split('\n');
  const lines = paras.reduce((a, p) => a + Math.max(1, Math.ceil(p.length / charsPerLine)), 0);
  return (lines * pt * lineH) / 72 + 0.18;
}

function addRtlText(slide, str, x, y, w, h, o = {}) {
  slide.addText(textRuns(str, o), {
    x, y, w, h,
    fontFace: F, fontSize: o.size || 18, color: o.color || C.text,
    align: o.align || 'right', valign: o.valign || 'top', rtlMode: true,
    margin: o.margin ?? [4, 8, 4, 8], isTextBox: true,
    fill: o.fill ? { color: o.fill } : undefined,
    rectRadius: o.radius, shape: o.radius ? 'roundRect' : undefined,
    paraSpaceAfter: 4, bold: o.bold,
  });
}

function bulletsRuns(items, o = {}) {
  const out = [];
  items.forEach((it, i) => {
    const rs = textRuns(it, o);
    rs[0].options = { ...rs[0].options, bullet: { code: '25AA' }, indentLevel: 0 };
    if (i < items.length - 1) rs[rs.length - 1].options.breakLine = true;
    out.push(...rs);
  });
  return out;
}

function pill(slide, label, x, y, w, fill, color = C.white) {
  slide.addText(label, {
    x, y, w, h: 0.42, shape: 'roundRect', rectRadius: 0.08, fill: { color: fill }, color, bold: true,
    fontFace: F, fontSize: 14, align: 'center', valign: 'middle', rtlMode: true, margin: 0, isTextBox: true,
  });
}

// ---------- block measuring + drawing ----------
const LABEL_W = 1.35;
// Current drawing region (x, width). Blocks normally use the full content width; a "split"
// block draws its text column and its diagram side by side by narrowing the region.
let RX = MX, RW = CW;
const bodyW = () => RW - LABEL_W - 0.2;
function inRegion(x, w, fn) {
  const px = RX, pw = RW;
  RX = x; RW = w;
  try { return fn(); } finally { RX = px; RW = pw; }
}

// Column widths (right-to-left order), font size and row heights of a table block.
function tableGeom(b) {
  const cols = (b.head || b.rows[0]).length;
  const pt = b.big ? BODY : 18;
  let colW = Array(cols).fill(RW / cols);
  if (b.rowHead !== false && cols === 2) colW = [RW * 0.27, RW * 0.73];
  else if (b.rowHead !== false && cols > 2) { const first = RW * 0.22; colW = [first, ...Array(cols - 1).fill((RW - first) / (cols - 1))]; }
  const rowH = b.rows.map((r) => Math.max(b.big ? 0.75 : 0.5, ...r.map((c, i) => estH(c, colW[i] - 0.25, pt, 1.25))));
  return { colW, pt, rowH };
}

// Height of a diagram on a slide: as large as fits, never distorted.
function diagramH(b, raster) {
  const img = raster(b.name, b.opts);
  const maxH = b.slideH || (img.ratio < 1.3 ? 4.9 : 3.4);
  return Math.min(maxH, RW / img.ratio);
}

// A split block with one column holding a single diagram: returns both column geometries.
function isSideBySide(b) {
  return b.type === 'split' && b.blocks.length === 2 && b.blocks.some((c) => c.length === 1 && c[0].type === 'diagram');
}
function splitGeom(b, raster) {
  const di = b.blocks.findIndex((c) => c.length === 1 && c[0].type === 'diagram');
  const diagram = b.blocks[di][0], text = b.blocks[1 - di];
  const img = raster(diagram.name, diagram.opts);
  const cap = diagram.caption ? 0.42 : 0;
  const maxH = BOTTOM - TOP - 0.1 - cap;
  const dw = Math.min(RW * 0.44, Math.max(3.2, maxH * img.ratio));
  const diagH = Math.min(maxH, dw / img.ratio) + cap;
  const tw = RW - dw - 0.35;
  const tx = RX + dw + 0.35, dx = RX; // text on the right (read first), diagram on the left
  const textH = inRegion(tx, tw, () => text.reduce((a, t) => a + measure(t, raster) + (t.type === 'sub' ? 0.02 : 0.18), 0));
  return { diagram, text, dw, dx, tw, tx, diagH, textH };
}

function measure(b, raster) {
  switch (b.type) {
    case 'sub': return 0.55;
    case 'p': return estH(b.text, RW, BODY);
    case 'activity': case 'practice': return Math.max(0.55, estH(b.text, bodyW() - 0.2, BODY));
    case 'conclude': return Math.max(0.55, b.items ? b.items.reduce((a, t) => a + estH(t, bodyW() - 0.5, BODY) - 0.1, 0.2) : estH(b.text, bodyW(), BODY));
    case 'note': return 0.5 + (b.items ? b.items.reduce((a, t) => a + estH(t, RW - 0.6, NOTE) - 0.1, 0.1) : estH(b.text, RW - 0.4, NOTE));
    case 'code': return String(b.text).split('\n').length * 0.33 + 0.3;
    case 'answer': return estH(b.q, RW, BODY) + estH(b.a, RW - 0.4, BODY);
    case 'table': {
      const { rowH } = tableGeom(b);
      return rowH.reduce((a, h) => a + h, 0) + (b.head ? 0.5 : 0) + 0.05;
    }
    case 'cards': {
      const cols = b.cols || b.items.length;
      const rows = Math.ceil(b.items.length / cols);
      const cw = (RW - (cols - 1) * 0.25) / cols;
      const one = Math.max(...b.items.map((c) => 0.5 + (c.diagram ? 1.45 : 0) + estH(c.text || '', cw - 0.2, SMALL)));
      return rows * one + (rows - 1) * 0.2;
    }
    case 'steps': {
      const perRow = RW < 8 ? 2 : 4;
      const rows = Math.ceil(b.items.length / perRow);
      return (b.title ? 0.45 : 0) + rows * 0.95;
    }
    case 'diagram': return diagramH(b, raster) + (b.caption ? 0.42 : 0);
    case 'split': {
      const g = splitGeom(b, raster);
      return Math.max(g.textH, g.diagH);
    }
    default: return 0.6;
  }
}

function draw(slide, b, y, raster) {
  switch (b.type) {
    case 'sub':
      addRtlText(slide, b.text, RX, y, RW, 0.5, { size: 20, bold: true, color: C.teal, margin: [0, 4, 0, 4] });
      return;
    case 'p':
      addRtlText(slide, b.text, RX, y, RW, measure(b), { size: BODY, bold: b.bold, color: b.bold ? C.ink : undefined });
      return;
    case 'activity': case 'practice': case 'conclude': {
      const h = measure(b);
      const spec = {
        activity: ['نشاط ' + (b.n ?? ''), C.amber, C.ink, C.amberSoft],
        practice: ['أتدرّب', C.plum, C.white, C.plumSoft],
        conclude: [b.label || 'أستنتج', C.teal, C.white, null],
      }[b.type];
      pill(slide, spec[0], RX + RW - LABEL_W, y + 0.04, LABEL_W, spec[1], spec[2]);
      const x = RX, w = bodyW();
      if (b.items) {
        slide.addText(bulletsRuns(b.items, { color: C.text }), { x, y, w, h, fontFace: F, fontSize: BODY, align: 'right', valign: 'top', rtlMode: true, margin: [4, 8, 4, 8], isTextBox: true, paraSpaceAfter: 4 });
      } else {
        addRtlText(slide, (b.type === 'practice' ? '☐ ' : '') + b.text, x, y, w, h, { size: BODY, fill: spec[3], radius: spec[3] ? 0.08 : undefined });
      }
      return;
    }
    case 'note': {
      const h = measure(b);
      slide.addShape('roundRect', { x: RX, y, w: RW, h, rectRadius: 0.1, fill: { color: b.tone === 'warn' ? C.keySoft : C.tealSoft }, line: { color: b.tone === 'warn' ? C.keySoft : C.tealSoft } });
      addRtlText(slide, (b.tone === 'warn' ? '⚠ ' : '💡 ') + (b.title || ''), RX + 0.1, y + 0.05, RW - 0.2, 0.42, { size: 19, bold: true, color: C.ink });
      if (b.items) slide.addText(bulletsRuns(b.items), { x: RX + 0.2, y: y + 0.45, w: RW - 0.4, h: h - 0.5, fontFace: F, fontSize: NOTE, align: 'right', valign: 'top', rtlMode: true, margin: [2, 8, 2, 8], isTextBox: true, paraSpaceAfter: 3 });
      else addRtlText(slide, b.text, RX + 0.2, y + 0.45, RW - 0.4, h - 0.5, { size: NOTE });
      return;
    }
    case 'code': {
      const h = measure(b);
      slide.addText(textRuns(b.text, { color: 'E8F1EF', keyColor: 'FFB4A8', rtl: false }), { x: RX + Math.min(1.5, RW * 0.08), y, w: RW - 2 * Math.min(1.5, RW * 0.08), h, fontFace: 'Consolas', fontSize: NOTE, color: 'E8F1EF', fill: { color: C.ink }, align: 'left', valign: 'middle', margin: [6, 12, 6, 12], isTextBox: true, shape: 'roundRect', rectRadius: 0.08 });
      return;
    }
    case 'answer': {
      const qh = estH(b.q, RW, BODY);
      addRtlText(slide, b.q, RX, y, RW, qh, { size: BODY, bold: true, color: C.ink });
      addRtlText(slide, '[[' + b.a + ']]', RX + 0.2, y + qh, RW - 0.2, measure(b) - qh, { size: BODY });
      return;
    }
    case 'table': {
      const { colW, pt, rowH } = tableGeom(b);
      const cellOpts = (txt, o = {}) => ({ text: textRuns(txt, o), options: { fontFace: F, fontSize: pt, align: 'right', valign: 'middle', rtlMode: true, margin: [3, 8, 3, 8], fill: o.fill ? { color: o.fill } : undefined, color: o.color || C.text, bold: o.bold } });
      const rows = [];
      if (b.head) rows.push([...b.head].reverse().map((h) => cellOpts(h, { fill: C.teal, color: C.white, bold: true, boldColor: C.white })));
      for (const r of b.rows) rows.push([...r].reverse().map((c, i) => cellOpts(c, i === r.length - 1 && b.rowHead !== false ? { fill: C.tealSoft, bold: true } : {})));
      slide.addTable(rows, { x: RX, y, w: RW, colW: [...colW].reverse(), rowH: b.head ? [0.5, ...rowH] : rowH, border: { type: 'solid', pt: 1.25, color: C.line }, autoPage: false });
      return;
    }
    case 'cards': {
      const cols = b.cols || b.items.length;
      const cw = (RW - (cols - 1) * 0.25) / cols;
      const rows = Math.ceil(b.items.length / cols);
      const ch = (measure(b) - (rows - 1) * 0.2) / rows;
      b.items.forEach((c, i) => {
        const r = Math.floor(i / cols), k = i % cols;
        const x = RX + RW - (k + 1) * cw - k * 0.25; // right-to-left placement
        const yy = y + r * (ch + 0.2);
        slide.addShape('roundRect', { x, y: yy, w: cw, h: ch, rectRadius: 0.1, fill: { color: C.white }, line: { color: C.line, width: 1.75 }, shadow: { type: 'outer', color: '000000', opacity: 0.12, blur: 4, offset: 1.5, angle: 90 } });
        addRtlText(slide, c.title, x + 0.05, yy + 0.05, cw - 0.1, 0.42, { size: 19, bold: true, color: C.ink });
        if (c.en) slide.addText(c.en, { x: x + 0.1, y: yy + 0.08, w: cw / 2, h: 0.35, fontFace: F, fontSize: 11, color: C.muted, align: 'left', isTextBox: true, margin: 0 });
        let ty = yy + 0.48;
        if (c.diagram) {
          const img = raster(c.diagram, c.opts);
          const ih = Math.min(1.35, (cw - 0.3) / img.ratio), iw = ih * img.ratio;
          slide.addImage({ data: img.data, x: x + (cw - iw) / 2, y: ty, w: iw, h: ih });
          ty += 1.45;
        }
        addRtlText(slide, c.text || '', x + 0.05, ty, cw - 0.1, yy + ch - ty - 0.05, { size: SMALL });
      });
      return;
    }
    case 'steps': {
      let yy = y;
      if (b.title) { addRtlText(slide, '▸ ' + b.title, RX, yy, RW, 0.42, { size: 17, bold: true, color: C.amberDark }); yy += 0.45; }
      const perRow = RW < 8 ? 2 : 4, gap = 0.45, w = (RW - (perRow - 1) * gap) / perRow, h = 0.85;
      b.items.forEach((s, i) => {
        const r = Math.floor(i / perRow), k = i % perRow;
        const x = RX + RW - (k + 1) * w - k * gap;
        const cy = yy + r * 0.95;
        slide.addShape('roundRect', { x, y: cy, w, h, rectRadius: 0.08, fill: { color: s[2] ? C.amberSoft : C.white }, line: { color: s[2] ? C.amber : C.line, width: 1.75, dashType: s[2] ? 'dash' : 'solid' } });
        slide.addText(s[0], { x, y: cy + 0.05, w, h: 0.38, fontFace: F, fontSize: s[0].length > 22 ? 13 : 16, fit: 'shrink', bold: true, color: C.ink, align: 'center', margin: 0, isTextBox: true });
        slide.addText(textRuns(s[1] || '', { color: C.muted }), { x, y: cy + 0.42, w, h: 0.36, fontFace: F, fontSize: 14, align: 'center', rtlMode: true, margin: 0, isTextBox: true });
        slide.addText(String(i + 1), { x: x + w - 0.2, y: cy - 0.12, w: 0.3, h: 0.3, shape: 'ellipse', fill: { color: C.amber }, color: C.white, fontFace: F, fontSize: 11, bold: true, align: 'center', valign: 'middle', margin: 0, isTextBox: true });
        if (i < b.items.length - 1 && k < perRow - 1) slide.addText('←', { x: x - gap, y: cy + 0.2, w: gap, h: 0.4, fontFace: F, fontSize: BODY, bold: true, color: C.amber, align: 'center', margin: 0, isTextBox: true });
      });
      return;
    }
    case 'diagram': {
      const img = raster(b.name, b.opts);
      const ih = diagramH(b, raster), iw = ih * img.ratio;
      slide.addImage({ data: img.data, x: RX + (RW - iw) / 2, y, w: iw, h: ih });
      if (b.caption) addRtlText(slide, b.caption, RX, y + ih + 0.05, RW, 0.38, { size: 15, color: C.muted, align: 'center' });
      return;
    }
    case 'split': {
      const g = splitGeom(b, raster);
      let yy = y;
      inRegion(g.tx, g.tw, () => g.text.forEach((t) => { draw(slide, t, yy, raster); yy += measure(t, raster) + (t.type === 'sub' ? 0.02 : 0.18); }));
      inRegion(g.dx, g.dw, () => draw(slide, { ...g.diagram, slideH: g.diagH - (g.diagram.caption ? 0.42 : 0) }, y, raster));
      return;
    }
    default:
      throw new Error('slides: unknown block ' + b.type);
  }
}

// ---------- slide frames ----------
// Unit title in the footer, written per slide so its right-to-left order is kept.
function footerTitle(s, L) {
  addRtlText(s, L.title, SW - MX - 5, 7.0, 5, 0.3, { size: 11, color: C.muted, margin: 0 });
}

function frame(pres, L, secTitle, secN) {
  const s = pres.addSlide({ masterName: 'CONTENT' });
  footerTitle(s, L);
  s.addText(String(secN), { x: SW - MX - 0.55, y: 0.42, w: 0.55, h: 0.55, shape: 'ellipse', fill: { color: C.teal }, color: C.white, fontFace: F, fontSize: 20, bold: true, align: 'center', valign: 'middle', margin: 0, isTextBox: true });
  addRtlText(s, secTitle, MX + 2.5, 0.35, CW - 3.2, 0.7, { size: 30, bold: true, color: C.ink, valign: 'middle', margin: [0, 4, 0, 4] });
  return s;
}

function flatten(blocks, raster) {
  return blocks.flatMap((b) => {
    if (b.type !== 'split') return [b];
    if (isSideBySide(b) && splitGeom(b, raster).textH <= BOTTOM - TOP) return [b];
    return b.blocks.flat();
  });
}

async function renderPptx(L, outFile, raster) {
  const pres = new PptxGenJS();
  pres.layout = 'LAYOUT_WIDE';
  pres.rtlMode = true;
  pres.title = `${L.title} — ${L.partTitle || ''}`;
  pres.theme = { headFontFace: F, bodyFontFace: F };

  pres.defineSlideMaster({
    title: 'CONTENT',
    background: { color: 'FFFFFF' },
    objects: [
      { text: { text: cfg.school, options: { x: MX, y: 7.0, w: 6, h: 0.3, fontFace: F, fontSize: 11, color: C.muted, align: 'left', rtlMode: true } } },
    ],
    slideNumber: { x: SW / 2 - 0.3, y: 7.0, w: 0.6, h: 0.3, fontFace: F, fontSize: 10, color: C.muted, align: 'center' },
  });

  // Title slide
  const t = pres.addSlide();
  t.background = { color: C.ink };
  t.addShape('ellipse', { x: -1.6, y: -2.2, w: 6.4, h: 6.4, fill: { color: C.teal, transparency: 35 }, line: { color: C.teal, transparency: 100 } });
  t.addShape('ellipse', { x: 2.6, y: 5.0, w: 3.2, h: 3.2, fill: { color: C.ink, transparency: 100 }, line: { color: C.amber, width: 18, transparency: 55 } });
  t.addText(`المجال ${L.domainNo}: ${L.domain}`, { x: 5, y: 1.2, w: SW - 5 - MX, h: 0.45, fontFace: F, fontSize: BODY, color: 'CFE3DF', align: 'right', rtlMode: true, isTextBox: true, margin: 0 });
  t.addText(`الوحدة ${L.code || String(L.unit).padStart(2, '0')}`, { x: 5, y: 1.75, w: SW - 5 - MX, h: 0.5, fontFace: F, fontSize: 22, bold: true, color: C.amber, align: 'right', rtlMode: true, isTextBox: true, margin: 0 });
  t.addText(L.title, { x: 4, y: 2.3, w: SW - 4 - MX, h: 1.3, fontFace: F, fontSize: 54, bold: true, color: C.white, align: 'right', rtlMode: true, isTextBox: true, margin: 0 });
  if (L.titleEn) t.addText(L.titleEn, { x: 4, y: 3.55, w: SW - 4 - MX, h: 0.5, fontFace: F, fontSize: 20, color: 'CFE3DF', align: 'right', isTextBox: true, margin: 0 });
  if (L.partTitle) t.addText(L.partTitle, { x: SW - MX - 6.5, y: 4.35, w: 6.5, h: 0.6, shape: 'roundRect', rectRadius: 0.3, fill: { color: C.amber }, fontFace: F, fontSize: 20, bold: true, color: C.ink, align: 'center', valign: 'middle', rtlMode: true, isTextBox: true, margin: 0 });
  t.addText(`${L.kind === 'theory' ? 'الجزء النظري' : 'الجزء التطبيقي'} — الحصة ${L.session}`, { x: 5, y: 5.15, w: SW - 5 - MX, h: 0.45, fontFace: F, fontSize: BODY, color: C.white, align: 'right', rtlMode: true, isTextBox: true, margin: 0 });
  t.addText(`${cfg.school} — ${cfg.year}`, { x: 5, y: 6.7, w: SW - 5 - MX, h: 0.4, fontFace: F, fontSize: 13, color: 'CFE3DF', align: 'right', rtlMode: true, isTextBox: true, margin: 0 });

  // Situation + objectives
  const so = pres.addSlide({ masterName: 'CONTENT' });
  footerTitle(so, L);
  addRtlText(so, 'الوضعية الانطلاقية والأهداف', MX, 0.35, CW, 0.7, { size: 30, bold: true, color: C.ink, valign: 'middle' });
  const half = (CW - 0.35) / 2;
  const sitTxt = L.situation + (L.question ? '\n**' + L.question + '**' : '');
  so.addShape('roundRect', { x: SW - MX - half, y: TOP, w: half, h: 5.2, rectRadius: 0.12, fill: { color: C.amberSoft }, line: { color: C.amberSoft } });
  addRtlText(so, '💡 الوضعية', SW - MX - half + 0.15, TOP + 0.1, half - 0.3, 0.5, { size: 20, bold: true, color: C.ink });
  so.addText(sitTxt.split('\n').flatMap((p, i, a) => { const r = textRuns(p, { boldColor: C.key }); if (i < a.length - 1) r[r.length - 1].options.breakLine = true; return r; }),
    { x: SW - MX - half + 0.15, y: TOP + 0.65, w: half - 0.3, h: 4.4, fontFace: F, fontSize: estH(sitTxt, half - 0.3, BODY) > 4.4 ? 18 : BODY, align: 'right', valign: 'top', rtlMode: true, isTextBox: true, margin: [2, 6, 2, 6], paraSpaceAfter: 6 });
  so.addShape('roundRect', { x: MX, y: TOP, w: half, h: 5.2, rectRadius: 0.12, fill: { color: C.tealSoft }, line: { color: C.tealSoft } });
  addRtlText(so, '🎯 في نهاية الحصة أكون قادرًا على أن:', MX + 0.15, TOP + 0.1, half - 0.3, 0.5, { size: 20, bold: true, color: C.ink });
  so.addText(bulletsRuns(L.objectives), { x: MX + 0.15, y: TOP + 0.65, w: half - 0.3, h: 4.4, fontFace: F, fontSize: 20, align: 'right', valign: 'top', rtlMode: true, isTextBox: true, margin: [2, 6, 2, 6], paraSpaceAfter: 10 });

  // Content
  const place = (sec, title, n, blocks) => {
    let s = frame(pres, L, title, n);
    let y = TOP;
    blocks.forEach((b, i) => {
      let h = measure(b, raster);
      const lonely = b.type === 'sub';
      // keep a sub-heading together with the block it introduces
      const need = lonely && blocks[i + 1] ? h + 0.02 + measure(blocks[i + 1], raster) : h;
      if (y > TOP && y + need > BOTTOM) { s = frame(pres, L, title + ' (تابع)', n); y = TOP; }
      draw(s, b, y, raster);
      y += h + (lonely ? 0.02 : 0.22);
    });
  };
  for (const sec of L.sections) place(sec, sec.title, sec.n, flatten(sec.blocks, raster));

  if (L.summary) {
    place(null, L.summary.title, '★', [{ type: 'table', rows: L.summary.rows, big: true }]);
  }
  if (L.assessment) {
    // questions first (students answer on their sheet), then the correction slide
    const qs = L.assessment.items.map((b) => (b.type === 'answer' ? { type: 'p', text: b.q, bold: true } : b));
    place(null, L.assessment.title || 'تقويم', '✍', qs);
    place(null, 'التصحيح', '✔', L.assessment.items.filter((b) => b.type === 'answer'));
  }

  if (L.glossary?.length) {
    const g = frame(pres, L, 'مصطلحات الحصة', '📖');
    const cols = 2, rows = Math.ceil(L.glossary.length / cols);
    const cw = (CW - 0.4) / cols, rh = Math.min(0.62, 5.2 / rows);
    L.glossary.forEach(([en, ar], i) => {
      const r = i % rows, k = Math.floor(i / rows);
      const x = SW - MX - (k + 1) * cw - k * 0.4, y = TOP + r * rh;
      g.addShape('roundRect', { x, y, w: cw, h: rh - 0.1, rectRadius: 0.06, fill: { color: r % 2 ? C.white : C.sand }, line: { color: C.line, width: 1.25 } });
      g.addText(ar, { x: x + cw / 2, y, w: cw / 2 - 0.1, h: rh - 0.1, fontFace: F, fontSize: 17, bold: true, color: C.ink, align: 'right', valign: 'middle', rtlMode: true, isTextBox: true, margin: [0, 6, 0, 6] });
      g.addText(en, { x: x + 0.1, y, w: cw / 2 - 0.1, h: rh - 0.1, fontFace: F, fontSize: NOTE, color: C.teal, bold: true, align: 'left', valign: 'middle', isTextBox: true, margin: [0, 6, 0, 6] });
    });
  }

  await pres.writeFile({ fileName: outFile });
}

module.exports = { renderPptx };
