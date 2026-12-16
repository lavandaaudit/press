/* ================================================================
   IBONARIUM KYIV — world.js v3 «ШИРОКИЙ КИЇВ» (карта v4.8, запит гравця:
   «виправляєм карту — робимо ширшою, збільшуємо відстані метро і збільшуємо
   всі райони; дуже щільна забудова — збільш дороги і двори; кпі зроби
   великим районом — корпуси, парк КПІ і зоопарк; великий район КПІ і
   Шулявка; конча-заспа чомусь внизу — виправ її там де вона має бути»).

   • ФІНАЛЬНА СІТКА 2500x2040 тайлів — КАРТА ШИРША (+34% по осі захід-схід)
   • РЕАЛЬНА РЕПРОЄКЦІЯ: 60 тайлів на км, Майдан (30.5239E, 50.4523N) ->
     (1250,950); захід/схід/південь обласних окраїн стиснуті, місто — як на
     географічній карті: КПІ — ВЕЛИКИЙ РАЙОН (кампус + парк КПІ +
     зоопарк), ШУЛЯВКА — ОКРЕМИЙ РАЙОН ЗАХІДНІШЕ (батч 36 «РАЙОН НА МІНІКАРТІ»),
     КОНЧА-ЗАСПА — НА УЗБЕРЕЖЖІ ДНІПРА (y≈1450-1750, не «внизу»)).
   • 10 АДМІНІСТРАТИВНИХ РАЙОНІВ + місцевості — ті самі індекси зон (квести
     і листи працюють без змін), бокси ×1.3-2.0
   • СІТКА КВАРТАЛІВ 26x25 (було 20x19), ВУЛИЦІ 4 тайли, АРТЕРІЇ 4-6 тайлів,
     ДВОРИ ШИРШІ (куртини дерев, лавиці, гойдалки у глибині двору)
   • МЕТРО — 52 станції за реальними координатами входів: відстані між
     станціями відповідають реальним (60 тайл/км), тунелі/депо/пересадки
     перераховані автоматично
   • ДНІПРО за реальними берегами: водосховище з греблею на півночі (y≈123),
     острови Муромець/Труханів/Гідропарк/Долобецький/Жуків, Конча-Заспа на
     своєму березі; Десна, Либідь, Русанівський канал, усі озера на місцях
   • ДОРОГИ: Берестейський пр. → Хрещатик → міст Патона → Броварський пр.,
     Оболонський пр., Велика Васильківська, Харківське шосе, Столичне шосе
     на Конча-Заспу, кільцева, набережні обох берегів
   • ЗАЛІЗНИЦЯ: вокзал → Південний міст → Дарницький вузол → Бровари,
     західна гілка на Святошин → Ірпінь → Бучу, трамвай Пущі-Водиці
   • КПІ: головний корпус (kpi_main), 6 корпусів kpi_block, ПАРК КПІ з
     алейками/фонтаном/квітниками/гойдалками, ЗООПАРК з огорожею і хвірткою,
     база ВВ13 на території кампусу біля ст. Політехнічний інститут
   • ЗАБУДОВА: до 8500 будівель (ліміт гравця), infill і добивка як у v4.7
   ================================================================ */

IB.TER={grass:0,park:1,field:2,sidewalk:3,pave:4,cobble:5,concrete:6,plaza:7,rubble:8,dirt:9,sand:10,rail:11,water:12,road:13,
  rock:14,tunnel:15,track:16,plat:17,
  floorw:18,floort:19,floorc:20,floorr:21};

/* ---- ЗОНИ: 46 районів/місцевостей ---- */
IB.ZONES=[
  {k:'RIV', n:'ДНІПРО', d:0},                                 /* 0 вода */
  {k:'OBO', n:'ОБОЛОНЬ', d:2},                                /* 1 */
  {k:'PVD', n:'ПУЩА-ВОДИЦЯ', d:1},                            /* 2 */
  {k:'KUR', n:'КУРЕНІВКА • ВИНОГРАДАР', d:2},                 /* 3 */
  {k:'POD', n:'ПОДІЛ', d:2},                                  /* 4 */
  {k:'OLD', n:'СТАРЕ МІСТО', d:3},                            /* 5 */
  {k:'MHR', n:'МАЙДАН • ХРЕЩАТИК', d:4},                      /* 6 */
  {k:'PCH', n:'ПЕЧЕРСЬК • ЛИПКИ', d:3},                       /* 7 */
  {k:'LVR', n:'КИЄВО-ПЕЧЕРСЬКА ЛАВРА', d:4},                  /* 8 */
  {k:'HDR', n:'ГІДРОПАРК', d:1},                              /* 9 */
  {k:'ISL', n:'ДНІПРОВСЬКІ ОСТРОВИ', d:1},                    /* 10 */
  {k:'VSK', n:'ЛІВОБЕРЕЖЖЯ • ВОСКРЕСЕНКА', d:2},              /* 11 */
  {k:'RUS', n:'РУСАНІВКА • БЕРЕЗНЯКИ', d:2},                  /* 12 */
  {k:'SOC', n:'СОЦМІСТЕЧКО • ДВРЗ', d:3},                     /* 13 */
  {k:'TR',  n:'ТРОЄЩИНА', d:2},                               /* 14 */
  {k:'VYG', n:'ВИГУРІВЩИНА • ЛІСОВИЙ', d:2},                  /* 15 */
  {k:'BYK', n:'БИКІВНЯ • ДЕСНА', d:1},                        /* 16 */
  {k:'DAR', n:'ДАРНИЦЯ • РЕМБАЗА', d:3},                      /* 17 */
  {k:'PZN', n:'ПОЗНЯКИ • ОСОКОРКИ', d:2},                     /* 18 */
  {k:'HRK', n:'ХАРКІВСЬКИЙ МАСИВ', d:2},                      /* 19 */
  {k:'BRT', n:'БОРТНИЧІ • АЕРАЦІЯ', d:1},                     /* 20 */
  {k:'SOL', n:"СОЛОМ'ЯНКА", d:2},                             /* 21 */
  {k:'CHK', n:'ЧОКОЛІВКА • ЖУЛЯНИ', d:2},                     /* 22 */
  {k:'VID', n:'ВІДРАДНИЙ • СОВКИ', d:1},                      /* 23 */
  {k:'KPI', n:'КПІ • ПОЛІТЕХНІЧНИЙ', d:2},                    /* 24 — кампус + парк + зоопарк (батч 36: розділено з Шулявкою) */
  {k:'NIV', n:'НІВКИ • СИРЕЦЬ', d:2},                         /* 25 */
  {k:'LUK', n:"ЛУК'ЯНІВКА", d:2},                             /* 26 */
  {k:'SVT', n:'СВЯТОШИН', d:2},                               /* 27 */
  {k:'AKD', n:'АКАДЕММІСТЕЧКО • НОВОБІЛИЧІ', d:2},            /* 28 */
  {k:'LIB', n:'ЛИБІДСЬКА', d:2},                              /* 29 */
  {k:'DEM', n:'ДЕМІЇВСЬКА', d:2},                             /* 30 */
  {k:'GOL', n:'ГОЛОСІЇВ', d:2},                               /* 31 */
  {k:'TRM', n:'ТЕРЕМКИ', d:1},                                /* 32 */
  {k:'PIR', n:'ПИРІГІВ • ФЕОФАНІЯ', d:1},                     /* 33 */
  {k:'KZS', n:'КОНЧА-ЗАСПА', d:1},                            /* 34 */
  {k:'KHT', n:'ХОТІВ • ЧАБАНИ • ГАТНЕ', d:1},                 /* 35 */
  {k:'VSH', n:'ВИШНЕВЕ', d:1},                                /* 36 */
  {k:'BRH', n:'БОРЩАГІВКИ • КРЮКІВЩИНА', d:1},                /* 37 */
  {k:'BCH', n:'БУЧА • ІРПІНЬ', d:1},                          /* 38 */
  {k:'GTM', n:'ГОСТОМЕЛЬ • МОЩУН', d:1},                      /* 39 */
  {k:'VRZ', n:'ВОРЗЕЛЬ • МИХАЙЛІВКА', d:1},                   /* 40 */
  {k:'BRV', n:'БРОВАРИ', d:2},                                /* 41 */
  {k:'KNJ', n:'КНЯЖИЧІ • ТРЕБУХІВ', d:1},                     /* 42 */
  {k:'BOR', n:'БОРИСПІЛЬ', d:2},                              /* 43 */
  {k:'PRL', n:'ПРОЛІСКИ • ЩАСЛИВЕ', d:1},                     /* 44 */
  {k:'LSP', n:'ЛІСИ ПЕРЕДМІСТЯ', d:1},                        /* 45 */
  {k:'VYSHG',n:'ВИШГОРОД • ГРЕБЛЯ', d:1},                     /* 46 */
  {k:'LSV', n:'ЛІСОВИЙ МАСИВ', d:2},                          /* 47 */
  {k:'TRP', n:'ТРИПІЛЛЯ • ТЕЦ', d:2},                         /* 48 */
  {k:'SHU', n:'ШУЛЯВКА', d:2},                                /* 49 — батч 36: окремий район (був «ШУЛЯВКА • КПІ») */
];
IB.SEctORS=null;

IB.buildWorld=function(){
  const W=3500,H=2856;
  const ter=new Uint8Array(W*H),vrn=new Uint8Array(W*H),rdm=new Uint8Array(W*H),
        elev=new Uint8Array(W*H), zone=new Uint8Array(W*H), blk=new Uint8Array(W*H),
        brg=new Uint8Array(W*H);
  const idx=(x,y)=>y*W+x, inb=(x,y)=>x>=0&&y>=0&&x<W&&y<H;
  const T=IB.TER;
  const rnd=IB.rnd, ri=IB.ri, hsh=IB.hsh, M=IB.M;
  ter.fill(T.grass);
  for(let i=0;i<W*H;i++){vrn[i]=ri(0,2);}

  /* ================= 1. ГЕОГРАФІЯ: РІЧКИ, ОЗЕРА, ОСТРОВИ ================= */
/* Дніпро v4.8 «ШИРОКИЙ КИЇВ»: береги за реальними довготами Києва (60 тайл/км). */
  const RW=[[-2667,1905],[-1912,1894],[-980,1858],[-234,1816],[140,1876],[419,1858],[699,1828],[885,1805],[979,1744],[1099,1691],[1211,1709],[1305,1736],[1399,1849],[1445,1897],[1483,1929],[1585,1966],[1677,2013],[1771,2061],[1865,2096],[1985,2132],[2079,2127],[2171,2132],[2265,2156],[2359,2204],[2471,2275],[2577,2370],[2633,2472],[2703,2591],[2787,2740],[2899,2890]];
  const RE=[[-2667,2143],[-1912,2204],[-980,2174],[-234,2132],[140,2120],[419,2085],[606,2024],[745,2001],[885,1989],[1007,1977],[1119,1966],[1239,2001],[1351,2043],[1463,2096],[1585,2138],[1677,2174],[1771,2191],[1865,2227],[1985,2281],[2079,2341],[2171,2400],[2265,2460],[2359,2520],[2471,2579],[2577,2663],[2633,2758],[2703,2877],[2787,2958],[2899,3009]];
  function shoreX(pts,y){
    if(y<=pts[0][0])return pts[0][1];
    for(let i=0;i<pts.length-1;i++){
      const a=pts[i],b=pts[i+1];
      if(y<=b[0]){
        const t=(y-a[0])/(b[0]-a[0]);
        return M.round(a[1]+(b[1]-a[1])*t);
      }
    }
    return pts[pts.length-1][1];
  }
  for(let y=0;y<H;y++){
    const a=shoreX(RW,y)-2,b=shoreX(RE,y)+2;
    for(let x=a;x<=b;x++){if(inb(x,y)&&ter[idx(x,y)]!==T.road){ter[idx(x,y)]=T.water;vrn[idx(x,y)]=0;}}
  }
  /* Десна: від північного сходу впадає в Дніпро біля Троєщини */
  const DSX=[[2981,0],[2800,92],[2591,214],[2412,326],[2251,438],[2143,512],[2096,559]];
  function dsPt(y){
    for(let i=0;i<DSX.length-1;i++){
      const a=DSX[i],b=DSX[i+1];
      if(y>=a[1]&&y<=b[1]){
        const t=(y-a[1])/(b[1]-a[1]);
        return M.round(a[0]+(b[0]-a[0])*t);
      }
    }
    return null;
  }
  for(let y=0;y<578;y++){
    const c=dsPt(y);
    if(c==null)continue;
    for(let x=c;x<=c+12;x++){if(inb(x,y)&&ter[idx(x,y)]!==T.water){ter[idx(x,y)]=T.water;vrn[idx(x,y)]=0;}}
  }
  /* гирло Десни — розлив біля злиття з Дніпром */
  for(let y=545;y<=581;y++){
    const c=shoreX(RW,y);
    for(let x=c-6;x<=c+26;x++){if(inb(x,y)&&ter[idx(x,y)]!==T.water){ter[idx(x,y)]=T.water;vrn[idx(x,y)]=0;}}
  }
  /* Либідь — мала річка південного сходу правого берега */
  const LIB0=[[1406,1631],[1548,1677],[1697,1743],[1847,1817],[1995,1865],[2132,1893]];
  for(let i=0;i<LIB0.length-1;i++){
    const a=LIB0[i],b=LIB0[i+1];
    const st=M.max(M.abs(b[0]-a[0]),M.abs(b[1]-a[1]));
    for(let s2=0;s2<=st;s2++){
      const x=M.round(a[0]+(b[0]-a[0])*s2/st),yy=M.round(a[1]+(b[1]-a[1])*s2/st)+M.round(4*M.sin(x*0.05));
      for(let d=0;d<=1;d++){if(inb(x,yy+d)&&ter[idx(x,yy+d)]!==T.water&&ter[idx(x,yy+d)]!==T.road){ter[idx(x,yy+d)]=T.water;vrn[idx(x,yy+d)]=0;}}
    }
  }
  /* Русанівський канал */
  const RUSC=[[2013,1351],[2085,1399],[2156,1427]];
  for(let i=0;i<RUSC.length-1;i++){
    const a=RUSC[i],b=RUSC[i+1];
    const st=M.max(M.abs(b[0]-a[0]),M.abs(b[1]-a[1]));
    for(let s2=0;s2<=st;s2++){
      const x=M.round(a[0]+(b[0]-a[0])*s2/st),yy=M.round(a[1]+(b[1]-a[1])*s2/st);
      for(let d=0;d<3;d++){if(inb(x,yy+d)&&ter[idx(x,yy+d)]!==T.water&&ter[idx(x,yy+d)]!==T.road){ter[idx(x,yy+d)]=T.water;vrn[idx(x,yy+d)]=0;}}
    }
  }
  /* ---- озера ---- */
  function lake(cx,cy,rx,ry,skip){
    for(let y=cy-ry;y<=cy+ry;y++)for(let x=cx-rx;x<=cx+rx;x++){
      if(!inb(x,y))continue;
      const q=((x-cx)/rx)**2+((y-cy)/ry)**2;
      if(q<=1&&(ter[idx(x,y)]===T.grass||ter[idx(x,y)]===T.field)){ter[idx(x,y)]=T.water;vrn[idx(x,y)]=0;}
    }
  }
  const LKS=[[1774,867,28,15],[1805,839,20,11],[1512,997,22,13],[1834,727,17,10],[844,829,14,10],[886,787,14,10],[928,745,14,10],[970,703,14,10],[1000,997,14,10],[624,1231,25,13],[1406,1501,17,10],[1638,1705,31,14],[2096,1175,25,13],[2103,1044,20,10],[2513,1519,36,18],[2299,1677,22,11],[2370,1697,17,10],[2407,1733,17,10],[2454,1761,17,10],[2167,792,17,10],[2204,829,17,10],[1607,1743,22,11],[1399,1677,20,10],[2239,671,17,8],[1887,186,34,17]];
  for(const lk of LKS)lake(lk[0],lk[1],lk[2],lk[3]);
  /* Бортницька станція аерації — поле ставків */
  for(let yy=2079;yy<=2188;yy+=16)for(let xx=2370;xx<=2465;xx+=20)lake(xx,yy,11,8);
  /* ---- острови ---- */
  function island(cx,cy,rx,ry,kind,sandQ){
    for(let y=cy-ry;y<=cy+ry;y++)for(let x=cx-rx;x<=cx+rx;x++){
      if(!inb(x,y))continue;
      const q=((x-cx)/rx)**2+((y-cy)/ry)**2;
      if(q<=1&&ter[idx(x,y)]===T.water){ter[idx(x,y)]=q>sandQ?T.sand:kind;vrn[idx(x,y)]=ri(0,2);}
    }
  }
  island(1870,559,101,231,T.grass,0.75);
  island(1863,997,87,182,T.grass,0.8);
  island(2013,1607,73,81,T.grass,0.72);
  island(2167,1771,64,147,T.grass,0.8);
  island(2304,2237,73,123,T.grass,0.78);
  /* Рибальський півострів — у руслі навпроти Липок */
  for(let y=988;y<=1165;y++)for(let x=1638;x<=1847;x++){
    if(inb(x,y)&&ter[idx(x,y)]===T.water){ter[idx(x,y)]=T.grass;vrn[idx(x,y)]=ri(0,2);}
  }
  for(let y=988;y<=960;y++)for(let x=1638;x<=1757;x++){
    if(inb(x,y)&&ter[idx(x,y)]===T.water){ter[idx(x,y)]=T.grass;vrn[idx(x,y)]=ri(0,2);}
  }
  /* ---- пагорби (правий берег високий) ---- */
  function hill(x0,y0,x1,y1,e){
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(inb(x,y)&&ter[idx(x,y)]!==T.water)elev[idx(x,y)]=M.max(elev[idx(x,y)],e);}
  }
  hill(1596,1091,1786,1239,1);
  hill(1638,1165,1798,1305,2);
  hill(1697,1239,1876,1399,2);
  hill(1726,1333,1894,1473,3);
  hill(1786,1399,1995,1557,3);
  hill(1876,1539,2037,1677,2);
  hill(1369,1491,1667,1725,1);
  hill(1488,1911,1726,2191,1);
  hill(1876,2051,2114,2377,2);
  hill(714,1072,952,1259,1);
/* ================= 2. ДОРОГИ ================= */
  function R(x,y,t,force){
    if(!inb(x,y))return;
    const i=idx(x,y);
    if(!force&&ter[i]===T.water)return;
    ter[i]=t;vrn[i]=0;
  }
  function VR(x0,x1,y0,y1,t,f){for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)R(x,y,t,f);}
  function HR(y0,y1,x0,x1,t,f){for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)R(x,y,t,f);}
  function RD(x0,y0,x1,y1,w,t,f){   /* дорога-діагональ (траса) */
    const st=M.max(M.abs(x1-x0),M.abs(y1-y0));
    for(let i=0;i<=st;i++){
      const x=M.round(x0+(x1-x0)*i/st),y=M.round(y0+(y1-y0)*i/st);
      for(let a=0;a<w;a++)for(let b=0;b<w;b++)R(x+a,y+b,t,f);
    }
  }
  const rd=T.road, pv=T.pave, cob=T.cobble, drt=T.dirt, sw=T.sidewalk;
  /* Берестейський проспект: Святошин → КПІ → Бесарабка */
  RD(904,1221,1060,1233,6,rd,true);
  RD(1060,1233,1190,1252,6,rd,true);
  RD(1190,1252,1289,1287,6,rd,true);
  RD(1289,1287,1396,1295,6,rd,true);
  RD(1396,1295,1548,1329,6,rd,true);
  RD(1548,1329,1558,1337,6,rd,true);
  /* Хрещатик — парадна магістраль: Бесарабка → Майдан → Європейська */
  RD(1558,1337,1655,1361,5,rd,true);
  RD(1655,1361,1747,1382,5,rd,true);
  RD(1747,1382,1782,1316,5,rd,true);
  /* Європейська → Володимирський спуск */
  RD(1782,1316,1774,1259,4,pv,true);
  RD(1774,1259,1733,1183,4,pv,true);
  /* Володимирська: Золоті ворота → Софія → Поділ */
  RD(1701,1393,1705,1313,4,cob,true);
  RD(1705,1313,1691,1221,4,cob,true);
  RD(1691,1221,1697,1183,4,cob,true);
  /* Велика Васильківська → Палац Україна → Деміївська → ВДНГ */
  RD(1558,1337,1621,1466,5,rd,true);
  RD(1621,1466,1649,1585,5,rd,true);
  RD(1649,1585,1656,1683,5,rd,true);
  RD(1656,1683,1610,1784,5,rd,true);
  RD(1610,1784,1541,1806,5,rd,true);
  RD(1541,1806,1456,1879,5,rd,true);
  /* Васильківська → Іподром → Теремки */
  RD(1456,1879,1467,1946,4,rd,true);
  RD(1467,1946,1539,2031,4,rd,true);
  /* Оболонський проспект */
  RD(1613,725,1604,826,5,rd,true);
  RD(1604,826,1603,892,5,rd,true);
  RD(1603,892,1586,977,5,rd,true);
  RD(1586,977,1565,1053,5,rd,true);
  RD(1565,1053,1548,1109,5,rd,true);
  /* Броварський проспект: від мосту Патона на північний схід */
  RD(2072,1504,2174,1445,5,rd,true);
  RD(2174,1445,2264,1389,5,rd,true);
  RD(2264,1389,2352,1351,5,rd,true);
  RD(2352,1351,2502,1287,5,rd,true);
  RD(2502,1287,2681,1211,5,rd,true);
  RD(2681,1211,2919,1119,5,rd,true);
  RD(2919,1119,3044,979,5,rd,true);
  RD(3044,979,3137,904,5,rd,true);
  RD(3137,904,3221,811,5,rd,true);
  /* Харківське шосе: від мосту Патона на південний схід */
  RD(2072,1504,2204,1631,5,rd,true);
  RD(2204,1631,2293,1743,5,rd,true);
  RD(2293,1743,2412,1865,5,rd,true);
  RD(2412,1865,2531,1985,5,rd,true);
  RD(2531,1985,2650,2079,5,rd,true);
  RD(2650,2079,2800,2143,5,rd,true);
  /* Житомирське шосе: Святошин → Ірпінь */
  RD(904,1221,773,1165,4,rd,true);
  RD(773,1165,654,1091,4,rd,true);
  RD(654,1091,475,979,4,rd,true);
  RD(475,979,371,885,4,rd,true);
  /* Ірпінь → Буча */
  RD(371,885,297,839,3,rd,true);
  RD(297,839,237,811,3,rd,true);
  RD(237,811,223,680,3,rd,true);
  /* Гостомель дорога */
  RD(237,512,302,466,3,drt,true);
  RD(302,466,386,466,3,drt,true);
  /* Буча дорога */
  RD(223,680,237,512,3,rd,true);
  /* Столичне шосе → Корчевате → Конча-Заспа */
  RD(1459,1977,1578,2079,4,rd,true);
  RD(1578,2079,1697,2143,4,rd,true);
  RD(1697,2143,1816,2191,4,rd,true);
  RD(1816,2191,1918,2209,4,rd,true);
  RD(1918,2209,2024,2227,4,rd,true);
  RD(2024,2227,2120,2237,4,rd,true);
  /* Хотів • Чабани */
  RD(1250,2377,1131,2423,3,drt,true);
  RD(1131,2423,1012,2471,3,drt,true);
  /* Кільцева захід */
  RD(714,1539,683,1259,4,rd,true);
  RD(683,1259,654,979,4,rd,true);
  RD(654,979,624,699,4,rd,true);
  RD(624,699,595,326,4,rd,true);
  /* Кільцева південь → Столичне */
  RD(624,2517,773,2545,4,rd,true);
  RD(773,2545,952,2535,4,rd,true);
  RD(952,2535,1190,2471,4,rd,true);
  RD(1190,2471,1429,2415,4,rd,true);
  RD(1429,2415,1607,2377,4,rd,true);
  /* Антоновича → Відрадний */
  RD(1429,1631,1369,1677,3,rd,true);
  RD(1369,1677,1309,1725,3,rd,true);
  /* Сирецька/Дорогожицька */
  RD(1198,998,1309,1072,3,rd,true);
  RD(1309,1072,1429,1147,3,rd,true);
  RD(1429,1147,1530,1203,3,rd,true);
  /* Політехнічна вулиця */
  RD(1289,1298,1309,1351,3,rd,true);
  RD(1309,1351,1327,1407,3,rd,true);
  /* Воскресенський проспект (лівий берег) */
  RD(2143,745,2204,885,4,rd,true);
  RD(2204,885,2251,1025,4,rd,true);
  RD(2251,1025,2275,1165,4,rd,true);
  /* Бортницька вулиця */
  RD(2323,2191,2442,2191,3,drt,true);
  RD(2442,2191,2561,2191,3,drt,true);
  /* Дарницька вулиця */
  RD(2323,1445,2442,1399,3,rd,true);
  RD(2442,1399,2561,1351,3,rd,true);
  /* Пухівка • Десна */
  RD(2442,699,2561,606,3,drt,true);
  RD(2561,606,2681,512,3,drt,true);
  /* Княжичі • Требухів */
  RD(3252,885,3294,1072,3,rd,true);
  RD(3294,1072,3336,1259,3,rd,true);
  RD(3336,1259,3378,1445,3,rd,true);
  /* Бориспільська траса */
  RD(2800,2143,3002,2377,4,rd,true);
  RD(3002,2377,3128,2471,4,rd,true);
  RD(3128,2471,3210,2331,4,rd,true);
  RD(3210,2331,3294,2191,4,rd,true);
  /* Трипілля ТЕЦ під'їзд */
  RD(2143,2423,2264,2517,3,drt,true);
  RD(2264,2517,2383,2569,3,drt,true);
  /* Вишгород дорога */
  RD(1667,512,1726,326,3,rd,true);
  RD(1726,326,1786,186,3,rd,true);
  /* Пірнів дорога */
  RD(1757,186,1847,140,3,drt,true);
  RD(1847,140,1905,120,3,drt,true);
  /* Лісовий масив дорога */
  RD(2352,1165,2442,1165,3,rd,true);
  RD(2442,1165,2531,1165,3,rd,true);
  /* Видубицькі вулиці */
  RD(2001,1730,2055,1677,3,rd,true);
  RD(2055,1677,2085,1631,3,rd,true);
  /* Грушевського → міст Патона */
  RD(1782,1316,1816,1399,3,rd,true);
  RD(1816,1399,1858,1463,3,rd,true);
  /* Патона → Броварський */
  RD(2072,1504,2143,1445,3,rd,true);
  /* Дніпро-ст → Метроміст */
  RD(1884,1445,1935,1557,3,rd,true);
  /* Вишневе • Крюківщина */
  RD(683,1539,773,1631,3,rd,true);
  RD(773,1631,833,1771,3,rd,true);
  RD(833,1771,892,1865,3,rd,true);
  /* Вишневе дорога */
  RD(654,1817,773,1865,3,rd,true);
  RD(773,1865,892,1883,3,rd,true);
  /* Проліски • Щасливе */
  RD(3440,2191,3419,2051,3,drt,true);
  RD(3419,2051,3451,1911,3,drt,true);
  /* ---- Набережне шосе правого берега (вздовж Дніпра) ---- */
  for(let y=326;y<=2377;y++){
    const ex=shoreX(RW,y)-3;
    if(y>=1127&&y>1239)continue;               /* розрив біля Труханового мосту */
    if(y>=1239&&y<=1249)continue;             /* розрив біля Річкового порту */
    for(let a=0;a<2;a++)R(ex-a,y,rd,true);
  }
  /* ---- Дніпровська набережна лівого берега ---- */
  for(let y=419;y<=2265;y++){
    const ex=shoreX(RE,y)+3;
    if(y>=1165&&y>1305)continue;
    for(let a=0;a<2;a++)R(ex+a,y,rd,true);
  }
  /* Труханів острів — дорога вздовж острова */
  for(let y=839;y<=1165;y++){const c=shoreX(RW,y)+4;for(let a=0;a<2;a++)R(c+a,y,rd);}
  /* Пуща-Водицький трамвай + дорога */
  for(let y=745;y<=1165;y++){const tx=1071+M.round(10*M.sin(y*0.02));R(tx,y,T.rail);R(tx+1,y,T.rail);}
  VR(1060,1071,745,979,drt);HR(904,904,1012,1131,drt);
