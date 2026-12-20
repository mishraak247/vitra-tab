import { DEFAULT_STATE, greetingKey, initials, normalizeUrl, sanitizeState, searchTarget, todoProgress, formatRemaining } from "./core.js";
import { t } from "./i18n.js";

const KEY = "vitratab-state-v1";
const $ = (id) => document.getElementById(id);
let state = structuredClone(DEFAULT_STATE);
let timer = { remaining: 25 * 60 * 1000, running: false, endsAt: 0, handle: null };

const storage = {
  async load() {
    if (globalThis.chrome?.storage?.local) {
      const data = await chrome.storage.local.get(KEY);
      return data[KEY];
    }
    try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
  },
  async save() {
    if (globalThis.chrome?.storage?.local) await chrome.storage.local.set({ [KEY]: state });
    else localStorage.setItem(KEY, JSON.stringify(state));
  }
};
const save = () => storage.save().catch(() => {});
const lang = () => state.settings.language;
const tr = (key) => t(lang(), key);

function applyLanguage() {
  document.documentElement.lang = lang();
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = tr(el.dataset.i18n); });
  $("searchInput").placeholder = tr("search");
  $("shortcutTitle").placeholder = tr("title");
  $("shortcutUrl").placeholder = tr("url");
  $("todoInput").placeholder = tr("todoHint");
  $("notes").placeholder = tr("notesHint");
  $("timerToggle").textContent = timer.running ? tr("pause") : tr("start");
}

function renderClock() {
  const now = new Date();
  const locale = lang() === "hi" ? "hi-IN" : lang() === "mr" ? "mr-IN" : undefined;
  $("clock").textContent = new Intl.DateTimeFormat(locale, {
    hour: "numeric", minute: "2-digit",
    second: state.settings.showSeconds ? "2-digit" : undefined,
    hour12: state.settings.hour12
  }).format(now);
  $("dateLine").textContent = new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(now);
  const name = state.settings.name.trim();
  $("greeting").textContent = tr(greetingKey(now.getHours())) + (name ? `, ${name}` : "") + ".";
}

function renderShortcuts() {
  const grid = $("shortcutGrid");
  grid.replaceChildren();
  for (const item of state.shortcuts) {
    const a = document.createElement("a");
    a.className = "shortcut"; a.href = item.url;
    const avatar = document.createElement("span"); avatar.className = "avatar"; avatar.textContent = initials(item.title);
    const title = document.createElement("strong"); title.textContent = item.title;
    const host = document.createElement("small"); host.textContent = new URL(item.url).hostname.replace(/^www\./, "");
    const remove = document.createElement("button");
    remove.className = "remove"; remove.type = "button"; remove.textContent = "✕";
    remove.setAttribute("aria-label", `${tr("remove")} ${item.title}`);
    remove.addEventListener("click", (event) => {
      event.preventDefault();
      state.shortcuts = state.shortcuts.filter((x) => x.id !== item.id);
      save(); renderShortcuts();
    });
    a.append(remove, avatar, title, host);
    grid.append(a);
  }
}

function renderTodos() {
  const list = $("todoList");
  list.replaceChildren();
  for (const todo of state.todos) {
    const li = document.createElement("li");
    if (todo.done) li.className = "done";
    const check = document.createElement("input");
    check.type = "checkbox"; check.checked = todo.done;
    check.setAttribute("aria-label", `${tr("complete")}: ${todo.text}`);
    check.addEventListener("change", () => { todo.done = check.checked; save(); renderTodos(); });
    const text = document.createElement("span"); text.textContent = todo.text;
    const remove = document.createElement("button");
    remove.type = "button"; remove.textContent = "✕";
    remove.setAttribute("aria-label", `${tr("remove")} ${todo.text}`);
    remove.addEventListener("click", () => { state.todos = state.todos.filter((x) => x.id !== todo.id); save(); renderTodos(); });
    li.append(check, text, remove);
    list.append(li);
  }
  const pct = todoProgress(state.todos);
  $("todoBar").style.width = pct + "%";
  $("todoMeta").textContent = state.todos.length ? `${pct}% ${tr("done")}` : "";
}

