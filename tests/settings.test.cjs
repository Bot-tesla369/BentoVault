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

test('activa marcos rojos redondeados en código e imágenes, interfaz moderna y cristal configurable', () => {
 const defaults = sanitizeSettings({});
 assert.equal(defaults.bento.code, true);
 assert.equal(defaults.bento.images, true);
 assert.equal(defaults.modernUi, true);
 assert.equal(defaults.mediaRadius, 14);
 assert.equal(defaults.panelGap, 8);
 assert.equal(defaults.colors.codeBorder, '#ff1744');
 assert.equal(defaults.colors.imageBorder, '#ff1744');
 assert.equal(defaults.glassPreset, 'bento');
 assert.equal(defaults.glassDim, 30);
 assert.equal(defaults.glassSaturation, 125);

 const clamped = sanitizeSettings({
  panelGap: 99,
  mediaRadius: -5,
  codeBorderWidth: 12,
  imageBorderWidth: 9,
  glassDim: 200,
  glassSaturation: 10,
  glassPreset: 'invalido',
  glassImage: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
 });
 assert.equal(clamped.panelGap, 20);
 assert.equal(clamped.mediaRadius, 0);
 assert.equal(clamped.codeBorderWidth, 4);
 assert.equal(clamped.imageBorderWidth, 4);
 assert.equal(clamped.glassDim, 90);
 assert.equal(clamped.glassSaturation, 80);
 assert.equal(clamped.glassPreset, 'bento');
 assert.ok(clamped.glassImage.startsWith('data:image/gif;base64,'));

 const vars = buildVars(defaults);
 assert.equal(vars['--bv-media-radius'], '14px');
 assert.equal(vars['--bv-code-border'], '#ff1744');
 assert.equal(vars['--bv-image-border'], '#ff1744');
 assert.equal(vars['--bv-panel-gap'], '8px');
 assert.equal(vars['--bv-glass-dim'], 'rgba(0, 0, 0, 0.3)');
 assert.equal(vars['--bv-glass-saturate'], '125%');

 const plugin = new Plugin();
 const docWrap = fakeDoc();
 plugin.docs = new Map([[docWrap.doc, new Map()]]);
 plugin.settings = sanitizeSettings({ glass: true, glassPreset: 'crimson', modernUi: true });
 plugin.applyStyles();
 assert.ok(docWrap.classes.has('bv-modern-ui'));
 assert.ok(docWrap.classes.has('bv-bento-code'));
 assert.ok(docWrap.classes.has('bv-bento-images'));
 plugin.settings.enabled = false;
 plugin.applyStyles();
 assert.equal(docWrap.classes.has('bv-modern-ui'), false);
 assert.equal(docWrap.classes.has('bv-bento-code'), false);
 assert.equal(docWrap.classes.has('bv-bento-images'), false);
});

