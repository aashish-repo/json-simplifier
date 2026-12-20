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

  const api = {
    stripBom,
    formatError,
    parseJson,
    unwrapJson,
    beautifyJson,
    minifyJson,
    validateJson,
  };

  root.JsonTools = api;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this);
