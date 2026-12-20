// Copies the extension page into docs/ so GitHub Pages can serve a live demo
// (localStorage fallback in app.js makes it fully functional in a normal tab).
import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
const root = new URL("../", import.meta.url);
await mkdir(new URL("docs/src", root), { recursive: true });
await mkdir(new URL("docs/assets", root), { recursive: true });
for (const f of ["app.js","core.js","i18n.js","styles.css"])
  await cp(new URL("src/" + f, root), new URL("docs/src/" + f, root));
for (const s of [16,32,48,128])
  await cp(new URL(`assets/icon${s}.png`, root), new URL(`docs/assets/icon${s}.png`, root));
const html = await readFile(new URL("newtab.html", root), "utf8");
await writeFile(new URL("docs/index.html", root), html.replace("<title>VitraTab</title>", "<title>VitraTab — live demo</title>"));
console.log("demo built into docs/");
