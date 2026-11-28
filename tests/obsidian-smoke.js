(async () => {
  if(app.vault.getName()!=='obsidian-integration-test') throw new Error('Esta prueba solo modifica la bóveda aislada obsidian-integration-test.');
  const results=[];
  const errors=[];
  const onError=e=>errors.push(String(e.error||e.reason||e.message));
  window.addEventListener('error',onError);window.addEventListener('unhandledrejection',onError);
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  const assert=(name,condition,detail)=>{results.push({name,pass:!!condition,detail});if(!condition)throw new Error(name+': '+JSON.stringify(detail));};
  try {
    const pl=app.plugins.getPlugin('bentovault');
    assert('Dos módulos activos',pl.integrations.modules.size===2,Array.from(pl.integrations.status));
    const commands=Object.keys(app.commands.commands).filter(id=>id.startsWith('bentovault:'));
    assert('Comandos completos de tablas y código',commands.some(id=>id.includes('tables-format-table'))&&commands.some(id=>id.includes(':code-')),commands);
    const leaf=app.workspace.getLeaf(false);
    await leaf.openFile(app.vault.getAbstractFileByPath('Prueba.md'),{state:{mode:'source',source:true}});
    const editor=leaf.view.editor;
    const original=editor.getValue();
    editor.setValue('|Nombre|Valor|\n|---|---|\n|BentoVault|20|');
    await leaf.view.save();
    await wait(300);
    editor.setCursor({line:0,ch:3});
    app.commands.executeCommandById('bentovault:tables-format-table');
    assert('Formato de tabla real',editor.getValue().includes('| Nombre') && editor.getValue().split('\n').length===3,editor.getValue());
    editor.setValue('| Item | Valor |\n| --- | --- |\n| A | 10 |\n| B | 20 |\n| Total | |\n<!-- TBLFM: @>$2=sum(@I..@-1) -->');
    await leaf.view.save();await wait(300);editor.setCursor({line:2,ch:3});
    app.commands.executeCommandById('bentovault:tables-evaluate-formulas');
    assert('Fórmula de tabla calcula 10 + 20',/Total\s*\|\s*30\s*\|/.test(editor.getValue()),editor.getValue());
    editor.setValue('# Prueba de integración BentoVault\n\n| Proyecto | Estado |\n| --- | --- |\n| VectorIA | Beta |\n| BentoVault | Prueba |\n\n```python\nvalores = [10, 20, 30]\nprint(sum(valores))\n```\n\n```sql\nSELECT nombre FROM proyectos;\n```\n');
    await wait(250);
    await leaf.setViewState({type:'markdown',state:{file:'Prueba.md',mode:'preview'}});
    await wait(1000);
    assert('Bloques de código procesados',leaf.view.containerEl.querySelectorAll('[class*="codeblock-customizer"]').length>0,leaf.view.containerEl.querySelectorAll('[class*="codeblock-customizer"]').length);
    assert('Resaltado Python y SQL preservado',leaf.view.containerEl.querySelectorAll('code .token').length>0,leaf.view.containerEl.querySelectorAll('code .token').length);
    app.setting.open();app.setting.openTabById('bentovault');await wait(100);
    const tab=app.setting.activeTab;
    const details=Array.from(tab.containerEl.querySelectorAll('.bv-integrated-settings'));
    assert('Panel único con dos secciones',details.length===2,details.length);
    for(const d of details){d.open=true;d.dispatchEvent(new Event('toggle'));}
    await wait(300);
    assert('Ajustes completos renderizados',details[0].querySelectorAll('.setting-item').length>=4 && details[1].querySelectorAll('.setting-item').length>100,details.map(d=>d.querySelectorAll('.setting-item').length));
    app.setting.close();
    await pl.integrations.setEnabled('code',false);await wait(200);
    assert('Código se desactiva y limpia estilos',!document.body.classList.contains('codeblock-customizer')&&!document.getElementById('codeblock-customizer-styles'),Array.from(document.body.classList).filter(c=>c.startsWith('codeblock-customizer')));
    await pl.integrations.setEnabled('code',true);await wait(200);
    assert('Código se reactiva',pl.integrations.modules.has('code')&&document.body.classList.contains('codeblock-customizer'));
    await pl.integrations.setEnabled('tables',false);
    assert('Tablas elimina sus comandos',!app.commands.commands['bentovault:tables-format-table']);
    await pl.integrations.setEnabled('tables',true);
    assert('Tablas restaura sus comandos',!!app.commands.commands['bentovault:tables-format-table']);
    assert('Sin errores durante la prueba',errors.length===0,errors);
  } catch(error) { results.push({name:'Error de prueba',pass:false,detail:error.stack}); }
  finally {window.removeEventListener('error',onError);window.removeEventListener('unhandledrejection',onError);}
  return results;
})()
