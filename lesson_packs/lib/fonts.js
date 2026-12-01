// Tajawal is shipped with the project in lesson_packs/fonts/Tajawal (SIL OFL 1.1),
// so sheets and diagrams render identically on any computer, online or offline.
const fs = require('fs');
const path = require('path');

const DIR = path.join(__dirname, '..', 'fonts', 'Tajawal');
const WEIGHTS = [
  [400, 'Regular'],
  [500, 'Medium'],
  [700, 'Bold'],
  [800, 'ExtraBold'],
];

// @font-face rules pointing at the font files through a relative URL (for saved HTML files).
// local() comes first so an installed Tajawal is used when present.
function relativeCss(fromDir) {
  const rel = path.relative(fromDir, DIR).split(path.sep).join('/');
  return WEIGHTS.map(([w, n]) => `@font-face{font-family:'Tajawal';font-weight:${w};font-style:normal;src:local('Tajawal ${n}'),local('Tajawal-${n}'),url('${rel}/Tajawal-${n}.ttf') format('truetype');}`).join('\n');
}

// Same rules with the fonts inlined as data URIs (for pages rendered from memory).
let inlineCache = null;
function inlineCss() {
  if (!inlineCache) {
    inlineCache = WEIGHTS.map(([w, n]) => {
      if (w === 400) return ''; // the sheets never use the 400 weight: keep inlined HTML smaller
      const b64 = fs.readFileSync(path.join(DIR, `Tajawal-${n}.ttf`)).toString('base64');
      return `@font-face{font-family:'Tajawal';font-weight:${w};font-style:normal;src:url(data:font/ttf;base64,${b64}) format('truetype');}`;
    }).join('\n');
  }
  return inlineCache;
}

module.exports = { DIR, relativeCss, inlineCss };
