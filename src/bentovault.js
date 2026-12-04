/*
 * BentoVault — personalización estética extrema para Obsidian.
 * JavaScript plano (CommonJS); distribución generada por scripts/build.mjs.
 * Autor: Daniel. Coautores: Claude (Anthropic) y ChatGPT (OpenAI).
 * Núcleo original MIT; distribución integrada GPL-3.0. Véase THIRD_PARTY.md.
 */
"use strict";

const obsidian = require("obsidian");
const { Plugin, PluginSettingTab, Setting, Modal, Notice, debounce } = obsidian;

/* =========================================================
   Utilidades de color
   ========================================================= */
function normHex(v) {
  if (typeof v !== "string") return null;
  v = v.trim().toLowerCase();
  if (!v.startsWith("#")) v = "#" + v;
  if (/^#[0-9a-f]{3}$/.test(v)) v = "#" + v.slice(1).split("").map((x) => x + x).join("");
  return /^#[0-9a-f]{6}$/.test(v) ? v : null;
}
function hexToRgb(h) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgbToHex(r, g, b) {
  const c = (x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, "0");
  return "#" + c(r) + c(g) + c(b);
}
/** Mezcla a → b con proporción t (0 = a, 1 = b). */
function mix(a, b, t) {
  const A = hexToRgb(a), B = hexToRgb(b);
  return rgbToHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
}
function rgba(h, a) {
  const [r, g, b] = hexToRgb(h);
  return `rgba(${r}, ${g}, ${b}, ${Math.round(a * 1000) / 1000})`;
}
function rgbList(h) {
  return hexToRgb(h).join(", ");
}
function hexToHsl(h) {
  let [r, g, b] = hexToRgb(h).map((x) => x / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let hue = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) hue = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) hue = (b - r) / d + 2;
    else hue = (r - g) / d + 4;
    hue *= 60;
  }
  return [Math.round(hue), Math.round(s * 1000) / 10, Math.round(l * 1000) / 10];
}
function luminance(h) {
  const [r, g, b] = hexToRgb(h).map((x) => {
    x /= 255;
    return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function isLight(h) {
  return luminance(h) > 0.4;
}
function clone(o) {
  return JSON.parse(JSON.stringify(o));
}

/* =========================================================
   Paletas
   ========================================================= */
/** Deriva una paleta completa a partir del acento y unas superficies base. */
function makeColors(accent, base) {
  const { bg, bg2, border, text } = base;
  const light = isLight(bg);
  return {
    accent,
    h1: accent,
    h2: mix(accent, text, 0.15),
    h3: mix(accent, text, 0.3),
    h4: mix(accent, text, 0.45),
    h5: mix(accent, text, 0.6),
    h6: mix(text, bg, 0.25),
    bgPrimary: bg,
    bgSecondary: bg2,
    sidebar: base.sidebar || bg,
    border,
    text,
    link: light ? mix(accent, "#000000", 0.15) : mix(accent, "#ffffff", 0.25),
    codeBg: bg2,
    codeText: mix(accent, text, 0.55),
    codeBorder: accent,
    imageBorder: accent,
    quoteBorder: accent,
    quoteBg: mix(bg, accent, 0.05),
    quoteText: mix(text, bg, 0.15),
    tagBg: mix(bg, accent, 0.16),
    tagText: mix(accent, text, 0.25),
    tableHeaderBg: mix(bg2, accent, 0.18),
    tableHeaderText: text,
    tableStripeBg: mix(bg, text, 0.035),
    tableBorder: border,
    mathBorder: accent,
    folderBorder: accent,
  };
}

const TIDEPOOL_BASE = { bg: "#0a0a0a", bg2: "#121212", border: "#1f1f1f", text: "#f2f2f2" };

const PALETTES = [
  { id: "tidepool", name: "Tidepool Rojo", amoled: false, colors: makeColors("#ff1744", TIDEPOOL_BASE) },
  { id: "amoled", name: "AMOLED Rojo", amoled: true, colors: makeColors("#ff1744", { bg: "#000000", bg2: "#0a0a0a", border: "#1f1f1f", text: "#f2f2f2" }) },
  { id: "carmesi", name: "Carmesí", amoled: false, colors: makeColors("#e0103a", { bg: "#0c0608", bg2: "#160b0e", border: "#2a1418", text: "#f5e9eb" }) },
  { id: "cian", name: "Neón cian", amoled: false, colors: makeColors("#00e5ff", { bg: "#05090b", bg2: "#0b1417", border: "#14262b", text: "#e6fbff" }) },
  { id: "esmeralda", name: "Esmeralda", amoled: false, colors: makeColors("#00e676", { bg: "#050a07", bg2: "#0b150f", border: "#15281c", text: "#e8fff1" }) },
  { id: "ambar", name: "Ámbar", amoled: false, colors: makeColors("#ffab00", { bg: "#0b0905", bg2: "#16120a", border: "#2a2214", text: "#fff6e0" }) },
  { id: "violeta", name: "Violeta", amoled: false, colors: makeColors("#b388ff", { bg: "#08060c", bg2: "#110d18", border: "#221a30", text: "#f1ebff" }) },
  { id: "sakura", name: "Sakura", amoled: false, colors: makeColors("#ff80ab", { bg: "#0c0709", bg2: "#170e12", border: "#2c1a22", text: "#ffeef4" }) },
  { id: "nordico", name: "Nórdico", amoled: false, colors: makeColors("#88c0d0", { bg: "#2e3440", bg2: "#3b4252", border: "#434c5e", text: "#eceff4", sidebar: "#2b303b" }) },
  { id: "monocromo", name: "Monocromo", amoled: true, colors: makeColors("#f2f2f2", { bg: "#000000", bg2: "#0d0d0d", border: "#1f1f1f", text: "#d9d9d9" }) },
  { id: "papel", name: "Papel (claro)", amoled: false, colors: makeColors("#c62828", { bg: "#faf8f5", bg2: "#f0ece6", border: "#ddd6cc", text: "#1d1b19" }) },
];

/* =========================================================
   Ajustes por defecto
   ========================================================= */
const GLASS_PRESETS = {
  bento: "Bento geométrico",
  crimson: "AMOLED Carmesí",
  nebula: "Nebulosa carmesí",
  aurora: "Aurora boreal",
  cyber: "Neón nocturno",
  obsidian: "Grafito sutil",
};

const GLASS_CALIBRATION_PROFILES = {
  balanced: {
    name: "Equilibrado",
    values: { transparency: 72, sidebarTransparency: 78, blur: 72, surfaceBlur: 55, glassDim: 30, glassSaturation: 125, glassBrightness: 100, glassBorderOpacity: 18 },
  },
  crystal: {
    name: "Cristal puro",
    values: { transparency: 86, sidebarTransparency: 90, blur: 35, surfaceBlur: 75, glassDim: 18, glassSaturation: 145, glassBrightness: 108, glassBorderOpacity: 28 },
  },
  frosted: {
    name: "Esmerilado",
    values: { transparency: 58, sidebarTransparency: 66, blur: 90, surfaceBlur: 85, glassDim: 36, glassSaturation: 130, glassBrightness: 98, glassBorderOpacity: 22 },
  },
  cinema: {
    name: "Enfoque nocturno",
    values: { transparency: 42, sidebarTransparency: 52, blur: 85, surfaceBlur: 50, glassDim: 62, glassSaturation: 110, glassBrightness: 85, glassBorderOpacity: 12 },
  },
};

/** Estilos de tabla: [nombre, descripción]. Cada uno admite también la clase por nota «bv-tabla-…». */
const TABLE_STYLES = {
  header: ["Solo encabezado", "Resalta la fila superior; el resto, uniforme."],
  uniform: ["Uniforme", "Todas las filas iguales, sin resaltados."],
  striped: ["Filas alternas", "Encabezado resaltado y filas intercaladas."],
  column: ["Primera columna", "Resalta la columna de la izquierda."],
  cross: ["Encabezado y columna", "Resalta la fila superior y la primera columna."],
  grid: ["Cuadrícula", "Encabezado resaltado y líneas en todas las celdas."],
  lines: ["Solo líneas", "Sin rellenos: una línea entre filas."],
};
const ACTIVE_LINE_STYLES = { box: "Cuadro con marco", bar: "Barra lateral", subtle: "Resaltado tenue", none: "Sin resaltar" };
const FOLDER_MODES = {
  assigned: "Solo las carpetas que yo elija",
  top: "Todas las carpetas principales",
  all: "Todas las carpetas y subcarpetas",
  off: "Desactivados",
};
/** Colores rápidos para asignar a una carpeta ("" = color general de carpeta). */
const FOLDER_COLORS = [
  ["", "Color general"], ["#ff1744", "Rojo"], ["#ff9100", "Naranja"], ["#ffd600", "Amarillo"], ["#00e676", "Verde"],
  ["#00e5ff", "Cian"], ["#448aff", "Azul"], ["#b388ff", "Violeta"], ["#ff80ab", "Rosa"], ["#e0e0e0", "Gris"],
];

const DEFAULT_SETTINGS = {
  enabled: true,
  scope: "both", // both | dark | light
  amoled: true,
  colors: clone(PALETTES[0].colors),

  fontInterface: "",
  fontText: "",
  fontMono: "",
  fontSize: 0, // 0 = no tocar
  lineHeight: 1.5,
  headingWeight: 700,
  headingSizes: [1.802, 1.602, 1.424, 1.266, 1.125, 1.0],

  glass: false,
  glassMode: "wallpaper", // wallpaper | native
  transparency: 72,
  sidebarTransparency: 78,
  blur: 72,
  surfaceBlur: 55,
  glassDim: 30,
  glassSaturation: 125,
  glassBrightness: 100,
  glassBorderOpacity: 18,
  glassPreset: "bento",
  glassImage: "",
  glassImageFit: "cover", // cover | contain | center
  glassImageScale: 106,
  modernUi: true,
  roundedPanels: true,
  panelRadius: 16,
  panelGap: 8,

  radius: 8,
  cardRadius: 16,
  mediaRadius: 14,
  codeBorderWidth: 1.5,
  imageBorderWidth: 1.5,
  cardPadding: 14,
  bentoGap: 12,

  cardOpacity: 0.7,
  mutedOpacity: 0.62,
  selectionOpacity: 0.3,
  glow: 0.35,

  bento: { callouts: true, quotes: true, code: true, tables: false, embeds: true, images: true, hover: true },

  amoledBoxes: true,
  activeLineStyle: "box", // box | bar | subtle | none
  mathBox: true,
  mathAlign: "center", // center | left
  mathBorderWidth: 1.5,

  folderMode: "assigned", // assigned | top | all | off
  folderBorderWidth: 1.5,
  folderRadius: 12,
  folderGap: 6,
  folderFill: 7,
  folderBoxes: {}, // ruta → color ("" = color general); local de la bóveda

  useGlobal: true, // compartir ajustes entre bóvedas (escritorio)
  sharedPath: "", // carpeta compartida; vacío = ~/.config/bentovault

  previewCollapsed: false,
  modules: { tables: true, code: true },
  tableDesign: true,
  tableStyle: "striped",
  tableFullWidth: false,
  tableCellPadding: 8,
  presets: {},
};

const COLOR_KEYS = Object.keys(DEFAULT_SETTINGS.colors);
const AMOLED_KEYS = ["bgPrimary", "bgSecondary", "sidebar", "codeBg", "quoteBg"];

const COLOR_LABELS = {
  accent: ["Acento / énfasis", "Botones, selección, casillas, enlaces activos."],
  h1: ["H1", ""], h2: ["H2", ""], h3: ["H3", ""], h4: ["H4", ""], h5: ["H5", ""], h6: ["H6", ""],
  bgPrimary: ["Fondo principal", "Editor, notas y ventanas."],
  bgSecondary: ["Fondo secundario", "Menús, campos, tarjetas bento."],
  sidebar: ["Barra lateral", "Paneles laterales, cinta y barra de pestañas."],
  border: ["Bordes", "Separadores y contornos."],
  text: ["Texto", "El texto atenuado se deriva con la opacidad configurada."],
  link: ["Enlaces", "Internos y externos."],
  codeBg: ["Fondo de código", ""],
  codeText: ["Texto de código", ""],
  codeBorder: ["Marco de bloques de código", "Borde redondeado en bloques de código."],
  imageBorder: ["Marco de imágenes insertadas", "Borde redondeado alrededor de imágenes en las notas."],
  quoteBorder: ["Borde de citas", ""],
  quoteBg: ["Fondo de citas", ""],
  quoteText: ["Texto de citas", ""],
  tagBg: ["Fondo de etiquetas", ""],
  tagText: ["Texto de etiquetas", ""],
  tableHeaderBg: ["Fondo del encabezado de tabla", ""],
  tableHeaderText: ["Texto del encabezado de tabla", ""],
  tableStripeBg: ["Fondo de filas alternas", ""],
  tableBorder: ["Bordes de las tablas", ""],
  mathBorder: ["Marco de fórmulas $$", "Borde del cuadro de las fórmulas en bloque."],
  folderBorder: ["Color general de carpetas", "Cuadros de carpeta sin color propio."],
};

const COLOR_GROUPS = [
  ["Énfasis", ["accent"]],
  ["Títulos", ["h1", "h2", "h3", "h4", "h5", "h6"]],
  ["Fondos", ["bgPrimary", "bgSecondary", "sidebar", "border"]],
  ["Texto y enlaces", ["text", "link"]],
  ["Bloques de código e imágenes", ["codeBg", "codeText", "codeBorder", "imageBorder"]],
  ["Colores de tablas", ["tableHeaderBg", "tableHeaderText", "tableStripeBg", "tableBorder"]],
  ["Fórmulas y carpetas", ["mathBorder", "folderBorder"]],
  ["Citas", ["quoteBorder", "quoteBg", "quoteText"]],
  ["Etiquetas", ["tagBg", "tagText"]],
];

const FONT_SUGGESTIONS = [
  "Noto Sans", "Noto Serif", "Inter", "Cantarell", "DejaVu Sans", "DejaVu Serif", "Ubuntu",
  "Source Sans 3", "Source Serif 4", "IBM Plex Sans", "IBM Plex Serif", "Atkinson Hyperlegible",
  "Georgia", "Times New Roman", "Liberation Serif", "Literata",
  "JetBrains Mono", "Fira Code", "Cascadia Code", "Iosevka", "Noto Sans Mono", "DejaVu Sans Mono",
];

const STATE_CLASSES = [
  "bv-table-design", "bv-table-full", "bv-glass", "bv-glass-native", "bv-rounded-panels", "bv-modern-ui",
  "bv-amoled-boxes", "bv-math-box",
  ...["header", "uniform", "striped", "column", "cross", "grid", "lines"].map((id) => "bv-ts-" + id),
  ...["box", "bar", "subtle", "none"].map((id) => "bv-line-" + id),
];

const BODY_CLASSES = {
  callouts: "bv-bento-callouts",
  quotes: "bv-bento-quotes",
  code: "bv-bento-code",
  tables: "bv-bento-tables",
  embeds: "bv-bento-embeds",
  images: "bv-bento-images",
  hover: "bv-bento-hover",
};

/* =========================================================
   Saneado de datos (carga e importación)
   ========================================================= */
function num(v, def, min, max) {
  const n = typeof v === "number" ? v : parseFloat(v);
  if (!isFinite(n)) return def;
  return Math.max(min, Math.min(max, n));
}
function str(v, def) {
  return typeof v === "string" ? v.replace(/[;{}<>]/g, "").slice(0, 200) : def;
}
/** Devuelve una "instantánea" de tema válida (sin presets) a partir de cualquier objeto. */
function sanitizeTheme(src) {
  const d = DEFAULT_SETTINGS;
  const o = src && typeof src === "object" ? src : {};
  const colors = {};
  const oc = o.colors && typeof o.colors === "object" ? o.colors : {};
  for (const k of COLOR_KEYS) colors[k] = normHex(oc[k]) || d.colors[k];
  // Temas anteriores a 1.5: los marcos nuevos heredan su acento.
  for (const k of ["mathBorder", "folderBorder"]) if (!normHex(oc[k])) colors[k] = colors.accent;
  const ob = o.bento && typeof o.bento === "object" ? o.bento : {};
  const bento = {};
  for (const k of Object.keys(d.bento)) bento[k] = typeof ob[k] === "boolean" ? ob[k] : d.bento[k];
  const hs = Array.isArray(o.headingSizes) ? o.headingSizes : [];
  return {
    enabled: typeof o.enabled === "boolean" ? o.enabled : d.enabled,
    scope: ["both", "dark", "light"].includes(o.scope) ? o.scope : d.scope,
    amoled: typeof o.amoled === "boolean" ? o.amoled : d.amoled,
    colors,
    fontInterface: str(o.fontInterface, d.fontInterface),
    fontText: str(o.fontText, d.fontText),
    fontMono: str(o.fontMono, d.fontMono),
    fontSize: num(o.fontSize, d.fontSize, 0, 40),
    lineHeight: num(o.lineHeight, d.lineHeight, 1, 2.5),
    headingWeight: num(o.headingWeight, d.headingWeight, 100, 900),
    headingSizes: d.headingSizes.map((def, i) => num(hs[i], def, 0.6, 4)),
    glass: typeof o.glass === "boolean" ? o.glass : d.glass,
    glassMode: ["wallpaper", "native"].includes(o.glassMode) ? o.glassMode : d.glassMode,
    transparency: num(o.transparency, d.transparency, 0, 100),
    sidebarTransparency: num(o.sidebarTransparency, d.sidebarTransparency, 0, 100),
    blur: num(o.blur, d.blur, 0, 100),
    surfaceBlur: num(o.surfaceBlur, d.surfaceBlur, 0, 100),
    glassDim: num(o.glassDim, d.glassDim, 0, 90),
    glassSaturation: num(o.glassSaturation, d.glassSaturation, 80, 200),
    glassBrightness: num(o.glassBrightness, d.glassBrightness, 50, 150),
    glassBorderOpacity: num(o.glassBorderOpacity, d.glassBorderOpacity, 0, 100),
    glassPreset: Object.prototype.hasOwnProperty.call(GLASS_PRESETS, o.glassPreset) ? o.glassPreset : d.glassPreset,
    glassImageFit: ["cover", "contain", "center"].includes(o.glassImageFit) ? o.glassImageFit : d.glassImageFit,
    glassImageScale: num(o.glassImageScale, d.glassImageScale, 100, 150),
    modernUi: typeof o.modernUi === "boolean" ? o.modernUi : d.modernUi,
    roundedPanels: typeof o.roundedPanels === "boolean" ? o.roundedPanels : d.roundedPanels,
    panelRadius: num(o.panelRadius, d.panelRadius, 0, 40),
    panelGap: num(o.panelGap, d.panelGap, 0, 20),
    radius: num(o.radius, d.radius, 0, 32),
    cardRadius: num(o.cardRadius, d.cardRadius, 0, 40),
    mediaRadius: num(o.mediaRadius, d.mediaRadius, 0, 32),
    codeBorderWidth: num(o.codeBorderWidth, d.codeBorderWidth, 0, 4),
    imageBorderWidth: num(o.imageBorderWidth, d.imageBorderWidth, 0, 4),
    cardPadding: num(o.cardPadding, d.cardPadding, 0, 40),
    bentoGap: num(o.bentoGap, d.bentoGap, 0, 48),
    cardOpacity: num(o.cardOpacity, d.cardOpacity, 0, 1),
    mutedOpacity: num(o.mutedOpacity, d.mutedOpacity, 0.2, 1),
    selectionOpacity: num(o.selectionOpacity, d.selectionOpacity, 0.05, 1),
    glow: num(o.glow, d.glow, 0, 1),
    bento,
    tableDesign: typeof o.tableDesign === "boolean" ? o.tableDesign : d.tableDesign,
    // Antes de 1.5 solo existía el interruptor «Filas alternas».
    tableStyle: Object.prototype.hasOwnProperty.call(TABLE_STYLES, o.tableStyle) ? o.tableStyle : o.tableStripes === false ? "header" : d.tableStyle,
    tableFullWidth: typeof o.tableFullWidth === "boolean" ? o.tableFullWidth : d.tableFullWidth,
    tableCellPadding: num(o.tableCellPadding, d.tableCellPadding, 2, 24),
    amoledBoxes: typeof o.amoledBoxes === "boolean" ? o.amoledBoxes : d.amoledBoxes,
    activeLineStyle: Object.prototype.hasOwnProperty.call(ACTIVE_LINE_STYLES, o.activeLineStyle) ? o.activeLineStyle : d.activeLineStyle,
    mathBox: typeof o.mathBox === "boolean" ? o.mathBox : d.mathBox,
    mathAlign: ["center", "left"].includes(o.mathAlign) ? o.mathAlign : d.mathAlign,
    mathBorderWidth: num(o.mathBorderWidth, d.mathBorderWidth, 0, 4),
    folderMode: Object.prototype.hasOwnProperty.call(FOLDER_MODES, o.folderMode) ? o.folderMode : d.folderMode,
    folderBorderWidth: num(o.folderBorderWidth, d.folderBorderWidth, 0, 4),
    folderRadius: num(o.folderRadius, d.folderRadius, 0, 28),
    folderGap: num(o.folderGap, d.folderGap, 0, 16),
    folderFill: num(o.folderFill, d.folderFill, 0, 40),
  };
}
/** Valida el mapa ruta → color de los cuadros de carpeta. */
function sanitizeFolderBoxes(src) {
  const out = {};
  if (!src || typeof src !== "object" || Array.isArray(src)) return out;
  for (const [path, color] of Object.entries(src).slice(0, 500)) {
    if (!path || path === "/" || path.length > 1000 || path === "__proto__") continue;
    out[path] = normHex(color) || "";
  }
  return out;
}
function sanitizeSettings(src) {
  const theme = sanitizeTheme(src);
  const presets = {};
  if (src && src.presets && typeof src.presets === "object") {
    for (const [name, p] of Object.entries(src.presets)) presets[String(name).slice(0, 80)] = sanitizeTheme(p);
  }
  return Object.assign(theme, {
    // La imagen es local a esta instalación: no se exporta en presets.
    glassImage: typeof src?.glassImage === "string" && /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$/.test(src.glassImage) && src.glassImage.length <= 4 * 1024 * 1024 + 64
      ? src.glassImage : "",
    previewCollapsed: !!(src && src.previewCollapsed),
    folderBoxes: sanitizeFolderBoxes(src?.folderBoxes),
    useGlobal: typeof src?.useGlobal === "boolean" ? src.useGlobal : DEFAULT_SETTINGS.useGlobal,
    sharedPath: typeof src?.sharedPath === "string" ? src.sharedPath.slice(0, 500) : "",
    modules: Object.fromEntries(Object.keys(DEFAULT_SETTINGS.modules).map((key) => [key,
      typeof src?.modules?.[key] === "boolean" ? src.modules[key] : DEFAULT_SETTINGS.modules[key]])),
    presets,
  });
}

/* =========================================================
   Generación de las variables CSS
   ========================================================= */
function effectiveColors(s) {
  const c = Object.assign({}, s.colors);
  if (s.amoled) {
    c.bgPrimary = "#000000";
    c.bgSecondary = "#000000";
    c.sidebar = "#000000";
    c.codeBg = "#060606";
    c.quoteBg = mix("#000000", c.accent, 0.04);
  }
  return c;
}

/** Indica si los colores se aplican con el modo (oscuro/claro) actual de ese <body>. */
function scopeMatches(scope, body) {
  const dark = body.classList.contains("theme-dark");
  const light = body.classList.contains("theme-light");
  if (scope === "dark") return dark;
  if (scope === "light") return light;
  return dark || light;
}

function cssFont(name) {
  // Lista de familias separada por comas; se citan las que llevan espacios.
  return name
    .split(",")
    .map((f) => f.trim())
    .filter(Boolean)
    .map((f) => (/^["'].*["']$/.test(f) || !/\s/.test(f) ? f : `"${f}"`))
    .join(", ");
}

/** El negro de los cuadros solo tiene sentido con fondo oscuro: con una paleta clara taparía el texto. */
function blackBoxes(s) {
  return s.amoledBoxes && !isLight(effectiveColors(s).bgPrimary);
}

function buildVars(s) {
  const c = effectiveColors(s);
  const a = c.accent;
  const [h, sat, lig] = hexToHsl(a);
  const lightBg = isLight(c.bgPrimary);
  const hover = lightBg ? "#000000" : "#ffffff";
  const r = s.radius;

  const v = {
    "--accent-h": String(h),
    "--accent-s": sat + "%",
    "--accent-l": lig + "%",
    "--interactive-accent": a,
    "--interactive-accent-hover": mix(a, hover, 0.14),
    "--interactive-accent-rgb": rgbList(a),
    "--color-accent": a,
    "--color-accent-1": mix(a, hover, 0.12),
    "--color-accent-2": mix(a, hover, 0.24),
    "--text-accent": a,
    "--text-accent-hover": mix(a, hover, 0.2),
    "--text-on-accent": isLight(a) ? "#000000" : "#ffffff",
    "--text-selection": rgba(a, s.selectionOpacity),
    "--checkbox-color": a,
    "--checkbox-color-hover": mix(a, hover, 0.14),

    "--background-primary": c.bgPrimary,
    "--background-primary-alt": s.amoled ? "#000000" : mix(c.bgPrimary, c.bgSecondary, 0.5),
    "--background-secondary": c.bgSecondary,
    "--background-secondary-alt": s.amoled ? "#050505" : mix(c.bgSecondary, c.border, 0.4),
    "--background-modifier-border": c.border,
    "--background-modifier-border-hover": mix(c.border, c.text, 0.12),
    "--background-modifier-border-focus": a,
    "--background-modifier-hover": rgba(c.text, 0.06),
    "--background-modifier-active-hover": rgba(a, 0.15),
    "--background-modifier-form-field": c.bgSecondary,
    "--divider-color": c.border,
    "--nav-item-background-active": rgba(a, 0.15),
    "--nav-item-color-active": c.text,

    "--titlebar-background": c.sidebar,
    "--titlebar-background-focused": c.sidebar,
    "--ribbon-background": c.sidebar,
    "--ribbon-background-collapsed": c.sidebar,
    "--tab-container-background": c.sidebar,

    "--text-normal": c.text,
    "--text-muted": rgba(c.text, s.mutedOpacity),
    "--text-faint": rgba(c.text, s.mutedOpacity * 0.65),

    "--inline-title-color": c.h1,
    "--inline-title-size": s.headingSizes[0] + "em",
    "--inline-title-weight": String(s.headingWeight),

    "--link-color": c.link,
    "--link-color-hover": mix(c.link, hover, 0.2),
    "--link-external-color": c.link,
    "--link-external-color-hover": mix(c.link, hover, 0.2),
    "--link-unresolved-color": c.link,
    "--link-unresolved-opacity": "0.6",

    "--code-background": c.codeBg,
    "--code-normal": c.codeText,
    "--code-radius": r + "px",
    "--bv-table-header-bg": c.tableHeaderBg,
    "--bv-table-header-text": c.tableHeaderText,
    "--bv-table-stripe-bg": c.tableStripeBg,
    "--bv-table-border": c.tableBorder,
    "--bv-table-padding": s.tableCellPadding + "px",

    "--blockquote-border-color": c.quoteBorder,
    "--blockquote-background-color": c.quoteBg,
    "--blockquote-color": c.quoteText,
    "--blockquote-border-thickness": "3px",

    "--tag-background": c.tagBg,
    "--tag-background-hover": mix(c.tagBg, a, 0.18),
    "--tag-color": c.tagText,
    "--tag-color-hover": mix(c.tagText, hover, 0.2),
    "--tag-border-color": rgba(a, 0.35),
    "--tag-border-color-hover": rgba(a, 0.6),
    "--tag-border-width": "1px",

    "--radius-s": Math.max(0, Math.round(r * 0.5)) + "px",
    "--radius-m": r + "px",
    "--radius-l": Math.round(r * 1.5) + "px",
    "--radius-xl": r * 2 + "px",
    "--input-radius": r + "px",
    "--modal-radius": Math.round(r * 1.5) + "px",
    "--callout-radius": s.cardRadius + "px",

    "--line-height-normal": String(s.lineHeight),

    "--scrollbar-bg": rgba(c.text, 0.03),
    "--scrollbar-thumb-bg": rgba(c.text, 0.12),
    "--scrollbar-active-thumb-bg": rgba(a, 0.5),

    "--bv-accent": a,
    "--bv-accent-rgb": rgbList(a),
    "--bv-sidebar": c.sidebar,
    "--bv-glass-primary": rgba(c.bgPrimary, 1 - s.transparency / 100),
    "--bv-glass-secondary": rgba(c.bgSecondary, 1 - s.transparency / 100),
    "--bv-glass-sidebar": rgba(c.sidebar, 1 - s.sidebarTransparency / 100),
    "--bv-glass-blur": (s.blur * 0.4) + "px",
    "--bv-glass-surface-blur": Math.round(s.surfaceBlur * 0.36) + "px",
    "--bv-glass-dim": rgba("#000000", s.glassDim / 100),
    "--bv-glass-saturate": s.glassSaturation + "%",
    "--bv-glass-brightness": s.glassBrightness + "%",
    "--bv-glass-border": rgba(lightBg ? "#000000" : "#ffffff", (s.glassBorderOpacity / 100) * 0.45),
    "--bv-glass-scale": (s.glassImageScale / 100).toFixed(2),
    "--bv-glass-fit": s.glassImageFit === "contain" ? "contain" : s.glassImageFit === "center" ? "auto" : "cover",
    "--bv-panel-radius": s.panelRadius + "px",
    "--bv-panel-gap": s.panelGap + "px",
    "--bv-media-radius": s.mediaRadius + "px",
    "--bv-code-border": c.codeBorder,
    "--bv-code-border-rgb": rgbList(c.codeBorder),
    "--bv-code-border-width": s.codeBorderWidth + "px",
    "--bv-image-border": c.imageBorder,
    "--bv-image-border-rgb": rgbList(c.imageBorder),
    "--bv-image-border-width": s.imageBorderWidth + "px",
    "--bv-card-bg": blackBoxes(s) ? "#000000" : rgba(c.bgSecondary === c.bgPrimary ? mix(c.bgPrimary, c.text, 0.03) : c.bgSecondary, s.cardOpacity),
    "--bv-box-bg": blackBoxes(s) ? "#000000" : c.bgSecondary,
    "--bv-math-border": c.mathBorder,
    "--bv-math-border-rgb": rgbList(c.mathBorder),
    "--bv-math-border-width": s.mathBorderWidth + "px",
    "--bv-math-align": s.mathAlign,
    "--bv-card-border": c.border,
    "--bv-card-radius": s.cardRadius + "px",
    "--bv-card-pad": s.cardPadding + "px",
    "--bv-gap": s.bentoGap + "px",
    "--bv-glow": s.glow > 0
      ? `0 14px 34px -20px ${rgba(a, s.glow)}, 0 0 0 1px ${rgba(a, s.glow * 0.22)}`
      : "none",
  };
  for (let i = 0; i < 6; i++) {
    v[`--h${i + 1}-color`] = c["h" + (i + 1)];
    v[`--h${i + 1}-size`] = s.headingSizes[i] + "em";
    v[`--h${i + 1}-weight`] = String(s.headingWeight);
  }
  if (blackBoxes(s)) {
    v["--code-background"] = "#000000";
    v["--blockquote-background-color"] = "#000000";
    v["--background-modifier-form-field"] = "#000000";
  }
  if (s.fontSize > 0) v["--font-text-size"] = s.fontSize + "px";
  if (s.fontInterface) {
    v["--font-interface-theme"] = cssFont(s.fontInterface);
    v["--font-interface-override"] = cssFont(s.fontInterface);
  }
  if (s.fontText) {
    v["--font-text-theme"] = cssFont(s.fontText);
    v["--font-text-override"] = cssFont(s.fontText);
  }
  if (s.fontMono) {
    v["--font-monospace-theme"] = cssFont(s.fontMono);
    v["--font-monospace-override"] = cssFont(s.fontMono);
  }

  return v;
}

/* =========================================================
   Cuadros de carpeta del explorador
   ========================================================= */
/** Escapa una ruta para usarla entre comillas en un selector CSS. */
function cssString(text) {
  return String(text).replace(/["\\\n\r\f<>]/g, (ch) => "\\" + ch.codePointAt(0).toString(16) + " ");
}

/**
 * Hoja de estilo de los cuadros de carpeta. El cuadro es el propio elemento de la
 * carpeta, así que al desplegarla crece y envuelve todas sus notas y subcarpetas.
 * Se selecciona con :has() para sobrevivir al repintado virtual del explorador.
 */
function buildFolderCss(s) {
  if (!s.enabled || s.folderMode === "off") return "";
  const base = effectiveColors(s).folderBorder;
  const scope = "body.bentovault-on .nav-files-container";
  const folder = (title) => `${scope} .tree-item.nav-folder:has(> .nav-folder-title${title})`;
  const groups = [];
  if (s.folderMode === "all") groups.push({ selector: folder('[data-path]:not([data-path="/"])'), color: base });
  if (s.folderMode === "top") groups.push({ selector: folder('[data-path]:not([data-path*="/"])'), color: base });
  for (const [path, color] of Object.entries(s.folderBoxes || {})) {
    groups.push({ selector: folder(`[data-path="${cssString(path)}"]`), color: color || base });
  }
  const fill = s.folderFill / 100;
  return groups.map(({ selector, color }) => {
    const rgb = rgbList(color);
    return `${selector} {
  margin-block: ${s.folderGap}px;
  padding: 2px 3px;
  border: ${s.folderBorderWidth}px solid rgba(${rgb}, 0.6);
  border-radius: ${s.folderRadius}px;
  background: linear-gradient(rgba(${rgb}, ${fill}), rgba(${rgb}, ${fill})), var(--bv-box-bg, #000000);
  overflow: clip;
}
/* Obsidian estira las filas anidadas hacia la izquierda; el cuadro las recorta. */
${selector} .tree-item-self::before { display: none; }
${selector}:not(.is-collapsed) { padding-bottom: 5px; }
${selector} > .nav-folder-title { font-weight: 600; margin-block: 1px !important; }
${selector} > .nav-folder-title .collapse-icon { color: rgb(${rgb}); }
${selector}:not(.is-collapsed) > .nav-folder-title { background-color: rgba(${rgb}, ${Math.min(0.5, fill + 0.1)}); }
${selector} > .nav-folder-children { border-left-color: rgba(${rgb}, 0.35); }`;
  }).join("\n");
}

/* =========================================================
   Variables en línea sobre <body>
   ========================================================= */
/** Devuelve la variable a su valor anterior, salvo que otro la haya cambiado después. */
function restoreVar(el, name, rec) {
  if (el.style.getPropertyValue(name) !== rec.ours) return;
  if (rec.prev) el.style.setProperty(name, rec.prev, rec.priority);
  else el.style.removeProperty(name);
}

/**
 * Escribe las variables en el elemento y recuerda lo que había (Obsidian guarda ahí
 * el color de acento y las fuentes) para poder restaurarlo.
 */
function writeVars(el, written, vars) {
  for (const [name, rec] of written) {
    if (name in vars) continue;
    restoreVar(el, name, rec);
    written.delete(name);
  }
  for (const [name, value] of Object.entries(vars)) {
    const current = el.style.getPropertyValue(name);
    let rec = written.get(name);
    if (!rec || current !== rec.ours) {
      const priority = el.style.getPropertyPriority(name);
      // Un valor "important" sin registro es una copia de otra ventana: no se conserva.
      const copied = priority === "important";
      rec = { prev: copied ? "" : current, priority: copied ? "" : priority };
    }
    el.style.setProperty(name, value, "important");
    rec.ours = el.style.getPropertyValue(name);
    written.set(name, rec);
  }
}

/* =========================================================
   Configuración compartida entre bóvedas (escritorio)
   ========================================================= */
const SHARED_FILE = "settings.json";
/** Datos propios de cada bóveda: rutas de carpetas y estado de la interfaz. */
const VAULT_KEYS = ["folderBoxes", "previewCollapsed", "useGlobal", "sharedPath"];

function isMap(v) {
  return !!v && typeof v === "object" && !Array.isArray(v);
}
function same(a, b) {
  if (a === b) return true;
  if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every((v, i) => same(v, b[i]));
  if (!isMap(a) || !isMap(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((k) => k in b && same(a[k], b[k]));
}
/**
 * Fusión a tres bandas: lo que no cambié respecto a «base» se toma de «theirs», así
 * dos bóvedas abiertas a la vez no se pisan ajustes distintos.
 */
function merge3(base, mine, theirs) {
  if (same(mine, base)) return theirs;
  if (same(theirs, base) || !isMap(mine) || !isMap(theirs)) return mine;
  const out = {};
  for (const key of new Set([...Object.keys(theirs), ...Object.keys(mine)])) {
    if (key === "__proto__") continue;
    const value = merge3(isMap(base) ? base[key] : undefined, mine[key], theirs[key]);
    if (value !== undefined) out[key] = value;
  }
  return out;
}
function sharedPart(settings) {
  const out = clone(settings);
  for (const key of VAULT_KEYS) delete out[key];
  return out;
}
/** Une la parte compartida con la propia de la bóveda y valida el conjunto. */
function combine(shared, vault) {
  const own = {};
  for (const key of VAULT_KEYS) own[key] = vault?.[key];
  return sanitizeSettings(Object.assign({}, clone(DEFAULT_SETTINGS), shared, own));
}

function nodeModules() {
  try {
    if (typeof window === "undefined" || !window.require) return null;
    return { fs: window.require("fs"), path: window.require("path"), os: window.require("os") };
  } catch (error) {
    return null;
  }
}

/** Archivos JSON de una carpeta común a todas las bóvedas. */
class SharedStore {
  constructor(node, customDir) {
    this.node = node;
    const home = node.os.homedir();
    const dir = (customDir || "").trim().replace(/^~(?=\/|$)/, home);
    this.dir = dir && node.path.isAbsolute(dir) ? dir : node.path.join(home, ".config", "bentovault");
    this.bases = new Map(); // archivo → último contenido que conoce quien lo usa
  }

  path(name) {
    return this.node.path.join(this.dir, name);
  }

  /** { status: "ok" | "missing" | "error", data } */
  read(name) {
    try {
      if (!this.node.fs.existsSync(this.path(name))) return { status: "missing" };
      const data = JSON.parse(this.node.fs.readFileSync(this.path(name), "utf8"));
      return isMap(data) ? { status: "ok", data } : { status: "error" };
    } catch (error) {
      console.error("BentoVault: no se pudo leer " + this.path(name), error);
      return { status: "error" };
    }
  }

  /**
   * Escribe de forma atómica fusionando con cambios ajenos. Devuelve lo escrito,
   * o null si el archivo está dañado (no se sobrescribe).
   */
  write(name, data, { force = false } = {}) {
    const current = this.read(name);
    if (current.status === "error" && !force) return null;
    const mine = clone(data);
    const base = this.bases.get(name);
    const merged = !force && current.status === "ok" && base ? merge3(base, mine, current.data) : mine;
    if (current.status !== "ok" || !same(merged, current.data)) {
      const { fs } = this.node;
      fs.mkdirSync(this.dir, { recursive: true });
      const tmp = `${this.path(name)}.${Date.now()}-${Math.random().toString(36).slice(2, 8)}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(merged, null, 2) + "\n", "utf8");
      fs.renameSync(tmp, this.path(name));
    }
    this.bases.set(name, mine);
    return merged;
  }

  watch(name, onChange) {
    const { fs } = this.node;
    let timer = null;
    try {
      fs.mkdirSync(this.dir, { recursive: true });
      const watcher = fs.watch(this.dir, (_event, file) => {
        if (file && String(file) !== name) return;
        clearTimeout(timer);
        timer = setTimeout(onChange, 200);
      });
      return () => { clearTimeout(timer); watcher.close(); };
    } catch (error) {
      console.error("BentoVault: no se pudo observar " + this.dir, error);
      return () => {};
    }
  }
}

/* =========================================================
   Plugin
   ========================================================= */
class BentoVaultPlugin extends Plugin {
  async onload() {
    await this.loadSettings(nodeModules());
    const save = debounce(() => this.persist(), 400, true);
    this.requestSave = () => { this.dirty = true; save(); };
    if (this.needsSave) this.requestSave();
    // documento → variables escritas en su <body>
    this.docs = new Map();
    this.addDoc(this.app.workspace.containerEl.ownerDocument);

    this.integrations = new BentoIntegrations(this, BENTO_MODULE_FACTORIES);
    await this.integrations.load();
    if (this.integrations.disposed) return;

    this.addSettingTab(new BentoVaultSettingTab(this.app, this));

    this.addRibbonIcon("palette", "BentoVault: panel rápido", () => new QuickPanelModal(this.app, this).open());

    this.addCommand({
      id: "abrir-panel-rapido",
      name: "Abrir panel rápido",
      callback: () => new QuickPanelModal(this.app, this).open(),
    });
    this.addCommand({
      id: "abrir-ajustes",
      name: "Abrir ajustes completos",
      callback: () => this.openSettings(),
    });
    this.addCommand({
      id: "alternar-amoled",
      name: "Alternar modo AMOLED",
      callback: () => {
        this.settings.amoled = !this.settings.amoled;
        this.applyAndSave();
        new Notice(`BentoVault: AMOLED ${this.settings.amoled ? "activado" : "desactivado"}`);
      },
    });
    this.addCommand({
      id: "alternar-cristal",
      name: "Alternar modo cristal",
      callback: () => {
        this.settings.glass = !this.settings.glass;
        this.applyAndSave();
        new Notice(`BentoVault: cristal ${this.settings.glass ? "activado" : "desactivado"} (fondo interno)`);
      },
    });
    this.addCommand({
      id: "alternar-plugin",
      name: "Activar/desactivar estilos",
      callback: () => {
        this.settings.enabled = !this.settings.enabled;
        this.applyAndSave();
        new Notice(`BentoVault: estilos ${this.settings.enabled ? "activados" : "desactivados"}`);
      },
    });
    this.addCommand({
      id: "siguiente-paleta",
      name: "Aplicar la siguiente paleta",
      callback: () => {
        const cur = PALETTES.findIndex((p) => this.paletteMatches(p));
        const next = PALETTES[(cur + 1) % PALETTES.length];
        this.applyPalette(next);
        new Notice(`BentoVault: ${next.name}`);
      },
    });

    this.addCommand({
      id: "cuadro-carpeta-actual",
      name: "Cuadro de la carpeta de la nota activa",
      checkCallback: (checking) => {
        const folder = this.app.workspace.getActiveFile()?.parent;
        if (!folder || !folder.path || folder.path === "/") return false;
        if (!checking) new FolderBoxModal(this.app, this, folder.path).open();
        return true;
      },
    });

    // Clic derecho sobre una carpeta del explorador.
    this.registerEvent(
      this.app.workspace.on("file-menu", (menu, file) => {
        if (!file || !file.children || !file.path || file.path === "/") return;
        const boxed = Object.prototype.hasOwnProperty.call(this.settings.folderBoxes, file.path);
        menu.addItem((item) => item.setTitle(boxed ? "Cambiar cuadro de carpeta…" : "Poner cuadro de carpeta…")
          .setIcon("square-dashed").onClick(() => new FolderBoxModal(this.app, this, file.path).open()));
        if (boxed) menu.addItem((item) => item.setTitle("Quitar cuadro de carpeta").setIcon("square-x")
          .onClick(() => this.removeFolderBox(file.path)));
      })
    );
    this.registerEvent(this.app.vault.on("rename", (file, oldPath) => this.moveFolderBoxes(oldPath, file.path)));
    this.registerEvent(this.app.vault.on("delete", (file) => this.moveFolderBoxes(file.path, null)));

    // Ventanas emergentes (popout): inyectar también allí.
    this.registerEvent(
      this.app.workspace.on("window-open", (win) => {
        if (win && win.doc) {
          this.addDoc(win.doc);
          this.applyStyles();
        }
      })
    );
    this.registerEvent(
      this.app.workspace.on("window-close", (win) => {
        if (win && win.doc) {
          this.cleanDoc(win.doc);
          this.docs.delete(win.doc);
        }
      })
    );

    // El explorador puede crearse o recrearse después del arranque.
    this.registerEvent(this.app.workspace.on("layout-change", () => this.watchExplorers()));

    // Cambios de tema, modo claro/oscuro, acento o fuentes.
    this.registerEvent(this.app.workspace.on("css-change", () => this.applyStyles()));

    this.applyStyles();

    // Ventanas emergentes que ya estaban abiertas al cargar el plugin.
    this.app.workspace.onLayoutReady(() => {
      this.app.workspace.iterateAllLeaves((leaf) => this.addDoc(leaf.view.containerEl.ownerDocument));
      this.applyStyles();
      this.remeasureExplorer();
    });
  }

  onunload() {
    if (this.dirty) this.persist(); // no perder el último cambio al cerrar la bóveda
    this.unwatchShared?.();
    this.integrations?.unload();
    for (const doc of this.docs.keys()) this.cleanDoc(doc);
    this.docs.clear();
  }

  /* ---------- Ajustes: propios de la bóveda o compartidos ---------- */
  async loadSettings(node) {
    const local = (await this.loadData()) || {};
    this.node = node;
    this.settings = combine(local, local);
    this.needsSave = false;
    this.connectShared(typeof local.useGlobal !== "boolean");
  }

  /** ¿Se están usando y guardando los ajustes compartidos? */
  sharing() {
    return !!(this.settings.useGlobal && this.store && !this.sharedError);
  }

  /**
   * Adopta los ajustes compartidos, o los crea con los de esta bóveda si aún no
   * existen. La primera vez conserva además los presets que solo tuviera la bóveda.
   */
  connectShared(firstTime) {
    this.unwatchShared?.();
    this.unwatchShared = null;
    this.store = null;
    this.sharedError = "";
    if (!this.node) return;
    this.store = new SharedStore(this.node, this.settings.sharedPath);
    if (!this.settings.useGlobal) return;
    try {
      const found = this.store.read(SHARED_FILE);
      if (found.status === "error") throw new Error("el archivo está dañado");
      if (found.status === "missing") {
        this.store.write(SHARED_FILE, sharedPart(this.settings));
      } else {
        const shared = sharedPart(combine(found.data, this.settings));
        this.store.bases.set(SHARED_FILE, clone(shared));
        const presets = firstTime ? Object.assign({}, this.settings.presets, shared.presets) : shared.presets;
        this.settings = combine(Object.assign({}, shared, { presets }), this.settings);
      }
      this.needsSave = true;
      this.unwatchShared = this.store.watch(SHARED_FILE, () => this.pullShared());
    } catch (error) {
      this.sharedError = `No se pueden usar los ajustes compartidos (${error.message}). Se usan los de esta bóveda sin tocar ${this.store.path(SHARED_FILE)}.`;
      console.error("BentoVault:", error);
      new Notice("BentoVault: " + this.sharedError, 12000);
    }
  }

  async persist() {
    this.dirty = false;
    if (this.sharing()) {
      try {
        const mine = sharedPart(this.settings);
        const written = this.store.write(SHARED_FILE, mine);
        if (written) {
          this.store.bases.set(SHARED_FILE, clone(written));
          this.adopt(mine, written);
        }
      } catch (error) {
        console.error("BentoVault: no se pudieron guardar los ajustes compartidos", error);
        new Notice("BentoVault: no se pudieron guardar los ajustes compartidos.");
      }
    }
    // Copia en la bóveda: sirve de respaldo y para el móvil.
    await this.saveData(this.settings);
  }

  /** Otra bóveda guardó cambios: se aplican aquí sin perder los pendientes. */
  pullShared() {
    if (!this.sharing()) return;
    const found = this.store.read(SHARED_FILE);
    if (found.status !== "ok") return;
    const theirs = sharedPart(combine(found.data, this.settings));
    const base = this.store.bases.get(SHARED_FILE);
    if (same(theirs, base)) return;
    const mine = sharedPart(this.settings);
    const merged = merge3(base, mine, theirs);
    this.store.bases.set(SHARED_FILE, clone(theirs));
    this.adopt(mine, merged);
    if (!same(merged, theirs)) this.requestSave();
    else this.saveData(this.settings);
  }

  /** Sustituye en memoria la parte compartida si llegó distinta de la que había. */
  adopt(mine, next) {
    if (same(mine, next)) return;
    this.settings = combine(next, this.settings);
    this.applyStyles();
    this.syncModules();
  }

  async syncModules() {
    for (const [key, enabled] of Object.entries(this.settings.modules)) {
      if (!this.integrations) return;
      if (enabled) await this.integrations.start(key);
      else if (this.integrations.modules.has(key)) this.integrations.stop(key);
    }
  }

  async setUseGlobal(enabled) {
    if (this.sharing()) await this.persist();
    this.settings.useGlobal = enabled;
    this.connectShared(false);
    await this.integrations?.reload();
    this.applyStyles();
    await this.persist();
  }

  /** Impone a todas las bóvedas los ajustes de esta (los presets se suman). */
  async publishVault() {
    if (!this.store || !this.settings.useGlobal) return false;
    const found = this.store.read(SHARED_FILE);
    if (found.status === "ok") this.settings.presets = Object.assign({}, combine(found.data, this.settings).presets, this.settings.presets);
    this.store.write(SHARED_FILE, sharedPart(this.settings), { force: true });
    await this.integrations?.publish(this.store);
    if (this.sharedError) this.connectShared(false);
    await this.persist();
    return true;
  }

  addDoc(doc) {
    if (!this.docs.has(doc)) this.docs.set(doc, new Map());
  }

  cleanDoc(doc) {
    const written = this.docs.get(doc);
    if (!written || !doc.body) return;
    writeVars(doc.body, written, {});
    doc.body.classList.remove("bentovault-on");
    doc.body.classList.remove(...STATE_CLASSES);
    doc.querySelector("[data-bv-glass-background]")?.remove();
    this.folderStyles?.get(doc)?.remove();
    this.folderStyles?.delete(doc);
    for (const cls of Object.values(BODY_CLASSES)) doc.body.classList.remove(cls);
  }

  applyStyles() {
    const s = this.settings;
    const vars = s.enabled ? buildVars(s) : null;
    for (const [doc, written] of this.docs) {
      const body = doc.body;
      if (!body) continue;
      if (!s.enabled) {
        this.cleanDoc(doc);
        continue;
      }
      const active = scopeMatches(s.scope, body);
      const glassNative = active && s.glass && s.glassMode === "native";
      body.classList.toggle("bentovault-on", active);
      body.classList.toggle("bv-glass", active && s.glass);
      body.classList.toggle("bv-glass-native", glassNative);
      body.classList.toggle("bv-rounded-panels", active && s.roundedPanels);
      body.classList.toggle("bv-modern-ui", active && s.modernUi);
      this.syncGlassBackground(doc, active && s.glass && !glassNative);
      body.classList.toggle("bv-table-design", active && s.tableDesign);
      body.classList.toggle("bv-table-full", active && s.tableDesign && s.tableFullWidth);
      for (const id of Object.keys(TABLE_STYLES)) body.classList.toggle("bv-ts-" + id, active && s.tableDesign && s.tableStyle === id);
      body.classList.toggle("bv-amoled-boxes", active && blackBoxes(s));
      for (const id of Object.keys(ACTIVE_LINE_STYLES)) body.classList.toggle("bv-line-" + id, active && s.activeLineStyle === id);
      body.classList.toggle("bv-math-box", active && s.mathBox);
      this.syncFolderStyle(doc, active ? buildFolderCss(s) : "");
      for (const [k, cls] of Object.entries(BODY_CLASSES)) body.classList.toggle(cls, !!s.bento[k]);
      writeVars(body, written, active ? vars : {});
    }
  }

  syncFolderStyle(doc, css) {
    this.folderStyles = this.folderStyles || new Map();
    let el = this.folderStyles.get(doc);
    if (!css || !doc.head) {
      this.folderStyles.delete(doc);
      if (el) {
        el.remove();
        this.remeasureExplorer();
      }
      return;
    }
    if (!el) {
      el = doc.createElement("style");
      el.setAttribute("data-bv-folders", "");
      doc.head.appendChild(el);
      this.folderStyles.set(doc, el);
    }
    if (el.textContent !== css) {
      el.textContent = css;
      this.remeasureExplorer();
    }
  }

  explorerScrollers() {
    // API interna del explorador: si cambia, se vuelve a medir solo al plegar o desplazar.
    return (this.app?.workspace?.getLeavesOfType?.("file-explorer") || [])
      .map((leaf) => leaf.view?.tree?.infinityScroll)
      .filter((scroller) => scroller?.invalidateAll && scroller.scrollEl);
  }

  /**
   * El explorador solo pinta las filas visibles y no siempre se entera de que ha
   * crecido tras el arranque: con cuadros (filas más altas) quedaban sin pintar.
   */
  watchExplorers() {
    this.watched = this.watched || new WeakSet();
    for (const scroller of this.explorerScrollers()) {
      const el = scroller.scrollEl;
      const Observer = (el.win || el.ownerDocument?.defaultView)?.ResizeObserver;
      if (this.watched.has(scroller) || !Observer) continue;
      this.watched.add(scroller);
      const observer = new Observer(() => {
        if (el.clientHeight && el.clientHeight !== scroller.height) scroller.onResize?.();
      });
      observer.observe(el);
      this.register(() => observer.disconnect());
    }
  }

  /** Los cuadros cambian el alto de las filas: el explorador debe volver a medirlas. */
  remeasureExplorer() {
    this.watchExplorers();
    for (const scroller of this.explorerScrollers()) scroller.invalidateAll();
  }

  setFolderBox(path, color) {
    if (!path || path === "/") return;
    this.settings.folderBoxes = sanitizeFolderBoxes(Object.assign({}, this.settings.folderBoxes, { [path]: color || "" }));
    if (this.settings.folderMode === "off") this.settings.folderMode = "assigned";
    this.applyAndSave();
  }

  removeFolderBox(path) {
    delete this.settings.folderBoxes[path];
    this.applyAndSave();
  }

  /** Sigue renombrados y borrados (newPath = null) de una carpeta y sus subcarpetas. */
  moveFolderBoxes(oldPath, newPath) {
    const out = {};
    let changed = false;
    for (const [path, color] of Object.entries(this.settings.folderBoxes)) {
      if (path !== oldPath && !path.startsWith(oldPath + "/")) out[path] = color;
      else {
        changed = true;
        if (newPath) out[newPath + path.slice(oldPath.length)] = color;
      }
    }
    if (!changed) return;
    this.settings.folderBoxes = out;
    this.applyAndSave();
  }

  syncGlassBackground(doc, active) {
    let background = doc.querySelector("[data-bv-glass-background]");
    if (!active) {
      background?.remove();
      return;
    }
    if (!background) {
      background = doc.createElement("div");
      background.setAttribute("data-bv-glass-background", "");
      background.setAttribute("aria-hidden", "true");
      doc.body.prepend(background);
    }
    background.setAttribute("data-bv-glass-preset", this.settings.glassPreset || "bento");
    // Solo se admiten imágenes raster locales validadas; nunca URLs remotas ni SVG.
    const image = this.settings.glassImage;
    const value = image ? `url("${image}")` : "";
    if (background.style.backgroundImage !== value) background.style.backgroundImage = value;
  }

  applyAndSave() {
    this.applyStyles();
    this.requestSave();
  }

  /** Tema actual sin presets ni estado de interfaz. */
  snapshot() {
    return sanitizeTheme(this.settings);
  }

  /** Datos que no forman parte de un tema: no los cambian presets ni «Restablecer». */
  localData() {
    const { presets, previewCollapsed, modules, glassImage, folderBoxes, useGlobal, sharedPath } = this.settings;
    return { presets, previewCollapsed, modules, glassImage, folderBoxes, useGlobal, sharedPath };
  }

  loadTheme(theme) {
    const t = sanitizeTheme(theme);
    const keep = this.localData();
    this.settings = Object.assign(t, keep);
    this.applyAndSave();
  }

  applyPalette(p) {
    this.settings.colors = clone(p.colors);
    this.settings.amoled = p.amoled;
    this.applyAndSave();
  }

  paletteMatches(p) {
    return COLOR_KEYS.every((k) => this.settings.colors[k] === p.colors[k]) && this.settings.amoled === p.amoled;
  }

  resetAll() {
    const keep = this.localData();
    this.settings = Object.assign(clone(DEFAULT_SETTINGS), keep);
    this.applyAndSave();
  }

  headingsFromAccent(mode) {
    const c = this.settings.colors;
    for (let i = 1; i <= 6; i++) {
      c["h" + i] = mode === "flat" ? c.accent : i === 6 ? mix(c.text, c.bgPrimary, 0.25) : mix(c.accent, c.text, (i - 1) * 0.15);
    }
    this.applyAndSave();
  }

  openSettings() {
    const setting = this.app.setting;
    if (setting && setting.open) {
      setting.open();
      if (setting.openTabById) setting.openTabById(this.manifest.id);
    }
  }

  /* ---------- Presets: archivos ---------- */
  presetPayload(name, theme) {
    return JSON.stringify({ bentovault: 1, name, exported: new Date().toISOString(), theme }, null, 2);
  }

  async exportPresetFile(name, theme) {
    const json = this.presetPayload(name, theme);
    const adapter = this.app.vault.adapter;
    const dir = `${this.manifest.dir}/presets`;
    if (!(await adapter.exists(dir))) await adapter.mkdir(dir);
    const slug = name.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "preset";
    const path = `${dir}/${slug}.json`;
    await adapter.write(path, json);
    try {
      await navigator.clipboard.writeText(json);
    } catch (e) {
      /* el portapapeles puede no estar disponible */
    }
    new Notice(`Exportado a ${path}\n(también copiado al portapapeles)`);
  }

  /** Acepta {bentovault, name, theme}, una instantánea suelta o {presets:{...}}. */
  importJSON(text, fallbackName) {
    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      new Notice("JSON no válido: " + e.message);
      return false;
    }
    if (!data || typeof data !== "object") {
      new Notice("El JSON no contiene un objeto.");
      return false;
    }
    if (data.presets && typeof data.presets === "object" && !data.colors) {
      let n = 0;
      for (const [name, p] of Object.entries(data.presets)) {
        this.settings.presets[String(name).slice(0, 80)] = sanitizeTheme(p && p.theme ? p.theme : p);
        n++;
      }
      this.requestSave();
      new Notice(`Importados ${n} presets.`);
      return true;
    }
    const theme = sanitizeTheme(data.theme || data);
    let name = (typeof data.name === "string" && data.name.trim()) || fallbackName || "Importado";
    name = name.slice(0, 80);
    if (this.settings.presets[name]) name = `${name} (${new Date().toLocaleString("es-ES")})`;
    this.settings.presets[name] = theme;
    this.loadTheme(theme);
    new Notice(`Preset «${name}» importado y aplicado.`);
    return true;
  }
}

/* =========================================================
   Componentes de interfaz compartidos
   ========================================================= */
function colorSetting(plugin, container, key, onExtra) {
  const [label, desc] = COLOR_LABELS[key];
  const st = new Setting(container).setName(label);
  const overridden = plugin.settings.amoled && AMOLED_KEYS.includes(key);
  st.setDesc(overridden ? "Anulado por el modo AMOLED." : desc);
  if (overridden) st.settingEl.addClass("bv-overridden");
  let picker = null, text = null;
  const set = (hex, from) => {
    plugin.settings.colors[key] = hex;
    if (from !== "picker" && picker) picker.setValue(hex);
    if (from !== "text" && text) text.setValue(hex);
    plugin.applyAndSave();
    if (onExtra) onExtra();
  };
  st.addColorPicker((cp) => {
    picker = cp;
    cp.setValue(plugin.settings.colors[key]).onChange((val) => {
      const h = normHex(val);
      if (h) set(h, "picker");
    });
  });
  st.addText((t) => {
    text = t;
    t.inputEl.addClass("bv-hex");
    t.setPlaceholder("#rrggbb").setValue(plugin.settings.colors[key]).onChange((val) => {
      const h = normHex(val);
      if (h && val.trim().length >= 4) set(h, "text");
    });
  });
  st.addExtraButton((b) =>
    b.setIcon("rotate-ccw").setTooltip("Restablecer este color").onClick(() => set(DEFAULT_SETTINGS.colors[key]))
  );
  return st;
}

function sliderSetting(plugin, container, name, desc, get, setv, min, max, step, fmt) {
  const st = new Setting(container).setName(name);
  if (desc) st.setDesc(desc);
  const label = createSpan({ cls: "bv-value", text: fmt(get()) });
  st.addSlider((sl) =>
    sl.setLimits(min, max, step).setValue(get()).setDynamicTooltip().onChange((val) => {
      setv(val);
      label.setText(fmt(val));
      plugin.applyAndSave();
    })
  );
  st.controlEl.prepend(label);
  return st;
}

function toggleSetting(plugin, container, name, desc, get, setv, after) {
  return new Setting(container)
    .setName(name)
    .setDesc(desc || "")
    .addToggle((t) =>
      t.setValue(get()).onChange((val) => {
        setv(val);
        plugin.applyAndSave();
        if (after) after(val);
      })
    );
}

function renderChipRow(container, label, items, activeKey, onPick) {
  const row = container.createDiv({ cls: "bv-chip-group" });
  if (label) row.createDiv({ cls: "bv-chip-label", text: label });
  const list = row.createDiv({ cls: "bv-chip-row" });
  for (const [key, text] of items) {
    const btn = list.createEl("button", {
      cls: "bv-chip" + (key === activeKey ? " is-active" : ""),
      text,
      attr: { type: "button" },
    });
    btn.addEventListener("click", () => onPick(key));
  }
  return row;
}

function renderGlassSettings(plugin, container, onRefresh) {
  const s = plugin.settings;
  const refresh = () => { if (onRefresh) onRefresh(); };
  new Setting(container).setName("🪟 Cristal, transparencia calibrable e interfaz moderna").setHeading();
  container.createDiv({ cls: "bv-section-desc", text:
    "Calibra transparencia independiente para notas y barra lateral, difuminado esmerilado, brillo, saturación y reflejo de borde. Carga una imagen o GIF propio o activa transparencia nativa de ventana." });

  toggleSetting(plugin, container, "Interfaz moderna minimalista", "Cinta flotante tipo dock, explorador con cápsula superior, pestañas píldora, paleta flotante y barra de estado moderna.",
    () => s.modernUi, v => { s.modernUi = v; }, refresh);
  toggleSetting(plugin, container, "Modo transparente / cristal", "Compatible con AMOLED. Habilita paneles translúcidos y capas difuminadas calibrables.",
    () => s.glass, v => { s.glass = v; }, refresh);

  renderChipRow(
    container,
    "Modo de transparencia",
    [
      ["wallpaper", "Wallpaper / imagen interna"],
      ["native", "Transparencia nativa de ventana"],
    ],
    s.glassMode,
    (mode) => {
      s.glassMode = mode;
      s.glass = true;
      plugin.applyAndSave();
      refresh();
    }
  );
  if (s.glassMode === "native") {
    container.createDiv({
      cls: "bv-section-desc bv-inline-note",
      text: "En modo nativo se retira el fondo interno para dejar pasar el compositor/ventana transparente (útil en Hyprland, KDE/KWin con reglas de opacidad, macOS o Windows; en GNOME/X11 Electron suele mostrar el fondo del escritorio si el compositor no habilita alfa).",
    });
  }

  renderChipRow(
    container,
    "Perfiles de calibración rápida",
    Object.entries(GLASS_CALIBRATION_PROFILES).map(([id, p]) => [id, p.name]),
    Object.entries(GLASS_CALIBRATION_PROFILES).find(([, p]) =>
      Object.entries(p.values).every(([k, val]) => s[k] === val)
    )?.[0] || "",
    (id) => {
      const profile = GLASS_CALIBRATION_PROFILES[id];
      if (!profile) return;
      Object.assign(s, profile.values);
      s.glass = true;
      plugin.applyAndSave();
      refresh();
    }
  );

  // Selector visual de fondos integrados
  const presetHeader = container.createDiv({ cls: "bv-chip-label", text: "Fondos integrados (cuando no hay imagen local)" });
  void presetHeader;
  const grid = container.createDiv({ cls: "bv-glass-grid" });
  for (const [id, name] of Object.entries(GLASS_PRESETS)) {
    const card = grid.createEl("button", {
      cls: "bv-glass-card" + (!s.glassImage && s.glassPreset === id ? " is-active" : ""),
      attr: { type: "button", "aria-label": name },
    });
    const thumb = card.createDiv({ cls: "bv-glass-card-preview" });
    thumb.setAttribute("data-bv-glass-preset", id);
    card.createDiv({ cls: "bv-glass-card-name", text: name });
    card.addEventListener("click", () => {
      s.glassPreset = id;
      s.glassImage = "";
      s.glassMode = "wallpaper";
      s.glass = true;
      plugin.applyAndSave();
      refresh();
    });
  }

  const input = container.createEl("input", { cls: "bv-file-input", attr: { type: "file", accept: "image/png,image/jpeg,image/webp,image/gif" } });
  input.addEventListener("change", async () => {
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp", "image/gif"].includes(file.type) || file.size > 3 * 1024 * 1024) {
      new Notice("Elige una imagen PNG, JPEG, WebP o GIF de hasta 3 MiB.");
      return;
    }
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const image = `data:${file.type};base64,${obsidian.arrayBufferToBase64(bytes.buffer)}`;
      // Valida también la decodificación, no solo el MIME declarado por el archivo.
      const bitmap = await createImageBitmap(file);
      bitmap.close();
      s.glassImage = sanitizeSettings({ glassImage: image }).glassImage;
      s.glass = true;
      s.glassMode = "wallpaper";
      plugin.applyAndSave();
      new Notice("Fondo local guardado y modo cristal activado.");
      refresh();
    } catch (error) {
      console.error("BentoVault: no se pudo cargar el fondo", error);
      new Notice("No se pudo leer la imagen. Prueba con otro PNG, JPEG, WebP o GIF.");
    }
  });

  const imgBox = container.createDiv({ cls: "bv-glass-upload-box" });
  const uploadPreview = imgBox.createDiv({ cls: "bv-glass-upload-preview" });
  if (s.glassImage) {
    uploadPreview.style.backgroundImage = `url("${s.glassImage}")`;
  } else {
    uploadPreview.setAttribute("data-bv-glass-preset", s.glassPreset || "bento");
  }
  const imgSetting = new Setting(imgBox)
    .setName("Imagen o GIF de fondo local")
    .setDesc("PNG, JPEG, WebP o GIF (máx. 3 MiB). Se activa al cargarla y se guarda solo en tu equipo.")
    .addButton(b => b.setButtonText("Cargar imagen…").setCta().onClick(() => input.click()))
    .addButton(b => b.setButtonText("Quitar imagen").onClick(() => {
      s.glassImage = "";
      plugin.applyAndSave();
      refresh();
    }));
  void imgSetting;

  // Calibración fina
  sliderSetting(plugin, container, "Transparencia de notas", "0 % = paneles opacos · 100 % = fondo completamente visible tras el editor.",
    () => s.transparency, v => { s.transparency = v; }, 0, 100, 1, v => v + " %");
  sliderSetting(plugin, container, "Transparencia lateral y cinta", "Calibra por separado la transparencia del explorador, pestañas y cinta.",
    () => s.sidebarTransparency, v => { s.sidebarTransparency = v; }, 0, 100, 1, v => v + " %");
  sliderSetting(plugin, container, "Difuminado de fondo", "0 = imagen nítida · 100 = desenfoque intenso (40 px) de la imagen trasera.",
    () => s.blur, v => { s.blur = v; }, 0, 100, 1, v => v + " %");
  sliderSetting(plugin, container, "Difuminado de paneles (cristal)", "Intensidad del backdrop-filter esmerilado sobre paneles, pestañas y cinta.",
    () => s.surfaceBlur, v => { s.surfaceBlur = v; }, 0, 100, 1, v => v + " %");
  sliderSetting(plugin, container, "Oscurecimiento del fondo", "Capa oscura regulable tras las notas para mantener alto contraste de lectura.",
    () => s.glassDim, v => { s.glassDim = v; }, 0, 90, 2, v => v + " %");
  sliderSetting(plugin, container, "Saturación del cristal", "Realza o suaviza los colores filtrados tras los paneles esmerilados.",
    () => s.glassSaturation, v => { s.glassSaturation = v; }, 80, 200, 5, v => v + " %");
  sliderSetting(plugin, container, "Brillo del fondo", "Ajusta la luminosidad de la imagen o tema de fondo sin tocar el texto.",
    () => s.glassBrightness, v => { s.glassBrightness = v; }, 50, 150, 5, v => v + " %");
  sliderSetting(plugin, container, "Reflejo de borde cristal", "Brillo superior sutil estilo vidrio en paneles flotantes y tarjetas.",
    () => s.glassBorderOpacity, v => { s.glassBorderOpacity = v; }, 0, 100, 2, v => v + " %");

  new Setting(container)
    .setName("Ajuste de la imagen de fondo")
    .setDesc("Cómo se adapta el wallpaper o GIF local al tamaño de la ventana.")
    .addDropdown((d) =>
      d.addOptions({ cover: "Cubrir pantalla", contain: "Ajustar sin recortar", center: "Tamaño original centrado" })
        .setValue(s.glassImageFit)
        .onChange((v) => { s.glassImageFit = v; plugin.applyAndSave(); })
    );
  sliderSetting(plugin, container, "Zoom de fondo (evita bordes)", "Escala ligera para que el difuminado no muestre halos en las esquinas.",
    () => s.glassImageScale, v => { s.glassImageScale = v; }, 100, 150, 1, v => v + " %");

  toggleSetting(plugin, container, "Paneles redondeados", "Enmarca notas, gráfica, explorador de archivos, cinta y pestañas como tarjetas.",
    () => s.roundedPanels, v => { s.roundedPanels = v; }, refresh);
  sliderSetting(plugin, container, "Radio de paneles", "Independiente del radio de tarjetas, bloques de código e imágenes.",
    () => s.panelRadius, v => { s.panelRadius = v; }, 0, 40, 1, v => v + " px");
  sliderSetting(plugin, container, "Separación entre paneles", "Espacio limpio entre explorador, cinta y grupos de pestañas.",
    () => s.panelGap, v => { s.panelGap = v; }, 0, 20, 1, v => v + " px");
}

function renderTableSettings(plugin, container, onRefresh) {
  const s = plugin.settings;
  new Setting(container).setName("📊 Aspecto de las tablas").setHeading();
  toggleSetting(plugin, container, "Personalizar tablas", "Lectura y tablas renderizadas de Vista previa en vivo.",
    () => s.tableDesign, (v) => (s.tableDesign = v), onRefresh);
  container.createDiv({ cls: "bv-chip-label", text: "Estilo de tabla" });
  const grid = container.createDiv({ cls: "bv-table-grid" });
  for (const [id, [name, desc]] of Object.entries(TABLE_STYLES)) {
    const card = grid.createEl("button", {
      cls: "bv-table-card" + (s.tableStyle === id ? " is-active" : ""),
      attr: { type: "button", "aria-label": desc, "data-bv-table-card": id },
    });
    const mini = card.createDiv({ cls: "bv-mini-table" });
    for (let i = 0; i < 9; i++) mini.createSpan();
    card.createDiv({ cls: "bv-table-card-name", text: name });
    card.addEventListener("click", () => {
      s.tableStyle = id;
      s.tableDesign = true;
      plugin.applyAndSave();
      if (onRefresh) onRefresh();
    });
  }
  container.createDiv({ cls: "bv-section-desc bv-hint", text:
    "Para una nota concreta añade en sus propiedades «cssclasses»: bv-tabla-encabezado, bv-tabla-uniforme, bv-tabla-alternas, bv-tabla-columna, bv-tabla-cruz, bv-tabla-cuadricula o bv-tabla-lineas." });
  toggleSetting(plugin, container, "Tarjeta redondeada", "Contorno exterior con esquinas redondeadas.", () => s.bento.tables, (v) => (s.bento.tables = v));
  toggleSetting(plugin, container, "Ocupar todo el ancho", "La tabla se extiende hasta el ancho de la nota.", () => s.tableFullWidth, (v) => (s.tableFullWidth = v));
  sliderSetting(plugin, container, "Espaciado de celdas", "", () => s.tableCellPadding, (v) => (s.tableCellPadding = v), 2, 24, 1, (v) => v + " px");
  for (const k of ["tableHeaderBg", "tableHeaderText", "tableStripeBg", "tableBorder"]) colorSetting(plugin, container, k);
}

function renderBoxSettings(plugin, container, onRefresh) {
  const s = plugin.settings;
  new Setting(container).setName("⬛ Cuadros de texto").setHeading();
  toggleSetting(plugin, container, "Fondo AMOLED en los cuadros", "Negro puro en línea activa, código, citas, callouts, tablas, fórmulas, propiedades y campos de texto, también en modo cristal.",
    () => s.amoledBoxes, (v) => (s.amoledBoxes = v), onRefresh);
  new Setting(container)
    .setName("Línea o párrafo en edición")
    .setDesc("Cómo se marca el cuadro donde está el cursor.")
    .addDropdown((d) => d.addOptions(ACTIVE_LINE_STYLES).setValue(s.activeLineStyle)
      .onChange((v) => { s.activeLineStyle = v; plugin.applyAndSave(); }));
  new Setting(container).setName("∑ Fórmulas en bloque ($$)").setHeading();
  toggleSetting(plugin, container, "Cuadro para fórmulas", "Enmarca las fórmulas $$ … $$ en lectura y Vista previa en vivo.",
    () => s.mathBox, (v) => (s.mathBox = v), onRefresh);
  new Setting(container)
    .setName("Alineación de la fórmula")
    .addDropdown((d) => d.addOptions({ center: "Centrada", left: "A la izquierda" }).setValue(s.mathAlign)
      .onChange((v) => { s.mathAlign = v; plugin.applyAndSave(); }));
  sliderSetting(plugin, container, "Grosor del marco de fórmulas", "", () => s.mathBorderWidth, (v) => (s.mathBorderWidth = v), 0, 4, 0.5, (v) => v + " px");
  colorSetting(plugin, container, "mathBorder");
}

/** Muestras de color para una carpeta: rápidas y personalizada. */
function renderFolderColors(plugin, container, path, onChange) {
  const current = plugin.settings.folderBoxes[path];
  const row = container.createDiv({ cls: "bv-dot-row" });
  for (const [hex, name] of FOLDER_COLORS) {
    const dot = row.createEl("button", {
      cls: "bv-dot" + (current === hex ? " is-active" : "") + (hex ? "" : " bv-dot-theme"),
      attr: { type: "button", "aria-label": name },
    });
    if (hex) dot.style.setProperty("--bv-dot", hex);
    dot.addEventListener("click", () => { plugin.setFolderBox(path, hex); onChange(); });
  }
  const custom = row.createEl("input", { cls: "bv-dot-custom", attr: { type: "color", "aria-label": "Color personalizado" } });
  custom.value = current || plugin.settings.colors.folderBorder;
  custom.addEventListener("change", () => { plugin.setFolderBox(path, custom.value); onChange(); });
}

function folderPaths(app) {
  return (app.vault.getAllLoadedFiles?.() || [])
    .filter((f) => f.children && f.path && f.path !== "/")
    .map((f) => f.path)
    .sort((a, b) => a.localeCompare(b, "es", { numeric: true }));
}

function renderFolderSettings(plugin, container, onRefresh) {
  const s = plugin.settings;
  const refresh = () => { if (onRefresh) onRefresh(); };
  new Setting(container).setName("📁 Cuadros de carpeta").setHeading();
  container.createDiv({ cls: "bv-section-desc", text:
    "El cuadro envuelve la carpeta y crece al desplegarla, con todas sus notas dentro. También puedes hacer clic derecho sobre una carpeta → «Poner cuadro de carpeta…»." });
  new Setting(container)
    .setName("Qué carpetas llevan cuadro")
    .setDesc("Las que asignes abajo conservan su color en cualquier modo.")
    .addDropdown((d) => d.addOptions(FOLDER_MODES).setValue(s.folderMode)
      .onChange((v) => { s.folderMode = v; plugin.applyAndSave(); }));

  const free = folderPaths(plugin.app).filter((p) => !Object.prototype.hasOwnProperty.call(s.folderBoxes, p));
  if (free.length) {
    let chosen = free[0];
    new Setting(container)
      .setName("Asignar un cuadro")
      .addDropdown((d) => {
        for (const p of free) d.addOption(p, p);
        d.setValue(chosen).onChange((v) => (chosen = v));
      })
      .addButton((b) => b.setButtonText("Añadir").setCta().onClick(() => { plugin.setFolderBox(chosen, ""); refresh(); }));
  }
  for (const path of Object.keys(s.folderBoxes)) {
    const card = container.createDiv({ cls: "bv-folder-card" });
    const head = card.createDiv({ cls: "bv-folder-card-head" });
    head.createSpan({ cls: "bv-folder-card-name", text: "📁 " + path });
    const remove = head.createEl("button", { text: "Quitar", attr: { type: "button" } });
    remove.addEventListener("click", () => { plugin.removeFolderBox(path); refresh(); });
    renderFolderColors(plugin, card, path, refresh);
  }

  sliderSetting(plugin, container, "Tinte del interior", "0 % = interior negro o del fondo de los cuadros.", () => s.folderFill, (v) => (s.folderFill = v), 0, 40, 1, (v) => v + " %");
  sliderSetting(plugin, container, "Grosor del marco", "", () => s.folderBorderWidth, (v) => (s.folderBorderWidth = v), 0, 4, 0.5, (v) => v + " px");
  sliderSetting(plugin, container, "Radio de las esquinas", "", () => s.folderRadius, (v) => (s.folderRadius = v), 0, 28, 1, (v) => v + " px");
  sliderSetting(plugin, container, "Separación entre cuadros", "", () => s.folderGap, (v) => (s.folderGap = v), 0, 16, 1, (v) => v + " px");
  colorSetting(plugin, container, "folderBorder");
}

function renderSharedSettings(plugin, container, onRefresh) {
  const s = plugin.settings;
  const refresh = () => { if (onRefresh) onRefresh(); };
  new Setting(container).setName("🌐 Misma configuración en todas las bóvedas").setHeading();
  if (!plugin.node) {
    container.createDiv({ cls: "bv-section-desc", text: "Disponible en la versión de escritorio. Aquí los ajustes se guardan en esta bóveda." });
    return;
  }
  new Setting(container)
    .setName("Compartir entre bóvedas")
    .setDesc("Aspecto, presets, fondo y ajustes de tablas y código. Los cuadros asignados a carpetas son de cada bóveda.")
    .addToggle((t) => t.setValue(s.useGlobal).onChange(async (v) => { await plugin.setUseGlobal(v); refresh(); }));
  if (!s.useGlobal) {
    container.createDiv({ cls: "bv-section-desc", text: "Esta bóveda usa su propia configuración. Al volver a compartir, adopta la común." });
    return;
  }
  container.createDiv({ cls: "bv-section-desc" + (plugin.sharedError ? " bv-inline-note" : ""), text: plugin.sharedError || "Se guarda en " + plugin.store.dir });
  new Setting(container)
    .setName("Usar los de esta bóveda en todas")
    .setDesc("Reemplaza la configuración común con la que ves aquí. Los presets se suman.")
    .addButton((b) => b.setButtonText("Aplicar a todas").onClick(() =>
      new ConfirmModal(plugin.app, "Aplicar a todas las bóvedas", "La configuración común se reemplazará por la de esta bóveda.", async () => {
        await plugin.publishVault();
        new Notice("BentoVault: configuración aplicada a todas las bóvedas.");
        refresh();
      }).open()
    ));
}

function renderSwatches(plugin, container, onApply) {
  const grid = container.createDiv({ cls: "bv-swatches" });
  for (const p of PALETTES) {
    const btn = grid.createEl("button", { cls: "bv-swatch", attr: { "aria-label": p.name, type: "button" } });
    if (plugin.paletteMatches(p)) btn.addClass("is-active");
    const bg = p.amoled ? "#000000" : p.colors.bgPrimary;
    const chip = btn.createDiv({ cls: "bv-swatch-chip" });
    chip.style.background =
      `linear-gradient(135deg, ${bg} 0 52%, ${p.colors.bgSecondary} 52% 70%, ${p.colors.accent} 70% 86%, ${p.colors.h3} 86%)`;
    btn.createDiv({ cls: "bv-swatch-name", text: p.name });
    btn.addEventListener("click", () => {
      plugin.applyPalette(p);
      if (onApply) onApply();
    });
  }
  return grid;
}

/** Fórmula de muestra. MathJax se carga bajo demanda: sin esperarlo, Obsidian lanza un error. */
function renderMathSample(el) {
  el.setText("E = mc²");
  if (!obsidian.loadMathJax || !obsidian.renderMath) return;
  obsidian.loadMathJax().then(() => {
    const formula = obsidian.renderMath("E = mc^2 \\qquad \\sum_{k=1}^{n} k = \\frac{n(n+1)}{2}", true);
    el.empty();
    el.appendChild(formula);
    return obsidian.finishRenderMath?.();
  }).catch((error) => console.warn("BentoVault: sin vista previa de fórmulas", error));
}

function renderPreview(container) {
  const pv = container.createDiv({ cls: "bv-preview markdown-rendered" });
  const bar = pv.createDiv({ cls: "bv-preview-windowbar" });
  bar.createSpan({ cls: "bv-preview-tab is-active", text: "Arquitectura Bento" });
  bar.createSpan({ cls: "bv-preview-tab", text: "Calibración cristal" });
  bar.createSpan({ cls: "bv-preview-pill", text: "En vivo" });
  for (let i = 1; i <= 6; i++) pv.createEl("h" + i, { text: `Título H${i}` });
  const p = pv.createEl("p");
  p.appendText("Texto normal con un ");
  p.createEl("a", { cls: "internal-link", text: "enlace interno", attr: { href: "#" } });
  p.appendText(", un ");
  p.createEl("a", { cls: "external-link", text: "enlace externo", attr: { href: "#" } });
  p.appendText(", ");
  p.createEl("code", { text: "código en línea" });
  p.appendText(" y una etiqueta ");
  p.createEl("a", { cls: "tag", text: "#bento", attr: { href: "#" } });
  p.appendText(".");
  const muted = pv.createEl("p");
  muted.createSpan({ cls: "bv-preview-muted", text: "Texto atenuado de ejemplo." });
  pv.createEl("blockquote").createEl("p", { text: "Una cita: «Menos, pero mejor.»" });
  pv.createEl("pre").createEl("code", { text: "const vault = 'bento';\nconsole.log(vault);" });
  const imgSample = pv.createDiv({ cls: "bv-preview-media-box" });
  imgSample.createDiv({ cls: "bv-preview-img-mock", text: "Imagen insertada · marco y esquinas redondeadas" });

  const callout = (type, title, body, color) => {
    const c = pv.createDiv({ cls: "callout", attr: { "data-callout": type } });
    if (color) c.style.setProperty("--callout-color", color);
    const t = c.createDiv({ cls: "callout-title" });
    t.createDiv({ cls: "callout-title-inner", text: title });
    c.createDiv({ cls: "callout-content" }).createEl("p", { text: body });
    return c;
  };
  callout("note", "Tarjeta bento", "Los callouts se muestran como tarjetas con radio, borde y brillo.");
  callout("tip", "Consejo", "Usa > [!bento] para agrupar tarjetas en rejilla.");

  const table = pv.createDiv({ attr: { "data-bv-sample": "tables" } }).createEl("table");
  const headRow = table.createEl("thead").createEl("tr");
  for (const t of ["Archivo", "Extensión", "Criterio"]) headRow.createEl("th", { text: t });
  const tbody = table.createEl("tbody");
  for (const row of [["plugin.json", "20–100", "Mínimo"], ["README.md", "200–800", "General"], ["SKILL.md", "500–2000", "Principal"]]) {
    const tr = tbody.createEl("tr");
    for (const t of row) tr.createEl("td", { text: t });
  }

  const math = pv.createDiv({ cls: "math math-block", attr: { "data-bv-sample": "boxes" } });
  renderMathSample(math);

  const tree = pv.createDiv({ cls: "bv-preview-folders", attr: { "data-bv-sample": "folders" } });
  const box = tree.createDiv({ cls: "bv-preview-folder" });
  box.createDiv({ cls: "bv-preview-folder-title", text: "⌄ 03 Notes" });
  for (const t of ["Ideas", "Inversiones", "Logos"]) box.createDiv({ cls: "bv-preview-folder-note", text: t });
  tree.createDiv({ cls: "bv-preview-folder" }).createDiv({ cls: "bv-preview-folder-title", text: "› 02 Research" });

  const split = pv.createDiv({ cls: "bv-preview-split" });
  const side = split.createDiv({ cls: "bv-preview-side" });
  side.createDiv({ cls: "bv-fake-nav is-active", text: "📁 Proyectos" });
  side.createDiv({ cls: "bv-fake-nav", text: "📄 Notas diarias" });
  side.createDiv({ cls: "bv-fake-nav", text: "📄 Ideas" });
  side.createEl("button", { cls: "mod-cta bv-fake-btn", text: "Botón de acento" });
  const right = split.createDiv({ cls: "bv-preview-side bv-preview-main" });
  right.createEl("input", { attr: { type: "text", placeholder: "Campo de texto" } });
  const lab = right.createEl("label", { cls: "bv-preview-check" });
  lab.createEl("input", { attr: { type: "checkbox", checked: "" } });
  lab.appendText("Casilla");
  right.createDiv({ cls: "bv-preview-selected", text: "Texto seleccionado" });
  return pv;
}

/* =========================================================
   Modal de confirmación
   ========================================================= */
class ConfirmModal extends Modal {
  constructor(app, title, message, onConfirm) {
    super(app);
    this.title = title;
    this.message = message;
    this.onConfirm = onConfirm;
  }
  onOpen() {
    this.titleEl.setText(this.title);
    this.contentEl.createEl("p", { text: this.message });
    new Setting(this.contentEl)
      .addButton((b) => b.setButtonText("Cancelar").onClick(() => this.close()))
      .addButton((b) =>
        b.setButtonText("Confirmar").setWarning().onClick(() => {
          this.close();
          this.onConfirm();
        })
      );
  }
  onClose() {
    this.contentEl.empty();
  }
}

/* =========================================================
   Cuadro de una carpeta
   ========================================================= */
class FolderBoxModal extends Modal {
  constructor(app, plugin, path) {
    super(app);
    this.plugin = plugin;
    this.path = path;
  }
  onOpen() {
    this.modalEl.addClass("bv-folder-modal");
    this.titleEl.setText("Cuadro de «" + this.path + "»");
    if (!Object.prototype.hasOwnProperty.call(this.plugin.settings.folderBoxes, this.path)) this.plugin.setFolderBox(this.path, "");
    this.render();
  }
  render() {
    this.contentEl.empty();
    this.contentEl.createDiv({ cls: "bv-section-desc", text: "Elige el color. El cuadro se aplica al momento en el explorador." });
    renderFolderColors(this.plugin, this.contentEl, this.path, () => this.render());
    new Setting(this.contentEl)
      .addButton((b) => b.setButtonText("Quitar cuadro").setWarning().onClick(() => { this.plugin.removeFolderBox(this.path); this.close(); }))
      .addButton((b) => b.setButtonText("Listo").setCta().onClick(() => this.close()));
  }
  onClose() {
    this.contentEl.empty();
  }
}

/* =========================================================
   Panel rápido (modal)
   ========================================================= */
class QuickPanelModal extends Modal {
  constructor(app, plugin) {
    super(app);
    this.plugin = plugin;
    this.activeTab = "glass";
  }
  onOpen() {
    this.modalEl.addClass("bv-quick-modal");
    this.titleEl.setText(`BentoVault ${this.plugin.manifest?.version || ""} · Estudio de calibración`);
    this.render();
  }
  onClose() {
    this.contentEl.empty();
  }
  render() {
    const pl = this.plugin;
    const s = pl.settings;
    const scroll = this.controls && this.renderedTab === this.activeTab ? this.controls.scrollTop : 0;
    this.contentEl.empty();

    const tabs = [
      ["glass", "🪟 Cristal"],
      ["ui", "✨ Interfaz"],
      ["colors", "🎨 Colores"],
      ["boxes", "⬛ Cuadros"],
      ["tables", "📊 Tablas"],
      ["folders", "📁 Carpetas"],
      ["bento", "🧱 Bento"],
      ["presets", "💾 Presets y bóvedas"],
    ];
    const tabBar = this.contentEl.createDiv({ cls: "bv-tabs" });
    for (const [id, label] of tabs) {
      const btn = tabBar.createEl("button", {
        cls: "bv-tab-btn" + (this.activeTab === id ? " is-active" : ""),
        text: label,
        attr: { type: "button" },
      });
      btn.addEventListener("click", () => {
        this.activeTab = id;
        this.render();
      });
    }

    const wrap = this.contentEl.createDiv({ cls: "bv-quick" });
    const ctl = (this.controls = wrap.createDiv({ cls: "bv-quick-controls" }));
    const pvCol = wrap.createDiv({ cls: "bv-quick-preview" });

    toggleSetting(pl, ctl, "Estilos activos", "", () => s.enabled, (v) => (s.enabled = v), () => this.render());
    toggleSetting(pl, ctl, "Modo AMOLED", "Negro puro en fondos y paneles.", () => s.amoled, (v) => (s.amoled = v), () => this.render());

    if (this.activeTab === "glass") {
      renderGlassSettings(pl, ctl, () => this.render());
    } else if (this.activeTab === "ui") {
      new Setting(ctl).setName("✨ Interfaz minimalista moderna").setHeading();
      toggleSetting(pl, ctl, "Interfaz moderna minimalista", "Cinta dock flotante, explorador pill, pestañas modernas, paleta Raycast y barra de estado.",
        () => s.modernUi, (v) => (s.modernUi = v), () => this.render());
      toggleSetting(pl, ctl, "Paneles redondeados", "", () => s.roundedPanels, (v) => (s.roundedPanels = v), () => this.render());
      sliderSetting(pl, ctl, "Radio de paneles", "", () => s.panelRadius, (v) => (s.panelRadius = v), 0, 40, 1, (v) => v + " px");
      sliderSetting(pl, ctl, "Separación entre paneles", "", () => s.panelGap, (v) => (s.panelGap = v), 0, 20, 1, (v) => v + " px");
      sliderSetting(pl, ctl, "Radio de bordes (botones y campos)", "", () => s.radius, (v) => (s.radius = v), 0, 24, 1, (v) => v + " px");
      sliderSetting(pl, ctl, "Opacidad de texto atenuado", "", () => s.mutedOpacity, (v) => (s.mutedOpacity = v), 0.2, 1, 0.01, (v) => Math.round(v * 100) + "%");
    } else if (this.activeTab === "colors") {
      new Setting(ctl).setName("Paletas").setHeading();
      renderSwatches(pl, ctl, () => this.render());
      new Setting(ctl).setName("Colores clave").setHeading();
      for (const k of ["accent", "bgPrimary", "bgSecondary", "text", "link", "sidebar", "codeBorder", "imageBorder"]) {
        colorSetting(pl, ctl, k);
      }
      new Setting(ctl)
        .setName("Títulos H1–H6")
        .setDesc("Generar a partir del acento.")
        .addButton((b) => b.setButtonText("Degradado").onClick(() => { pl.headingsFromAccent("gradient"); this.render(); }))
        .addButton((b) => b.setButtonText("Igual al acento").onClick(() => { pl.headingsFromAccent("flat"); this.render(); }));
    } else if (this.activeTab === "boxes") {
      renderBoxSettings(pl, ctl, () => this.render());
    } else if (this.activeTab === "tables") {
      renderTableSettings(pl, ctl, () => this.render());
    } else if (this.activeTab === "folders") {
      renderFolderSettings(pl, ctl, () => this.render());
    } else if (this.activeTab === "bento") {
      new Setting(ctl).setName("🧱 Código, imágenes y tarjetas bento").setHeading();
      toggleSetting(pl, ctl, "Callouts como tarjetas bento", "", () => s.bento.callouts, (v) => (s.bento.callouts = v));
      toggleSetting(pl, ctl, "Bloques de código con marco", "", () => s.bento.code, (v) => (s.bento.code = v));
      toggleSetting(pl, ctl, "Imágenes con marco redondeado", "", () => s.bento.images, (v) => (s.bento.images = v));
      toggleSetting(pl, ctl, "Citas en lectura", "", () => s.bento.quotes, (v) => (s.bento.quotes = v));
      toggleSetting(pl, ctl, "Elevar tarjetas al pasar el ratón", "", () => s.bento.hover, (v) => (s.bento.hover = v));
      sliderSetting(pl, ctl, "Radio de tarjetas", "", () => s.cardRadius, (v) => (s.cardRadius = v), 0, 32, 1, (v) => v + " px");
      sliderSetting(pl, ctl, "Radio en código e imágenes", "", () => s.mediaRadius, (v) => (s.mediaRadius = v), 0, 32, 1, (v) => v + " px");
      sliderSetting(pl, ctl, "Grosor de marco de código", "", () => s.codeBorderWidth, (v) => (s.codeBorderWidth = v), 0, 4, 0.5, (v) => v + " px");
      sliderSetting(pl, ctl, "Grosor de marco de imágenes", "", () => s.imageBorderWidth, (v) => (s.imageBorderWidth = v), 0, 4, 0.5, (v) => v + " px");
      sliderSetting(pl, ctl, "Brillo de tarjetas", "", () => s.glow, (v) => (s.glow = v), 0, 1, 0.05, (v) => Math.round(v * 100) + "%");
    } else if (this.activeTab === "presets") {
      renderSharedSettings(pl, ctl, () => this.render());
      new Setting(ctl).setName("💾 Presets guardados").setHeading();
      const names = Object.keys(s.presets);
      if (names.length) {
        let chosen = names[0];
        new Setting(ctl)
          .setName("Cargar preset")
          .addDropdown((d) => {
            for (const n of names) d.addOption(n, n);
            d.setValue(chosen).onChange((v) => (chosen = v));
          })
          .addButton((b) => b.setButtonText("Cargar").setCta().onClick(() => {
            pl.loadTheme(pl.settings.presets[chosen]);
            new Notice(`Preset «${chosen}» cargado.`);
            this.render();
          }));
      } else {
        ctl.createDiv({ cls: "bv-section-desc", text: "Guarda o importa presets desde Ajustes completos para verlos aquí." });
      }
    }

    const btns = this.contentEl.createDiv({ cls: "bv-quick-buttons" });
    const full = btns.createEl("button", { cls: "mod-cta", text: "Ajustes completos" });
    full.addEventListener("click", () => { this.close(); pl.openSettings(); });
    const rst = btns.createEl("button", { cls: "mod-warning", text: "Restablecer todo" });
    rst.addEventListener("click", () =>
      new ConfirmModal(this.app, "Restablecer BentoVault", "Se volverá a los valores por defecto" + (pl.sharing() ? " en todas las bóvedas que comparten configuración." : ".") + " Los presets guardados se conservan.", () => {
        pl.resetAll();
        this.render();
      }).open()
    );

    const preview = renderPreview(pvCol);
    ctl.scrollTop = scroll;
    this.renderedTab = this.activeTab;
    const sample = preview.querySelector?.(`[data-bv-sample="${this.activeTab}"]`);
    if (sample) preview.scrollTop = Math.max(0, sample.offsetTop - preview.offsetTop - 12);
  }
}

/* =========================================================
   Pestaña de ajustes
   ========================================================= */
class BentoVaultSettingTab extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  refresh() {
    const sc = this.containerEl.scrollTop;
    this.display();
    this.containerEl.scrollTop = sc;
  }

  hide() {
    this.plugin.integrations.hideSettings();
    super.hide();
  }

  display() {
    const pl = this.plugin;
    const s = pl.settings;
    const el = this.containerEl;
    el.empty();
    el.addClass("bv-settings");

    el.createDiv({
      cls: "bv-subtitle",
      text: "Todos los cambios se aplican en vivo. Se superponen al tema activo sin modificarlo.",
    });

    // Vista previa fija
    const pw = el.createDiv({ cls: "bv-preview-wrap" + (s.previewCollapsed ? " is-collapsed" : "") });
    const bar = pw.createDiv({ cls: "bv-preview-bar" });
    bar.createSpan({ text: "Vista previa en vivo" });
    const tbtn = bar.createEl("button", { text: s.previewCollapsed ? "Mostrar" : "Ocultar" });
    tbtn.addEventListener("click", () => {
      s.previewCollapsed = !s.previewCollapsed;
      pw.toggleClass("is-collapsed", s.previewCollapsed);
      tbtn.setText(s.previewCollapsed ? "Mostrar" : "Ocultar");
      pl.requestSave();
    });
    renderPreview(pw);

    renderSharedSettings(pl, el, () => this.refresh());
    pl.integrations.render(el, () => this.refresh());
    renderTableSettings(pl, el, () => this.refresh());
    renderBoxSettings(pl, el, () => this.refresh());
    renderFolderSettings(pl, el, () => this.refresh());

    /* --- General --- */
    toggleSetting(pl, el, "Estilos activos", "Desactívalo para volver al tema tal cual, sin perder la configuración.", () => s.enabled, (v) => (s.enabled = v));
    new Setting(el)
      .setName("Aplicar en")
      .setDesc("Modo de Obsidian en el que se aplican los estilos.")
      .addDropdown((d) =>
        d.addOptions({ both: "Oscuro y claro", dark: "Solo modo oscuro", light: "Solo modo claro" })
          .setValue(s.scope)
          .onChange((v) => { s.scope = v; pl.applyAndSave(); })
      );
    toggleSetting(pl, el, "Modo AMOLED", "Negro puro (#000) en fondos, barra lateral, código y citas.", () => s.amoled, (v) => (s.amoled = v), () => this.refresh());

    renderGlassSettings(pl, el, () => this.refresh());

    /* --- Paletas --- */
    new Setting(el).setName("Paletas predefinidas").setHeading();
    el.createDiv({ cls: "bv-section-desc", text: "Sustituyen todos los colores y el modo AMOLED. Ajusta después lo que quieras." });
    renderSwatches(pl, el, () => this.refresh());

    /* --- Colores --- */
    for (const [title, keys] of COLOR_GROUPS) {
      // Estos grupos ya tienen sus selectores en su propia sección.
      if (title === "Colores de tablas" || title === "Fórmulas y carpetas") continue;
      new Setting(el).setName(title).setHeading();
      if (title === "Títulos") {
        new Setting(el)
          .setName("Generar desde el acento")
          .addButton((b) => b.setButtonText("Degradado").onClick(() => { pl.headingsFromAccent("gradient"); this.refresh(); }))
          .addButton((b) => b.setButtonText("Todos iguales").onClick(() => { pl.headingsFromAccent("flat"); this.refresh(); }));
      }
      for (const k of keys) colorSetting(pl, el, k);
    }

    /* --- Tipografía --- */
    new Setting(el).setName("Tipografía").setHeading();
    el.createDiv({ cls: "bv-section-desc", text: "Deja un campo vacío para respetar la fuente de Obsidian/tema. Admite listas: «Inter, Noto Sans»." });
    const dl = el.createEl("datalist", { attr: { id: "bv-font-list" } });
    for (const f of FONT_SUGGESTIONS) dl.createEl("option", { attr: { value: f } });
    const fontRow = (name, key) =>
      new Setting(el).setName(name).addText((t) => {
        t.inputEl.setAttr("list", "bv-font-list");
        t.setPlaceholder("Predeterminada").setValue(s[key]).onChange((v) => { s[key] = str(v, ""); pl.applyAndSave(); });
      });
    fontRow("Fuente de la interfaz", "fontInterface");
    fontRow("Fuente del texto", "fontText");
    fontRow("Fuente monoespaciada", "fontMono");
    sliderSetting(pl, el, "Tamaño del texto", "0 = usar el de Obsidian.", () => s.fontSize, (v) => (s.fontSize = v), 0, 28, 1, (v) => (v ? v + "px" : "auto"));
    sliderSetting(pl, el, "Interlineado", "", () => s.lineHeight, (v) => (s.lineHeight = v), 1, 2.2, 0.05, (v) => v.toFixed(2));
    sliderSetting(pl, el, "Grosor de títulos", "", () => s.headingWeight, (v) => (s.headingWeight = v), 300, 900, 100, (v) => String(v));
    for (let i = 0; i < 6; i++) {
      sliderSetting(pl, el, `Tamaño H${i + 1}`, "", () => s.headingSizes[i], (v) => (s.headingSizes[i] = v), 0.8, 3.5, 0.05, (v) => v.toFixed(2) + "em");
    }

    /* --- Forma y opacidad --- */
    new Setting(el).setName("Forma y opacidades").setHeading();
    sliderSetting(pl, el, "Radio de bordes", "Botones, campos, ventanas y código.", () => s.radius, (v) => (s.radius = v), 0, 24, 1, (v) => v + "px");
    sliderSetting(pl, el, "Opacidad del texto atenuado", "", () => s.mutedOpacity, (v) => (s.mutedOpacity = v), 0.2, 1, 0.01, (v) => Math.round(v * 100) + "%");
    sliderSetting(pl, el, "Opacidad de la selección", "", () => s.selectionOpacity, (v) => (s.selectionOpacity = v), 0.05, 1, 0.01, (v) => Math.round(v * 100) + "%");
    sliderSetting(pl, el, "Opacidad del fondo de tarjetas", "", () => s.cardOpacity, (v) => (s.cardOpacity = v), 0, 1, 0.01, (v) => Math.round(v * 100) + "%");

    /* --- Bento --- */
    new Setting(el).setName("Estilo bento").setHeading();
    el.createDiv({
      cls: "bv-section-desc",
      text: "Convierte bloques en tarjetas. Extra: un callout «> [!bento]» (o «[!bento|3]») agrupa los callouts anidados en rejilla; usa «|wide» o «|tall» en ellos para que ocupen 2 columnas o 2 filas.",
    });
    const bentoOpts = [
      ["callouts", "Callouts", ""],
      ["quotes", "Citas", "En modo lectura."],
      ["code", "Bloques de código con marco redondeado", "Aplica esquinas redondeadas y marco de color en lectura, edición y Codeblock Customizer."],
      ["images", "Imágenes insertadas con marco redondeado", "Redondea y enmarca imágenes y adjuntos visuales dentro de las notas."],
      ["tables", "Tablas", "En modo lectura."],
      ["embeds", "Notas incrustadas", ""],
      ["hover", "Elevar al pasar el ratón", ""],
    ];
    for (const [k, n, d] of bentoOpts) toggleSetting(pl, el, n, d, () => s.bento[k], (v) => (s.bento[k] = v));
    sliderSetting(pl, el, "Radio de tarjetas", "", () => s.cardRadius, (v) => (s.cardRadius = v), 0, 32, 1, (v) => v + "px");
    sliderSetting(pl, el, "Radio de código e imágenes", "Esquinas redondeadas para bloques de código e imágenes insertadas.", () => s.mediaRadius, (v) => (s.mediaRadius = v), 0, 32, 1, (v) => v + "px");
    sliderSetting(pl, el, "Grosor de marco de código", "", () => s.codeBorderWidth, (v) => (s.codeBorderWidth = v), 0, 4, 0.5, (v) => v + "px");
    sliderSetting(pl, el, "Grosor de marco de imágenes", "", () => s.imageBorderWidth, (v) => (s.imageBorderWidth = v), 0, 4, 0.5, (v) => v + "px");
    sliderSetting(pl, el, "Relleno interior", "", () => s.cardPadding, (v) => (s.cardPadding = v), 4, 32, 1, (v) => v + "px");
    sliderSetting(pl, el, "Separación en rejilla [!bento]", "", () => s.bentoGap, (v) => (s.bentoGap = v), 0, 40, 1, (v) => v + "px");
    sliderSetting(pl, el, "Brillo con el acento", "", () => s.glow, (v) => (s.glow = v), 0, 1, 0.05, (v) => Math.round(v * 100) + "%");

    /* --- Presets --- */
    new Setting(el).setName("Presets").setHeading();
    let newName = "";
    new Setting(el)
      .setName("Guardar configuración actual")
      .setDesc("Si ya existe un preset con ese nombre, se sobrescribe.")
      .addText((t) => t.setPlaceholder("Nombre del preset").onChange((v) => (newName = v.trim())))
      .addButton((b) =>
        b.setButtonText("Guardar").setCta().onClick(() => {
          if (!newName) return new Notice("Escribe un nombre para el preset.");
          s.presets[newName.slice(0, 80)] = pl.snapshot();
          pl.requestSave();
          new Notice(`Preset «${newName}» guardado.`);
          this.refresh();
        })
      );

    const names = Object.keys(s.presets).sort((a, b) => a.localeCompare(b, "es"));
    if (!names.length) el.createDiv({ cls: "bv-section-desc", text: "Aún no hay presets guardados." });
    for (const n of names) {
      const row = new Setting(el).setName(n);
      row.settingEl.addClass("bv-preset-row");
      const pc = s.presets[n].colors;
      row.setDesc(`Acento ${pc.accent} · fondo ${s.presets[n].amoled ? "AMOLED" : pc.bgPrimary}`);
      row.addButton((b) => b.setButtonText("Cargar").onClick(() => { pl.loadTheme(s.presets[n]); new Notice(`Preset «${n}» cargado.`); this.refresh(); }));
      row.addExtraButton((b) => b.setIcon("refresh-cw").setTooltip("Sobrescribir con la configuración actual").onClick(() => {
        s.presets[n] = pl.snapshot();
        pl.requestSave();
        new Notice(`Preset «${n}» actualizado.`);
        this.refresh();
      }));
      row.addExtraButton((b) => b.setIcon("download").setTooltip("Exportar a JSON").onClick(() => pl.exportPresetFile(n, s.presets[n])));
      row.addExtraButton((b) => b.setIcon("trash").setTooltip("Eliminar").onClick(() =>
        new ConfirmModal(this.app, "Eliminar preset", `¿Eliminar «${n}»?`, () => {
          delete s.presets[n];
          pl.requestSave();
          this.refresh();
        }).open()
      ));
    }

    new Setting(el)
      .setName("Exportar")
      .setDesc(`Se guarda en ${pl.manifest.dir}/presets/ y se copia al portapapeles.`)
      .addButton((b) => b.setButtonText("Configuración actual").onClick(() => pl.exportPresetFile("actual", pl.snapshot())))
      .addButton((b) => b.setButtonText("Todos los presets").onClick(async () => {
        const json = JSON.stringify({ bentovault: 1, exported: new Date().toISOString(), presets: s.presets }, null, 2);
        const adapter = pl.app.vault.adapter;
        const dir = `${pl.manifest.dir}/presets`;
        if (!(await adapter.exists(dir))) await adapter.mkdir(dir);
        await adapter.write(`${dir}/todos-los-presets.json`, json);
        try { await navigator.clipboard.writeText(json); } catch (e) { /* sin portapapeles */ }
        new Notice(`Exportado a ${dir}/todos-los-presets.json`);
      }));

    const imp = new Setting(el)
      .setName("Importar")
      .setDesc("Elige un archivo .json o pega el JSON abajo. Un preset individual se guarda y se aplica; un archivo con «presets» se añade a la lista.");
    const fileInput = imp.controlEl.createEl("input", { cls: "bv-file-input", attr: { type: "file", accept: ".json,application/json" } });
    imp.addButton((b) => b.setButtonText("Desde archivo…").onClick(() => fileInput.click()));
    fileInput.addEventListener("change", async () => {
      const f = fileInput.files && fileInput.files[0];
      if (!f) return;
      const text = await f.text();
      if (pl.importJSON(text, f.name.replace(/\.json$/i, ""))) this.refresh();
      fileInput.value = "";
    });
    const area = el.createEl("textarea", { cls: "bv-import-area", attr: { placeholder: '{ "bentovault": 1, "name": "...", "theme": { ... } }' } });
    new Setting(el).addButton((b) =>
      b.setButtonText("Importar JSON pegado").onClick(() => {
        if (!area.value.trim()) return new Notice("Pega primero un JSON.");
        if (pl.importJSON(area.value)) this.refresh();
      })
    );

    /* --- Restablecer --- */
    new Setting(el).setName("Restablecer").setHeading();
    new Setting(el)
      .setName("Restablecer todo")
      .setDesc("Vuelve a los valores por defecto (paleta Tidepool + AMOLED). Los presets guardados se conservan.")
      .addButton((b) =>
        b.setButtonText("Restablecer").setWarning().onClick(() =>
          new ConfirmModal(this.app, "Restablecer BentoVault", pl.sharing() ? "¿Volver a los valores por defecto en todas las bóvedas que comparten configuración?" : "¿Volver a los valores por defecto?", () => {
            pl.resetAll();
            this.refresh();
          }).open()
        )
      );
  }
}

module.exports = BentoVaultPlugin;
// Exportado para pruebas fuera de Obsidian (no afecta al plugin).
module.exports._internals = { buildVars, merge3, SharedStore, combine, sharedPart, buildFolderCss, TABLE_STYLES, writeVars, scopeMatches, sanitizeSettings, sanitizeTheme, PALETTES, DEFAULT_SETTINGS, GLASS_PRESETS, GLASS_CALIBRATION_PROFILES, makeColors, normHex };
