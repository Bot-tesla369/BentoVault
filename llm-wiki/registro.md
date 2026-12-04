# Registro de cambios

Formato: versión · fecha · estado; qué cambió, archivos y verificación. Lo más nuevo arriba.

## 1.6.0 · 2026-12-04
- Configuración global: `SharedStore` (`~/.config/bentovault/{settings,advanced-tables.settings,codeblock-customizer.settings}.json`), escritura atómica, fusión a tres bandas (`merge3`) y observador de carpeta. Locales: `folderBoxes`, `previewCollapsed`, `useGlobal`, `sharedPath`. Un archivo dañado no se sobrescribe.
- Corregido error de 1.5.0: `renderMath` sin `loadMathJax` rompía la pestaña de ajustes completos.
- Cuadros negros solo con fondo oscuro; guardado pendiente al descargar; título del estudio toma la versión del manifiesto.
- Verificado: build, `npm test` (25/25), `npm run check`; Obsidian 1.15.1 sin ventana con dos bóvedas temporales a la vez (sincronía, cambios simultáneos, módulos), ajustes completos tras arranque limpio, paleta clara, alineación con separación 0/8/16 en claro y oscuro, smokes de apariencia e integración.
- La carpeta común se sembró con los ajustes de la bóveda principal.
- Pendiente: mirarlo en las bóvedas reales tras recargar; no probado en móvil. Los ajustes de módulos cambiados en otra bóveda abierta se aplican al reabrirla.

## 1.5.0 · 2026-12-04
- Cuadros de texto AMOLED (`amoledBoxes`, activo por defecto) y estilo de la línea en edición (`activeLineStyle`); el gris que se veía era el resaltado de línea activa de Codeblock Customizer.
- Tablas: `tableStyle` (7 estilos + clases por nota `bv-tabla-*`) y `tableFullWidth`; `tableStripes` se migra a `striped`/`header`.
- Fórmulas `$$` con cuadro (`mathBox`, `mathAlign`, `mathBorderWidth`, color `mathBorder`).
- Cuadros de carpeta: CSS con `:has()` generado por `buildFolderCss` en un `<style data-bv-folders>`; `folderBoxes` es local; menú contextual, comando, `FolderBoxModal`, seguimiento de renombrado y borrado.
- El explorador virtual dejaba filas sin pintar tras el arranque con cuadros: `watchExplorers` observa su tamaño (API interna `view.tree.infinityScroll`).
- Alineación: selector de bóveda (Obsidian le daba `width:100%` y sobresalía), cinta, pestañas, botones laterales y de ventana, barra de estado y sangría del explorador (`padding-inline-start: 24px`).
- Estudio de calibración: 8 pestañas, tarjetas por ajuste, botones fijos abajo, muestras de tabla/fórmula/carpeta.
- Verificado: build, `npm test` (19/19), `npm run check`; en Obsidian 1.15.1 Flatpak **sin ventana** (`--ozone-platform=headless`, perfil y bóveda temporales `obsidian-integration-test`, tema Blackbird, control por DevTools): capturas de lectura, edición, estilos de tabla, estudio, menú contextual, tres arranques y `tests/obsidian-appearance-smoke.js` (16) y `tests/obsidian-smoke.js` (13) sin fallos.
- Pendiente: mirarlo en las bóvedas reales tras recargar el plugin (el escritorio Claude estaba activo). No se probó tema claro, móvil ni ventanas emergentes con cuadros de carpeta.

## 1.4.1 · 2026-12-02
- Correcciones comprobadas en Obsidian 1.15.1 (Flatpak, Wayland, ventana sin marco, tema Blackbird):
  - Enlaces en vista previa en vivo con barras rojas a los lados: el marco de imágenes alcanzaba los `<img class="cm-widgetBuffer">` de CodeMirror. El marco se limita a vista de lectura e `.image-embed`.
  - Pestañas emborronadas: la `.titlebar` sin marco flota sobre la fila de pestañas y el modo cristal le daba `backdrop-filter`. Se quita en `is-hidden-frameless`.
  - Botones de ventana encima del desplegable de pestañas: `modernUi` sobrescribía el `padding-right` (`--frame-right-space`) de Obsidian. Se restaura (y el izquierdo).
  - Cinta: el botón de barra lateral tapaba el primer icono; `padding-top` con `--header-height` sin marco.
  - Pestañas píldora de 30 px centradas, título activo en texto normal y peso 500.
  - Marco de código en vista previa en vivo: `.cbc-line-num` (absoluto, con fondo) tapaba las esquinas; ahora transparente.
  - Vista de lectura: el `margin` del `pre` quedaba dentro del marco (franja translúcida y bloques pegados); pasa al contenedor.
  - Miniaturas de «Fondos integrados» de 2 px de ancho por el `align-items: center` de los botones; ahora ocupan la tarjeta.
