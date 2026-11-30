/**
 * Serializes a structured log entry as JSON.
 * @param {"info" | "warn" | "error"} level Log severity.
 * @param {string} message Human-readable log message.
 * @param {object} [context={}] Optional structured context.
 * @returns {string} The JSON-encoded log entry.
 */
export function formatLogEntry(level, message, context = {}) {
  return JSON.stringify({
    timestamp: new Date().toISOString(),
    level,
    message,
    context,
  });
}

/**
 * Writes a JSON entry through the console method for its severity.
 * @param {"info" | "warn" | "error"} level Log severity.
 * @param {string} message Human-readable log message.
 * @param {object} [context] Optional structured context.
 */
function writeLog(level, message, context) {
  const stream = level === "warn" || level === "error"
    ? globalThis.process.stderr
    : globalThis.process.stdout;
  stream.write(`${formatLogEntry(level, message, context)}\n`);
}

/** Structured JSON logging methods. */
export const logger = {
  /** @param {string} message @param {object} [context] */
  info(message, context) {
    writeLog("info", message, context);
  },
  /** @param {string} message @param {object} [context] */
  warn(message, context) {
    writeLog("warn", message, context);
  },
  /** @param {string} message @param {object} [context] */
  error(message, context) {
    writeLog("error", message, context);
  },
};