/* ================= 3. ЗАЛІЗНИЦЯ ================= */
  /* магістраль: вокзал → Святошин → Ірпінь → Буча */
  RD(1533,1352,1399,1323,1,T.rail,true);
  RD(1399,1323,1250,1277,1,T.rail,true);
  RD(1250,1277,1100,1221,1,T.rail,true);
  RD(1100,1221,952,1165,1,T.rail,true);
  RD(952,1165,773,1053,1,T.rail,true);
  RD(773,1053,595,885,1,T.rail,true);
  RD(595,885,386,699,1,T.rail,true);
  RD(386,699,237,606,1,T.rail,true);
  RD(237,606,178,494,1,T.rail,true);
  /* вокзал → Південний міст → Дарниця → Бровари */
  RD(1533,1352,1578,1491,1,T.rail,true);
  RD(1578,1491,1607,1585,1,T.rail,true);
  RD(1607,1585,1697,1697,1,T.rail,true);
  RD(1697,1697,1786,1771,1,T.rail,true);
  RD(1786,1771,1894,1771,1,T.rail,true);
  RD(1894,1771,1995,1743,1,T.rail,true);
  RD(1995,1743,2085,1677,1,T.rail,true);
  RD(2085,1677,2204,1585,1,T.rail,true);
  RD(2204,1585,2323,1539,1,T.rail,true);
  RD(2323,1539,2442,1445,1,T.rail,true);
  RD(2442,1445,2561,1351,1,T.rail,true);
  RD(2561,1351,2740,1259,1,T.rail,true);
  RD(2740,1259,2919,1165,1,T.rail,true);
  RD(2919,1165,3002,979,1,T.rail,true);
  RD(3002,979,3086,792,1,T.rail,true);
  RD(3086,792,3149,699,1,T.rail,true);
  /* Дарницький залізничний вузол — сортувальна станція */
  HR(1417,1431,2412,2650,T.rail);HR(1351,1365,2412,2650,T.rail);VR(2440,2443,1417,1365,T.rail);
/* ================= 4. МОСТИ ================= */
  const BRIDGES=[[801,"ПІВНІЧНИЙ МІСТ"],[969,"ПОДІЛЬСЬКО-ВОСКРЕСЕНСЬКИЙ МІСТ"],[1504,"МІСТ ПАТОНА"],[1733,"ПІВДЕННИЙ МІСТ"]];
  for(const[by,name]of BRIDGES){
    const c=shoreX(RW,by),e=shoreX(RE,by);
    for(let x=c-8;x<=e+8;x++){
      for(let d=0;d<4;d++){
        const i=idx(x,by+d);if(!inb(x,by+d))continue;
        ter[i]=T.road;brg[i]=1;vrn[i]=0;blk[i]=0;
      }
    }
  }
  /* Метроміст М1: Дніпро → Гідропарк (діагональ) */
  (function(){
    const a=[1884,1445],b=[2047,1644];
    const st=M.max(M.abs(b[0]-a[0]),M.abs(b[1]-a[1]));
    for(let i=0;i<=st;i++){
      const x=M.round(a[0]+(b[0]-a[0])*i/st),y=M.round(a[1]+(b[1]-a[1])*i/st);
      for(let d=0;d<3;d++){
        const i2=idx(x,y+d);if(!inb(x,y+d))continue;
        if(ter[i2]===T.water||brg[i2]===1){ter[i2]=T.road;brg[i2]=1;vrn[i2]=0;blk[i2]=0;}
      }
    }
  })();
  /* Деснянський міст: Троєщина → за Десну */
  (function(){
    const by=951;
    const a=shoreX(RW,by)+30,e=shoreX(RE,by)+90;
    for(let x=2264;x<=2800;x++){
      for(let d=0;d<3;d++){
        const i=idx(x,by+d);if(!inb(x,by+d))continue;
        ter[i]=T.road;brg[i]=1;vrn[i]=0;blk[i]=0;
      }
    }
  })();
  /* Труханів міст: Поділ → Труханів */
  (function(){
    const by=1141;
    const a=shoreX(RW,by)-6,e=shoreX(RW,by)+60;
    for(let x=a;x<=e;x++){
      for(let d=0;d<3;d++){
        const i=idx(x,by+d);if(!inb(x,by+d))continue;
        ter[i]=T.road;brg[i]=1;vrn[i]=0;blk[i]=0;
      }
    }
  })();
  /* мости через озера + технічний канал Трипільської ТЕЦ */
  const LBRIDGES=[[1742,1583,1631],[1197,981,1017],[478,1581,1617],[132,1329,1367],[1084,1775,1815]];
  for(const[by,bx0,bx1]of LBRIDGES){
    for(let x=bx0;x<=bx1;x++){
      for(let d=0;d<3;d++){
        const i=idx(x,by+d);if(!inb(x,by+d))continue;
        ter[i]=T.road;brg[i]=1;vrn[i]=0;blk[i]=0;
      }
    }
  }
  /* під'їзна дорога на Трипілля від Конча-Заспи */
  RD(2120,2265,2240,2429,2,rd);
  /* технічний канал ТЕЦ: від Дніпра до машинного залу */
  for(let x=2246;x<=2296;x++){
    for(let d=0;d<3;d++){
      const i=idx(x,2446+d);if(!inb(x,2446+d))continue;
      ter[i]=T.water;vrn[i]=0;blk[i]=2;
    }
  }
/* ================= 5. ТРОТУАРИ/ПЛЯЖІ ================= */
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
    const i=idx(x,y);
    if(ter[i]!==T.grass&&ter[i]!==T.field)continue;
    if(blk[i])continue;
    let near=false;
    for(const[ddx,ddy]of[[1,0],[-1,0],[0,1],[0,-1]]){if(inb(x+ddx,y+ddy)&&ter[idx(x+ddx,y+ddy)]===T.road)near=true;}
    if(near&&hsh(x,y,77)<0.9)ter[i]=T.sidewalk;
  }
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
    if(ter[idx(x,y)]!==T.grass)continue;
    for(const[ddx,ddy]of[[1,0],[-1,0],[0,1],[0,-1]]){
      if(inb(x+ddx,y+ddy)&&ter[idx(x+ddx,y+ddy)]===T.water){if(hsh(x,y,55)<0.55)ter[idx(x,y)]=T.sand;break;}
    }
  }
/* ================= 6. ВИШГОРОДСЬКА ГРЕБЛЯ ================= */
  (function(){
    const by=158;
    const c=shoreX(RW,by)-8,e=shoreX(RE,by)+8;
    for(let x=c;x<=e;x++){
      for(let d=0;d<4;d++){
        const i=idx(x,by+d);if(!inb(x,by+d))continue;
        ter[i]=T.road;brg[i]=1;vrn[i]=0;blk[i]=0;
      }
    }
    /* ГЕС: бетонні корпуси біля греблі */
    for(let y=by-12;y<=by+6;y++)for(let x=c-16;x<=c-4;x++){if(inb(x,y)&&ter[idx(x,y)]!==T.road){ter[idx(x,y)]=T.concrete;vrn[idx(x,y)]=0;}}
  })();
/* ================= 7. ЗОНИ ================= */
  const ISL=[[1870,559,101,231],[1863,997,87,182],[2013,1607,73,81],[2167,1771,64,147],[2304,2237,73,123]];
  function zoneAt(x,y){
    if(ter[idx(x,y)]===T.water){
      /* острови */
      if(x>=ISL[0][0]-ISL[0][2]&&x<=ISL[0][0]+ISL[0][2]&&y>=ISL[0][1]-ISL[0][3]&&y<=ISL[0][1]+ISL[0][3])return 10;
      if(x>=ISL[1][0]-ISL[1][2]&&x<=ISL[1][0]+ISL[1][2]&&y>=ISL[1][1]-ISL[1][3]&&y<=ISL[1][1]+ISL[1][3])return 10;
      if(x>=ISL[2][0]-ISL[2][2]&&x<=ISL[2][0]+ISL[2][2]&&y>=ISL[2][1]-ISL[2][3]&&y<=ISL[2][1]+ISL[2][3])return 9;
      if(x>=ISL[3][0]-ISL[3][2]&&x<=ISL[3][0]+ISL[3][2]&&y>=ISL[3][1]-ISL[3][3]&&y<=ISL[3][1]+ISL[3][3])return 10;
      if(x>=ISL[4][0]-ISL[4][2]&&x<=ISL[4][0]+ISL[4][2]&&y>=ISL[4][1]-ISL[4][3]&&y<=ISL[4][1]+ISL[4][3])return 10;
      if(x>=LKS[24][0]-LKS[24][2]&&x<=LKS[24][0]+LKS[24][2]&&y>=LKS[24][1]-LKS[24][3]&&y<=LKS[24][1]+LKS[24][3])return 46;
      if(x>=LKS[21][0]-LKS[21][2]&&x<=LKS[21][0]+LKS[21][2]&&y>=LKS[21][1]-LKS[21][3]&&y<=LKS[21][1]+LKS[21][3])return 31;
      if(x>=LKS[22][0]-LKS[22][2]&&x<=LKS[22][0]+LKS[22][2]&&y>=LKS[22][1]-LKS[22][3]&&y<=LKS[22][1]+LKS[22][3])return 23;
      if(x>=LKS[23][0]-LKS[23][2]&&x<=LKS[23][0]+LKS[23][2]&&y>=LKS[23][1]-LKS[23][3]&&y<=LKS[23][1]+LKS[23][3])return 15;
      if(x>=LKS[14][0]-LKS[14][2]&&x<=LKS[14][0]+LKS[14][2]&&y>=LKS[14][1]-LKS[14][3]&&y<=LKS[14][1]+LKS[14][3])return 18;
      return 0;
    }
    if(x>=1935&&x<2092&&y>=1520&&y<1694)return 9;   /* Гідропарк */
    if(x>=1764&&x<1977&&y>=322&&y<795)return 10;   /* острів */
    if(x>=1771&&x<1956&&y>=809&&y<1184)return 10;   /* острів */
    if(x>=2097&&x<2237&&y>=1618&&y<1924)return 10;   /* острів */
    if(x>=2226&&x<2383&&y>=2108&&y<2366)return 10;   /* острів */
    if(x>=1638&&x<1847&&y>=988&&y<1165)return 10;   /* Рибальський півострів */
    if(x>=1894&&x<2174&&y>=1473&&y<1761)return 9;   /* ГІДРОПАРК • Венеціанський острів */
    if(x>=1876&&x<2108&&y>=2023&&y<2451)return 34;   /* КОНЧА-ЗАСПА — узбережжя Дніпра (виправлено: не внизу) */
    if(x>=1350&&x<1585&&y>=1183&&y<1462)return 24;   /* КПІ • ПОЛІТЕХНІЧНИЙ — кампус + парк КПІ + зоопарк + гуртожитки (батч 36: розділено з Шулявкою) */
    if(x>=1203&&x<1350&&y>=1183&&y<1501)return 49;   /* ШУЛЯВКА — окремий район західніше кампусу (батч 36) */
    if(x>=2114&&x<2275&&y>=2331&&y<2625)return 48;   /* ТРИПІЛЛЯ • ТЕЦ */
    if(x>=1847&&x<2024&&y>=1483&&y<1789)return 8;   /* Лавра */
    if(x>=1679&&x<1834&&y>=1305&&y<1435)return 6;   /* Майдан • Хрещатик */
    if(x>=1477&&x<1620&&y>=1091&&y<1389)return 26;   /* Лук'янівка */
    if(x>=1607&&x<1823&&y>=1091&&y<1333)return 4;   /* Поділ */
    if(x>=1583&&x<1810&&y>=1239&&y<1483)return 5;   /* Старе місто */
    if(x>=1750&&x<2024&&y>=1277&&y<1539)return 7;   /* Печерськ • Липки */
    if(x>=1607&&x<1763&&y>=1435&&y<1725)return 29;   /* Либідська */
    if(x>=1578&&x<1733&&y>=1621&&y<1977)return 30;   /* Деміївська */
    if(x>=1446&&x<1792&&y>=1761&&y<2163)return 31;   /* Голосіїв */
    if(x>=1387&&x<1733&&y>=1901&&y<2163)return 32;   /* Теремки */
    if(x>=1238&&x<1560&&y>=2031&&y<2489)return 33;   /* Пирогів • Феофанія */
    if(x>=1357&&x<1702&&y>=1295&&y<1585)return 21;   /* Солом'янка */
    if(x>=1119&&x<1429&&y>=1473&&y<1893)return 22;   /* Чоколівка • Жуляни */
    if(x>=1429&&x<1679&&y>=1473&&y<1893)return 23;   /* Відрадний • Совки */
    if(x>=1942&&x<2180&&y>=1175&&y<1407)return 12;   /* Русанівка • Березняки */
    if(x>=1876&&x<2311&&y>=1081&&y<1379)return 11;   /* Воскресенка */
    if(x>=1953&&x<2335&&y>=960&&y<1249)return 15;   /* Вигурівщина */
    if(x>=1918&&x<2430&&y>=624&&y<1119)return 14;   /* Троєщина */
    if(x>=2143&&x<2608&&y>=1109&&y<1473)return 13;   /* Соцмістечко • ДВРЗ */
    if(x>=2156&&x<2573&&y>=1417&&y<1893)return 19;   /* Харківський масив */
    if(x>=2096&&x<2513&&y>=1603&&y<2079)return 18;   /* Позняки • Осокорки */
    if(x>=2472&&x<2710&&y>=1837&&y<2331)return 20;   /* Бортничі */
    if(x>=2043&&x<2549&&y>=1389&&y<1837)return 17;   /* Дарниця */
    if(x>=2293&&x<2729&&y>=960&&y<1323)return 47;   /* Лісовий масив */
    if(x>=910&&x<1470&&y>=885&&y<1389)return 25;   /* Нівки • Сирець */
    if(x>=851&&x<1292&&y>=1109&&y<1455)return 27;   /* Святошин */
    if(x>=672&&x<1172&&y>=960&&y<1511)return 28;   /* Академмістечко */
    if(x>=731&&x<1322&&y>=1519&&y<2209)return 37;   /* Борщагівки */
    if(x>=582&&x<994&&y>=1659&&y<2069)return 36;   /* Вишневе */
    if(x>=1000&&x<1441&&y>=2125&&y<2569)return 35;   /* Хотів • Чабани */
    if(x>=1501&&x<1805&&y>=624&&y<1203)return 1;   /* Оболонь */
    if(x>=1208&&x<1655&&y>=867&&y<1221)return 3;   /* Куренівка • Виноградар */
    if(x>=743&&x<1179&&y>=540&&y<932)return 2;   /* Пуща-Водиця */
    if(x>=1638&&x<1977&&y>=0&&y<531)return 46;   /* Вишгород • Гребля */
    if(x>=3137&&x<3346&&y>=680&&y<1183)return 41;   /* Бровари */
    if(x>=2370&&x<2919&&y>=680&&y<1463)return 16;   /* Биківня • Десна */
    if(x>=3284&&x<3472&&y>=1837&&y<2569)return 43;   /* Бориспіль */
    if(x>=3248&&x<3451&&y>=960&&y<1557)return 42;   /* Княжичі • Требухів */
    if(x>=3388&&x<3499&&y>=1837&&y<2209)return 44;   /* Проліски • Щасливе */
    if(x<252&&y>=186&&y<699)return 40;   /* Ворзель • Михайлівка */
    if(x<416&&y>=186&&y<792)return 39;   /* Гостомель • Мощун */
    if(x<416&&y>=699&&y<1165)return 38;   /* Буча • Ірпінь */
    if(x>=2919&&y>=2625&&y<2331)return 45;   /* ліс пд-схід */
    return 45;   /* ліси передмістя */
  }
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)zone[idx(x,y)]=zoneAt(x,y);
  /* ---- масиви колізій ---- */
  for(let i=0;i<W*H;i++){if(ter[i]===T.water)blk[i]=2;}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(x<2||y<2||x>=W-2||y>=H-2)blk[idx(x,y)]=4;}
  /* ---- road mask ---- */
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    if(ter[idx(x,y)]!==T.road)continue;
    let m=0;
    const isr=(x,y)=>inb(x,y)&&(ter[idx(x,y)]===T.road);
    if(isr(x,y-1))m|=1; if(isr(x+1,y))m|=2; if(isr(x,y+1))m|=4; if(isr(x-1,y))m|=8;
    rdm[idx(x,y)]=m;
  }
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const i=idx(x,y);
    if(rdm[i]!==15)continue;
    const n15=(dx,dy)=>inb(x+dx,y+dy)&&rdm[idx(x+dx,y+dy)]===15;
    if(n15(0,-1)||n15(0,1)||n15(-1,0)||n15(1,0))rdm[i]=16;
  }
/* ================= 8. ЛОКАЦІЇ-ДОМІНАНТИ ================= */
  /* футпринти = РОЗМІРИ ×2 фінального світу (як у landmarks_png MAP ×2) */
  const LMS=[
    ['sophia_cath',1705,1313],
    ['sophia_bell',1711,1324],
    ['golden_gate',1701,1393],
    ['mykh_zol',1740,1298],
    ['volodymyr_cath',1642,1415],
    ['opera',1680,1368],
    ['independence',1747,1382],
    ['lachida',1743,1368],
    ['besarab',1558,1337],
    ['askoldova',1875,1371],
    ['pamiatnyk_kh',1795,1326],
    ['gostyny',1729,1215],
    ['samson',1701,1200],
    ['pyrohoscha',1704,1203],
    ['mohyla',1698,1193],
    ['funicular',1714,1256],
    ['rport',1730,1242],
    ['st_andrew',1694,1163],
    ['florivsky',1625,1078],
    ['kyrylo',1578,889],
    ['mariinsky',1827,1399],
    ['rada',1838,1392],
    ['nbu',1827,1414],
    ['chimeras',1823,1404],
    ['klov_palace',1831,1477],
    ['palats_sportu',1746,1449],
    ['palace_ukraina',1649,1585],
    ['lavra_cath',1947,1497],
    ['lavra_bell',1966,1511],
    ['lavra_refect',1935,1505],
    ['caves_chapel',1995,1617],
    ['motherland',1953,1582],
    ['museum',1942,1571],
    ['vidubichi_mon',1988,1674],
    ['bot_gard',1939,1645],
    ['obelisk_glory',1782,1308],
    ['univ',1645,1404],
    ['kpi_main',1397,1306],
    ['zoo',1382,1288],
    ['tv_tower',1450,1105],
    ['babyn_yar_mem',1294,1145],
    ['mamsloboda',1238,1411],
    ['dream_town',1637,795],
    ['stadium',1732,1382],
    ['stadium2',2162,734],
    ['dar_vokzal',2274,1432],
    ['darn_tec',2500,1536],
    ['aladdin',2330,1854],
    ['pyramid',2261,1700],
    ['bykivnia',2430,1147],
    ['library',1529,1954],
    ['vdnh',1456,1879],
    ['pyrohiv',1467,2225],
    ['feofania',1527,2414],
    ['vokzal',1533,1352],
    ['aero',1308,1803],
    ['chapel',224,680],
    ['chapel2',223,522],
    ['chapel3',2059,312],
    ['church_blue',2120,759],
    ['mm13',1410,1316],
    ['tri_tec',2212,2429],
    ['radio_tower',1198,998],
    ['radio_tower',892,1351],
    ['radio_tower',1918,792],
    ['radio_tower',2430,1165],
    ['radio_tower',2561,1539],
    ['radio_tower',237,606],
    ['radio_tower',2442,1631],
    ['radio_tower',1548,792],
    ['radio_tower',2143,2471],
    ['radio_tower',3252,885],
  ];
  const lms=[];
  for(const[key,x,y]of LMS){
    const d=IB.LM[key];
    if(!d){IB.M&&IB.M.log&&IB.M.log('LM missing '+key);continue;}
    const wT=d.wT,dT=d.dT;
    for(let yy=y;yy<y+dT;yy++)for(let xx=x;xx<x+wT;xx++){
      if(inb(xx,yy)&&ter[idx(xx,yy)]!==T.water){ter[idx(xx,yy)]=T.concrete;blk[idx(xx,yy)]=3;}
    }
    lms.push({key,x,y,wT,dT,zone:zoneAt(x,y)});
  }
