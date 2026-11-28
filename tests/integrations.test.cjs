const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

function fixture(seed = {}) {
  const files = new Map(Object.entries(seed));
  const adapter = {
    exists: async (p) => files.has(p),
    read: async (p) => { if (!files.has(p)) throw new Error("ENOENT"); return files.get(p); },
    write: async (p, text) => { files.set(p, text); },
    mkdir: async (p) => { files.set(p, null); },
    list: async (p) => ({ files: [...files.keys()].filter(k=>k.startsWith(p+"/")&&!k.slice(p.length+1).includes("/")), folders: [] }),
  };
  const owner = {
    manifest: { id: "bentovault", dir: ".obsidian/plugins/bentovault" },
    app: { vault: { adapter, configDir: ".obsidian" }, plugins: { getPlugin: () => null }, workspace: { detachLeavesOfType() {} } },
    settings: { modules: { tables: true, code: true } },
    requestSave() {}, docs: new Map(),
  };
  const sandbox = { module: { exports: {} }, require: () => ({ Notice: class {}, Setting: class {} }), console };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../src/integrations.js"), "utf8"), sandbox);
  const Manager = sandbox.module.exports;
  return { files, owner, adapter, Manager, manager: new Manager(owner, {}) };
}
const spec = { id: "table-editor-obsidian", file: "advanced-tables.settings.json" };
const own = ".obsidian/plugins/bentovault/advanced-tables.settings.json";
const original = ".obsidian/plugins/table-editor-obsidian/data.json";

test("importa los ajustes originales sin modificarlos; la configuración propia prevalece", async () => {
  const { manager, files } = fixture({ [original]: '{"bindTab":false}' });
  const data = await manager.readSettings(spec);
  assert.equal(data.bindTab, false);
  await manager.writeSettings(spec, { bindTab: true });
  assert.equal((await manager.readSettings(spec)).bindTab, true);
  assert.equal(files.get(original), '{"bindTab":false}');
});

test("un archivo corrupto no se sustituye silenciosamente por valores anteriores", async () => {
  const { manager, files } = fixture({ [own]: "{roto", [original]: "{}" });
  await assert.rejects(manager.readSettings(spec), /JSON|property|Unexpected/i);
  assert.equal(files.get(own), "{roto");
});

test("serializa guardados concurrentes para conservar el último valor", async () => {
  const { manager, adapter, files } = fixture();
  adapter.write = async (p, text) => { await new Promise(r=>setTimeout(r, JSON.parse(text).n===1?20:0)); files.set(p,text); };
  await Promise.all([manager.writeSettings(spec, { n: 1 }), manager.writeSettings(spec, { n: 2 })]);
  assert.equal(JSON.parse(files.get(own)).n, 2);
});

test("copia plegados y lenguajes una sola vez, sin sobrescribir los propios", async () => {
  const src = ".obsidian/plugins/codeblock-customizer/";
  const dst = ".obsidian/plugins/bentovault/";
  const { manager, files } = fixture({ [src+"permanent-editor-folds.json"]: '{"a":1}', [src+"customPrismLanguages.json"]: '{"old":1}', [dst+"customPrismLanguages.json"]: '{"new":1}' });
  await manager.migrateCodeAssets();
  assert.equal(files.get(dst+"permanent-editor-folds.json"), '{"a":1}');
  assert.equal(files.get(dst+"customPrismLanguages.json"), '{"new":1}');
});

test("evita duplicar un plugin independiente activo", async () => {
  const { manager, owner } = fixture();
  owner.app.plugins.getPlugin = () => ({});
  await manager.start("tables");
  assert.equal(manager.modules.size, 0);
  assert.match(manager.status.get("tables"), /Desactiva/);
});

test("espera a Advanced Tables y elimina los recursos al descargar el módulo", async () => {
  const { manager, owner } = fixture();
  let loaded = false, unloaded = false;
  class FakePlugin {
    constructor(app, manifest) { this.app = app; this.manifest = manifest; }
    addCommand() {}
    async asyncOnload() { await new Promise(r=>setTimeout(r,10)); loaded = true; }
    load() { this.onload(); }
    unload() { unloaded = true; }
  }
  manager.factories.tables = () => ({ default: FakePlugin });
  await manager.start("tables");
  assert.equal(loaded, true);
  assert.equal(manager.modules.get("tables").child.manifest.id, owner.manifest.id);
  manager.unload();
  assert.equal(unloaded, true);
  assert.equal(manager.modules.size, 0);
  await manager.start("tables");
  assert.equal(manager.modules.size, 0);
});
