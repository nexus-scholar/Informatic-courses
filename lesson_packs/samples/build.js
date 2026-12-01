// Sample files the office sessions ask the teacher to prepare (Word, Excel, PowerPoint).
//   node lesson_packs/samples/build.js
// Output goes next to this script, one folder per unit. PowerPoint itself is needed for the last step
// (animations, transitions, kiosk mode, .ppsx), driven by post.ps1.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const JSZip = require('jszip');
const D = require('docx');
const Pptx = require('pptxgenjs');
const { chromium } = require('playwright');

const OUT = __dirname;
const TMP = path.join(OUT, '.tmp');
const dir = (name) => { const p = path.join(OUT, name); fs.mkdirSync(p, { recursive: true }); return p; };
const U07 = dir('07-معالج_النصوص_1'), U10 = dir('10-دمج_المراسلات'), U12 = dir('12-الفرز'), U13 = dir('13-العروض_التقديمية_1'), U14 = dir('14-العروض_التقديمية_2');
fs.mkdirSync(TMP, { recursive: true });
const FONT = 'Arial';

// ---------------------------------------------------------------- illustrations (drawn, free to use)
const svg = (inner, bg = '#EAF4F4') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"><rect width="800" height="500" fill="${bg}"/>${inner}</svg>`;
const ART = {
  solar: svg(`<circle cx="650" cy="110" r="60" fill="#F5B301"/><g stroke="#F5B301" stroke-width="8">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<line x1="${650 + 80 * Math.cos(a * Math.PI / 180)}" y1="${110 + 80 * Math.sin(a * Math.PI / 180)}" x2="${650 + 110 * Math.cos(a * Math.PI / 180)}" y2="${110 + 110 * Math.sin(a * Math.PI / 180)}"/>`).join('')}</g><rect y="380" width="800" height="120" fill="#D9B77A"/>${[80, 300, 520].map((x) => `<g transform="translate(${x} 250)"><polygon points="20,0 200,0 180,120 0,120" fill="#1B4F8A" stroke="#fff" stroke-width="4"/><g stroke="#fff" stroke-width="2">${[1, 2, 3].map((i) => `<line x1="${20 + i * 45}" y1="0" x2="${i * 45}" y2="120"/>`).join('')}<line x1="13" y1="40" x2="193" y2="40"/><line x1="7" y1="80" x2="187" y2="80"/></g><rect x="90" y="120" width="12" height="40" fill="#555"/></g>`).join('')}`, '#CFE8F7'),
  bridge: svg(`<polygon points="0,500 0,260 220,230 300,500" fill="#9A8566"/><polygon points="800,500 800,260 580,230 500,500" fill="#8A7558"/><rect x="200" y="225" width="400" height="14" fill="#444"/><path d="M200 225 Q400 60 600 225" fill="none" stroke="#444" stroke-width="6"/>${[250, 300, 350, 400, 450, 500, 550].map((x) => `<line x1="${x}" y1="225" x2="${x}" y2="${225 - 165 * (1 - ((x - 400) / 200) ** 2) * 0.98}" stroke="#444" stroke-width="2"/>`).join('')}<rect x="190" y="150" width="20" height="90" fill="#555"/><rect x="590" y="150" width="20" height="90" fill="#555"/><path d="M300 500 Q400 420 500 500" fill="#5FA8D3"/>`, '#CFE8F7'),
  ksar: svg(`<rect y="390" width="800" height="110" fill="#E3C58E"/>${[[120, 300, 90], [210, 260, 110], [320, 230, 120], [440, 270, 100], [540, 310, 110]].map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="${400 - y}" fill="#F3E3C3" stroke="#B08A4A" stroke-width="3"/><rect x="${x + w / 2 - 8}" y="${y + 30}" width="16" height="22" fill="#7A5B2E"/>`).join('')}<polygon points="360,230 400,90 440,230" fill="#F3E3C3" stroke="#B08A4A" stroke-width="3"/><rect x="394" y="70" width="12" height="24" fill="#B08A4A"/><g fill="#2E7D32"><circle cx="700" cy="330" r="34"/><circle cx="60" cy="350" r="30"/></g><rect x="696" y="350" width="8" height="50" fill="#6D4C41"/><rect x="56" y="370" width="8" height="30" fill="#6D4C41"/>`, '#FBE9C6'),
  carpet: svg(`<rect x="120" y="60" width="560" height="380" fill="#A62B2B" stroke="#F2D9A0" stroke-width="14"/>${[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4, 5].map((c) => `<polygon points="${190 + c * 85},${110 + r * 85} ${220 + c * 85},${140 + r * 85} ${190 + c * 85},${170 + r * 85} ${160 + c * 85},${140 + r * 85}" fill="${(r + c) % 2 ? '#F2D9A0' : '#1B4F8A'}"/>`).join('')).join('')}`, '#F6EFE2'),
  oasis: svg(`<rect y="360" width="800" height="140" fill="#E3C58E"/><ellipse cx="400" cy="420" rx="220" ry="40" fill="#5FA8D3"/>${[150, 260, 560, 670].map((x) => `<rect x="${x - 6}" y="230" width="12" height="150" fill="#6D4C41"/><g fill="#2E7D32">${[-60, -30, 0, 30, 60].map((a) => `<ellipse cx="${x}" cy="230" rx="70" ry="14" transform="rotate(${a} ${x} 230)"/>`).join('')}</g>`).join('')}<circle cx="640" cy="90" r="45" fill="#F5B301"/>`, '#CFE8F7'),
  busy: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450"><rect width="800" height="450" fill="#F7D6E6"/>${Array.from({ length: 120 }, (_, i) => `<circle cx="${(i * 97) % 800}" cy="${(i * 53) % 450}" r="${14 + (i % 5) * 6}" fill="${['#FF7AB6', '#7AD3FF', '#FFE27A', '#9BFF7A'][i % 4]}" opacity="0.55"/>`).join('')}</svg>`,
  map: svg(`<rect x="60" y="50" width="680" height="400" fill="#F3EFE0" stroke="#888" stroke-width="3"/><path d="M60 300 Q250 220 420 300 T740 260" fill="none" stroke="#5FA8D3" stroke-width="16"/><g stroke="#C9B78A" stroke-width="12"><line x1="150" y1="50" x2="250" y2="450"/><line x1="60" y1="150" x2="740" y2="190"/><line x1="520" y1="50" x2="600" y2="450"/></g>${[[220, 160, 'A'], [560, 200, 'B'], [380, 360, 'C']].map(([x, y, t]) => `<circle cx="${x}" cy="${y}" r="20" fill="#C0161F"/><text x="${x}" y="${y + 7}" font-family="Arial" font-size="20" font-weight="bold" fill="#fff" text-anchor="middle">${t}</text>`).join('')}<text x="400" y="35" font-family="Arial" font-size="24" font-weight="bold" text-anchor="middle">خريطة المعالم</text>`, '#fff'),
};

