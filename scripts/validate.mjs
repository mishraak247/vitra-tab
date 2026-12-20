import { readFile, access } from "node:fs/promises";
const root = new URL("../", import.meta.url);
const manifest = JSON.parse(await readFile(new URL("manifest.json", root), "utf8"));
if (manifest.manifest_version !== 3) throw new Error("manifest_version must be 3");
if (JSON.stringify(manifest.permissions) !== '["storage"]') throw new Error("permissions must stay storage-only");
for (const p of ["newtab.html","src/app.js","src/core.js","src/i18n.js","src/styles.css","docs/index.html","README.md","LICENSE"])
  await access(new URL(p, root));
console.log("validate: manifest MV3, storage-only, required files present");
