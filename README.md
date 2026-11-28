# BentoVault

Personaliza la estética de Obsidian desde un solo sitio. La interfaz está en español.

## Cómo abrirlo
- **Panel rápido:** el icono de paleta 🎨 de la cinta izquierda, o `Ctrl+P` → «BentoVault: Abrir panel rápido».
- **Ajustes completos:** Ajustes → Complementos de la comunidad → **BentoVault**, o `Ctrl+P` → «BentoVault: Abrir ajustes completos».
- Otros comandos: «Alternar modo AMOLED», «Activar/desactivar estilos», «Aplicar la siguiente paleta». Puedes asignarles atajos en Ajustes → Atajos de teclado.

## Qué incluye
- Colores para el acento, H1–H6, el fondo principal y el secundario, la barra lateral, los bordes, el texto, los enlaces, el código, las citas y las etiquetas. Cada color tiene un selector, un campo hex y un botón para restablecerlo.
- 11 paletas predefinidas, entre ellas Tidepool Rojo, AMOLED Rojo, Carmesí, Neón cian y Papel (claro).
- **Modo AMOLED:** pone negro puro en los fondos, la barra lateral, el código y las citas.
- Tipografías de la interfaz, del texto y monoespaciada; tamaño del texto, interlineado, grosor de los títulos y tamaño de cada título.
- Radio de bordes y opacidades (texto atenuado, selección y fondo de las tarjetas).
- **Estilo bento:** muestra como tarjetas los callouts, las citas, las tablas, las notas incrustadas y el código (este último es opcional). Las tarjetas tienen radio, relleno, brillo con el color de acento y se elevan al pasar el ratón.
- **Rejilla bento:**
  ```markdown
  > [!bento|3]
  > > [!note|wide] Ancha
  > > Ocupa 2 columnas.
  >
  > > [!tip] Tarjeta
  > > Contenido.
  >
  > > [!info|tall] Alta
  > > Ocupa 2 filas.
  ```
  `[!bento]` reparte las columnas automáticamente; `[!bento|2]`, `[!bento|3]` y `[!bento|4]` fijan su número.
- **Presets:** puedes guardarlos, cargarlos, sobrescribirlos y eliminarlos. Al exportar, el JSON se guarda en `presets/` y se copia al portapapeles. Para importar, elige un archivo o pega el JSON. Hay un botón para restablecerlo todo, que conserva los presets.

## Cómo funciona
El plugin escribe variables CSS de Obsidian (`--background-primary`, `--interactive-accent`, `--accent-h/s/l`, `--h1-color`…) sobre `<body>`, con prioridad `!important` para imponerse al tema activo y al color de acento de Apariencia. Las reglas fijas para los títulos, los enlaces, las etiquetas y el código están en `styles.css`, porque temas como Blackbird los colorean sin usar variables. Al desactivar el plugin o el interruptor «Estilos activos», se restauran los valores anteriores.

Los campos de fuente vacíos respetan las fuentes que tengas configuradas en Apariencia.

## Datos y privacidad
- Los ajustes se guardan en `data.json` y los presets exportados en la carpeta `presets/` del plugin.
- Al exportar un preset, el JSON también se copia al portapapeles.

## Instalación manual
Copia `main.js`, `manifest.json` y `styles.css` en `<tu vault>/<carpeta de configuración>/plugins/bentovault/` y activa el plugin.

## Archivos
`manifest.json`, `main.js` y `styles.css` (distribuibles generados), `versions.json`, `src/`, `scripts/`, `tests/`, `vendor/` y `licenses/`.

## Autoría
- **Autor:** Daniel
- **Coautores:** Claude (Anthropic) y ChatGPT (OpenAI)

## Licencia
[GPL-3.0-only para la distribución integrada](LICENSE); avisos MIT originales en `licenses/`.

## 🛠️ Tablas y código integrados · 1.1.0

