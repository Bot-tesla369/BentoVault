# Registro de cambios

Formato: versión · fecha · estado; qué cambió, archivos y verificación. Lo más nuevo arriba.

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
