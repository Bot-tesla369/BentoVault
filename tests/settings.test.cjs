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

test('migra cristal al 72 %, valida límites y mantiene el negro AMOLED', () => {
 const defaults = sanitizeSettings({amoled:true});
 assert.equal(defaults.glass,false);
 assert.equal(defaults.transparency,72);
 assert.equal(defaults.blur,72);
 assert.equal(defaults.roundedPanels,true);
 assert.equal(defaults.panelRadius,16);
 assert.equal(buildVars(defaults)['--background-primary'],'#000000');
 assert.equal(buildVars(defaults)['--bv-glass-primary'],'rgba(0, 0, 0, 0.28)');
 const bounds = sanitizeSettings({transparency:900,blur:-40,panelRadius:200});
 assert.equal(bounds.transparency,100);
 assert.equal(bounds.blur,0);
 assert.equal(bounds.panelRadius,40);
 assert.equal(buildVars(bounds)['--bv-glass-blur'],'0px');
 assert.equal(buildVars(bounds)['--bv-glass-primary'],'rgba(0, 0, 0, 0)');
 assert.equal(buildVars(sanitizeSettings({transparency:0,blur:100}))['--bv-glass-blur'],'40px');
});

test('rechaza URLs y SVG en el fondo y excluye la imagen de los presets', () => {
 for (const image of ['https://example.com/a.png','data:image/svg+xml;base64,PHN2Zz4=','data:image/png;base64,AAA\");color:red']) {
   assert.equal(sanitizeSettings({glassImage:image}).glassImage,'');
 }
 const image='data:image/png;base64,iVBORw0KGgo=';
 const plugin = new Plugin();
 plugin.settings = sanitizeSettings({glassImage:image,glass:true,blur:19});
 plugin.applyAndSave = () => {};
 assert.equal(plugin.settings.glassImage,image);
 assert.equal(plugin.snapshot().glassImage,undefined);
 assert.equal(plugin.snapshot().blur,19);
 plugin.loadTheme({glass:true,transparency:22});
 assert.equal(plugin.settings.glassImage,image);
 assert.equal(plugin.settings.transparency,22);
 plugin.resetAll();
 assert.equal(plugin.settings.glassImage,image);
 assert.equal(plugin.settings.glass,false);
});

function fakeDoc(dark=true) {
 const classes = new Set(dark ? ['theme-dark'] : ['theme-light']);
 const values = new Map();
 const body = {
  classList: {
   contains:k=>classes.has(k),
   toggle(k,v) {v ? classes.add(k) : classes.delete(k);},
   remove(...keys) {keys.forEach(k=>classes.delete(k));},
  },
  style: {
   getPropertyValue:k=>values.get(k)||'', getPropertyPriority:()=>'',
   setProperty:(k,v)=>values.set(k,v), removeProperty:k=>values.delete(k),
  },
  prepend(el) {doc.background=el;},
 };
 const doc = {body,background:null,
  querySelector:()=>doc.background,
  createElement:()=>({style:{backgroundImage:''},setAttribute(){},remove(){doc.background=null;}}),
 };
 return {doc,classes,values};
}

test('retira fondo y clases al cambiar de ámbito, apagar estilos y descargar en varias ventanas', () => {
 const plugin = new Plugin();
 const a=fakeDoc(), b=fakeDoc();
 plugin.docs = new Map([[a.doc,new Map()],[b.doc,new Map()]]);
 plugin.settings = sanitizeSettings({glass:true});
 plugin.applyStyles();
 for (const f of [a,b]) {
  assert.ok(f.classes.has('bv-glass'));
  assert.ok(f.classes.has('bv-rounded-panels'));
  assert.ok(f.doc.background);
 }
 const first = a.doc.background;
 plugin.applyStyles();
 assert.equal(a.doc.background,first,'no duplica la capa al mover un control');
 plugin.settings.scope='light';
 plugin.applyStyles();
 assert.equal(a.doc.background,null);
 assert.equal(a.classes.has('bv-glass'),false);
 plugin.settings.scope='both';
 plugin.applyStyles();
 plugin.settings.enabled=false;
 plugin.applyStyles();
 assert.equal(a.doc.background,null);
 assert.equal(a.values.size,0);
 assert.equal(a.classes.has('bv-rounded-panels'),false);
 plugin.settings.enabled=true;
 plugin.applyStyles();
 plugin.onunload();
 assert.equal(b.doc.background,null);
 assert.equal(b.values.size,0);
 assert.equal(plugin.docs.size,0);
});
