// 菜單與價格：網站和老闆記帳頁共用，改價錢只改這裡
// 店內價：店內價目表照片（Google 地圖「菜單」，2026 年 4 月拍攝，與 1 月照片一致）；組合內容參考店家 foodpanda 菜單；照片取自店家 foodpanda 菜單
const MENU=[
  {id:'all',name:'珍多福招牌飯',img:'all',price:135,cat:'燒臘飯',desc:'叉燒、油雞、烤鴨、燒肉、臘味、香腸，一盒全部吃到。'},
  {id:'trio',name:'三寶飯',img:'trio',price:120,cat:'燒臘飯',desc:'叉燒、油雞、烤鴨三樣一起。',said:'油雞皮很滑，叉燒多汁'},
  {id:'pork',name:'燒肉飯',img:'pork',price:100,cat:'燒臘飯',desc:'外皮烤到起泡酥脆，肥瘦一層一層。',said:'脆皮鹹香，肉不柴'},
  {id:'duck',name:'烤鴨飯',img:'duck',price:110,cat:'燒臘飯',desc:'深色亮皮，鹹香裡帶一點甜。'},
  {id:'charsiu',name:'叉燒飯',img:'charsiu',price:95,cat:'燒臘飯',desc:'紅邊蜜汁叉燒，鹹中帶甜。',said:'叉燒 juicy'},
  {id:'chicken',name:'油雞飯',img:'chicken',price:95,cat:'燒臘飯',desc:'皮滑肉嫩，淋一匙醬汁就能配完一碗飯。',said:'油雞的皮很滑'},
  {id:'duo',img:'duo',name:'雙併飯',price:110,cat:'燒臘飯',desc:'挑兩樣燒臘一起配飯。'},
  {id:'lap',img:'lap',name:'臘味飯',price:100,cat:'燒臘飯',desc:'臘腸、臘肉切片，油香下飯。'},
  {id:'sausage',img:'sausage',name:'烤香腸飯',price:80,cat:'燒臘飯',desc:'切片烤香腸，鹹甜古早味。'},
  {id:'leg',img:'leg',name:'油雞腿飯',price:120,cat:'雞腿・鴨腿',desc:'一整隻油雞腿。'},
  {id:'rleg',img:'rleg',name:'烤雞腿飯',price:120,cat:'雞腿・鴨腿',desc:'烤得焦香的雞腿。'},
  {id:'dleg',img:'dleg',name:'烤鴨腿飯',price:130,cat:'雞腿・鴨腿',desc:'一整隻烤鴨腿。'},
  {id:'curry',name:'咖哩雞飯',price:70,cat:'大碗公',desc:'大碗公咖哩雞蓋飯，含滷蛋，不含配菜。'},
  {id:'chop',name:'排骨飯',price:70,cat:'大碗公',desc:'大碗公排骨蓋飯，含滷蛋，不含配菜。'},
  {id:'fish',name:'豆瓣魚飯',price:70,cat:'大碗公',desc:'大碗公豆瓣魚蓋飯，含滷蛋，不含配菜。'},
  {id:'veg',name:'精緻團膳便當',price:75,cat:'便當',desc:'植物肉叉燒、香腸。'},
  {id:'duck4',name:'烤鴨 1/4 隻',price:250,cat:'烤鴨單買',desc:'單買烤鴨，不附飯，適合加菜或全家分著吃。'},
  {id:'duck2',name:'烤鴨半隻',price:450,cat:'烤鴨單買',desc:'單買烤鴨，不附飯，三四個人一起吃剛好。'}
];
