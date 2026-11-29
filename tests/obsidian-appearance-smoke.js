// Ejecutar en la consola de una bóveda aislada, nunca sobre las notas del usuario.
(async () => {
  if (app.vault.getName() !== 'obsidian-integration-test') throw new Error('Solo se permite la bóveda aislada obsidian-integration-test.');
  const plugin = app.plugins.getPlugin('bentovault');
  if (!plugin) throw new Error('BentoVault no está activo.');
  const saved = {...plugin.settings};
  const results = [];
  const check = (name, pass) => { results.push({name, pass:!!pass}); if (!pass) throw new Error(name); };
  const style = el => getComputedStyle(el);
  const transparent = value => value === 'rgba(0, 0, 0, 0)' || value === 'transparent';
  try {
    Object.assign(plugin.settings, {enabled:true, scope:'both', amoled:true, glass:true, roundedPanels:true, transparency:72});
    plugin.applyStyles();
    const groups = [...document.querySelectorAll('.workspace-tabs:not(.mod-stacked)')].filter(el => el.clientWidth > 0);
    check('Hay grupos visibles de pestañas', groups.length > 0);
    for (const group of groups) {
      const header = group.querySelector('.workspace-tab-header-container');
      const leaf = group.querySelector('.workspace-leaf');
      const rect = group.getBoundingClientRect();
      const parent = group.parentElement.getBoundingClientRect();
      check('Tarjeta contenida en su división', rect.left >= parent.left && rect.right <= parent.right + 1);
      check('Un solo contorno exterior', style(group).borderTopWidth === '1px' && style(header).borderTopWidth === '0px' && style(leaf).borderTopWidth === '0px');
      check('Cabecera y contenido transparentes', transparent(style(header).backgroundColor) && transparent(style(leaf).backgroundColor));
      for (const tab of group.querySelectorAll('.workspace-tab-header-inner')) check('Sin relleno negro dentro de las pestañas', transparent(style(tab).backgroundColor));
    }
    const handle = [...document.querySelectorAll('.workspace-leaf-resize-handle')].find(el => el.clientWidth > 0 && el.clientHeight > 0);
    if (handle) {
      const s = style(handle);
      check('Divisor conserva área de interacción', handle.getBoundingClientRect().width > 0 && s.pointerEvents !== 'none' && s.display !== 'none');
      check('Divisor sin línea permanente', transparent(s.borderRightColor) && transparent(s.borderBottomColor));
    }
    for (const level of [0,100]) {
      plugin.settings.transparency = level; plugin.applyStyles();
      check(`Transparencia ${level} % aplicada al grupo`, style(groups[0]).backgroundColor === (level === 0 ? 'rgb(0, 0, 0)' : 'rgba(0, 0, 0, 0)'));
    }
    plugin.settings.enabled = false; plugin.applyStyles();
    check('Desactivar retira fondo y clases', !document.querySelector('[data-bv-glass-background]') && !document.body.classList.contains('bv-glass'));
    return results;
  } finally {
    plugin.settings = saved; plugin.applyStyles();
  }
})()
