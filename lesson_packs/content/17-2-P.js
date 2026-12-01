module.exports = {
  ...require('../units')[17],
  id: '17-2-P',
  kind: 'practice',
  session: 2,
  partTitle: 'الشروط المركّبة وترجمتها إلى Python',
  prior: 'الشرط البسيط والاختياري والمتداخل (الحصة النظرية 2)، القراءة والكتابة في Python (الأسبوع 1).',
  materials: ['حواسيب المخبر مع Python (IDLE)', 'جهاز العرض', 'ورقة العمل'],

  situation:
    'في حافلة المدينة، الركوب مجاني للأطفال دون 6 سنوات ولكبار السن من 60 سنة فأكثر، و25 دج لغيرهم. السائق يريد برنامجًا صغيرًا يُظهر الثمن عندما يكتب عمر الراكب.',
  question: 'كيف نجمع شرطين في شرط واحد؟ وكيف نكتب ذلك في Python؟',
  objectives: [
    'أوظّف العمليات المنطقية `AND` و`OR` و`NOT` وجدول الحقيقة.',
    'أكتب شرطًا مركّبًا لمجال من القيم.',
    'أترجم خوارزمية شرطية إلى Python (`if` / `else`) وأختبرها بالقيم الحدّية.',
  ],

  sections: [
    {
      n: 7,
      title: 'الشروط المركّبة',
      en: 'AND / OR / NOT',
      blocks: [
        { type: 'activity', n: 6, text: 'متى يكون الركوب مجانيًا؟ اكتب الحالتين بالعربية، ثم فكّر: هل نربطهما بـ «و» أم بـ «أو»؟' },
        {
          type: 'table',
          head: ['A', 'B', 'A AND B', 'A OR B', 'NOT A'],
          rowHead: false,
          rows: [
            ['True', 'True', '[[True]]', '[[True]]', '[[False]]'],
            ['True', 'False', '[[False]]', '[[True]]', '[[False]]'],
            ['False', 'True', '[[False]]', '[[True]]', '[[True]]'],
            ['False', 'False', '[[False]]', '[[False]]', '[[True]]'],
          ],
        },
        {
          type: 'conclude',
          items: [
            '`AND` (و): صحيح فقط إذا كان [[الشرطان معًا]] صحيحين.',
            '`OR` (أو): صحيح إذا كان [[أحدهما على الأقل]] صحيحًا.',
            '`NOT` (لا): [[يعكس]] قيمة الشرط.',
          ],
        },
        {
          type: 'split',
          blocks: [
            [
              { type: 'code', text: 'Read(age)\nIf age < 6 [[OR]] age ≥ 60 Then\n    price ← 0\nElse\n    price ← 25\nEndIf\nWrite(price)' },
            ],
            [
              {
                type: 'table',
                head: ['age', 'age < 6', 'age ≥ 60', 'price'],
                rowHead: false,
                rows: [
                  ['4', 'True', 'False', '[[0]]'],
                  ['15', 'False', 'False', '[[25]]'],
                  ['65', 'False', 'True', '[[0]]'],
                ],
              },
            ],
          ],
        },
        {
          type: 'note',
          tone: 'warn',
          title: 'خطأ شائع',
          text: 'لا نكتب `0 ≤ grade ≤ 20` كما في الرياضيات، بل: `grade ≥ 0 AND grade ≤ 20`. والشرط `age < 6 AND age ≥ 60` [[لا يتحقق أبدًا]]!',
        },
      ],
    },
    {
      n: 8,
      title: 'الشرط في Python',
      en: 'if / else in Python',
      blocks: [
        {
          type: 'split',
          blocks: [
            [
              { type: 'code', text: 'age = int(input("السن: "))\nif age < 6 [[or]] age >= 60[[:]]\n    price = 0\n[[else:]]\n    price = 25\nprint("الثمن:", price)' },
            ],
            [
              {
                type: 'table',
                head: ['الخوارزمية', 'Python'],
                rowHead: false,
                rows: [
                  ['`If … Then`', '`if …:`'],
                  ['`Else`', '`else:`'],
                  ['`EndIf`', '[[الإزاحة]] (4 فراغات)'],
                  ['`=` (مقارنة)', '[[==]]'],
                  ['`≠`  `≤`  `≥`', '`!=`  `<=`  `>=`'],
                  ['`AND` `OR` `NOT`', '`and` `or` `not`'],
                ],
              },
            ],
          ],
        },
        {
          type: 'steps',
          title: 'العمل في IDLE',
          items: [['File › New File', 'ملف جديد'], ['Type the code', 'نكتب البرنامج'], ['File › Save', 'نحفظ bus.py'], ['Run › Run Module (F5)', 'نشغّل', true], ['Test 4, 15, 60, 65', 'نختبر الحدود', true]],
        },
        { type: 'practice', text: 'برمج أيضًا «ناجح أم راسب» واختبره بالقيم 9.75 ثم 10 ثم 13.5. (تذكّر: `float(input())` للأعداد الحقيقية)' },
        {
          type: 'note',
          tone: 'tip',
          title: 'إذا ظهر خطأ',
          items: [
            '`SyntaxError`: تحقق من [[النقطتين :]] بعد if وelse.',
            '`IndentationError`: تحقق من [[الإزاحة]] داخل الفرعين.',
            '`TypeError`: نسيت [[int()]] حول `input()`.',
          ],
        },
      ],
    },
  ],

  summary: {
    title: 'خلاصة: الشروط المركّبة وPython',
    rows: [
      ['AND', 'صحيح إذا [[تحقق الشرطان معًا]]'],
      ['OR', 'صحيح إذا [[تحقق أحدهما]] على الأقل'],
      ['NOT', '[[يعكس]] الشرط'],
      ['مجال من القيم', '`x ≥ a AND x ≤ b`'],
      ['Python', '`if …:` و`else:` و[[الإزاحة]] بدل EndIf، والمقارنة `==`'],
    ],
  },

  assessment: {
    title: 'محطة منتصف الوحدة',
    items: [
      { type: 'answer', q: '1) اكتب شرطًا يكون صحيحًا عندما تكون درجة الحرارة t بين 18 و25 (مع الحدّين).', a: 't ≥ 18 AND t ≤ 25' },
      { type: 'p', text: '**2) أكمل الخوارزمية التي تقرأ أهداف فريقين وتُظهر النتيجة:**' },
      { type: 'code', text: 'Read(goalsA, goalsB)\nIf goalsA > goalsB Then\n    Write("فاز الفريق الأول")\nElse\n    If [[goalsB > goalsA]] Then\n        Write([["فاز الفريق الثاني"]])\n    Else\n        Write([["تعادل"]])\n    EndIf\nEndIf' },
    ],
  },

  glossary: [
    ['AND / OR / NOT', 'و / أو / لا'],
    ['Logical operator', 'عملية منطقية'],
    ['Truth table', 'جدول الحقيقة'],
    ['Compound condition', 'شرط مركّب'],
    ['if / else', 'إذا / وإلا (Python)'],
    ['float()', 'تحويل إلى عدد حقيقي'],
    ['SyntaxError', 'خطأ في الكتابة'],
  ],

  memo: {
    phases: [
      {
        name: 'التهيئة',
        minutes: 3,
        indicator: 'يحضّر بيئة العمل.',
        teacher: ['يتحقق من IDLE ويوزّع ورقة العمل.'],
        student: ['يفتح IDLE.'],
        strategy: 'تنظيم الفوج',
        means: 'الحواسيب',
        eval: '—',
      },
      {
        name: 'وضعية الانطلاق',
        minutes: 4,
        indicator: 'يكتشف الحاجة إلى ربط شرطين.',
        teacher: ['يعرض وضعية تذكرة الحافلة.', 'يسأل: هل نربط الحالتين بـ «و» أم بـ «أو»؟'],
        student: ['يقترح ويبرّر.'],
        strategy: 'وضعية مشكلة',
        means: 'جهاز العرض',
        eval: 'هل يمكن أن يكون الراكب أقل من 6 وأكثر من 60 معًا؟',
      },
      {
        name: 'بناء التعلّمات — نشاط 6',
        minutes: 15,
        indicator: 'يوظّف AND وOR وNOT ويكتب شرطًا مركّبًا.',
        teacher: ['يبني جدول الحقيقة مع التلاميذ.', 'يكتب خوارزمية الحافلة ويتتبّعها بثلاثة أعمار.', 'ينبّه إلى خطأ 0 ≤ grade ≤ 20.'],
        student: ['يملأ جدول الحقيقة وجدول التتبع.'],
        strategy: 'الحوار + التتبع',
        means: 'جهاز العرض',
        eval: 'اكتب شرط النقطة الصحيحة بين 0 و20.',
      },
      {
        name: 'بناء التعلّمات — Python',
        minutes: 20,
        indicator: 'يترجم خوارزمية شرطية إلى Python ويختبرها.',
        teacher: ['يقابل الخوارزمية بالبرنامج (النقطتان، الإزاحة، ==).', 'يتجوّل ويساعد في قراءة رسائل الخطأ.'],
        student: ['يبرمج الحافلة ويختبر 4 و15 و60 و65.', 'يبرمج ناجح/راسب ويختبر القيمة الحدّية.'],
        strategy: 'العمل الثنائي التطبيقي',
        means: 'الحواسيب',
        eval: 'ماذا يظهر من أجل العمر 60؟',
      },
      {
        name: 'التقويم (محطة منتصف الوحدة)',
        minutes: 18,
        indicator: 'يكتب شرطًا مركّبًا وشروطًا متداخلة دون مساعدة.',
        teacher: ['يوزّع المحطة ورقيًا (فرديًا).', 'يجمع الأوراق لتحليل الأخطاء قبل الحلقات.'],
        student: ['يجيب فرديًا.'],
        strategy: 'تقويم تكويني فردي',
        means: 'ورقة العمل',
        eval: ['شرط درجة الحرارة.', 'خوارزمية نتيجة المباراة.'],
      },
    ],
  },
};
