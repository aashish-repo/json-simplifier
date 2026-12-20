const assert = require("assert");
const {
  parseJson,
  unwrapJson,
  beautifyJson,
  minifyJson,
  validateJson,
  formatError,
  formatSize,
  countParentFields,
  getJsonStats,
} = require("./json-tools.js");

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`PASS  ${name}`);
  } catch (error) {
    failed += 1;
    console.error(`FAIL  ${name}`);
    console.error(`      ${error.message}`);
  }
}

function expectError(fn) {
  let threw = false;
  try {
    fn();
  } catch {
    threw = true;
  }
  assert.equal(threw, true, "expected an error");
}

test("beautify compact object", () => {
  const out = beautifyJson('{"name":"Aarav","age":28}', 2).text;
  assert.equal(
    out,
    `{
  "name": "Aarav",
  "age": 28
}`
  );
});

test("beautify with 4-space indent", () => {
  const out = beautifyJson('{"a":1}', 4).text;
  assert.equal(
    out,
    `{
    "a": 1
}`
  );
});

test("beautify array root", () => {
  const out = beautifyJson("[1,true,null,{\"x\":2}]", 2).text;
  assert.ok(out.includes("\n  1,"));
  assert.ok(out.includes('"x": 2'));
});

test("minify pretty object", () => {
  const out = minifyJson('{\n  "a": 1,\n  "b": [2, 3]\n}').text;
  assert.equal(out, '{"a":1,"b":[2,3]}');
});

test("validate valid json", () => {
  assert.equal(validateJson('{"ok":true}').ok, true);
});

test("validate empty rejects", () => {
  expectError(() => validateJson("   "));
});

test("validate invalid trailing comma", () => {
  expectError(() => validateJson('{"a":1,}'));
});

test("validate single quotes rejects", () => {
  expectError(() => validateJson("{'a':1}"));
});

test("double-encoded string unwraps on beautify", () => {
  const raw =
    '"{\\"name\\":\\"Aarav\\",\\"age\\":28,\\"tags\\":[\\"dev\\",\\"india\\"],\\"bio\\":\\"He said \\\\\\"hi\\\\\\" without escaping\\"}"';
  const result = beautifyJson(raw, 2);
  assert.equal(result.unwrapped, 1);
  assert.equal(JSON.parse(result.text).name, "Aarav");
  assert.equal(JSON.parse(result.text).bio, 'He said "hi" without escaping');
});

test("escaped object without outer quotes unwraps", () => {
  const raw =
    '{\\"name\\":\\"Aarav\\",\\"age\\":28,\\"isActive\\":true,\\"notes\\":null,\\"tags\\":[\\"dev\\",\\"india\\"]}';
  const result = beautifyJson(raw, 2);
  assert.ok(result.unwrapped >= 1);
  assert.equal(JSON.parse(result.text).name, "Aarav");
  assert.deepEqual(JSON.parse(result.text).tags, ["dev", "india"]);
});

test("double- and triple-encoded object unwrap fully", () => {
  const obj = { hello: "world" };
  const doubleEncoded = JSON.stringify(JSON.stringify(obj));
  const tripleEncoded = JSON.stringify(JSON.stringify(JSON.stringify(obj)));

  const doubleResult = beautifyJson(doubleEncoded, 2);
  assert.ok(doubleResult.unwrapped >= 1);
  assert.equal(JSON.parse(doubleResult.text).hello, "world");

  const tripleResult = beautifyJson(tripleEncoded, 2);
  assert.ok(tripleResult.unwrapped >= 2);
  assert.equal(JSON.parse(tripleResult.text).hello, "world");
});

test("numeric-looking JSON string is not coerced", () => {
  const result = beautifyJson('"123"', 2);
  assert.equal(result.unwrapped, 0);
  assert.equal(result.text, '"123"');
});

