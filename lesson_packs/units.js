// Unit-level metadata shared by all sessions of a unit.
//
// Reference: official التدرجات السنوية (معلوماتية، 1AS جذع مشترك آداب، سبتمبر 2022), archived in
// archive/legacy-reference/sources/التدرج_السنوي_2022_آداب.pdf. For the office and web domains the
// unit names, hours, target competency (competency) and end-of-unit evaluation (unitEval) below use
// its wording. The programming units (15–17) belong to the sciences stream only.
//
// track: common = both streams, sci = جذع مشترك علوم وتكنولوجيا
// sessions = number of weeks (each week = one theory session + one practical session, 2 h).
// The numeric key is only an ordering/file prefix; the progression does not number units.
module.exports = {
  // ------------------------------------------------------------------ بيئة التعامل مع الحاسوب
  6: {
    unit: 6,
    title: 'الشبكة المحلية',
    titleEn: 'Local Area Network (LAN)',
    domainNo: 1,
    domain: 'بيئة التعامل مع الحاسوب',
    track: 'common',
    folder: '1-بيئة_التعامل_مع_الحاسوب/06-الشبكة_المحلية',
    sessions: 2, // 4 h
    competency: 'يتمكن من إعداد شبكة محلية واستغلالها.',
    unitEval: 'إعداد 3 شبكات بأسماء مجموعات مختلفة وملاحظة الفرق.',
  },

  // ------------------------------------------------------------------ المكتبية
  7: {
    unit: 7,
    title: 'معالج النصوص 1',
    titleEn: 'Word Processing 1',
    domainNo: 2,
    domain: 'المكتبية',
    track: 'common',
    folder: '2-المكتبية/07-معالج_النصوص_1',
    sessions: 2, // 4 h: تحرير وتنسيق، جداول، صور وأشكال | قوالب، فواصل ومقاطع، طباعة
    competency: 'يتحكم في تحرير وثيقة متكاملة.',
    unitEval: 'إنجاز وثيقة تحوي فواصل ومقاطع.',
  },
  10: {
    unit: 10,
    title: 'معالج النصوص 2: دمج المراسلات',
    titleEn: 'Word Processing 2: Mail Merge',
    domainNo: 2,
    domain: 'المكتبية',
    track: 'common',
    folder: '2-المكتبية/10-معالج_النصوص_2_دمج_المراسلات',
    sessions: 2, // 4 h
    competency: 'يتحكم في دمج المراسلات.',
    unitEval: 'نشاطات متنوعة في الدمج، والإدراج المشروط لنص.',
  },
  11: {
    unit: 11,
    title: 'جداول البيانات 1',
    titleEn: 'Spreadsheets 1',
    domainNo: 2,
    domain: 'المكتبية',
    track: 'common',
    folder: '2-المكتبية/11-جداول_البيانات_1',
    sessions: 2, // 4 h: أوراق العمل، جدول منسق، الصيغ | الدوال الرياضية والمنطقية، الدالة الشرطية
    competency: 'يسترجع المعارف التي درست في المجدول ويتحكم في إنجاز مصنف.',
    unitEval: 'إنجاز جداول متنوعة.',
  },
  12: {
    unit: 12,
    title: 'جداول البيانات 2: فرز وترتيب البيانات',
    titleEn: 'Spreadsheets 2: Sorting Data',
    domainNo: 2,
    domain: 'المكتبية',
    track: 'common',
    folder: '2-المكتبية/12-جداول_البيانات_2_الفرز',
    sessions: 1, // 2 h
    competency: 'أن يتمكن من فرز وترتيب البيانات.',
    unitEval: 'فرز قائمة من البيانات وفق معايير مختلفة.',
  },
  13: {
    unit: 13,
    title: 'العروض التقديمية 1',
    titleEn: 'Presentations 1',
    domainNo: 2,
    domain: 'المكتبية',
    track: 'common',
    folder: '2-المكتبية/13-العروض_التقديمية_1',
    sessions: 2, // 4 h: الواجهة، الشرائح، النصوص والصور | الصوت والفيديو، الانتقال بين الشرائح، الحفظ
    competency: 'أن ينجز عروضًا أكثر احترافية مدمجًا الصوت، الصور، الفيديو والمؤثرات.',
    unitEval: 'عرّف بمدينتك، مبيّنًا أهم المعالم المميزة لها.',
  },
  14: {
    unit: 14,
    title: 'العروض التقديمية 2',
    titleEn: 'Presentations 2',
    domainNo: 2,
    domain: 'المكتبية',
    track: 'common',
    folder: '2-المكتبية/14-العروض_التقديمية_2',
    sessions: 2, // 4 h: الارتباط التشعبي | الحركة، واختبار QCM
    competency: 'أن يتمكن من إدراج واستغلال الارتباطات التشعبية.',
    unitEval: 'صمّم اختبارًا متكونًا من ثلاث أسئلة من نوع متعددة الاختيارات (QCM).',
  },

  // ------------------------------------------------------------------ تقنيات الويب
  18: {
    unit: 18,
    title: 'المتصفح',
    titleEn: 'Web Browser',
    domainNo: 3,
    domain: 'تقنيات الويب',
    track: 'common',
    folder: '3-تقنيات_الويب/18-المتصفح',
    sessions: 1, // 2 h
    competency: 'يتعرف على بعض المتصفحات.',
    unitEval: 'البحث عن أهم المعالم السياحية في الجزائر.',
  },
  21: {
    unit: 21,
    title: 'إنشاء صفحة ويب',
    titleEn: 'Building a Web Page (HTML)',
    domainNo: 3,
    domain: 'تقنيات الويب',
    track: 'common',
    folder: '3-تقنيات_الويب/21-إنشاء_صفحة_ويب',
    sessions: 4, // 8 h
    competency: 'يكتسب المتعلم معارف لغة HTML.',
    unitEval: 'إنشاء صفحة ويب.',
  },
  20: {
    unit: 20,
    title: 'استغلال أدوات التواصل',
    titleEn: 'Social Networks',
    domainNo: 3,
    domain: 'تقنيات الويب',
    track: 'common',
    folder: '3-تقنيات_الويب/20-استغلال_أدوات_التواصل',
    sessions: 1, // 2 h
    competency: 'يتعرف على بعض أدوات التواصل الاجتماعي.',
    unitEval: 'بحث حول سلبيات ومخاطر شبكات التواصل والإنترنت.',
  },
  19: {
    unit: 19,
    title: 'البريد الإلكتروني',
    titleEn: 'E-mail',
    domainNo: 3,
    domain: 'تقنيات الويب',
    track: 'common',
    folder: '3-تقنيات_الويب/19-البريد_الإلكتروني',
    sessions: 1, // 2 h
    competency: 'أن يتمكن من استخدام البريد الإلكتروني وتواصله مع زملائه.',
    unitEval: 'إرسال رسالة إلى خمسة تلاميذ دفعة واحدة.',
  },

  // ------------------------------------------------------------------ مقدمة في البرمجة (sciences stream)
  15: {
    unit: 15,
    title: 'المخطط الانسيابي',
    titleEn: 'Flowcharts',
    domainNo: 4,
    domain: 'مقدمة في البرمجة',
    track: 'sci',
    folder: '4-مقدمة_في_البرمجة_علمي/15-المخطط_الانسيابي',
    sessions: 1,
    competency: 'أن يتمكّن المتعلّم من تحليل مشكلة بسيطة إلى مدخلات ومعالجة ومخرجات، وتمثيل حلّها بمخطط انسيابي باستعمال الرموز الموحّدة.',
  },
  16: {
    unit: 16,
    title: 'الخوارزميات',
    titleEn: 'Algorithms',
    domainNo: 4,
    domain: 'مقدمة في البرمجة',
    track: 'sci',
    folder: '4-مقدمة_في_البرمجة_علمي/16-الخوارزميات',
    sessions: 2,
    competency: 'أن يتمكّن المتعلّم من كتابة خوارزمية بهيكلها الصحيح (الرأس، التصريحات، الجسم) مستعملًا المتغيرات والثوابت وأنواع البيانات المناسبة.',
  },
  17: {
    unit: 17,
    title: 'التعليمات الأساسية',
    titleEn: 'Basic Instructions',
    domainNo: 4,
    domain: 'مقدمة في البرمجة',
    track: 'sci',
    folder: '4-مقدمة_في_البرمجة_علمي/17-التعليمات_الأساسية',
    sessions: 4,
    competency: 'أن يتمكّن المتعلّم من حل مشكلة بسيطة بكتابة خوارزمية تستعمل الإسناد والإدخال والإخراج والتعليمات الشرطية والتكرارية، وترجمتها إلى برنامج Python قصير.',
  },
};
