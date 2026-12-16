/* IBONARIUM KYIV — quest19.js: КВЕСТ «СЕРЦЕ МІСТА» (батч 19).
   Віктор має обійти 10 визначних місць Києва, щоб «підняти дух міста»:
   радіо 103.1 передає, що кожна відвідана домінанта підсилює сигнал.
   Прогрес у журналі великої карти (TAB/M) — клік по місцю веде GPS-маршрут.
   Нагорода за всі 10: аптечки, тушонка, патрони + підсилювач сигналу. */
IB.QUEST19=(function(){
  const TARGETS=[
    {k:'sophia_cath', n:'СОФІЙСЬКИЙ СОБОР',           hint:'Старе місто, Володимирська'},
    {k:'golden_gate', n:'ЗОЛОТІ ВОРОТА',              hint:'ст. метро ЗОЛОТІ ВОРОТА'},
    {k:'independence',n:'МОНУМЕНТ НЕЗАЛЕЖНОСТІ',      hint:'Майдан — серце міста'},
    {k:'st_andrew',   n:'АНДРІЇВСЬКА ЦЕРКВА',         hint:'верх Андріївського узвозу'},
    {k:'rport',       n:'РІЧНИЙ ПОРТ',                hint:'Поділ, ст. ПОШТОВА'},
    {k:'vokzal',      n:'ЦЕНТРАЛЬНИЙ ВОКАЗАЛ',        hint:'ст. ВОКАЗАЛЬНА'},
    {k:'univ',        n:'ЧЕРВОНИЙ КОРПУС КНУ',        hint:'ст. УНІВЕРСИТЕТ'},
    {k:'mm13',        n:'БАЗА ВВ13 • КПІ',            hint:'КПІ, біля ст. ПОЛІТЕХНІЧНИЙ ІНСТИТУТ'},
    {k:'vdnh',        n:'ВДНГ • ЕКСПОЦЕНТР',          hint:'ст. ВИСТАВКОВИЙ ЦЕНТР'},
    {k:'motherland',  n:'БАТЬКІВЩИНА-МАТИ',           hint:'Печерськ — звідси іде сигнал'},
  ];
  const TOTAL=TARGETS.length;
  let posCache=null,posW=null;
  function state(){const G=IB.G;if(!G)return{};return G.flags.q19||(G.flags.q19={});}
  function progress(){
    const st=state();let r=0;
    for(const t of TARGETS)if(st[t.k])r++;
    return {r,total:TOTAL,fin:r>=TOTAL};
  }
  function positions(){
    if(posCache&&posW===IB.WORLD)return posCache;
    posCache={};posW=IB.WORLD;
    if(!IB.WORLD)return posCache;
    for(const t of TARGETS){
      const lm=IB.WORLD.lms.find(l=>l.key===t.k);
      if(lm)posCache[t.k]={x:lm.x+lm.wT/2,y:lm.y+lm.dT/2};
    }
    return posCache;
  }
  function tick(){
    if(!IB.G||!IB.WORLD||!IB.PL)return;
    if(IB.WORLD.interior||IB.WORLD.metro)return;      /* тільки на вулицях міста */
    const P=progress();
    if(P.fin)return;
    const st=state(),pos=positions();
    for(const t of TARGETS){
      if(st[t.k])continue;
      const q=pos[t.k];if(!q)continue;
      if(IB.dist(IB.PL.x,IB.PL.y,q.x,q.y)<6){
        st[t.k]=1;
        const p2=progress();
        IB.toast('ВИЗНАЧНЕ МІСЦЯ: '+t.n+' — КВЕСТ «СЕРЦЕ МІСТА» ('+p2.r+'/'+TOTAL+')','gold');
        IB.AUDIO.sfx('landmark');
        if(p2.fin){
          IB.banner('КВЕСТ «СЕРЦЕ МІСТА» — ВИКОНАНО! КИЇВ ЧУЄ ТЕБЕ');
          IB.addItem('medkit',2);IB.addItem('stew',2);IB.addItem('ammo',10);IB.addItem('radio_p',1);
          IB.toast('НАГОРОДА: 2×АПТЕЧКА, 2×ТУШОНКА, 10×ПАТРОНИ, ПІДСИЛЮВАЧ СИГНАЛУ','gold');
          IB.AUDIO.sfx('mission');
        }
        return;                                       /* одне місце за раз */
      }
    }
  }
  function journal(){
    const st=state(),pos=positions();
    return TARGETS.map(t=>({
      x:pos[t.k]?pos[t.k].x:0,y:pos[t.k]?pos[t.k].y:0,
      n:'«СЕРЦЕ МІСТА»: '+t.n,done:!!st[t.k],i:t.k,h:t.hint,
    }));
  }
  return {TARGETS,TOTAL,progress,tick,journal,state};
})();