test("plain string root stays a string", () => {
  const result = beautifyJson('"just a string"', 2);
  assert.equal(result.unwrapped, 0);
  assert.equal(result.text, '"just a string"');
});

test("number boolean null roots", () => {
  assert.equal(beautifyJson("42", 2).text, "42");
  assert.equal(beautifyJson("true", 2).text, "true");
  assert.equal(beautifyJson("null", 2).text, "null");
});

test("empty object and array", () => {
  assert.equal(beautifyJson("{}", 2).text, "{}");
  assert.equal(beautifyJson("[]", 2).text, "[]");
});

test("unicode and escapes", () => {
  const result = beautifyJson('{"city":"Bengaluru","mark":"\\u2713","path":"C:\\\\temp"}', 2);
  const data = JSON.parse(result.text);
  assert.equal(data.city, "Bengaluru");
  assert.equal(data.mark, "✓");
  assert.equal(data.path, "C:\\temp");
});

test("leading trailing whitespace", () => {
  const result = beautifyJson('  \n  {"a":1}  \n', 2);
  assert.equal(JSON.parse(result.text).a, 1);
});

test("UTF-8 BOM is stripped", () => {
  const result = beautifyJson("\uFEFF{\"a\":1}", 2);
  assert.equal(JSON.parse(result.text).a, 1);
});

test("deep nesting", () => {
  let obj = { v: 0 };
  for (let i = 0; i < 30; i += 1) obj = { nest: obj };
  const result = beautifyJson(JSON.stringify(obj), 2);
  assert.ok(result.text.split("\n").length > 30);
});

test("already pretty json round-trips", () => {
  const pretty = '{\n  "a": 1\n}';
  assert.equal(beautifyJson(pretty, 2).text, pretty);
});

test("minify unwraps escaped json", () => {
  const raw = '"{\\"a\\":1,\\"b\\":[2,3]}"';
  const result = minifyJson(raw);
  assert.equal(result.text, '{"a":1,"b":[2,3]}');
});

test("invalid NaN Infinity undefined", () => {
  expectError(() => parseJson("NaN"));
  expectError(() => parseJson("Infinity"));
  expectError(() => parseJson("undefined"));
});

test("duplicate keys keep last value", () => {
  const result = beautifyJson('{"a":1,"a":2}', 2);
  assert.equal(JSON.parse(result.text).a, 2);
});

test("formatError surfaces syntax message", () => {
  try {
    parseJson("{bad}");
  } catch (error) {
    const message = formatError(error);
    assert.ok(message.length > 0);
    assert.ok(!message.startsWith("JSON.parse:"));
  }
});

test("unwrap stops on non-json string content", () => {
  const result = unwrapJson('{"looks":"ok"} but not');
  assert.equal(result.unwrapped, 0);
  assert.equal(result.value, '{"looks":"ok"} but not');
});

test("array double-encoded unwraps", () => {
  const result = beautifyJson('"[1,2,{\\"z\\":3}]"', 2);
  assert.ok(result.unwrapped >= 1);
  assert.deepEqual(JSON.parse(result.text)[2], { z: 3 });
});

test("formatSize reports bytes and kb", () => {
  assert.equal(formatSize(""), "0 B");
  assert.ok(formatSize("abc").endsWith(" B"));
  assert.ok(formatSize("x".repeat(2048)).includes("KB"));
});

test("countParentFields for object and array roots", () => {
  assert.deepEqual(countParentFields({ a: 1, b: 2, c: { d: 3 } }), {
    count: 3,
    label: "fields",
  });
  assert.deepEqual(countParentFields([1, 2]), { count: 2, label: "items" });
  assert.equal(countParentFields("x"), null);
});

test("getJsonStats includes size and parent fields", () => {
  const stats = getJsonStats('{"name":"Aarav","age":28,"tags":["dev"]}');
  assert.ok(stats.size.length > 0);
  assert.equal(stats.parent.count, 3);
  assert.equal(stats.parent.label, "fields");
});

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
