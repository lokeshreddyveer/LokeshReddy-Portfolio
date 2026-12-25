type MimeHeaders = Record<string, string>;

function normalizeLines(value: string) { return value.replace(/^\uFEFF/, "").replace(/\u2028|\u2029/g, "\n").replace(/\r\n/g, "\n").replace(/\r/g, "\n"); }

function repairMojibake(value: string) {
  if (!/(?:Ã.|Â.|â.|ð.|�)/u.test(value)) return value;
  try {
    const bytes = Uint8Array.from(value, (character) => character.charCodeAt(0) & 0xff);
    const repaired = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    return repaired.includes("�") ? value : repaired;
  } catch { return value; }
}

function parseHeaders(value: string): { headers: MimeHeaders; body: string; hasHeaders: boolean } {
  const source = normalizeLines(value);
  const separator = source.indexOf("\n\n");
  if (separator < 0) return { headers: {}, body: source, hasHeaders: false };
  const headers: MimeHeaders = {};
  let current = "";
  for (const line of source.slice(0, separator).split("\n")) {
    if (/^\s/.test(line) && current) { headers[current] = `${headers[current]} ${line.trim()}`; continue; }
    const match = line.match(/^([^:\s]+):\s*(.*)$/);
    if (!match) continue;
    current = match[1].toLowerCase(); headers[current] = match[2].trim();
  }
  return { headers, body: source.slice(separator + 2), hasHeaders: true };
}

function parameter(value: string | undefined, name: string) {
  if (!value) return "";
  const match = value.match(new RegExp(`${name}\\s*=\\s*(?:"([^"]+)"|'([^']+)'|([^;\\s]+))`, "i"));
  return (match?.[1] || match?.[2] || match?.[3] || "").trim();
}

function decodeQuotedPrintable(value: string) {
  const bytes: number[] = [];
  const source = value.replace(/=\n/g, "");
  for (let index = 0; index < source.length; index += 1) {
    if (source[index] === "=" && /^[0-9a-f]{2}$/i.test(source.slice(index + 1, index + 3))) { bytes.push(parseInt(source.slice(index + 1, index + 3), 16)); index += 2; }
    else bytes.push(source.charCodeAt(index));
  }
  try { return new TextDecoder().decode(new Uint8Array(bytes)); } catch { return String.fromCharCode(...bytes); }
}

function decodeBase64(value: string) {
  try { const binary = atob(value.replace(/\s/g, "")); return new TextDecoder().decode(Uint8Array.from(binary, (character) => character.charCodeAt(0))); }
  catch { return value; }
}

function decodeTransfer(value: string, encoding: string | undefined) {
  if (/base64/i.test(encoding || "")) return decodeBase64(value);
  if (/quoted-printable/i.test(encoding || "")) return decodeQuotedPrintable(value);
  return value;
}

function decodeHeader(value: string | null | undefined) {
  if (!value) return value || "";
  return value.replace(/=\?([^?\s]+)\?([bq])\?([^?]*)\?=/gi, (_, charset: string, mode: string, payload: string) => {
    try {
      if (mode.toLowerCase() === "b") return decodeBase64(payload);
      return decodeQuotedPrintable(payload.replace(/_/g, " "));
    } catch { return payload; }
  });
}

