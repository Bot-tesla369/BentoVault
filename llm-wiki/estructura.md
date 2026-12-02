# Estructura

```text
BentoVault/
├── src/                 código editable
│   ├── bentovault.js    núcleo: paletas, ajustes, variables CSS, plugin y paneles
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

## Módulos integrados
- Ajustes en `advanced-tables.settings.json` y `codeblock-customizer.settings.json`; no van en presets.
- Si el plugin original sigue activo, su módulo no se carga.
