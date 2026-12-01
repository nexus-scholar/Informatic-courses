---
name: lesson-packs
description: Create, edit or rebuild a session "lesson pack" (Word lesson plan / مذكرة for the inspector, teacher and student PDF+HTML sheets, PowerPoint deck) with the generator in lesson_packs/. Use when the teacher asks for مذكرات, أوراق الدرس, or classroom slides for a session, or to change their design.
---

# Lesson packs

Everything lives in `lesson_packs/` (see its `README.md` for the Arabic user guide). One data file per session in `lesson_packs/content/<unit>-<week>-<T|P>.js` produces, in `lesson_packs/output/<track>/<unit>/`:
`-مذكرة.docx` (landscape lesson plan), `-درس-الأستاذ.pdf/.html` (complete, key words in red), `-درس-التلميذ.pdf/.html` (same sheet, key words blank), `-عرض.pptx` (projection deck, Tajawal embedded).

## Setup on a new machine
1. `cd lesson_packs && npm install` (docx, pptxgenjs, docx-preview); root `npm install` provides playwright. PDFs are printed with the installed Microsoft Edge (`channel: 'msedge'`).
2. `powershell -ExecutionPolicy Bypass -File lesson_packs/tools/install-fonts.ps1` installs the bundled Tajawal (`lesson_packs/fonts/Tajawal`, SIL OFL) for the user. Sheets/diagrams inline the bundled font themselves; PowerPoint needs it installed to embed it.

## Build
- `node lesson_packs/build.js [ids...] [--only=memo,sheet,slides] [--no-embed]`.
- Without `--no-embed` the build re-saves every deck through PowerPoint COM to embed Tajawal. Never run two embedding builds at once; parallel helpers must use `--no-embed` and the final build embeds.
- Word COM automation may hang on this machine (a pending Word dialog). Do not use Word automation; preview a .docx with `node lesson_packs/tools/docx-preview.js <file> <prefix>`. If a stray `WINWORD.EXE /Automation` process is left, stop only that process.
- Arabic file names get mangled on the PowerShell command line: pass them through UTF-8 list files (see `tools/embed-fonts.ps1`) or copy to ASCII names in a scratch folder before converting.

## Official reference
The teacher wants every pack to follow the official التدرج السنوي (Sept 2022, 1AS جذع مشترك آداب): `archive/legacy-reference/sources/التدرج_السنوي_2022_آداب.pdf`. Unit names, hours (`sessions` = hours / 2), the target competency (`competency`) and the end-of-unit evaluation (`unitEval`) in `lesson_packs/units.js` use its wording; session objectives and assessments must reflect its «الأهداف التعليمية» and «التقويم المرحلي». The lettres stream has no programming domain; units 15–17 are for the sciences stream (its progression has not been supplied). Read the PDF before adding or restructuring a unit.

## Writing a session (house rules agreed with the teacher)
- Structure mirrors the teacher's reference: header, الوضعية الانطلاقية + الأهداف, numbered sections (numbers continue across a unit) built from `activity` → `conclude` (أستنتج) → `practice` (أتدرّب), then خلاصة table, تقويم (`answer` blocks), مصطلحات. Copy the shape of `content/06-1-T.js` (theory) and `content/06-2-P.js` (practical).
- `[[...]]` = words students must memorise (red in teacher copy and slides, blanks in student copy). `**bold**`, `` `code` `` (LTR).
- Arabic first; English glosses only — no French (pending course-wide removal). Modern tools: Windows 11, Microsoft 365.
- Each week = one theory + one practical session of 60 min; `memo.phases` (التهيئة, وضعية الانطلاق, بناء التعلّمات — …, التقويم والاستثمار) must sum to 60 and fill indicator/teacher/student/strategy/means/eval.
- Add diagrams wherever they ease the explanation (`lib/diagrams.js`: star, star-ip, bus, ring, hub-switch, process, tree, flow (if/while), flow-symbols, grid (spreadsheet/trace table), bars, page, url (URL / e-mail anatomy), browser (rendered page mock: h1/h2/p/link/li/oli/img/btn/table)).
- Arabic inside `code` (e.g. `<h1>مرحبًا</h1>`) is isolated automatically on the sheets, so tags keep their order. Avoid code inside Arabic `answer` text; rephrase or use a fill-in `code` block. `draw: true` turns one into an empty drawing frame on the student sheet.
- Sheets must not split a block across pages (handled by CSS + short-section keep logic); check the PDFs.
- Projection on a white wall: keep the saturated palette in `config.js`; do not introduce light-coloured text.
- Pseudocode follows `.agents/rules/pseudocode_conventions.md`; office steps follow `.agents/rules/office_conventions.md`.
- Messages shown to the user are Arabic in pseudocode and in Python (`Write("المجموع = ", s)`, `print("المعدل:", avg)`), and each message starts with Arabic text so numbers stay in reading order on screen. A quoted Arabic string is rendered as one right-to-left unit automatically.
- Unit 17 practical sessions use Python in IDLE (teacher's decision, 2026-12-01), unlike the source lesson where Python is optional enrichment. Do not convert them to Algobox or the site's algorithm lab unless asked.
- Sample files the sessions tell the teacher to prepare live in `lesson_packs/samples/` (generator `samples/build.js`, PowerPoint post-step `samples/post.ps1`); when a session names a new teacher-prepared file, add it there and to `samples/README.md`.
- Unit metadata (title, competency, track, folder, weeks, optional `code` like `08–09`) is in `units.js`; school/teacher/year/palette in `config.js`.

## Verify before reporting
1. Build the ids you touched; rasterise PDFs with `pdftoppm -jpeg -r 60` and look at every page (overflow, blank half pages, broken RTL, leftover markup).
2. For decks: `tools/office-to-pdf.ps1` on ASCII-named copies, then `pdftoppm`; check text overflow and that Arabic punctuation/brackets sit correctly.
3. Report the ids built and anything not verified (e.g. the Word file not opened in real Word).
