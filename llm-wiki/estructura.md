# Estructura

```text
BentoVault/
├── src/                 código editable
│   ├── bentovault.js    núcleo: paletas, ajustes, variables CSS, cuadros de carpeta, plugin y paneles
│   ├── integrations.js  módulos integrados: carga, comandos, guardado y migración
│   └── bentovault.css   estilos propios
├── docs/screenshots/    capturas de vista previa 1.4 para README.md
├── scripts/build.mjs    verifica vendor/ (SHA-256) y genera main.js y styles.css
├── tests/
│   ├── *.test.cjs       pruebas Node (npm test)
│   └── obsidian-*.js    pruebas en la consola de la bóveda obsidian-integration-test
├── vendor/              bundles y fuentes de terceros; hashes en upstream.json
├── licenses/            avisos MIT originales
├── llm-wiki/            esta wiki
├── main.js              generado
├── styles.css           generado
├── manifest.json        metadatos del plugin
├── versions.json        versión del plugin → Obsidian mínimo
├── package.json         scripts npm
├── README.md            guía de usuario
├── THIRD_PARTY.md       créditos y cambios de integración
└── LICENSE              GPL-3.0
```

## Configuración compartida
`~/.config/bentovault/` (o `sharedPath` del `data.json`). Para pruebas, apunta siempre `sharedPath` a una carpeta temporal.

## Cómo probar en Obsidian sin ventana
Lanzar el binario del Flatpak con `flatpak run --nosocket=wayland --nosocket=fallback-x11 --nofilesystem=home --filesystem=<temporal> --command=zypak-wrapper md.obsidian.Obsidian /app/obsidian --ozone-platform=headless --user-data-dir=<temporal>/profile --remote-debugging-port=9333 --remote-allow-origins=*`, con un `obsidian.json` en ese perfil que apunte a una bóveda temporal `obsidian-integration-test`. Se controla por DevTools (`Runtime.evaluate`, `Page.captureScreenshot`).

## Módulos integrados
- Ajustes en `advanced-tables.settings.json` y `codeblock-customizer.settings.json`; no van en presets.
- Si el plugin original sigue activo, su módulo no se carga.