/* ================= 9. КАТЕГОРІЇ БУДІВЕЛЬ (футпринти фінального світу) ================= */
  const CATS={
    panel9:[6,6],panel9b:[6,6],khrus:[6,4],khrus2:[6,4],hist2:[6,4],hist2b:[6,4],hist2c:[6,4],
    hist3:[8,4],admin3:[8,4],admin4:[8,6],shop1:[6,2],shop2:[6,2],factory:[8,6],factory2:[8,6],
    garage:[2,2],khrus_dmg:[6,4],panel9_dmg:[6,6],hist_ruin:[4,2],
    dacha1:[6,4],dacha2:[6,4],dacha3:[6,4],panel_c1:[6,6],panel_c2:[6,6],panel_c3:[8,6],
    tower_g:[6,6],fnmarket:[10,6],vill1:[6,4],vill2:[4,4],
    retroA:[4,4],retroB:[4,4],retroC:[4,4],retroD:[6,4],retroE:[4,4],
    towerb1:[6,6],towerb2:[6,6],bhouse1:[4,4],bhouse2:[4,4],
    wood1:[4,4],wood2:[4,4],cottage_b:[4,4],panel_b1:[6,6],panel_b2:[6,6],panel_v1:[6,6],
    moderna:[6,6],buscenter:[8,6],stalin:[8,6],attic:[6,4],clinic:[6,4],
    obol_tower:[6,6],podil_merch:[5,3],old_manor:[7,3],khres_grand:[8,5],pech_villa:[5,3],
    left_panel:[6,6],ind_hangar:[9,5],kpi_block:[8,5],solom_stal:[6,4],holos_tower:[6,6],troj_panel:[6,6],
    market:[8,4],school:[10,5],kdg:[7,4],tower16:[6,6],glass:[6,6],zhek:[6,4],mall:[10,6],
    panel14:[6,6],khrus3:[6,4],hist4:[8,6],depo_m:[10,6],hangar:[12,6],gym:[8,6],rinok:[8,4],
    panel15:[6,6],gum_b:[8,6],office_c:[8,6],magazin:[6,3],warehouse_b:[9,5],busdepot_b:[10,5],
    tec_hall:[10,6],cool_b:[5,5],villa_r:[4,4],cottage2_b:[4,4],
    /* БАТЧ 35 «АТЛАС РАЙОНІВ»: вежі [6,6], плити [8,4] — стилі районів з референсу */
    atlas_gol:[6,6],atlas_dar:[8,4],atlas_des:[8,4],atlas_dnp:[6,6],atlas_obo:[6,6],
    atlas_pech:[6,6],atlas_pod:[8,4],atlas_svt:[8,4],atlas_sol:[6,6],atlas_shv:[8,4],
  };
  const VARS={panel9:4,panel9b:3,panel14:2,khrus:6,khrus2:4,khrus3:2,hist2:6,hist2b:4,hist2c:4,hist3:4,hist4:2,
    admin3:3,admin4:3,shop1:3,shop2:4,factory:4,factory2:4,garage:4,khrus_dmg:4,panel9_dmg:3,hist_ruin:3,
    dacha1:2,dacha2:2,dacha3:1,retroA:1,retroB:1,retroC:1,retroD:1,retroE:1,towerb1:2,towerb2:2,
    bhouse1:1,bhouse2:2,wood1:1,wood2:1,cottage_b:1,panel_b1:1,panel_b2:1,panel_v1:1,
    moderna:2,buscenter:2,stalin:2,attic:2,clinic:2,
    obol_tower:2,podil_merch:2,old_manor:2,khres_grand:2,pech_villa:2,left_panel:2,ind_hangar:2,
    kpi_block:2,solom_stal:2,holos_tower:2,troj_panel:2,
    market:2,school:2,kdg:2,tower16:2,glass:2,zhek:2,mall:2,panel_c1:1,panel_c2:1,panel_c3:1,tower_g:1,
    fnmarket:1,vill1:1,vill2:1,depo_m:1,hangar:1,gym:1,rinok:1,
    panel15:2,gum_b:1,office_c:1,magazin:1,warehouse_b:1,busdepot_b:1,tec_hall:1,cool_b:1,villa_r:1,cottage2_b:1,
    atlas_gol:2,atlas_dar:2,atlas_des:2,atlas_dnp:2,atlas_obo:2,atlas_pech:2,atlas_pod:2,atlas_svt:2,atlas_sol:2,atlas_shv:2};
  const blds=[];
  const POOL=k=>VARS[k]||1;
  const keepOut=[];
  function keep(x0,y0,x1,y1){keepOut.push({x0,y0,x1,y1});}
  function blocked(x,y){
    const t=ter[idx(x,y)];
    if(t===T.water||t===T.road||t===T.rail||t===T.plaza||t===T.cobble||t===T.dirt)return true;
    if(blk[idx(x,y)])return true;
    return false;
  }
  function placeB(x,y,cat,z,noDoor){
    const w=CATS[cat][0],d=CATS[cat][1];
    if(x<4||y<4||x+w>W-4||y+d>H-4)return null;
    for(let yy=y-1;yy<=y+d;yy++)for(let xx=x-1;xx<=x+w;xx++){
      if(!inb(xx,yy))return null;
      if(blocked(xx,yy))return null;
      for(const k of keepOut){if(xx>=k.x0&&xx<=k.x1&&yy>=k.y0&&yy<=k.y1)return null;}
    }
    for(let yy=y;yy<y+d;yy++)for(let xx=x;xx<x+w;xx++){
      const i=idx(xx,yy);
      ter[i]=T.concrete;blk[i]=1;vrn[i]=0;
    }
    const b={cat,x,y,wT:w,dT:d,zone:z,mural:false,var:ri(0,(POOL(cat)||1)-1)};
    blds.push(b);
    if((cat==='panel9'||cat==='panel9b'||cat==='panel_c1'||cat==='panel_c2'||cat==='panel14'||cat==='troj_panel'||cat==='left_panel'||cat==='obol_tower'||cat==='holos_tower'||cat.indexOf('atlas_')===0)&&hsh(x,y,44)<0.3)b.mural=true;
    if((cat==='khrus'||cat==='khrus2'||cat==='khrus3')&&hsh(x,y,45)<0.12)b.mural=true;
    if(cat==='fnmarket')b.sign=0;
    else if(cat==='shop1'||cat==='shop2'||cat==='market'||cat==='magazin')b.sign=1+ri(0,IB.SPRG_NS-2);
    else if((cat==='hist2'||cat==='hist3'||cat==='hist4'||cat==='admin3'||cat==='khrus'||cat==='stalin')&&hsh(x,y,447)<0.4)b.sign=1+ri(0,IB.SPRG_NS-2);
    if(cat!=='garage'&&cat!=='fnmarket'&&!b.mural&&hsh(x,y,448)<0.34)b.graf=ri(0,IB.SPRG_NG-1);
    if(!noDoor&&cat!=='garage'&&cat!=='hist_ruin'){
      const dx=x+((w/2)|0),dy=y+d;
      if(inb(dx,dy)&&!blk[idx(dx,dy)]&&ter[idx(dx,dy)]!==T.road&&ter[idx(dx,dy)]!==T.water&&ter[idx(dx,dy)]!==T.rail){
        const propsLen=props.length;
        const dp=prop('doorp',dx,dy,{s:0,meta:'enter'});
        dp.bld=blds.length-1;
        b.door={x:dx,y:dy};
        b.floors=IB.BLD_FLOORS(b);
        if(inb(dx,dy+1)&&blk[idx(dx,dy+1)]===0)prop('doormat',dx,dy+1,{s:0});
      }
    }
    return b;
  }
  /* ДВІР: ґрунт, лавиці, дерева, гойдалки — двори ширші (v4.8) */
  function courtyard(x0,y0,w,d,z){
    for(let yy=y0;yy<y0+d;yy++)for(let xx=x0;xx<x0+w;xx++){
      if(!inb(xx,yy))continue;
      const i=idx(xx,yy);
      const t=ter[i];
      if(blk[i]||t===T.road||t===T.water||t===T.sidewalk||t===T.plaza||t===T.rail)continue;
      ter[i]=(z===6||z===7)?T.pave:T.dirt;
    }
    const cx2=(x0+w/2)|0,cy2=(y0+d/2)|0;
    const r=hsh(cx2,cy2,61);
    if(r<0.8&&inb(cx2,cy2)&&!blk[idx(cx2,cy2)])prop('bench',cx2,cy2,{s:1});
    if(r<0.55&&inb(cx2-3,cy2)&&!blk[idx(cx2-3,cy2)]){
      const tw=hsh(cx2,cy2,62);
      prop(tw<0.30?'tree_o':tw<0.50?'tree_o2':tw<0.66?'tree_b':tw<0.80?'tree_big':tw<0.90?'tree_a':'tree_p',cx2-3,cy2,{s:0});
    }
    if(r<0.6&&inb(cx2+3,cy2)&&!blk[idx(cx2+3,cy2)])prop('bush',cx2+3,cy2,{s:0});
    if(r>0.5&&inb(cx2-6,cy2)&&!blk[idx(cx2-6,cy2)])prop('tree_'+(hsh(cx2,cy2,63)<0.5?'o':'b'),cx2-6,cy2,{s:0});
    if(r<0.35&&inb(cx2+6,cy2)&&!blk[idx(cx2+6,cy2)])prop('bush',cx2+6,cy2,{s:0});
    if(r>0.66&&(z===1||z===11||z===14)&&inb(cx2,cy2-1)&&!blk[idx(cx2,cy2-1)]){prop('swing',cx2,cy2-1,{s:1});prop('slide',cx2+1,cy2-1,{s:1});}
    if(r>0.52&&inb(x0,cy2)&&!blk[idx(x0,cy2)])prop('dumpster',x0,cy2,{s:1,loot:'dumpster'});
  }
/* ================= 10. ПРОПСИ ================= */
  const props=[];
  let propId=0;
  const wdTowers=[];
  function prop(t,x,y,o={}){
    const p={id:propId++,t,x:x+0.5,y:y+0.5,s:!!o.s,loot:o.loot||null,looted:false,meta:o.meta||null};
    props.push(p);return p;
  }
  /* стіни Лаври */
  for(let x=1870;x<=1984;x++){ if(x>=1903&&x<=1908)continue; prop('wall_m',x,1492,{s:1}); prop('wall_m',x,1547,{s:1}); }
  for(let y=1494;y<=1544;y++){ prop('wall_m',1870,y,{s:1}); if(y!==1522&&y!==1523)prop('wall_m',1984,y,{s:1}); }
  prop('gate_m',1898,1492,{s:0});
  /* ---- ПЛОЩІ (ДО забудови) ---- */
  keep(1728,1376,1767,1413);   /* Майдан */
  keep(1677,1210,1714,1235);   /* Контрактова */
  keep(1684,1305,1726,1336);   /* Софійська */
  keep(1154,1823,1462,1840);   /* смуга аеродрому Жуляни */
  keep(1749,1376,1805,1415);   /* стадіон Динамо */
  keep(2181,722,2232,762);   /* стадіон Троєщина */
  keep(1383,1317,1579,1418);   /* парк КПІ */
  keep(1351,1268,1424,1308);   /* зоопарк */
  keep(1406,1315,1428,1334);   /* база ВВ13 • КПІ */
  for(let y=1728;y<=1376;y++)for(let x=1767;x<=1413;x++){
    const i=idx(x,y);
    if(inb(x,y)&&ter[i]!==T.road&&ter[i]!==T.water){ter[i]=T.plaza;vrn[i]=0;blk[i]=0;}
  }
  for(let y=1677;y<=1210;y++)for(let x=1714;x<=1235;x++){
    const i=idx(x,y);
    if(inb(x,y)&&ter[i]!==T.road&&ter[i]!==T.water&&!blk[i])ter[i]=T.cobble;
  }
  for(let y=1684;y<=1305;y++)for(let x=1726;x<=1336;x++){
    const i=idx(x,y);
    if(inb(x,y)&&ter[i]!==T.road&&ter[i]!==T.water&&!blk[i])ter[i]=T.pave;
  }
/* ================= 11. ГЕНЕРАТОР РАЙОНІВ ================= */
  function district(x0,y0,x1,y1,z,cats0,dens,opts={}){
    const cats=cats0.concat(ATLAS_ADD[z]||[]);
    const gx0=Math.min(x0,x1),gx1=Math.max(x0,x1),gy0=Math.min(y0,y1),gy1=Math.max(y0,y1);
    const stepX=opts.stepX||26,stepY=opts.stepY||25,sw=opts.sw||4;
    for(let gx=gx0;gx<=gx1;gx+=stepX)for(let gy=gy0;gy<=gy1;gy++){for(let a=0;a<sw;a++)R(gx+a,gy,rd);}
    for(let gy=gy0;gy<=gy1;gy+=stepY)for(let gx=gx0;gx<=gx1;gx++){for(let a=0;a<sw;a++)R(gx,gy+a,rd);}
    for(let by=gy0+sw;by<gy1-7;by+=stepY){
      for(let bx=gx0+sw;bx<gx1-10;bx+=stepX){
        const zc=zone[idx(bx+2,by+2)];
        if(zc!==z)continue;
        if(ter[idx(bx+2,by+2)]===T.water)continue;
        const roll=hsh(bx,by,771);
        const cw=stepX-sw-2,ch=stepY-sw-2;
        const X0=bx+1,X1=bx+cw-2,Y0=by+1,Y1=by+ch-2;
        const bigs=cats.filter(c=>CATS[c][0]>=5&&CATS[c][1]>=5);
        const lows=cats.filter(c=>CATS[c][0]>=5&&CATS[c][1]<=4);
        const pickFrom=(arr,i)=>arr.length?arr[((hsh(bx+i,by,1901)*arr.length)|0)%arr.length]:cats[((hsh(bx+i,by,1773)*cats.length)|0)%cats.length];
        if(roll<0.06){
          /* БАТЧ 36: «парковий» квартал — не порожній, а з гущавиною дерев і кущів */
          for(let ti=0;ti<8;ti++){
            const tx=bx+ri(0,cw),ty=by+ri(0,ch);
            if(inb(tx,ty)&&!blk[idx(tx,ty)]&&ter[idx(tx,ty)]===T.grass){
              const tw=hsh(tx,ty,872);
              prop(tw<0.35?'tree_o':tw<0.6?'tree_b':tw<0.75?'tree_o2':tw<0.85?'tree_p':tw<0.93?'bush':'tree_big',tx,ty,{s:0});
            }
          }
          continue;
        }
        if(roll<0.60){
          const cA=pickFrom(bigs,1),cB=pickFrom(bigs,2);
          const cC=pickFrom(lows,3),cD=pickFrom(lows,4);
          let n=0;
          const ax=X0,ay=Y0;
          if(placeB(ax,ay,cA,z))n++;
          const bx2=X1-CATS[cB][0]+1;
          if(bx2>ax+CATS[cA][0]&&placeB(bx2,ay,cB,z))n++;
          const cy2=Y1-CATS[cC][1]+1;
          if(cy2>ay+CATS[cA][1]&&placeB(X0,cy2,cC,z))n++;
          const dx2=X1-CATS[cD][0]+1;
          if(dx2>X0+CATS[cC][0]&&placeB(dx2,cy2,cD,z))n++;
          if(n>=2)courtyard(X0+1,ay+CATS[cA][1]+1,X1-X0-1,M.max(3,cy2-ay-CATS[cA][1]-1),z);
          if(n===0){
            const cat=cats[((hsh(bx,by,1773)*cats.length)|0)%cats.length];
            placeB(X0+ri(0,M.max(0,X1-X0-CATS[cat][0]+1)),Y0+ri(0,M.max(0,Y1-Y0-CATS[cat][1]+1)),cat,z);
          }
        } else if(roll<0.80){
          let x=X0;
          for(let i=0;i<3&&x<=X1-3;i++){
            const cat=pickFrom(lows,1772+i);
            const[wd,dd]=CATS[cat];
            if(placeB(x,Y0,cat,z))x+=wd+2; else x+=3;
          }
          courtyard(X0,Y0+5,X1-X0+1,M.max(3,Y1-Y0-4),z);
        } else {
          const tall=pickFrom(bigs,5);
          let n=0;
          if(placeB(X0+M.max(0,((X1-X0-CATS[tall][0])>>1)),Y0,tall,z))n++;
          const cC=pickFrom(lows,6);
          const cy2=Y1-CATS[cC][1]+1;
          if(cy2>Y0+CATS[tall][1]&&placeB(X0,cy2,cC,z))n++;
          const dx2=X1-CATS[cC][0]+1;
          if(dx2>X0+CATS[cC][0]&&placeB(dx2,cy2,cC,z))n++;
          if(n===0){
            const cat=cats[((hsh(bx,by,1773)*cats.length)|0)%cats.length];
            placeB(X0+ri(0,M.max(0,X1-X0-CATS[cat][0]+1)),Y0+ri(0,M.max(0,Y1-Y0-CATS[cat][1]+1)),cat,z);
          }
        }
        if(hsh(bx,by,1781)<0.3)prop(hsh(bx,by,1782)<0.5?'dumpster':'barrels',bx+2,by+ch,{s:1,loot:hsh(bx,by,1783)<0.5?'dumpster':'barrels'});
      }
    }
  }
