// Contact sheet of many page images (QA).  node tools/montage.js out.png cols img1 img2 ...
const fs = require('fs');
const { chromium } = require('playwright');

(async () => {
  const [out, cols, ...imgs] = process.argv.slice(2);
  const cells = imgs
    .map((f) => `<figure><img src="data:image/jpeg;base64,${fs.readFileSync(f).toString('base64')}"><figcaption>${f.split(/[\\/]/).pop()}</figcaption></figure>`)
    .join('');
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  await p.setContent(`<style>body{margin:6px;background:#777;display:grid;grid-template-columns:repeat(${cols},1fr);gap:6px;font:11px sans-serif}
    figure{margin:0;background:#fff}img{width:100%;display:block}figcaption{padding:1px 4px}</style>${cells}`);
  await p.screenshot({ path: out, fullPage: true });
  await b.close();
})();
