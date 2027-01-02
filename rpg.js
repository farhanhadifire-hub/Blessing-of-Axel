'use strict';
/* stats page, 48-slot bag, 10-slot hotbar. Saved inside P as st, sp, bag. */
const STAT=[['HP','MORE HEALTH'],['MAGIC','MORE MANA'],['STRENGTH','HIT HARDER'],['DEXTERITY','CRIT CHANCE'],['AGILITY','MOVE FASTER'],['IQ','STRONGER SKILLS'],['STAMINA','TAKE LESS DAMAGE'],['LUCK','MORE GOLD']];
const cost=l=>10+(l*l>>2); /* about 81000 points to take one stat to 99 */
const WORN=[['HEAD','hat2',HATS,-56,-30],['BODY','top2',TOPS2,-30,-12],['LEGS','bot',BOTS,-15,2],['FEET','shoe',SHOES,-8,2],['ACC','neck',null,-31,-16],['ARMOR','armor',null,-29,-11],['CHARM','charm',null,0,0],['HAND','w']];
let tabOpen=null,sel=-1;
function kit(){
  if(!P.st){P.st=STAT.map(()=>1);P.sp=0;}
  rebake();
  if(!P.bag){P.bag=Array(58).fill(null);P.bag[0]='potion';P.bag[10]='hat2:1';P.bag[11]='neck:1';}
}
const label=id=>{if(!id)return'';const u=UNIQUE[id];if(u)return u;const[h,n]=id.split(':');if(h==='pick')return ORE[n][0]+' PICKAXE';if(h==='pot')return POT[n][0];if(h==='charm')return CHARM[n][0];if(id==='potion')return'POTION X'+P.pots;const[f,v]=id.split(':');if(f==='w'){const q=+id.split(':')[2]||0;return q<4?ARMS[v][q]:ORE[q-4][0]+' '+v;}if(f==='armor')return ARMOR[v];const w=WORN.find(q=>q[1]===f);return w[2]?String(w[2][v]):'SCARF';};
function icon(id,x,y){
  if(id==='potion'){art('potion',x+4,y+5);text(''+P.pots,x+15,y+17,C.b0);return;}
  const[f,v]=id.split(':');
  if(f==='pick'){blot(PICK,v<8?ORE[v][1]:PLATE_C[12],x+7,y+7);return;}
  if(f==='pot'||f==='charm'){blot(f==='pot'?FLASK:SKULL,hexes(f==='pot'?POT[v][3]:CHARM[v][3]),x+7,y+7);return;}
  if(f==='w'){const B=weapon(v,+id.split(':')[2]||0);for(let j=0;j<24;j++)for(let i=0;i<24;i++){const c=B.get(i*4/3|0,j*4/3|0);if(c!==CLEAR)F.set(x+1+i,y+1+j,c);}return;}
  const[, , ,top,bot]=WORN.find(q=>q[1]===f),sp=model({...look,cape:0,[f]:+v},0,'still',0);
  const off=new Set();if(f==='hat2'||f==='neck'){const o=model({...look,cape:0,[f]:0},0,'still',0);for(let i=0;i<o.length;i+=3)off.add(o[i]+','+o[i+1]+','+o[i+2]);}
  const px=[];for(let i=0;i<sp.length;i+=3)if(off.size?!off.has(sp[i]+','+sp[i+1]+','+sp[i+2]):sp[i+1]>=top&&sp[i+1]<bot)px.push(sp.slice(i,i+3));
  const ys=px.map(q=>q[1]),mid_=off.size?(Math.min(...ys)+Math.max(...ys))>>1:(top+bot)>>1;
  for(const[a,y1,c]of px){const b=y1-mid_;if(a>=-12&&a<12&&b>=-12&&b<12)F.set(x+13+a,y+13+b,c);}
}
function cell(x,y,id,on,fn){
  F.rect(x,y,26,26,on?C.white:C[RARITY[rarity(id)]]);F.rect(x+1,y+1,24,24,C.pa1);if(id)icon(id,x,y);
  hits.push({id:'slot'+x+'_'+y,x,y,w:26,h:26,fn});
}
const onMe=f=>f==='w'?'w:'+KINDS[arm]+':'+(cur.tier||0):look[f]||['top2','bot','shoe'].includes(f)?f+':'+look[f]:null;
function wear(i){
  const id=P.bag[i];if(!id)return;
  if(id==='potion'){drink();return;}
  if(id.startsWith('pick:')){say('BEST PICKAXE WORKS FROM THE BAG');return;}
  if(id.startsWith('pot:')){quaff(+id.slice(4));P.bag[i]=null;store();return;}
  const[f,v]=id.split(':');P.bag[i]=onMe(f);
  if(f==='w'){arm=KINDS.indexOf(v);cur.weapon=v;cur.tier=+id.split(':')[2]||0;rebake();}else look[f]=+v;
  autosave();keep('saves',saves);
}
function takeOff(f){
  if(f==='w'||!look[f])return;
  const i=P.bag.findIndex((v,n)=>n>=10&&!v);if(i<0){say('BAG IS FULL');return;}
  P.bag[i]=onMe(f);look[f]=0;autosave();
}
function pickSlot(i){
  if(sel<0){if(P.bag[i])sel=i;return;}
  if(sel===i)wear(i);else[P.bag[i],P.bag[sel]]=[P.bag[sel],P.bag[i]];
  sel=-1;store();
}
const hotbar=y=>{for(let i=0;i<10;i++){const x=105+i*27;cell(x,y,P.bag[i],sel===i,tabOpen?()=>pickSlot(i):()=>wear(i));text(''+(i+1)%10,x+2,y+2,C.b1);}};
const open=p=>{tabOpen=tabOpen===p?null:p;sel=-1;goal=null;keys.clear();};
function drawPanel(){
  hits=[];scrap(20,14,440,236,7);
  button('tabB','BAG',32,22,60,()=>{tabOpen='bag';},16,tabOpen==='bag');button('tabS','STATS',96,22,60,()=>{tabOpen='stats';sel=-1;},16,tabOpen==='stats');
  button('tabP','SHOP',160,22,60,()=>{tabOpen='shop';sel=-1;},16,tabOpen==='shop');button('tabF','FORGE',224,22,60,()=>{tabOpen='forge';sel=-1;},16,tabOpen==='forge');button('shut','CLOSE',390,22,58,()=>open(tabOpen),16);
  if(tabOpen==='stats'){
    mid('POINTS '+P.sp+'   HP '+Math.ceil(P.hp)+'/'+maxHp()+'  MP '+Math.floor(P.mp)+'/'+maxMp(),240,44,C.r0);
    STAT.forEach(([n,d],i)=>{const y=58+i*23,l=P.st[i];
      text(n,32,y+2,C.b0);text(d,32,y+11,C.b1);text('LV '+l,150,y+6,C.b0);
      F.rect(192,y+5,152,10,C.b0);F.rect(193,y+6,150,8,C.pa3);F.rect(193,y+6,Math.round(l/99*150),8,l>98?C.au1:C.r1);
      if(l<99)button('up'+i,'+ '+cost(l),356,y+1,88,()=>{if(P.sp<cost(l)){say('NEED MORE POINTS');return;}P.sp-=cost(l);P.st[i]++;store();},18);
      else text('MAX',386,y+6,C.r0);});
  }else if(tabOpen==='shop'){drawShop();}else if(tabOpen==='forge'){drawForge();}else{
    WORN.forEach(([n,f],i)=>{const y=42+i*25;text(n,30,y+10,C.b0);cell(60,y,onMe(f),false,()=>takeOff(f));});
    for(let i=0;i<48;i++)cell(112+(i%12)*27,82+(i/12|0)*27,P.bag[10+i],sel===10+i,()=>pickSlot(10+i));
    mid(sel>=0?label(P.bag[sel])+' - TAP AGAIN TO USE':'TAP AN ITEM, THEN A SLOT TO MOVE IT',274,60,C.r0);
    coin(122,200,6,0);text(P.gold+' GOLD',134,197,C.b0);
    hotbar(218);
  }
  if(noteT>0){scrap(140,2,200,14,6);mid(note,240,5,C.r0);}
}
const rpgDraw=drawUI;drawUI=function(){
  rpgDraw();
  if(!hero_||!P||book||wipe){tabOpen=null;return;}
  kit();
  if(tabOpen){drawPanel();return;}
  const old=hits.find(h=>h.id==='bag');if(old)old.fn=()=>open('bag');
  hotbar(216);
  if(!old)  button('inv','BAG',380,221,34,()=>open('bag'),16);
  button('stats','STATS',58,221,42,()=>open('stats'),16);
};
const rpgStep=stepUI;stepUI=function(dt){if(tabOpen){goal=null;noteT-=dt;return;}rpgStep(dt);};
const rpgBook=openBook;openBook=function(){if(tabOpen){open(tabOpen);return;}rpgBook();};
addEventListener('keydown',e=>{
  if(!hero_||!P||book||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
  const k=e.key.toLowerCase();kit();
  if(k==='i')open('bag');else if(k==='c')open('stats');else if(k==='escape'&&tabOpen&&wild)open(tabOpen);
  else if(!tabOpen&&/^[0-9]$/.test(k))wear((+k+9)%10);
});
/* combat effects; level 1 changes nothing */
const rpgHit=hit;hit=function(m,mul){kit();mul*=(1+2*lv(2));if(!wild.sk||1)mul*=(POWER_T[cur.tier||0]||1)*boost('dmg')*(KINDS[arm]==='SWORD'||KINDS[arm]==='KATANA'?boost('sword'):1);if(Math.random()<.4*lv(3))mul*=1.5;if(wild.sk)mul*=1+2*lv(5);rpgHit(m,mul);};
const rpgWild=stepWild;stepWild=function(dt){kit();const before=wild.mobs.slice();rpgWild(dt);
  for(const m of before)if(m.hp<=0)P.sp+=KIND[m.k][2];};

/* armour: 4-shade ramps. leather is matte, iron bright, gold bright with a moving gleam */
const ARMOR=['','LEATHER VEST','IRON PLATE','GOLD PLATE'];
const PLATE_C=[0,'4a3a34 5e4a40 6e584a 7c665a','34405c 66789c a0b4d0 f0f8ff','7c4a10 c88c1c f8cc40 fffcd0'].map(s=>s&&hexes(s));
const plain=model,plated=new WeakMap();
model=function(lk,back,anim,f,view){
  const sp=plain(lk,back,anim,f,view),a=lk.armor;if(!a)return sp;
  let set=plated.get(sp);if(!set)plated.set(sp,set=[]);
  if(!set[a]){const cloth=CLOTH[lk.tcol],r=PLATE_C[a],out=set[a]=sp.slice();
    for(let i=0;i<out.length;i+=3){const y=out[i+1],t=cloth.indexOf(out[i+2]);if(t>=0&&y>=-29&&y<-11)out[i+2]=y<-25&&t?r[3]:r[t];}}
  if(!SHINY(a))return set[a];
  const out=set[a].slice(),g=Math.floor(uiT*18)%48-36;
  for(let i=0;i<out.length;i+=3)if(out[i]+out[i+1]===g&&PLATE_C[a].includes(out[i+2]))out[i+2]=C.white;
  return out;
};
/* weapon finish: rebuild the in-hand frames for the equipped tier (bows keep their basic look) */
let baked=0;
function rebake(){const q=cur.tier||0;if(q===baked)return;baked=q;
  for(const k of Object.keys(WMAP)){const m=baseMap(k,q);HELD[k]=Array.from({length:24},(_,i)=>turned(m,WMAP[k].g,i*15));}
  for(let i=0;i<4;i++){const b=bowMap(q,i,true);BOWS[i]={sp:outlined(b.map,...b.grip),nock:b.nock};}}
/* shop */
let picked1=null;
const wares=()=>[...[0,1,2,3].map(n=>['pot:'+n,POT[n][4]]),['armor:1',60],
  ...[2,3,4,5].map(v=>['hat2:'+v,40]),...[1,2,3,4,5,6,7].map(v=>['top2:'+v,50]),...[1,2,3,4,5,6].map(v=>['bot:'+v,40]),['shoe:1',30],['shoe:2',30],['neck:2',120]];
function drawShop(){
  wares().forEach(([id,price],i)=>{const x=42+(i%10)*40,y=43+(i/10|0)*39;
    cell(x+6,y,id,picked1===id,()=>{
      if(picked1!==id){picked1=id;return;}
      const n=P.bag.findIndex((v,j)=>j>=10&&!v);
      if(n<0)say('BAG IS FULL');else if(P.gold<price)say('NOT ENOUGH GOLD');else{P.gold-=price;P.bag[n]=id;picked1=null;say('IN YOUR BAG');store();}});
    mid(price+'G',x+19,y+28,C.b0);});
  const w=wares().find(q=>q[0]===picked1);
  mid(w?label(w[0])+'  '+w[1]+'G - TAP AGAIN TO BUY':'TAP AN ITEM TO SEE IT',240,206,C.r0);mid('YOU HAVE '+P.gold+' GOLD',240,224,C.b0);
}
SERVICE[5]=['TAILOR SHOP',()=>open('shop')];
/* weapon swing in town and indoors: J or the SWING button; harms nobody */
let swing=0;
const swingNow=()=>{if(swing<=0){swing=.7;goal=null;}};
const still=person;person=function(lk,x,y,dir,moving,t,run){
  if(lk!==look||swing<=0||wild)return still(lk,x,y,dir,moving,t,run);
  const V=dir>=10?VIEW[dir-10]:null;
  rig(look,KINDS[arm],Math.round(x),Math.round(y),{p:Math.min(.999,1-swing/.7),flip:!!(V?V[1]:dir&1),back:!!(V?V[0]>=3:dir>>1&1),moving:!!moving,oct:V?dir:0});
};
const swStep=stepUI;stepUI=function(dt){swing-=dt;swStep(dt);};
const swDraw=drawUI;drawUI=function(){swDraw();if(hero_&&P&&!wild&&!book&&!tabOpen)button('swing','SWING J',200,196,80,swingNow,16);};
addEventListener('keydown',e=>{if(hero_&&!wild&&!book&&!tabOpen&&e.key.toLowerCase()==='j')swingNow();});

/* ---------- ores, forge, charms, potions, bosses ---------- */
const ORE=[['COPPER','5a2c1c 8c4a2c b06a40 cc8a5c'],['IRON','3a3c44 5a5e68 767a86 9498a4'],['SILVER','4a5470 8894b0 c8d2e4 ffffff'],['GOLD','7c4a10 c88c1c f8cc40 fffcd0'],
 ['COBALT','14246c 2c50c0 5c90f8 d8ecff'],['MYTHRIL','105c58 20a898 58e8d0 e0fff8'],['ADAMANT','4c1038 98205c e04888 ffd0e8'],['DEMONITE','240c3c 58208c 9c48e0 f0d0ff']].map(([n,s])=>[n,hexes(s),s]);
const BOSSGEAR=['14040a 5c0c18 c01828 ffb060','1c2018 48543c 8c9c70 e8f4c0','1c3c6c 4c8cd0 a8e0ff ffffff'];
for(const s of[...ORE.map(o=>o[2]),...BOSSGEAR]){TIER.push({m:s,p:s,e:s,d:'2e1c14 523420 7a5232 a87a4c'});PLATE_C.push(hexes(s));}
ARMOR.length=4;ARMOR.push(...ORE.map(o=>o[0]+' PLATE'),'LUCIFERS HELLPLATE','GRAVE KINGS MAIL','FROST QUEENS AEGIS');
const POWER_T=[1,1.15,1.3,1.45,1.1,1.2,1.35,1.5,1.65,1.8,1.95,2.1,2.5,2.5,2.5],DEF_T=[0,.05,.1,.15,.08,.11,.14,.17,.2,.23,.26,.3,.36,.36,.36];
const SHINY=a=>a===3||a>=6;
const RARITY=['b0','g3','t1','w1','y0','r1']; /* common, uncommon, rare, epic, legendary, mythic */
const CHARM=[0,['LUCIFERS SKULL CHAIN','sword',1.1,'5c0c18 c01828 ffb060'],['FALLEN FEATHER','speed',1.1,'24222c 6c6878 fff6de'],['GRAVE CROWN SHARD','gold',1.25,'7c4a10 f8cc40 fffcd0'],
 ['BONE RING','def',.1,'7d5a36 e4d4b0 fff6de'],['FROZEN TEAR','dmg',1.08,'24407a 6c9cdc ffffff'],['WINTER BAND','speed',1.15,'1c5c60 64c0b8 ffffff']];
const POT=[['MIGHT POTION','dmg',1.3,'8a2430 c83c44 ee7868',60],['HASTE POTION','speed',1.25,'24407a 3a68b4 6c9cdc',60],['FORTUNE POTION','gold',1.5,'a8761c e4b030 ffdc6c',80],['MANA POTION','mp',0,'4a2c70 7450a4 a884d0',40],['DEMON BLOOD','all',0,'240c14 801020 ff4050',0]];
const UNIQUE={'w:KATANA:12':'DEMON LUCIFERS ACCURSED KATANA','w:AXE:13':'GRAVE KINGS HEADSMAN','w:STAFF:14':'FROST QUEENS SCEPTRE','pick:8':'HELLFORGED PICKAXE'};
const LOOT={lucifer:['w:KATANA:12','armor:12','charm:1','charm:2','pick:8','pot:4'],graveking:['w:AXE:13','armor:13','charm:3','charm:4','pot:2'],frostqueen:['w:STAFF:14','armor:14','charm:5','charm:6','pot:3']};
const rarity=id=>{if(!id||id==='potion')return 0;const[f,a,b]=id.split(':');if(UNIQUE[id]||(f==='armor'&&a>=12))return 5;if(f==='charm')return 4;if(f==='pot')return a>3?4:1;
  const t=f==='w'?+b||0:+a;if(f==='w')return t<4?t:Math.min(4,(t-4)>>1);if(f==='armor')return t<4?t-1:Math.min(4,(t-4)>>1);return f==='pick'?Math.min(4,t>>1):0;};
const PICK=['..1222221...','.12.33..21..','12..33...21.','1...dd....1.','....dd......','....dd......','....dd......','....dd......','....dd......'];
const FLASK=['....33....','...1dd1...','....22....','...1221...','..122331..','.12222331.','.12222221.','..111111..'];
const SKULL=['d........d','.d......d.','..d.22.d..','...2332...','..233332..','..2d33d2..','...2332...','...2..2...'];
const ORECHUNK=['...33...','..3222..','.322221.','32222111','.221111.','..111...'];
function blot(map,r,x,y){map.forEach((row,j)=>[...row].forEach((ch,i)=>{if(ch!=='.')F.set(x+i,y+j,ch==='d'?C.b2:r[+ch]||r[r.length-1]);}));}
const timers={};
function boost(kind){let m=1;const c=CHARM[look.charm];if(c&&c[1]===kind&&kind!=='def')m*=c[2];for(const p of POT)if(p[1]===kind&&timers[kind]>Date.now())m*=p[2];return m;}
const defence=()=>(DEF_T[look.armor]||0)+(CHARM[look.charm]&&CHARM[look.charm][1]==='def'?CHARM[look.charm][2]:0);
function quaff(n){const p=POT[n];if(p[1]==='mp'||p[1]==='all')P.mp=maxMp();if(p[1]==='all')P.hp=maxHp();timers[p[1]]=Date.now()+60000;say(p[0]);}
/* forge */
const give=id=>{const n=P.bag.findIndex((v,j)=>j>=10&&!v);if(n<0){say('BAG IS FULL');return false;}P.bag[n]=id;return true;};
function drawForge(){
  P.ore=P.ore||Array(8).fill(0);
  ORE.forEach((o,t)=>{const x=110+t*42;blot(ORECHUNK,o[1],x+9,44);mid(''+P.ore[t],x+13,54,C.b0);
    [['w:'+KINDS[arm]+':'+(t+4),6],['armor:'+(t+4),10],['pick:'+t,4]].forEach(([id,n],r)=>cell(x,66+r*40,id,picked1===id,()=>{
      if(picked1!==id){picked1=id;return;}
      if(P.ore[t]<n)say('NEED '+n+' '+o[0]+' ORE');else if(give(id)){P.ore[t]-=n;say('FORGED');picked1=null;store();}}));});
  ['WEAPON 6','ARMOR 10','PICK 4'].forEach((s,r)=>text(s,34,76+r*40,C.b0));
  mid(picked1?label(picked1)+' - TAP AGAIN TO FORGE':'MONSTERS DROP ORE. SPEND IT HERE.',240,196,C.r0);
}
/* charm hangs on the chest; plate adds shoulder guards; sleeves match the plate */
const unplated=model;model=function(lk,back,anim,f,view){
  const sp=unplated(lk,back,anim,f,view),a=lk.armor,c=CHARM[lk.charm];if(!a&&!c)return sp;
  const out=sp.slice(),short=RSTAT[lk.race||'HUMAN'].short||0,y=-27+short+(anim==='idle'&&f===1?1:0),rear=view===undefined?back:view>=3;
  if(a){const r=PLATE_C[a];for(const s of[-1,1])for(let j=-1;j<5;j++)for(let i=-1;i<6;i++){const edge=i<0||j<0||i>4||j>3;out.push(s*(6+i),y+j,edge?C.ink:r[j===0?3:j<2?2:1]);}}
  if(c&&!rear){const h=hexes(c[3]);for(const[i,j,t]of[[-4,0,0],[-3,1,0],[-2,2,0],[4,0,0],[3,1,0],[2,2,0],[-1,3,2],[0,3,2],[1,3,2],[-1,4,1],[0,4,2],[1,4,1],[0,5,1]])out.push(i,y+j,h[t]);}
  return out;};
const bareArm=armSprite;armSprite=function(lk,...a){const sp=bareArm(lk,...a);if(!lk.armor)return sp;const cl=CLOTH[lk.tcol],r=PLATE_C[lk.armor];return sp.map((v,i)=>i%3===2&&cl.includes(v)?r[cl.indexOf(v)+1]:v);};
/* bosses: drawn from the character generator at 2x */
const bossLook=o=>({...look,armed:1,cape:1,charm:0,hat2:0,pack:0,...o});
KIND.lucifer=[2400,34,600,34,bossLook({race:'DEMON',armor:12,hair:5,hair2:21,skin:0})];
KIND.graveking=[1400,26,350,30,bossLook({race:'ORC',armor:13,hair:5,hair2:7,cape:3})];
KIND.frostqueen=[900,20,220,40,bossLook({race:'ELF',armor:14,hair:6,hair2:21,cape:2,sex:1})];
function drawBoss(m,x,y){shadow(F.d,480,x,y,28,9);const sp=model(KIND[m.k][4],0,'walk',Math.floor(uiT*12)%16),k=m.x<wild.x?1:-1;
  for(let i=0;i<sp.length;i+=3)F.rect(x+k*sp[i]*2,y+sp[i+1]*2,2,2,sp[i+2]);mid(m.k==='lucifer'?'DEMON LUCIFER':m.k==='graveking'?'GRAVE KING':'FROST QUEEN',x,y-118,C.r1);}
function summon(k){if(wild.mobs.some(m=>KIND[m.k][4])){say('ONE BOSS AT A TIME');return;}const hp=KIND[k][0]+wild.wave*3;wild.mobs.push({k,x:390,y:170,hp,max:hp,flash:0,i:1});}
const bossDraw=drawUI;drawUI=function(){bossDraw();if(wild&&!tabOpen&&!book)[['frostqueen','FROST QUEEN'],['graveking','GRAVE KING'],['lucifer','LUCIFER']].forEach(([k,n],i)=>button('boss'+i,n,136+i*82,4,78,()=>summon(k),15));};
const oreWild=stepWild;stepWild=function(dt){const w=wild,before=w.mobs.slice();oreWild(dt);P.ore=P.ore||Array(8).fill(0);
  for(const m of before){if(m.hp>0)continue;
    const best=Math.max(-1,...P.bag.map(v=>v&&v.startsWith('pick:')?+v.slice(5):-1)),boss=KIND[m.k][4];
    const t=Math.min(7,Math.floor(Math.random()**2*(2+P.lvl/2+(boss?6:0))));P.ore[t]+=(boss?8:1)+((best+1)/3|0);
    if(boss){const id=pick2(LOOT[m.k]);if(give(id))say('LOOT: '+label(id));}}
  store();};
const pick2=a=>a[Math.random()*a.length|0];
/* ---------- ore rocks (mined by attacking beside them) and boss ground slams ---------- */
function field_(w){
  if(w.rockWave!==w.wave){w.rockWave=w.wave;const top=best()<0?0:Math.min(7,best()+1);
    w.rocks=[0,1,2].map(i=>({x:70+Math.random()*340|0,y:110+i*40,hp:3,t:Math.random()*(top+1)|0}));}
  return w;
}
const best=()=>Math.max(-1,...P.bag.map(v=>v&&v.startsWith('pick:')?+v.slice(5):-1));
function fieldList(w){
  const list=(field_(w).rocks).map(r=>[r.y,()=>{shadow(F.d,480,r.x,r.y+2,14,4);
    ['....1111....','..11222211..','.1223322221.','122233222221','122222222221','.1111111111.'].forEach((row,j)=>[...row].forEach((ch,i)=>{if(ch!=='.')F.rect(r.x-12+i*2,r.y-10+j*2,2,2,[0,C.ink,C.b2,C.b1][+ch]);}));
    blot(ORECHUNK,ORE[r.t][1],r.x-4,r.y-9);if(Math.abs(w.x-r.x)<40&&Math.abs(w.y-r.y)<30)mid(ORE[r.t][0]+' '+r.hp,r.x,r.y-22,C.b0);}]);
  for(const m of w.mobs)if(m.slam)list.push([0,()=>{const{x,y,t}=m.slam;for(let i=0;i<48;i++){const a=i/48*6.283,k=t<.25?1:1-(t-.25);F.rect(x+Math.cos(a)*34|0,y+Math.sin(a)*17|0,2,2,C.r1);if(i%2)F.rect(x+Math.cos(a)*34*k|0,y+Math.sin(a)*17*k|0,2,2,C.y0);}}]);
  return list;
}
const slamWild=stepWild;stepWild=function(dt){
  const w=field_(wild);
  if(w.atk<=0)w.mined=false;
  else if(!w.mined){w.mined=true;const r=w.rocks.find(r=>Math.abs(w.x-r.x)<40&&Math.abs(w.y-r.y)<30);
    if(r){r.hp-=1+(Math.max(0,best())/3|0);say('CLINK');if(r.hp<=0){w.rocks.splice(w.rocks.indexOf(r),1);P.ore=P.ore||Array(8).fill(0);P.ore[r.t]+=2;say('+2 '+ORE[r.t][0]+' ORE');store();}}}
  for(const m of w.mobs){if(!KIND[m.k][4])continue;
    m.wait=(m.wait??2.5)-dt;
    if(m.wait<=0){m.wait=3.5;m.slam={x:w.x,y:w.y,t:1.25};}
    if(m.slam&&(m.slam.t-=dt)<=0){if(Math.hypot(w.x-m.slam.x,(w.y-m.slam.y)*2)<34){P.hp-=KIND[m.k][1]*1.5*(1-defence());say('SLAMMED!');}m.slam=null;}}
  slamWild(dt);
};