/* ================= 12. РАЙОНИ ================= */
  /* БАТЧ 35 «АТЛАС РАЙОНІВ»: панельки в стилі кожного району з референсу гравця
     (голосіївський крем/сині вікна, дарницький цегляний, деснянський зелений,
     дніпровський блакитний, оболонський крем-блакит, печерський скляний,
     подільський беж-оранж, святошинський класичний, солом'янський біло-синій,
     шевченківський цегляно-білий). Додаються до пулу кожного району. */
  const ATLAS_ADD={
    1:['atlas_obo','atlas_gol'],      3:['atlas_obo','atlas_svt'],
    4:['atlas_pod','atlas_shv'],      5:['atlas_shv','atlas_pod'],
    6:['atlas_shv'],                  7:['atlas_pech','atlas_pod'],
    8:['atlas_pech'],                 11:['atlas_dnp','atlas_dar'],
    12:['atlas_dnp','atlas_gol'],     13:['atlas_dar'],
    14:['atlas_des','atlas_dnp'],     15:['atlas_des'],
    17:['atlas_dar','atlas_des'],     18:['atlas_dnp','atlas_gol'],
    19:['atlas_dar','atlas_des'],     21:['atlas_sol','atlas_shv'],
    22:['atlas_svt'], 24:['atlas_sol','atlas_shv'], 49:['atlas_sol','atlas_svt'],
    25:['atlas_svt'],                 26:['atlas_shv','atlas_sol'],
    27:['atlas_svt','atlas_gol'],     28:['atlas_svt','atlas_dnp'],
    29:['atlas_pech','atlas_dnp'],    30:['atlas_gol','atlas_svt'],
    31:['atlas_gol','atlas_des'],     32:['atlas_gol','atlas_dnp'],
    37:['atlas_svt','atlas_sol'],     41:['atlas_svt'],
    43:['atlas_dar'],                 46:['atlas_svt'],
    47:['atlas_dar','atlas_des'],
  };
  /* ---- РАЙОНИ ПРАВОГО БЕРЕГА (v4.8 «ШИРОКИЙ КИЇВ»: бокси ×1.3-2, сітка 26×25, дороги 4) ---- */
  /* ОБЛОНЬ: панельки, вежі, новобудови */
  district(1501,624,1805,1203,1,['panel9','panel9b','panel14','panel15','obol_tower','tower16','moderna','khrus','school','kdg','shop1','glass'],0.8);
  placeB(1578,979,'fnmarket',1);placeB(1631,811,'mall',1);placeB(1583,997,'market',1);
  /* ПУЩА-ВОДИЦЯ: дачі серед лісів і ставків */
  district(743,540,1179,932,2,['dacha1','dacha2','vill1','wood1','wood2','cottage_b'],0.5,{stepX:21,stepY:18});
  placeB(952,792,'clinic',2);placeB(1071,885,'shop2',2);
  /* КУРЕНІВКА • ВИНОГРАДАР */
  district(1208,867,1655,1221,3,['khrus','khrus2','khrus3','panel9','vill1','attic','shop1'],0.76);
  placeB(1369,1072,'school',3);placeB(1536,1147,'market',3);
  /* ПОДІЛ: історична забудова + ринок */
  district(1607,1091,1823,1333,4,['hist2','hist2b','hist2c','hist3','hist4','podil_merch','attic','shop1','shop2','old_manor','stalin'],0.78);
  placeB(1644,1277,'rinok',4);placeB(1774,1165,'school',4);
  /* СТАРЕ МІСТО */
  district(1583,1239,1810,1483,5,['hist2','hist2b','hist2c','hist3','hist4','old_manor','stalin','attic','shop1'],0.8);
  placeB(1726,1427,'admin3',5);
  /* НІВКИ • СИРЕЦЬ */
  district(910,885,1470,1389,25,['khrus','khrus2','khrus3','vill1','vill2','attic','shop1','stalin'],0.68,{stepX:20,stepY:17});
  placeB(1131,1119,'school',25);placeB(1280,1183,'kdg',25);placeB(1012,1165,'clinic',25);
  /* ЛУК'ЯНІВКА: сталінки + історична */
  district(1477,1091,1620,1389,26,['stalin','hist2','hist3','attic','admin3','shop2','hist4'],0.78);
  placeB(1525,1259,'market',26);
  /* ШУЛЯВКА — окремий район (батч 36): панельки, хрущовки, сталінки */
  /* КПІ • ПОЛІТЕХНІЧНИЙ — студмістечко (батч 36: окремий район, гуртожитки щільніше) */
  district(1350,1183,1585,1462,24,['kpi_block','panel15','moderna','admin3','glass','shop1','school','kdg','stalin'],0.82);
  placeB(1250,1427,'fnmarket',49);placeB(1429,1483,'clinic',21);placeB(1250,1473,'school',49);
  /* ГУРТОЖИТКИ КПІ — гарантований квартал південніше парку (батч 36: забудова пустоти) */
  placeB(1440,1430,'kpi_block',24);placeB(1464,1430,'kpi_block',24);placeB(1488,1430,'kpi_block',24);
  placeB(1512,1430,'kpi_block',24);placeB(1536,1430,'kpi_block',24);placeB(1440,1454,'kpi_block',24);
  placeB(1464,1454,'kpi_block',24);placeB(1488,1454,'kpi_block',24);placeB(1512,1454,'kpi_block',24);
  /* ШУЛЯВКА — окремий район (батч 36): панельки, хрущовки, сталінки */
  district(1203,1183,1350,1501,49,['panel9','panel15','khrus','khrus3','kpi_block','moderna','shop1','admin3','attic','stalin'],0.8);
  /* СВЯТОШИН: панельки і парки */
  district(851,1109,1292,1455,27,['panel9','panel9b','moderna','khrus','zhek','shop1','stalin'],0.74);
  placeB(952,1333,'school',27);placeB(1161,1407,'market',27);
  /* АКАДЕММІСТЕЧКО • НОВОБІЛИЧІ */
  district(672,960,1172,1511,28,['glass','moderna','panel14','panel15','panel9','khrus','vill1','cottage_b','school','kdg'],0.7,{stepX:20});
  placeB(804,1305,'fnmarket',28);placeB(1012,1119,'buscenter',28);
  /* БОРЩАГІВКИ: панельне ядро + приватні котеджі */
  placeB(862,1631,'gum_b',37);placeB(981,1771,'magazin',37);
  district(731,1519,1322,1863,37,['panel15','panel9','panel9b','moderna','glass','khrus','magazin','school','gum_b'],0.74);
  district(731,1863,1322,2209,37,['cottage_b','vill1','vill2','khrus','khrus2','wood1','dacha2','cottage2_b'],0.62,{stepX:21,stepY:18});
  placeB(1071,1817,'shop2',37);placeB(1190,1911,'kdg',37);
  /* СОЛОМ'ЯНКА */
  district(1357,1295,1702,1585,21,['stalin','solom_stal','admin3','admin4','attic','hist3','clinic','shop1','school'],0.78);
  placeB(1459,1491,'rinok',21);placeB(1607,1557,'clinic',21);placeB(1536,1445,'admin4',21);
  /* ЧОКОЛІВКА • ЖУЛЯНИ */
  district(1119,1473,1429,1893,22,['khrus','khrus2','khrus3','panel9','vill1','dacha1','attic'],0.72,{stepX:20});
  placeB(1221,1631,'school',22);placeB(1280,1817,'fnmarket',22);
  /* ВІДРАДНИЙ • СОВКИ */
  district(1429,1473,1679,1893,23,['vill1','vill2','dacha1','dacha2','wood2','cottage_b','khrus'],0.58,{stepX:21,stepY:18});
  placeB(1488,1677,'shop1',23);
  /* ПЕЧЕРСЬК • ЛИПКИ */
  district(1750,1277,2024,1539,7,['admin3','admin4','stalin','hist3','hist4','old_manor','khres_grand','pech_villa','clinic','buscenter'],0.76);
  placeB(1876,1445,'market',7);placeB(1935,1519,'admin4',7);
  /* ЛИБІДСЬКА */
  district(1607,1435,1763,1725,29,['admin4','buscenter','moderna','glass','tower16','panel9b','shop2','office_c'],0.72);
  placeB(1596,1649,'mall',29);placeB(1679,1725,'gym',29);
  /* ДЕМІЇВСЬКА */
  district(1578,1621,1733,1977,30,['panel9','stalin','khrus','khrus3','shop1','kdg','attic'],0.74);
  placeB(1560,1817,'school',30);placeB(1638,1893,'market',30);
  /* ГОЛОСІЇВ */
  district(1446,1761,1792,2163,31,['panel9','panel9b','holos_tower','moderna','khrus','kdg','shop1','school'],0.74);
  placeB(1548,1957,'fnmarket',31);placeB(1667,2079,'clinic',31);
  /* ТЕРЕМКИ: новобудови */
  district(1387,1901,1733,2163,32,['glass','moderna','panel14','panel15','tower16','panel9b','shop1','kdg'],0.72);
  placeB(1488,2079,'mall',32);placeB(1638,2115,'fnmarket',32);
  /* ПИРІГІВ • ФЕОФАНІЯ */
  district(1238,2031,1560,2489,33,['cottage_b','vill1','vill2','khrus','khrus2','wood1','dacha2','cottage2_b'],0.5,{stepX:21,stepY:18});
  placeB(1399,2283,'shop2',33);
  /* КОНЧА-ЗАСПА: дачі й пансіонати над Дніпром (виправлено: не внизу карти) */
  district(1876,2023,2108,2451,34,['dacha1','dacha2','vill1','wood1','wood2','cottage_b'],0.45,{stepX:22,stepY:19});
  placeB(1966,2191,'shop2',34);placeB(2024,2097,'kdg',34);
  /* ---- РАЙОНИ ЛІВОГО БЕРЕГА ---- */
  /* ТРОЄЩИНА: колоритні башти + Воскресенський собор */
  district(1918,624,2430,1119,14,['panel_c1','panel_c2','panel_c3','troj_panel','tower_g','panel15','moderna','khrus','shop1','school','kdg'],0.78);
  placeB(2055,839,'fnmarket',14);placeB(2264,979,'market',14);placeB(2143,932,'school',14);placeB(2323,792,'kdg',14);
  /* ВИГУРІВЩИНА */
  district(1953,960,2335,1249,15,['retroA','retroB','retroC','retroD','retroE','shop1','khrus'],0.7);
  placeB(2085,1119,'shop2',15);
  /* ВОСКРЕСЕНКА • РАЙДУЖНИЙ */
  district(1876,1081,2311,1379,11,['panel9','panel9b','panel14','left_panel','khrus','glass','shop1','school'],0.76);
  placeB(1966,1183,'fnmarket',11);placeB(2174,1277,'market',11);
  /* РУСАНІВКА • БЕРЕЗНЯКИ */
  district(1942,1175,2180,1407,12,['panel9','panel9b','moderna','khrus2','attic','shop1','clinic'],0.76);
  placeB(1935,1333,'fnmarket',12);placeB(2072,1389,'school',12);
  /* СОЦМІСТЕЧКО • ДВРЗ */
  district(2143,1109,2608,1473,13,['panel9','left_panel','ind_hangar','factory','factory2','warehouse_b','garage','khrus','shop2','towerb1'],0.66);
  placeB(2264,1239,'fnmarket',13);placeB(2442,1351,'market',13);
  /* ДАРНИЦЯ • РЕМБАЗА */
  district(2043,1389,2549,1837,17,['factory','factory2','ind_hangar','garage','hist_ruin','zhek','khrus','panel9','admin3'],0.6,{stepX:21});
  placeB(2143,1631,'fnmarket',17);placeB(2352,1743,'rinok',17);
  /* ПОЗНЯКИ • ОСОКОРКИ: новобудови над озерами */
  district(2096,1603,2513,2079,18,['panel14','glass','panel9','panel9b','moderna','tower16','shop1','mall','kdg','school'],0.76);
  placeB(2204,1817,'mall',18);placeB(2383,1929,'fnmarket',18);placeB(2264,2005,'school',18);
  /* ЧЕРВОНИЙ ХУТІР: квартал за Вирлицею + автопарк */
  placeB(2591,1585,'busdepot_b',18);placeB(2650,1539,'school',18);
  district(2573,1599,2800,1505,18,['panel15','panel14','glass','tower16','moderna','khrus','villa_r','magazin','shop1','school'],0.74);
  placeB(2621,1557,'magazin',18);
  /* ХАРКІВСЬКИЙ МАСИВ */
  district(2156,1417,2573,1893,19,['towerb1','towerb2','panel14','panel15','panel9','left_panel','moderna','shop2','school'],0.76);
  placeB(2293,1585,'fnmarket',19);placeB(2472,1705,'market',19);
  /* БОРТНИЧІ */
  district(2472,1837,2710,2331,20,['vill1','vill2','wood1','wood2','dacha2','cottage_b','khrus','cottage2_b'],0.52,{stepX:21,stepY:18});
  placeB(2383,2097,'shop2',20);
  /* ЛІСОВИЙ МАСИВ: панельки + ДВРЗ-2 у лісі */
  district(2293,960,2729,1323,47,['panel15','troj_panel','panel9','factory','ind_hangar','khrus','villa_r','school','shop1'],0.7);
  placeB(2383,1119,'magazin',47);placeB(2531,1211,'factory',47);placeB(2352,1072,'school',47);
  /* ---- ПЕРЕДМІСТЯ ---- */
  district(102,326,371,1025,38,['vill1','vill2','wood1','wood2','dacha1','dacha2','cottage_b','cottage2_b'],0.6,{stepX:21,stepY:18});
  district(1000,2125,1441,2569,35,['vill1','vill2','wood1','wood2','dacha1','dacha2','cottage_b','cottage2_b'],0.5,{stepX:23,stepY:19});
  district(582,1659,994,2069,36,['cottage_b','vill1','vill2','dacha2','wood2','school'],0.62,{stepX:20});
  district(223,326,416,652,39,['vill2','wood1','wood2','dacha2','cottage_b'],0.42,{stepX:23,stepY:19});
  district(102,186,252,652,40,['wood1','wood2','vill2','dacha1'],0.38,{stepX:23,stepY:19});
  district(3137,680,3346,1183,41,['panel_b1','panel_b2','panel_v1','moderna','khrus','shop2','fnmarket','vill1'],0.72);
  district(3248,960,3451,1557,42,['vill1','vill2','wood2','cottage_b','dacha1'],0.5,{stepX:23,stepY:19});
  district(3284,1837,3472,2569,43,['panel_b1','panel_v1','moderna','buscenter','khrus','fnmarket','shop2'],0.72);
  district(3388,1837,3513,2209,44,['vill1','dacha2','cottage_b','wood2'],0.45,{stepX:23,stepY:19});
  /* Вишгород + ПІРНІВ (дачі біля затоки) */
  district(1638,98,1977,531,46,['panel_v1','wood1','vill1','cottage_b'],0.55,{stepX:21});
  placeB(1786,326,'shop2',46);
  district(1819,218,1994,251,46,['dacha1','dacha2','vill1','wood1','cottage2_b','villa_r'],0.55,{stepX:21,stepY:18});
  placeB(1894,232,'magazin',46);
  /* ТРИПІЛЛЯ • ТЕЦ: електростанція + селище енергетиків */
  district(2114,2331,2275,2625,48,['tec_hall','cool_b','factory','factory2','warehouse_b','garage','khrus','vill1','cottage2_b'],0.6,{stepX:23,stepY:19});
  placeB(2442,2563,'shop2',48);
  /* ---- INFILL: заповнення прогалин між кварталами новими будівлями ---- */
  (function(){
    const CITY_Z={1:1,3:1,4:1,5:1,6:1,7:1,11:1,12:1,13:1,14:1,15:1,17:1,18:1,19:1,21:1,22:1,23:1,24:1,25:1,26:1,27:1,28:1,29:1,30:1,31:1,32:1,37:1,47:1,49:1};
    const ATLAS_INFILL={1:['atlas_obo'],3:['atlas_svt'],4:['atlas_pod'],5:['atlas_shv'],7:['atlas_pech'],11:['atlas_dnp'],
      12:['atlas_dnp'],13:['atlas_dar'],14:['atlas_des'],15:['atlas_des'],17:['atlas_dar'],18:['atlas_dnp'],19:['atlas_dar'],
      21:['atlas_sol'],22:['atlas_svt'],24:['atlas_sol'],25:['atlas_svt'],26:['atlas_shv'],27:['atlas_svt'],28:['atlas_dnp'],
      29:['atlas_pech'],30:['atlas_gol'],31:['atlas_gol'],32:['atlas_dnp'],37:['atlas_svt'],47:['atlas_dar']};
    const INFILL={
      1:['panel9','panel14','obol_tower','glass','tower16','moderna'],
      3:['khrus','khrus3','attic','panel9'],
      4:['hist2','hist2b','hist3','podil_merch','stalin'],
      5:['hist2','hist4','old_manor','stalin'],
      6:['khres_grand','stalin','shop1','admin3'],
      7:['admin3','stalin','pech_villa','clinic'],
      11:['panel9','left_panel','glass'],
      12:['panel9','panel9b','attic'],
      13:['panel9','ind_hangar','left_panel'],
      14:['troj_panel','panel_c1','panel_c2','tower_g'],
      15:['retroA','retroB','retroD','khrus'],
      17:['ind_hangar','factory','zhek','khrus'],
      18:['panel14','glass','moderna','tower16'],
      19:['towerb1','towerb2','panel14','left_panel'],
      21:['stalin','solom_stal','attic','admin3'],
      22:['khrus','khrus3','panel9'],
      23:['vill1','dacha1','khrus'],
      24:['kpi_block','panel15','moderna','admin3'],
      49:['khrus','khrus3','panel9','attic','moderna'],
      25:['khrus2','vill1','attic'],
      26:['stalin','hist3','attic'],
      27:['panel9b','moderna','zhek'],
      28:['glass','moderna','panel14'],
      29:['admin4','buscenter','glass'],
      30:['panel9','stalin','khrus'],
      31:['holos_tower','panel9','kdg'],
      32:['glass','panel14','moderna'],
      37:['cottage_b','vill1','khrus'],
      47:['troj_panel','panel15','khrus'],
    };
    for(const k2 in ATLAS_INFILL)INFILL[k2]=INFILL[k2].concat(ATLAS_INFILL[k2]);
    let n=0;
    /* БАТЧ 36 «ЗАБУДОВА ПУСТОТ»: два проходи infill (парний і зміщений сітки) —
       жодних великих прогалин всередині міських районів: якщо будівля не стала —
       ставимо дерева/кущі, щоб порожніх полів не було */
    for(let pass=0;pass<2;pass++){
      const off=pass,prob=pass===0?0.62:0.38;
      for(let by=8;by<H-8;by+=2)for(let bx=8;bx<W-8;bx+=2){
        const zx=bx+off,zy=by+off;
        const z=zone[idx(zx+2,zy+2)];
        if(!CITY_Z[z])continue;
        if(ter[idx(zx,zy)]!==T.grass&&ter[idx(zx,zy)]!==T.sidewalk&&ter[idx(zx,zy)]!==T.dirt)continue;
        const r=hsh(zx,zy,991);
        if(r>prob)continue;
        const cats=INFILL[z];if(!cats)continue;
        const cat=cats[((hsh(zx+7,zy+3,992)*cats.length)|0)%cats.length];
        if(placeB(zx,zy,cat,z))n++;
      }
    }
    /* ДЕРЕВА НА ПУСТОТАХ (батч 36): в міських зонах жодного «мертвого поля» —
       там, де не стало будівлі, ростуть дуби/берези/каштани з кущами.
       У дачних зонах передмість — гущавина дерев між котеджами. */
    const SUB_Z={33:1,34:1,35:1,36:1,20:1,38:1,39:1,40:1,41:1,42:1,43:1,44:1,46:1};
    for(let by=6;by<H-6;by+=3)for(let bx=6;bx<W-6;bx+=3){
      const z=zone[idx(bx+1,by+1)];
      const isCity=CITY_Z[z],isSub=!isCity&&SUB_Z[z];
      if(!isCity&&!isSub)continue;
      const i0=idx(bx,by);
      if(ter[i0]!==T.grass&&ter[i0]!==T.dirt)continue;
      if(blk[i0])continue;
      const r=hsh(bx,by,997);
      if(r<(isCity?0.42:0.5)){
        const tx=bx+((hsh(bx,by,998)*3)|0)-1,ty=by+((hsh(bx,by,999)*3)|0)-1;
        if(inb(tx,ty)&&!blk[idx(tx,ty)]&&(ter[idx(tx,ty)]===T.grass||ter[idx(tx,ty)]===T.dirt)){
          const tw=hsh(tx,ty,996);
          prop(tw<0.22?'tree_o':tw<0.42?'tree_b':tw<0.56?'tree_o2':tw<0.68?'tree_chestnut':tw<0.78?'tree_lime':tw<0.86?'tree_p':tw<0.94?'bush':'tree_willow',tx,ty,{s:0});
        }
      } else if(r<(isCity?0.50:0.62)){
        const tx=bx+1,ty=by+1;
        if(inb(tx,ty)&&!blk[idx(tx,ty)]&&ter[idx(tx,ty)]===T.grass)prop('bush',tx,ty,{s:0});
      }
    }
    IB.INFILL_N=n;
  })();
/* ================= 13. ВИЗНАЧНІ БУДІВЛІ-ДОМІНАНТИ (гарантовані) ================= */
  /* Іподром: трек з огорожею */
  (function(){
    const cx2=1429,cy2=1953,rx2=30,ry2=16;
    for(let a=0;a<72;a++){
      const ang=a/72*Math.PI*2;
      const x=M.round(cx2+M.cos(ang)*(rx2+3)),y=M.round(cy2+M.sin(ang)*(ry2+3));
      if(inb(x,y)&&blk[idx(x,y)]===0&&ter[idx(x,y)]!==T.road&&a%2===0)prop('fence',x,y,{s:0});
    }
    for(let x=cx2-16;x<=cx2+12;x+=2){if(inb(x,cy2-ry2-4)&&!blk[idx(x,cy2-ry2-4)])prop('bench',x,cy2-ry2-4,{s:1});}
    if(placeB(cx2-10,cy2+5,'factory',32)){}
    prop('tank',cx2+12,cy2+7,{s:1});prop('chimney',cx2+14,cy2+5,{s:1});
    prop('kiosk',cx2,cy2-7,{s:1,loot:'crate'});
    prop('lamp_b',cx2,cy2,{s:1});
  })();
  /* АЕРОПОРТ ЖУЛЯНИ: смуга + ангари + термінал */
  (function(){
    HR(1826,1833,1154,1462,drt);              /* злітна смуга */
    keep(1154,1823,1462,1840);
    placeB(1224,1812,'hangar',22,true);placeB(1280,1812,'hangar',22,true);
    placeB(1182,1837,'garage',22);placeB(1190,1837,'garage',22);placeB(1198,1837,'garage',22);
    prop('fence',1224,1837,{s:0});prop('fence',1238,1837,{s:0});prop('fence',1252,1837,{s:0});
    prop('lamp_b',1266,1834,{s:1});prop('crate',1322,1837,{s:1,loot:'crate'});
  })();
  /* БОРТНИЦЬКА СТАНЦІЯ АЕРАЦІЇ */
  (function(){
    placeB(2394,2031,'ind_hangar',20,true);placeB(2407,2041,'ind_hangar',20,true);
    prop('tank',2388,2023,{s:1});prop('tank',2391,2013,{s:1});prop('chimney',2404,2027,{s:1});prop('chimney',2407,2027,{s:1});
    prop('fpipe_h',2412,2023,{s:0});prop('fboiler',2418,2023,{s:1});
    wdTowers.push({x:2400,y:2031,n:'ВЕЖА АЕРАЦІЇ • БОРТНИЧІ'});
  })();
  /* ДЕПО МЕТРО (3) */
  placeB(2442,1417,'depo_m',17);placeB(1625,773,'depo_m',1);placeB(2656,1529,'depo_m',19);
  /* Стадіони — майданчики */
  (function(){
    for(let y=1749;y<=1415;y++)for(let x=1376;x<=1805;x++){
      if(inb(x,y)&&ter[idx(x,y)]!==T.road&&ter[idx(x,y)]!==T.water&&!blk[idx(x,y)])ter[idx(x,y)]=T.park;
    }
    for(let x=1751;x<=1802;x+=2){if(inb(x,1373)&&!blk[idx(x,1373)])prop('bench',x,1373,{s:1});}
  })();
  (function(){
    for(let y=722;y<=762;y++)for(let x=2181;x<=2232;x++){
      if(inb(x,y)&&ter[idx(x,y)]!==T.road&&!blk[idx(x,y)])ter[idx(x,y)]=T.park;
    }
  })();
  /* Майдан Незалежності: прибираємо будівлі, що пролізли */
  for(let bi2=blds.length-1;bi2>=0;bi2--){
    const b=blds[bi2];
    if(b.x+b.wT>1728&&b.x<1767&&b.y+b.dT>1376&&b.y<1413)blds.splice(bi2,1);
    if(b.x+b.wT>1677&&b.x<1714&&b.y+b.dT>1210&&b.y<1235)blds.splice(bi2,1);
    if(b.x+b.wT>1684&&b.x<1726&&b.y+b.dT>1305&&b.y<1336)blds.splice(bi2,1);
  }
  for(let y=1728;y<=1376;y++)for(let x=1767;x<=1413;x++){
    const i=idx(x,y);
    if(inb(x,y)&&ter[i]!==T.road&&ter[i]!==T.water){ter[i]=T.plaza;vrn[i]=0;blk[i]=0;}
  }
  for(let y=1677;y<=1210;y++)for(let x=1714;x<=1235;x++){
    const i=idx(x,y);
    if(inb(x,y)&&ter[i]!==T.road&&ter[i]!==T.water&&!blk[i])ter[i]=T.cobble;
  }
  for(let y=1684;y<=1305;y++)for(let x=1726;x<=1336;x++){
    const i=idx(x,y);
    if(inb(x,y)&&ter[i]!==T.road&&ter[i]!==T.water&&!blk[i])ter[i]=T.pave;
  }
  keep(1728,1376,1767,1413);   /* Майдан — без забудови */
  keep(1677,1210,1714,1235);   /* Контрактова */
  keep(1684,1305,1726,1336);   /* Софійська */
/* ================= 14. КПІ КЕМПУС • ПАРК • ЗООПАРК (v4.8: великий район КПІ) ================= */
  (function(){
    const km=1397,my=1306;                     /* kpi_main */
    for(let bi2=blds.length-1;bi2>=0;bi2--){
      const b=blds[bi2];
      if(b.x+b.wT>1383&&b.x<1579&&b.y+b.dT>1317&&b.y<1418)blds.splice(bi2,1);   /* парк КПІ */
      if(b.x+b.wT>1351&&b.x<1424&&b.y+b.dT>1268&&b.y<1308)blds.splice(bi2,1);   /* зоопарк */
    }
    for(let y=1317;y<=1418;y++)for(let x=1383;x<=1579;x++){
      const i=idx(x,y);
      if(!inb(x,y)||ter[i]===T.water||ter[i]===T.road)continue;
      if(blk[i])blk[i]=0;
      ter[i]=T.park;vrn[i]=0;
    }
    for(let x=1383+26;x<=1579-10;x++){const y=1317+26+M.round(3*M.sin(x*0.08));for(let d=0;d<2;d++)if(inb(x,y+d)&&ter[idx(x,y+d)]===T.park)ter[idx(x,y+d)]=T.pave;}
    for(let y=1317+34;y<=1317+34;y+=12){for(let x=1383+24;x<=1579-24;x++){const i=idx(x,y);if(inb(x,y)&&ter[i]===T.park)ter[i]=T.pave;}}
    prop('fountain',1383+50,1317+30,{s:0});
    for(let i2=0;i2<10;i2++){const fx=1383+((hsh(i2,7,511)*110)|0)-30,fy=1317+((hsh(i2,11,512)*60)|0)+10;if(inb(fx,fy)&&ter[idx(fx,fy)]===T.park)prop('flowerbed',fx,fy,{s:0});}
    for(let i2=0;i2<14;i2++){const bx=1383+((hsh(i2,3,521)*115)|0)-28,by=1317+((hsh(i2,5,522)*62)|0)+9;if(inb(bx,by)&&!blk[idx(bx,by)]&&ter[idx(bx,by)]!==T.water)prop('bench',bx,by,{s:1});}
    for(let i2=0;i2<10;i2++){const px=1383+((hsh(i2,9,531)*115)|0)-28,py=1317+((hsh(i2,13,532)*62)|0)+9;if(inb(px,py)&&!blk[idx(px,py)]&&ter[idx(px,py)]!==T.water)prop('park_lamp',px,py,{s:0});}
    prop('playground',1383+66,1317+30,{s:0});
    for(let x=1383+14;x<=1579-14;x+=3){prop('tree_chestnut',x,1317+1,{s:0});prop('tree_chestnut',x,1418-1,{s:0});}
    for(let y=1268;y<=1308;y++){prop('fence_park',1351,y,{s:0});prop('fence_park',1424,y,{s:0});}
    for(let x=1351;x<=1424;x++){prop('fence_park',x,1268,{s:0});}
    prop('park_gate',1351+26,1268-2,{s:0});
    for(let y=1268;y<=1308;y++)for(let x=1351;x<=1424;x++){
      const i=idx(x,y);
      if(!inb(x,y)||ter[i]===T.water||ter[i]===T.road)continue;
      if(blk[i])blk[i]=0;
      ter[i]=T.park;vrn[i]=0;
    }
    for(let i2=0;i2<12;i2++){const tx=1351-14+((hsh(i2,1,541)*58)|0),ty=1268-8+((hsh(i2,2,542)*28)|0);if(inb(tx,ty)&&!blk[idx(tx,ty)]&&ter[idx(tx,ty)]===T.park)prop(hsh(tx,ty,543)<0.4?'tree_park':hsh(tx,ty,543)<0.7?'tree_willow':'bush',tx,ty,{s:0});}
    prop('bench',1351+8,1268+12,{s:1});prop('bench',1424-6,1268+12,{s:1});prop('fountain',1351+16,1268+6,{s:0});
    placeB(km-30,my+6,'kpi_block',24,true);
    placeB(km+12,my+4,'kpi_block',24,true);
    placeB(km+24,my-6,'kpi_block',24,true);
    placeB(km-22,my-4,'kpi_block',24,true);
    placeB(km+36,my+4,'kpi_block',24,true);
    placeB(km+48,my-4,'kpi_block',24,true);
  })();
