# 📚 Licencias y componentes integrados

BentoVault 1.1.0 incorpora Advanced Tables completo y se distribuye como conjunto bajo **GPL-3.0-only**. El núcleo original de BentoVault y Codeblock Customizer conservan sus avisos MIT. No se atribuye su autoría a Daniel ni a los asistentes que realizaron la integración.

| Componente | Autor | Versión / commit | Licencia | Fuentes |
| --- | --- | --- | --- | --- |
| BentoVault original | Daniel, con Claude y ChatGPT | 1.0.0 | MIT | `src/bentovault.js`, `src/bentovault.css`; cambios de integración señalados en el historial |
| Advanced Tables | Tony Grosinger y colaboradores | 0.23.2 · `1a222399690f1d014d4bc95bf9ccf162ee5d7c75` | GPL-3.0 | [Repositorio](https://github.com/tgrosinger/advanced-tables-obsidian/tree/1a222399690f1d014d4bc95bf9ccf162ee5d7c75), `vendor/advanced-tables/source/` |
| Codeblock Customizer | mugiwara85 y colaboradores | 1.4.7 · `f355c89a37c4068410880a0677ca30300e493cb5` | MIT | [Repositorio](https://github.com/mugiwara85/CodeblockCustomizer/tree/f355c89a37c4068410880a0677ca30300e493cb5), `vendor/codeblock-customizer/source/` |
| md-advanced-tables | Tony Grosinger y colaboradores | 3.11.0 · `d9616f7ad9e2f4aa5cd1549bdd9637b1bedb9b69` | MIT | [Repositorio](https://github.com/tgrosinger/md-advanced-tables/tree/d9616f7ad9e2f4aa5cd1549bdd9637b1bedb9b69), `vendor/md-advanced-tables/` |

Las licencias completas están en `LICENSE`, `licenses/` y los directorios de fuentes. Los bundles originales conservan además los avisos de dependencias incluidas, entre ellas decimal.js, Lodash y Pickr. Las dependencias y herramientas de construcción originales se especifican en los `package.json` y archivos de bloqueo de cada proyecto.

## Cambios de integración · 2026-11-28

- Los bundles de las versiones instaladas se conservan en `vendor/` con sus hashes SHA-256 en `vendor/upstream.json`.
- `scripts/build.mjs` los envuelve como módulos CommonJS independientes dentro del único `main.js` de BentoVault. No usa `eval` ni descarga código al ejecutar el plugin.
- Durante la generación se adapta la ruta fija `plugins/codeblock-customizer/customSVG/` a `plugins/bentovault/customSVG/`.
- El adaptador `src/integrations.js` conserva sus clases, comandos, extensiones del editor, procesadores Markdown y paneles completos. Cambia el almacenamiento a archivos propios dentro de BentoVault y antepone `tables-` o `code-` a los identificadores de comandos para evitar colisiones.
- Se espera explícitamente el arranque asíncrono de Advanced Tables y se limpian los recursos al desactivar cada módulo.
- Los paneles originales mantienen el idioma y los enlaces de ayuda/donación de sus autores.
- La integración no incorpora datos personales de la bóveda ni las configuraciones locales al repositorio.

## Reconstrucción

Con Node.js 18 o posterior, `node scripts/build.mjs` reconstruye los dos archivos distribuibles usando los bundles fijados en `vendor/`, sin instalar dependencias.

Para modificar el código original de un componente, utiliza su carpeta `source/`, su archivo de bloqueo y las instrucciones de construcción originales. Sustituye su bundle/CSS en `vendor/`, actualiza los hashes y vuelve a ejecutar el generador. Obsidian y CodeMirror son APIs proporcionadas por la aplicación anfitriona, no copias incluidas en BentoVault.
