# BentoVault

Personaliza la estética de Obsidian desde un solo sitio. La interfaz está en español. La **v1.6.0** comparte la configuración entre bóvedas. La v1.5.0 añadió cuadros de texto AMOLED, 7 estilos de tabla, cuadro para fórmulas `$$` y cuadros de carpeta en el explorador, y alinea paneles, pestañas y selector de bóveda. Incluye un **Estudio de calibración con pestañas**, una interfaz minimalista moderna aún más refinada, bloques de código e imágenes insertadas con esquinas redondeadas y marco rojo configurable, y un modo transparente / cristal altamente calibrable (con wallpaper interno o transparencia nativa de ventana).

## Vista previa de la interfaz

| Espacio de trabajo moderno (AMOLED Rojo) | Modo transparente / cristal calibrable |
| --- | --- |
| ![Espacio de trabajo BentoVault 1.4](docs/screenshots/bentovault-workspace.png) | ![Modo cristal calibrable en BentoVault 1.4](docs/screenshots/bentovault-glass.png) |

| Estudio de calibración con pestañas y perfiles | Paleta de comandos estilo Raycast |
| --- | --- |
| ![Estudio de calibración BentoVault 1.4](docs/screenshots/bentovault-calibrator.png) | ![Paleta de comandos moderna en BentoVault 1.4](docs/screenshots/bentovault-palette.png) |

## 🌐 Misma configuración en todas las bóvedas · 1.6.0

En escritorio, BentoVault usa **una sola configuración para todas las bóvedas**: lo que cambias en una se aplica en las demás, también si están abiertas a la vez.

| Se comparte | Queda en cada bóveda |
| --- | --- |
| Aspecto completo, presets, imagen de fondo, interruptores de los módulos y ajustes de tablas y código | Carpetas con cuadro asignado (sus rutas son distintas), plegados y pestañas de código por nota, `customSVG/` y `customPrismLanguages.json` |

- Se guarda en `~/.config/bentovault/`. La primera bóveda que arranca crea la configuración común y las demás la adoptan (conservando los presets que solo tuvieran).
- En **Presets y bóvedas** (o en Ajustes completos) puedes **dejar de compartir** en una bóveda o **aplicar a todas** la configuración de la que tienes abierta.
- El aspecto se actualiza en vivo; los ajustes internos de tablas y código cambiados en otra bóveda se leen al reabrirla.
- «Restablecer todo» afecta a todas las bóvedas que comparten.
- Otra carpeta común: clave `sharedPath` en el `data.json` del plugin. En móvil cada bóveda usa sus propios ajustes.

También se corrige: la pestaña de **Ajustes completos** se quedaba a medias si MathJax aún no estaba cargado (error de la 1.5.0), los cuadros AMOLED ya no se pintan de negro con paletas claras y el último cambio se guarda aunque cierres la bóveda enseguida.

## Novedades 1.5.0

| Cuadros AMOLED, fórmulas y carpetas | Estudio de calibración: tablas |
| --- | --- |
| ![Cuadros AMOLED, fórmulas y carpetas](docs/screenshots/bentovault-boxes.png) | ![Estilos de tabla en el estudio](docs/screenshots/bentovault-studio-tables.png) |

- **Cuadros de texto AMOLED** (pestaña **Cuadros**): negro puro en la línea o párrafo en edición, código, citas, callouts, tablas, fórmulas, propiedades y campos, también en modo cristal. La línea en edición puede ser cuadro con marco, barra lateral, resaltado tenue o nada.
- **Estilos de tabla** (pestaña **Tablas**): solo encabezado, uniforme, filas alternas, primera columna, encabezado y columna, cuadrícula y solo líneas; con tarjeta redondeada y ancho completo opcionales. Una nota puede usar otro estilo con la propiedad `cssclasses`: `bv-tabla-encabezado`, `bv-tabla-uniforme`, `bv-tabla-alternas`, `bv-tabla-columna`, `bv-tabla-cruz`, `bv-tabla-cuadricula` o `bv-tabla-lineas`.
- **Cuadro para fórmulas `$$`** en lectura y Vista previa en vivo, con color, grosor y alineación.
- **Cuadros de carpeta** (pestaña **Carpetas** o clic derecho sobre una carpeta → «Poner cuadro de carpeta…»): el cuadro crece al desplegar la carpeta y envuelve sus notas y subcarpetas. Color por carpeta, o activación para todas las principales o todas. La asignación es local de la bóveda (no viaja en presets) y sigue renombrados y borrados.
- **Alineación:** cinta, paneles, selector de bóveda, barra de estado, botones laterales y botones de ventana comparten márgenes.

