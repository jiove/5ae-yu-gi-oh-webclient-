const fs = require("fs/promises");
const path = require("path");
const { execSync } = require("child_process");

(async () => {
  // --- paths & constants --------------------------------------------------
  const LEGACY_DIR = "custom copia 2"; // vecchio nome con spazio
  const LUA_SRC_DIR = "custom_lua"; // nuovo nome desiderato
  const LUA_DST_DIR = "ignisdata/scripts/official";
  const CSV_FILE = "cards.csv";
  const CDB_PATH = "ignisdata/cdb/custom.cdb";

  // rinomina dir se serve
  try {
    await fs.access(LUA_SRC_DIR);
  } catch {
    // custom_lua non esiste, prova a rinominare
    try {
      await fs.rename(LEGACY_DIR, LUA_SRC_DIR);
      console.log(`Rinominata '${LEGACY_DIR}' → '${LUA_SRC_DIR}'.`);
    } catch {
      console.error(`Directory '${LUA_SRC_DIR}' non trovata e impossibile rinominare '${LEGACY_DIR}'.`);
      process.exit(1);
    }
  }

  await fs.mkdir(LUA_DST_DIR, { recursive: true });

  // Mappa semplificata: chiave = nome minuscolo senza caratteri non alfanumerici
  const simplify = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  const nameMap = new Map();

  // --- parse CSV in mappa nome → record ----------------------------------
  try {
    const csv = await fs.readFile(CSV_FILE, "utf-8");
    const rows = csv
      .split(/\r?\n/)
      .slice(1)
      .filter(Boolean)
      .map((r) =>
        r
          .split(/,(?=(?:[^\"]*\"[^\"]*\")*[^\"]*$)/g)
          .map((v) => v.replace(/(^\"|\"$)/g, "")),
      );
    for (const r of rows) {
      const [Category, ListOrder, Name, ATK, DEF, Level, CardType, OtherType, BriefEffect] = r;
      nameMap.set(simplify(Name), {
        Category,
        Name,
        ATK: +ATK || 0,
        DEF: +DEF || 0,
        Level: +Level || 0,
        CardType,
        BriefEffect,
      });
    }
  } catch (e) {
    console.warn("CSV non trovato o errore di lettura, userò placeholder.");
  }

  // --- prepara sql --------------------------------------------------------
  const sqlLines = [];
  sqlLines.push("BEGIN TRANSACTION;");
  sqlLines.push(
    `CREATE TABLE IF NOT EXISTS datas(id INTEGER PRIMARY KEY, ot INTEGER, alias INTEGER, setcode INTEGER, type INTEGER, atk INTEGER, def INTEGER, level INTEGER, race INTEGER, attribute INTEGER, category INTEGER);`,
  );
  sqlLines.push(
    `CREATE TABLE IF NOT EXISTS texts(id INTEGER PRIMARY KEY, name TEXT, desc TEXT, str1 TEXT, str2 TEXT, str3 TEXT, str4 TEXT, str5 TEXT, str6 TEXT, str7 TEXT, str8 TEXT, str9 TEXT, str10 TEXT, str11 TEXT, str12 TEXT, str13 TEXT, str14 TEXT, str15 TEXT, str16 TEXT);`,
  );

  // --- elabora ciascun lua -------------------------------------------------
  const luaFiles = (await fs.readdir(LUA_SRC_DIR)).filter((f) => f.match(/^c\d+\.lua$/i));
  for (const file of luaFiles) {
    const code = parseInt(file.match(/c(\d+)\.lua/i)[1]);

    // copia in official/
    const srcPath = path.join(LUA_SRC_DIR, file);
    const dstPath = path.join(LUA_DST_DIR, file);
    await fs.copyFile(srcPath, dstPath);

    // leggi primo commento per name
    const luaContent = await fs.readFile(srcPath, "utf-8");
    const firstCommentMatch = luaContent.match(/^\s*--\s*(.+)$/m);
    const rawName = firstCommentMatch ? firstCommentMatch[1].trim() : `Card ${code}`;

    // dati da CSV se presenti
    let cardInfo = nameMap.get(simplify(rawName));

    // Determina il tipo: 1 = Mostro, 2 = Spell/Trap (semplificato)
    let type = 1;
    if (cardInfo && cardInfo.Category && cardInfo.Category.toLowerCase() !== "monster") {
      type = 2;
    } else if (luaContent.includes("EFFECT_TYPE_ACTIVATE")) {
      type = 2;
    }

    // placeholder se CSV mancante
    if (!cardInfo) {
      cardInfo = {
        Name: rawName,
        ATK: type === 1 ? 1000 : 0,
        DEF: type === 1 ? 1000 : 0,
        Level: type === 1 ? 4 : 0,
        CardType: type === 1 ? "Monster" : "Spell",
        BriefEffect: "",
      };
    }

    const atk = cardInfo.ATK;
    const def = cardInfo.DEF;
    const lvl = cardInfo.Level;

    sqlLines.push(
      `INSERT OR REPLACE INTO datas VALUES(${code},0,0,0,${type},${atk},${def},${lvl},1,1,0);`,
    );

    const escapedName = cardInfo.Name.replace(/'/g, "''");
    const escapedDesc = cardInfo.BriefEffect.replace(/'/g, "''");
    const empties = Array.from({ length: 16 }, () => "''").join(",");
    sqlLines.push(
      `INSERT OR REPLACE INTO texts VALUES(${code},'${escapedName}','${escapedDesc}',${empties});`,
    );
  }

  sqlLines.push("COMMIT;");

  // --- scrivi & importa ---------------------------------------------------
  await fs.mkdir(path.dirname(CDB_PATH), { recursive: true });
  const tmpSqlPath = path.join(path.dirname(CDB_PATH), "custom_temp.sql");
  await fs.writeFile(tmpSqlPath, sqlLines.join("\n"), "utf-8");

  try {
    execSync(`sqlite3 ${CDB_PATH} < ${tmpSqlPath}`);
    console.log("custom.cdb aggiornato con", luaFiles.length, "carte");
  } catch (e) {
    console.error("Errore sqlite3:", e.stderr.toString());
    process.exit(1);
  } finally {
    await fs.unlink(tmpSqlPath).catch(() => {});
  }
})(); 