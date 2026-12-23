// 換風格：五個頁面互相切換。放在頁面最上面一條細細的列，不浮在內容上。
{
  const S=[['index.html','切叉燒'],['s-carton.html','紙盒'],['s-board.html','價目表'],['s-mat.html','竹蓆'],['s-old.html','老店'],['s-slip.html','點菜單']];
  const here=(location.pathname.split('/').pop()||'index.html');
  const bar=document.createElement('nav');
  bar.setAttribute('aria-label','換風格');
  bar.style.cssText='display:flex;align-items:center;gap:4px;overflow-x:auto;padding:0 max(12px,calc((100vw - 1280px)/2 + 18px));background:#1C1E1C;color:#C9CCC6;font:500 14px/1 "Noto Sans TC",system-ui,sans-serif;letter-spacing:.04em;white-space:nowrap;scrollbar-width:none';
  bar.innerHTML='<span style="flex:none;padding-right:10px">示範・換風格</span>'+S.map(([f,n])=>
    `<a href="${f}" style="flex:none;display:inline-flex;align-items:center;min-height:44px;padding:0 10px;color:${f===here?'#fff':'#C9CCC6'};text-decoration:${f===here?'underline':'none'};text-underline-offset:6px;text-decoration-thickness:2px"${f===here?' aria-current="page"':''}>${n}</a>`).join('');
  document.body.prepend(bar);
  const on=bar.querySelector('[aria-current]');
  if(on)bar.scrollLeft=on.offsetLeft-(bar.clientWidth-on.offsetWidth)/2; // 手機一次放不下，先捲到目前這個風格
}
