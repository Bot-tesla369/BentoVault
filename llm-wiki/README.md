# BentoVault

Plugin de Obsidian (≥1.4.0, interfaz en español, v1.6.0) para personalizar el aspecto: interfaz minimalista moderna (`modernUi`) con estudio de calibración por pestañas, modo cristal altamente calibrable (`wallpaper` o transparencia nativa `bv-glass-native`), bloques de código e imágenes insertadas con esquinas redondeadas y marco rojo configurable, paletas, AMOLED, tarjetas/rejilla bento, cuadros de texto AMOLED, estilos de tabla, cuadro de fórmulas, cuadros de carpeta y presets. Integra Advanced Tables 0.23.2 y Codeblock Customizer 1.4.7.

JS CommonJS sin dependencias npm · Node ≥18 · GPL-3.0-only

## Wiki
- [estructura.md](estructura.md): dónde está cada cosa.
- [registro.md](registro.md): cambios y pendientes.

## Comandos
```bash
npm run build
npm test
npm run check
```

## Reglas
- Editar `src/`; `main.js` y `styles.css` son generados.
- Al subir versión: `manifest.json`, `package.json`, `versions.json` y la cabecera en `scripts/build.mjs`.
- Ajuste visual nuevo: `DEFAULT_SETTINGS` + `sanitizeTheme` (entra en presets).
- Dato fuera del tema: `sanitizeSettings` y conservarlo en `localData` (`loadTheme`, `resetAll`). Si es propio de la bóveda, añadirlo a `VAULT_KEYS`; si no, se comparte.
- Cada cambio se anota en `registro.md`.
