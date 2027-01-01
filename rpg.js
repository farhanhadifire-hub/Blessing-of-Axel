'use strict';
/* stats page, 48-slot bag, 10-slot hotbar. Saved inside P as st, sp, bag. */
const STAT=[['HP','MORE HEALTH'],['MAGIC','MORE MANA'],['STRENGTH','HIT HARDER'],['DEXTERITY','CRIT CHANCE'],['AGILITY','MOVE FASTER'],['IQ','STRONGER SKILLS'],['STAMINA','TAKE LESS DAMAGE'],['LUCK','MORE GOLD']];
const cost=l=>10+(l*l>>2); /* about 81000 points to take one stat to 99 */
const WORN=[['HEAD','hat2',HATS,-56,-30],['BODY','top2',TOPS2,-30,-12],['LEGS','bot',BOTS,-15,2],['FEET','shoe',SHOES,-8,2],['ACC','neck',null,-31,-16],['ARMOR','armor',null,-29,-11],['HAND','w']];
let tabOpen=null,sel=-1;
function kit(){
  if(!P.st){P.st=STAT.map(()=>1);P.sp=0;}
  rebake();
  if(!P.bag){P.bag=Array(58).fill(null);P.bag[0]='potion';P.bag[10]='hat2:1';P.bag[11]='neck:1';}
}
const label=id=>{if(!id)return'';if(id==='potion')return'POTION X'+P.pots;const[f,v]=id.split(':');if(f==='w')return ARMS[v][+id.split(':')[2]||0];if(f==='armor')return ARMOR[v];const w=WORN.find(q=>q[1]===f);return w[2]?String(w[2][v]):'SCARF';};
function icon(id,x,y){
  if(id==='potion'){art('potion',x+4,y+5);text(''+P.pots,x+15,y+17,C.b0);return;}
  const[f,v]=id.split(':');
  if(f==='w'){const B=weapon(v,+id.split(':')[2]||0);for(let j=0;j<24;j++)for(let i=0;i<24;i++){const c=B.get(i*4/3|0,j*4/3|0);if(c!==CLEAR)F.set(x+1+i,y+1+j,c);}return;}
  const[, , ,top,bot]=WORN.find(q=>q[1]===f),sp=model({...look,cape:0,[f]:+v},0,'still',0);
  const off=new Set();if(f==='hat2'||f==='neck'){const o=model({...look,cape:0,[f]:0},0,'still',0);for(let i=0;i<o.length;i+=3)off.add(o[i]+','+o[i+1]+','+o[i+2]);}
  const px=[];for(let i=0;i<sp.length;i+=3)if(off.size?!off.has(sp[i]+','+sp[i+1]+','+sp[i+2]):sp[i+1]>=top&&sp[i+1]<bot)px.push(sp.slice(i,i+3));
  const ys=px.map(q=>q[1]),mid_=off.size?(Math.min(...ys)+Math.max(...ys))>>1:(top+bot)>>1;
  for(const[a,y1,c]of px){const b=y1-mid_;if(a>=-12&&a<12&&b>=-12&&b<12)F.set(x+13+a,y+13+b,c);}
}
function cell(x,y,id,on,fn){
  F.rect(x,y,26,26,on?C.r0:C.b0);F.rect(x+1,y+1,24,24,C.pa1);if(id)icon(id,x,y);
  hits.push({id:'slot'+x+'_'+y,x,y,w:26,h:26,fn});
}
const onMe=f=>f==='w'?'w:'+KINDS[arm]+':'+(cur.tier||0):look[f]||['top2','bot','shoe'].includes(f)?f+':'+look[f]:null;
function wear(i){
  const id=P.bag[i];if(!id)return;
  if(id==='potion'){drink();return;}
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
  button('tabP','SHOP',160,22,60,()=>{tabOpen='shop';sel=-1;},16,tabOpen==='shop');button('shut','CLOSE',390,22,58,()=>open(tabOpen),16);
  if(tabOpen==='stats'){
    mid('POINTS '+P.sp+'   HP '+Math.ceil(P.hp)+'/'+maxHp()+'  MP '+Math.floor(P.mp)+'/'+maxMp(),240,44,C.r0);
    STAT.forEach(([n,d],i)=>{const y=58+i*23,l=P.st[i];
      text(n,32,y+2,C.b0);text(d,32,y+11,C.b1);text('LV '+l,150,y+6,C.b0);
      F.rect(192,y+5,152,10,C.b0);F.rect(193,y+6,150,8,C.pa3);F.rect(193,y+6,Math.round(l/99*150),8,l>98?C.au1:C.r1);
      if(l<99)button('up'+i,'+ '+cost(l),356,y+1,88,()=>{if(P.sp<cost(l)){say('NEED MORE POINTS');return;}P.sp-=cost(l);P.st[i]++;store();},18);
      else text('MAX',386,y+6,C.r0);});
  }else if(tabOpen==='shop'){drawShop();}else{
    WORN.forEach(([n,f],i)=>{const y=43+i*25;text(n,30,y+10,C.b0);cell(60,y,onMe(f),false,()=>takeOff(f));});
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
const rpgHit=hit;hit=function(m,mul){kit();mul*=(1+2*lv(2))*(1+.15*(cur.tier||0));if(Math.random()<.4*lv(3))mul*=1.5;if(wild.sk)mul*=1+2*lv(5);rpgHit(m,mul);};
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
  if(a<3)return set[a];
  const out=set[a].slice(),g=Math.floor(uiT*18)%48-36;
  for(let i=0;i<out.length;i+=3)if(out[i]+out[i+1]===g&&PLATE_C[a].includes(out[i+2]))out[i+2]=C.white;
  return out;
};
/* weapon finish: rebuild the in-hand frames for the equipped tier (bows keep their basic look) */
let baked=0;
function rebake(){const q=cur.tier||0;if(q===baked)return;baked=q;
  for(const k of Object.keys(WMAP)){const m=baseMap(k,q);HELD[k]=Array.from({length:24},(_,i)=>turned(m,WMAP[k].g,i*15));}}
/* shop */
let picked1=null;
const wares=()=>[['armor:1',60],['armor:2',400],['armor:3',1500],...[1,2,3].map(q=>['w:'+KINDS[arm]+':'+q,[0,200,800,3000][q]]),
  ...[2,3,4,5].map(v=>['hat2:'+v,40]),...[1,2,3,4,5,6,7].map(v=>['top2:'+v,50]),...[1,2,3,4,5,6].map(v=>['bot:'+v,40]),['shoe:1',30],['shoe:2',30],['neck:2',120]];
function drawShop(){
  wares().forEach(([id,price],i)=>{const x=42+(i%10)*40,y=60+(i/10|0)*44;
    cell(x+6,y,id,picked1===id,()=>{
      if(picked1!==id){picked1=id;return;}
      const n=P.bag.findIndex((v,j)=>j>=10&&!v);
      if(n<0)say('BAG IS FULL');else if(P.gold<price)say('NOT ENOUGH GOLD');else{P.gold-=price;P.bag[n]=id;picked1=null;say('IN YOUR BAG');store();}});
    mid(price+'G',x+19,y+30,C.b0);});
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
const swDraw=drawUI;drawUI=function(){swDraw();if(hero_&&P&&!wild&&!book&&!tabOpen&&!hudOn())button('swing','SWING J',200,196,80,swingNow,16);};
addEventListener('keydown',e=>{if(hero_&&!wild&&!book&&!tabOpen&&e.key.toLowerCase()==='j')swingNow();});
