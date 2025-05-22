const fs = require("fs/promises");
const path = require("path");

(async () => {
  const LUA_DIR = path.resolve("custom_lua");
  const VIDEO_ROOT = path.resolve("public/videos");

  const entries = await fs.readdir(LUA_DIR);

  const map = new Map(); // name(lower) -> {code, dir}
  for (const file of entries) {
    const m = file.match(/^c(\d+)\.lua$/i);
    if (!m) continue;
    const code = m[1];
    const text = await fs.readFile(path.join(LUA_DIR, file), "utf-8");
    const firstLine = text.split(/\n/)[0].replace(/^--\s*/, "").trim();
    const name = firstLine.toLowerCase();
    // determine dir by code range (rough): spells 000? maybe use type later.
    let dir = "mostro";
    if (text.includes("Trap")) dir = "trappola";
    if (text.includes("Spell")) dir = "magia";
    map.set(name, { code, dir });
  }

  // Process each dir
  for (const dir of ["mostro", "magia", "trappola"]) {
    const full = path.join(VIDEO_ROOT, dir);
    let files;
    try {
      files = await fs.readdir(full);
    } catch {
      continue;
    }
    for (const file of files) {
      const ext = path.extname(file).toLowerCase();
      if (ext !== ".mp4") continue;
      const base = path.basename(file, ext).toLowerCase();
      const key = base.replace(/[^a-z0-9]/g, " ").trim().replace(/\s+/g, " ");
      for (const [name, info] of map.entries()) {
        const simplified = name.replace(/[^a-z0-9]/g, " ").trim().replace(/\s+/g, " ");
        if (simplified === key && info.dir === dir) {
          const newName = info.code + ".mp4";
          await fs.rename(path.join(full, file), path.join(full, newName));
          console.log(`Renamed ${file} -> ${dir}/${newName}`);
        }
      }
    }
  }
})(); 