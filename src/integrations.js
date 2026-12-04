"use strict";

const { Notice, Setting } = require("obsidian");

const MODULES = {
  tables: { id: "table-editor-obsidian", name: "Tablas · Advanced Tables", file: "advanced-tables.settings.json" },
  code: { id: "codeblock-customizer", name: "Código · Codeblock Customizer", file: "codeblock-customizer.settings.json" },
};

/** Aloja los plugins originales bajo el ciclo de vida y el almacenamiento de BentoVault. */
class BentoIntegrations {
  constructor(owner, factories) {
    this.owner = owner;
    this.factories = factories;
    this.modules = new Map();
    this.status = new Map();
    this.writes = new Map();
    this.disposed = false;
  }

  path(file) {
    return `${this.owner.manifest.dir}/${file}`;
  }

  /** Ajustes compartidos entre bóvedas si están activos; copia local siempre. */
  async readSettings(spec) {
    const local = await this.readVaultSettings(spec);
    if (!this.owner.sharing?.()) return local;
    const { store } = this.owner;
    const found = store.read(spec.file);
    if (found.status === "ok") {
      store.bases.set(spec.file, JSON.parse(JSON.stringify(found.data)));
      await this.writeVaultSettings(spec, found.data);
      return found.data;
    }
    if (found.status === "missing" && local) store.write(spec.file, local);
    return local;
  }

  async readVaultSettings(spec) {
    const adapter = this.owner.app.vault.adapter;
    const own = this.path(spec.file);
    const original = `${this.owner.app.vault.configDir}/plugins/${spec.id}/data.json`;
    // Una configuración existente, incluso vacía, tiene prioridad sobre la importación.
    const path = await adapter.exists(own) ? own : await adapter.exists(original) ? original : null;
    return path ? JSON.parse(await adapter.read(path)) : null;
  }

  async writeSettings(spec, data) {
    let result = data;
    if (this.owner.sharing?.()) {
      // La fusión conserva lo que otra bóveda cambió y este módulo no tocó.
      result = this.owner.store.write(spec.file, data) || data;
    }
    await this.writeVaultSettings(spec, result);
  }

  writeVaultSettings(spec, data) {
    const path = this.path(spec.file);
    const text = JSON.stringify(data, null, 2);
    const pending = (this.writes.get(path) || Promise.resolve()).catch(() => {}).then(() =>
      this.owner.app.vault.adapter.write(path, text)
    );
    this.writes.set(path, pending);
    return pending;
  }

  /** Copia a la carpeta compartida los ajustes de módulos de esta bóveda. */
  async publish(store) {
    await Promise.all([...this.writes.values()]);
    for (const spec of Object.values(MODULES)) {
      const data = await this.readVaultSettings(spec);
      if (data) store.write(spec.file, data, { force: true });
    }
  }

  /** Reinicia los módulos activos para que lean sus ajustes de nuevo. */
  async reload() {
    await Promise.all([...this.writes.values()]);
    for (const key of Array.from(this.modules.keys()).reverse()) this.stop(key);
    await this.load();
  }

  async migrateCodeAssets() {
    const adapter = this.owner.app.vault.adapter;
    const source = `${this.owner.app.vault.configDir}/plugins/codeblock-customizer`;
    const copy = async (relative) => {
      const from = `${source}/${relative}`;
      const to = this.path(relative);
      if (await adapter.exists(to) || !await adapter.exists(from)) return;
      await adapter.write(to, await adapter.read(from));
    };
    for (const name of ["permanent-editor-folds.json", "permanent-reading-folds.json", "permanent-editor-tabs.json", "permanent-reading-tabs.json", "customPrismLanguages.json"]) {
      await copy(name);
    }
    const copyFolder = async (relative) => {
      const from = `${source}/${relative}`;
      if (!await adapter.exists(from)) return;
      if (!await adapter.exists(this.path(relative))) await adapter.mkdir(this.path(relative));
      const listing = await adapter.list(from);
      for (const file of listing.files) await copy(file.slice(source.length + 1));
      for (const folder of listing.folders) await copyFolder(folder.slice(source.length + 1));
    };
    await copyFolder("customSVG");
  }

  async load() {
    for (const key of Object.keys(MODULES)) {
      if (this.owner.settings.modules[key]) await this.start(key);
    }
  }

