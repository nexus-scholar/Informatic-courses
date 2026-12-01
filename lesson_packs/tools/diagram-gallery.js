// Render every diagram type once into a PNG gallery (QA).  node tools/diagram-gallery.js out.png
const { chromium } = require('playwright');
const d = require('../lib/diagrams');

const samples = [
  ['url', { parts: [{ text: 'https://', label: 'البروتوكول' }, { text: 'www.education.gov.dz', label: 'اسم النطاق' }, { text: '/ar/examens', label: 'المسار' }] }],
  ['browser', { url: 'file:///C:/site/index.html', tab: 'ولايتي', lines: [{ s: 'h1', text: 'مرحبًا بكم في ولاية بسكرة' }, { s: 'p', text: 'عاصمة الزيبان وبوابة الصحراء.' }, { s: 'h2', text: 'أهم المعالم' }, { s: 'li', text: 'شرفات غوفي' }, { s: 'li', text: 'حمام الصالحين' }, { s: 'img', text: 'صورة الواحات' }, { s: 'link', text: 'زيارة موقع الولاية' }, { s: 'table', text: 'المعلم,النوع|غوفي,طبيعي|القنطرة,تاريخي' }] }],
  ['star', {}], ['bus', {}], ['ring', {}], ['hub-switch', {}],
  ['process', { items: [{ icon: '📄', text: 'المستند الرئيسي', sub: 'Main document', tone: 'blue' }, { icon: '📇', text: 'مصدر البيانات', sub: 'Data source', tone: 'amber' }, { icon: '📬', text: 'رسائل مدمجة', sub: 'Merged letters', tone: 'green' }], ops: ['+', '='] }],
  ['tree', { root: 'تصنيف الشبكات', children: [{ text: 'وسيلة الربط', children: [{ text: 'سلكية' }, { text: 'لاسلكية' }] }, { text: 'الامتداد', children: [{ text: 'PAN' }, { text: 'LAN' }, { text: 'MAN' }, { text: 'WAN' }] }, { text: 'العلاقة', children: [{ text: 'خادم/زبون' }, { text: 'ند للند' }] }] }],
  ['flow-symbols', {}],
  ['flow', { steps: [{ t: 'start', text: 'بداية' }, { t: 'io', text: 'أدخل A' }, { t: 'if', text: 'A > 0 ؟', yes: [{ t: 'io', text: 'اكتب "موجب"' }], no: [{ t: 'io', text: 'اكتب "سالب"' }] }, { t: 'end', text: 'نهاية' }] }],
  ['flow', { steps: [{ t: 'start', text: 'بداية' }, { t: 'proc', text: 'i ← 1', ltr: true }, { t: 'while', text: 'i ≤ 5 ؟', body: [{ t: 'io', text: 'اكتب i' }, { t: 'proc', text: 'i ← i + 1', ltr: true }] }, { t: 'end', text: 'نهاية' }] }],
  ['grid', { cols: ['A', 'B', 'C'], rows: [['المادة', 'المعامل', 'النقطة'], ['رياضيات', 5, 14], ['فيزياء', 4, 12]], hi: ['C3'], fx: '=SUM(C2:C3)' }],
  ['bars', { title: 'سرعة نقل ملف 1 Go', items: [['كابل RJ45', 9], ['Wi-Fi', 25], ['مفتاح USB', 40, true]], unit: ' ثا' }],
  ['page', { lines: [{ s: 'title', text: 'تقرير الرحلة', tag: 'Title' }, { s: 'h1', text: '1. المقدمة', tag: 'Heading 1' }, { s: 'p' }, { s: 'h2', text: '1.1 الهدف', tag: 'Heading 2' }, { s: 'p' }, { s: 'break', text: 'فاصل مقطع' }, { s: 'h1', text: '2. البرنامج', tag: 'Heading 1' }, { s: 'p' }] }],
];

(async () => {
  const out = process.argv[2] || 'gallery.png';
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1400, height: 800 } });
  const html = samples.map(([n, o]) => `<div style="display:inline-block;margin:10px;border:1px solid #ccc;vertical-align:top">${d.render(n, o)}</div>`).join('');
  await p.setContent(`<html><head><style>${require('../lib/fonts').inlineCss()}</style></head><body style="background:#fff">${html}</body></html>`, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: out, fullPage: true });
  await b.close();
  console.log('ok');
})();