/* ================= 15. АЗС ================= */
  const GASST=[];
  function gasStation(gx,gy,zn){
    for(let yy=gy;yy<gy+6;yy++)for(let xx=gx;xx<gx+7;xx++){
      if(!inb(xx,yy))continue;const i=idx(xx,yy);
      if(ter[i]===T.water||ter[i]===T.road)continue;
      ter[i]=T.concrete;vrn[i]=0;blk[i]=1;
    }
    for(let yy=gy+1;yy<=gy+4;yy++)for(let xx=gx+1;xx<=gx+5;xx++)blk[idx(xx,yy)]=0;
    for(let xx=gx+2;xx<=gx+4;xx++){if(inb(xx,gy+5))blk[idx(xx,gy+5)]=0;}
    prop('gas_canopy',gx+3,gy+1,{s:0});
    prop('gas_pump',gx+1,gy+2,{s:1,meta:'pump'});
    prop('gas_pump',gx+4,gy+2,{s:1,meta:'pump'});
    prop('gas_sign',gx+6,gy+5,{s:1});
    prop('kiosk',gx+1,gy+5,{s:1,loot:'trunk'});
    prop('barrels',gx+5,gy+5,{s:1,loot:'barrels'});
    prop('lamp_b',gx+3,gy+4,{s:1});
    GASST.push({x:gx+3.5,y:gy+3,n:'АЗС • '+(IB.ZONES[zn]?IB.ZONES[zn].n:'')});
  }
  gasStation(1607,904,1); gasStation(1012,1259,27); gasStation(1399,1109,25); gasStation(892,932,2); gasStation(1459,1677,22); gasStation(1548,1911,30); gasStation(1638,1491,21); gasStation(1848,1444,7);   /* батч 36: була у воді (2024,1305) — перенесена в сухий Печерськ */
  gasStation(2352,1585,17); gasStation(2442,1725,19); gasStation(2383,2005,20); gasStation(3231,1072,41); gasStation(3357,2097,43); gasStation(207,699,38); gasStation(326,979,39); gasStation(833,1957,37);
  for(const gs of GASST)keep((gs.x|0)-4,(gs.y|0)-2,(gs.x|0)+4,(gs.y|0)+6);
/* ================= 16. МЕТРО: 52 ВХОДИ НА ПОВЕРХНІ ================= */
  const stations=[];
  for(const st of IB.MSTATIONS){
    prop('metro_m',st.x,st.y,{s:1,meta:st.n});
    blk[idx(st.x,st.y)]=0;
    stations.push({x:st.x,y:st.y,n:st.n});
    keep(st.x-3,st.y-3,st.x+3,st.y+3);
    if(inb(st.x+2,st.y+1)&&blk[idx(st.x+2,st.y+1)]===0)prop('lamp_b',st.x+2,st.y+1,{s:1});
  }
  /* підземні переходи */
  const passages=[
    {a:[1743,1379],b:[1751,1387],n:'ПІДЗЕМНИЙ ПЕРЕХІД — МАЙДАН'},
    {a:[1725,1410],b:[1742,1386],n:'ПІДЗЕМНИЙ ПЕРЕХІД — ХРЕЩАТИК'},
    {a:[1691,1224],b:[1700,1226],n:'ПІДЗЕМНИЙ ПЕРЕХІД — ПОДІЛ'},
    {a:[1749,1445],b:[1740,1449],n:'ПІДЗЕМНИЙ ПЕРЕХІД — ПАЛАЦ СПОРТУ'},
  ];
  for(const p of passages){prop('stairs',p.a[0],p.a[1],{s:0,meta:'pass'});prop('stairs',p.b[0],p.b[1],{s:0,meta:'pass'});}
/* ================= 17. БАЗА ВВ13 • КПІ ================= */
  const BASE={x:1418,y:1325,r:6.5};
  keep(1406,1315,1428,1334);
  prop('sandbag',1410,1320,{s:1});prop('sandbag',1421,1322,{s:1});prop('sandbag',1411,1324,{s:0});
  prop('barr',1410,1324,{s:1});prop('barr',1421,1324,{s:1});prop('tank',1408,1327,{s:1});
  prop('cache',1420,1327,{s:0,loot:'crate'});prop('dumpster',1407,1323,{s:1,loot:'dumpster'});
  prop('lamp_b',1413,1327,{s:1});prop('lamp_b',1421,1329,{s:1});prop('flag',1417,1323,{s:0});
  prop('doorp',1417,1326,{s:0,meta:'vv13'});
/* ================= 17.5 ПІРСИ І ЧОВНИ НА ВОДІ ================= */
  (function(){
    const PIERS=[[2096,1175],[1399,1677],[2239,671],[1887,186],[2513,1519],[2001,1627],[1774,1099]];
    for(const[px,py]of PIERS){if(inb(px,py)&&ter[idx(px,py)]===T.water)prop('pier_w',px,py,{s:0});}
    const BOATS=[[1935,1072],[2061,1603],[2442,2471],[1905,46],[2204,1491],[2383,2377]];
    for(const[bx,by,bt]of BOATS){if(inb(bx,by)&&ter[idx(bx,by)]===T.water)prop(bt,bx,by,{s:0});}
  })();
/* ================= 18. СХОВАНКИ ================= */
  const safes=[
    {x:1614,y:820,n:'КВАРТИРА ВІКТОРА',z:'ОБОЛОНЬ'},
    {x:892,y:745,n:'ХАТА ЛІСНИКА • ПУЩА-ВОДИЦЯ',z:'ПУЩА-ВОДИЦЯ'},
    {x:1691,y:1175,n:'ПОДІЛЬСЬКИЙ ПІДВАЛ',z:'ПОДІЛ'},
    {x:1677,y:1401,n:'СКЛАД БІЛЯ ЗОЛОТИХ ВОРОТ',z:'СТАРЕ МІСТО'},
    {x:2019,y:1621,n:'ТАБІР НА ГІДРОПАРКУ',z:'ГІДРОПАРК'},
    {x:2000,y:1173,n:'КВАРТИРА НА ЛІВОБЕРЕЖЖІ',z:'ЛІВОБЕРЕЖЖЯ • ВОСКРЕСЕНКА'},
    {x:2141,y:1471,n:'СКЛАД У ПРОМЗОНІ ДАРНИЦІ',z:'ДАРНИЦЯ • РЕМБАЗА'},
    {x:1520,y:1470,n:'ГАРАЖ БІЛЯ ВОКАЗАЛУ',z:'СОЛОМ\'ЯНКА'},
    {x:2143,y:792,n:'БУНКЕР ТРОЄЩИНИ',z:'ТРОЄЩИНА'},
    {x:2096,y:1295,n:'ПІДВАЛ РУСАНІВКИ',z:'РУСАНІВКА • БЕРЕЗНЯКИ'},
    {x:2383,y:1631,n:'ПІДВАЛ ХАРКІВСЬКОГО',z:'ХАРКІВСЬКИЙ МАСИВ'},
    {x:2550,y:2049,n:'ХАТА БОРТНИЧІВ',z:'БОРТНИЧІ • АЕРАЦІЯ'},
    {x:1548,y:1865,n:'КВАРТИРА ГОЛОСІЄВА',z:'ГОЛОСІЇВ'},
    {x:1518,y:2377,n:'КОТЕДЖ ФЕОФАНІЇ',z:'ПИРІГІВ • ФЕОФАНІЯ'},
    {x:2024,y:2237,n:'ДАЧА КОНЧА-ЗАСПА',z:'КОНЧА-ЗАСПА'},
    {x:1445,y:1999,n:'ХАТА ТЕРЕМКІВ',z:'ТЕРЕМКИ'},
    {x:1250,y:1649,n:'ПОДВАЛ ЧОКОЛІВКИ',z:'ЧОКОЛІВКА • ЖУЛЯНИ'},
    {x:1422,y:1399,n:'ЛАБОРАНТСЬКА КПІ',z:'КПІ • ПОЛІТЕХНІЧНИЙ'},
    {x:1470,y:1049,n:'ПОДВАЛ КУРЕНІВКИ',z:'КУРЕНІВКА • ВИНОГРАДАР'},
    {x:1049,y:1389,n:'СХОВАНКА СВЯТОШИНА',z:'СВЯТОШИН'},
    {x:833,y:1259,n:'НОВОБІЛИЧІ • ПІДВАЛ',z:'АКАДЕММІСТЕЧКО • НОВОБІЛИЧІ'},
    {x:1049,y:1797,n:'ХАТА БОРЩАГІВКИ',z:'БОРЩАГІВКИ • КРЮКІВЩИНА'},
    {x:730,y:1799,n:'КОТЕДЖ ВИШНЕВОГО',z:'ВИШНЕВЕ'},
    {x:1190,y:2331,n:'ПІДВАЛ ЧАБАНІВ',z:'ХОТІВ • ЧАБАНИ • ГАТНЕ'},
    {x:250,y:900,n:'КОТЕДЖ • БУЧА',z:'БУЧА • ІРПІНЬ'},
    {x:266,y:885,n:'ДАЧА В ІРПНІ',z:'БУЧА • ІРПІНЬ'},
    {x:297,y:494,n:'ХАТА • ГОСТОМЕЛЬ',z:'ГОСТОМЕЛЬ • МОЩУН'},
    {x:356,y:559,n:'ХАТА ЛІСНИКА • МОЩУН',z:'ГОСТОМЕЛЬ • МОЩУН'},
    {x:162,y:400,n:'ХАТА • ВОРЗЕЛЬ',z:'ВОРЗЕЛЬ • МИХАЙЛІВКА'},
    {x:3231,y:979,n:'СХОВАНКА БРОВАРІВ',z:'БРОВАРИ'},
    {x:3315,y:1259,n:'ХАТА КНЯЖИЧІВ',z:'КНЯЖИЧІ • ТРЕБУХІВ'},
    {x:3378,y:2191,n:'ПІДВАЛ БОРИСПОЛЯ',z:'БОРИСПІЛЬ'},
    {x:3472,y:1999,n:'ХАТА ПРОЛІСКІВ',z:'ПРОЛІСКИ • ЩАСЛИВЕ'},
    {x:1816,y:279,n:'ПОДВАЛ ВИШГОРОДА',z:'ВИШГОРОД • ГРЕБЛЯ'},
    {x:2730,y:1150,n:'КОТРИЦЯ БИКІВНІ',z:'БИКІВНЯ • ДЕСНА'},
    {x:1870,y:559,n:'СТОЯНКА МУРОМЦЯ',z:'ДНІПРОВСЬКІ ОСТРОВИ'},
    {x:1739,y:1081,n:'СХОВИЩЕ РИБАЛЬСЬКОГО',z:'ДНІПРОВСЬКІ ОСТРОВИ'},
    {x:2167,y:1771,n:'ДАЧА ДОЛОБЕЦЬКОГО',z:'ДНІПРОВСЬКІ ОСТРОВИ'},
    {x:1470,y:979,n:'ДАЧА ВИНОГРАДАРЯ',z:'КУРЕНІВКА • ВИНОГРАДАР'},
    {x:1874,y:1427,n:'СКЛЕП ПЕЧЕРСЬКА',z:'ПЕЧЕРСЬК • ЛИПКИ'},
  ];
  for(const s of safes)prop('cache',s.x,s.y,{s:0,meta:'safe'});
/* ================= 19. NPC ================= */
  const npcs=[
    {x:1620,y:849,n:'ВАЛЕНТИНА — ТОРГОВКА З ОБЛОНІ',role:'trader'},
    {x:1745,y:1376,n:'СЕРГІЙ — ТАБІР МАЙДАНУ',role:'camp'},
    {x:2001,y:1628,n:'ОЛЯ — МЕДСЕСТРА ГІДРОПАРКУ',role:'medic'},
    {x:1504,y:1963,n:'ПАТОН — ВАРТОВИЙ МОСТУ',role:'guard'},   /* батч 36: стояв У ВОДІ (2085,1511) — тепер на Мості Патона */
    {x:2000,y:1173,n:'ГАНЯ — ЛІВОБЕРЕЖЖЯ',role:'trader2'},
    {x:1418,y:1390,n:'ОЛЕГ — ВАРТОВИЙ КПІ',role:'guard'},
    {x:1698,y:1231,n:'МІКОЛА — РИБАЛКА З ПОШТОВОЇ',role:'trader2'},
    {x:2133,y:811,n:'ОЛЕКСІЙ — ТРОЄЩИНА',role:'camp'},
    {x:2384,y:1650,n:'ЗОЯ — ХАРКІВСЬКИЙ МАСИВ',role:'trader2'},
    {x:1549,y:1837,n:'ГРИЦЬКО — ГОЛОСІЇВСЬКИЙ',role:'camp'},
    {x:202,y:625,n:'ТАРАС — БУЧА',role:'trader2'},
    {x:3253,y:933,n:'ІГОР — БРОВАРИ',role:'trader2'},
    {x:3368,y:2098,n:'ВІРА — БОРИСПІЛЬ',role:'trader2'},
    {x:953,y:1222,n:'СТЕПАН — СВЯТОШИН',role:'guard'},
  ];
  for(const n of npcs){keep((n.x|0)-2,(n.y|0)-2,(n.x|0)+2,(n.y|0)+2);}
  /* радіовежі */
  const towers=[].concat(wdTowers,[
    {x:1198,y:998,n:'ВИШКА СИРЕЦЬ'},
    {x:892,y:1351,n:'ВИШКА СВЯТОШИНА'},
    {x:2100,y:850,n:'ВИШКА ТРОЄЩИНИ'},   /* батч 36: стояла у воді (1918,792) — перенесена у масив */
    {x:2430,y:1165,n:'ВИШКА БИКІВНІ'},
    {x:2561,y:1539,n:'ВИШКА ЧЕРВОНОГО ХУТОРА'},
    {x:237,y:606,n:'ВИШКА ІРПЕНЯ'},
    {x:2442,y:1631,n:'ВИШКА ВИРЛИЦІ'},
    {x:1548,y:792,n:'ВИШКА ОБЛОНІ'},
    {x:2143,y:2471,n:'ВИШКА ЖУКОВОГО'},
    {x:3252,y:885,n:'ВИШКА БРОВАРІВ'},
  ]);
  for(const t of towers){keep((t.x|0)-2,(t.y|0)-2,(t.x|0)+2,(t.y|0)+2);}
/* ================= 20. АВТО ================= */
  const CARS=IB.SPR.CARS;
  const cars=[];
  function addCar(mdl,x,y,dir,drivable,fuel,hp,exact){
    const vr=hsh((x*7+y)|0,3,715)<0.42?(hsh(x|0,y|0,716)<0.5?'a':'b'):null;
    cars.push({mdl,var:vr,x:exact?x:x+0.5,y:exact?y:y+0.5,dir,drivable,fuel,hp,broken:!drivable,looted:false});
  }
  function curbOff(x,y,dir,hw,side){
    const dv=[[1,0],[-1,0],[0,1],[0,-1]][dir];
    const p=side===-1?[dv[1],-dv[0]]:[-dv[1],dv[0]];
    let r=0;while(r<5&&inb(x+p[0]*(r+1),y+p[1]*(r+1))&&ter[idx(x+p[0]*(r+1),y+p[1]*(r+1))]===T.road&&!brg[idx(x+p[0]*(r+1),y+p[1]*(r+1))])r++;
    let l=0;while(l<5&&inb(x-p[0]*(l+1),y-p[1]*(l+1))&&ter[idx(x-p[0]*(l+1),y-p[1]*(l+1))]===T.road&&!brg[idx(x-p[0]*(l+1),y-p[1]*(l+1))])l++;
    const hi=r+0.5-hw-0.07, lo=hw+0.07-(l+0.5);
    return [p,M.max(lo,hi)];
  }
  addCar('vaz',1620,848,0,true,45,95);
  addCar('truck',1596,876,1,true,60,120);
  const MDLS=['vaz','lanos','skoda','taxi','suv','vaz','lanos','truck','vaz','police','skoda','van','lanos','delivery','taxi','ambulance'];
  let carN=2;
  outer:
  for(let y=60;y<H-8;y+=4)for(let x=60;x<W-8;x+=4){
    if(carN>=190)break outer;
    if(ter[idx(x,y)]!==T.road||brg[idx(x,y)]||hsh(x,y,707)>0.3)continue;
    const rm=rdm[idx(x,y)];
    if(rm===15||rm===16)continue;
    const vert=(rm&1||rm&4)&&!(rm&2||rm&8);
    const horiz=(rm&2||rm&8)&&!(rm&1||rm&4);
    const dir=vert?(hsh(x,y,709)<0.5?1:3):(horiz?(hsh(x,y,710)<0.5?0:2):(hsh(x,y,711)<0.5?0:2));
    const mdl=MDLS[ri(0,MDLS.length-1)];
    const[cp,off]=curbOff(x,y,dir,CARS[mdl].wt*0.5);
    addCar(mdl,x+0.5+cp[0]*off,y+0.5+cp[1]*off,dir,hsh(x,y,712)<0.6,15+M.round(55*hsh(x,y,713)),70+M.round(30*hsh(x,y,714)),true);
    carN++;
  }
  /* ключові авто біля вузлів */
  addCar('skoda',1744,1382,3,true,25,70); addCar('skoda',2001,1730,2,true,38,79); addCar('vaz',1695,1221,1,true,51,88); addCar('truck',2024,1504,0,true,64,97); addCar('skoda',1695,1221,3,true,37,106); addCar('vaz',1533,1352,2,true,50,115); addCar('lanos',1417,1324,1,true,63,74); addCar('taxi',1747,1382,0,true,36,83); addCar('suv',2323,1501,3,true,49,92); addCar('vaz',2472,1742,2,true,62,101); addCar('vaz',207,559,1,true,35,110); addCar('skoda',3252,885,0,true,48,119); addCar('lanos',773,1855,3,true,61,78); addCar('skoda',1459,1953,2,true,34,87); addCar('vaz',1942,1571,1,true,47,96); addCar('suv',2174,829,0,true,60,105);
/* ================= 21. ДЕРЕВА + ЛІСИ ================= */
  for(let y=4;y<H-4;y+=2)for(let x=4;x<W-4;x+=2){
    const i=idx(x,y);
    if(ter[i]!==T.grass||blk[i])continue;
    const r=hsh(x,y,808);
    const z=zone[i];
    if(z===45||z===39||z===40||z===16||z===2){
      if(r<0.10)prop('pine',x,y,{s:0});
      else if(r<0.16)prop('tree_s',x,y,{s:0});
      else if(r<0.20)prop('tree_big',x,y,{s:0});
      else if(r<0.23)prop('tree_o2',x,y,{s:0});
      else if(r<0.26)prop('bush',x,y,{s:0});
      continue;
    }
    if(z===38){
      if(r<0.07){const tw=hsh(x,y,821);prop(tw<0.3?'tree_a':tw<0.6?'tree_b':tw<0.85?'tree_o2':'tree_big',x,y,{s:0});}
      else if(r<0.11)prop('bush',x,y,{s:0});
      continue;
    }
    if(z===9||z===10){
      if(r<0.10){const tw=hsh(x,y,823);prop(tw<0.4?'tree_p':tw<0.7?'tree_willow':tw<0.9?'tree_o':'tree_big',x,y,{s:0});}
      else if(r<0.13)prop('bush',x,y,{s:0});
      continue;
    }
    const p=(z===4||z===5||z===6||z===7)?0.05:0.07;
    if(r<p){const tw=hsh(x,y,818);prop(tw<0.38?'tree_o':tw<0.58?'tree_o2':tw<0.72?'tree_b':tw<0.84?'tree_big':tw<0.92?'tree_p':'tree_a',x,y,{s:0});}
    else if(r<p+0.024)prop('bush',x,y,{s:0});
  }
  for(let y=8;y<H-8;y+=6)for(let x=8;x<W-8;x+=6){
    if(ter[idx(x,y)]!==T.sidewalk||blk[idx(x,y)])continue;
    if(hsh(x,y,909)<0.5)prop(hsh(x,y,910)<0.5?'lamp':'lamp_b',x,y,{s:1});
  }
  for(let y=8;y<H-8;y++)for(let x=8;x<W-8;x++){
    if(ter[idx(x,y)]!==T.sidewalk||blk[idx(x,y)])continue;
    const r=hsh(x,y,812);
    if(r<0.04)prop(r<0.013?'tree_o':r<0.023?'tree_b':r<0.033?'tree_o2':'tree_chestnut',x,y,{s:0});
  }
/* ================= 22. ТРОТУАРИ ДРУГИЙ ПРОХІД ================= */
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
    const i=idx(x,y);
    if(ter[i]!==T.grass&&ter[i]!==T.field)continue;
    if(blk[i])continue;
    let near=false;
    for(const[ddx,ddy]of[[1,0],[-1,0],[0,1],[0,-1]]){if(inb(x+ddx,y+ddy)&&ter[idx(x+ddx,y+ddy)]===T.road)near=true;}
    if(near&&hsh(x,y,78)<0.88)ter[i]=T.sidewalk;
  }
/* ================= 23. ЧИСТІ ЗОНИ КЛЮЧОВИХ ТОЧОК ================= */
  function clearArea(cx,cy,r){
    for(let yy=M.max(1,M.floor(cy-r));yy<=M.min(H-2,M.ceil(cy+r));yy++)
    for(let xx=M.max(1,M.floor(cx-r));xx<=M.min(W-2,M.ceil(cx+r));xx++){
      const i=idx(xx,yy);
      if(ter[i]===T.water)continue;
      if(blk[i]===4)continue;
      if(blk[i])blk[i]=0;
    }
  }
  for(const s of safes)clearArea(s.x+0.5,s.y+0.5,2.2);
  for(const st of stations)clearArea(st.x+0.5,st.y+0.5,2.4);
  for(const gs of GASST)clearArea(gs.x,gs.y+3.8,2.4);
  for(const n of npcs)clearArea(n.x,n.y,1.6);
  for(const t of towers)clearArea(t.x,t.y,1.6);
  for(const c of cars)clearArea(c.x,c.y,0.55);
  for(const p of passages){clearArea(p.a[0]+0.5,p.a[1]+0.5,1.6);clearArea(p.b[0]+0.5,p.b[1]+0.5,1.6);}
  for(const l of lms){
    clearArea(l.x+l.wT/2,l.y-1,2.2);
    clearArea(l.x-1,l.y+l.dT/2,2.2);
    clearArea(l.x+l.wT+0.5,l.y+l.dT/2,2.2);
    clearArea(l.x+l.wT/2,l.y+l.dT+1,2.2);
  }
  clearArea(BASE.x,BASE.y+2,3.2);
  /* база: відновити корпус */
  for(let yy=1316;yy<=1319;yy++)for(let xx=1413;xx<=1417;xx++){const ii=idx(xx,yy);if(inb(xx,yy)){blk[ii]=1;ter[ii]=T.concrete;}}