test('soporta calibración avanzada de cristal 1.4.0 y modo transparente nativo', () => {
 const defaults = sanitizeSettings({});
 assert.equal(defaults.glassMode, 'wallpaper');
 assert.equal(defaults.sidebarTransparency, 78);
 assert.equal(defaults.surfaceBlur, 55);
 assert.equal(defaults.glassBorderOpacity, 18);
 assert.equal(defaults.glassBrightness, 100);
 assert.equal(defaults.glassImageFit, 'cover');
 assert.equal(defaults.glassImageScale, 106);

 const clamped = sanitizeSettings({
  glassMode: 'otro',
  sidebarTransparency: 200,
  surfaceBlur: -10,
  glassBorderOpacity: 999,
  glassBrightness: 25,
  glassImageFit: 'stretch',
  glassImageScale: 500,
  glassPreset: 'nebula',
 });
 assert.equal(clamped.glassMode, 'wallpaper');
 assert.equal(clamped.sidebarTransparency, 100);
 assert.equal(clamped.surfaceBlur, 0);
 assert.equal(clamped.glassBorderOpacity, 100);
 assert.equal(clamped.glassBrightness, 50);
 assert.equal(clamped.glassImageFit, 'cover');
 assert.equal(clamped.glassImageScale, 150);
 assert.equal(clamped.glassPreset, 'nebula');

 const nativeVars = buildVars(sanitizeSettings({
  glassMode: 'native',
  sidebarTransparency: 90,
  surfaceBlur: 50,
  glassBrightness: 110,
  glassBorderOpacity: 50,
  glassImageFit: 'contain',
  glassImageScale: 120,
 }));
 assert.equal(nativeVars['--bv-glass-sidebar'], 'rgba(0, 0, 0, 0.1)');
 assert.equal(nativeVars['--bv-glass-surface-blur'], '18px');
 assert.equal(nativeVars['--bv-glass-brightness'], '110%');
 assert.equal(nativeVars['--bv-glass-scale'], '1.20');
 assert.equal(nativeVars['--bv-glass-fit'], 'contain');
 assert.match(nativeVars['--bv-glass-border'], /^rgba\(255, 255, 255, /);

 const plugin = new Plugin();
 const docWrap = fakeDoc();
 plugin.docs = new Map([[docWrap.doc, new Map()]]);
 plugin.settings = sanitizeSettings({ glass: true, glassMode: 'native', glassPreset: 'nebula' });
 plugin.applyStyles();
 assert.ok(docWrap.classes.has('bv-glass'));
 assert.ok(docWrap.classes.has('bv-glass-native'));
 assert.equal(docWrap.doc.background, null, 'en modo nativo no inyecta capa de fondo interna');

 plugin.settings.glassMode = 'wallpaper';
 plugin.applyStyles();
 assert.equal(docWrap.classes.has('bv-glass-native'), false);
 assert.ok(docWrap.doc.background, 'en modo wallpaper vuelve a crear la capa interna');

 plugin.onunload();
 assert.equal(docWrap.doc.background, null);
 assert.equal(docWrap.classes.has('bv-glass-native'), false);
});

test('1.5: migra «filas alternas» a estilos de tabla y valida los ajustes nuevos', () => {
 assert.equal(sanitizeSettings({}).tableStyle, 'striped');
 assert.equal(sanitizeSettings({ tableStripes: false }).tableStyle, 'header');
 assert.equal(sanitizeSettings({ tableStyle: 'uniform', tableStripes: false }).tableStyle, 'uniform');
 const s = sanitizeSettings({ tableStyle: 'x', activeLineStyle: 'x', folderMode: 'x', mathAlign: 'x', folderFill: 900, mathBorderWidth: -1, colors: { accent: '#123456' } });
 assert.equal(s.tableStyle, 'striped');
 assert.equal(s.activeLineStyle, 'box');
 assert.equal(s.folderMode, 'assigned');
 assert.equal(s.mathAlign, 'center');
 assert.equal(s.folderFill, 40);
 assert.equal(s.mathBorderWidth, 0);
 assert.equal(s.colors.mathBorder, '#123456');
 assert.equal(s.colors.folderBorder, '#123456');
});

test('1.5: los cuadros AMOLED son negro puro y se pueden desactivar', () => {
 const on = buildVars(sanitizeSettings({ amoled: false }));
 for (const k of ['--bv-box-bg', '--bv-card-bg', '--code-background', '--blockquote-background-color', '--background-modifier-form-field']) assert.equal(on[k], '#000000', k);
 const off = buildVars(sanitizeSettings({ amoled: false, amoledBoxes: false }));
 assert.notEqual(off['--code-background'], '#000000');
});

test('1.5: cuadros de carpeta según modo, color propio y rutas escapadas', () => {
 const css = (o) => Plugin._internals.buildFolderCss(sanitizeSettings(o));
 assert.equal(css({}), '');
 assert.equal(css({ folderMode: 'off', folderBoxes: { A: '' } }), '');
 assert.equal(css({ enabled: false, folderMode: 'all' }), '');
 assert.match(css({ folderMode: 'all' }), /:not\(\[data-path="\/"\]\)/);
 assert.match(css({ folderMode: 'top' }), /:not\(\[data-path\*="\/"\]\)/);
 const own = css({ folderBoxes: { '03 Notes': '#00ff00' } });
 assert.match(own, /\[data-path="03 Notes"\]/);
 assert.match(own, /rgba\(0, 255, 0, 0\.6\)/);
 const hostile = css({ folderBoxes: { 'a"]{}</style>\\': 'red;}' } });
 assert.ok(!hostile.includes('a"]'));
 assert.ok(!hostile.includes('</style>'));
 assert.match(hostile, /a\\22 \]\{\}\\3c \/style\\3e \\5c "\]/);
});

test('1.5: los cuadros de carpeta son locales y siguen renombrados y borrados', () => {
 const plugin = new Plugin();
 plugin.settings = sanitizeSettings({ folderBoxes: { A: '#ff0000', 'A/B': '', AB: '' } });
 plugin.applyAndSave = () => {};
 assert.equal(plugin.snapshot().folderBoxes, undefined);
 plugin.loadTheme({});
 plugin.resetAll();
 assert.deepEqual(Object.keys(plugin.settings.folderBoxes), ['A', 'A/B', 'AB']);
 plugin.moveFolderBoxes('A', 'Z');
 assert.deepEqual(Object.keys(plugin.settings.folderBoxes), ['Z', 'Z/B', 'AB']);
 assert.equal(plugin.settings.folderBoxes.Z, '#ff0000');
 plugin.moveFolderBoxes('Z', null);
 assert.deepEqual(Object.keys(plugin.settings.folderBoxes), ['AB']);
 plugin.setFolderBox('/', '#ff0000');
 assert.deepEqual(Object.keys(plugin.settings.folderBoxes), ['AB']);
});

test('1.5: las clases nuevas se aplican y se retiran', () => {
 const plugin = new Plugin();
 const w = fakeDoc();
 plugin.docs = new Map([[w.doc, new Map()]]);
 plugin.settings = sanitizeSettings({ tableStyle: 'column' });
 plugin.applyStyles();
 for (const c of ['bv-ts-column', 'bv-amoled-boxes', 'bv-line-box', 'bv-math-box']) assert.ok(w.classes.has(c), c);
 plugin.settings.tableStyle = 'uniform';
 plugin.applyStyles();
 assert.equal(w.classes.has('bv-ts-column'), false);
 plugin.onunload();
 assert.deepEqual([...w.classes].filter(c => c.startsWith('bv-') && !c.startsWith('bv-bento')), []);
});
