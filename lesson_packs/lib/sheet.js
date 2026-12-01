const fonts = require('./fonts');
const fs = require('fs');
// Teacher (complete) and student (fill-in) lesson sheets as printable HTML -> PDF.
const cfg = require('../config');
const { parse, splitDir, codeParts } = require('./markup');
const diagrams = require('./diagrams');
const C = cfg.colors;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function inline(str) {
  return parse(str)
    .map((r) => {
      if (r.code) return `<code dir="ltr">${isolateArabic(esc(r.text))}</code>`;
      // keep every Latin/number expression in reading order inside the Arabic sentence
      const t = splitDir(r.text).map((c) => (c.ltr ? `<span class="ltr" dir="ltr">${esc(c.text)}</span>` : esc(c.text))).join('');
      if (r.key) return `<span class="k">${t}</span>`;
      if (r.bold) return `<b>${t}</b>`;
      return t;
    })
    .join('');
}

// Inside left-to-right code, isolate Arabic phrases so tags keep their order and letters join.
// Arabic inside code: each Arabic phrase (or the whole content of a quoted Arabic string) is isolated
// right-to-left so the surrounding code keeps its left-to-right order.
const isolateArabic = (html) =>
  html
    .split(/(<[^>]+>)/)
    .map((p) => (p.startsWith('<') ? p : codeParts(p.replace(/&quot;/g, '"')).map((c) => (c.ar ? `<bdi class="ar" dir="rtl">${c.text}</bdi>` : c.text.replace(/"/g, '&quot;'))).join('')))
    .join('');

const label = (txt, cls) => `<span class="lbl ${cls}">${txt}</span>`;

let MODE = 'teacher';
function block(b) {
  switch (b.type) {
    case 'p':
      return `<p class="para">${inline(b.text)}</p>`;
    case 'sub':
      return `<h4 class="sub">${inline(b.text)}</h4>`;
    case 'activity':
      return `<div class="row act">${label('نشاط ' + (b.n ?? ''), 'l-act')}<div class="body">${inline(b.text)}</div></div>`;
    case 'conclude': {
      const body = b.items
        ? `<ul>${b.items.map((i) => `<li>${inline(i)}</li>`).join('')}</ul>`
        : inline(b.text);
      return `<div class="row conc">${label(b.label || 'أستنتج', 'l-conc')}<div class="body">${body}</div></div>`;
    }
    case 'practice':
      return `<div class="row prac">${label('أتدرّب', 'l-prac')}<div class="body"><span class="box">☐</span> ${inline(b.text)}</div></div>`;
    case 'note': {
      const body = b.items ? `<ul>${b.items.map((i) => `<li>${inline(i)}</li>`).join('')}</ul>` : `<div>${inline(b.text)}</div>`;
      return `<div class="note ${b.tone || 'tip'}"><div class="note-t">${b.tone === 'warn' ? '⚠' : '💡'} ${inline(b.title || '')}</div>${body}</div>`;
    }
    case 'code':
      return `<pre class="code" dir="ltr">${isolateArabic(inline(b.text))}</pre>`;
    case 'cards': {
      const cols = b.cols || b.items.length;
      return `<div class="cards" style="grid-template-columns:repeat(${cols},1fr)">${b.items
        .map(
          (c) => `<div class="card">
            <div class="card-h">${inline(c.title)}${c.en ? `<span class="en" dir="ltr">${esc(c.en)}</span>` : ''}</div>
            ${c.diagram ? `<div class="dg">${diagrams.render(c.diagram, c.opts)}</div>` : ''}
            <div class="card-b">${inline(c.text || '')}</div></div>`
        )
        .join('')}</div>`;
    }
    case 'table':
      return `<table class="tbl">${b.head ? `<thead><tr>${b.head.map((h) => `<th>${inline(h)}</th>`).join('')}</tr></thead>` : ''}
        <tbody>${b.rows.map((r) => `<tr>${r.map((c, i) => (i === 0 && b.rowHead !== false ? `<th>${inline(c)}</th>` : `<td>${inline(c)}</td>`)).join('')}</tr>`).join('')}</tbody></table>`;
    case 'steps':
      return `<div class="steps">${b.title ? `<div class="steps-t">▸ ${inline(b.title)}</div>` : ''}<div class="chips">${b.items
        .map(
          (s, i) =>
            `<div class="chip${s[2] ? ' hl' : ''}"><span class="num">${i + 1}</span><span class="en" dir="ltr">${esc(s[0])}</span><span class="ar">${inline(s[1] || '')}</span></div>${i < b.items.length - 1 ? '<span class="arr">←</span>' : ''}`
        )
        .join('')}</div></div>`;
    case 'diagram':
      if (b.draw && MODE === 'student') return `<figure class="fig draw"><div class="drawbox"></div>${b.caption ? `<figcaption>✎ ${inline(b.caption)}</figcaption>` : ''}</figure>`;
      return `<figure class="fig"${b.w ? ` style="max-width:${b.w}%;margin-inline:auto"` : ''}>${diagrams.render(b.name, b.opts)}${b.caption ? `<figcaption>${inline(b.caption)}</figcaption>` : ''}</figure>`;
    case 'answer':
      return `<div class="qa"><div class="q">${inline(b.q)}</div><div class="a">${inline('[[' + b.a + ']]')}</div></div>`;
    case 'split':
      return `<div class="split">${b.blocks.map((x) => `<div>${x.map(block).join('')}</div>`).join('')}</div>`;
    default:
      throw new Error('Unknown block type: ' + b.type);
  }
}

function css(mode) {
  const student = mode === 'student';
  return `
  @page { size: A4; margin: 10mm 10mm 12mm; }
  * { box-sizing: border-box; }
  html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body { font-family: ${cfg.fonts.sheet}; color: #${C.text}; font-size: 11pt; font-weight: 500; line-height: 1.7; margin: 0; }
  h1, h2, h3, h4, b, th, .lbl, .card-h { font-weight: 800; }
  b { color: #${C.ink}; }
  code { font-family: Consolas, 'Courier New', monospace; background: #${C.sand}; border: 1.4px solid #${C.line}; border-radius: 4px; padding: 0 4px; font-size: .9em; direction: ltr; unicode-bidi: isolate; white-space: nowrap; }
  .k { ${student
    ? `color: transparent; border-bottom: 1.6px dotted #${C.muted}; padding: 0 1.2em; letter-spacing: .3em; -webkit-text-fill-color: transparent; display: inline-block; min-width: 5em; line-height: 1.5;`
    : `color: #${C.key}; font-weight: 700; background: #${C.keySoft}; border-radius: 3px; padding: 0 3px;`} }
  code .k, .en .k { ${student ? '' : ''} }

  .hdr { background: #${C.ink}; color: #fff; border-radius: 14px; padding: 12px 18px 10px; position: relative; overflow: hidden; }
  .hdr::after { content: ''; position: absolute; left: -40px; top: -60px; width: 220px; height: 220px; border-radius: 50%; background: #${C.teal}; opacity: .55; }
  .hdr::before { content: ''; position: absolute; left: 120px; bottom: -70px; width: 120px; height: 120px; border-radius: 50%; border: 18px solid #${C.amber}; opacity: .35; }
  .hdr > * { position: relative; z-index: 1; }
  .hdr .top { display: flex; justify-content: space-between; font-size: 8.6pt; opacity: .9; }
  .hdr h1 { margin: 2px 0 0; font-size: 21pt; line-height: 1.3; }
  .hdr h1 .en { font-size: 10pt; font-weight: 500; opacity: .85; margin-inline-start: 16px; display: inline-block; }
  .hdr .part { display: inline-block; background: #${C.amber}; color: #${C.ink}; font-weight: 700; font-size: 9pt; border-radius: 20px; padding: 0 12px; margin-top: 2px; }
  .hdr .who { display: flex; gap: 22px; margin-top: 8px; font-size: 9pt; }
  .hdr .who span { flex: 1; border-bottom: 1px dashed rgba(255,255,255,.55); padding-bottom: 2px; }

  .intro { display: grid; grid-template-columns: 1.25fr 1fr; gap: 10px; margin: 10px 0; }
  .panel { border-radius: 12px; padding: 8px 12px; }
  .panel h3 { margin: 0 0 2px; font-size: 11pt; color: #${C.ink}; }
  .sit { background: #${C.amberSoft}; }
  .obj { background: #${C.tealSoft}; }
  .obj ul { margin: 0; padding-inline-start: 18px; }

  .sec { border: 1.8px solid #${C.line}; border-radius: 14px; margin: 10px 0; overflow: hidden; }
  .sec.keep { break-inside: avoid; }
  .sec-h, .sub, .steps-t, .qa .q, .row.act { break-after: avoid; }
  .row, .cards, .card, .tbl, .steps, .note, .fig, .sum, .assess, .qa, .split, .code, .intro, .para { break-inside: avoid; }
  .sec-b > :first-child { break-before: avoid; }
  .sec-h { display: flex; align-items: center; gap: 10px; background: #${C.sand}; padding: 5px 12px; }
  .sec-h .n { width: 26px; height: 26px; border-radius: 50%; background: #${C.teal}; color: #fff; font-weight: 700; display: grid; place-items: center; font-size: 11pt; }
  .sec-h h2 { margin: 0; font-size: 13pt; color: #${C.ink}; flex: 1; }
  .sec-h .en { font-size: 8.5pt; color: #${C.muted}; }
  .sec-b { padding: 6px 12px 8px; }

  .row { display: flex; gap: 10px; align-items: flex-start; margin: 6px 0; }
  .row .body { flex: 1; }
  .lbl { flex: 0 0 auto; min-width: 62px; text-align: center; font-weight: 700; font-size: 9pt; border-radius: 6px; padding: 1px 8px; margin-top: 3px; }
  .l-act { background: #${C.amber}; color: #${C.ink}; }
  .l-conc { background: #${C.teal}; color: #fff; }
  .l-prac { background: #${C.plum}; color: #fff; }
  .act .body { background: #${C.amberSoft}; border-radius: 8px; padding: 2px 10px; }
  .prac .body { background: #${C.plumSoft}; border-radius: 8px; padding: 2px 10px; }
  .row ul { margin: 0; padding-inline-start: 18px; }
  .box { color: #${C.plum}; }
  .sub { margin: 8px 0 2px; font-size: 11pt; color: #${C.teal}; }
  .para { margin: 4px 0; }

  .cards { display: grid; gap: 8px; margin: 6px 0; }
  .card { border: 1.4px solid #${C.line}; border-radius: 10px; padding: 6px 10px; background: #fff; break-inside: avoid; }
  .card-h { font-weight: 700; color: #${C.ink}; display: flex; justify-content: space-between; align-items: baseline; gap: 6px; }
  .card-h .en { font-size: 8pt; color: #${C.muted}; font-weight: 600; }
  .card .dg { text-align: center; } .card .dg svg { max-width: 100%; height: auto; max-height: 120px; }

  .tbl { width: 100%; border-collapse: separate; border-spacing: 0; margin: 6px 0; border: 1.4px solid #${C.line}; border-radius: 10px; overflow: hidden; }
  .tbl th, .tbl td { padding: 4px 8px; border-bottom: 1px solid #${C.line}; text-align: start; vertical-align: top; }
  .tbl thead th { background: #${C.teal}; color: #fff; }
  .tbl tbody th { background: #${C.tealSoft}; color: #${C.ink}; width: 22%; }
  .tbl tr:last-child td, .tbl tr:last-child th { border-bottom: 0; }

  .steps { margin: 6px 0; break-inside: avoid; }
  .steps-t { font-weight: 700; color: #${C.amber}; filter: brightness(.8); }
  .chips { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 4px; }
  .chip { position: relative; border: 1.4px solid #${C.line}; border-radius: 8px; padding: 2px 10px 1px; text-align: center; background: #fff; line-height: 1.35; }
  .chip.hl { background: #${C.amberSoft}; border-style: dashed; border-color: #${C.amber}; }
  .chip .num { position: absolute; top: -7px; inset-inline-start: -7px; width: 16px; height: 16px; border-radius: 50%; background: #${C.amber}; color: #fff; font-size: 7.5pt; display: grid; place-items: center; font-weight: 700; }
  .chip .en { display: block; font-weight: 700; color: #${C.ink}; font-size: 8.6pt; }
  .chip .ar { display: block; font-size: 8pt; color: #${C.muted}; }
  .arr { color: #${C.amber}; font-weight: 700; }

  .note { border-radius: 10px; padding: 6px 12px; margin: 8px 0; break-inside: avoid; }
  .note.tip { background: #${C.tealSoft}; }
  .note.warn { background: #${C.keySoft}; }
  .note-t { font-weight: 700; color: #${C.ink}; }
  .note ul { margin: 0; padding-inline-start: 18px; }

  .code { background: #${C.ink}; color: #E8F1EF; border-radius: 8px; padding: 6px 12px; font-family: Consolas, monospace; font-size: 9.5pt; text-align: left; direction: ltr; unicode-bidi: isolate; white-space: pre-wrap; margin: 6px 0; }
  bdi.ar { font-family: 'Tajawal', 'Segoe UI', sans-serif; font-size: 1.08em; unicode-bidi: isolate; letter-spacing: 0; }
  .code .k { ${student ? `border-bottom-color: #9FB;` : `background: transparent; color: #FFB4A8;`} }

  .fig { text-align: center; margin: 6px 0; break-inside: avoid; }
  .fig svg { max-width: 100%; height: auto; }
  .drawbox { height: 52mm; border: 1.5px dashed #${C.line}; border-radius: 12px; background: #fff; }
  .fig figcaption { font-size: 8.5pt; color: #${C.muted}; }
  .split { display: grid; grid-template-columns: 1.3fr 1fr; gap: 12px; align-items: start; }
  .ltr { unicode-bidi: isolate; direction: ltr; }
  .tail { break-inside: avoid; } /* the footer never lands alone on a last page */

  .qa { margin: 6px 0; }
  .qa .q { font-weight: 700; color: #${C.ink}; }
  .qa .a { ${student ? `min-height: 4.2em; background-image: repeating-linear-gradient(transparent 0 1.66em, #${C.line} 1.66em 1.75em);` : ''} }
  ${student ? `.qa .a .k { border: 0; }` : ''}

  .sum { border-radius: 14px; background: #${C.tealSoft}; padding: 8px 12px; margin: 10px 0; break-inside: avoid; }
  .sum h3 { margin: 0 0 4px; color: #${C.ink}; font-size: 12pt; }
  .sum table { width: 100%; border-collapse: collapse; background: #fff; border-radius: 8px; overflow: hidden; }
  .sum th { width: 24%; background: #${C.teal}; color: #fff; text-align: start; padding: 3px 10px; border-bottom: 1px solid #fff; }
  .sum td { padding: 3px 10px; border-bottom: 1px solid #${C.line}; }

  .assess { border: 1.5px dashed #${C.plum}; border-radius: 14px; padding: 6px 12px; margin: 10px 0; background: #fff; }
  .assess h3 { margin: 0; color: #${C.plum}; font-size: 12pt; }

  .gloss { display: flex; gap: 10px; align-items: flex-start; border: 1.4px solid #${C.line}; border-radius: 10px; padding: 5px 12px; font-size: 8.8pt; margin-top: 10px; break-inside: avoid; }
  .gloss b { white-space: nowrap; }
  .gloss .items { display: flex; flex-wrap: wrap; gap: 2px 14px; }
  .gloss .en { color: #${C.teal}; font-weight: 700; }
  .foot { display: flex; justify-content: space-between; font-size: 8pt; color: #${C.muted}; margin-top: 6px; border-top: 1px solid #${C.line}; padding-top: 3px; }
  `;
}

function html(L, mode, fontCss = fonts.inlineCss()) {
  MODE = mode;
  const kindLabel = L.kind === 'theory' ? 'الجزء النظري' : 'الجزء التطبيقي';
  const sections = L.sections
    .map(
      (s) => `<section class="sec"><div class="sec-h"><span class="n">${s.n}</span><h2>${inline(s.title)}</h2>${s.en ? `<span class="en" dir="ltr">${esc(s.en)}</span>` : ''}</div>
      <div class="sec-b">${s.blocks.map(block).join('')}</div></section>`
    )
    .join('');
  const summary = L.summary
    ? `<div class="sum"><h3>🧭 ${inline(L.summary.title)}</h3><table>${L.summary.rows.map((r) => `<tr><th>${inline(r[0])}</th><td>${inline(r[1])}</td></tr>`).join('')}</table></div>`
    : '';
  const assess = L.assessment
    ? `<div class="assess"><h3>✍ ${inline(L.assessment.title || 'تقويم')}</h3>${L.assessment.items.map(block).join('')}</div>`
    : '';
  const gloss = L.glossary?.length
    ? `<div class="gloss"><b>📖 مصطلحات</b><div class="items">${L.glossary.map(([en, ar]) => `<span><span class="en" dir="ltr">${esc(en)}</span>: ${esc(ar)}</span>`).join('')}</div></div>`
    : '';
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
  <style>${fontCss}</style>
  <style>${css(mode)}</style></head><body>
  <header class="hdr">
    <div class="top"><span>المجال ${L.domainNo}: ${esc(L.domain)}</span><span>الوحدة ${L.code || String(L.unit).padStart(2, '0')} · ${kindLabel} · الحصة ${L.session}</span></div>
    <h1>${esc(L.title)} <span class="en" dir="ltr">${esc(L.titleEn || '')}</span></h1>
    ${L.partTitle ? `<span class="part">${esc(L.partTitle)}</span>` : ''}
    <div class="who"><span>الاسم واللقب:</span><span>القسم:</span><span>التاريخ:</span></div>
  </header>
  <div class="intro">
    <div class="panel sit"><h3>💡 الوضعية الانطلاقية</h3>${inline(L.situation)}${L.question ? `<div><b>${inline(L.question)}</b></div>` : ''}</div>
    <div class="panel obj"><h3>🎯 الأهداف</h3><div>في نهاية الحصة أكون قادرًا على أن:</div><ul>${L.objectives.map((o) => `<li>${inline(o)}</li>`).join('')}</ul></div>
  </div>
  ${sections}${summary}${assess}
  <div class="tail">${gloss}
  <div class="foot"><span>${esc(cfg.school)} — مادة ${esc(cfg.subject)} — ${esc(cfg.year)}</span><span>${mode === 'student' ? '✎ أملأ الفراغات خلال الدرس' : '✎ نسخة الأستاذ: الكلمات الملوّنة هي ما يُحفظ'}</span></div></div>
  <script>window.addEventListener('load',()=>{const W=document.body.clientWidth||718;document.querySelectorAll('.sec').forEach(s=>{if(s.offsetHeight*718/W<430)s.classList.add('keep')})})</script>
  </body></html>`;
}

async function renderPdf(browser, L, mode, outFile, htmlFile) {
  // The saved HTML is self-contained (font inlined) and the PDF is printed from that same file.
  if (htmlFile) fs.writeFileSync(htmlFile, html(L, mode), 'utf8');
  // viewport = printable A4 width (190 mm) so measured heights match the printed layout
  const page = await browser.newPage({ viewport: { width: 718, height: 1000 } });
  if (htmlFile) await page.goto(require('url').pathToFileURL(htmlFile).href, { waitUntil: 'load' });
  else await page.setContent(html(L, mode), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  // keep a section on one page when it is short enough; long ones break between blocks only
  await page.evaluate(() => document.querySelectorAll('.sec').forEach((s) => { if (s.offsetHeight < 430) s.classList.add('keep'); }));
  await page.pdf({ path: outFile, format: 'A4', printBackground: true, preferCSSPageSize: true });
  await page.close();
}

module.exports = { html, renderPdf };
