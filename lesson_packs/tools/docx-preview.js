// Render a .docx to PNG pages in the browser (QA only, used when Word automation is unavailable).
//   node tools/docx-preview.js in.docx outPrefix
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

(async () => {
  const [inFile, prefix] = process.argv.slice(2);
  const b64 = fs.readFileSync(inFile).toString('base64');
  const nm = path.join(__dirname, '..', 'node_modules');
  const browser = await chromium.launch({ channel: 'msedge' });
  const page = await browser.newPage({ viewport: { width: 1250, height: 900 } });
  await page.setContent('<html><body style="background:#888"><div id="c"></div></body></html>');
  await page.addScriptTag({ path: path.join(nm, 'jszip/dist/jszip.min.js') });
  await page.addScriptTag({ path: path.join(nm, 'docx-preview/dist/docx-preview.min.js') });
  await page.evaluate(async (b64) => {
    const bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    await window.docx.renderAsync(bin, document.getElementById('c'));
  }, b64);
  await page.waitForTimeout(500);
  const pages = await page.$$('section.docx');
  for (let i = 0; i < pages.length; i++) await pages[i].screenshot({ path: `${prefix}-${i + 1}.png` });
  console.log('pages', pages.length);
  await browser.close();
})();
