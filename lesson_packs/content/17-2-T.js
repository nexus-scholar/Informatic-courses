module.exports = {
  ...require('../units')[17],
  id: '17-2-T',
  kind: 'theory',
  session: 2,
  partTitle: 'التعليمة الشرطية: إذا… وإلا',
  prior: 'الإسناد، القراءة والكتابة، جدول التتبع (الأسبوع 1)، عمليات المقارنة وmod (الوحدة 16)، رمز المعيّن في المخطط الانسيابي (الوحدة 15).',
  materials: ['جهاز العرض', 'السبورة', 'ورقة الدرس'],

  situation:
    'هاتفك يُظهر رسالة «البطارية ضعيفة!» عندما ينزل الشحن تحت 20% فقط، وكشف النقاط يكتب «ناجح» أو «راسب» حسب المعدل. البرنامج لا يُنفّذ كل التعليمات دائمًا: إنه يقرّر.',
  question: 'كيف نجعل الخوارزمية تختار بين طريقين أو أكثر حسب شرط؟',
  objectives: [
    'أعرّف الشرط وأكتبه بعمليات المقارنة.',
    'أكتب الشرط البسيط `If…Then…EndIf` والاختياري `If…Then…Else…EndIf`.',
    'أكتب شروطًا متداخلة لأكثر من حالتين.',
    'أتتبّع خوارزمية شرطية وأختبر القيمة الحدّية.',
  ],

  sections: [
    {
      n: 5,
      title: 'الشرط البسيط',
      en: 'If … Then … EndIf',
      blocks: [
        { type: 'activity', n: 4, text: 'اقترح ثلاثة قرارات من حياتك اليومية بصيغة «إذا كان… فإنّ…». ما الذي يحدث إذا لم يتحقق الشرط؟' },
        {
          type: 'conclude',
          items: [
            '**الشرط** (Condition): عبارة قيمتها [[صحيح True]] أو [[خطأ False]]، نكتبها بعمليات المقارنة: `=  ≠  <  >  ≤  ≥`.',
            'في الشرط البسيط: إذا كان الشرط صحيحًا [[تُنفّذ التعليمات]]، وإلا [[تُتجاوز]] ويستمر التنفيذ بعد `EndIf`.',
          ],
        },
        {
          type: 'split',
          blocks: [
            [
              { type: 'code', text: 'If condition Then\n    instructions\nEndIf' },
              { type: 'code', text: 'Read(level)\nIf level < 20 Then\n    Write("Low battery")\nEndIf\nWrite(level)' },
            ],
            [
              {
                type: 'diagram',
                name: 'flow',
                opts: { steps: [{ t: 'io', text: 'Read(level)', ltr: true }, { t: 'if', text: 'level < 20 ؟', yes: [{ t: 'io', text: 'Write("Low battery")', ltr: true }], no: [] }, { t: 'io', text: 'Write(level)', ltr: true }] },
              },
            ],
          ],
        },
      ],
    },
    {
      n: 6,
      title: 'الشرط الاختياري والشروط المتداخلة',
      en: 'If … Else / Nested If',
      blocks: [
        { type: 'activity', n: 5, text: 'تلميذ معدّله 9.75 وآخر 10 وثالث 13.5. اكتب خوارزمية تُظهر «ناجح» أو «راسب»، ثم تتبّعها بالقيم الثلاث.' },
        {
          type: 'split',
          blocks: [
            [
              { type: 'code', text: 'Read(avg)\nIf avg ≥ 10 Then\n    Write("Pass")\nElse\n    Write("Fail")\nEndIf' },
              {
                type: 'conclude',
                text: 'طريقان [[لا ثالث لهما]]: إذا كان الشرط صحيحًا يُنفّذ فرع [[Then]] فقط، وإلا يُنفّذ فرع [[Else]] فقط.',
              },
            ],
            [
              {
                type: 'diagram',
                name: 'flow',
                opts: { steps: [{ t: 'io', text: 'Read(avg)', ltr: true }, { t: 'if', text: 'avg ≥ 10 ؟', yes: [{ t: 'io', text: 'Write("Pass")', ltr: true }], no: [{ t: 'io', text: 'Write("Fail")', ltr: true }] }] },
              },
            ],
          ],
        },
        {
          type: 'table',
          head: ['avg', 'الشرط avg ≥ 10', 'الفرع المنفّذ', 'الشاشة'],
          rowHead: false,
          rows: [
            ['13.5', '[[True]]', '[[Then]]', '[[Pass]]'],
            ['9.75', '[[False]]', '[[Else]]', '[[Fail]]'],
            ['10', '[[True]]', '[[Then]]', '[[Pass]]'],
          ],
        },
        { type: 'note', tone: 'tip', title: 'اختبر دائمًا القيمة الحدّية', text: 'القيمة 10 هي [[القيمة الحدّية]]: فيها تختبئ الأخطاء، كأن تكتب `>` بدل `≥`.' },
        { type: 'sub', text: 'الشروط المتداخلة: أكثر من حالتين' },
        {
          type: 'split',
          blocks: [
            [
              { type: 'code', text: 'If grade ≥ 16 Then\n    Write("Excellent")\nElse\n    If grade ≥ 12 Then\n        Write("Good")\n    Else\n        Write("Below good")\n    EndIf\nEndIf' },
            ],
            [
              {
                type: 'conclude',
                items: [
                  'نضع `If` [[داخل فرع Else]] عندما تكون الحالات أكثر من اثنتين.',
                  'لكل `If` نهايتها [[EndIf]] الخاصة، و[[الإزاحة]] تُظهر من داخل من.',
                ],
              },
              {
                type: 'table',
                head: ['grade', 'الشاشة'],
                rowHead: false,
                rows: [['17', '[[Excellent]] (ممتاز)'], ['13', '[[Good]] (جيد)'], ['9.5', '[[Below good]]']],
              },
            ],
          ],
        },
        { type: 'practice', text: 'اكتب شرطًا يُظهر «زوجي» أو «فردي» للعدد n. (مساعدة: العدد زوجي إذا كان `n mod 2 = 0`)' },
      ],
    },
  ],

  summary: {
    title: 'خلاصة: التعليمات الشرطية',
    rows: [
      ['الشرط', 'قيمته [[True]] أو [[False]]، بعمليات المقارنة'],
      ['If…Then…EndIf', 'تعليمات تُنفّذ [[فقط إذا]] تحقّق الشرط'],
      ['If…Then…Else…EndIf', '[[طريقان]]: Then أو Else'],
      ['الشروط المتداخلة', '`If` داخل [[Else]] لأكثر من حالتين'],
      ['الاختبار', 'نجرّب دائمًا [[القيمة الحدّية]]'],
    ],
  },

  assessment: {
    title: 'تقويم: أوظّف ما تعلّمت',
    items: [
      { type: 'p', text: 'اكتب خوارزمية تقرأ عددًا n وتُظهر «موجب» أو «سالب» أو «معدوم».' },
      { type: 'code', text: 'Read(n)\nIf n > 0 Then\n    Write("Positive")\nElse\n    If [[n < 0]] Then\n        Write([["Negative"]])\n    Else\n        Write([["Zero"]])\n    EndIf\nEndIf' },
      { type: 'answer', q: 'ماذا يظهر من أجل n = 0 ؟ ولماذا؟', a: 'يظهر Zero (معدوم) لأن الشرطين n > 0 وn < 0 خاطئان معًا فيُنفّذ آخر فرع Else.' },
    ],
  },

  glossary: [
    ['Condition', 'شرط'],
    ['True / False', 'صحيح / خطأ'],
    ['If … Then … EndIf', 'إذا… فإنّ… نهاية إذا'],
    ['Else', 'وإلا'],
    ['Nested If', 'شروط متداخلة'],
    ['Boundary value', 'القيمة الحدّية'],
    ['Indentation', 'الإزاحة'],
  ],

  memo: {
    phases: [
      {
        name: 'التهيئة',
        minutes: 3,
        indicator: 'يستحضر عمليات المقارنة.',
        teacher: ['يكتب العنوان ويوزّع الأوراق.', 'يسأل: ما نتيجة 7 > 3؟ وما نتيجة 14 mod 2؟'],
        student: ['صحيح، 0.'],
        strategy: 'الحوار',
        means: 'السبورة',
        eval: '—',
      },
      {
        name: 'وضعية الانطلاق',
        minutes: 5,
        indicator: 'يدرك أن البرنامج يقرّر حسب شرط.',
        teacher: ['يعرض وضعية البطارية والمعدل.', 'يطلب قرارات يومية بصيغة إذا… فإنّ… (نشاط 4).'],
        student: ['يقترح قرارات: إذا أمطرت أخذت المظلة…'],
        strategy: 'العصف الذهني',
        means: 'جهاز العرض',
        eval: 'تشخيصي',
      },
      {
        name: 'بناء التعلّمات — الشرط البسيط',
        minutes: 12,
        indicator: 'يكتب If…Then…EndIf ويتتبّعه.',
        teacher: ['يعرّف الشرط ويقدّم الصيغة العامة.', 'يربط الخوارزمية بالمعيّن في المخطط الانسيابي.', 'يتتبّع مثال البطارية بقيمتين 12 و65.'],
        student: ['يتتبّع ويملأ «أستنتج».'],
        strategy: 'الحوار + التتبع',
        means: 'جهاز العرض',
        eval: 'ماذا يظهر من أجل 65؟',
      },
      {
        name: 'بناء التعلّمات — نشاط 5',
        minutes: 22,
        indicator: 'يكتب If…Else ومتداخلة ويختبر القيمة الحدّية.',
        teacher: ['يطلب كتابة ناجح/راسب في ثنائيات ثم يصحّح.', 'يركّز على القيمة الحدّية 10.', 'يقدّم الشروط المتداخلة بمثال التقدير ويُبرز EndIf والإزاحة.'],
        student: ['يكتب الخوارزمية ويتتبّعها بثلاث قيم.', 'يكمل جدول التقدير.'],
        strategy: 'العمل الثنائي ثم التصحيح الجماعي',
        means: 'السبورة',
        eval: 'لماذا نكتب ≥ لا > في شرط النجاح؟',
      },
      {
        name: 'التقويم والاستثمار',
        minutes: 18,
        indicator: 'يكتب شرطًا متداخلًا لثلاث حالات.',
        teacher: ['يطرح «أتدرّب» (زوجي/فردي) ثم تمرين موجب/سالب/معدوم.', 'يصحّح ويعلن الحصة التطبيقية: الشروط المركّبة في Python.'],
        student: ['يكمل الخوارزمية ويتتبّعها بالقيمة 0.'],
        strategy: 'العمل الفردي',
        means: 'ورقة الدرس',
        eval: ['خوارزمية زوجي/فردي صحيحة.', 'الحالات الثلاث صحيحة.'],
      },
    ],
  },
};