async function renderArt() {
  const b = await chromium.launch({ channel: 'msedge' });
  const img = {};
  for (const [k, s] of Object.entries(ART)) {
    const p = await b.newPage({ viewport: { width: 800, height: k === 'busy' ? 450 : 500 } });
    await p.setContent(`<style>body{margin:0}svg{display:block;width:800px}</style>${s}`);
    img[k] = path.join(TMP, k + '.jpg');
    await p.screenshot({ path: img[k], type: 'jpeg', quality: 90 });
    if (k === 'map') await p.pdf({ path: path.join(U14, 'خريطة.pdf'), width: '800px', height: '500px', printBackground: true });
    await p.close();
  }
  await b.close();
  fs.copyFileSync(img.solar, path.join(U07, 'solar.jpg'));
  fs.writeFileSync(path.join(U07, 'solar-المصدر.txt'), 'solar.jpg: رسم توضيحي من إعداد الأستاذ (حرّ الاستعمال في القسم).\n');
  const pics = dir(path.join('13-العروض_التقديمية_1', 'صور_احتياطية'));
  for (const [k, name] of [['bridge', 'bridge.jpg'], ['ksar', 'old-town.jpg'], ['carpet', 'carpet.jpg'], ['oasis', 'oasis.jpg']]) fs.copyFileSync(img[k], path.join(pics, name));
  fs.writeFileSync(path.join(pics, 'اقرأني.txt'), 'رسوم توضيحية من إعداد الأستاذ، تُستعمل فقط إن لم يُحضر التلاميذ صورًا حقيقية لمدينتهم.\n');
  return img;
}

// ---------------------------------------------------------------- Word
const run = (text, o = {}) => new D.TextRun({ text, font: FONT, size: o.size || 24, bold: o.bold, color: o.color, rightToLeft: true });
const para = (text, o = {}) => new D.Paragraph({ bidirectional: true, alignment: o.align || D.AlignmentType.START, spacing: { after: o.after ?? 160, line: o.line || 276 }, heading: o.heading, children: [run(text, o)] });

