// A very small colouriser for the few lines each chapter types out.

const words = "from|import|for|if|else|elif|while|def|return|raise|not|in|int|void|apply|reject";
const tokens = new RegExp(`(#.*|//.*)|("[^"]*"?)|\\b(${words})\\b|\\b(\\d+(?:\\.\\d+)?|True|False|TEEN)\\b|([A-Za-z_][\\w-]*)(?=\\()|^(\\s*[A-Za-z][\\w-]*)(?=:)`, "gm");
const kinds = ["note", "text", "word", "number", "call", "key"];
const escape = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Colours the first `length` characters, leaving a cursor after them. */
export function colour(code: string, length: number, yaml: boolean) {
  let html = "";
  let from = 0;
  const shown = code.slice(0, length);
  for (const match of shown.matchAll(tokens)) {
    const kind = match.slice(1).findIndex((group) => group !== undefined);
    if (kinds[kind] === "key" && !yaml) continue;
    html += `${escape(shown.slice(from, match.index))}<span class="c-${kinds[kind]}">${escape(match[0])}</span>`;
    from = match.index + match[0].length;
  }
  return `${html}${escape(shown.slice(from))}<span class="caret"></span>`;
}
