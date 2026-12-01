// Lesson plan (مذكرة) as an editable Word document, A4 landscape, right-to-left.
const fs = require('fs');
const d = require('docx');
const cfg = require('../config');
const { parse, splitDir } = require('./markup');
const C = cfg.colors;
const F = cfg.fonts.office;

const font = { ascii: F, hAnsi: F, cs: F, eastAsia: F };
const PAGE_W = 16838, PAGE_H = 11906, MARGIN = 680; // A4, 12 mm margins
const CONTENT_W = PAGE_W - 2 * MARGIN; // 15478

function runs(str, base = {}) {
  const size = base.size || 20;
  return parse(str).map((r) => {
    if (r.code) {
      return new d.TextRun({ text: r.text, font: { ascii: 'Consolas', hAnsi: 'Consolas', cs: F }, size: size - 2, sizeComplexScript: size - 2, color: base.color || C.text });
    }
    const bold = base.bold || r.bold || r.key;
    // Latin/number expressions become their own left-to-right runs (LRE…PDF) so Word keeps
    // "avg ≥ 10" or "Read(x)" in reading order inside the Arabic sentence.
    return splitDir(r.text).filter((c) => c.text).map((c) => new d.TextRun({
      text: c.ltr ? '‪' + c.text + '‬' : c.text,
      font,
      size,
      sizeComplexScript: size,
      bold,
      boldComplexScript: bold,
      rightToLeft: !c.ltr,
      color: r.key && !base.noKey ? C.key : base.color || C.text,
    }));
  }).flat();
}

function para(str, o = {}) {
  return new d.Paragraph({
    bidirectional: true,
    alignment: o.align,
    spacing: { before: o.before ?? 0, after: o.after ?? 40, line: o.line ?? 264 },
    numbering: o.bullet ? { reference: 'dash', level: 0 } : undefined,
    keepNext: o.keepNext,
    children: runs(str, o),
  });
}

const border = (c = C.line, sz = 6) => ({ style: d.BorderStyle.SINGLE, size: sz, color: c });
const borders = (c, sz) => ({ top: border(c, sz), bottom: border(c, sz), left: border(c, sz), right: border(c, sz) });
const noBorders = { top: { style: d.BorderStyle.NONE, size: 0, color: 'FFFFFF' }, bottom: { style: d.BorderStyle.NONE, size: 0, color: 'FFFFFF' }, left: { style: d.BorderStyle.NONE, size: 0, color: 'FFFFFF' }, right: { style: d.BorderStyle.NONE, size: 0, color: 'FFFFFF' } };

function cell(children, w, o = {}) {
  return new d.TableCell({
    width: { size: w, type: d.WidthType.DXA },
    shading: o.fill ? { fill: o.fill, type: d.ShadingType.CLEAR, color: 'auto' } : undefined,
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    verticalAlign: o.vAlign || d.VerticalAlign.TOP,
    borders: o.borders || borders(C.line, 6),
    columnSpan: o.span,
    children: Array.isArray(children) ? children : [children],
  });
}

const list = (items, o = {}) => (items || []).map((t) => para(t, { bullet: items.length > 1 || o.forceBullet, size: o.size || 19, ...o }));