const STATIONS = [['أدرار', '20'], ['عين صالح', '5'], ['غرداية', '1.1']];
const ARTICLE = [
  ['p', 'تملك الجزائر واحدة من أكبر مساحات الشمس في العالم، ورياحًا قوية في الجنوب الغربي. لذلك صار إنتاج الكهرباء من مصادر نظيفة مشروعًا مهمًّا للبلاد.'],
  ['h1', '1 الطاقة الشمسية'],
  ['p', 'تتحوّل أشعة الشمس إلى كهرباء بواسطة ألواح توضع في محطات واسعة في الصحراء. قدرة محطة أدرار 20 ميغاواط، ومحطة عين صالح 5، ومحطة غرداية 1.1.'],
  ['h2', '1.1 محطة أدرار'],
  ['p', 'هي أكبر المحطات الثلاث المذكورة في هذا المقال، وتزوّد المدينة والقرى المجاورة بالكهرباء في ساعات النهار.'],
  ['h2', '1.2 محطة عين صالح'],
  ['p', 'محطة متوسطة الحجم في قلب الصحراء، حيث تسطع الشمس أغلب أيام السنة.'],
  ['h2', '1.3 محطة غرداية'],
  ['p', 'محطة صغيرة تُستعمل أيضًا لتجربة أنواع مختلفة من الألواح ومقارنة مردودها.'],
  ['h1', '2 طاقة الرياح'],
  ['p', 'تدير الرياح مراوح عملاقة تولّد الكهرباء ليلًا ونهارًا ما دامت الرياح تهبّ.'],
  ['h2', '2.1 مزرعة الرياح بأدرار'],
  ['p', 'توجد في ولاية أدرار مزرعة رياح بقدرة نحو 10 ميغاواط، وهي أول تجربة من هذا النوع في البلاد.'],
  ['h1', '3 فوائد الطاقات المتجددة'],
  ['p', 'لا تنضب، ولا تلوّث الهواء، وتوفّر الغاز الطبيعي للأجيال القادمة، وتخلق مناصب عمل جديدة في الجنوب.'],
  ['h1', '4 خاتمة'],
  ['p', 'الشمس والرياح ثروة مجانية. استغلالها اليوم استثمار في مستقبل نظيف لنا جميعًا.'],
];

const stationsTable = () => new D.Table({
  visuallyRightToLeft: true, alignment: D.AlignmentType.CENTER, width: { size: 5000, type: D.WidthType.DXA }, columnWidths: [2500, 2500],
  rows: [['المحطة', 'القدرة (ميغاواط)'], ...STATIONS].map((r, i) => new D.TableRow({ children: r.map((c) => new D.TableCell({ width: { size: 2500, type: D.WidthType.DXA }, shading: i === 0 ? { type: D.ShadingType.CLEAR, fill: '0E6B66' } : undefined, children: [new D.Paragraph({ bidirectional: true, alignment: D.AlignmentType.CENTER, children: [run(c, { bold: i === 0, color: i === 0 ? 'FFFFFF' : undefined })] })] })) })),
});
const save = async (doc, file) => fs.writeFileSync(file, await D.Packer.toBuffer(doc));
const section = (children) => ({ properties: { page: { margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } }, children });
const headingStyles = {
  default: {
    title: { run: { font: FONT, size: 44, bold: true, color: '0B2A30' }, paragraph: { spacing: { before: 0, after: 240 }, keepNext: true } },
    heading1: { run: { font: FONT, size: 32, bold: true, color: '0E6B66' }, paragraph: { spacing: { before: 240, after: 120 }, keepNext: true } },
    heading2: { run: { font: FONT, size: 26, bold: true, color: 'D98A1C' }, paragraph: { spacing: { before: 160, after: 80 }, keepNext: true } },
  },
};

