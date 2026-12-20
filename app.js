const {
  formatError,
  beautifyJson,
  minifyJson,
  validateJson,
} = window.JsonTools;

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
  metaText.textContent = chars
    ? `${chars.toLocaleString()} chars · ${lines} lines`
    : "";
}

function beautify() {
  try {
    const result = beautifyJson(input.value, indentSelect.value);
    input.value = result.text;
    updateMeta(input.value);
    setStatus(
      result.unwrapped ? "Beautified (unwrapped escaped JSON)" : "Beautified",
      "ok"
    );
  } catch (error) {
    setStatus(formatError(error), "error");
  }
}

function minify() {
  try {
    const result = minifyJson(input.value);
    input.value = result.text;
    updateMeta(input.value);
    setStatus(
      result.unwrapped ? "Minified (unwrapped escaped JSON)" : "Minified",
      "ok"
    );
  } catch (error) {
    setStatus(formatError(error), "error");
  }
}

function validate() {
  try {
    const result = validateJson(input.value);
    setStatus(
      result.unwrapped ? "Valid JSON (escaped string unwrapped)" : "Valid JSON",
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
