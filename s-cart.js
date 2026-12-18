// 四個 s-*.html 風格頁共用：營業時間、外帶清單（和 index.html 同一套規則）。
// 頁面先把價目表畫好（每個加一份的按鈕是 .add[data-add=第幾項]），再載入這支。
{
const $=id=>document.getElementById(id);
const money=n=>'$'+n;
const DAYS=['日','一','二','三','四','五','六'],SLOTS=[[660,810],[990,1170]];
const fmt=m=>String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const openDay=d=>d!==1;
function status(now){
  const d=now.getDay(),m=now.getHours()*60+now.getMinutes();
  if(openDay(d)) for(const[s,e] of SLOTS) if(m>=s&&m<e) return{open:true,text:'營業中・'+fmt(e)+' 休息'};
  for(let i=0;i<8;i++){
    const dd=(d+i)%7; if(!openDay(dd)) continue;
    for(const[s] of SLOTS) if(i>0||s>m) return{open:false,text:'休息中・'+(i===0?'今天':i===1?'明天':'週'+DAYS[dd])+' '+fmt(s)+' 開門'};
  }
}
console.assert(status(new Date(2026,11,7,12,0)).open===false,'週一應休息');
console.assert(status(new Date(2026,11,13,20,0)).text.includes('週二'),'週日晚上應跳到週二');
// 取餐時間：最近一個營業日，每 15 分鐘一格，至少 20 分鐘後
function pickupOptions(from){
  const out=[];
  for(let i=0;i<7;i++){
    const d=new Date(from);d.setDate(d.getDate()+i);
    if(!openDay(d.getDay()))continue;
    const label=i===0?'今天':i===1?'明天':'週'+DAYS[d.getDay()];
    const minM=i===0?from.getHours()*60+from.getMinutes()+20:0;
    for(const[s,e] of SLOTS) for(let m=s;m<=e-15;m+=15) if(m>=minM) out.push(label+' '+fmt(m));
    if(out.length)break;
  }
  return out;
}
console.assert(pickupOptions(new Date(2026,11,8,12,0))[0]==='今天 12:30','中午 12:00 應從 12:30 起');

const now=new Date(),st=status(now);
if($('status')){$('status').textContent=st.text;$('status').dataset.open=st.open}
document.querySelectorAll('[data-last]').forEach(el=>el.textContent=SLOTS.map(([,e])=>fmt(e-15)).join('、'));
if($('hours'))$('hours').innerHTML=[1,2,3,4,5,6,0].map(d=>
  `<li${d===now.getDay()?' class="today"':''}><span>週${DAYS[d]}${d===now.getDay()?'・今天':''}</span>`+
  (openDay(d)?`<span class="num">${SLOTS.map(([s,e])=>fmt(s)+'–'+fmt(e)).join('、')}</span>`:'<span>公休</span>')+'</li>').join('');

// ── 外帶清單 ──
const qty=MENU.map(()=>0),pick=$('pickup'),toast=$('toast');
pick.innerHTML=pickupOptions(now).map(t=>`<option>${t}</option>`).join('');
function render(){
  let n=0,sum=0;const lines=[];
  document.querySelectorAll('.add[data-add]').forEach(b=>{const q=qty[+b.dataset.add];b.classList.toggle('has',q>0);const t=b.querySelector('.q');if(t)t.textContent=q?'×'+q:'＋'});
  MENU.forEach((m,i)=>{if(qty[i]){n+=qty[i];sum+=qty[i]*m.price;
    lines.push(`<li><span class="ln">${m.name}<span class="num">${money(qty[i]*m.price)}</span></span><span class="qty"><button type="button" data-d="-1" data-i="${i}" aria-label="${m.name}少一份">−</button><output class="num">${qty[i]}</output><button type="button" data-d="1" data-i="${i}" aria-label="${m.name}多一份">＋</button></span></li>`)}});
  $('lines').innerHTML=lines.join('')||'<li class="empty">還沒選，按價目表的 ＋ 加進來</li>';
  $('count').textContent=n+' 份';$('total').textContent=money(sum);
  document.querySelectorAll('.cnt').forEach(c=>{c.hidden=!n;c.textContent=n});
  $('copy').disabled=!n;
  const bar=$('cartbar');if(bar){bar.hidden=!n;$('cbText').textContent=`外帶清單 ${n} 份・${money(sum)}`}
}
const change=(i,d)=>{qty[i]=Math.max(0,Math.min(20,qty[i]+d));render()};
document.addEventListener('click',e=>{
  const a=e.target.closest('[data-add]');
  if(a){const i=+a.dataset.add;change(i,1);toast.textContent=MENU[i].name+' 已加入外帶清單';return}
  const b=e.target.closest('button[data-d]');if(b)change(+b.dataset.i,+b.dataset.d);
});
$('copy').addEventListener('click',async()=>{
  const items=MENU.map((m,i)=>qty[i]?`${m.name} ${qty[i]} 份`:'').filter(Boolean).join('、');
  const text=`珍多福外帶：${items}。取餐時間 ${pick.value}。`;
  try{await navigator.clipboard.writeText(text);toast.textContent='已複製，打電話時照著念就好'}
  catch{toast.textContent=text}
});
render();
}