async function word(img) {
  const title = 'الطاقات المتجددة في الجزائر';
  // 07-1-T demo, raw: one block of plain paragraphs, headings typed like ordinary lines
  await save(new D.Document({ sections: [section([para(title), ...ARTICLE.map(([, t]) => para(t, { after: 0 }))])] }), path.join(U07, 'مقال_للعرض_خام.docx'));
  // 07-1-T demo, formatted: styles, table, picture
  const styled = [new D.Paragraph({ bidirectional: true, heading: D.HeadingLevel.TITLE, alignment: D.AlignmentType.CENTER, children: [new D.TextRun({ text: title, rightToLeft: true })] })];
  for (const [k, t] of ARTICLE) {
    if (k === 'p') styled.push(para(t.replace(' قدرة محطة أدرار 20 ميغاواط، ومحطة عين صالح 5، ومحطة غرداية 1.1.', ' الجدول التالي يقارن قدرة ثلاث محطات.'), { align: D.AlignmentType.BOTH }));
    else styled.push(new D.Paragraph({ bidirectional: true, heading: k === 'h1' ? D.HeadingLevel.HEADING_1 : D.HeadingLevel.HEADING_2, children: [new D.TextRun({ text: t, rightToLeft: true })] }));
    if (t.startsWith('تتحوّل')) {
      styled.push(stationsTable(), para('', { after: 80 }));
      styled.push(new D.Paragraph({ alignment: D.AlignmentType.CENTER, children: [new D.ImageRun({ type: 'jpg', data: fs.readFileSync(img.solar), transformation: { width: 300, height: 188 } })] }));
      styled.push(para('ألواح شمسية — رسم من إعداد الأستاذ', { size: 18, align: D.AlignmentType.CENTER, color: '666666' }));
    }
  }
  await save(new D.Document({ styles: headingStyles, sections: [section(styled)] }), path.join(U07, 'مقال_للعرض_منسّق.docx'));
  // 07-1-P fallback for slow typists: title, three sub-headings, short paragraphs, no formatting
  await save(new D.Document({ sections: [section([
    para(title, { after: 0 }), para('الطاقة الشمسية', { after: 0 }),
    para('تملك الجزائر شمسًا ساطعة أغلب أيام السنة. تتحوّل أشعتها إلى كهرباء بواسطة ألواح توضع في محطات واسعة في الصحراء.', { after: 0 }),
    para('طاقة الرياح', { after: 0 }),
    para('في الجنوب الغربي رياح قوية تدير مراوح عملاقة تولّد الكهرباء ليلًا ونهارًا، كما في مزرعة الرياح بولاية أدرار.', { after: 0 }),
    para('خاتمة', { after: 0 }),
    para('الشمس والرياح ثروة لا تنضب ولا تلوّث الهواء. استغلالها اليوم استثمار في مستقبل نظيف لنا جميعًا.', { after: 0 }),
  ])] }), path.join(U07, 'مقال_خام.docx'));

  // 07-2: research in ONE section, no breaks, no page numbers: cover, topic (two headings), table, conclusion
  const body = [
    'الطاقة هي ما يحرّك حياتنا اليومية: بها نضيء بيوتنا، ونشغّل حواسيبنا، ونتنقّل بين المدن. وقد اعتمد العالم طويلًا على البترول والغاز والفحم، وهي مصادر تُسمّى غير متجددة لأن مخزونها في باطن الأرض محدود، ولأن حرقها يطلق غازات تلوّث الهواء وترفع حرارة الكوكب.',
    'في المقابل توجد مصادر متجددة لا تنضب مهما استعملناها، مثل الشمس والرياح وحركة المياه وحرارة باطن الأرض. هذه المصادر نظيفة، ولا تحتاج إلى وقود يُشترى أو يُنقل، لكنها تتطلب تجهيزات خاصة ومساحات مناسبة وصيانة منتظمة.',
    'تتميز الجزائر بموقع جغرافي مناسب جدًا لهذه الطاقات. فالصحراء تغطي أغلب مساحة البلاد، والشمس تسطع فيها ساعات طويلة كل يوم على مدار السنة. كما تهبّ في بعض مناطق الجنوب الغربي رياح منتظمة تصلح لتدوير المراوح الكبيرة.',
    'تعتمد المحطات الشمسية على ألواح مصنوعة من مادة تحوّل الضوء مباشرة إلى تيار كهربائي. توضع آلاف الألواح جنبًا إلى جنب في صفوف طويلة موجّهة نحو الشمس، ثم يُنقل التيار عبر محوّلات إلى شبكة الكهرباء التي تغذّي المدن والقرى.',
    'أما مزارع الرياح فتتكون من أعمدة عالية في رأس كل واحد منها مروحة بثلاث شفرات. عندما تهبّ الرياح تدور الشفرات فتدير مولّدًا يُنتج الكهرباء. وكلما كانت الرياح أقوى وأكثر انتظامًا كان الإنتاج أكبر.',
    'لهذه الطاقات فوائد كثيرة: فهي تحافظ على البيئة، وتوفّر الغاز الطبيعي لاستعمالات أخرى أو للأجيال القادمة، وتوصل الكهرباء إلى المناطق المعزولة دون مدّ خطوط طويلة، وتفتح مناصب عمل جديدة في التركيب والصيانة والبحث العلمي.',
    'ومع ذلك تواجهها صعوبات لا بد من ذكرها. فالشمس تغيب ليلًا، والرياح لا تهبّ دائمًا، ولذلك نحتاج إلى بطاريات لتخزين الكهرباء أو إلى مصادر أخرى تعوّض النقص. كما أن الغبار والرمال في الصحراء تغطي الألواح وتُنقص مردودها إن لم تُنظَّف بانتظام.',
    'يستطيع كل واحد منّا أن يساهم في هذا المجهود بأعمال بسيطة: إطفاء المصابيح والأجهزة التي لا نستعملها، واختيار مصابيح اقتصادية، وعدم ترك الشواحن موصولة دون حاجة. فالكهرباء التي لا نبذّرها هي أنظف كهرباء.',
    'وفي المدرسة يمكن أن ننجز مشاريع صغيرة تعرّف بهذه الطاقات: مجسّم لمحطة شمسية، مطوية توعوية، أو عرض تقديمي يشرح الفرق بين المصادر المتجددة وغير المتجددة ويقترح حلولًا لمدينتنا.',
  ];
  const conclusion = [
    'الطاقات المتجددة ليست حلمًا بعيدًا، بل واقع يكبر كل سنة. والجزائر تملك من الشمس والرياح ما يجعلها قادرة على إنتاج جزء مهم من كهربائها بطريقة نظيفة.',
    'يبقى نجاح هذا المشروع مرتبطًا بالعلم والعمل: مهندسون يصمّمون، وتقنيون يركّبون ويصونون، ومواطنون يستهلكون باعتدال. ومكاننا نحن التلاميذ هو أن نتعلّم اليوم لنشارك غدًا.',
  ];
  await save(new D.Document({ sections: [section([
    para('ثانوية المجاهد ذياب عمر', { size: 28, align: D.AlignmentType.CENTER }),
    para('بحث في مادة المعلوماتية', { size: 28, align: D.AlignmentType.CENTER }),
    para('الطاقات المتجددة في الجزائر', { size: 48, bold: true, align: D.AlignmentType.CENTER }),
    para('من إعداد: ..............................', { size: 28, align: D.AlignmentType.CENTER }),
    para('القسم: 1 ج م          السنة الدراسية: 2026/2027', { size: 28, align: D.AlignmentType.CENTER }),
    para('أولًا: ما هي الطاقات المتجددة؟', { size: 30, bold: true }),
    ...body.slice(0, 5).map((t) => para(t, { align: D.AlignmentType.BOTH, line: 360, size: 28 })),
    para('ثانيًا: الفوائد والصعوبات ودورنا', { size: 30, bold: true }),
    ...body.slice(5).map((t) => para(t, { align: D.AlignmentType.BOTH, line: 360, size: 28 })),
    para('جدول: قدرة بعض المحطات الشمسية', { size: 30, bold: true }),
    stationsTable(),
    para('', { after: 80 }),
    para('خاتمة', { size: 30, bold: true }),
    ...conclusion.map((t) => para(t, { align: D.AlignmentType.BOTH, line: 360, size: 28 })),
  ])] }), path.join(U07, 'بحث_الطاقات.docx'));

  // 07-2 / 10-1: information form, as a document and as a real Word template (.dotx)
  const FIELDS = ['اللقب', 'الاسم', 'تاريخ الميلاد', 'القسم', 'العنوان', 'هاتف الولي'];
  const form = new D.Document({ styles: headingStyles, sections: [section([
    new D.Paragraph({ bidirectional: true, heading: D.HeadingLevel.TITLE, alignment: D.AlignmentType.CENTER, children: [new D.TextRun({ text: 'استمارة معلومات التلميذ', rightToLeft: true })] }),
    new D.Table({
      visuallyRightToLeft: true, width: { size: 9000, type: D.WidthType.DXA }, columnWidths: [3000, 6000],
      rows: FIELDS.map((f) => new D.TableRow({ height: { value: 560, rule: D.HeightRule.ATLEAST }, children: [
        new D.TableCell({ width: { size: 3000, type: D.WidthType.DXA }, shading: { type: D.ShadingType.CLEAR, fill: 'D4E8E6' }, verticalAlign: D.VerticalAlign.CENTER, children: [para(f, { bold: true, after: 0 })] }),
        new D.TableCell({ width: { size: 6000, type: D.WidthType.DXA }, verticalAlign: D.VerticalAlign.CENTER, children: [para('', { after: 0 })] }),
      ] })),
    }),
  ])] });
  const buf = await D.Packer.toBuffer(form);
  fs.writeFileSync(path.join(U07, 'استمارة_معلومات_جاهزة.docx'), buf);
  const zip = await JSZip.loadAsync(buf);
  const ct = await zip.file('[Content_Types].xml').async('string');
  zip.file('[Content_Types].xml', ct.replace('wordprocessingml.document.main+xml', 'wordprocessingml.template.main+xml'));
  fs.writeFileSync(path.join(U10, 'استمارة_معلومات.dotx'), await zip.generateAsync({ type: 'nodebuffer' }));
}