## Cómo abrirlo
- **Panel rápido (Estudio de calibración):** el icono de paleta 🎨 de la cinta izquierda, o `Ctrl+P` → «BentoVault: Abrir panel rápido», organizado en 8 pestañas (`Cristal`, `Interfaz`, `Colores`, `Cuadros`, `Tablas`, `Carpetas`, `Bento` y `Presets y bóvedas`) con vista previa en vivo.
- **Ajustes completos:** Ajustes → Complementos de la comunidad → **BentoVault**, o `Ctrl+P` → «BentoVault: Abrir ajustes completos».
- Otros comandos: «Alternar modo AMOLED», «Activar/desactivar estilos», «Alternar modo cristal» y «Aplicar la siguiente paleta». Puedes asignarles atajos en Ajustes → Atajos de teclado.

## Qué incluye
- **Interfaz minimalista moderna (`modernUi`):** cinta lateral flotante tipo dock (`36×36 px`), explorador de archivos con cápsula de acciones superior, árbol con indicador lateral acento y perfil inferior elegante, pestañas tipo píldora estilo Arc/Linear, separación configurable entre paneles (`panelGap`), paleta de comandos tipo Raycast con atajos estilo keycap y desenfoque, notificaciones y menús redondeados, tarjetas de propiedades redondeadas, barra de estado flotante tipo píldora y barras de desplazamiento finas.
- **Código e imágenes con esquinas redondeadas y marco rojo:** por defecto tanto los bloques de código (`pre`, botón copiar, CodeMirror 6 y Codeblock Customizer) como las imágenes insertadas (`img` y `.image-embed`) se renderizan como tarjetas con radio configurable (`mediaRadius`, 14 px por defecto), borde rojo acento configurable (`codeBorder` / `imageBorder` y grosores independientes) y resplandor suave al pasar el ratón.
- Colores para el acento, H1–H6, el fondo principal y el secundario, la barra lateral, los bordes, el texto, los enlaces, el código (`codeBorder`), las imágenes (`imageBorder`), las citas y las etiquetas. Cada color tiene un selector, un campo hex y un botón para restablecerlo.
- 11 paletas predefinidas, entre ellas Tidepool Rojo, AMOLED Rojo, Carmesí, Neón cian y Papel (claro).
- **Modo AMOLED:** pone negro puro en los fondos, la barra lateral, el código y las citas.
- Tipografías de la interfaz, del texto y monoespaciada; tamaño del texto, interlineado, grosor de los títulos y tamaño de cada título.
- Radio de bordes, radio multimedia (`0–32 px`), separación entre paneles (`0–20 px`) y opacidades (texto atenuado, selección y fondo de las tarjetas).
- **Estilo bento:** muestra como tarjetas los callouts, las citas, las tablas, las notas incrustadas, el código y las imágenes insertadas. Las tarjetas tienen radio, relleno, reflejo superior cristal, brillo con el color de acento y elevación al pasar el ratón.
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

## 🪟 Modo transparente / cristal calibrable y paneles redondeados

En el panel rápido (pestaña **Cristal**) y en **Ajustes → BentoVault → Cristal, transparencia calibrable e interfaz moderna**:

- **Dos modos de transparencia (`glassMode`):**
  - **Wallpaper / imagen interna (`wallpaper`, por defecto):** proyecta una imagen/GIF local o uno de los **6 fondos ambientales integrados** (**Bento geométrico**, **AMOLED Carmesí**, **Nebulosa carmesí**, **Aurora boreal**, **Neón nocturno**, **Grafito sutil**) detrás de paneles traslúcidos con reflejo de borde especular.
  - **Transparencia nativa de ventana (`native`):** retira la capa de fondo interno para dejar pasar el compositor del sistema o ventana transparente (útil en Hyprland, KDE/KWin con reglas de opacidad, macOS o Windows).
