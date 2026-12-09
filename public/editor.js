(function(){
  'use strict';
  const area=document.getElementById('fileContent');
  const shell=document.getElementById('editor');
  if(!area||!shell||!window.CodeMirror)return;
  const modeFor=name=>{
    const ext=String(name||'').split('.').pop().toLowerCase();
    return ({js:'javascript',mjs:'javascript',cjs:'javascript',jsx:'javascript',ts:'javascript',json:{name:'javascript',json:true},py:'python',html:'htmlmixed',htm:'htmlmixed',xml:'xml',css:'css',scss:'text/x-scss',md:'markdown',yml:'yaml',yaml:'yaml',sh:'shell',txt:'text/plain'})[ext]||'text/plain';
  };
  const editor=CodeMirror.fromTextArea(area,{
    mode:'javascript',theme:'dracula',lineNumbers:true,lineWrapping:false,
    indentUnit:2,tabSize:2,indentWithTabs:false,matchBrackets:true,
    autoCloseBrackets:true,styleActiveLine:true,viewportMargin:20,
    extraKeys:{'Ctrl-S':save,'Cmd-S':save,'Tab':cm=>cm.execCommand('indentMore')}
  });
  function save(){editor.save();const button=document.getElementById('saveFile');if(button)button.click()}
  const observer=new MutationObserver(()=>{
    if(!shell.classList.contains('hidden')){
      const title=document.getElementById('editorName');
      editor.setOption('mode',modeFor(title?title.textContent:''));editor.setValue(area.value||'');editor.refresh();
      setTimeout(()=>editor.focus(),60);
    }
  });
  observer.observe(shell,{attributes:true,attributeFilter:['class']});
  document.getElementById('saveFile')?.addEventListener('click',()=>editor.save(),true);
  document.getElementById('closeEditor')?.addEventListener('click',()=>{editor.save()},true);
  document.addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'&&!shell.classList.contains('hidden')){e.preventDefault();save()}
    if(e.key==='Escape'&&!shell.classList.contains('hidden')){shell.classList.add('hidden')}
  });
  window.KyamzCodeEditor={refresh:()=>editor.refresh(),getValue:()=>editor.getValue()};
})();