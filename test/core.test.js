import test from "node:test";
import assert from "node:assert/strict";
import { greetingKey, normalizeUrl, searchTarget, sanitizeState, todoProgress, formatRemaining, initials } from "../src/core.js";
import { STRINGS } from "../src/i18n.js";
import { readFile } from "node:fs/promises";

test("greeting boundaries", () => {
  assert.equal(greetingKey(4), "night"); assert.equal(greetingKey(9), "morning");
  assert.equal(greetingKey(15), "afternoon"); assert.equal(greetingKey(19), "evening"); assert.equal(greetingKey(23), "night");
});
test("normalizeUrl accepts domains, rejects unsafe", () => {
  assert.equal(normalizeUrl("example.com"), "https://example.com/");
  assert.equal(normalizeUrl("javascript:alert(1)"), null);
  assert.equal(normalizeUrl("not a url"), null); assert.equal(normalizeUrl(""), null);
});
test("searchTarget routes URLs vs queries", () => {
  assert.equal(searchTarget("github.com"), "https://github.com/");
  assert.match(searchTarget("hello world", "duckduckgo"), /^https:\/\/duckduckgo\.com\/\?q=hello%20world$/);
  assert.equal(searchTarget("   "), null);
});
test("sanitizeState repairs hostile input", () => {
  const s = sanitizeState({ settings: { language: "xx", theme: "bad", focusMinutes: 999, name: 42 },
    shortcuts: [{ title: "X", url: "javascript:bad" }, { title: "Ok", url: "example.com" }],
    todos: [{ text: "a", done: 1 }, { text: "" }], notes: 5 });
  assert.equal(s.settings.language, "en"); assert.equal(s.settings.focusMinutes, 25);
  assert.equal(s.shortcuts.length, 1); assert.equal(s.todos.length, 1); assert.equal(s.todos[0].done, true);
});
test("todo progress and timer format", () => {
  assert.equal(todoProgress([]), 0);
  assert.equal(todoProgress([{ done: true }, { done: false }]), 50);
  assert.equal(formatRemaining(25 * 60 * 1000), "25:00");
  assert.equal(formatRemaining(61_500), "01:02"); assert.equal(formatRemaining(-5), "00:00");
});
test("initials", () => { assert.equal(initials("Git Hub"), "GH"); assert.equal(initials(""), "?"); });
test("i18n parity EN/HI/MR", () => {
  const keys = Object.keys(STRINGS.en).sort();
  assert.deepEqual(Object.keys(STRINGS.hi).sort(), keys);
  assert.deepEqual(Object.keys(STRINGS.mr).sort(), keys);
});
test("manifest is MV3, storage-only, new-tab override", async () => {
  const m = JSON.parse(await readFile(new URL("../manifest.json", import.meta.url), "utf8"));
  assert.equal(m.manifest_version, 3);
  assert.deepEqual(m.permissions, ["storage"]);
  assert.equal(m.chrome_url_overrides.newtab, "newtab.html");
  assert.equal(m.host_permissions, undefined);
});