// ---------------------------------------------------------------- Excel (minimal .xlsx written by hand)
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const colName = (i) => String.fromCharCode(65 + i);
async function xlsx(file, sheetName, rows, widths) {
  const z = new JSZip();
  z.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>');
  z.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>');
  z.file('xl/workbook.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${esc(sheetName)}" sheetId="1" r:id="rId1"/></sheets></workbook>`);
  z.file('xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>');
  z.file('xl/styles.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="12"/><name val="Arial"/></font><font><b/><sz val="12"/><name val="Arial"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs></styleSheet>');
  const data = rows.map((r, ri) => `<row r="${ri + 1}">${r.map((v, ci) => {
    const ref = colName(ci) + (ri + 1), s = ri === 0 ? ' s="1"' : '';
    return typeof v === 'number' ? `<c r="${ref}"${s}><v>${v}</v></c>` : `<c r="${ref}"${s} t="inlineStr"><is><t>${esc(v)}</t></is></c>`;
  }).join('')}</row>`).join('');
  z.file('xl/worksheets/sheet1.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView rightToLeft="1" workbookViewId="0"/></sheetViews><cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${data}</sheetData></worksheet>`);
  fs.writeFileSync(file, await z.generateAsync({ type: 'nodebuffer' }));
}
async function excel() {
  // registration order, exactly the table printed on the 12-1 sheets
  await xlsx(path.join(U12, 'مسابقة.xlsx'), 'المسابقة', [['الاسم', 'الولاية', 'المعدل'], ['بلقاسم سمير', 16, 15.25], ['زروقي نسرين', 31, 17.5], ['حداد أمين', 16, 13.75], ['بن علي رانية', 25, 16], ['عمراني ليلى', 5, 18.25]], [22, 10, 10]);
  // shuffled on purpose: pupils must obtain the ranking printed on the sheet by sorting
  await xlsx(path.join(U12, 'البطولة.xlsx'), 'البطولة', [['الفريق', 'النقاط', 'فارق الأهداف', 'الأهداف المسجلة'], ['وداد الصحراء', 30, 8, 25], ['مولودية السهول', 22, -3, 18], ['نجم الهضاب', 30, 12, 28], ['رائد الشرق', 27, 2, 20], ['شباب الساحل', 34, 15, 31], ['وفاق الجبال', 30, 12, 26], ['اتحاد الواحات', 27, 5, 22]], [22, 10, 14, 16]);
  // 10-2-P evaluation: six participants, one with exactly 14 (boundary of the rule "14 or more")
  await xlsx(path.join(U10, 'مسابقة_المطالعة.xlsx'), 'المشاركون', [['اللقب', 'الاسم', 'القسم', 'النقطة'], ['مرابط', 'هاجر', '1آ 2', 17.5], ['بوزيد', 'أنس', '1آ 1', 16], ['حمدي', 'سلمى', '1آ 2', 14], ['بن عمر', 'لينا', '1آ 2', 13], ['قاسمي', 'يونس', '1آ 1', 11.5], ['سعدي', 'إلياس', '1آ 1', 9]], [16, 14, 10, 10]);
}

// ---------------------------------------------------------------- PowerPoint
const INK = '0B2A30', TEAL = '0E6B66', AMBER = 'D98A1C';
const T = (slide, text, o) => slide.addText(text, { fontFace: FONT, rtlMode: true, align: 'right', lang: 'ar-DZ', isTextBox: true, margin: 4, color: INK, ...o });
const deck = () => { const p = new Pptx(); p.layout = 'LAYOUT_WIDE'; p.rtlMode = true; return p; };
const titleSlide = (p, title, sub) => { const s = p.addSlide(); s.background = { color: INK }; T(s, title, { x: 0.8, y: 2.3, w: 11.7, h: 1.4, fontSize: 54, bold: true, color: 'FFFFFF', align: 'center', objectName: 'title' }); T(s, sub, { x: 0.8, y: 3.9, w: 11.7, h: 0.8, fontSize: 26, color: 'F2D9A0', align: 'center', objectName: 'sub' }); return s; };
const contentSlide = (p, title, points, image) => {
  const s = p.addSlide();
  T(s, title, { x: 0.6, y: 0.4, w: 12.1, h: 0.9, fontSize: 38, bold: true, color: TEAL, objectName: 'title' });
  T(s, points.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < points.length - 1, paraSpaceAfter: 10 } })), { x: image ? 6.4 : 0.9, y: 1.6, w: image ? 6.3 : 11.5, h: 4.6, fontSize: 28, valign: 'top', objectName: 'body' });
  if (image) s.addImage({ path: image, x: 0.7, y: 1.7, w: 5.3, h: 3.31, objectName: 'picture' });
  return s;
};