- Archivos: `src/bentovault.css`, generados, versiones, `README.md`, `llm-wiki/`.
- Verificado: `npm run build`, `npm test`, `npm run check` y comprobación visual por DevTools en el vault real (edición, lectura, panel rápido, 1920×1080 y tamaño real de la ventana).

## 1.4.0 · 2026-12-01
- Calibración avanzada de modo transparente / cristal: conmutador `glassMode` (`wallpaper` | `native` con clase `bv-glass-native`), 4 perfiles rápidos (`GLASS_CALIBRATION_PROFILES`: `balanced`, `crystal`, `frosted`, `cinema`), nuevo preset `nebula` ("Nebulosa carmesí") y corrección de sintaxis CSS en `aurora`, transparencia lateral independiente (`sidebarTransparency`), difuminado de paneles independiente (`surfaceBlur`), brillo de fondo (`glassBrightness`), reflejo de borde especular (`glassBorderOpacity`), ajuste (`glassImageFit`) y zoom (`glassImageScale`).
- Interfaz moderna minimalista (`QuickPanelModal` rediseñado como Estudio de calibración con 5 pestañas píldora, cápsula de acciones en explorador, dock flotante `36x36`, pestañas Arc/Linear con reflejo cristal, botón copiar estilizado en código y atajos tipo keycap en `.prompt`).
- 4 capturas nuevas en `docs/screenshots/{bentovault-workspace,bentovault-glass,bentovault-calibrator,bentovault-palette}.png` añadidas a `README.md`.
- Archivos: `src/bentovault.{js,css}`, `main.js`, `styles.css`, `manifest.json`, `package.json`, `versions.json`, `scripts/build.mjs`, `tests/settings.test.cjs`, `README.md`, `docs/screenshots/`, `llm-wiki/{README,estructura,registro}.md`.
- Verificado: `npm run build`, `npm test` (14/14) y `npm run check`.

## 1.3.0 · 2026-12-01
- Bloques de código (`pre`, CM6 y Codeblock Customizer) e imágenes insertadas (`img`, `.image-embed`) con esquinas redondeadas (`mediaRadius`, 14 px por defecto) y marco rojo configurable (`codeBorder`, `imageBorder`, grosores independientes y halo al pasar el ratón).
- Interfaz minimalista moderna (`modernUi` activo por defecto, `panelGap` 8 px): cinta lateral flotante, explorador de archivos con tarjetas pill, pestañas redondeadas, paleta tipo Raycast (`.prompt`), barra de estado flotante, tarjetas de propiedades/metadatos, etiquetas, casillas de tarea y separadores refinados.
- Modo cristal / transparente ampliado: 5 fondos integrados (`GLASS_PRESETS`: `bento`, `aurora`, `crimson`, `obsidian`, `ocean`), soporte de imagen/GIF local (`data:image/gif` incluido), oscurecimiento (`glassDim`, 0–85 %) mediante `[data-bv-glass-background]::after` y saturación del cristal (`glassSaturation`, 50–200 %) + desenfoque de paneles (`--bv-glass-surface-blur`).
- Capturas reales generadas en `docs/screenshots/{bentovault-workspace,bentovault-glass,bentovault-palette}.png` y añadidas a `README.md`.
- Archivos: `src/bentovault.{js,css}`, `main.js`, `styles.css`, `manifest.json`, `package.json`, `versions.json`, `scripts/build.mjs`, `tests/settings.test.cjs`, `README.md`, `docs/screenshots/`, `llm-wiki/{README,estructura,registro}.md`.
- Verificado: `npm run build`, `npm test` (13/13) y `npm run check`. Smoke interactivo dentro de Obsidian (`tests/obsidian-*-smoke.js`): no ejecutado.

## 1.2.1 · 2026-11-29
Incluye 1.2.0 (listada en `versions.json`, sin commit propio).
- Modo cristal sobre fondo interno: transparencia y desenfoque (72 % por defecto), imagen local PNG/JPEG/WebP ≤3 MiB (excluida de presets), comando «Alternar modo cristal».
- Paneles redondeados: activos por defecto, radio 16 px (0–40).
- Archivos: `src/bentovault.{js,css}` y generados, `README.md`, versiones, `tests/settings.test.cjs`, nuevo `tests/obsidian-appearance-smoke.js`.
- Verificado: build, `npm test` (12/12) y `npm run check`. Smoke en Obsidian: no ejecutado.

## 1.1.0 · commit `6929da0`
- Integra Advanced Tables y Codeblock Customizer; distribución pasa a GPL-3.0-only.

## Anteriores
- `ace6db0`: borra `.gitignore`, `.aws`, `.codex`.
- `3273213`: primer commit.

## Pendiente
- `README.md` y `THIRD_PARTY.md` aún mencionan 1.1.0 (como versión de la integración); revisar si se quiere actualizar.