- **4 perfiles rápidos de calibración:** **Equilibrado**, **Cristal puro**, **Esmerilado** y **Enfoque nocturno** para calibrar todo en un clic y afinarlo después.
- **Calibración fina libre:**
  - **Transparencia de notas (`0–100 %`):** regula el fondo del editor de notas sin reducir la legibilidad de textos ni controles.
  - **Transparencia lateral y cinta (`0–100 %`):** regula por separado el explorador de archivos, las pestañas y el dock lateral.
  - **Difuminado de fondo (`0–100 %`) y de paneles (`0–100 %`):** ajusta independientemente el desenfoque del wallpaper (`0–40 px`) y el `backdrop-filter` esmerilado de cada tarjeta.
  - **Oscurecimiento (`0–90 %`), saturación (`80–200 %`), brillo (`50–150 %`) y reflejo de borde cristal (`0–100 %`):** controla el contraste del wallpaper y el bisel superior luminoso de los paneles.
  - **Imagen/GIF local, ajuste y zoom:** carga PNG, JPEG, WebP o GIF (hasta 3 MiB), activando el modo cristal automáticamente, con selector de ajuste (`Cubrir`, `Sin recortar`, `Original centrado`) y zoom (`100–150 %`) para evitar halos en los bordes al difuminar.
- **Paneles redondeados e interfaz moderna:** activados por defecto (`panelRadius` de 16 px y `panelGap` de 8 px). Cada grupo reúne la barra de pestañas píldora y su contenido en una tarjeta limpia con un único contorno; divisores discretos que solo resaltan al redimensionar.
- Comando **BentoVault: Alternar modo cristal**, al que puedes asignar un atajo.

**Alcance en Linux:** por defecto en modo `wallpaper` aplica un efecto de cristal sobre la imagen/fondo interno dentro de Obsidian porque [Obsidian no admite oficialmente ventanas translúcidas en Linux](https://obsidian.md/help/settings), y [el desenfoque CSS de Electron actúa dentro de la ventana](https://www.electronjs.org/docs/latest/tutorial/custom-window-styles). Si ya usas un compositor con opacidad o desenfoque de ventana (por ejemplo Hyprland o KWin con [Better Blur](https://github.com/taj-ny/kwin-effects-forceblur)), puedes seleccionar **Transparencia nativa de ventana** para retirar el fondo interno sin perder los controles por panel. BentoVault no modifica archivos del escritorio ni del ejecutable de Obsidian.

La imagen se guarda en el `data.json` local del plugin, sin subirse a Internet; si sincronizas tu configuración, ese archivo puede sincronizarse también. Los presets incluyen los porcentajes y la forma de los paneles, pero excluyen la imagen. Cargar un preset o restablecer el aspecto conserva la imagen local; «Fondo inicial» la elimina. Al apagar estilos o descargar el plugin se retiran las clases y el fondo de todas las ventanas registradas. Los ajustes visuales anteriores se conservan al actualizar.

## Cómo funciona
El plugin escribe variables CSS de Obsidian (`--background-primary`, `--interactive-accent`, `--accent-h/s/l`, `--h1-color`…) sobre `<body>`, con prioridad `!important` para imponerse al tema activo y al color de acento de Apariencia. Las reglas fijas para los títulos, los enlaces, las etiquetas y el código están en `styles.css`, porque temas como Blackbird los colorean sin usar variables. Al desactivar el plugin o el interruptor «Estilos activos», se restauran los valores anteriores.

Los campos de fuente vacíos respetan las fuentes que tengas configuradas en Apariencia.

## Datos y privacidad
- En escritorio los ajustes comunes se guardan en `~/.config/bentovault/` con una copia en el `data.json` de cada bóveda; los presets exportados, en la carpeta `presets/` del plugin.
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
- **Aspecto de tablas:** 7 estilos, colores del encabezado, texto, filas alternas y bordes, además del espaciado de celdas. Se aplica en lectura y tablas renderizadas de Vista previa en vivo; el Markdown de modo fuente conserva su representación textual.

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
