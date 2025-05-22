const fs = require("fs/promises");
const path = require("path");
const sharp = require("sharp");

const simplify = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

const escapeHtml = (s) => s
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;");

const wrapText = (str, max = 36) => {
  const regex = new RegExp(`.{1,${max}}(?:\s|$)`, "g");
  return str.match(regex)?.map((s) => s.trim()) || [str];
};

async function main() {
  const SRC = path.resolve("5ae_clean");
  const DST = path.resolve("public/images/custom");

  await fs.mkdir(DST, { recursive: true });

  const files = await fs.readdir(SRC);

  // Build name->code map from lua files
  const luaDir = path.resolve("custom_lua");
  const nameToCode = new Map();
  try {
    const luaFiles = (await fs.readdir(luaDir)).filter((f) => f.match(/^c\d+\.lua$/i));
    for (const file of luaFiles) {
      const code = parseInt(file.match(/c(\d+)\.lua/)[1]);
      const content = await fs.readFile(path.join(luaDir, file), "utf-8");
      const commentMatch = content.match(/^[\s\-]*@?\s*([A-Za-z0-9 '@!\-]+)/m);
      if (commentMatch) {
        const cardName = commentMatch[1].trim();
        nameToCode.set(simplify(cardName), code);
      }
    }
  } catch (e) {
    console.warn("Impossibile leggere custom_lua", e.message);
  }

  const CSV_FILE = "cards.csv";
  const nameMap = new Map();
  try {
    const csv = await fs.readFile(CSV_FILE, "utf-8");
    const rows = csv.split(/\r?\n/).slice(1).filter(Boolean).map((r) =>
      r
        .split(/,(?=(?:[^\"]*\"[^\"]*\")*[^\"]*$)/g)
        .map((v) => v.replace(/(^\"|\"$)/g, "")),
    );
    for (const r of rows) {
      const [Category, ListOrder, Name, ATK, DEF, Level, CardType, OtherType, BriefEffect] = r;
      nameMap.set(simplify(Name), {
        Name,
        Category,
        ATK: +ATK || 0,
        DEF: +DEF || 0,
        BriefEffect,
      });
    }
  } catch (e) {
    console.warn("CSV non trovato o errore di lettura:", e.message);
  }

  for (const file of files) {
    const ext = path.extname(file).toLowerCase();
    if (![".png", ".jpg", ".jpeg"].includes(ext)) continue;
    const srcPath = path.join(SRC, file);

    const baseName = path.basename(file, ext);
    const code = nameToCode.get(simplify(baseName));
    if (!code) {
      console.warn(`⚠️  Nessun codice trovato per '${file}', salto.`);
      continue;
    }

    const dstName = `${code}.jpg`;
    const dstPath = path.join(DST, dstName);

    const canvas = sharp({
      create: {
        width: 421,
        height: 614,
        channels: 3,
        background: "#ffffff",
      },
    });

    const contentBuffer = await sharp(srcPath)
      .resize(421, 421, { fit: "cover" })
      .toBuffer();

    // Create bottom white area as SVG with effect and ATK/DEF
    let effectText = "";
    let atkValue = "";
    let defValue = "";
    let category = "";
    // Optionally load from CSV mapping if available
    try {
      const row = nameMap.get(simplify(baseName));
      if (row) {
        effectText = row.BriefEffect && row.BriefEffect.trim() ? row.BriefEffect.trim() : "";
        if (!effectText) {
          if (row.Category.toLowerCase() === "monster") {
            effectText = "— Normal Monster —";
          } else {
            effectText = row.CardType || "";
          }
        }
        atkValue = row.ATK !== undefined ? row.ATK.toString() : "";
        defValue = row.DEF !== undefined ? row.DEF.toString() : "";
        category = row.Category || "";
      }
    } catch {}

    const svgHeight = 614 - 421;
    // Generate HTML-like content to allow wrapping
    const atkDefSvg =
      category.toLowerCase() === "monster"
        ? `<text x="10" y="${svgHeight - 12}" font-size="32" font-family="'Cinzel',serif" fill="black">ATK ${atkValue}</text>
           <text x="${421 - 10}" y="${svgHeight - 12}" font-size="32" font-family="'Cinzel',serif" fill="black" text-anchor="end">DEF ${defValue}</text>`
        : "";

    const foreignHeight = category.toLowerCase() === "monster" ? svgHeight - 70 : svgHeight - 20;
    const svg = Buffer.from(
      `<svg width="421" height="${svgHeight}" xmlns="http://www.w3.org/2000/svg">
         <style>
           .effect { font-family: 'Cinzel', serif; font-size: 24px; line-height: 1.15; fill: black; white-space: pre-wrap; text-align: center; }
         </style>
         <rect width="421" height="${svgHeight}" fill="white"/>
         <text font-family="'Cinzel',serif" font-size="24" fill="black" y="20" text-anchor="middle" x="210.5">
           ${wrapText(effectText, 34)
             .map((l, i) => `<tspan x="210.5" dy="${i === 0 ? 0 : 28}">${escapeHtml(l)}</tspan>`)
             .join("")}
         </text>
         ${atkDefSvg}
       </svg>`
    );

    await fs.writeFile(dstPath, svg);
  }
}

main();