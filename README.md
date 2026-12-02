# BentoVault

Personaliza la estética de Obsidian desde un solo sitio. La interfaz está en español y en **v1.3.0** incorpora una estética minimalista moderna con paneles flotantes, bloques de código e imágenes insertadas con esquinas redondeadas y marco rojo configurable, y un modo transparente / cristal altamente personalizable.

## Vista previa de la interfaz

| Espacio de trabajo moderno (AMOLED Rojo) | Modo transparente / cristal (difuminado y fondo propio) |
| --- | --- |
| ![Espacio de trabajo BentoVault 1.3](docs/screenshots/bentovault-workspace.png) | ![Modo cristal configurable en BentoVault 1.3](docs/screenshots/bentovault-glass.png) |

### Paleta rápida y comandos estilo Raycast

![Paleta de comandos moderna en BentoVault 1.3](docs/screenshots/bentovault-palette.png)

## Cómo abrirlo
- **Panel rápido:** el icono de paleta 🎨 de la cinta izquierda, o `Ctrl+P` → «BentoVault: Abrir panel rápido».
- **Ajustes completos:** Ajustes → Complementos de la comunidad → **BentoVault**, o `Ctrl+P` → «BentoVault: Abrir ajustes completos».
- Otros comandos: «Alternar modo AMOLED», «Activar/desactivar estilos», «Alternar modo cristal» y «Aplicar la siguiente paleta». Puedes asignarles atajos en Ajustes → Atajos de teclado.

## Qué incluye
- **Interfaz minimalista moderna (`modernUi`):** cinta lateral tipo cápsula flotante, explorador de archivos con árbol pill y botones superiores limpios, pestañas redondeadas estilo píldora, paneles separados por márgenes configurables (`panelGap`), paleta de comandos tipo Raycast con `backdrop-filter`, tarjetas de metadatos/propiedades redondeadas, barra de estado flotante, separadores sutiles y barras de desplazamiento refinadas.
- **Código e imágenes con esquinas redondeadas y marco rojo:** por defecto tanto los bloques de código (`pre`, CodeMirror 6 y Codeblock Customizer) como las imágenes insertadas (`img` y `.image-embed`) se renderizan como tarjetas con radio configurable (`mediaRadius`, 14 px por defecto), borde rojo acento configurable (`codeBorder` / `imageBorder` y grosores independientes) y resplandor suave al pasar el ratón.
- Colores para el acento, H1–H6, el fondo principal y el secundario, la barra lateral, los bordes, el texto, los enlaces, el código (`codeBorder`), las imágenes (`imageBorder`), las citas y las etiquetas. Cada color tiene un selector, un campo hex y un botón para restablecerlo.
- 11 paletas predefinidas, entre ellas Tidepool Rojo, AMOLED Rojo, Carmesí, Neón cian y Papel (claro).
- **Modo AMOLED:** pone negro puro en los fondos, la barra lateral, el código y las citas.
- Tipografías de la interfaz, del texto y monoespaciada; tamaño del texto, interlineado, grosor de los títulos y tamaño de cada título.
- Radio de bordes, radio multimedia (`0–32 px`), separación entre paneles (`0–24 px`) y opacidades (texto atenuado, selección y fondo de las tarjetas).
- **Estilo bento:** muestra como tarjetas los callouts, las citas, las tablas, las notas incrustadas, el código y las imágenes insertadas. Las tarjetas tienen radio, relleno, brillo con el color de acento y elevación al pasar el ratón.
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

## 🪟 Modo transparente / cristal y paneles redondeados

En el panel rápido y en **Ajustes → BentoVault → Cristal y paneles redondeados**:

- **Modo cristal (fondo interno):** desactivado inicialmente. Al activarlo muestra paneles translúcidos flotantes sobre una capa de fondo configurable con **72 % de transparencia y 72 % de desenfoque** iniciales. Funciona también con AMOLED.
- **Fondos predefinidos e imagen o GIF local:** elige entre 5 fondos ambientales integrados (**Bento geométrico**, **Aurora**, **Brasa carmesí**, **Noche AMOLED**, **Océano profundo**) o carga una imagen local (**PNG, JPEG, WebP o GIF** de hasta 3 MiB).
- **Controles libres de cristal:**
  - **Transparencia (`0–100 %`):** 0 deja los paneles opacos; 100 elimina su relleno dejando visible el fondo.
  - **Desenfoque (`0–100`):** regula el desenfoque del fondo interno (`0–40 px`) y el `backdrop-filter` de cada panel sin perder nitidez en el texto.
  - **Oscurecimiento del fondo (`0–85 %`):** capa de contraste regulable sobre el fondo/imagen para mantener legible la lectura incluso con fondos claros o cargados.
  - **Saturación del cristal (`50–200 %`):** realza o suaviza los colores que se filtran tras los paneles traslúcidos.
- **Paneles redondeados e interfaz moderna:** activados por defecto (`panelRadius` de 16 px y `panelGap` de 8 px). Cada grupo reúne la barra de pestañas píldora y su contenido en una tarjeta limpia con un único contorno; divisores discretos que solo resaltan al redimensionar.
- Comando **BentoVault: Alternar modo cristal**, al que puedes asignar un atajo.

**Alcance en Linux:** es un efecto de cristal sobre una imagen dentro de Obsidian. No muestra el escritorio ni las aplicaciones detrás de la ventana. [Obsidian no admite oficialmente ventanas translúcidas en Linux](https://obsidian.md/help/settings), y [el desenfoque CSS de Electron solo puede actuar dentro de la ventana](https://www.electronjs.org/docs/latest/tutorial/custom-window-styles). En KDE existen alternativas externas como [Better Blur](https://github.com/taj-ny/kwin-effects-forceblur) junto con opacidad de ventana, que también atenúa texto y controles. No equivale al desenfoque interno regulable de este plugin. BentoVault no modifica reglas ni efectos de KDE, el lanzador o el ejecutable de Obsidian.

La imagen se guarda en el `data.json` local del plugin, sin subirse a Internet; si sincronizas tu configuración, ese archivo puede sincronizarse también. Los presets incluyen los porcentajes y la forma de los paneles, pero excluyen la imagen. Cargar un preset o restablecer el aspecto conserva la imagen local; «Fondo inicial» la elimina. Al apagar estilos o descargar el plugin se retiran las clases y el fondo de todas las ventanas registradas. Los ajustes visuales anteriores se conservan al actualizar.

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

La comprobación visual `tests/obsidian-appearance-smoke.js` se ejecuta en la bóveda aislada `obsidian-integration-test`. Verifica contornos únicos, transparencia de pestañas y cabeceras, límites 0/100 y retirada del fondo. No modifica notas; restaura los ajustes temporales al terminar.
