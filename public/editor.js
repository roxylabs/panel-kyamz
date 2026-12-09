(function(){
  'use strict';
  const area=document.getElementById('fileContent');
  const shell=document.getElementById('editor');
  if(!area||!shell)return;

  const modeFor=name=>{
    const ext=String(name||'').split('.').pop().toLowerCase();
    return ({
      js:'javascript',mjs:'javascript',cjs:'javascript',jsx:'javascript',ts:'javascript',
      json:{name:'javascript',json:true},py:'python',html:'htmlmixed',htm:'htmlmixed',
      xml:'xml',svg:'xml',css:'css',scss:'text/x-scss',md:'markdown',yml:'yaml',
      yaml:'yaml',sh:'shell',bash:'shell',env:'shell',txt:'text/plain'
    })[ext]||'text/plain';
  };
  const nameEl=document.getElementById('editorName');
  const actionGroup=shell.querySelector('.editor-head > div');
  const header=shell.querySelector('.editor-head');
  const backdrop=document.createElement('button');
  backdrop.type='button';
  backdrop.className='editor-backdrop hidden';
  backdrop.setAttribute('aria-label','Tutup editor');
  shell.parentNode.insertBefore(backdrop,shell);

  const badge=document.createElement('span');
  badge.className='editor-language';
  badge.textContent='TEXT';
  if(header)header.insertBefore(badge,actionGroup||null);

  const wrapButton=document.createElement('button');
  wrapButton.type='button';wrapButton.className='btn ghost editor-tool';wrapButton.textContent='↩ Wrap';
  wrapButton.setAttribute('aria-pressed','true');
  const fullButton=document.createElement('button');
  fullButton.type='button';fullButton.className='btn ghost editor-tool';fullButton.textContent='⛶ Fullscreen';
  if(actionGroup){actionGroup.insertBefore(wrapButton,actionGroup.firstChild);actionGroup.insertBefore(fullButton,wrapButton.nextSibling);}

  const footer=document.createElement('div');
  footer.className='editor-statusbar';
  footer.innerHTML='<span class="editor-status-left"><i></i> Editor ready</span><span class="editor-status-right"><span data-editor-cursor>Ln 1, Col 1</span><span data-editor-chars>0 chars</span><span data-editor-size>0 B</span></span>';
  shell.appendChild(footer);

  let editor=null;
  const closeEditor=()=>{shell.classList.add('hidden');backdrop.classList.add('hidden');shell.classList.remove('editor-fullscreen');fullButton.textContent='⛶ Fullscreen'};
  backdrop.addEventListener('click',closeEditor);
  function setBadge(name){const mode=modeFor(name);badge.textContent=typeof mode==='object'?'JSON':String(mode).replace('text/plain','PLAIN').toUpperCase();}

  if(window.CodeMirror){
    editor=CodeMirror.fromTextArea(area,{
      mode:'javascript',theme:'dracula',lineNumbers:true,lineWrapping:true,
      indentUnit:2,tabSize:2,indentWithTabs:false,matchBrackets:true,
      autoCloseBrackets:true,styleActiveLine:true,viewportMargin:30,
      extraKeys:{
        'Ctrl-S':save,'Cmd-S':save,
        'Tab':cm=>cm.somethingSelected()?cm.indentSelection('add'):cm.replaceSelection('  ','end')
      }
    });
    editor.on('cursorActivity',updateStatus);
    editor.on('change',updateStatus);
    wrapButton.addEventListener('click',()=>{
      const next=!editor.getOption('lineWrapping');
      editor.setOption('lineWrapping',next);
      wrapButton.classList.toggle('is-active',next);
      wrapButton.setAttribute('aria-pressed',String(next));
    });
    fullButton.addEventListener('click',()=>{
      shell.classList.toggle('editor-fullscreen');
      const active=shell.classList.contains('editor-fullscreen');
      fullButton.textContent=active?'⤢ Restore':'⛶ Fullscreen';
      requestAnimationFrame(()=>editor.refresh());
    });
  }else{
    shell.classList.add('editor-fallback');
    wrapButton.disabled=true;fullButton.disabled=true;
  }

  function updateStatus(){
    const value=editor?editor.getValue():area.value;
    const pos=editor?editor.getCursor():{line:0,ch:0};
    const bytes=new Blob([value]).size;
    footer.querySelector('[data-editor-cursor]').textContent='Ln '+(pos.line+1)+', Col '+(pos.ch+1);
    footer.querySelector('[data-editor-chars]').textContent=value.length.toLocaleString('id-ID')+' chars';
    footer.querySelector('[data-editor-size]').textContent=bytes<1024?bytes+' B':(bytes/1024).toFixed(1)+' KB';
  }
  function syncToTextarea(){if(editor)editor.save();else area.value=area.value;}
  function save(){syncToTextarea();const button=document.getElementById('saveFile');if(button)button.click();}
  function openEditor(){
    if(shell.classList.contains('hidden'))return;
    backdrop.classList.remove('hidden');
    const fileName=nameEl?nameEl.textContent:'';
    setBadge(fileName);
    if(editor){
      editor.setOption('mode',modeFor(fileName));
      editor.setValue(area.value||'');
      editor.refresh();
      setTimeout(()=>editor.focus(),70);
    }else{area.style.display='block';area.focus();}
    updateStatus();
  }

  const observer=new MutationObserver(openEditor);
  observer.observe(shell,{attributes:true,attributeFilter:['class']});
  document.getElementById('saveFile')?.addEventListener('click',syncToTextarea,true);
  document.getElementById('closeEditor')?.addEventListener('click',()=>{syncToTextarea();closeEditor()},true);
  document.addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'&&!shell.classList.contains('hidden')){e.preventDefault();save();}
    if(e.key==='Escape'&&!shell.classList.contains('hidden'))closeEditor();
  });
  window.KyamzCodeEditor={refresh:()=>{if(editor){editor.refresh();setTimeout(()=>editor.refresh(),80)}},getValue:()=>editor?editor.getValue():area.value,setValue:value=>{area.value=String(value??'');if(editor){editor.setValue(area.value);editor.refresh()}},close:closeEditor};
})();