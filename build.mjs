// Build step: write the icon PNGs and copy the QR code library into public/.
import fs from "node:fs";
const icons = JSON.parse(fs.readFileSync("shared/icons.json", "utf8"));
fs.mkdirSync("public/icons", { recursive: true });
for (const [name, b64] of Object.entries(icons)) fs.writeFileSync(`public/icons/${name}.png`, Buffer.from(b64, "base64"));
fs.copyFileSync("node_modules/qrcode-generator/qrcode.js", "public/qrcode.js");
fs.copyFileSync("shared/questions.mjs", "public/questions.mjs");
console.log(`Wrote ${Object.keys(icons).length} icons and qrcode.js`);
