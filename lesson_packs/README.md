# حزم الحصص — مذكرات، أوراق الدرس، عروض

كل حصة تُكتب **مرة واحدة** في ملف بيانات داخل `content/`، ويولّد منها السكربت كل ملفاتها:

| الملف | لمن؟ | الصيغة |
|---|---|---|
| `…-مذكرة.docx` | المفتش / ملف الأستاذ | Word أفقي قابل للتعديل (خط Segoe UI) |
| `…-درس-الأستاذ.pdf` | الأستاذ | الدرس كاملًا، الكلمات المطلوب حفظها بالأحمر |
| `…-درس-التلميذ.pdf` | التلميذ | الورقة نفسها مع فراغات تُملأ أثناء الدرس |
| `…-درس-الأستاذ.html` / `…-درس-التلميذ.html` | تعديل سريع أو طباعة من المتصفح | مصدر ورقتي PDF، مستقل بذاته (الخط مضمّن فيه) |
| `…-عرض.pptx` | العرض على الشاشة | نسخة الأستاذ يكتب منها التلاميذ (خط Tajawal مضمّن) |

المخرجات في `output/<المجال>/<الوحدة>/`: `1-بيئة_التعامل_مع_الحاسوب`، `2-المكتبية`، `3-تقنيات_الويب` (مشتركة بين الشعبتين)، و`4-مقدمة_في_البرمجة_علمي` (15–17، للعلميين).

**المرجع:** التدرج السنوي الرسمي (سبتمبر 2022، جذع مشترك آداب) المحفوظ في `archive/legacy-reference/sources/التدرج_السنوي_2022_آداب.pdf`. أسماء الوحدات وحجمها الساعي والكفاءة المستهدفة وتقييمها في `units.js` مأخوذة منه.

## التثبيت على حاسوب جديد (مرة واحدة)

المتطلبات: Windows، ‏[Node.js](https://nodejs.org) 20 أو أحدث، متصفح Microsoft Edge، و Microsoft PowerPoint (لتضمين الخط في العروض فقط).

```powershell
cd lesson_packs
npm install
powershell -ExecutionPolicy Bypass -File tools\install-fonts.ps1
```

- `npm install` يثبّت `docx` و`pptxgenjs` و`docx-preview`. أما `playwright` فيأتي من `package.json` في جذر المشروع (`npm install` هناك أيضًا إن لزم).
- `install-fonts.ps1` يثبّت خط **Tajawal** المرفق في `fonts/Tajawal/` للمستخدم الحالي (دون صلاحيات المسؤول). الخط مرفق مع المشروع (رخصة SIL OFL في `fonts/Tajawal/OFL.txt`) فلا حاجة للإنترنت.

## التوليد

```powershell
node lesson_packs/build.js                 # كل الحصص (+ تضمين الخط في كل العروض عبر PowerPoint)
node lesson_packs/build.js 06-1-T 06-1-P   # حصص محددة
node lesson_packs/build.js --no-embed      # دون تضمين الخط (أسرع، أو إن لم يكن PowerPoint مثبتًا)
node lesson_packs/build.js --only=sheet    # الأوراق فقط (memo, sheet, slides)
```

معرّف الحصة: `<الوحدة>-<رقم الأسبوع>-<T نظري | P تطبيقي>`، مثل `17-3-P`.

## أين أعدّل؟

| أريد أن أغيّر… | الملف |
|---|---|
| محتوى حصة (نص، أنشطة، تقويم، مراحل المذكرة) | `content/<المعرّف>.js` |
| عنوان وحدة، الكفاءة الختامية، عدد الأسابيع، المجلد | `units.js` |
| اسم الثانوية، الأستاذ، السنة، الألوان، الخطوط | `config.js` |
| شكل المذكرة | `lib/memo.js` |
| شكل ورقتي الأستاذ والتلميذ | `lib/sheet.js` |
| شكل العرض | `lib/slides.js` |
| المخططات (الشبكة، المخطط الانسيابي، جدول Excel، أعمدة…) | `lib/diagrams.js` |

> تعديل ملفات `output/` يدويًا يضيع عند التوليد التالي. التعديل الدائم يكون في `content/` ثم إعادة التوليد.

## كتابة حصة

- ترميز داخلي: `[[كلمة]]` = كلمة تُحفظ (حمراء عند الأستاذ، فراغ عند التلميذ) · `**غامق**` · `` `كود` ``.
- الكتل: `activity`, `conclude`, `practice`, `sub`, `p`, `cards`, `table`, `steps`, `note`, `code`, `diagram`, `answer`, `split`.
- المخططات (`{ type: 'diagram', name, opts, caption, draw }`): `star`, `star-ip`, `bus`, `ring`, `hub-switch`, `process`, `tree`, `flow`, `flow-symbols`, `grid`, `bars`, `page`, `url` (تشريح عنوان URL أو بريد)، `browser` (نافذة متصفح تعرض نتيجة صفحة). الخيار `draw: true` يجعلها إطارًا فارغًا يرسم فيه التلميذ.
- مراحل المذكرة في `memo.phases` ومجموع دقائقها 60.
- أمثلة كاملة: `content/06-1-T.js` (نظري) و`content/06-2-P.js` (تطبيقي).

## المراجعة البصرية

- `node tools/diagram-gallery.js out.png`: كل أنواع المخططات في صورة واحدة.
- `node tools/docx-preview.js file.docx prefix`: صور للمذكرة (أتمتة Word قد لا تعمل على بعض الأجهزة).
- `tools/office-to-pdf.ps1` + `pdftoppm`: صور للعروض عبر PowerPoint.