/* ================= 24. АУДИТ ПРОХІДНОСТІ ================= */
  (function(){
    const spawnX=BASE.x+2,spawnY=BASE.y+7;
    const seen=new Uint8Array(W*H);
    const q=[[spawnX|0,spawnY|0]];
    seen[idx(spawnX|0,spawnY|0)]=1;
    let reach=0;
    while(q.length){
      const[cx,cy]=q.pop();
      reach++;
      for(const[ddx,ddy]of[[1,0],[-1,0],[0,1],[0,-1]]){
        const nx=cx+ddx,ny=cy+ddy;
        if(!inb(nx,ny))continue;
        const ii=idx(nx,ny);
        if(seen[ii])continue;
        if(blk[ii]||ter[ii]===T.water)continue;
        seen[ii]=1;q.push([nx,ny]);
      }
    }
    const POIS=[];
    for(const st of stations)POIS.push([st.x,st.y]);
    for(const s of safes)POIS.push([s.x,s.y]);
    for(const n of npcs)POIS.push([n.x|0,n.y|0]);
    for(const g of GASST)POIS.push([g.x|0,(g.y|0)+3]);
    for(const l of lms)POIS.push([l.x+(l.wT>>1),l.y+l.dT]);
    POIS.push([BASE.x|0,(BASE.y|0)+2]);
    let carved=0;
    for(const[px,py]of POIS){
      if(!inb(px,py))continue;
      let ok=false;
      outer1:
      for(let rr=0;rr<=3&&!ok;rr++)for(let dy=-rr;dy<=rr;dy++)for(let dx=-rr;dx<=rr;dx++){
        const nx=px+dx,ny=py+dy;
        if(inb(nx,ny)&&seen[idx(nx,ny)]){ok=true;break outer1;}
      }
      if(ok)continue;
      let best=null,bd=1e9;
      for(let yy=M.max(2,py-80);yy<M.min(H-2,py+80);yy+=2)for(let xx=M.max(2,px-90);xx<M.min(W-2,px+90);xx+=2){
        if(seen[idx(xx,yy)]){const d=(xx-px)*(xx-px)+(yy-py)*(yy-py);if(d<bd){bd=d;best=[xx,yy];}}
      }
      if(!best)continue;
      let cx=px,cy=py;
      while(cx!==best[0]){
        cx+=cx<best[0]?1:-1;
        for(let dy=0;dy<=1;dy++){
          const ii=idx(cx,cy+dy);
          if(inb(cx,cy+dy)&&blk[ii]===1){blk[ii]=0;if(ter[ii]===T.concrete)ter[ii]=T.pave;}
        }
      }
      while(cy!==best[1]){
        cy+=cy<best[1]?1:-1;
        for(let dx=0;dx<=1;dx++){
          const ii=idx(cx+dx,cy);
          if(inb(cx+dx,cy)&&blk[ii]===1){blk[ii]=0;if(ter[ii]===T.concrete)ter[ii]=T.pave;}
        }
      }
      carved++;
      const q2=[[best[0],best[1]]];
      while(q2.length){
        const[a,b]=q2.pop();
        if(!inb(a,b))continue;
        const ii=idx(a,b);
        if(seen[ii]||blk[ii]||ter[ii]===T.water)continue;
        seen[ii]=1;q2.push([a+1,b],[a-1,b],[a,b+1],[a,b-1]);
      }
    }
    IB.AUDIT={reach,carved};
  })();
/* ================= 24.5 ДОБИВКА ДО 8500 БУДІВЕЛЬ ================= */
  (function(){
    for(const st of IB.MSTATIONS)keep(st.x-3,st.y-3,st.x+3,st.y+3);
    keep(1406,1315,1428,1334);   /* база ВВ13 */
    keep(2204,2421,2243,2451);   /* ТЕЦ footprint з підходом */
    const FILL=['khrus','khrus2','khrus3','garage','dacha1','dacha2','vill1','vill2','cottage2_b','villa_r','shop1','attic','magazin'];
    const CITY_Z={1:1,3:1,4:1,5:1,7:1,11:1,12:1,13:1,14:1,15:1,17:1,18:1,19:1,21:1,22:1,23:1,24:1,25:1,26:1,27:1,28:1,29:1,30:1,31:1,32:1,37:1,41:1,43:1,46:1,47:1,48:1};
    for(let p=0;p<6&&blds.length<8500;p++){
      const jx=(p%2), jy=((p>>1)%2);
      for(let by=8+jy;by<H-8&&blds.length<8500;by+=2){
        for(let bx=8+jx;bx<W-8&&blds.length<8500;bx+=2){
          const z=zone[idx(bx+2,by+2)];
          if(!CITY_Z[z])continue;
          const t=ter[idx(bx,by)];
          if(t!==T.grass&&t!==T.sidewalk&&t!==T.field)continue;
          const cat=FILL[(hsh(bx+p*17,by+p*31,3311)*FILL.length)|0];
          placeB(bx,by,cat,z);
        }
      }
    }
    IB.FILL_N=blds.length;
  })();
/* ================= 25. МІНІКАРТА ================= */
  const mm=IB.mk(W,H);const g=mm.g;
  const MC={[T.grass]:'#1c3a1e',[T.park]:'#225028',[T.field]:'#3e4422',[T.sidewalk]:'#3a3f4a',[T.pave]:'#40444e',[T.cobble]:'#3a3830',
    [T.concrete]:'#2e3138',[T.plaza]:'#4e2a20',[T.rubble]:'#2e3138',[T.dirt]:'#3a3228',[T.sand]:'#565638',[T.rail]:'#40404a',[T.water]:'#1c3860',[T.road]:'#4c4c55',[T.rock]:'#43474f'};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){g.fillStyle=MC[ter[idx(x,y)]]||'#1c3a1e';g.fillRect(x,y,1,1);}
  for(const b of blds){g.fillStyle='#5a606c';g.fillRect(b.x,b.y,b.wT,b.dT);}
  for(const l of lms){g.fillStyle='#f0d050';g.fillRect(l.x,l.y,l.wT,l.dT);}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(elev[idx(x,y)]>=2){g.fillStyle='#ffffff10';g.fillRect(x,y,1,1);}}
/* ================= 26. СВІТ ================= */
  const world={W,H,ter,vrn,rdm,elev,zone,blk,brg,blds,lms,props,cars,stations,passages,safes,npcs,towers,mm,base:BASE,gas:GASST,
    bridges:[[801,'ПІВНІЧНИЙ МІСТ',1935],[969,'ПОДІЛЬСЬКО-ВОСКРЕСЕНСЬКИЙ МІСТ',1966],[1504,'МІСТ ПАТОНА',1966],[1733,'ПІВДЕННИЙ МІСТ',2055],[951,'ДЕСНЯНСЬКИЙ МІСТ',2442],[1141,'ТРУХАНІВ МІСТ',1739],[1547,'МЕТРОМІСТ М1',1942],[158,'ВИШГОРОДСЬКА ГРЕБЛЯ',1942],[1742,'МІСТ • ГОЛОСІЇВСЬКЕ ОЗЕРО',1631],[1676,'МІСТ • НАТАЛКІВСЬКЕ',1424],[669,'МІСТ • СОНЯЧНЕ ОЗЕРО',2264],[185,'ПІРНІВСЬКА ДАМБА',1914],[1518,'МІСТ • ВИРЛИЦЯ',2541]],
    ridx:idx,inb,clearArea,shoreX,
    lake:{x:2096,y:1175,n:'ОЗЕРО ТЕЛЬБІН'},
    mtn:{x:2016,y:1610,n:'ПАГОРБ МОНУМЕНТА'},
    villages:[
      {x:1816,y:279,n:'МІСТО ВИШГОРОД'},
      {x:207,y:559,n:'МІСТО БУЧА'},
      {x:266,y:885,n:'МІСТО ІРПІНЬ'},
      {x:302,y:466,n:'МІСТО ГОСТОМЕЛЬ'},
      {x:162,y:400,n:'СЕЛО ВОРЗЕЛЬ'},
      {x:204,y:480,n:'СЕЛО МИХАЙЛІВКА-РУБЕЖІВКА'},
      {x:356,y:559,n:'СЕЛО МОЩУН'},
      {x:3252,y:885,n:'МІСТО БРОВАРИ'},
      {x:3315,y:652,n:'СЕЛО КНЯЖИЧІ'},
      {x:3367,y:1211,n:'СЕЛО ТРЕБУХІВ'},
      {x:3378,y:2143,n:'МІСТО БОРИСПІЛЬ'},
      {x:3440,y:2051,n:'СЕЛО ПРОЛІСКИ'},
      {x:3398,y:2143,n:'СЕЛО ЩАСЛИВЕ'},
      {x:749,y:1855,n:'МІСТО ВИШНЕВЕ'},
      {x:952,y:1957,n:'СЕЛО КРЮКІВЩИНА'},
      {x:1071,y:1725,n:'СЕЛО ПЕТРОПАВЛІВСЬКА БОРЩАГІВКА'},
      {x:869,y:1647,n:'СЕЛО СОФІЇВСЬКА БОРЩАГІВКА'},
      {x:1190,y:2331,n:'СЕЛО ЧАБАНИ'},
      {x:1100,y:2471,n:'СЕЛО ГАТНЕ'},
      {x:1250,y:2377,n:'СЕЛО ХОТІВ'},
      {x:1369,y:2423,n:'СЕЛО НОВОСІЛКИ'},
      {x:1309,y:2517,n:'СЕЛО КРУГЛИК'},
      {x:2681,y:1553,n:'ЧЕРВОНИЙ ХУТІР'},
      {x:2531,y:1165,n:'ЛІСОВИЙ МАСИВ'},
      {x:2204,y:2563,n:'СМТ ТРИПІЛЛЯ • ТЕЦ'},
      {x:1820,y:212,n:'ПІРНІВ'},
      {x:2102,y:304,n:'НОВІ ПЕТРІВЦІ'},   /* батч 36: була у воді (1868,282) — перенесена на лівий берег за греблею */
      {x:1852,y:420,n:'ДЕНЬБИНСЬКІ ЛУГИ'},
    ],
    freeSpot:(x,y,maxR=6)=>{
      x|=0;y|=0;
      if(!inb(x,y))return {x:M.max(3,M.min(W-4,x)),y:M.max(3,M.min(H-4,y))};
      if(!blk[idx(x,y)]&&ter[idx(x,y)]!==T.water)return {x:x+0.5,y:y+0.5};
      for(let r=1;r<=maxR;r++){
        let best=null,bd=1e9;
        for(let yy=y-r;yy<=y+r;yy++)for(let xx=x-r;xx<=x+r;xx++){
          if(!inb(xx,yy)||blk[idx(xx,yy)]||ter[idx(xx,yy)]===T.water)continue;
          const d=(xx-x)*(xx-x)+(yy-y)*(yy-y);
          if(d<bd){bd=d;best={x:xx+0.5,y:yy+0.5};}
        }
        if(best)return best;
      }
      return null;
    },
    zoneAt:(x,y)=>inb(x|0,y|0)?zone[idx(x|0,y|0)]:0,
    zoneName:z=>IB.ZONES[z]?IB.ZONES[z].n:'—',
    danger:z=>IB.ZONES[z]?IB.ZONES[z].d:0,
    elevAt:(x,y)=>inb(x|0,y|0)?elev[idx(x|0,y|0)]:0,
    solid:(x,y)=>{x|=0;y|=0;if(!inb(x,y))return true;return blk[idx(x,y)]!==0;},
  };
  IB.WORLD=world;
  return world;
};

/* ================================================================
   МЕТРО — 52 СТАНЦІЇ ЗА РЕАЛЬНОЮ СХЕМОЮ КИЇВСЬКОГО МЕТРОПОЛІТЕНУ.
   Координати входів = фінальні тайли поверхні (projected з реальних
   широти/довготи). Лінії — в порядку станцій маршруту. Пересадки:
     Театральна ↔ Золоті ворота; Хрещатик ↔ Майдан Незалежності;
     Пл. Українських Героїв ↔ Палац спорту.
   ================================================================ */
IB.MSTATIONS=[
  {x:742,y:1176,n:'АКАДЕММІСТЕЧКО',line:1},
  {x:837,y:1200,n:'ЖИТОМИРСЬКА',line:1},
  {x:948,y:1217,n:'СВЯТОШИН',line:1},
  {x:1063,y:1233,n:'НИВКИ',line:1},
  {x:1191,y:1252,n:'БЕРЕСТЕЙСЬКА',line:1},
  {x:1289,y:1298,n:'ШУЛЯВСЬКА',line:1},
  {x:1396,y:1291,n:'ПОЛІТЕХНІЧНИЙ ІНСТИТУТ',line:1},
  {x:1544,y:1324,n:'ВОКАЗАЛЬНА',line:1},
  {x:1646,y:1404,n:'УНІВЕРСИТЕТ',line:1},
  {x:1722,y:1407,n:'ТЕАТРАЛЬНА',line:1},
  {x:1744,y:1382,n:'ХРЕЩАТИК',line:1},
  {x:1833,y:1404,n:'АРСЕНАЛЬНА',line:1},
  {x:1884,y:1445,n:'ДНІПРО',line:1},
  {x:2047,y:1644,n:'ГІДРОПАРК',line:1},
  {x:2171,y:1571,n:'ЛІВОБЕРЕЖНА',line:1},
  {x:2323,y:1501,n:'ДАРНИЦЯ',line:1},
  {x:2439,y:1466,n:'ЧЕРНІГІВСЬКА',line:1},
  {x:2472,y:1308,n:'ЛІСОВА',line:1},
  {x:1613,y:725,n:'ГЕРОЇВ ДНІПРА',line:2},
  {x:1604,y:826,n:'МІНСЬКА',line:2},
  {x:1603,y:892,n:'ОБОЛОНЬ',line:2},
  {x:1586,y:977,n:'ПОЧАЙНА',line:2},
  {x:1628,y:1141,n:'ТАРАСА ШЕВЧЕНКА',line:2},
  {x:1697,y:1186,n:'КОНТРАКТОВА ПЛОЩА',line:2},
  {x:1715,y:1246,n:'ПОШТОВА ПЛОЩА',line:2},
  {x:1746,y:1380,n:'МАЙДАН НЕЗАЛЕЖНОСТІ',line:2},
  {x:1737,y:1445,n:'ПЛОЩА УКРАЇНСЬКИХ ГЕРОЇВ',line:2},
  {x:1621,y:1466,n:'ОЛІМПІЙСЬКА',line:2},
  {x:1649,y:1585,n:'ПАЛАЦ «УКРАЇНА»',line:2},
  {x:1656,y:1683,n:'ЛИБІДСЬКА',line:2},
  {x:1610,y:1784,n:'ДЕМІЇВСЬКА',line:2},
  {x:1541,y:1806,n:'ГОЛОСІЇВСЬКА',line:2},
  {x:1497,y:1873,n:'ВАСИЛЬКІВСЬКА',line:2},
  {x:1456,y:1879,n:'ВИСТАВКОВИЙ ЦЕНТР',line:2},
  {x:1467,y:1946,n:'ІПОДРОМ',line:2},
  {x:1539,y:2031,n:'ТЕРЕМКИ',line:2},
  {x:1198,y:998,n:'СИРЕЦЬ',line:3},
  {x:1345,y:1098,n:'ДОРОГОЖИЧІ',line:3},
  {x:1463,y:1163,n:'ЛУК\'ЯНІВСЬКА',line:3},
  {x:1701,y:1393,n:'ЗОЛОТІ ВОРОТА',line:3},
  {x:1746,y:1449,n:'ПАЛАЦ СПОРТУ',line:3},
  {x:1837,y:1488,n:'КЛОВСЬКА',line:3},
  {x:1931,y:1540,n:'ПЕЧЕРСЬКА',line:3},
  {x:1942,y:1666,n:'ЗВІРИНЕЦЬКА',line:3},
  {x:2001,y:1730,n:'ВИДУБИЧІ',line:3},
  {x:2251,y:1880,n:'СЛАВУТИЧ',line:3},
  {x:2335,y:1932,n:'ОСОКОРКИ',line:3},
  {x:2299,y:1844,n:'ПОЗНЯКИ',line:3},
  {x:2468,y:1742,n:'ХАРКІВСЬКА',line:3},
  {x:2542,y:1645,n:'ВИРЛИЦЯ',line:3},
  {x:2603,y:1579,n:'БОРИСПІЛЬСЬКА',line:3},
  {x:2701,y:1553,n:'ЧЕРВОНИЙ ХУТІР',line:3},
];
/* лінії тунелів (індекси в MSTATIONS = маршрут) */
IB.MLINES=[
  [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],      /* М1 червона */
  [18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35],   /* М2 синя */
  [36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51],  /* М3 зелена */
];
/* пересадні вузли (коридори між залами) */
IB.MTRANSFERS=[['ТЕАТРАЛЬНА','ЗОЛОТІ ВОРОТА'],['ХРЕЩАТИК','МАЙДАН НЕЗАЛЕЖНОСТІ'],['ПЛОЩА УКРАЇНСЬКИХ ГЕРОЇВ','ПАЛАЦ СПОРТУ']];
/* депо: [назва, x, y, назва станції-вузла] */
IB.MDEPOS=[['ДАРНИЦЬКЕ ДЕПО М1',2442,1417,'ДАРНИЦЯ'],['ОБОЛОНСЬКЕ ДЕПО М2',1625,773,'МІНСЬКА'],['ХАРКІВСЬКЕ ДЕПО М3',2656,1529,'ЧЕРВОНИЙ ХУТІР']];
IB.ZONES_M=[{k:'MET',n:'МЕТРО • ТУНЕЛІ',d:2}];
for(const st of IB.MSTATIONS)IB.ZONES_M.push({k:'M'+st.n,n:'МЕТРО • '+st.n,d:1});

IB.BLD_FLOORS=function(b){
  const F={panel9:4,panel9b:4,panel9_dmg:3,admin4:4,admin3:3,factory:2,factory2:2,
    khrus:2,khrus2:2,khrus3:2,khrus_dmg:2,hist2:2,hist2b:2,hist2c:2,hist3:3,hist4:4,shop1:2,shop2:2,
    dacha1:2,dacha2:2,dacha3:2,
    panel_c1:4,panel_c2:4,panel_c3:5,tower_g:5,fnmarket:2,vill1:2,vill2:2,
    retroA:2,retroB:2,retroC:3,retroD:2,retroE:1,towerb1:5,towerb2:6,bhouse1:2,bhouse2:2,
    wood1:1,wood2:1,cottage_b:2,panel_b1:4,panel_b2:4,panel_v1:4,
    moderna:6,buscenter:5,stalin:4,attic:3,clinic:2,
    obol_tower:6,podil_merch:2,old_manor:3,khres_grand:6,pech_villa:3,
    left_panel:5,ind_hangar:2,kpi_block:4,solom_stal:4,holos_tower:7,troj_panel:5,market:1,school:3,kdg:2,tower16:7,glass:6,zhek:2,mall:3,
    panel14:7,depo_m:2,hangar:2,gym:2,rinok:2,
    atlas_gol:9,atlas_dar:5,atlas_des:5,atlas_dnp:9,atlas_obo:9,atlas_pech:10,atlas_pod:5,atlas_svt:5,atlas_sol:9,atlas_shv:5};
  return F[b.cat]||2;
};
IB.MROOMS=[];