const CITIES = {
  constantine: {
    title: 'قسنطينة', sub: 'مدينة الجسور المعلّقة', pics: ['bridge', 'ksar', 'carpet'],
    slides: [
      ['الموقع', ['تقع في شرق الجزائر', 'مبنية فوق صخرة عالية', 'يشقّها وادي الرمال']],
      ['التاريخ', ['من أقدم مدن البلاد', 'عُرفت قديمًا باسم سيرتا', 'عاصمة الشرق الجزائري']],
      ['المعالم', ['جسر سيدي مسيد المعلّق', 'قصر أحمد باي', 'المدينة القديمة']],
      ['العادات', ['صناعة النحاس', 'الحلويات التقليدية', 'موسيقى المالوف']],
    ],
  },
  ghardaia: {
    title: 'غرداية', sub: 'جوهرة وادي ميزاب', pics: ['oasis', 'ksar', 'carpet'],
    slides: [
      ['الموقع', ['تقع في شمال الصحراء الجزائرية', 'على ضفاف وادي ميزاب', 'تحيط بها واحات النخيل']],
      ['التاريخ', ['قصور بُنيت منذ قرون', 'عمارة تتأقلم مع حرارة الصحراء', 'مصنّفة في التراث العالمي']],
      ['المعالم', ['القصر القديم ومئذنته', 'السوق التقليدي', 'واحة النخيل']],
      ['العادات', ['نسج الزرابي', 'التضامن بين السكان', 'سوق التمور']],
    ],
  },
};
function cityDeck(key, img, extra = {}) {
  const c = CITIES[key], p = deck();
  titleSlide(p, c.title, c.sub);
  const slides = c.slides.map(([t, pts], i) => contentSlide(p, t, pts, i === 0 ? null : img[c.pics[i - 1]]));
  const src = contentSlide(p, 'المصادر', ['الصور: رسوم توضيحية من إعداد الأستاذ', 'المعلومات: دروس الجغرافيا ومعارف عامة', 'شكرًا على إصغائكم'], null);
  if (extra.audio) slides[3].addMedia({ type: 'audio', path: extra.audio, x: 0.8, y: 5.6, w: 0.8, h: 0.8, objectName: 'audio' });
  return { p, slides, src };
}

