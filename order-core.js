// 掃碼點餐示範：客人點餐頁、老闆接單頁、示範頁共用。
// shortcut: 訂單存在這台裝置的瀏覽器（localStorage）來假裝是後端，只有同一台裝置的分頁互通；
// 真的上線要換成 Cloudflare Workers + D1，下面 check() 的規則搬到伺服器上檢查。
const ZO={
  ORDERS:'zdf-orders-v1', TABLES:'zdf-tables-v1', BLOCKED:'zdf-blocked-v1',
  LAST:'zdf-last-send', MINE:'zdf-mine', PAUSE:'zdf-pause', BOOK:'zdf-book-v1',
  SEATS:['1','2','3','4','5','6','外帶'],
  MAX_QTY:20, MAX_AMT:2000, COOL:30, MAX_OPEN:2,

  get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch{return d}},
  set(k,v){localStorage.setItem(k,JSON.stringify(v))},
  pad:n=>String(n).padStart(2,'0'),
  ymd(d=new Date()){return `${d.getFullYear()}-${ZO.pad(d.getMonth()+1)}-${ZO.pad(d.getDate())}`},
  hm(d=new Date()){return `${ZO.pad(d.getHours())}:${ZO.pad(d.getMinutes())}`},
  money:n=>(n<0?'-$':'$')+Math.abs(n).toLocaleString('en-US'),
  esc:s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),
  seatName:t=>t==='外帶'?'外帶':`${t} 號桌`,

  // 每桌的暗碼印在 QR code 裡，沒有暗碼送不了單
  code(){return Math.random().toString(36).slice(2,8)},
  tables(){
    let t=ZO.get(ZO.TABLES,null);
    if(!t){t={};ZO.SEATS.forEach(s=>t[s]=ZO.code());ZO.set(ZO.TABLES,t)}
    return t;
  },
  rotate(seat){const t=ZO.tables();(seat?[seat]:ZO.SEATS).forEach(s=>t[s]=ZO.code());ZO.set(ZO.TABLES,t)},
  link(seat){return `order.html?t=${encodeURIComponent(seat)}&k=${ZO.tables()[seat]}`},
  orders(){return ZO.get(ZO.ORDERS,[])},
  isOpen:o=>o.st==='new'||o.st==='ok',

  // 送單前的檢查（上線後在伺服器做，客人改網頁也繞不過）。回傳錯誤訊息字串，或整理好的訂單。
  check({seat,key,cart,phone},s){
    if(s.paused) return '店家暫停線上點餐，請到櫃台點。';
    if(!seat||s.tables[seat]!==key) return '這個 QR code 已經失效，請掃桌上的 QR code，或到櫃台點餐。';
    const items=[];
    for(const [id,q] of Object.entries(cart||{})){
      const m=s.menu.find(x=>x.id===id);
      if(!m||!Number.isInteger(q)||q<1) return '餐點資料有誤，請重新整理。';
      items.push({id,n:m.name,p:m.price,q}); // 價錢用店家菜單的，不信客人送來的
    }
    if(!items.length) return '還沒有點餐。';
    const qty=items.reduce((a,i)=>a+i.q,0), amt=items.reduce((a,i)=>a+i.p*i.q,0);
    if(qty>ZO.MAX_QTY||amt>ZO.MAX_AMT) return `一次最多 ${ZO.MAX_QTY} 份、${ZO.money(ZO.MAX_AMT)}，大量訂購請打電話。`;
    const wait=ZO.COOL-Math.floor((s.now-(s.last||0))/1000);
    if(wait>0) return `剛剛才送過單，${wait} 秒後才能再送。`;
    if(seat==='外帶'){
      if(!/^09\d{8}$/.test(phone||'')) return '外帶請留手機號碼（09 開頭共 10 碼）。';
      if(s.blocked.includes(phone)) return '這支電話暫停線上點餐，請到櫃台點。';
      if(s.orders.filter(o=>o.phone===phone&&ZO.isOpen(o)).length>=ZO.MAX_OPEN) return '這支電話還有單沒取，取完再點。';
    }else if(s.orders.filter(o=>o.seat===seat&&ZO.isOpen(o)).length>=ZO.MAX_OPEN){
      return '這桌還有單沒結帳，要加點請找店員。';
    }
    const d=new Date(s.now), day=ZO.ymd(d);
    return {id:s.now+'-'+Math.random().toString(36).slice(2,6), no:s.orders.filter(o=>o.d===day).length+1,
      d:day, t:ZO.hm(d), seat, phone:seat==='外帶'?phone:'', items, qty, amt, st:'new'};
  },
  send(input){
    const orders=ZO.orders(), now=Date.now();
    const r=ZO.check(input,{paused:ZO.get(ZO.PAUSE,false),tables:ZO.tables(),menu:MENU,
      now,last:ZO.get(ZO.LAST,0),blocked:ZO.get(ZO.BLOCKED,[]),orders});
    if(typeof r==='string') return r;
    orders.push(r); ZO.set(ZO.ORDERS,orders); ZO.set(ZO.LAST,now);
    ZO.set(ZO.MINE,[...ZO.get(ZO.MINE,[]),r.id]);
    return r;
  },
  // 老闆改狀態：new 待確認 → ok 製作中 → done 已結帳；void 刪除（假單或取消）
  setState(id,st){
    const orders=ZO.orders(), o=orders.find(x=>x.id===id); if(!o) return;
    o.st=st; ZO.set(ZO.ORDERS,orders);
    if(st==='done'){ // 結帳才記進老闆記帳頁，每份一筆，記帳頁的「賣最好」才算得對
      const book=ZO.get(ZO.BOOK,[]), t=ZO.hm();
      o.items.forEach(i=>{for(let n=0;n<i.q;n++) book.push({id:Date.now()+Math.random(),d:ZO.ymd(),t,k:'in',a:i.p,n:i.n,o:o.id})});
      ZO.set(ZO.BOOK,book);
    }
  }
};

// 自我檢查：送單規則
(()=>{
  const menu=[{id:'a',name:'甲',price:100}], tables={'3':'k','外帶':'x'};
  const s={paused:false,tables,menu,now:1e12,last:0,blocked:['0911222333'],orders:[]};
  const ok=ZO.check({seat:'3',key:'k',cart:{a:2}},s);
  console.assert(ok.amt===200&&ok.no===1&&ok.st==='new','正常送單');
  console.assert(typeof ZO.check({seat:'3',key:'錯',cart:{a:1}},s)==='string','暗碼錯要擋');
  console.assert(typeof ZO.check({seat:'3',key:'k',cart:{a:21}},s)==='string','超過 20 份要擋');
  console.assert(typeof ZO.check({seat:'3',key:'k',cart:{a:1}},{...s,last:s.now-5000})==='string','30 秒內再送要擋');
  console.assert(typeof ZO.check({seat:'外帶',key:'x',cart:{a:1},phone:'0911222333'},s)==='string','黑名單要擋');
  console.assert(typeof ZO.check({seat:'外帶',key:'x',cart:{a:1},phone:'0912345678'},s)==='object','外帶留電話可送');
  console.assert(typeof ZO.check({seat:'3',key:'k',cart:{a:1}},{...s,orders:[{seat:'3',st:'new'},{seat:'3',st:'ok'}]})==='string','同桌 2 張未結要擋');
  console.assert(ZO.check({seat:'3',key:'k',cart:{a:1}},{...s,orders:[{seat:'3',st:'done'},{seat:'3',st:'void'}]}).amt===100,'結帳過的不算');
})();
