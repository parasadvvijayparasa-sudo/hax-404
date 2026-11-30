const CONTROL_CHARS = /[\u0000-\u001f\u007f-\u009f]/g;
const TAGS = /<[^>]*>/g;
const XSS_CHARS = /[<>"'`\\]/g;
const SCRIPT_SCHEMES = /\b(?:javascript|vbscript|data)\s*:/gi;

function clean(raw, maxLen, collapseSlashes) {
  if (typeof raw !== "string") return "";
  const limit = Number.isFinite(maxLen) ? Math.max(0, Math.floor(maxLen)) : 0;
  let value = raw
    .replace(CONTROL_CHARS, "")
    .replace(TAGS, "")
    .replace(XSS_CHARS, "")
    .replace(SCRIPT_SCHEMES, "")
    .trim();
  if (collapseSlashes) value = value.replace(/\/{2,}/g, "/");
  return Array.from(value).slice(0, limit).join("").trim();
}

/**
 * Removes unsafe characters and clamps user-provided text by Unicode code point.
 * @param {string} raw Input text.
 * @param {number} [maxLen=80] Maximum output length.
 * @returns {string} Sanitized text.
 */
export function sanitizeInput(raw, maxLen = 80) {
  return clean(raw, maxLen, false);
}

/**
 * Sanitizes a path and collapses repeated forward slashes.
 * @param {string} rawPath Input path.
 * @param {number} [maxLen=120] Maximum output length.
 * @returns {string} Sanitized path.
 */
export function sanitizePath(rawPath, maxLen = 120) {
  return clean(rawPath, maxLen, true);
}
