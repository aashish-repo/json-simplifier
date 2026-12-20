(function (root) {
  function stripBom(text) {
    return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  }

  function formatError(error) {
    if (error instanceof SyntaxError) {
      return error.message
        .replace(/^JSON\.parse:\s*/i, "")
        .replace(/^Unexpected/, "Unexpected");
    }

    return error.message || "Something went wrong.";
  }

  function parseJson(raw) {
    const trimmed = stripBom(String(raw).trim());

    if (!trimmed) {
      throw new Error("Paste some JSON first.");
    }

    try {
      return JSON.parse(trimmed);
    } catch (firstError) {
      // Common paste from logs: {\"a\":1} without surrounding quotes
      if (
        (trimmed.startsWith("{") || trimmed.startsWith("[")) &&
        trimmed.includes('\\"')
      ) {
        try {
          return JSON.parse('"' + trimmed + '"');
        } catch {
          // fall through
        }
      }

      throw firstError;
    }
  }

  /** Unwrap JSON that was string-encoded (common in logs/APIs), e.g. "{\"a\":1}". */
  function unwrapJson(value, maxDepth) {
    const limit = maxDepth == null ? 10 : maxDepth;
    let current = value;
    let unwrapped = 0;

    while (typeof current === "string" && unwrapped < limit) {
      const trimmed = stripBom(current.trim());

      try {
        const next = JSON.parse(trimmed);

        // Don't coerce JSON string values like "123" / "true" into primitives.
        if (next === null || (typeof next !== "object" && typeof next !== "string")) {
          break;
        }

        current = next;
        unwrapped += 1;
      } catch {
        break;
      }
    }

    return { value: current, unwrapped };
  }

  function beautifyJson(raw, spaces) {
    const parsed = unwrapJson(parseJson(raw));
    const indent = Number(spaces);
    const size = Number.isFinite(indent) && indent > 0 ? indent : 2;
    return {
      text: JSON.stringify(parsed.value, null, size),
      unwrapped: parsed.unwrapped,
    };
  }

  function minifyJson(raw) {
    const parsed = unwrapJson(parseJson(raw));
    return {
      text: JSON.stringify(parsed.value),
      unwrapped: parsed.unwrapped,
    };
  }

  function validateJson(raw) {
    const parsed = unwrapJson(parseJson(raw));
    return { ok: true, unwrapped: parsed.unwrapped, value: parsed.value };
  }

  function getByteLength(text) {
    if (typeof TextEncoder !== "undefined") {
      return new TextEncoder().encode(String(text)).length;
    }
    return unescape(encodeURIComponent(String(text))).length;
  }

  function formatSize(text) {
    const bytes = getByteLength(text);
    if (bytes === 0) return "0 B";
    if (bytes < 1024) return `${bytes} B`;
    const kb = bytes / 1024;
    return `${kb >= 10 ? kb.toFixed(1) : kb.toFixed(2)} KB`;
  }

  /** Top-level fields on the root object (or items if root is an array). */
  function countParentFields(value) {
    if (Array.isArray(value)) {
      return { count: value.length, label: value.length === 1 ? "item" : "items" };
    }

    if (value && typeof value === "object") {
      const count = Object.keys(value).length;
      return { count, label: count === 1 ? "field" : "fields" };
    }

    return null;
  }

  function getJsonStats(raw) {
    const text = String(raw ?? "");
    const size = formatSize(text);

    if (!text.trim()) {
      return { size, parent: null };
    }

    try {
      const parsed = unwrapJson(parseJson(text));
      return { size, parent: countParentFields(parsed.value) };
    } catch {
      return { size, parent: null };
    }
  }

  const api = {
    stripBom,
    formatError,
    parseJson,
    unwrapJson,
    beautifyJson,
    minifyJson,
    validateJson,
    formatSize,
    countParentFields,
    getJsonStats,
  };

  root.JsonTools = api;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this);