IB.buildMetro=function(){
  const W=3500,H=2856;
  const T=IB.TER;
  const ter=new Uint8Array(W*H),vrn=new Uint8Array(W*H),rdm=new Uint8Array(W*H),
        elev=new Uint8Array(W*H), zone=new Uint8Array(W*H), blk=new Uint8Array(W*H),
        brg=new Uint8Array(W*H);
  const idx=(x,y)=>y*W+x, inb=(x,y)=>x>=0&&y>=0&&x<W&&y<H;
  const hsh=IB.hsh, ri=IB.ri, M=IB.M;
  ter.fill(T.rock);
  vrn.fill(0);
  blk.fill(1);
  const props=[];let propId=0;
  function prop(t,x,y,o={}){
    const p={id:propId++,t,x:x+0.5,y:y+0.5,s:!!o.s,loot:o.loot||null,looted:false,meta:o.meta||null};
    props.push(p);return p;
  }
  function carve(x,y,tt){
    if(!inb(x,y))return;
    const i=idx(x,y);
    ter[i]=tt;blk[i]=0;vrn[i]=0;elev[i]=0;
  }
  function segH(x0,x1,y){
    const st=x0<=x1?1:-1;const pts=[];
    for(let x=x0;x!==x1+st;x+=st){
      carve(x,y-1,T.tunnel);carve(x,y,T.track);carve(x,y+1,T.tunnel);
      pts.push([x,y]);
    }
    return pts;
  }
  function segV(y0,y1,x){
    const st=y0<=y1?1:-1;const pts=[];
    for(let y=y0;y!==y1+st;y+=st){
      carve(x-1,y,T.tunnel);carve(x,y,T.track);carve(x+1,y,T.tunnel);
      pts.push([x,y]);
    }
    return pts;
  }
  const lampPts=[];
  /* маршрут L-подібний з меандром */
  function tunnel(a,b,seed){
    const mx=M.round((a[0]+b[0])/2+hsh(seed,1,10)*14-7);
    const my=M.round((a[1]+b[1])/2+hsh(seed,2,11)*14-7);
    const p1=segH(a[0],mx,a[1]);lampPts.push(...p1.filter((_,i)=>i%5===2));
    const p2=segV(a[1],my,mx);lampPts.push(...p2.filter((_,i)=>i%5===2));
    const p3=segH(mx,b[0],my);lampPts.push(...p3.filter((_,i)=>i%5===2));
    const p4=segV(my,b[1],b[0]);lampPts.push(...p4.filter((_,i)=>i%5===2));
  }
  /* ---- 52 ЗАЛИ СТАНЦІЙ ---- */
  const stations=[];
  for(let si=0;si<IB.MSTATIONS.length;si++){
    const s=IB.MSTATIONS[si],x=s.x,y=s.y;
    for(let yy=y-2;yy<=y+2;yy++)for(let xx=x-4;xx<=x+4;xx++)carve(xx,yy,T.plat);
    for(let xx=x-7;xx<=x+7;xx++)carve(xx,y+3,T.track);
    carve(x,y-2,T.plat);
    prop('stairs',x,y-2,{s:0,meta:'up'});
    blk[idx(x,y-2)]=0;
    prop('metro_m2',x-2,y,{s:0});
    prop('bench',x+3,y-1,{s:1});
    if(hsh(x,y,101)<0.8)prop('shelf',x+3,y+1,{s:1,loot:'metro'});
    if(hsh(x,y,102)<0.6)prop('shelf',x-3,y+1,{s:1,loot:'metro'});
    if(hsh(x,y,103)<0.5)prop('barrels',x-4,y+2,{s:1,loot:'barrels'});
    lampPts.push([x,y]);
    if(hsh(x,y,134)<0.72)prop('arcade_vend',x-3,y-1,{s:1});
    if(hsh(x,y,135)<0.55)prop('arcade1',x+2,y-2,{s:1});
    if(hsh(x,y,136)<0.4)prop('arcade_pin',x-1,y+1,{s:1});
    if(hsh(x,y,137)<0.3)prop('arcade_dance',x+4,y-2,{s:1});
    if(hsh(x,y,138)<0.35)prop('arcade_claw',x-4,y-1,{s:1});
    if(hsh(x,y,139)<0.4)prop('arcade_cash',x+3,y-2,{s:1});
    const wn=1+((hsh(x,y,131)*3)|0);
    for(let wi=0;wi<wn;wi++){
      const wx2=x+1+wi*5;
      if(wx2+2<W-4&&inb(wx2,y+3)){
        const kind=wi===0?'wagon_a':((hsh(x,wi,132)<0.5?'wagon_b':'wagon_c'));
        prop(kind,wx2,y+3,{s:1});
      }
    }
    stations.push({x,y,n:s.n});
  }
  /* ---- ТУНЕЛІ ТРЬОХ ЛІНІЙ ---- */
  for(let li=0;li<IB.MLINES.length;li++){
    const line=IB.MLINES[li];
    for(let k=0;k<line.length-1;k++){
      const a=IB.MSTATIONS[line[k]],b=IB.MSTATIONS[line[k+1]];
      tunnel([a.x,a.y+3],[b.x,b.y+3],li*17+k*7+3);
    }
  }
  /* ---- ПЕРЕСАДНІ КОРИДОРІ ---- */
  for(let ti=0;ti<IB.MTRANSFERS.length;ti++){
    const[a,b]=IB.MTRANSFERS[ti];
    const sa=stations.find(s=>s.n===a),sb=stations.find(s=>s.n===b);
    if(!sa||!sb)continue;
    const corridor=(x0,y0,x1,y1)=>{
      let cx=x0,cy=y0;
      while(cx!==x1){cx+=cx<x1?1:-1;carve(cx,cy,T.plat);lampPts.push([cx,cy]);}
      while(cy!==y1){cy+=cy<y1?1:-1;carve(cx,cy,T.plat);lampPts.push([cx,cy]);}
    };
    corridor(sa.x+4,sa.y,sb.x-4,sb.y);
    prop('metro_m2',M.round((sa.x+sb.x)/2),sa.y,{s:0});
  }
  /* ---- ДЕПО ---- */
  for(const[name,dx,dy,near]of IB.MDEPOS){
    const st=stations.find(s=>s.n===near);
    if(!st)continue;
    tunnel([st.x,st.y+3],[dx,dy],77);
    for(let yy=dy-3;yy<=dy+3;yy++)for(let xx=dx-6;xx<=dx+6;xx++)carve(xx,yy,T.plat);
    for(let xx=dx-9;xx<=dx+9;xx++)carve(xx,dy+4,T.track);
    prop(kind_wagon(dx,dy),dx-2,dy+4,{s:1});
    prop(kind_wagon(dx,dy),dx+1,dy+4,{s:1});
    prop('fdoor',dx+4,dy-2,{s:1});
    prop('fbox',dx+5,dy,{s:1,loot:'parts'});
    prop('lamp_m',dx,dy,{s:0});
    lampPts.push([dx,dy]);
    IB.MROOMS.push({x:dx,y:dy,srv:false,n:name,ty:'depot',letter:'D'});
  }
  function kind_wagon(x,y){return hsh(x,y,141)<0.5?'wagon_a':'wagon_b';}
  /* ---- ЛАБІРИНТНІ ВІДГАЛУДКИ ---- */
  for(let bi=0;bi<40;bi++){
    const base=lampPts[(hsh(bi,4,77)*lampPts.length)|0];
    if(!base)continue;
    let cx=base[0],cy=base[1];
    const len=4+((hsh(bi,5,78)*5)|0);
    for(let st=0;st<len;st++){
      const dir=(hsh(bi,st,79)*4)|0;
      if(dir===0){const p=segH(cx,cx+3,cy);cx+=3;lampPts.push(p[2]);}
      else if(dir===1){const p=segH(cx,cx-3,cy);cx-=3;lampPts.push(p[2]);}
      else if(dir===2){const p=segV(cy,cy+3,cx);cy+=3;lampPts.push(p[2]);}
      else {const p=segV(cy,cy-3,cx);cy-=3;lampPts.push(p[2]);}
    }
    if(bi%3===2){
      const rt=hsh(bi,9,133);
      const srv=rt<0.28,wrk=rt>=0.28&&rt<0.5,boil=rt>=0.5&&rt<0.66,pump=rt>=0.66&&rt<0.82;
      for(let yy=cy-2;yy<=cy+2;yy++)for(let xx=cx-3;xx<=cx+3;xx++)carve(xx,yy,T.plat);
      if(srv){
        prop('rack',cx-2,cy-1,{s:1});prop('rack',cx-1,cy-1,{s:1});prop('rack',cx,cy-1,{s:1});
        prop('shelf',cx+2,cy,{s:1,loot:'metro'});
        prop('corpse',cx-2,cy+1,{s:0});
      } else if(wrk){
        prop('bench_w',cx,cy-1,{s:1,meta:'craft'});
        prop('barrels',cx-2,cy+1,{s:1,loot:'barrels'});
        prop('shelf',cx+2,cy,{s:1,loot:'metro'});
      } else if(boil){
        prop('fboiler',cx-2,cy-1,{s:1});prop('fboiler',cx,cy-1,{s:1});
        prop('fpipe_valve',cx+2,cy-1,{s:1});prop('fpipe_bend',cx-2,cy+1,{s:1});
        prop('barrels',cx+2,cy+1,{s:1,loot:'barrels'});
        prop('shelf',cx,cy+1,{s:1,loot:'metro'});
      } else if(pump){
        prop('fpiston',cx-2,cy-1,{s:1});prop('fpiston',cx-1,cy-1,{s:1});
        prop('fpipe_glass',cx+1,cy,{s:1});prop('fpipe_valve',cx-2,cy+1,{s:1});
        prop('fbox',cx+2,cy+1,{s:1});
      } else {
        prop('fmachine',cx-2,cy-1,{s:1});prop('fmachine2',cx,cy-1,{s:1});
        prop('fconveyor',cx+1,cy+1,{s:1});prop('frobot',cx-2,cy+1,{s:1});
        prop('fbox',cx+2,cy,{s:1});prop('fscreen',cx,cy+1,{s:1});
      }
      prop('lamp_m',cx,cy,{s:0});
      lampPts.push([cx,cy]);
      const rn=srv?'СЕРВЕРНА':wrk?'МАЙСТЕРНЯ':boil?'КОТЕЛЬНЯ':pump?'НАСОСНА':'ЦЕХ';
      const ri2=srv?'C':wrk?'V':boil?'K':pump?'N':'Z';
      IB.MROOMS.push({x:cx,y:cy,srv,n:rn,ty:srv?'srv':wrk?'wrk':boil?'boil':pump?'pump':'hall',letter:ri2});
    } else {
      for(let yy=cy-1;yy<=cy+1;yy++)for(let xx=cx-1;xx<=cx+1;xx++)carve(xx,yy,T.tunnel);
      prop('shelf',cx,cy,{s:1,loot:'metro'});
      if(hsh(cx,cy,80)<0.5)prop('barrels',cx+1,cy+1,{s:1,loot:'barrels'});
      if(hsh(cx,cy,81)<0.35)prop('corpse',cx-1,cy,{s:0});
      if(hsh(cx,cy,82)<0.3)prop('fbox',cx+1,cy-1,{s:1});
      if(hsh(cx,cy,83)<0.25)prop('barric_win',cx-1,cy-1,{s:1});
    }
  }
  /* ---- ЗАПОВНЕННЯ ТУНЕЛІВ ---- */
  for(const[px,py]of lampPts){
    const r=hsh(px,py,741);
    if(!inb(px,py)||blk[idx(px,py)])continue;
    if(r<0.05)prop('barric_win',px,py,{s:1});
    else if(r<0.09)prop('barric_door',px,py,{s:1});
    else if(r<0.13)prop('fpipe_h',px,py,{s:0});
    else if(r<0.16)prop('fpipe_bend',px,py,{s:0});
    else if(r<0.19)prop('wreck2',px,py,{s:1});
    else if(r<0.22)prop('sandbag',px,py,{s:1});
    else if(r<0.25)prop('fdoor',px,py,{s:1});
    else if(r<0.28)prop('bpipe',px,py,{s:0});
    else if(r<0.30)prop('fbox',px,py,{s:1});
  }
  for(let i=0;i<lampPts.length;i+=6){
    const[px,py]=lampPts[i];
    if(!inb(px,py)||blk[idx(px,py)])continue;
    if(hsh(px,py,743)<0.5)prop(hsh(px,py,744)<0.5?'fpipe_h':'fpipe_glass',px,py-1,{s:0});
  }
  for(const[px,py]of lampPts){
    if(!inb(px,py)||blk[idx(px,py)])continue;
    if(hsh(px,py,90)<0.62)prop('lamp_m',px,py,{s:0});
  }
  for(let i=0;i<40;i++){
    const p=lampPts[(hsh(i,9,88)*lampPts.length)|0];
    if(!p)continue;
    if(inb(p[0],p[1])&&!blk[idx(p[0],p[1])])prop(hsh(i,7,89)<0.3?'fbox':'crate',p[0],p[1],{s:1,loot:'crate'});
  }
  for(const p of props){if(p.s&&inb(p.x|0,p.y|0)){if(blk[idx(p.x|0,p.y|0)]===0)blk[idx(p.x|0,p.y|0)]=1;}}
  function zoneAt(x,y){
    for(let si=0;si<stations.length;si++){
      const s=stations[si];
      if(IB.dist(x,y,s.x,s.y)<6)return si+1;
    }
    return 0;
  }
  for(let yy=0;yy<H;yy++)for(let xx=0;xx<W;xx++)zone[idx(xx,yy)]=zoneAt(xx,yy);
  for(let yy=0;yy<H;yy++)for(let xx=0;xx<W;xx++){if(xx<2||yy<2||xx>=W-2||yy>=H-2)blk[idx(xx,yy)]=4;}
  function clearArea(cx,cy,r){
    for(let yy=M.max(1,M.floor(cy-r));yy<=M.min(H-2,M.ceil(cy+r));yy++)
    for(let xx=M.max(1,M.floor(cx-r));xx<=M.min(W-2,M.ceil(cx+r));xx++){
      const i=idx(xx,yy);
      if(blk[i]===4)continue;
      if(blk[i])blk[i]=0;
    }
  }
  for(const st of stations)clearArea(st.x+0.5,st.y+0.5,3.4);
  const mm=IB.mk(W,H);const g=mm.g;
  const MC={[T.rock]:'#101218',[T.tunnel]:'#33363e',[T.track]:'#26282e',[T.plat]:'#3e4a58'};
  for(let yy=0;yy<H;yy++)for(let xx=0;xx<W;xx++){g.fillStyle=MC[ter[idx(xx,yy)]]||'#101218';g.fillRect(xx,yy,1,1);}
  for(const st of stations){g.fillStyle='#cc4438';g.fillRect(st.x-1,st.y-1,3,3);}
  const world={W,H,ter,vrn,rdm,elev,zone,blk,brg,blds:[],lms:[],props,cars:[],stations,passages:[],safes:[],npcs:[],towers:[],mm,
    base:null,bridges:[],ridx:idx,inb,clearArea,
    metro:true,
    freeSpot:(x,y,maxR=6)=>{
      x|=0;y|=0;
      if(!inb(x,y))return {x:M.max(3,M.min(W-4,x)),y:M.max(3,M.min(H-4,y))};
      if(!blk[idx(x,y)])return {x:x+0.5,y:y+0.5};
      for(let r=1;r<=maxR;r++){
        let best=null,bd=1e9;
        for(let yy2=y-r;yy2<=y+r;yy2++)for(let xx2=x-r;xx2<=x+r;xx2++){
          if(!inb(xx2,yy2)||blk[idx(xx2,yy2)])continue;
          const d=(xx2-x)*(xx2-x)+(yy2-y)*(yy2-y);
          if(d<bd){bd=d;best={x:xx2+0.5,y:yy2+0.5};}
        }
        if(best)return best;
      }
      return null;
    },
    zoneAt:(x,y)=>inb(x|0,y|0)?zone[idx(x|0,y|0)]:0,
    zoneName:z=>IB.ZONES_M[z]?IB.ZONES_M[z].n:'МЕТРО',
    danger:z=>IB.ZONES_M[z]?IB.ZONES_M[z].d:2,
    elevAt:(x,y)=>0,
    solid:(x,y)=>{x|=0;y|=0;if(!inb(x,y))return true;return blk[idx(x,y)]!==0;},
  };
  IB.MWORLD=world;
  return world;
};
/* ================= БАТЧ 13: ІНТЕР'ЄРИ БУДИНКІВ =================
   Кожна будівля має 2-4 поверхи (IB.BLD_FLOORS). Інтер'єр генерується при вході,
   сідується від id будівлі + поверху (детерміновано). Зомбі всередині: зачистив
   поверх/будівлю → будівля «ЗВІЛЬНЕНА» (позначка на карті, можна сховатись/відпочити).
   Через 30-40 хв реального часу зомбі захоплюють будівлю назад (динаміка). */
IB.INTERIORS={};          /* кеш: bldIdx_floor -> world */
IB.bldState=function(bi){  /* стан будівлі: {cleared: 0/1, t: коли зачищено, floor: останній} */
  const G=IB.G;
  G.blds=G.blds||{};
  return G.blds[bi]||(G.blds[bi]={cleared:0,t:0});
};