function renderTimer() {
  $("timer").textContent = formatRemaining(timer.remaining);
  const total = state.settings.focusMinutes * 60 * 1000;
  $("timerBar").style.width = Math.min(100, Math.max(0, (1 - timer.remaining / total) * 100)) + "%";
  $("timerToggle").textContent = timer.running ? tr("pause") : tr("start");
}
function stopTimer() { timer.running = false; clearInterval(timer.handle); timer.handle = null; }
function resetTimer() { stopTimer(); timer.remaining = state.settings.focusMinutes * 60 * 1000; renderTimer(); }
function toggleTimer() {
  if (timer.running) { timer.remaining = Math.max(0, timer.endsAt - Date.now()); stopTimer(); renderTimer(); return; }
  if (timer.remaining <= 0) resetTimer();
  timer.running = true;
  timer.endsAt = Date.now() + timer.remaining;
  timer.handle = setInterval(() => {
    timer.remaining = Math.max(0, timer.endsAt - Date.now());
    if (timer.remaining <= 0) { stopTimer(); document.title = "✓ VitraTab"; }
    renderTimer();
  }, 250);
  renderTimer();
}

function syncSettings() {
  $("setName").value = state.settings.name;
  $("setLanguage").value = state.settings.language;
  $("setTheme").value = state.settings.theme;
  $("setEngine").value = state.settings.searchEngine;
  $("setFocus").value = String(state.settings.focusMinutes);
  $("setHour12").checked = state.settings.hour12;
  $("setSeconds").checked = state.settings.showSeconds;
}
function renderAll() {
  document.body.dataset.theme = state.settings.theme;
  applyLanguage(); renderClock(); renderShortcuts(); renderTodos(); renderTimer(); syncSettings();
  if ($("notes").value !== state.notes) $("notes").value = state.notes;
}

$("searchForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const target = searchTarget($("searchInput").value, state.settings.searchEngine);
  if (target) location.href = target;
});
$("shortcutForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const url = normalizeUrl($("shortcutUrl").value);
  if (!url) { $("shortcutUrl").focus(); return; }
  state.shortcuts.push({ id: crypto.randomUUID?.() || String(Date.now()), title: $("shortcutTitle").value.trim(), url });
  event.target.reset(); save(); renderShortcuts();
});
$("todoForm").addEventListener("submit", (event) => {
  event.preventDefault();
  state.todos.unshift({ id: crypto.randomUUID?.() || String(Date.now()), text: $("todoInput").value.trim(), done: false });
  event.target.reset(); save(); renderTodos();
});
let notesTimer;
$("notes").addEventListener("input", () => {
  state.notes = $("notes").value;
  clearTimeout(notesTimer); notesTimer = setTimeout(save, 300);
});
$("timerToggle").addEventListener("click", toggleTimer);
$("timerReset").addEventListener("click", resetTimer);
$("settingsBtn").addEventListener("click", () => { syncSettings(); $("settingsDialog").showModal(); });

const bindings = [
  ["setName", "name", (v) => v], ["setLanguage", "language", (v) => v],
  ["setTheme", "theme", (v) => v], ["setEngine", "searchEngine", (v) => v],
  ["setFocus", "focusMinutes", Number], ["setHour12", "hour12", (v, el) => el.checked],
  ["setSeconds", "showSeconds", (v, el) => el.checked]
];
for (const [id, key, parse] of bindings) {
  $(id).addEventListener("change", (event) => {
    state.settings[key] = parse(event.target.value, event.target);
    if (key === "focusMinutes" && !timer.running) resetTimer();
    save(); renderAll();
  });
  if (id === "setName") $(id).addEventListener("input", (event) => { state.settings.name = event.target.value; save(); renderClock(); });
}

state = sanitizeState(await storage.load().catch(() => null));
timer.remaining = state.settings.focusMinutes * 60 * 1000;
renderAll();
setInterval(renderClock, 1000);
