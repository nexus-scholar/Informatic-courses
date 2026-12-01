// Build every lesson pack (or the ones named on the command line).
//   node lesson_packs/build.js            -> all lessons in content/
//   node lesson_packs/build.js 06-1-T     -> just that lesson
//   add --only=memo,sheet,slides to limit outputs
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { chromium } = require('playwright');
const { renderDocx } = require('./lib/memo');
const { renderPdf } = require('./lib/sheet');
const { renderPptx } = require('./lib/slides');
const diagrams = require('./lib/diagrams');

const ROOT = __dirname;
const CONTENT = path.join(ROOT, 'content');
const OUT = path.join(ROOT, 'output');

const args = process.argv.slice(2);
const only = (args.find((a) => a.startsWith('--only=')) || '--only=memo,sheet,slides').slice(7).split(',');
const ids = args.filter((a) => !a.startsWith('--'));

function loadLessons() {
  const files = fs.readdirSync(CONTENT).filter((f) => f.endsWith('.js')).sort();
  return files.map((f) => {
    const p = path.join(CONTENT, f);
    delete require.cache[require.resolve(p)];
    return require(p);
  });
}

async function main() {
  const lessons = loadLessons().filter((L) => !ids.length || ids.includes(L.id));
  if (!lessons.length) throw new Error('No lessons matched ' + ids.join(', '));

  const browser = await chromium.launch({ channel: 'msedge' });

  // Pre-render every diagram used by the slides to PNG.
  const cache = new Map();
  const want = [];
  const walk = (blocks) => blocks.forEach((b) => {
    if (b.type === 'diagram') want.push([b.name, b.opts]);
    if (b.type === 'cards') b.items.forEach((c) => c.diagram && want.push([c.diagram, c.opts]));
    if (b.type === 'split') b.blocks.forEach(walk);
  });
  lessons.forEach((L) => { L.sections.forEach((s) => walk(s.blocks)); if (L.assessment) walk(L.assessment.items); });
  const fontCss = require('./lib/fonts').inlineCss();
  for (const [name, opts] of want) {
    const key = name + JSON.stringify(opts || {});
    if (cache.has(key)) continue;
    const svg = diagrams.render(name, opts);
    const page = await browser.newPage({ deviceScaleFactor: 4 });
    await page.setContent(`<html><head><style>${fontCss}</style></head><body style="margin:0;background:transparent">${svg}</body></html>`, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const el = await page.$('svg');
    const box = await el.boundingBox();
    const png = await el.screenshot({ omitBackground: true });
    cache.set(key, { data: 'image/png;base64,' + png.toString('base64'), ratio: box.width / box.height });
    await page.close();
  }
  const raster = (name, opts) => cache.get(name + JSON.stringify(opts || {}));

  const decks = [];
  for (const L of lessons) {
    const dir = path.join(OUT, L.folder);
    fs.mkdirSync(dir, { recursive: true });
    const kind = L.kind === 'theory' ? 'نظري' : 'تطبيقي';
    const base = `${L.code || String(L.unit).padStart(2, '0')}-${L.session}-${kind}`;
    if (only.includes('memo')) await renderDocx(L, path.join(dir, `${base}-مذكرة.docx`));
    if (only.includes('sheet')) {
      await renderPdf(browser, L, 'teacher', path.join(dir, `${base}-درس-الأستاذ.pdf`), path.join(dir, `${base}-درس-الأستاذ.html`));
      await renderPdf(browser, L, 'student', path.join(dir, `${base}-درس-التلميذ.pdf`), path.join(dir, `${base}-درس-التلميذ.html`));
    }
    if (only.includes('slides')) {
      const deck = path.join(dir, `${base}-عرض.pptx`);
      await renderPptx(L, deck, raster);
      decks.push(deck);
    }
    console.log('built', L.id, '->', path.relative(ROOT, dir));
  }
  await browser.close();

  // Embed Tajawal in every deck via PowerPoint (skip with --no-embed).
  if (decks.length && !args.includes('--no-embed')) {
    const list = path.join(require('os').tmpdir(), 'lesson_packs_decks.txt');
    fs.writeFileSync(list, decks.join('\r\n'), 'utf8');
    const r = spawnSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(ROOT, 'tools', 'embed-fonts.ps1'), '-ListFile', list], { encoding: 'utf8', timeout: 20 * 60 * 1000 });
    console.log((r.stdout || '').trim() || r.stderr || 'font embedding failed');
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
