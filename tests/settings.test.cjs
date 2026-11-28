const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const Base = class {};
const sandbox = { module:{exports:{}}, require:()=>({Plugin:Base,PluginSettingTab:Base,Modal:Base}),console };
// Los módulos externos permanecen en fábricas perezosas y no se ejecutan en estas pruebas.
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../main.js'),'utf8'),sandbox);
const Plugin = sandbox.module.exports;
const {sanitizeSettings,buildVars} = Plugin._internals;

test('migra temas anteriores añadiendo diseño de tablas y módulos sin perder colores',()=>{
 const settings=sanitizeSettings({colors:{accent:'#123456'},presets:{Antiguo:{colors:{accent:'#abcdef'}}}});
 assert.equal(settings.colors.accent,'#123456');
 assert.equal(settings.presets.Antiguo.colors.accent,'#abcdef');
 assert.equal(settings.modules.tables,true);
 assert.equal(settings.modules.code,true);
 assert.match(buildVars(settings)['--bv-table-header-bg'],/^#[0-9a-f]{6}$/);
});
test('valida colores y límites de espaciado de tablas importados',()=>{
 const settings=sanitizeSettings({colors:{tableBorder:'red; background: url(x)'},tableCellPadding:10000,modules:{code:false}});
 assert.match(settings.colors.tableBorder,/^#[0-9a-f]{6}$/);
 assert.equal(settings.tableCellPadding,24);
 assert.equal(settings.modules.code,false);
});
test('cargar un preset y restablecer el aspecto conserva los interruptores de módulos',()=>{
 const plugin=new Plugin();
 plugin.settings=sanitizeSettings({modules:{code:false,tables:true},presets:{Guardado:{}}});
 plugin.applyAndSave=()=>{};
 plugin.loadTheme({modules:{code:true,tables:false},colors:{accent:'#112233'}});
 assert.equal(plugin.settings.modules.code,false);
 assert.equal(plugin.settings.modules.tables,true);
 plugin.resetAll();
 assert.equal(plugin.settings.modules.code,false);
 assert.ok(plugin.settings.presets.Guardado);
});