function decodeEntities(value: string) {
  return value.replace(/&#x([0-9a-f]+);/gi, (_, code: string) => String.fromCodePoint(parseInt(code, 16))).replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code))).replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&quot;/gi, '"').replace(/&#39;/g, "'");
}

function htmlToText(value: string) {
  return decodeEntities(value
    .replace(/<!doctype[\s\S]*?>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(?:title|meta|link|head)[^>]*>[\s\S]*?<\/(?:title|head)>/gi, "")
    .replace(/<[^>]*(?:display\s*:\s*none|visibility\s*:\s*hidden|aria-hidden\s*=\s*["']true["'])[^>]*>[\s\S]*?<\/[^>]+>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<li\b[^>]*>/gi, "\n• ")
    .replace(/<\/?(h[1-6]|p|div|tr|blockquote|pre|ul|ol)\b[^>]*>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<img\b([^>]*)>/gi, (_, attributes: string) => {
      const source = attributes.match(/\bsrc\s*=\s*["']([^"']+)["']/i)?.[1] || "";
      const alt = attributes.match(/\balt\s*=\s*["']([^"']*)["']/i)?.[1] || "Embedded image";
      return source ? `\n[[email-image:${source}|${alt}]]\n` : "";
    })
    .replace(/<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, (_, href: string, label: string) => {
      const text = label.replace(/<[^>]+>/g, "").trim();
      if (/sendgrid\.net\/ls\/click|ct\.sendgrid\.net/i.test(href) && (!text || /sendgrid\.net\/ls\/click|ct\.sendgrid\.net/i.test(text))) return "";
      return text && text !== href ? text : href;
    })
    .replace(/<[^>]+>/g, " "));
}

function isMarkupNoise(value: string) {
  return /(?:!important|font-size\s*:|line-height\s*:|mso-|@media|@font-face|<\/?style|<\/?head|<\/?html|<\/?body|\{[^}\n]{8,}\})/i.test(value);
}

function findOrphanBoundary(value: string) {
  return value.match(/(?:^|\n)\s*--([^\s;]+)(?:\s+Content-Type:|\s*\n)/im)?.[1] || "";
}

function isMimeSource(value: string) {
  return /(?:^|\n)\s*--[^\n]+\n\s*Content-Type:/im.test(value)
    || /(?:^|\n)\s*Content-(?:Transfer-Encoding|Disposition):/im.test(value);
}

function stripTrackingLinks(value: string) {
  return value
    .replace(/https?:\/\/[^\s<>()]*(?:ct\.sendgrid\.net|sendgrid\.net\/ls\/click)[^\s<>()]*/gi, "")
    .replace(/[^{}\n]{0,260}\{[^{}\n]*\}/g, "")
    .replace(/^\s*[^\n{}]{1,220}\{[^}\n]*\}\s*$/gm, "")
    .replace(/^\s*(?:@media|@font-face|@supports)[\s\S]*?\}\s*$/gm, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n");
}

function splitMultipart(body: string, boundary: string) {
  const marker = `--${boundary}`; const parts: string[] = []; let current: string[] | null = null;
  for (const line of normalizeLines(body).split("\n")) {
    const trimmed = line.trim();
    if (trimmed === marker || trimmed === `${marker}--`) { if (current) parts.push(current.join("\n")); current = trimmed === `${marker}--` ? null : []; continue; }
    if (current) current.push(line);
  }
  if (current?.length) parts.push(current.join("\n"));
  return parts;
}

function extractMimeText(raw: string, depth = 0): { text: string; html: string } {
  if (!raw || depth > 12) return { text: "", html: "" };
  const parsed = parseHeaders(raw);
  const orphanBoundary = !parsed.hasHeaders ? findOrphanBoundary(parsed.body) : "";
  const type = (parsed.headers["content-type"] || (orphanBoundary ? `multipart/mixed; boundary="${orphanBoundary}"` : "text/plain")).toLowerCase();
  const inferredEncoding = parsed.headers["content-transfer-encoding"] || (/Content-Transfer-Encoding:\s*quoted-printable/i.test(raw) ? "quoted-printable" : /(?:=[0-9A-F]{2}){2,}/i.test(parsed.body) ? "quoted-printable" : "");
  const transferBody = decodeTransfer(parsed.body, inferredEncoding);
  if (/^multipart\//i.test(type)) {
    const boundary = parameter(type, "boundary"); if (!boundary) return { text: "", html: "" };
    const textParts: string[] = [];
    const firstMarker = normalizeLines(parsed.body).search(new RegExp(`^\\s*--${boundary.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\\\$&")}(?:--)?\\s*$`, "im"));
    const preamble = firstMarker > 0 ? normalizeLines(parsed.body).slice(0, firstMarker).trim() : "";
    if (preamble && !isMimeSource(preamble)) textParts.push(preamble);
    let html = "";
    for (const part of splitMultipart(parsed.body, boundary)) { const child = extractMimeText(part, depth + 1); if (child.text.trim()) textParts.push(child.text.trim()); if (child.html.trim()) html += `${child.html}\n`; }
    return { text: textParts.join("\n\n"), html };
  }
  if (/^message\/rfc822/i.test(type)) return extractMimeText(transferBody, depth + 1);
  if (/^text\/html/i.test(type)) return { text: "", html: htmlToText(transferBody) };
  if (/^text\//i.test(type) || !parsed.hasHeaders) {
    const embeddedHtml = transferBody.search(/<(?:html|body|table|div|p)\b/i);
    if (embeddedHtml >= 0 && /<\/(?:html|body|table)>/i.test(transferBody.slice(embeddedHtml))) {
      const plainCandidate = transferBody.slice(0, embeddedHtml).replace(/(?:^|\n)\s*--[^\n]*\n\s*Content-Type:[\s\S]*$/i, "").trim();
      const plain = isMarkupNoise(plainCandidate) ? "" : plainCandidate;
      return { text: plain, html: htmlToText(transferBody.slice(embeddedHtml)) };
    }
    return { text: transferBody, html: "" };
  }
  return { text: "", html: "" };
}

function fallbackText(raw: string) {
  return normalizeLines(raw)
    .split("\n")
    .filter((line) => !/^(?:content-(?:type|transfer-encoding|disposition)|mime-version):/i.test(line))
    .filter((line) => !/^--[^\s]+(?:--)?\s*$/.test(line.trim()))
    .filter((line) => !/^<\/?(?:html|head|body|style|meta|title)\b/i.test(line.trim()))
    .filter((line) => !isMarkupNoise(line.trim()))
    .join("\n");
}

/** Convert raw inbound MIME text into the readable message shown in the inbox. */
export function cleanEmailBody(raw: string) {
  if (!raw) return "";
  const source = repairMojibake(raw);
  const extracted = extractMimeText(source);
  const value = extracted.html.trim() || extracted.text.trim() || fallbackText(source);
  return stripTrackingLinks(repairMojibake(value))
    .replace(/^[ \t]+|[ \t]+$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/^(.*)\n\1$/gm, "$1")
    .trim();
}

export function decodeEmailHeader(value: string | null | undefined) { return decodeHeader(value); }