IB.buildInterior=function(bi,floor){
  const key=bi+'_'+floor;
  if(IB.INTERIORS[key])return IB.INTERIORS[key];
  const b=IB.CWORLD.blds[bi];
  const T=IB.TER;
  /* ---- БАТЧ 15: ІНТЕР'ЄРИ V2 — БІЛЬШІ ПЛАНИ, ОКРЕМІ КІМНАТИ (спальні з двома ліжками,
     кухні, ванні, вітальні, довгі коридори у довгих будинках, аркадні кімнати, цехи з трубами) ---- */
  const W=(b.wT*4+7)|0, H=(b.dT*4+7)|0;
  const ter=new Uint8Array(W*H),vrn=new Uint8Array(W*H),rdm=new Uint8Array(W*H),
        elev=new Uint8Array(W*H), zone=new Uint8Array(W*H), blk=new Uint8Array(W*H),
        brg=new Uint8Array(W*H);
  const idx=(x,y)=>y*W+x, inb=(x,y)=>x>=0&&y>=0&&x<W&&y<H;
  const hsh=IB.hsh, ri=IB.ri, seed=bi*13+floor*7;
  /* тип інтер'єру за категорією будівлі */
  const res=b.zone===0||b.zone===1||b.zone===8||b.zone===14||b.zone===15||b.zone===23||b.zone===26||b.zone===40||(b.zone>=28&&b.zone<=37)||b.cat==='dacha1'||b.cat==='dacha2'||b.cat==='dacha3'||b.cat==='khrus'||b.cat==='khrus2'||b.cat==='panel9'||b.cat==='panel9b'||b.cat==='panel_c1'||b.cat==='panel_c2'||b.cat==='panel_c3'||b.cat==='tower_g'||b.cat==='towerb1'||b.cat==='towerb2'||b.cat==='bhouse1'||b.cat==='bhouse2'||b.cat==='cottage_b'||b.cat==='panel_b1'||b.cat==='panel_b2'||b.cat==='panel_v1'||b.cat==='obol_tower'||b.cat==='left_panel'||b.cat==='troj_panel'||b.cat==='holos_tower'||b.cat==='solom_stal'||b.cat==='kpi_block'||b.cat==='pech_villa'||b.cat==='old_manor'||b.cat==='podil_merch';
  const vill=b.cat==='vill1'||b.cat==='vill2'||b.cat==='retroA'||b.cat==='retroB'||b.cat==='retroD'||b.cat==='retroE'||b.cat==='wood1'||b.cat==='wood2';
  const ind=b.cat==='factory'||b.cat==='factory2';
  const off=b.zone===3||b.zone===4||b.cat==='admin3'||b.cat==='admin4'||b.cat==='hist3';
  const shop=b.cat==='shop1'||b.cat==='shop2'||b.cat==='fnmarket';
  const wallT=res||vill?'intwall':(off?'intwall2':'intwall3');
  const floorT=(res||vill)?T.floorw:(off?T.floorc:(ind?T.floorc:T.floort));
  for(let i=0;i<W*H;i++){ter[i]=floorT;blk[i]=1;}
  const x0=1,y0=1,x1=W-2,y1=H-2;
  for(let yy=y0;yy<=y1;yy++)for(let xx=x0;xx<=x1;xx++){blk[idx(xx,yy)]=0;}
  const props=[];let propId=0;
  function prop(t,x,y,o={}){
    const p={id:propId++,t,x:x+0.5,y:y+0.5,s:!!o.s,loot:o.loot||null,looted:false,meta:o.meta||null};
    props.push(p);return p;
  }
  /* каркас стін по периметру */
  for(let xx=x0;xx<=x1;xx++){prop(wallT,xx,y0,{s:1});prop(wallT,xx,y1,{s:1});}
  for(let yy=y0+1;yy<y1;yy++){prop(wallT,x0,yy,{s:1});prop(wallT,x1,yy,{s:1});}
  /* ВИХІД: двері в центрі південної стіни + ПРИХОЖА (батч 15: розширений вхід) */
  const dx=((x0+x1)/2)|0;
  for(let xx=dx-1;xx<=dx+1;xx++){
    for(let pi=props.length-1;pi>=0;pi--){
      const q=props[pi];
      if(q.t===wallT&&q.x===xx+0.5&&q.y===y1+0.5)props.splice(pi,1);
    }
  }
  prop('intdoor',dx,y1,{s:0,meta:'exit'});
  /* сходи: ВНИЗ у південно-західному куті (поверх>0), ВГОРУ у південно-східному */
  if(floor>0){
    for(let yy=y0+1;yy<=y1-1;yy++)for(let xx=x0+1;xx<=x0+2;xx++)blk[idx(xx,yy)]=0;
    prop('stairs',x0+1,y1-1,{s:0,meta:'fdown'});
  }
  if(floor<(b.floors||2)-1){
    for(let yy=y0+1;yy<=y1-1;yy++)for(let xx=x1-2;xx<=x1-1;xx++)blk[idx(xx,yy)]=0;
    prop('stairs',x1-1,y1-1,{s:0,meta:'fup'});
  }
  /* ---- ПЛАНУВАННЯ: quad (4-6 кімнат) / long (коридор + довгі кімнати) / hall (зал) ---- */
  const rooms=[];
  const bigW=W>=19, bigH=H>=17;
  const kindL=hsh(bi,floor,901);
  const forceHall=ind||shop&&hsh(bi,floor,905)<0.5;
  let plan=forceHall?'hall':(bigW&&kindL<0.42)?'long':(bigW&&bigH&&kindL<0.72)?'quad':'quad';
  if(!bigW&&!bigH)plan=kindL<0.5?'quad':'long';
  if(vill)plan=hsh(bi,floor,906)<0.55?'long':'quad';        /* сільські хати — витягнуті */
  const passGaps=[];                                         /* БАТЧ 18: прорізи внутрішніх стін — завжди вільні */
  function wallH(xx,yy0,yy1,gaps){                           /* вертикальна стіна з прорізами */
    for(let yy=yy0;yy<=yy1;yy++){
      if(gaps.some(g=>yy>=g[0]&&yy<=g[1])){passGaps.push([xx,yy]);continue;}
      prop(wallT,xx,yy,{s:1});
    }
  }
  function wallV(yy,xx0,xx1,gaps){                           /* горизонтальна стіна з прорізами */
    for(let xx=xx0;xx<=xx1;xx++){
      if(gaps.some(g=>xx>=g[0]&&xx<=g[1])){passGaps.push([xx,yy]);continue;}
      prop(wallT,xx,yy,{s:1});
    }
  }
  if(plan==='quad'){
    const mx=(W/2)|0, my=(H/2)|0;
    wallV(my,x0+1,x1-1,[[mx-1,mx+1]]);                       /* горизонтальна стіна */
    wallH(mx,y0+1,my-1,[[my-2,my-1]]);                       /* верхня вертикаль */
    wallH(mx,my+1,y1-1,[[my+1,my+2]]);                       /* нижня вертикаль */
    rooms.push({x0:x0+1,y0:y0+1,x1:mx-1,y1:my-1,t:'nw'});
    rooms.push({x0:mx+1,y0:y0+1,x1:x1-1,y1:my-1,t:'ne'});
    rooms.push({x0:x0+1,y0:my+1,x1:mx-1,y1:y1-1,t:'sw'});
    rooms.push({x0:mx+1,y0:my+1,x1:x1-1,y1:y1-1,t:'se'});
  } else if(plan==='long'){
    /* коридор по центру + ДОВГІ кімнати з обох боків (батч 15: «деякі дома довгі») */
    const cy=(H/2)|0;
    const wyA=cy-2, wyB=cy+2;
    const nseg=Math.max(2,Math.min(3,(W/8)|0));
    const cuts=[x0+1,...Array.from({length:nseg-1},(_,s2)=>x0+1+Math.round((x1-x0-2)*(s2+1)/nseg)),x1-1];
    const gapsA=[[dx-1,dx+1],...cuts.slice(1,-1).map(c=>[c-1,c])];
    wallV(wyA,x0+1,x1-1,gapsA);                              /* північна стіна коридору */
    wallV(wyB,x0+1,x1-1,gapsA);                              /* південна стіна коридору */
    for(let s2=1;s2<nseg;s2++){
      const xm=cuts[s2];
      wallH(xm,y0+1,wyA-1,[]);                               /* розділювачі довгих кімнат */
      wallH(xm,wyB+1,y1-1,[]);
    }
    for(let s2=0;s2<nseg;s2++){
      rooms.push({x0:cuts[s2]+1,y0:y0+1,x1:cuts[s2+1]-1,y1:wyA-1,t:'n'+s2});
      rooms.push({x0:cuts[s2]+1,y0:wyB+1,x1:cuts[s2+1]-1,y1:y1-1,t:'s'+s2});
    }
    rooms.push({x0:x0+1,y0:wyA+1,x1:x1-1,y1:wyB-1,t:'cor'}); /* сам коридор */
  } else {
    rooms.push({x0:x0+1,y0:y0+1,x1:x1-1,y1:y1-1,t:'hall'});
  }
  /* ---- НАПОВНЕННЯ КІМНАТ (furniture-kit + factory-kit + mini-arcade) ---- */
  const LOOT={'furn_shelf2':'flat','furn_shelf':'flat','furn_box':'flat','furn_boxo':'flat','furn_fridge':'flat',
    'furn_drawer':'flat','furn_desk':'flat','furn_pc':'flat','rack':'flat','fbox':'flat','furn_wardrobe':'flat',
    'furn_tv':'flat','furn_tv2':'flat','barrels':'barrels'};
  const POOLS={
    res:[['bedroom'],['kids'],['living'],['kitchen'],['bath'],['storage'],['living'],['bedroom'],['kitchen'],['storage']],
    vill:[['bedroom'],['kitchen'],['living'],['pantry'],['storage'],['living'],['bedroom'],['pantry']],
    off:[['office'],['office'],['meeting'],['server'],['reception'],['storage'],['office'],['meeting']],
    ind:[['workshop'],['boiler'],['storage'],['office'],['workshop'],['boiler'],['storage']],
    shop:[['shopfloor'],['storage'],['arcade'],['shopfloor'],['storage'],['arcade']],
  };
  const PKEY=shop?'shop':ind?'ind':vill?'vill':off?'off':res?'res':'shop';
  const ROOMDEF={
    bedroom:[['furn_bed'],['furn_wardrobe'],['furn_rug','nolock'],['furn_lamp2'],['furn_bed2'],['furn_boxo','nolock'],['furn_plant'],['furn_chair2'],['furn_lamp'],['furn_shelf2'],['furn_bear'],['furn_drawer']],
    kids:[['furn_bed'],['furn_bear'],['furn_boxo','nolock'],['furn_rug','nolock'],['furn_lamp2'],['furn_chair'],['furn_table'],['furn_shelf']],
    living:[['furn_sofa'],['furn_tv'],['furn_table'],['furn_chair2'],['furn_shelf2'],['furn_rug','nolock'],['furn_sofa2'],['furn_plant2'],['furn_lamp'],['furn_tv2'],['furn_plant'],['furn_bench']],
    kitchen:[['furn_fridge'],['furn_stove'],['furn_sink'],['furn_table'],['furn_chair2'],['furn_drawer'],['furn_boxo','nolock'],['furn_shelf2'],['furn_washer'],['furn_bench']],
    bath:[['furn_toilet'],['furn_tub'],['furn_sink'],['furn_washer'],['furn_plant']],
    storage:[['furn_shelf2'],['furn_box'],['furn_boxo','nolock'],['furn_shelf2'],['barrels'],['furn_drawer'],['furn_box'],['furn_shelf'],['barrels'],['furn_shelf2'],['furn_boxo','nolock'],['furn_box']],
    pantry:[['furn_shelf2'],['furn_box'],['furn_boxo','nolock'],['furn_shelf'],['furn_drawer'],['furn_box'],['furn_shelf2']],
    office:[['furn_desk'],['furn_chair'],['furn_pc'],['furn_shelf2'],['furn_drawer'],['furn_plant'],['furn_desk'],['furn_chair2'],['furn_pc'],['furn_shelf']],
    meeting:[['furn_table'],['furn_chair2'],['furn_chair2'],['furn_plant'],['furn_shelf'],['furn_chair'],['furn_drawer']],
    server:[['rack'],['rack'],['furn_pc'],['furn_shelf'],['fscreen'],['fpipe_valve'],['rack'],['furn_shelf2'],['fbox']],
    reception:[['furn_desk'],['furn_chair2'],['furn_plant'],['furn_bench'],['furn_shelf2'],['furn_lamp']],
    workshop:[['bench_w'],['fmachine'],['fbox'],['furn_shelf2'],['barrels'],['fconveyor','nolock'],['fmachine2'],['fpipe_valve'],['furn_shelf2'],['fbox'],['barrels']],
    boiler:[['fboiler'],['fpipe_valve'],['fpipe_bend'],['barrels'],['furn_shelf2'],['fpipe_glass','nolock'],['fboiler'],['fpiston'],['barrels'],['furn_shelf']],
    shopfloor:[['furn_shelf2'],['furn_shelf2'],['arcade_cash'],['furn_fridge'],['furn_table'],['arcade_vend'],['furn_boxo','nolock'],['furn_shelf2'],['furn_chair2'],['furn_shelf'],['furn_box'],['arcade_claw']],
    arcade:[['arcade1'],['arcade_pin'],['arcade_dance'],['arcade_vend'],['arcade_air','nolock'],['furn_sofa'],['arcade_wheel'],['fscreen'],['arcade_gam'],['furn_table'],['arcade1'],['furn_lamp']],
    cor:[['furn_bench'],['furn_rug','nolock'],['barrels'],['furn_boxo','nolock'],['furn_lamp'],['furn_plant'],['furn_bench'],['furn_box','nolock'],['barrels']],
    hall:[['furn_table'],['furn_chair2'],['furn_chair2'],['furn_sofa'],['furn_shelf2'],['furn_rug','nolock'],['furn_plant'],['furn_boxo','nolock'],['furn_lamp'],['furn_bench'],['furn_tv'],['furn_shelf']],
  };
  function fillRoom(r,rt){
    const list=ROOMDEF[rt]||ROOMDEF.hall;
    const inside=[],edge=[];
    for(let yy=r.y0;yy<=r.y1;yy++)for(let xx=r.x0;xx<=r.x1;xx++){
      const wallAdj=xx===r.x0||xx===r.x1||yy===r.y0||yy===r.y1||blk[idx(xx-1,yy)]||blk[idx(xx+1,yy)]||blk[idx(xx,yy-1)]||blk[idx(xx,yy+1)];
      (wallAdj?edge:inside).push([xx,yy]);
    }
    const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=(hsh(i*3+1,r.x0*7+r.y0+rt.length,931+i)*(i+1))|0;const t2=a[i];a[i]=a[j];a[j]=t2;}};
    shuf(edge);shuf(inside);
    const tset=edge.concat(inside);   /* спочатку стінові тайли — меблі стоять уздовж стін */
    let ii=0;
    for(const[xx,yy]of tset){
      if(ii>=list.length)break;
      if(blk[idx(xx,yy)])continue;
      let meta=false;
      for(const p of props)if(p.meta&&(p.x|0)===xx&&(p.y|0)===yy)meta=true;
      if(meta)continue;
      const it=list[ii];ii++;
      const noLock=it[1]==='nolock';
      const o={s:!noLock,loot:LOOT[it[0]]||null};
      if(it[0]==='bench_w')o.meta='craft';
      prop(it[0],xx,yy,o);
    }
    /* гарантоване заповнення: якщо кімната порожня — ящики і бочки */
    if(ii<3){
      for(let yy=r.y0;yy<=r.y1&&ii<4;yy++)for(let xx=r.x0;xx<=r.x1&&ii<4;xx++){
        if(blk[idx(xx,yy)])continue;
        let meta=false;
        for(const p of props)if(p.meta&&(p.x|0)===xx&&(p.y|0)===yy)meta=true;
        if(meta)continue;
        prop(hsh(xx,yy,951)<0.5?'furn_boxo':'barrels',xx,yy,{s:true,loot:hsh(xx,yy,952)<0.5?'flat':'barrels'});
        ii++;
      }
    }
    /* лампа під стелею в кожній кімнаті */
    const cxx=((r.x0+r.x1)/2)|0, cyy=((r.y0+r.y1)/2)|0;
    if(!blk[idx(cxx,cyy)])prop('lamp_m',cxx,cyy,{s:0});
  }
  for(const r of rooms){
    let rt;
    if(r.t==='cor')rt='cor';
    else if(r.t==='hall'){
      /* зал: для магазину — прилавки, для цеху — верстати, для житла — вітальня+куточок аркад */
      rt=shop?'shopfloor':ind?'workshop':(hsh(bi,floor,941)<0.3?'arcade':'living');
      fillRoom(r,rt);
      if(ind){  /* цех: РЯДИ ВЕРСТАТІВ і стелажів + труби по стінах (батч 15) */
        for(let yy=r.y0+1;yy<=r.y1-1;yy+=3){
          for(let xx=r.x0+1;xx<=r.x1-1;xx+=4){
            if(blk[idx(xx,yy)])continue;
            let meta=false;
            for(const p of props)if(p.meta&&(p.x|0)===xx&&(p.y|0)===yy)meta=true;
            if(meta)continue;
            const rr=hsh(xx,yy,961);
            prop(rr<0.35?'fmachine':rr<0.55?'fmachine2':rr<0.7?'fboiler':rr<0.85?'fbox':'furn_shelf2',xx,yy,{s:1,loot:rr<0.7?null:'flat'});
          }
          const py=yy+1;
          if(py<=r.y1-1&&!blk[idx(r.x0+2,py)])prop('fpipe_h',r.x0+2,py,{s:0});
        }
        for(let xx=r.x0;xx<=r.x1;xx+=3){
          if(!blk[idx(xx,r.y0)]&&hsh(xx,r.y0,943)<0.5)prop('fpipe_h',xx,r.y0,{s:0});
          if(!blk[idx(xx,r.y1)]&&hsh(xx,r.y1,944)<0.5)prop(hsh(xx,r.y1,945)<0.5?'fpipe_h':'bpipe',xx,r.y1,{s:0});
        }
        if(!blk[idx(r.x0+1,r.y1-1)])prop('bench_w',r.x0+1,r.y1-1,{s:1,meta:'craft'});
        if(!blk[idx(r.x1-2,r.y1-1)])prop('frobot',r.x1-2,r.y1-1,{s:1});
        if(!blk[idx(r.x1-3,r.y0+1)])prop('fscreen',r.x1-3,r.y0+1,{s:1});
      } else if(shop){
        /* магазин: РЯДИ ПРИЛАВКІВ уздовж залу */
        for(let yy=r.y0+1;yy<=r.y1-1;yy+=3){
          for(let xx=r.x0+1;xx<=r.x1-1;xx+=4){
            if(blk[idx(xx,yy)])continue;
            let meta=false;
            for(const p of props)if(p.meta&&(p.x|0)===xx&&(p.y|0)===yy)meta=true;
            if(meta)continue;
            const rr=hsh(xx,yy,963);
            prop(rr<0.45?'furn_shelf2':rr<0.65?'furn_fridge':rr<0.8?'furn_table':'arcade_cash',xx,yy,{s:rr>=0.8,loot:rr>=0.8?'flat':null});
          }
        }
        for(let xx=r.x0;xx<=r.x1;xx+=3){
          if(!blk[idx(xx,r.y0)]&&hsh(xx,r.y0,943)<0.5)prop('fpipe_h',xx,r.y0,{s:0});
          if(!blk[idx(xx,r.y1)]&&hsh(xx,r.y1,944)<0.5)prop(hsh(xx,r.y1,945)<0.5?'fpipe_h':'bpipe',xx,r.y1,{s:0});
        }
      }
      continue;
    }
    else{
      const pool=POOLS[PKEY];
      rt=pool[(hsh(bi*7+floor*3,r.x0,r.y0)*pool.length)|0][0];
    }
    fillRoom(r,rt);
  }
  /* ---- зомбі поверху (спавн при вході; зачистка = смерть усіх) ---- */
  const ndanger=Math.min(4,1+floor+((IB.ZONES[b.zone]||{}).d>=4?1:0));
  const zdefs=[];
  const types=['walker','crawler','runner'];
  for(let zi=0;zi<ndanger;zi++){
    const zx=x0+1+((hsh(bi,zi+floor*3,151)*(W-4))|0);
    const zy=y0+1+((hsh(zi,bi+floor,152)*(H-4))|0);
    const tt=types[(hsh(zi,bi,153)*3)|0];
    zdefs.push({x:IB.clamp(zx,x0+1,x1-1),y:IB.clamp(zy,y0+1,y1-1),t:tt,dead:false});
  }
  /* лампа освітлення в центрі (gfx light holes) */
  prop('lamp_m',((x0+x1)/2)|0,((y0+y1)/2)|0,{s:0});
  /* блокування від пропсів (стіни/меблі з s) */
  for(const p of props){if(p.s&&inb(p.x|0,p.y|0)){if(blk[idx(p.x|0,p.y|0)]===0)blk[idx(p.x|0,p.y|0)]=1;}}
  /* двері/сходи не блокують */
  for(const p of props){if((p.meta==='exit'||p.meta==='fup'||p.meta==='fdown')&&inb(p.x|0,p.y|0))blk[idx(p.x|0,p.y|0)]=0;}
  /* ---- БАТЧ 18: ГАРАНТОВАНИЙ ШЛЯХ ДО ВИХОДУ — жовта стрілка завжди досяжна ----
     Раніше меблі ставались на прорізах стін і перед дверима — гравець опинявся
     «за стінкою» і не міг вийти до стрілки. Тепер:
     1) прорізи внутрішніх стін, майданчик перед дверима і тайли біля сходів — БЕЗ меблів;
     2) контроль BFS від дверей: якщо сходи/кімнату відрізано — прорубуємо прохід. */
  {
    const clearT=(px,py)=>{
      if(!inb(px,py))return;
      for(let pi=props.length-1;pi>=0;pi--){
        const q=props[pi];
        if((q.x|0)===px&&(q.y|0)===py&&q.meta!=='exit'&&q.meta!=='fup'&&q.meta!=='fdown')props.splice(pi,1);
      }
      blk[idx(px,py)]=0;
    };
    /* БАТЧ 19: прихожа 3×3 — вхід завжди відкритий з усіх боків (раніше 3×2:
       у малих будинках стіна-розділювач і меблі впирались прямо в спавн,
       гравець «заходив у стіну» і не міг вільно ходити) */
    for(let xx=dx-1;xx<=dx+1;xx++){clearT(xx,y1-2);clearT(xx,y1-1);clearT(xx,y1);}   /* майданчик перед виходом */
    for(const g of passGaps)clearT(g[0],g[1]);                       /* прорізи внутрішніх стін */
    clearT(x0+1,y1-2);clearT(x0+2,y1-1);clearT(x0+2,y1-2);           /* біля сходів вниз */
    clearT(x1-1,y1-2);clearT(x1-2,y1-1);clearT(x1-2,y1-2);           /* біля сходів вгору */
    const targets=[[x0+1,y1-1],[x1-1,y1-1]];
    for(const r of rooms)targets.push([((r.x0+r.x1)/2)|0,((r.y0+r.y1)/2)|0]);
    const reach=()=>{
      const seen=new Uint8Array(W*H);const qq=[[dx,y1]];seen[idx(dx,y1)]=1;
      while(qq.length){
        const[cx2,cy2]=qq.pop();
        for(const[ox,oy]of[[1,0],[-1,0],[0,1],[0,-1]]){
          const nx=cx2+ox,ny=cy2+oy;
          if(nx<0||ny<0||nx>=W||ny>=H||seen[idx(nx,ny)]||blk[idx(nx,ny)])continue;
          seen[idx(nx,ny)]=1;qq.push([nx,ny]);
        }
      }
      return seen;
    };
    const carveLine=(tx,ty)=>{
      let x=dx,y=y1-1;
      const clearC=()=>{const i=idx(x,y);if(blk[i]){for(let pi=props.length-1;pi>=0;pi--){const q2=props[pi];if((q2.x|0)===x&&(q2.y|0)===y)props.splice(pi,1);}blk[i]=0;}};
      while(x!==tx){x+=x<tx?1:-1;clearC();}
      while(y!==ty){y+=y<ty?1:-1;clearC();}
    };
    let seen=reach();
    for(const[tx,ty]of targets){
      if(seen[idx(tx,ty)])continue;
      carveLine(tx,ty);
      seen=reach();
    }
  }
  /* ---- мінімапа інтер'єру ---- */
  const mm=IB.mk(W,H);const g=mm.g;
  const MC={[T.floorw]:'#5e4630',[T.floort]:'#6e7680',[T.floorc]:'#44464e',[T.floorr]:'#6e3830'};
  for(let yy=0;yy<H;yy++)for(let xx=0;xx<W;xx++){g.fillStyle=blk[idx(xx,yy)]?'#20232c':(MC[ter[idx(xx,yy)]]||'#4a4c54');g.fillRect(xx,yy,1,1);}
  /* БАТЧ 17: ЖОВТИЙ ВИХІД і блакитні сходи на мінімапі — щоб не губитись */
  const dpM=props.find(q=>q.meta==='exit');
  if(dpM){g.fillStyle='#f0d050';g.fillRect((dpM.x|0)-1,(dpM.y|0)-1,3,3);}
  const stM=props.find(q=>q.meta==='fup')||props.find(q=>q.meta==='fdown');
  if(stM){g.fillStyle='#60c8f0';g.fillRect((stM.x|0)-1,(stM.y|0)-1,3,3);}
  const zoneName='БУДИНОК • '+(IB.ZONES[b.zone]?IB.ZONES[b.zone].n:'КИЇВ')+' • ПОВЕРХ '+(floor+1)+'/'+(b.floors||2);
  const world={W,H,ter,vrn,rdm,elev,zone,blk,brg,blds:[],lms:[],props,cars:[],stations:[],passages:[],safes:[],npcs:[],towers:[],mm,
    base:null,bridges:[],ridx:idx,inb,
    clearArea:null,
    freeSpot:(x,y,maxR=5)=>{
      x|=0;y|=0;
      if(!inb(x,y))return{x:W/2,y:H/2};
      if(!blk[idx(x,y)])return{x:x+0.5,y:y+0.5};
      for(let r=1;r<=maxR;r++){
        for(let yy2=y-r;yy2<=y+r;yy2++)for(let xx2=x-r;xx2<=x+r;xx2++){
          if(!inb(xx2,yy2)||blk[idx(xx2,yy2)])continue;
          return{x:xx2+0.5,y:yy2+0.5};
        }
      }
      return{x:W/2,y:H/2};
    },
    zoneAt:()=>b.zone,
    zoneName:()=>zoneName,
    danger:()=>(IB.ZONES[b.zone]||{}).d||2,
    elevAt:()=>0,
    solid:(x,y)=>{x|=0;y|=0;if(!inb(x,y))return true;return blk[idx(x,y)]!==0;},
    interior:true,bld:bi,floor,floors:(b.floors||2),zdefs,
  };
  IB.INTERIORS[key]=world;
  return world;
};
/* ================= БАТЧ 17: ІНТЕР'ЄР БАЗИ ВВ13 • КПІ =================
   Гравець ЗАХОДИТЬ ВСЕРЕДИНУ бази (як у будинок): головний зал з радіо
   103.1 і планом міста, майстерня з верстаком, спальня з ліжками,
   склад, кухонька. Без заражених — безпечна зона. */
IB.buildBase=function(){
  if(IB.BASEWORLD)return IB.BASEWORLD;
  const T=IB.TER;
  const W=30,H=22;
  const ter=new Uint8Array(W*H),vrn=new Uint8Array(W*H),rdm=new Uint8Array(W*H),
        elev=new Uint8Array(W*H), zone=new Uint8Array(W*H), blk=new Uint8Array(W*H),
        brg=new Uint8Array(W*H);
  const idx=(x,y)=>y*W+x, inb=(x,y)=>x>=0&&y>=0&&x<W&&y<H;
  const props=[];let propId=0;
  function prop(t,x,y,o={}){
    const p={id:propId++,t,x:x+0.5,y:y+0.5,s:!!o.s,loot:o.loot||null,looted:false,meta:o.meta||null};
    props.push(p);return p;
  }
  for(let i=0;i<W*H;i++){ter[i]=T.floorc;blk[i]=1;}
  const x0=1,y0=1,x1=W-2,y1=H-2;
  for(let yy=y0;yy<=y1;yy++)for(let xx=x0;xx<=x1;xx++)blk[idx(xx,yy)]=0;
  /* стіни по периметру */
  for(let xx=x0;xx<=x1;xx++){prop('intwall2',xx,y0,{s:1});prop('intwall2',xx,y1,{s:1});}
  for(let yy=y0+1;yy<y1;yy++){prop('intwall2',x0,yy,{s:1});prop('intwall2',x1,yy,{s:1});}
  /* ВИХІД: двері в центрі південної стіни */
  const dx=((x0+x1)/2)|0;
  for(let xx=dx-1;xx<=dx+1;xx++){
    for(let pi=props.length-1;pi>=0;pi--){
      const q=props[pi];
      if(q.t==='intwall2'&&q.x===xx+0.5&&q.y===y1+0.5)props.splice(pi,1);
    }
  }
  prop('intdoor',dx,y1,{s:0,meta:'exit'});
  /* ---- ВНУТРІШНІ СТІНИ: 4 КІМНАТИ ---- */
  const mx=(W/2)|0, my=(H/2)|0;
  function wallV(yy,xx0,xx1,gaps){for(let xx=xx0;xx<=xx1;xx++){if(gaps.some(g=>xx>=g[0]&&xx<=g[1]))continue;prop('intwall2',xx,yy,{s:1});}}
  function wallH(xx,yy0,yy1,gaps){for(let yy=yy0;yy<=yy1;yy++){if(gaps.some(g=>yy>=g[0]&&yy<=g[1]))continue;prop('intwall2',xx,yy,{s:1});}}
  wallV(my,2,x1-1,[[mx-2,mx+2],[2,4]]);            /* поперечна стіна */
  wallH(mx,2,my-1,[[my-2,my-1]]);                  /* північна перегородка */
  wallH(mx,my+2,y1-1,[]);                          /* південна перегородка (склад/майстерня) */
  /* ---- ГОЛОВНИЙ ЗАЛ (пд-схід): радіо 103.1, план міста, прапор, диван ---- */
  prop('radio_post',mx+4,my+1,{s:1,meta:'radio103'});
  prop('furn_table',mx+7,my+1,{s:1,meta:'maptbl'});
  prop('furn_chair2',mx+7,my+3,{s:0});
  prop('furn_sofa',mx+2,my+3,{s:1});
  prop('furn_tv',mx+5,my+3,{s:1});
  prop('flag',mx+9,my-1,{s:0});
  prop('lamp_m',mx+5,my+2,{s:0});
  /* ---- МАЙСТЕРНЯ (пд-захід): верстак, полиці, бочки, ящики ---- */
  prop('bench_w',x0+3,y1-2,{s:1,meta:'craft'});
  prop('furn_shelf2',x0+6,y1-2,{s:1,loot:'flat'});
  prop('barrels',x0+2,y1-4,{s:1,loot:'barrels'});
  prop('fbox',x0+5,y1-4,{s:1,loot:'flat'});
  prop('fmachine',x0+3,my+2,{s:1});
  prop('lamp_m',x0+4,my+3,{s:0});
  /* ---- СПАЛЬНЯ (пн-захід): два ліжка, шафа, килим ---- */
  prop('furn_bed',x0+3,y0+2,{s:1});
  prop('furn_bed2',x0+6,y0+2,{s:1});
  prop('furn_wardrobe',x0+9,y0+2,{s:1});
  prop('furn_rug',x0+5,y0+4,{s:0});
  prop('furn_lamp2',x0+7,y0+3,{s:0});
  prop('lamp_m',x0+5,y0+3,{s:0});
  /* ---- СКЛАД (пн-схід): стелажі, тайник-склад, ящики ---- */
  prop('furn_shelf',x1-3,y0+2,{s:1,loot:'flat'});
  prop('furn_shelf',x1-3,y0+4,{s:1,loot:'flat'});
  prop('furn_box',x1-4,y0+2,{s:1,meta:'stash'});
  prop('furn_boxo',x1-4,y0+4,{s:0,loot:'flat'});
  prop('furn_boxo',x1-6,y0+3,{s:0,loot:'flat'});
  prop('furn_pc',x1-3,my-2,{s:1,meta:'save'});
  prop('lamp_m',x1-4,y0+3,{s:0});
  /* ---- КУХОНЬКА (кут пн-схід під стіною) ---- */
  prop('furn_fridge',x1-7,y0+2,{s:1,loot:'flat'});
  prop('furn_stove',x1-8,y0+2,{s:1,loot:'flat'});
  /* колізії від пропсів */
  for(const p of props){if(p.s&&inb(p.x|0,p.y|0)){if(blk[idx(p.x|0,p.y|0)]===0)blk[idx(p.x|0,p.y|0)]=1;}}
  for(const p of props){if((p.meta==='exit'||p.meta==='radio103'||p.meta==='maptbl'||p.meta==='stash'||p.meta==='save'||p.meta==='craft')&&inb(p.x|0,p.y|0))blk[idx(p.x|0,p.y|0)]=0;}
  /* ---- мінімапа з ЖОВТОЮ СТРІЛКОЮ ВИХОДУ ---- */
  const mm=IB.mk(W,H);const g=mm.g;
  const MC={[T.floorw]:'#5e4630',[T.floort]:'#6e7680',[T.floorc]:'#44464e',[T.floorr]:'#6e3830'};
  for(let yy=0;yy<H;yy++)for(let xx=0;xx<W;xx++){g.fillStyle=blk[idx(xx,yy)]?'#20232c':(MC[ter[idx(xx,yy)]]||'#4a4c54');g.fillRect(xx,yy,1,1);}
  const dp2=props.find(q=>q.meta==='exit');
  if(dp2){g.fillStyle='#f0d050';g.fillRect((dp2.x|0)-1,(dp2.y|0)-1,3,3);}
  const world={W,H,ter,vrn,rdm,elev,zone,blk,brg,blds:[],lms:[],props,cars:[],stations:[],passages:[],safes:[],npcs:[],towers:[],mm,
    base:null,bridges:[],ridx:idx,inb,
    clearArea:null,
    freeSpot:(x,y,maxR=5)=>{
      x|=0;y|=0;
      if(!inb(x,y))return{x:W/2,y:H/2};
      if(!blk[idx(x,y)])return{x:x+0.5,y:y+0.5};
      for(let r=1;r<=maxR;r++){
        for(let yy=y-r;yy<=y+r;yy++)for(let xx=x-r;xx<=x+r;xx++){
          if(!inb(xx,yy)||blk[idx(xx,yy)])continue;
          return{x:xx+0.5,y:yy+0.5};
        }
      }
      return{x:W/2,y:H/2};
    },
    zoneAt:()=>11,
    zoneName:()=>'БАЗА ВВ13 • КПІ • ВСЕРЕДИНІ',
    danger:()=>0,
    elevAt:()=>0,
    solid:(x,y)=>{x|=0;y|=0;if(!inb(x,y))return true;return blk[idx(x,y)]!==0;},
    interior:true,bld:-1,base:true,floor:0,floors:1,zdefs:[],
  };
  IB._x2Core(world,'base');   /* БАТЧ 22: база ×2 (меблі й кімнати вдвічі більші) */
  IB.BASEWORLD=world;
  return world;
};