BentoVault incluye ahora **Advanced Tables 0.23.2** y **Codeblock Customizer 1.4.7 completos** dentro de un solo plugin, además de sus opciones de aspecto propias:

- **Tablas:** navegación con Tab/Enter, formato, inserción y eliminación de filas/columnas, alineación, ordenación, transposición, fórmulas y exportación CSV de una tabla desde la barra de herramientas. Esto no convierte BentoVault en un editor de archivos CSV.
- **Código:** panel completo de Codeblock Customizer con temas, encabezados, nombres/iconos de lenguaje, números de línea, resaltados, plegado, pestañas/grupos, prompts, personalización por lenguaje y compatibilidades originales, tanto en edición como en lectura según cada función.
- **Aspecto de tablas:** colores del encabezado, texto, filas alternas y bordes, además del espaciado de celdas. Se aplica en lectura y tablas renderizadas de Vista previa en vivo; el Markdown de modo fuente conserva su representación textual.

Abre **Ajustes → BentoVault → 🛠️ Tablas y código integrados**. Cada módulo tiene un interruptor y una sección desplegable de ajustes completos. Los paneles originales mantienen su idioma; el panel principal está en español. Los comandos aparecen bajo BentoVault, con los prefijos internos `tables-` y `code-`. Las compatibilidades con otros plugins conservan sus requisitos: por ejemplo, ejecutar código sigue necesitando Execute Code.

### Migrar desde los dos plugins independientes

1. Conserva una copia de seguridad y desactiva Advanced Tables y Codeblock Customizer independientes.
2. Actualiza los tres archivos distribuibles de BentoVault y vuelve a cargarlo o reinicia Obsidian.
3. Al primer arranque, cada módulo lee su `data.json` anterior si todavía no existe una configuración integrada. Los archivos originales se conservan.
4. También se copian, sin sobrescribir destinos existentes, los plegados/pestañas persistentes, `customPrismLanguages.json` y la carpeta `customSVG/` de Codeblock Customizer.
5. Comprueba tu configuración en las dos secciones de BentoVault. Puedes mantener las carpetas originales como respaldo; ya no deben estar activas simultáneamente.

Si un plugin independiente sigue activo, BentoVault omite ese módulo y muestra el conflicto en sus ajustes, evitando registrar dos veces las mismas funciones. Tras desactivar el independiente, apaga y enciende el módulo correspondiente en BentoVault.

Los ajustes integrados se guardan como `advanced-tables.settings.json` y `codeblock-customizer.settings.json` dentro de la carpeta del plugin. Los presets visuales de BentoVault conservan el aspecto de las tablas, pero los temas/ajustes completos de los módulos se administran en sus propios paneles y no se exportan en el JSON de esos presets. Los interruptores de módulos se conservan al cargar un preset o restablecer el aspecto. Las actualizaciones de los componentes integrados se distribuyen con BentoVault.

### Desarrollo y comprobación

El código editable propio está en `src/`; `main.js` y `styles.css` se generan con:

```bash
npm run build
npm test
npm run check
```

El generador y las pruebas unitarias usan únicamente Node.js, sin dependencias npm. Las fuentes, bundles originales y versiones fijadas están en `vendor/`; las atribuciones y cambios de integración se detallan en [THIRD_PARTY.md](THIRD_PARTY.md).

La prueba `tests/obsidian-smoke.js` se ejecuta dentro de Obsidian sobre una bóveda aislada llamada exactamente `obsidian-integration-test`, con `Prueba.md`. Verifica comandos, formato de tabla, bloques Python/SQL, los dos paneles completos y la desactivación/reactivación. Modifica únicamente esa nota de prueba. No es una batería exhaustiva de todas las funciones heredadas.

### Licencias de la versión integrada

La distribución integrada es **GPL-3.0-only**, por la incorporación de Advanced Tables. El núcleo original de BentoVault y Codeblock Customizer conservan sus avisos MIT en `licenses/`. Véanse [LICENSE](LICENSE) y [THIRD_PARTY.md](THIRD_PARTY.md).
