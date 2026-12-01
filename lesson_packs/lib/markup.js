// Tiny inline markup shared by all renderers.
//   [[words]]  -> key words: red in the teacher copy and slides, blank in the student copy
//   **words**  -> bold
//   `code`     -> left-to-right monospace (paths, commands, addresses)
const TOKEN = /(\[\[[\s\S]+?\]\]|\*\*[\s\S]+?\*\*|`[^`]+`)/g;

function parse(str) {
  if (str == null) return [];
  const out = [];
  for (const part of String(str).split(TOKEN)) {
    if (!part) continue;
    if (part.startsWith('[[')) out.push({ text: part.slice(2, -2), key: true });
    else if (part.startsWith('**')) out.push({ text: part.slice(2, -2), bold: true });
    else if (part.startsWith('`')) out.push({ text: part.slice(1, -1), code: true });
    else out.push({ text: part });
  }
  return out;
}

const plain = (str) => parse(str).map((r) => r.text).join('');

// Split text into right-to-left (Arabic) and left-to-right pieces. A left-to-right piece is a
// whole Latin/number expression with its operators and spaces ("x = -b / a", "Read(a, b)",
// "ax + b = 0", "2 + 4 + 6"), so renderers can keep it in reading order inside Arabic text
// instead of letting the bidi algorithm flip it token by token.
const EXPR = /[A-Za-z0-9(\-"][A-Za-z0-9 \t.,:;+\-*/=<>≤≥≠←→()[\]"'_%&|!?^\\#@$…]*[A-Za-z0-9)\]"'?%]|[A-Za-z0-9]/g;
const hasLatin = (s) => /[A-Za-z0-9]/.test(s);

function balance(chunk) {
  // drop trailing/leading brackets or quotes that have no partner inside the chunk
  let s = chunk;
  const count = (str, ch) => str.split(ch).length - 1;
  for (let guard = 0; guard < 6; guard++) {
    if (s.endsWith(')') && count(s, ')') > count(s, '(')) s = s.slice(0, -1);
    else if (s.endsWith(']') && count(s, ']') > count(s, '[')) s = s.slice(0, -1);
    else if (s.endsWith('"') && count(s, '"') % 2) s = s.slice(0, -1);
    else if (s.endsWith("'") && count(s, "'") % 2) s = s.slice(0, -1);
    else if (s.startsWith('(') && count(s, '(') > count(s, ')')) s = s.slice(1);
    else if (s.startsWith('"') && count(s, '"') % 2) s = s.slice(1);
    else break;
  }
  return s.replace(/[ \t]+$/, '');
}

function splitDir(text) {
  const out = [];
  let last = 0;
  const str = String(text);
  EXPR.lastIndex = 0;
  let m;
  while ((m = EXPR.exec(str))) {
    const chunk = balance(m[0]);
    if (!chunk || !hasLatin(chunk)) { EXPR.lastIndex = m.index + 1; continue; }
    const start = str.indexOf(chunk, m.index);
    if (start > last) out.push({ text: str.slice(last, start), ltr: false });
    out.push({ text: chunk, ltr: true });
    last = start + chunk.length;
    EXPR.lastIndex = last;
  }
  if (last < str.length) out.push({ text: str.slice(last), ltr: false });
  return out;
}

module.exports = { parse, plain, splitDir };