function wavTone(file) {
  // a short calm melody (8 s), generated so the pack carries no third-party audio
  const rate = 22050, notes = [392, 440, 494, 587, 494, 440, 392, 330], len = rate * 8, buf = Buffer.alloc(44 + len * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + len * 2, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(rate, 24); buf.writeUInt32LE(rate * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(len * 2, 40);
  for (let i = 0; i < len; i++) { const n = Math.floor(i / rate), t = (i % rate) / rate, env = Math.min(1, t * 20) * Math.exp(-2.2 * t); buf.writeInt16LE(Math.round(9000 * env * (Math.sin(2 * Math.PI * notes[n] * i / rate) + 0.4 * Math.sin(4 * Math.PI * notes[n] * i / rate))), 44 + i * 2); }
  fs.writeFileSync(file, buf);
}

async function powerpoint(img) {
  const jobs = []; // post-processing done by PowerPoint itself (post.ps1)
  const stage = async (p, name, final, ops = {}) => { const tmp = path.join(TMP, name + '.pptx'); await p.writeFile({ fileName: tmp }); jobs.push({ src: tmp, dst: final, ...ops }); };

  // 13-1-T: the same content, crowded then clear
  const lines = ['قسنطينة مدينة جزائرية قديمة تقع في شرق البلاد وتُعدّ من أهم مدنها', 'بُنيت فوق صخرة عالية جدًا يشقّها وادي الرمال من الجنوب إلى الشمال', 'عُرفت في القديم باسم سيرتا وكانت عاصمة لمملكة نوميديا', 'تُلقَّب بمدينة الجسور المعلّقة لكثرة الجسور التي تربط بين ضفتي الوادي', 'من أشهر جسورها جسر سيدي مسيد المعلّق الذي يرتفع كثيرًا فوق الوادي', 'ومن معالمها أيضًا قصر أحمد باي الذي يعود إلى القرن التاسع عشر', 'والمدينة القديمة بأزقّتها الضيقة وأسواقها التقليدية المتنوعة', 'يشتهر سكانها بصناعة النحاس والنقش عليه منذ زمن بعيد', 'وبالحلويات التقليدية التي تُحضَّر في الأعياد والمناسبات', 'وبموسيقى المالوف التي ورثوها عن الأندلس', 'فيها جامعات كبيرة يقصدها الطلبة من ولايات كثيرة', 'ومسرح جهوي ومتاحف تحفظ تاريخ المنطقة', 'يزورها السياح في كل الفصول للتمتع بمناظرها', 'وهي اليوم من أكبر مدن الشرق الجزائري'];
  let p = deck(); let s = p.addSlide(); s.background = { path: img.busy };
  T(s, 'قسنطينة مدينة الجسور المعلقة والتاريخ العريق والعادات والتقاليد', { x: 0.4, y: 0.2, w: 12.5, h: 0.6, fontSize: 16, bold: true, color: 'FFE600' });
  T(s, lines.map((t, i) => ({ text: t, options: { breakLine: i < lines.length - 1 } })), { x: 0.4, y: 0.9, w: 12.5, h: 6.2, fontSize: 12, color: '7A00CC', valign: 'top' });
  await stage(p, 'busy-slide', path.join(U13, 'شريحة-مزدحمة.pptx'));
  p = deck(); contentSlide(p, 'قسنطينة: مدينة الجسور المعلّقة', ['مبنية فوق صخرة يشقّها وادٍ', 'جسر سيدي مسيد أشهر معالمها', 'عُرفت قديمًا باسم سيرتا'], img.bridge);
  await stage(p, 'clear-slide', path.join(U13, 'شريحة-واضحة.pptx'));

  // 13-2-T: silent deck without transitions, then a show with audio and one Fade transition
  await stage(cityDeck('constantine', img).p, 'constantine', path.join(U13, 'قسنطينة.pptx'));
  const wav = path.join(dir(path.join('13-العروض_التقديمية_1', 'وسائط')), 'melody.wav'); wavTone(wav);
  await stage(cityDeck('ghardaia', img, { audio: wav }).p, 'ghardaia', path.join(U13, 'غرداية.ppsx'), { fade: true, show: true, autoAudio: 'audio' });

  // 14-1-T: the city deck with a menu, links to each topic and a return button
  const inter = deck(); titleSlide(inter, 'قسنطينة', 'مدينة الجسور المعلّقة');
  const menu = inter.addSlide(); T(menu, 'القائمة', { x: 0.6, y: 0.4, w: 12.1, h: 0.9, fontSize: 38, bold: true, color: TEAL });
  const topics = CITIES.constantine.slides;
  topics.forEach(([t], i) => T(menu, t, { x: 3.4, y: 1.7 + i * 1.2, w: 6.5, h: 0.9, fontSize: 30, bold: true, align: 'center', color: 'FFFFFF', fill: { color: TEAL }, hyperlink: { slide: 3 + i, tooltip: t }, objectName: 'menu' + (i + 1) }));
  topics.forEach(([t, pts], i) => { const sl = contentSlide(inter, t, pts, i === 0 ? null : img[CITIES.constantine.pics[i - 1]]); T(sl, 'القائمة ↩', { x: 0.6, y: 6.5, w: 2.2, h: 0.6, fontSize: 20, bold: true, align: 'center', color: 'FFFFFF', fill: { color: AMBER }, hyperlink: { slide: 2, tooltip: 'العودة إلى القائمة' }, objectName: 'back' }); });
  await stage(inter, 'interactive', path.join(U14, 'مدينتي-تفاعلي.pptx'), { kiosk: true });

  // 14-2-T: too much animation / balanced animation (same slide)
  const anim = () => { const d = deck(); contentSlide(d, 'المعالم', ['جسر سيدي مسيد المعلّق', 'قصر أحمد باي', 'المدينة القديمة'], img.bridge); return d; };
  await stage(anim(), 'anim-too-much', path.join(U14, 'حركة-مفرطة.pptx'), { effects: [['title', 26, 1, 2], ['picture', 61, 1, 2], ['body', 25, 1, 2], ['title', 61, 1, 2], ['picture', 26, 1, 2], ['body', 61, 1, 2]] });
  await stage(anim(), 'anim-balanced', path.join(U14, 'حركة-متوازنة.pptx'), { effects: [['title', 10, 2, 0.75], ['picture', 2, 3, 1], ['body', 10, 3, 0.75]] });

  // 14-2-T: one question, three choices, feedback slides; kiosk mode so only links change the slide
  const q = deck(); titleSlide(q, 'اختبار قصير', 'انقر على الجواب الصحيح');
  const qs = q.addSlide(); T(qs, 'السؤال الأول: بماذا تُلقَّب مدينة قسنطينة؟', { x: 0.6, y: 0.6, w: 12.1, h: 1.1, fontSize: 34, bold: true, color: TEAL });
  [['مدينة الجسور المعلّقة', 3], ['عروس البحر', 4], ['بوابة الصحراء', 4]].forEach(([t, to], i) => T(qs, t, { x: 3.2, y: 2.3 + i * 1.3, w: 7, h: 1, fontSize: 28, bold: true, align: 'center', color: 'FFFFFF', fill: { color: INK }, hyperlink: { slide: to }, objectName: 'choice' + (i + 1) }));
  const ok = q.addSlide(); ok.background = { color: 'E3F4E1' }; T(ok, 'أحسنت! ✔', { x: 0.8, y: 2.2, w: 11.7, h: 1.6, fontSize: 66, bold: true, align: 'center', color: '2E7D32', objectName: 'feedback' });
  T(ok, 'النهاية ←', { x: 5.2, y: 5.2, w: 3, h: 0.8, fontSize: 24, bold: true, align: 'center', color: 'FFFFFF', fill: { color: TEAL }, hyperlink: { slide: 5 } });
  const ko = q.addSlide(); ko.background = { color: 'FBE3E3' }; T(ko, 'حاول مجددًا ✘', { x: 0.8, y: 2.2, w: 11.7, h: 1.6, fontSize: 60, bold: true, align: 'center', color: 'C0161F', objectName: 'feedback' });
  T(ko, '↩ الرجوع إلى السؤال', { x: 4.7, y: 5.2, w: 4, h: 0.8, fontSize: 24, bold: true, align: 'center', color: 'FFFFFF', fill: { color: AMBER }, hyperlink: { slide: 2 } });
  titleSlide(q, 'النهاية', 'اضغط Esc للخروج');
  await stage(q, 'quiz', path.join(U14, 'اختبار-نموذجي.pptx'), { kiosk: true, slideEffects: [[3, 'feedback', 53, 2, 0.75], [4, 'feedback', 10, 2, 0.75]] });

  const manifest = path.join(TMP, 'jobs.json');
  fs.writeFileSync(manifest, JSON.stringify(jobs), 'utf8');
  console.log(execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(__dirname, 'post.ps1'), '-Manifest', manifest], { encoding: 'utf8' }).trim());
}

(async () => {
  const img = await renderArt();
  await word(img);
  await excel();
  await powerpoint(img);
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log('samples built in', OUT);
})();
