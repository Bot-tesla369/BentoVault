import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { createHash } from "node:crypto";

const root = fileURLToPath(new URL("../", import.meta.url));
const read = (file) => readFile(path.join(root, file), "utf8");
for (const component of JSON.parse(await read("vendor/upstream.json"))) {
  const bundle = await readFile(path.join(root, "vendor", component.name, "main.js"));
  if (createHash("sha256").update(bundle).digest("hex") !== component.bundleSha256) {
    throw new Error(`El bundle de ${component.name} no coincide con vendor/upstream.json.`);
  }
}
function wrap(code) {
  return `(() => { const module = { exports: {} }; const exports = module.exports;\n${code}\nreturn module.exports; })()`;
}
const tables = await read("vendor/advanced-tables/main.js");
const originalCode = await read("vendor/codeblock-customizer/main.js");
// El módulo conserva su API; los SVG personalizados pasan a vivir en BentoVault.
const code = originalCode.replaceAll("/plugins/codeblock-customizer/", "/plugins/bentovault/");
if (code === originalCode) throw new Error("No se encontró la ruta de SVG esperada en el módulo de código.");
const header = "/* BentoVault 1.6.0 · GPL-3.0. Archivo generado: node scripts/build.mjs.\n * Créditos y fuentes: THIRD_PARTY.md, licenses/ y vendor/. */\n";
const factories = `const BENTO_MODULE_FACTORIES = { tables: () => ${wrap(tables)}, code: () => ${wrap(code)} };\n`;
const integration = `const BentoIntegrations = ${wrap(await read("src/integrations.js"))};\n`;
await writeFile(path.join(root, "main.js"), header + factories + integration + await read("src/bentovault.js"));
const styles = await Promise.all(["vendor/advanced-tables/styles.css", "vendor/codeblock-customizer/styles.css", "src/bentovault.css"].map(read));
await writeFile(path.join(root, "styles.css"), "/* Generado por scripts/build.mjs; ver THIRD_PARTY.md. */\n" + styles.join("\n"));
console.log("BentoVault generado con Advanced Tables y Codeblock Customizer.");
