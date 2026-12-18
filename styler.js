// 換風格按鈕（三個示範站共用）。目前風格記在網址 ?style=，傳連結給店家時會保留。
// 預設風格寫在各站 <html data-style="..."> 上。
{
  const STYLES=[['box','紙盒'],['sign','招牌'],['cafe','咖啡館'],['tea','茶行'],['chalk','手寫'],['fresh','清新']];
  const html=document.documentElement;
  const q=new URLSearchParams(location.search).get('style');
  if(STYLES.some(([k])=>k===q)) html.dataset.style=q;
  const box=document.createElement('div');
  box.className='styler';box.setAttribute('role','group');box.setAttribute('aria-label','換網站風格');
  box.innerHTML='<b>換風格</b>'+STYLES.map(([k,t])=>`<button type="button" data-s="${k}">${t}</button>`).join('');
  const sync=()=>box.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===html.dataset.style));
  box.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    html.dataset.style=b.dataset.s;sync();
    const u=new URL(location.href);u.searchParams.set('style',b.dataset.s);history.replaceState(null,'',u);
  });
  sync();document.body.prepend(box);
}