  async start(key) {
    if (this.disposed || this.modules.has(key)) return;
    const spec = MODULES[key];
    const { app } = this.owner;
    if (app.plugins?.getPlugin(spec.id)) {
      this.status.set(key, `Desactiva el plugin independiente «${spec.id}» y vuelve a activar este módulo.`);
      return;
    }
    let child;
    try {
      const imported = this.factories[key]();
      const PluginClass = imported.default || imported;
      child = new PluginClass(app, { ...this.owner.manifest, name: `BentoVault · ${spec.name}` });
      child.loadData = () => this.readSettings(spec);
      child.saveData = (data) => this.writeSettings(spec, data);
      const tabs = [];
      child.addSettingTab = (tab) => tabs.push(tab);
      // Comandos del módulo bajo el único identificador público de BentoVault.
      const addCommand = child.addCommand.bind(child);
      child.addCommand = (command) => addCommand({ ...command, id: `${key}-${command.id}` });
      if (key === "code") await this.migrateCodeAssets();
      // Advanced Tables lanza asyncOnload sin devolver su Promise; se espera explícitamente.
      const initialize = key === "tables" ? child.asyncOnload.bind(child) : child.onload.bind(child);
      let ready;
      child.onload = () => { ready = Promise.resolve().then(initialize); };
      this.modules.set(key, { child, tabs });
      child.load();
      await ready;
      if (this.disposed) { this.stop(key); return; }
      this.status.set(key, "Activo dentro de BentoVault");
    } catch (error) {
      this.stop(key);
      this.status.set(key, `No se pudo cargar: ${error.message}`);
      console.error(`BentoVault: ${spec.name}`, error);
      new Notice(`BentoVault: no se pudo cargar ${spec.name}. Consulta la consola.`);
    }
  }

  stop(key) {
    const entry = this.modules.get(key);
    if (!entry) return;
    for (const tab of entry.tabs) tab.hide?.();
    entry.child.unload();
    this.modules.delete(key);
    if (key === "tables") this.owner.app.workspace.detachLeavesOfType("advanced-tables-toolbar");
    if (key === "code") {
      const docs = new Set(this.owner.docs.keys());
      for (const doc of docs) {
        for (const cls of Array.from(doc.body.classList)) {
          if (cls === "codeblock-customizer" || cls.startsWith("codeblock-customizer-")) doc.body.classList.remove(cls);
        }
        doc.getElementById("codeblock-customizer-styles")?.remove();
      }
    }
    this.status.set(key, "Desactivado");
  }

  async setEnabled(key, enabled) {
    this.owner.settings.modules[key] = enabled;
    this.owner.requestSave();
    if (enabled) await this.start(key);
    else this.stop(key);
  }

  render(container, refresh) {
    this.hideSettings();
    new Setting(container).setName("🛠️ Tablas y código integrados").setHeading();
    container.createDiv({ cls: "bv-section-desc", text: "Funciones completas de Advanced Tables 0.23.2 y Codeblock Customizer 1.4.7. Sus paneles originales conservan su idioma y sus créditos. Los ajustes se guardan por separado dentro de BentoVault." });
    for (const [key, spec] of Object.entries(MODULES)) {
      new Setting(container).setName(spec.name).setDesc(this.status.get(key) || "Desactivado")
        .addToggle((toggle) => toggle.setValue(this.owner.settings.modules[key]).onChange(async (enabled) => {
          toggle.setDisabled(true);
          try { await this.setEnabled(key, enabled); refresh(); }
          finally { toggle.setDisabled(false); }
        }));
      const entry = this.modules.get(key);
      if (!entry) continue;
      const details = container.createEl("details", { cls: "bv-integrated-settings" });
      details.createEl("summary", { text: `Ajustes completos de ${spec.name}` });
      const panel = details.createDiv();
      let displayed = false;
      details.addEventListener("toggle", () => {
        if (!details.open || displayed) return;
        displayed = true;
        for (const tab of entry.tabs) {
          panel.appendChild(tab.containerEl);
          tab.display();
        }
      });
    }
    container.createDiv({ cls: "bv-section-desc", text: "Licencias: integración GPL-3.0; BentoVault original y Codeblock Customizer MIT. Véase THIRD_PARTY.md en el repositorio. Las actualizaciones de estos módulos llegan con BentoVault." });
  }

  unload() {
    this.disposed = true;
    for (const key of Array.from(this.modules.keys()).reverse()) this.stop(key);
  }

  hideSettings() {
    for (const entry of this.modules.values()) {
      for (const tab of entry.tabs) tab.hide?.();
    }
  }
}

module.exports = BentoIntegrations;
