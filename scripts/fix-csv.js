const fs = require("fs/promises");
const path = require("path");

(async () => {
  const SRC = path.resolve("cards.csv");
  const text = await fs.readFile(SRC, "utf-8");

  const replaced = text
    // wrong ligatures
    .replace(/ß/g, "fl")
    .replace(/Þ/g, "fi")
    .replace(/Õ/g, "'")
    // stray commas before field etc.
    .replace(/,Þ eld/g, " field")
    .replace(/,fl icts/g, " inflicts")
    .replace(/fl ipped/g, "flipped")
    // manual rename last shot -> struggle forever
    .replace(/,last shot,/i, ",struggle forever,");

  await fs.writeFile(SRC, replaced, "utf-8");
  console.log("cards.csv sistemato");
})(); 