function build(L) {
  const kindWord = L.kind === 'theory' ? 'النظري' : 'التطبيقي';
  // LRE…PDF keeps "17-4" in reading order inside right-to-left paragraphs (otherwise Word shows 4-17)
  const memoNo = `‪${L.code || String(L.unit).padStart(2, '0')}-${L.session}‬`;
  const track = cfg.tracks[L.track || 'common'];
  const minutes = L.memo.phases.reduce((a, p) => a + (p.minutes || 0), 0);

  // 1) Title band
  const band = new d.Table({
    width: { size: CONTENT_W, type: d.WidthType.DXA },
    columnWidths: [4400, 6678, 4400],
    visuallyRightToLeft: true,
    rows: [
      new d.TableRow({
        children: [
          cell([para(`${cfg.school}`, { bold: true, color: C.white, size: 20 }), para(`الأستاذ(ة): ${cfg.teacher || '..............................'}`, { color: C.white, size: 19 })], 4400, { fill: C.ink, borders: noBorders, vAlign: d.VerticalAlign.CENTER }),
          cell([para(`مذكرة الدرس ${kindWord} (${memoNo})`, { bold: true, color: C.white, size: 30, align: d.AlignmentType.CENTER, after: 0 }), para(`${L.title}${L.partTitle ? ' — ' + L.partTitle : ''}`, { color: 'F3D9A6', size: 21, bold: true, align: d.AlignmentType.CENTER, before: 60 })], 6678, { fill: C.teal, borders: noBorders, vAlign: d.VerticalAlign.CENTER }),
          cell([para(`السنة الدراسية: ${cfg.year}`, { color: C.white, size: 19 }), para(`المادة: ${cfg.subject}`, { color: C.white, size: 19, bold: true })], 4400, { fill: C.ink, borders: noBorders, vAlign: d.VerticalAlign.CENTER }),
        ],
      }),
    ],
  });

  // 2) Technical card: label/value pairs in 3 couples per row
  const pair = (label, value, wl, wv) => [cell(para(label, { bold: true, color: C.ink, size: 18 }), wl, { fill: C.tealSoft }), cell(para(value, { size: 18 }), wv)];
  const W = [1700, 3459, 1700, 3459, 1700, 3460];
  const techRows = [
    [['المستوى', cfg.level], ['المجال التعلّمي', `${L.domainNo}: ${L.domain}`], ['نوع الحصة', L.kind === 'theory' ? 'درس نظري (القسم كاملًا)' : 'حصة تطبيقية (بالأفواج في المخبر)']],
    [['الأقسام', track], ['الوحدة التعليمية', `${L.code || String(L.unit).padStart(2, '0')}: ${L.title}`], ['المدة الزمنية', `${minutes} دقيقة — الحصة ${L.session} من ${L.sessions}`]],
  ];
  const tech = new d.Table({
    width: { size: CONTENT_W, type: d.WidthType.DXA },
    columnWidths: W,
    visuallyRightToLeft: true,
    rows: [
      ...techRows.map((r) => new d.TableRow({ children: r.flatMap(([a, b], i) => pair(a, b, W[i * 2], W[i * 2 + 1])) })),
      // wording of the official progression: target competency + how its mastery is evaluated
      new d.TableRow({
        children: L.unitEval
          ? [
              cell(para('الكفاءة المستهدفة', { bold: true, color: C.ink, size: 18 }), W[0], { fill: C.tealSoft }),
              cell(para(L.competency, { size: 18 }), W[1] + W[2] + W[3], { span: 3 }),
              cell(para('تقييم مدى التحكم في الكفاءة', { bold: true, color: C.ink, size: 17 }), W[4], { fill: C.tealSoft }),
              cell(para(L.unitEval, { size: 18 }), W[5]),
            ]
          : [cell(para('الكفاءة المستهدفة', { bold: true, color: C.ink, size: 18 }), W[0], { fill: C.tealSoft }), cell(para(L.competency, { size: 18 }), CONTENT_W - W[0], { span: 5 })],
      }),
      new d.TableRow({ children: [cell(para('أهداف الحصة', { bold: true, color: C.ink, size: 18 }), W[0], { fill: C.tealSoft }), cell(list(L.objectives, { size: 18 }), CONTENT_W - W[0], { span: 5 })] }),
      new d.TableRow({
        children: [
          cell(para('المكتسبات القبلية', { bold: true, color: C.ink, size: 18 }), W[0], { fill: C.tealSoft }),
          cell(para(L.prior || '—', { size: 18 }), W[1] + W[2] + W[3], { span: 3 }),
          cell(para('الوسائل', { bold: true, color: C.ink, size: 18 }), W[4], { fill: C.tealSoft }),
          cell(para((L.materials || []).join('، '), { size: 18 }), W[5]),
        ],
      }),
    ],
  });

  // 3) Main progression table
  const cols = [
    ['المرحلة', 1450],
    ['المدة', 650],
    ['مؤشرات الكفاءة', 2050],
    ['السير المنهجي — نشاط الأستاذ', 4778],
    ['نشاط المتعلّم والإجابات المنتظرة', 3000],
    ['الاستراتيجية والوسائل', 1550],
    ['التقويم المرحلي', 2000],
  ];
  const widths = cols.map((c) => c[1]);
  const headRow = new d.TableRow({
    tableHeader: true,
    children: cols.map(([t, w]) => cell(para(t, { bold: true, color: C.white, size: 18, align: d.AlignmentType.CENTER, after: 0 }), w, { fill: C.ink, borders: borders(C.ink, 6), vAlign: d.VerticalAlign.CENTER })),
  });
  const bodyRows = L.memo.phases.map((p, i) => {
    const last = i === L.memo.phases.length - 1;
    const tint = i === 0 ? C.amberSoft : last ? C.plumSoft : C.tealSoft;
    return new d.TableRow({
      cantSplit: false,
      children: [
        cell(para(p.name, { bold: true, color: C.ink, size: 19, align: d.AlignmentType.CENTER }), widths[0], { fill: tint, vAlign: d.VerticalAlign.CENTER }),
        cell(para(`${p.minutes} د`, { bold: true, color: C.teal, size: 19, align: d.AlignmentType.CENTER }), widths[1], { vAlign: d.VerticalAlign.CENTER }),
        cell(list([].concat(p.indicator || []), { size: 18 }), widths[2]),
        cell(list(p.teacher, { size: 18 }), widths[3]),
        cell(list(p.student, { size: 18 }), widths[4]),
        cell([...list([].concat(p.strategy || []), { size: 18, bold: true, color: C.teal }), ...list([].concat(p.means || []), { size: 17, color: C.muted })], widths[5]),
        cell(list([].concat(p.eval || []), { size: 18 }), widths[6]),
      ],
    });
  });
  const main = new d.Table({ width: { size: CONTENT_W, type: d.WidthType.DXA }, columnWidths: widths, visuallyRightToLeft: true, rows: [headRow, ...bodyRows] });

  // 4) After-session notes
  const notes = new d.Table({
    width: { size: CONTENT_W, type: d.WidthType.DXA },
    columnWidths: [11478, 4000],
    visuallyRightToLeft: true,
    rows: [
      new d.TableRow({
        children: [
          cell([para('ملاحظات بعد الحصة (صعوبات، تعديلات، مدى تحقق الأهداف):', { bold: true, color: C.ink, size: 18 }), para('', { after: 240 }), para('', { after: 240 })], 11478, { fill: C.sand }),
          cell([para('إمضاء الأستاذ(ة):', { bold: true, color: C.ink, size: 18 })], 4000, { fill: C.sand }),
        ],
      }),
    ],
  });

  const gap = () => new d.Paragraph({ spacing: { before: 0, after: 100 }, children: [] });

  return new d.Document({
    creator: cfg.school,
    title: `مذكرة ${memoNo} — ${L.title}`,
    styles: { default: { document: { run: { font, size: 20 }, paragraph: { spacing: { after: 40 } } } } },
    numbering: {
      config: [{ reference: 'dash', levels: [{ level: 0, format: d.LevelFormat.BULLET, text: '▪', alignment: d.AlignmentType.START, style: { paragraph: { indent: { start: 260, hanging: 200 } }, run: { color: C.amber } } }] }],
    },
    sections: [
      {
        properties: { page: { size: { width: 11906, height: 16838, orientation: d.PageOrientation.LANDSCAPE }, margin: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN } } },
        footers: {
          default: new d.Footer({
            children: [para(`${cfg.school} — ${cfg.subject} — ${cfg.year}    |    مذكرة ${memoNo}`, { size: 15, color: C.muted, align: d.AlignmentType.CENTER })],
          }),
        },
        children: [band, gap(), tech, gap(), main, gap(), notes],
      },
    ],
  });
}

async function renderDocx(L, outFile) {
  const buf = await d.Packer.toBuffer(build(L));
  fs.writeFileSync(outFile, buf);
}

module.exports = { renderDocx };
