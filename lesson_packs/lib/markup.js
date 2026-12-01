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

module.exports = { parse, plain };
