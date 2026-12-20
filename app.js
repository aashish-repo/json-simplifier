const input = document.getElementById("jsonInput");
const indentSelect = document.getElementById("indent");
const beautifyBtn = document.getElementById("beautifyBtn");
const validateBtn = document.getElementById("validateBtn");
const minifyBtn = document.getElementById("minifyBtn");
const clearBtn = document.getElementById("clearBtn");
const copyBtn = document.getElementById("copyBtn");
const statusText = document.getElementById("statusText");
const metaText = document.getElementById("metaText");
const editorShell = document.querySelector(".editor-shell");

function setStatus(message, type = "neutral") {
  statusText.textContent = message;
  statusText.classList.remove("is-ok", "is-error");
  editorShell.classList.remove("is-error");

  if (type === "ok") {
    statusText.classList.add("is-ok");
  }

  if (type === "error") {
    statusText.classList.add("is-error");
    editorShell.classList.add("is-error");
  }
}

function updateMeta(value) {
  const chars = value.length;
  const lines = value ? value.split("\n").length : 0;
  metaText.textContent = chars ? `${chars.toLocaleString()} chars · ${lines} lines` : "";
}

function parseJson(raw) {
  const trimmed = raw.trim();

  if (!trimmed) {
    throw new Error("Paste some JSON first.");
  }

  return JSON.parse(trimmed);
}

/** Unwrap JSON that was string-encoded (common in logs/APIs), e.g. "{\"a\":1}". */
function unwrapJson(value) {
  let current = value;
  let unwrapped = 0;

  while (typeof current === "string") {
    const trimmed = current.trim();
    if (!(trimmed.startsWith("{") || trimmed.startsWith("["))) {
      break;
    }

    try {
      current = JSON.parse(trimmed);
      unwrapped += 1;
    } catch {
      break;
    }
  }

  return { value: current, unwrapped };
}

function formatError(error) {
  if (error instanceof SyntaxError) {
    return error.message.replace(/^JSON\.parse:\s*/i, "").replace(/^Unexpected/, "Unexpected");
  }

  return error.message || "Something went wrong.";
}

function beautify() {
  try {
    const parsed = unwrapJson(parseJson(input.value));
    const spaces = Number(indentSelect.value) || 2;
    input.value = JSON.stringify(parsed.value, null, spaces);
    updateMeta(input.value);
    setStatus(
      parsed.unwrapped ? "Beautified (unwrapped escaped JSON)" : "Beautified",
      "ok"
    );
  } catch (error) {
    setStatus(formatError(error), "error");
  }
}

function minify() {
  try {
    const parsed = unwrapJson(parseJson(input.value));
    input.value = JSON.stringify(parsed.value);
    updateMeta(input.value);
    setStatus(
      parsed.unwrapped ? "Minified (unwrapped escaped JSON)" : "Minified",
      "ok"
    );
  } catch (error) {
    setStatus(formatError(error), "error");
  }
}

function validate() {
  try {
    const parsed = unwrapJson(parseJson(input.value));
    setStatus(
      parsed.unwrapped ? "Valid JSON (escaped string unwrapped)" : "Valid JSON",
      "ok"
    );
  } catch (error) {
    setStatus(formatError(error), "error");
  }
}

function clearEditor() {
  input.value = "";
  updateMeta("");
  setStatus("Cleared");
  input.focus();
}

async function copyOutput() {
  const value = input.value;

  if (!value.trim()) {
    setStatus("Nothing to copy.", "error");
    return;
  }

  try {
    await navigator.clipboard.writeText(value);
    setStatus("Copied to clipboard", "ok");
  } catch {
    input.select();
    setStatus("Select the text and copy manually.", "error");
  }
}

beautifyBtn.addEventListener("click", beautify);
validateBtn.addEventListener("click", validate);
minifyBtn.addEventListener("click", minify);
clearBtn.addEventListener("click", clearEditor);
copyBtn.addEventListener("click", copyOutput);

input.addEventListener("input", () => {
  updateMeta(input.value);
  if (statusText.classList.contains("is-error")) {
    setStatus("Ready");
  }
});

input.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
    event.preventDefault();
    beautify();
  }
});

updateMeta(input.value);
