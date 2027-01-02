'use strict';
/* ---------- towns, heroes, traits, buttons ---------- */
const INFO=[['HEARTHGATE','human',1],['STONEHOLM','dwarf',3],['SUNSPIRE','desert',3],['TIDEWATCH','port',4],['PINEFORD','elf',2],['MILLBROOK','farm',1],['ICEWAKE','frost',4],['HEXDEN','witch',4],['DEVILS REACH','devil',5]];
CITIES.forEach((c,i)=>{c[0]=INFO[i][0];c[4]=INFO[i][1];c[5]=INFO[i][2];});
function town(R,x,y,type){
  const[g,w,r,shape,n]={human:['pa2','w3','r1','tri',9],dwarf:['m1','w1','au2','flat',7],desert:['p1','pa1','au1','dome',8],port:['c0','w3','t1','tri',8],elf:['g3','pa1','g1','tall',6],farm:['g5','w3','y1','tri',5],frost:['white','s3','s1','dome',6],witch:['g1','du0','s1','tall',6],devil:['b0','r0','ink','horn',8]}[type];
  for(let j=-13;j<=13;j++){const h=Math.round(23*Math.sqrt(1-j*j/190));R(x-h,y+j,h*2,1,C[g]);}
  const house=(a,b,k)=>{const X=x+a,Y=y+b,H=shape==='tall'?7:4+k%2;R(X-1,Y-1,9,H+2,C.ink);R(X,Y,7,H,C[w]);R(X+5,Y,2,H,C.b1);R(X+2,Y+H-3,2,3,C.b0);R(X+5,Y+1,1,2,C.au0);
    for(let i=0;i<4;i++){const q=shape==='flat'?9:shape==='dome'?[3,7,9,9][i]:shape==='tall'?1+i*2:3+i*2;R(X+3-(q>>1),Y-4+i,q,1,C[r]);}
    if(shape==='horn'){R(X-1,Y-6,1,3,C.r1);R(X+7,Y-6,1,3,C.r1);}};
  [[-19,-4],[-11,-8],[8,-8],[15,-2],[-16,5],[-6,7],[7,6],[-2,-2],[14,8]].slice(0,n).forEach(([a,b],k)=>house(a,b,k));
  const tw=(a,h,c)=>{R(x+a-1,y-h,7,h+2,C.ink);R(x+a,y-h+1,5,h,C[c]);};
  if(type==='human'){tw(0,18,'w2');for(let i=0;i<5;i++)R(x+2-i,y-23+i,i*2+1,1,C.r1);}
  if(type==='dwarf'){for(let i=0;i<14;i++)R(x-i,y-20+i,i*2+1,1,i<4?C.white:C.m1);R(x-4,y-9,9,6,C.ink);R(x-2,y-7,5,4,C.au1);}
  if(type==='desert'){tw(1,13,'pa1');R(x,y-18,7,5,C.au1);R(x+3,y-22,1,4,C.ink);}
  if(type==='port'){tw(17,16,'white');R(x+17,y-13,5,3,C.r1);R(x+18,y-19,3,3,C.au0);R(x-24,y+11,16,2,C.b2);}
  if(type==='elf'){tw(1,12,'b1');for(let i=0;i<8;i++)R(x+3-i,y-24+i*2,i*2+1,2,i%2?C.g1:C.g5);}
  if(type==='farm')for(let i=0;i<5;i++)R(x-22,y+9+i,14,1,i%2?C.b2:C.y1);
  if(type==='frost')for(const[a,h]of[[-3,16],[2,22],[6,13]]){R(x+a,y-h,3,h,C.s1);R(x+a,y-h,1,h,C.white);}
  if(type==='witch'){tw(0,19,'du0');for(let i=0;i<8;i++)R(x+2-i,y-27+i,i*2+1,1,C.ink);R(x+1,y-15,3,3,C.g6);R(x-7,y+1,5,3,C.ink);R(x-6,y,3,2,C.g6);}
  if(type==='devil'){tw(-6,17,'r0');tw(5,21,'r0');for(const a of[-6,5]){R(x+a-2,y-(a<0?22:26),2,6,C.r1);R(x+a+5,y-(a<0?22:26),2,6,C.r1);}R(x-3,y-6,9,8,C.ink);R(x-1,y-4,5,6,C.au2);}
}
let spot=0;const oldMap=worldMap;
worldMap=function(){
  oldMap();
  CITIES.forEach((c,i)=>hits.push({id:'city'+i,x:c[1]+18,y:c[2]+22,w:44,h:36,fn:()=>spot=i}));
  const c=CITIES[spot],t=c[0]+'  DANGER '+'!'.repeat(c[5])+'  '+(c[5]<2?'SAFE START':c[5]<4?'RISKY':'NOT RECOMMENDED'),w=textW(t)+10;
  F.rect(240-w/2,213,w,12,C.ink);mid(t,240,216,c[5]<2?C.g6:c[5]<4?C.au1:C.r1);
  F.rect(c[1]+39,c[2]+18+Math.round(Math.sin(uiT*6)*2),3,6,C.au0);
};
/* traits */
GL['%']=[25,26,2,4,8,11,19];GL['+']=[0,4,4,31,4,4,0];
const TRAITS=[['HUNGER 30% SLOWER',4],['HEALTH +15%',5],['RUN 20% FASTER',3],['XP GAIN +25%',5],['SHOPS 15% CHEAPER',3],['REST HEALS DOUBLE',2],
 ['+25% HURT ABOVE 50% HP',-5],['HUNGER 30% FASTER',-4],['STAMINA -20%',-3],['SHOPS 25% DEARER',-2],['NIGHT BLIND',-3],['XP GAIN -20%',-5]];
let picked=new Set(),perksOK=false;
const points=s=>10-[...s].reduce((n,i)=>n+TRAITS[i][1],0);
console.assert(points(new Set([0,6]))===11,'trait points');
const oldCreator=creator;
creator=function(){
  if(page<7)perksOK=false;
  if(page!==7||perksOK){oldCreator();if(page===8){const b=hits.find(h=>h.id==='begin');if(b){const f=b.fn,k=freeSlot();b.fn=()=>{f();if(saves[k]){saves[k].traits=[...picked];saves[k].town=CITIES[spot][0];keep('saves',saves);}picked=new Set();};}}return;}
  mid('PICK YOUR TRAITS',240,22,C.r0,2,C.p2);mid('POINTS LEFT: '+points(picked),240,42,C.b0);
  mid('GOOD',140,54,C.g1);mid('BAD',340,54,C.r0);
  TRAITS.forEach(([n,c],i)=>button('t'+i,n+(c>0?'  -':'  +')+Math.abs(c),i<6?46:246,66+(i%6)*26,188,()=>{const s=new Set(picked);s.has(i)?s.delete(i):s.add(i);if(points(s)>=0)picked=s;else say('NOT ENOUGH POINTS');},20,picked.has(i)));
  if(noteT>0)mid(note,240,223,C.r0);
  button('next','NEXT',300,232,100,()=>perksOK=true);
};
/* heroes: names and distinct looks */
const NAMES=['BRAM','KOFI','FINN','SVEN','DARO','ELSA','NIA','ROSA','ZARA','MIKA'];
[{style:0},{style:5,scarf:1},{style:12,specs:1},{style:1,hat:2},{style:7,height:0},{style:3},{style:11,hat:1},{style:4,scarf:2},{style:6,specs:2},{style:9,height:2}].forEach((o,i)=>Object.assign(BASE[i],o));

/* ---------- torn paper, keyboard, full screen ---------- */
const hs=(a,b)=>((Math.imul(a+11,374761393)^Math.imul(b+7,668265263))>>>5)%997;
function grain(x,y,m){const n=hs(x,y);return n<7?C.pa2:n<12?C.p1:hs(x>>2,y)<45||(m>1.5&&n<400)?C.pa1:C.pa0;}
function scrap(x,y,w,h,seed,on){
  x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h);
  const tear=(i,k)=>(hs(i>>2,seed+k)%3)+(hs(i,seed-k)&1);
  const inside=(i,j)=>i>=tear(j,1)&&i<w-tear(j,2)&&j>=tear(i,3)>>1&&j<h-(tear(i,4)>>1);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){if(!inside(i,j))continue;
    F.set(x+i+2,y+j+2,C.b1);}
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){if(!inside(i,j))continue;
    const edge=!inside(i-1,j)||!inside(i+1,j)||!inside(i,j-1)||!inside(i,j+1),near=!inside(i-2,j)||!inside(i+2,j)||!inside(i,j-2)||!inside(i,j+2),n=hs(i+seed,j);
    F.set(x+i,y+j,edge?C.b1:near?C.pa3:n<18?C.pa2:n<70?C.pa1:on?C.p2:C.p1);}
}
let down={id:null,t:0};
button=function(id,label,x,y,w,fn,h=16,sel,note2){
  if(id==='next'||id==='begin'){x=252;y=231;w=112;h=18;}
  if(id==='back'){x=screen==='new'?116:184;y=231;w=112;h=18;}
  if((id==='next'||id==='back')&&screen==='new'&&page===0)x-=26;
  const hov=hits.length===focus,on=hov||sel,dy=down.id===id&&uiT-down.t<.15?2:hov?-1:0;
  scrap(x,y+dy,w,h,[...id].reduce((a,c)=>a+c.charCodeAt(0),0),on);
  text(label,x+Math.round((w-textW(label))/2),y+dy+(note2?6:(h-7)>>1),on?C.r0:C.b0,1,C.pa1);
  if(note2)mid(note2,x+w/2,y+dy+h-12,C.b1);
  if(sel){F.rect(x+4,y+dy+4,4,4,C.r0);F.set(x+5,y+dy+5,C.r1);}
  hits.push({id,x,y,w,h,fn:()=>{down={id,t:uiT};fn();}});
};
let kb=false;const inner=creator;
creator=function(){
  inner();
  if(page!==1){kb=false;return;}
  hits.push({id:'name',x:260,y:48,w:136,h:24,fn:()=>kb=true});
  if(!kb)return;
  hits=[];scrap(16,108,406,142,99);
  const key=(k,x,y,w,fn)=>button('k'+k,k,x,y,w,fn,28);
  ['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'].forEach((row,r)=>[...row].forEach((c,i)=>key(c,23+r*19+i*39,116+r*32,37,()=>{if(hero.length<10)hero+=c;})));
  key('DEL',336,180,58,()=>hero=hero.slice(0,-1));
  key('SPACE',62,214,148,()=>{if(hero&&hero.length<10)hero+=' ';});
  key('DONE',222,214,148,()=>kb=false);
};
function fsToggle(){
  const d=document,el=d.documentElement,on=d.fullscreenElement||d.webkitFullscreenElement;
  const f=on?d.exitFullscreen||d.webkitExitFullscreen:el.requestFullscreen||el.webkitRequestFullscreen;
  const no=()=>say(/iPhone|iPod/.test(navigator.userAgent)?'IPHONE: SHARE, THEN ADD TO HOME SCREEN':'BLOCKED HERE - OPEN FILE IN YOUR BROWSER');
  if(!f){no();return;}
  try{const p=f.call(on?d:el);if(p)p.catch(no);}catch(e){no();}
}
/* ---------- weapon skills ---------- */
const SKILLS={SWORD:['SLASH','BLADE WAVE','SUNBURST'],KATANA:['IAI CUT','WIND EDGE','PETAL STORM'],DAGGER:['TWIN STAB','KNIFE FAN','SHADOW RING'],AXE:['CLEAVE','FLAME WAVE','QUAKE'],
 HAMMER:['SLAM','SHOCKWAVE','METEORS'],SPEAR:['THRUST','PIERCE','SPEAR RAIN'],BOW:['SHOT','POWER SHOT','ARROW RAIN'],CROSSBOW:['BOLT','PIERCER','BOLT STORM'],
 STAFF:['LIGHTNING','FROST NOVA','STORM CALL'],SCYTHE:['REAP','SOUL WAVE','DEATH RING'],WHIP:['CRACK','LASH WAVE','COIL'],GAUNTLET:['COMBO','KI BLAST','BREAKER']};
let skill=0;const baseVfx=vfx;
vfx=function(held,u,px,py,a){
  if(!(held==='STAFF'&&skill))baseVfx(held,u,px,py,a);
  const P=(x,y,c,w=1,h=w)=>fx.push([Math.round(x),Math.round(y),w,h,c]),T=C;
  const [c1,c2]={KATANA:[T.p2,T.r1],AXE:[T.au1,T.r1],SCYTHE:[T.gem,T.s1],STAFF:[T.gem,T.s1],SPEAR:[T.gem,T.t1],DAGGER:[T.st3,T.s1]}[held]||[T.au1,T.au2];
  if(held==='SCYTHE'&&u>.4&&u<.95)for(let i=0;i<5;i++){const t=u*9+i*1.26,x=px+Math.cos(t)*19,y=py+Math.sin(t)*13;for(let j=4;j>=0;j--)P(x-Math.cos(t+1.57)*j*2,y-Math.sin(t+1.57)*j*2,j?c2:T.white,j<2?2:1);}
  if(!skill||u<.45)return;const k=(u-.45)/.55;
  if(skill===1&&held!=='STAFF'){const X=px+6+k*(58-px);for(let g=2;g>=0;g--)for(let t=-1.3;t<1.3;t+=.07){const w=Math.round(Math.cos(t)*(5-g*1.5));if(w>0)P(X-g*7+Math.cos(t)*9-w,py+Math.sin(t)*(13-g*2),g?c2:c1,w,1);if(!g)P(X+Math.cos(t)*9,py+Math.sin(t)*13,T.white);}
    for(let i=0;i<10;i++)P(X-12-hs(i,3)%22,py-12+hs(i,5)%25,c1,3,1);}
  else if(['HAMMER','SPEAR','BOW','CROSSBOW','STAFF'].includes(held)&&skill===2){for(let i=0;i<7;i++){const q=(k*1.8-i*.11),x=38+hs(i,7)%30;if(q<0)continue;
      if(q<.6){const y=-6+q/.6*72;if(held==='HAMMER'){for(let j=5;j>0;j--)P(x-j*2,y-j*4,j>2?T.r1:T.au2,3);P(x-2,y-2,T.du4,5);P(x-1,y-1,T.au1,3);}
        else if(held==='STAFF'){let X=x;for(let j=0;j<y;j+=7){const n=x+hs(i*9+j,Math.floor(uiT*14))%9-4;for(let m=0;m<7;m++){P(lerp(X,n,m/7),j+m,c2,3,1);P(lerp(X,n,m/7)+1,j+m,T.white);}X=n;}}
        else{P(x,y-12,T.du4,1,12);P(x-1,y,T.st3,3,3);P(x-1,y-13,T.r1,3,3);}}
      else if(q<1){const r=(q-.6)*25;for(let t=3.14;t<6.3;t+=.35)P(x+Math.cos(t)*r,68+Math.sin(t)*r*.8,t%1<.5?T.white:c1,2);}}}
  else{const r=4+k*26,ice=held==='STAFF';for(let i=0;i<14;i++){const t=i*.449,x=px-8+Math.cos(t)*r,y=64+Math.sin(t)*r*.25,h=Math.round((ice?16:11)*Math.sin(Math.min(1,k*1.3)*3.14));
      for(let j=0;j<h;j++){const w=Math.max(1,Math.round(3*(1-j/h)));P(x-(w>>1),y-j,j>h-3?T.white:ice||j>h/2?c1:c2,w,1);}P(x+Math.cos(t)*4,y-h-2,T.white);}}
};
/* ---------- the town ---------- */
let world=null,town_=null,inside=null,hero_=null,goal=null,TOWN='';const keys=new Set(),WW=1400,WH=620;
const SHOPS=[['GUILDHALL',150,'TAKE QUESTS FROM THE BOARD',160,240],['APOTHECARY',390,'POTIONS AND HERBS',120,240],['FORGE',620,'WEAPONS AND REPAIRS',160,240],['TAVERN',920,'FOOD AND A BED',160,240],['SCROLL SHOP',1160,'SPELLS AND MAPS',90,240],['TAILOR',200,'CLOAKS AND CLOTHES',130,540],['MARKET',520,'BREAD AND FRUIT',180,540],['BANK',1000,'GOLD AND STORAGE',170,540]];
const doorOf=i=>[SHOPS[i][1],SHOPS[i][4]];
let R=(x,y,w,h,c)=>F.rect(x,y,w,h,C[c]),tufts=[],folk=null;
const dim=new Map();let PAL;
function shade(c){let v=dim.get(c);if(v===undefined){PAL=PAL||Object.values(C);const k=LUT[c],t=[k&255,k>>8&255,k>>16&255].map(n=>n*.64);let best=1e9;
  for(const p of PAL){if(p===CLEAR)continue;const q=LUT[p],d=(t[0]-(q&255))**2+(t[1]-(q>>8&255))**2+(t[2]-(q>>16&255))**2;if(d<best){best=d;v=p;}}dim.set(c,v);}return v;}
function shadow(B,W_,x,y,rx,ry){for(let j=-ry;j<=ry;j++)for(let i=-rx;i<=rx;i++){const q=(i/rx)**2+(j/ry)**2,X=Math.round(x+i),Y=Math.round(y+j),k=Y*W_+X;
  if(q<=1&&X>=0&&X<W_&&k>=0&&k<B.length&&(q<.65||(X+Y)&1))B[k]=shade(B[k]);}}
function bricks(x,y,w,h,a,m,hi,bw=12,bh=6){bw=Math.max(6,bw*2/3|0);bh=Math.max(4,bh*2/3|0);R(x,y,w,h,m);for(let j=0;j<h;j+=bh)for(let i=-((j/bh&1)*bw>>1);i<w;i+=bw){const X=Math.max(0,i),W2=Math.min(w,i+bw-1)-X,H2=Math.min(bh-1,h-j);if(W2<=1||H2<=1)continue;
  const n=hs(x+i,y+j),px=x+X,py=y+j;R(px,py,W2,H2,n%11===0?m:a);R(px,py,W2,1,hi);R(px,py,1,H2,hi);R(px+1,py+H2-1,W2-1,1,m);R(px+W2-1,py+1,1,H2-1,m);
  if(n%7===0)for(let k=0;k<H2;k++)R(px+3+((k*n)%3),py+k,1,1,'ink');else if(n%5===0){R(px+2+n%4,py+2,2,1,m);R(px+5,py+3,1,1,hi);}if(n%13===0){R(px,py+H2-2,4,2,'g1');R(px+1,py+H2-3,2,1,'g5');}}}
function roof(cx,y,h,wid,a,hi,lo){for(let j=0;j<h;j++){const w=Math.round(wid(j/h)),x=cx-(w>>1);R(x-1,y+j,w+2,1,'ink');R(x,y+j,w,1,j%7===0?hi:j%7===6?lo:a);if(j%7>1&&j%7<6)for(let i=(j/7&1)*5;i<w;i+=10)R(x+i,y+j,1,1,lo);}}
function win(x,y,w,h){R(x-3,y-3,w+6,h+6,'ink');R(x-2,y-2,w+4,h+4,'b2');R(x,y,w,h,'au1');R(x,y,w,h>>2,'au0');R(x+2,y+h-6,w-4,6,'au2');R(x+(w>>1),y,2,h,'b1');R(x,y+(h>>1),w,2,'b1');R(x+2,y+2,2,5,'white');R(x-5,y+h+3,w+10,3,'b3');for(let i=0;i<w;i+=4){R(x+i,y+h+1,3,3,'g5');if(i%8===0)R(x+i+1,y+h,2,2,'r1');}}
function door(x,y){R(x-21,y-68,42,68,'ink');R(x-19,y-66,38,66,'b2');R(x-15,y-62,30,62,'au2');R(x-10,y-54,20,54,'au1');R(x-5,y-40,10,40,'au0');R(x-23,y-66,9,66,'b1');for(let j=8;j<66;j+=14)R(x-23,y-j,9,2,'du0');R(x-17,y-34,2,4,'au1');R(x-26,y,52,4,'st3');R(x-30,y+4,60,3,'st1');}
function sign(x,y,draw){R(x-15,y-13,30,26,'ink');R(x-13,y-11,26,22,'b3');R(x-13,y-11,26,2,'au1');draw((a,b,w,h,c)=>R(x-12+a,y-11+b,w,h,c));}
const HOUSES=[
 (x,y)=>{bricks(x-80,y-112,160,112,'st2','st1','st3');for(const d of[-92,92]){bricks(x+d-18,y-150,36,150,'m1','st1','st3');roof(x+d,y-196,46,t=>3+t*45,'r0','r1','b0');win(x+d-6,y-128,12,20);win(x+d-6,y-80,12,20);R(x+d,y-208,2,12,'ink');R(x+d+2,y-208,12,7,'au1');}
   for(let i=-76;i<76;i+=18)R(x+i,y-122,10,10,'st2');for(const d of[-56,36]){win(x+d,y-96,20,24);R(x+d+3,y-56,14,34,'r1');R(x+d+7,y-50,6,6,'au1');}sign(x,y-90,I=>{for(let i=0;i<14;i++){I(5+i,4+i,3,2,'white');I(18-i,4+i,3,2,'st3');}});},
 (x,y)=>{bricks(x-58,y-92,116,92,'pa1','pa3','p1',20,9);roof(x,y-164,76,t=>26+110*Math.sin(t*1.57),'g2','g5','g1');R(x+14,y-180,14,30,'b1');for(const d of[-34,34]){R(x+d-14,y-70,28,28,'ink');R(x+d-11,y-67,22,22,'g6');R(x+d,y-67,2,22,'b1');R(x+d-11,y-57,22,2,'b1');R(x+d-7,y-64,4,6,'white');}
   for(let i=0;i<7;i++){const X=x-55+i*17;R(X+2,y-94,1,6,'ink');R(X,y-88,6,8,['r1','gem','au1','s1','g6','t1','r0'][i]);R(X+1,y-87,2,3,'white');}sign(x,y-105,I=>{I(11,3,4,6,'white');I(7,9,12,10,'g6');I(9,11,3,3,'white');});},
 (x,y)=>{bricks(x-80,y-88,160,88,'m1','du0','st2',14,8);roof(x-14,y-132,44,t=>100+t*88,'du0','du4','ink');bricks(x+40,y-178,30,92,'r0','b0','r1',10,5);R(x+37,y-182,36,6,'ink');
   R(x-70,y-66,42,50,'ink');R(x-66,y-62,34,42,'r0');for(let i=0;i<5;i++)R(x-63+i*6,y-36-(i%2)*8,6,16+(i%2)*8,'au2');R(x-58,y-30,16,10,'au0');R(x+34,y-22,40,8,'ink');R(x+46,y-14,16,6,'ink');R(x+40,y-8,28,8,'du0');R(x+36,y-22,34,2,'st3');for(let i=0;i<4;i++){R(x+32+i*11,y-68,2,30,'st3');R(x+29+i*11,y-60,8,3,'au3');}sign(x,y-82,I=>{I(4,6,18,5,'st3');I(9,11,8,4,'st2');I(6,15,14,3,'st1');});},
 (x,y)=>{bricks(x-72,y-72,144,72,'w3','w1','pa1',16,8);R(x-84,y-80,168,10,'b1');R(x-80,y-142,160,62,'p1');for(let i=-80;i<=76;i+=26)R(x+i,y-142,5,62,'b2');R(x-80,y-112,160,4,'b2');roof(x,y-196,56,t=>30+t*156,'b2','b3','b0');for(const d of[-56,-14,30]){win(x+d+2,y-130,18,28);}for(const d of[-58,38])win(x+d,y-54,22,24);
   for(const d of[-32,32]){R(x+d,y-68,1,8,'ink');R(x+d-4,y-60,9,12,'au1');R(x+d-2,y-58,4,6,'au0');}sign(x+70,y-66,I=>{I(6,7,10,13,'au1');I(5,3,12,5,'white');I(16,9,5,8,'au2');});},
 (x,y)=>{bricks(x-42,y-170,84,170,'s2','s0','s3',12,8);roof(x,y-240,76,t=>2+t*104,'s0','s1','ink');for(let i=0;i<9;i++){const X=x-22+hs(i,3)%44,Y=y-215+hs(i,4)%44;R(X,Y,2,2,'au0');}for(const j of[150,108]){win(x-10,y-j,20,22);}for(const d of[-34,28])for(let j=20;j<70;j+=16){R(x+d,y-j,6,2,'gem');R(x+d+2,y-j-3,2,8,'gem');}sign(x,y-84,I=>{I(12,3,2,16,'gem');I(5,10,16,2,'gem');I(8,6,2,2,'white');});},
 (x,y)=>{bricks(x-64,y-108,128,108,'p1','pa3','white',10,5);roof(x,y-150,42,t=>80+t*66,'t1','gem','t0');for(let i=-68;i<68;i+=12){R(x+i,y-76,12,14,(i+68)%24?'white':'r1');R(x+i+2,y-62,8,3,(i+68)%24?'white':'r1');}for(const d of[-56,30]){win(x+d,y-52,26,34);R(x+d+8,y-44,10,8,'pa2');R(x+d+5,y-36,16,16,d<0?'r1':'s1');}for(const d of[-36,16])win(x+d,y-100,20,16);sign(x,y-122,I=>{for(let i=0;i<14;i++)I(12-i/2,5+i,3+i,1,'r1');});},
 (x,y)=>{for(const d of[-86,-30,26,82])R(x+d,y-96,5,96,'b1');R(x-88,y-86,176,86,'b0');for(let i=-96;i<96;i+=16){R(x+i,y-130,16,36,(i+96)%32?'p2':'au2');R(x+i+3,y-94,10,6,(i+96)%32?'p2':'au2');}R(x-96,y-132,192,3,'ink');
   for(const d of[-78,34]){R(x+d,y-34,46,34,'b2');R(x+d,y-34,46,4,'b3');for(let i=0;i<18;i++){const X=x+d+3+(i%6)*7,Y=y-40-(i/6|0)*6;R(X,Y,6,6,['r1','au2','g5','pa2','s1','au1'][(i+(d>0))%6]);R(X+1,Y+1,2,2,'white');}for(let i=4;i<44;i+=13)R(x+d+i,y-28,2,28,'b1');}sign(x,y-116,I=>{I(4,9,9,9,'r1');I(12,7,9,11,'au2');I(9,3,2,6,'g5');});},
 (x,y)=>{bricks(x-82,y-100,164,100,'st3','st2','white',20,10);for(const d of[-76,-52,44,68]){R(x+d,y-100,10,100,'white');R(x+d+7,y-100,3,100,'st3');R(x+d-3,y-104,16,5,'st2');R(x+d-3,y-6,16,6,'st2');}R(x-90,y-116,180,14,'st2');R(x-90,y-116,180,3,'white');roof(x,y-160,44,t=>6+t*182,'st1','st2','s0');for(const d of[-40,26])win(x+d,y-70,14,30);sign(x,y-134,I=>{I(8,3,10,16,'au1');I(5,6,16,10,'au1');I(12,7,2,8,'au3');});}];
const onRoad=(x,y)=>(y>240&&y<350)||y>540||(x>755&&x<835&&y>240);
let vines=[],glints=[];
const TREES=[[40,200],[1300,210],[1370,150],[60,500],[360,480],[700,470],[880,510],[1180,470],[1300,520],[1360,420],[300,440],[1250,400]];
function age(B,i){ /* cracks, moss and vines on one facade */
  const at=(x,y)=>x>=0&&x<320&&y>=0&&y<300&&B.d[y*320+x]!==CLEAR,put=(x,y,c)=>{if(at(x,y))B.d[y*320+x]=C[c];};
  for(let n=0;n<14;n++){let x=70+hs(i,n)%180,y=100+hs(n,i)%140;if(Math.abs(x-160)<30&&y>190)continue;for(let k=0;k<14;k++){put(x,y,'ink');x+=hs(k,n)%3-1;y++;}}
  for(let n=0;n<500;n++){const x=hs(n,i+3)*7%320,y=hs(i+5,n)*5%150;if(at(x,y)&&!at(x,y-4))for(let k=0;k<3;k++)put(x+k,y+(hs(x,k)&1),k&1?'g5':'g1');}
  const out=[];for(let v=0;v<7;v++){let x=v%2?320:0,y=266-v*3;const dx=v%2?-1:1;while(x>=0&&x<=320&&!at(x,y))x+=dx;
    for(let k=0;k<40+hs(v,i)%90;k++){if(!at(x,y))x+=dx;else{put(x,y,'g1');put(x+1,y,'b1');if(k%3===0){for(const[a,b,c]of[[-3,0,'g2'],[-2,-1,'g4'],[2,1,'g2'],[3,0,'g5'],[-1,1,'g1']])put(x+a,y+b,c);if(k%9===0)out.push([x,y]);}}y--;x+=hs(k,v+i)%3-1;}}
  return out;
}
function makeTown(){
  const M=layer(WW,WH,C.g3),f=R;R=(x,y,w,h,c)=>M.rect(x,y,w,h,C[c]);
  for(let y=0;y<WH;y+=2)for(let x=0;x<WW;x+=2){const n=hs(x,y),p=hs(x>>5,y>>5);R(x,y,2,2,n<90?'g2':n<200?'g4':p<300?'g2':'g3');if(n>992)R(x,y,2,2,['white','au1','r1'][n%3]);}
  glints=[];
  for(const[x0,y0,w,h]of[[0,240,WW,110],[755,350,80,WH-350],[0,540,WW,80]]){R(x0,y0,w,h,'du0');
    for(let j=0;j<h;j+=7)for(let i=(j/7&1)*-5;i<w;){const n=hs(x0+i,y0+j),bw=8+n%6,x=x0+Math.max(0,i),y=y0+j,W2=Math.min(bw-1,w-Math.max(0,i)),H=Math.min(6,h-j);i+=bw;if(W2<4||H<4)continue;
      const c=['st2','st2','m1','st2','st1'][n%5];R(x+1,y,W2-2,H,c);R(x,y+1,W2,H-2,c);R(x+1,y,W2-2,1,'st3');R(x,y+1,1,H-3,'st3');R(x+1,y+H-1,W2-2,1,'st1');R(x+W2-1,y+2,1,H-3,'st1');R(x+2,y+H,W2-2,1,'ink');
      if(n%6===0){let a=x+2+n%6,b=y+1;for(let k=0;k<5;k++){R(a,b,1,1,'ink');R(a+1,b,1,1,'st3');a+=hs(k,n)%3-1;b++;}}
      if(n%9===0){R(x-1,y+H-1,6,2,'g1');R(x,y+H-3,2,3,'g4');R(x+3,y+H-2,1,2,'g5');}if(n%4===0){R(x+3+n%5,y+3,2,1,'st1');R(x+8,y+5,1,1,'st3');}if(n%8===0)glints.push([x+2,y+1]);}
    R(x0,y0-3,w,3,'st1');R(x0,y0-3,w,1,'st3');}
  vines=[];
  for(let i=0;i<8;i++){const[x,y]=doorOf(i),B=layer(320,300),half=SHOPS[i][3]/2;R=(a,b,w,h,c)=>B.rect(a,b,w,h,C[c]);
    HOUSES[i](160,270);door(160,270);const leaves=age(B,i),ox=x-160,oy=y-270,D=26;
    const put=(a,b,c)=>{if(a>=0&&a<WW&&b>=0&&b<WH)M.d[b*WW+a]=c;};
    shadow(M.d,WW,x+D+6,y+2,half+D+4,16);
    for(let d=D;d>0;d--)for(let b=0;b<268;b++)for(let a=0;a<320;a++){const c=B.d[b*320+a];if(c!==CLEAR)put(ox+a+d,oy+b-(d>>1),d%7===0?shade(shade(c)):shade(c));}
    for(let b=0;b<300;b++)for(let a=0;a<320;a++){const c=B.d[b*320+a];if(c!==CLEAR)put(ox+a,oy+b,c);}
    vines.push(...leaves.map(([a,b])=>[ox+a,oy+b]));
    for(const s of[-1,1])for(let r=0;r<3;r++){let a=x+s*(half-4-r*9),b=y-3;for(let k=0;k<24-r*5;k++){put(a,b+1,C.ink);put(a,b,C.b1);put(a,b-1,k<9?C.b2:C.b1);a+=s;b+=hs(k,r+i)%3===0?1:0;}}}
  R=(a,b,w,h,c)=>M.rect(a,b,w,h,C[c]);
  for(const[x,y]of TREES){shadow(M.d,WW,x+16,y+2,36,11);R(x-6,y-30,12,32,'b1');R(x-3,y-30,3,32,'b2');for(const s of[-1,1])for(let k=0;k<16;k++)R(x+s*(5+k),y+(k>>2),2,3,'b1');
    for(const[a,b,r,c]of[[0,-52,28,'g1'],[-14,-42,18,'g1'],[15,-44,18,'g1'],[-3,-56,24,'g2'],[-9,-62,14,'g4'],[-12,-66,7,'g5']])M.disc(x+a,y+b,r,C[c]);
    for(let k=0;k<130;k++){const t=hs(k,x)/997*6.28,r=hs(x,k)%27;R(Math.round(x+Math.cos(t)*r),Math.round(y-52+Math.sin(t)*r),3,2,['g1','g2','g4','g5'][t>3.5?2+k%2:k%2]);}}
  tufts=[];for(let i=0;i<9000;i++){const x=(hs(i,11)*1409+i*37)%WW,y=(hs(i,12)*631+i*13)%WH;if(!onRoad(x,y)&&!onRoad(x,y+6)&&!solid(x,y))tufts.push([x,y,i%23===0]);}
  R=f;return M;
}
/* detailed people: captured from the hero sprite, then given walk frames */
const cache=new Map();
function frame(lk,fc,k){
  const key=JSON.stringify(lk)+fc+k;let sp=cache.get(key);if(sp)return sp;
  const save=[{...look},OX,OY,SC,face,uiT,fx];Object.assign(look,lk);OX=100;OY=100;SC=1;face=fc;uiT=k==='breathe'?.5:k==='blink'?3.41:2;
  const under=F.d.slice();F.d.fill(CLEAR);hero2d('HUMAN');const px=[];for(let y=0;y<120;y++)for(let x=0;x<90;x++){const c=F.d[(y+90)*480+x+83];if(c!==CLEAR)px.push([x,y,c]);}F.d.set(under);
  Object.assign(look,save[0]);[,OX,OY,SC,face,uiT,fx]=save;
  const foot=Math.max(...px.map(p=>p[1]));sp=px.map(([x,y,c])=>{let X=x-45,Y=y-foot;if(typeof k==='number'){const leg=Y>-16,L_=X<0,lift=(k===0&&L_)||(k===2&&!L_);if(leg){if(fc%2)X+=(k===0?1:k===2?-1:0)*(L_?3:-3)*(Y+16)/16|0;if(lift&&Y>-9)Y-=3;}else if(k%2)Y-=1;}return[X,Y,c];});
  cache.set(key,sp);return sp;
}
function side(lk,k){ /* hand-drawn profile, facing right */
  const key='s'+JSON.stringify(lk)+k;let sp=cache.get(key);if(sp)return sp;
  const m=new Map(),r=(x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)m.set((x+i)+','+(y+j),C[c]);};
  const[sk,sd]=SKIN[lk.skin],[hc,hd]=HAIR[lk.hair],top='du'+lk.topc,leg='du'+lk.legc,walk=typeof k==='number',sw=walk?[6,0,-6,0][k]:0,up=walk&&k%2?-1:k==='breathe'?1:0;
  const limb=(x0,y0,x1,y1,w,c)=>{for(let j=0;j<=y1-y0;j++)r(Math.round(lerp(x0,x1,j/(y1-y0))),y0+j,w,1,c);};
  limb(-2,-21,-3-sw,-6,5,'du0');r(-3-sw,-6,8,6,'b0');limb(-1,-38+up,-1+sw,-23,3,'du0');
  limb(-2,-21,-3+sw,-6,6,leg);r(-3+sw,-6,9,6,'b1');r(-3+sw,-6,6,1,'b3');r(-3+sw,-1,9,1,'ink');
  r(-6,-41+up,12,21-up,top);r(-6,-41+up,3,20,'du0');r(4,-39+up,2,16,top);r(-6,-23,12,3,'b1');r(2,-23,3,3,'au1');r(-8,-38+up,3,13,'b2');
  r(-1,-43+up,4,3,sd);r(-6,-56+up,12,14,sk);r(6,-50+up,2,3,sk);r(5,-43+up,2,1,sd);r(-7,-58+up,13,5,hc);r(-7,-54+up,6,lk.sex?19:9,hc);r(-7,-52+up,2,lk.sex?16:6,hd);r(-4,-58+up,7,1,'au0');r(-2,-50+up,3,4,sd);
  r(3,-50+up,2,k==='blink'?1:3,k==='blink'?sd:'ink');r(2,-52+up,4,1,hd);r(4,-45+up,2,1,'r0');
  limb(-1,-39+up,-1-sw,-25,5,top);limb(-1,-39+up,-1-sw,-25,1,'du0');r(-1-sw,-25,5,5,sk);r(-1-sw,-21,5,1,sd);
  sp=[];const out=new Set();for(const[p,c]of m){const[x,y]=p.split(',').map(Number);sp.push([x,y,c]);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const q=(x+a)+','+(y+b);if(!m.has(q))out.add(q);}}
  sp.push(...[...out].map(p=>[...p.split(',').map(Number),C.ink]));cache.set(key,sp);return sp;
}
function person(lk,x,y,dir,moving,t=0){
  const k=moving?Math.floor((uiT+t)*7)%4:(uiT+t)%3.4<.13?'blink':Math.sin((uiT+t)*2.2)>.3?'breathe':'still';
  shadow(F.d,480,x+5,y,15,4);
  for(const[a,b,c]of dir%2?side(lk,k):frame(lk,dir,k)){const X=x+(dir===1?-a:a),Y=y+b;if(X>=0&&X<480&&Y>=0&&Y<270)F.d[Y*480+X]=c;}
}
const npcLook=i=>({...look,race:'HUMAN',sex:i&1,skin:i*3%4,hair:i*5%8,hair2:i*7%10,top2:i*3%8,bot:(i&1)?3+i%2:i%3,tcol:i*7%10,bcol:(i*3+7)%10,shoe:i%3,hat2:i%4?0:1+i%5,specs:i%7?0:1,neck:i%5?0:1,pack:i%6?0:1+i%2,ear:i%3?0:1,base:i%10});
const solid=(x,y)=>x<14||x>WW-14||y<60||y>WH-6||SHOPS.some(b=>x>b[1]-b[3]/2-12&&x<b[1]+b[3]/2+34&&y>b[4]-(b[4]<300?999:180)&&y<b[4])||TREES.some(([a,b])=>Math.abs(x-a)<14&&Math.abs(y-b)<8);
function enter(){world=world||makeTown();TOWN=CITIES[spot][0];screen=null;dir=0;progress=0;inside=null;goal=null;noteT=0;hero_={x:790,y:300,d:0,moving:0};focus=-1;
  folk=Array.from({length:16},(_,i)=>({x:60+i*83,y:i>11?562+i%3*16:266+i%4*22,v:(i%2?1:-1)*(16+i%5*5),i}));}
function leave(){const[x,y]=doorOf(inside);inside=null;Object.assign(hero_,{x,y:y+18,d:0});goal=null;}
function stepTown(dt){
  if(!hero_)return;const h=hero_,has=(...k)=>k.some(n=>keys.has(n));
  for(const n of folk){n.stop=(uiT+n.i*1.7)%9<2;if(!n.stop){n.x+=n.v*dt;if(n.x<20||n.x>WW-20){n.v*=-1;n.x=clampX(n.x);}}}
  let dx=has('arrowright','d')-has('arrowleft','a'),dy=has('arrowdown','s')-has('arrowup','w');
  if(dx||dy)goal=null;else if(goal){dx=goal[0]-h.x;dy=goal[1]-h.y;if(Math.hypot(dx,dy)<4){goal=null;dx=dy=0;}}
  const n=Math.hypot(dx,dy);h.moving=n>0;if(!n)return;dx*=100*dt/n;dy*=100*dt/n;h.d=Math.abs(dx)>Math.abs(dy)?dx<0?1:3:dy<0?2:0;
  if(inside!==null){h.x=Math.max(40,Math.min(440,h.x+dx));h.y=Math.max(184,Math.min(262,h.y+dy));return;}
  if(!solid(h.x+dx,h.y))h.x+=dx;if(!solid(h.x,h.y+dy))h.y+=dy;
  for(let i=0;i<8;i++){const[x,y]=doorOf(i);if(Math.abs(h.x-x)<18&&h.y>=y-2&&h.y<y+6&&dy<0){inside=i;keys.clear();goal=null;h.x=240;h.y=252;h.d=2;break;}}
}
const clampX=x=>Math.max(20,Math.min(WW-20,x));
let camx=0,camy=0;
/* rooms */
function shelf(x,y,n,kind){R(x-2,y-34,n*11+6,40,'b0');for(const j of[-14,4]){for(let i=0;i<n;i++){const h=8+hs(i,j+kind)%8,c=['r1','g5','gem','au1','s1','t1','p1'][(i+j+kind+70)%7],X=x+2+i*11;R(X,y+j-h,kind===1?6:8,h,c);R(X+1,y+j-h+2,2,h-4,'white');if(kind===1)R(X+1,y+j-h-3,4,3,'b3');}R(x-2,y+j,n*11+6,3,'b3');}}
function barrel(x,y){shadow(F.d,480,x+5,y,17,5);R(x-13,y-30,26,30,'ink');R(x-11,y-29,22,28,'b3');for(let i=-7;i<11;i+=6)R(x+i,y-29,1,28,'b1');for(const j of[25,8])R(x-13,y-j,26,3,'st1');R(x-9,y-32,18,4,'b2');}
function table(x,y){shadow(F.d,480,x+5,y+2,36,6);R(x-26,y-20,52,8,'ink');R(x-24,y-19,48,5,'b3');R(x-18,y-12,4,14,'b1');R(x+14,y-12,4,14,'b1');R(x-12,y-27,7,8,'au1');R(x+4,y-23,12,4,'white');for(const d of[-36,28]){R(x+d,y-14,10,4,'b2');R(x+d,y-10,2,10,'b1');R(x+d+8,y-10,2,10,'b1');}}
function room(i){
  const wall=['st2','g2','du0','w3','s0','p1','pa2','st3'][i],flick=Math.floor(uiT*8)%2;
  bricks(0,0,480,150,wall,'b1',wall,i===3||i===6?40:20,i===3||i===6?150:12);R(0,0,480,8,'b0');R(0,130,480,20,'b2');for(let x=8;x<480;x+=24)R(x,133,14,14,'b1');R(0,130,480,3,'b3');
  if(i===0||i===7){bricks(0,150,480,120,i?'p1':'st2','st1',i?'p2':'st3',30,20);}else for(let y=150;y<270;y+=10){R(0,y,480,10,i===4?'s0':'b2');R(0,y+9,480,1,'b0');R(0,y,480,1,i===4?'s1':'b3');for(let x=(y*7)%90;x<480;x+=90)R(x,y,1,9,'b0');}
  R(150,196,180,60,'au3');R(154,199,172,54,['r0','g1','du0','r0','s1','t1','g2','r0'][i]);for(let x=162;x<318;x+=14){R(x,204,6,4,'au2');R(x,244,6,4,'au2');}
  if(i!==2){win(20,34,34,46);win(426,34,34,46);}
  if(i===0){R(90,30,90,70,'b1');for(let n=0;n<6;n++){const x=96+n%3*28,y=36+(n/3|0)*32;R(x,y,22,26,'p2');R(x+9,y+1,3,3,'r1');for(let j=8;j<22;j+=4)R(x+3,y+j,16,1,'du4');}for(const x of[300,370]){R(x,20,26,70,'r1');R(x+8,40,10,10,'au1');}table(80,230);table(400,230);}
  if(i===1){shelf(80,60,10,1);shelf(80,112,10,1);shelf(290,70,10,1);R(386,150,44,30,'ink');R(390,148,36,8,'g6');for(let n=0;n<5;n++)R(394+n*7,140-(uiT*20+n*9)%34,4,4,'g6');barrel(50,220);for(let x=110;x<380;x+=30){R(x,8,2,16,'b0');R(x-5,22,12,14,'g2');}}
  if(i===2){bricks(30,30,110,120,'r0','b0','r1',16,8);R(52,80,66,70,'ink');for(let n=0;n<8;n++){const h=24+hs(n,Math.floor(uiT*9))%30;R(56+n*8,148-h,7,h,'au2');R(58+n*8,148-h/2,3,h/2,'au0');}for(let n=0;n<6;n++){const x=290+n*28;R(x,24,4,62,'st3');R(x+1,24,1,62,'white');R(x-6,72,16,4,'au3');R(x,76,4,14,'b1');}R(356,190,60,12,'ink');R(356,190,56,3,'st3');R(374,202,22,18,'du0');R(362,218,46,8,'ink');barrel(60,240);barrel(90,250);}
  if(i===3){shelf(180,60,11,1);for(let x=330;x<420;x+=30)barrel(x,148);table(80,215);table(90,258);table(400,225);for(let x=70;x<420;x+=170){R(x,8,2,20,'ink');R(x-6,28,14,16,'au1');R(x-2,31,6,8,'au0');}}
  if(i===4){for(const x of[80,140,300,360]){shelf(x,60,4,0);shelf(x,110,4,3);}R(236,20,8,8,'au1');for(let n=0;n<6;n++){const t=uiT+n;R(240+Math.cos(t)*40,60+Math.sin(t)*22,3,3,'gem');}table(80,230);R(380,190,30,30,'gem');R(385,195,8,8,'white');R(376,220,38,8,'au3');}
  if(i===5){for(let n=0;n<7;n++){R(90+n*18,30,14,60,['r1','s1','g5','au1','t1','p2','r0'][n]);R(90+n*18,30,14,5,'white');}for(const x of[320,360,400]){R(x,60,24,36,['r0','s1','g2'][x/40%3|0]);R(x+6,48,12,12,'pa2');R(x+10,96,4,44,'b0');R(x+2,138,20,4,'b0');}R(40,180,40,66,'au3');R(44,184,32,58,'c1');R(48,188,6,30,'white');}
  if(i===6){shelf(80,70,12,2);shelf(270,70,12,5);for(let n=0;n<6;n++){const x=30+n%3*36+(n>2?350:0),y=190+(n%2)*46;barrel(x,y);for(let k=0;k<5;k++)R(x-10+k*4,y-38+k%2*3,6,6,['r1','au2','g5'][n%3]);}}
  if(i===7){R(320,16,120,124,'st1');for(let r=50;r>0;r-=12)F.disc(380,80,r,C[r%24===2?'st3':'st2']);for(let n=0;n<4;n++){R(378+(n%2?-1:0),40+n*24,4,14,'au1');}for(let n=0;n<14;n++){const x=40+n%7*13,y=240-(n/7|0)*6;R(x,y,11,6,'au1');R(x+1,y,9,2,'au0');}for(let x=60;x<180;x+=22){R(x,40,18,14,'b2');R(x+7,45,4,4,'au1');R(x,58,18,14,'b2');R(x+7,63,4,4,'au1');}}
  person(npcLook(i+2),240,166,0,false,i);
  R(150,146,180,36,'ink');R(152,148,176,7,'b3');for(let x=156;x<324;x+=28){R(x,158,24,22,'b2');R(x+2,160,20,18,'b1');}R(170,140,8,8,'au1');R(300,138,12,10,'p2');
  if(i%3===0)person(npcLook(i+5),108,200,3,false,2);
}
function drawTown(){
  const h=hero_,X=Math.round(h.x),Y=Math.round(h.y);
  if(inside!==null){camx=camy=0;room(inside);person(look,X,Y,h.d,h.moving);
    frame(126,0,228,44);mid(SHOPS[inside][0],240,11,C.au0);mid(SHOPS[inside][2],240,25,C.au0);button('exit','LEAVE',396,244,76,leave,20);return;}
  camx=Math.round(Math.max(0,Math.min(WW-480,h.x-240)));camy=Math.round(Math.max(0,Math.min(WH-270,h.y-215)));
  for(let y=0;y<270;y++)F.d.set(world.d.subarray((y+camy)*WW+camx,(y+camy)*WW+camx+480),y*480);
  for(const[x,y]of glints){const a=x-camx,b=y-camy,p=(uiT*.6-x*.006+hs(x,y)*.003)%3;if(p<.18&&a>=0&&a<470&&b>=0&&b<262){R(a,b,5,1,'white');R(a,b+1,1,3,'st3');}}
  for(const[x,y,flower]of tufts){const a=x-camx,b=y-camy;if(a<-8||a>488||b<0||b>282)continue;const g=Math.sin(uiT*2.4-x*.03-y*.015),w=Math.round(g*2+Math.sin(uiT*5+x)*.8+(g>.8?2:0));
    shadow(F.d,480,a+3,b,5,1);
    for(const[d,n,c,l]of[[-4,6,'g2',-1],[-2,10,'g4',0],[0,12,'g5',0],[2,9,'g2',1],[4,6,'g4',1]]){const W2=w+l;R(a+d,b-(n>>1),1,n>>1,'g1');R(a+d+(W2>>1),b-n+2,1,n>>1,c);R(a+d+W2,b-n,1,3,n>9?'g6':c);}
    if(flower){R(a+w-1,b-15,4,4,x%2?'r1':'white');R(a+w,b-14,2,2,'au1');}}
  for(const[x,y]of vines){const a=x-camx,b=y-camy;if(a<0||a>474||b<0||b>264)continue;const w=Math.round(Math.sin(uiT*2+y*.1)*1.5);R(a+w-3,b,4,3,'g2');R(a+w-2,b-1,2,1,'g5');R(a+w+1,b+2,3,3,'g4');R(a+w+2,b+5,1,2,'g1');}
  { /* horse cart */ const cx=Math.round((uiT*34)%(WW+200)-100-camx),cy=336-camy;if(cx>-70&&cx<560&&cy<300){shadow(F.d,480,cx-8,cy,56,6);R(cx-52,cy-36,44,24,'ink');R(cx-50,cy-34,40,20,'p2');for(let i=0;i<40;i+=8)R(cx-50+i,cy-34,2,20,'pa3');R(cx-52,cy-14,48,8,'b2');R(cx-52,cy-14,48,2,'b3');R(cx-6,cy-12,12,2,'b0');
    for(const a of[-40,-14]){F.disc(cx+a,cy-7,8,C.ink);F.disc(cx+a,cy-7,5,C.b3);R(cx+a-5,cy-7,11,1,'ink');R(cx+a,cy-12,1,11,'ink');}R(cx+4,cy-22,28,13,'b1');R(cx+4,cy-22,28,2,'b3');R(cx+26,cy-34,9,16,'b1');R(cx+29,cy-34,14,9,'b1');R(cx+26,cy-36,4,10,'ink');R(cx+38,cy-31,2,2,'ink');
    for(let i=0;i<4;i++)R(cx+6+i*7,cy-10,4,9+((Math.floor(uiT*8)+i)%2)*2,'b0');}}
  for(let n=0;n<7;n++){const t=(uiT*.25+n/7)%1;for(const[sx,sy]of[[675,62],[412,60]])F.disc(Math.round(sx-camx+Math.sin(t*5+n)*6+t*20),Math.round(sy-camy-t*50),Math.round(3+t*5),C[t>.6?'st2':'st3']);}
  const list=folk.filter(n=>Math.abs(n.x-camx-240)<280).map(n=>[n.y,()=>person(npcLook(n.i),Math.round(n.x)-camx,n.y-camy,n.stop?0:n.v>0?3:1,!n.stop,n.i)]);
  list.push([h.y,()=>person(look,X-camx,Y-camy,h.d,h.moving)]);list.sort((a,b)=>a[0]-b[0]).forEach(e=>e[1]());
  for(let i=0;i<8;i++){const[x,y]=doorOf(i);if(Math.hypot(h.x-x,h.y-y)<80){const w=textW(SHOPS[i][0])+12;frame(x-camx-(w>>1)-8,y-camy+2,w+16,31);mid(SHOPS[i][0],x-camx,y-camy+14,C.au0);}}
  frame(0,0,textW(TOWN)+30,30);text(TOWN,15,11,C.au0);button('menu','MENU',420,5,56,()=>{hero_=null;keys.clear();},17);
}
const menuUI=drawUI,menuStep=stepUI,oldResume=resume,preTown=creator;
drawUI=function(){if(hero_){hits=[];drawTown();}else menuUI();};
stepUI=function(dt){menuStep(dt);stepTown(dt);};
resume=function(i){oldResume(i);enter();};
creator=function(){preTown();const b=hits.find(h=>h.id==='begin');if(b){const f=b.fn;b.fn=()=>{f();try{localStorage.removeItem(pkey());}catch(e){}enter();};}};
cv.addEventListener('click',e=>{if(hero_&&at(e)<0){const[x,y]=pt(e);goal=[x+camx,y+camy];}});
addEventListener('keydown',e=>{if(hero_)keys.add(e.key.toLowerCase());});addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));addEventListener('blur',()=>keys.clear());
/* ---------- adventure: combat, shops, satchel, minimap ---------- */
let wild=null,P=null,satchel=false,field=null;
const lv=i=>P&&P.st?(P.st[i]-1)/98:0;
const maxHp=()=>Math.round((100+P.lvl*10)*(P.tr.includes(1)?1.15:1)*RC().hp*(1+2*lv(0))),maxMp=()=>Math.round((40+P.lvl*5+P.mp2)*RC().mp*fam('MAGIC')*(1+2*lv(1)));
/* progress key: new profiles use their own id, older saves keep the name key */
const pkey=()=>'rpg_'+(cur&&cur.id||hero);
const store=()=>{try{localStorage.setItem(pkey(),JSON.stringify(P));}catch(e){}};
const baseEnter=enter;enter=function(){baseEnter();wild=null;satchel=false;P=null;try{P=JSON.parse(localStorage.getItem(pkey())||(fresh?null:localStorage.getItem('rpg_')));}catch(e){}
  if(P)P=Object.assign({lvl:1,xp:0,gold:100,pots:2,atk:10,mp2:0,quest:-1,tr:[],hp:100,mp:40},P);
  if(!P){const q=cur;P={lvl:1,xp:0,gold:100,pots:2,atk:10,mp2:0,quest:-1,tr:q&&q.traits||[]};P.hp=maxHp();P.mp=maxMp();}P.hp=Math.min(P.hp,maxHp());P.mp=Math.min(P.mp,maxMp());};
/* baked pixel sprites: letters pick palette colours, ink outline added */
// nine-slice of FRAME_PX: corners as drawn, edges and middle mirror-tiled so nothing is stretched
let FRAME_C=null;
function frame(x,y,w,h){x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h);
  FRAME_C=FRAME_C||FRAME_PX.map(v=>v<0?CLEAR:rgb(v));
  const at=(i,n,size)=>{const c=14,end=Math.min(c,n>>1);if(i<end)return i;if(i>=n-end)return size-(n-i);
    const m=size-2*c,k=(i-end)%(2*m);return c+(k<m?k:2*m-1-k);};
  for(let j=0;j<h;j++){const Y=y+j,v=at(j,h,FRAME_H)*FRAME_W;if(Y<0||Y>=270)continue;
    for(let i=0;i<w;i++){const X=x+i,c=FRAME_C[v+at(i,w,FRAME_W)];if(c!==CLEAR&&X>=0&&X<480)F.d[Y*480+X]=c;}}}
const ART={slime:['......LL......','.....LLLL.....','...LLLLLLLL...','..LHHLLLLLLL..','.LHLLLLLLLLLL.','.LLLLDLLLDLLL.','LLLLLDLLLDLLLL','LLLLLLLLLLLLLL','LMLLLLDDDLLLML','MMMMMMMMMMMMMM'],
 bat:['V..............V','VV....V..V....VV','VVV...VVVV...VVV','VVVVvVVVVVVvVVVV','VVVVvVEVVEVvVVVV','vVvVvVVVVVVvVvVv','.v..v.vVVv.v..v.','.......vv.......'],
 goblin:['....OOOOOO....','...OJJOOOOO...','OO.OJOOOOOO.OO','.OOOOqOOqOOOO.','...OOOOOOOO...','....OOqqOO....','....bbbbbb....','..OObbbbbbOO..','....bbbbbb....','....qq..qq....','...qqq..qqq...'],
 potion:['...bb...','...ww...','..w..w..','.wrrrrw.','wrwrrrrw','wrrrrrrw','.wwwwww.'],coin:['..aaaa..','.aAAAAa.','aAwwAAoa','aAwAaAoa','aAAAaAoa','aAAAaooa','.aooooa.','..aaaa..'],
 sword:['......ww','.....wws','....wws.','...wws..','a.wws...','.aws....','.baa....','bb..a...']};
const LINE={slime:0x1d6a34,bat:0x24143a,goblin:0x243010};
const PX={L:0x96da48,M:0x58b438,H:0xe0f67c,D:0x15702e,V:0x8a62b0,v:0x5c3c80,E:0xffe27a,O:0x8aa83c,q:0x566c24,J:0xcada6c,g:'g1',G:'g5',w:'white',k:'ink',s:'s0',S:'s1',r:'r1',b:'b1',B:'b3',m:'g4',Y:'y1',o:'y0',a:'au3',A:'au1'};
function art(name,x,y,z=2,sq=0,flip){const col=v=>typeof v==='number'?rgb(v):C[v],edge=LINE[name]?rgb(LINE[name]):C.ink;const a=ART[name],h=a.length,top=j=>y+Math.round(j*(z-sq*(1-j/h)));a.forEach((row,j)=>[...row].forEach((ch,i)=>{if(ch==='.')return;const I=flip?row.length-1-i:i,X=x+I*z,Y=top(j),H_=top(j+1)-Y;
  for(const[p,q]of[[1,0],[-1,0],[0,1],[0,-1]])if((a[j+q]?.[i+p]??'.')==='.')F.rect(X+(flip?-p:p),Y+q,z,H_,edge);}));
  a.forEach((row,j)=>[...row].forEach((ch,i)=>{if(ch==='.')return;const I=flip?row.length-1-i:i,X=x+I*z,Y=top(j);F.rect(X,Y,z,top(j+1)-Y,col(PX[ch]));}));}
const KIND={slime:[30,8,12,40],bat:[22,10,16,60],goblin:[55,14,25,38],bandit:[45,12,22,46],fiend:[85,19,48,52]};
let peace=0;
const banditLook=n=>({...npcLook(n.i),...(n.k==='fiend'?{race:'DEMON'}:{tcol:0,bcol:0}),neck:1});
/* touching a bandit opens the usual fight screen with that one enemy kind */
function ambush(n){toWild();const hp=KIND[n.k][0]+3;peace=5;wild.foe=n;wild.mobs=[0,1].map(i=>({k:n.k,x:340+i*60,y:110+i*70,hp,max:hp,flash:0,burn:0,i:n.i+i}));say(n.k.toUpperCase()+' ATTACK!');}
/* chase when close, give up past the slum, never attack straight after a fight */
function stepBandits(dt){const h=hero_;peace-=dt;
  for(const n of city_.bandits){const d=Math.hypot(h.x-n.x,h.y-n.y);if(d>60)continue;
    n.chase=peace<=0&&d<8&&Math.hypot(h.x-n.hx,h.y-n.hy)<22;
    if(n.chase&&d<.8){ambush(n);return;}
    const tx=n.chase?h.x:n.hx,ty=n.chase?h.y:n.hy,m=Math.hypot(tx-n.x,ty-n.y);if(m<.2){n.dx=n.dy=0;continue;}
    n.dx=(tx-n.x)/m;n.dy=(ty-n.y)/m;const v=(n.chase?3:1.5)*dt,X=n.x+n.dx*v,Y=n.y+n.dy*v;if(canGo(n.x,n.y,X,n.y))n.x=X;if(canGo(n.x,n.y,n.x,Y))n.y=Y;}}
function toWild(){
  if(!field){field=layer(480,270,C.g3);for(let y=0;y<270;y+=2)for(let x=0;x<480;x+=2){const n=hs(x,y),p=hs(x>>5,y>>5);field.rect(x,y,2,2,C[n<90?'g2':n<200?'g4':p<300?'g2':'g3']);if(n>992)field.rect(x,y,2,2,C.white);}
    for(let i=0;i<14;i++){const x=hs(i,21)%480,y=i<8?30+hs(i,22)%16:236+hs(i,22)%30;shadow(field.d,480,x+10,y+12,24,7);for(const[a,b,r,c]of[[0,0,14,'g1'],[-3,-4,10,'g2'],[-6,-8,5,'g4']])field.disc(x+a,y+b,r,C[c]);}}
  wild={x:80,y:150,left:false,atk:0,sk:0,hit:false,inv:0,buff:0,cd:0,mobs:[],sparks:[],t:0,wave:0};goal=null;keys.clear();spawn();}
function spawn(){wild.wave++;for(let i=0;i<2+Math.min(3,wild.wave>>1);i++){const k=['slime','bat','goblin'][(i+wild.wave)%3];wild.mobs.push({k,x:360+hs(i,wild.wave)%100,y:80+hs(wild.wave,i)%140,hp:KIND[k][0]+wild.wave*3,max:KIND[k][0]+wild.wave*3,flash:0,burn:0});}}
function strike(n){const W_=wild;if(W_.atk>0)return;const cost=[0,8,15][n];if(P.mp<cost){say('NOT ENOUGH MANA');return;}P.mp-=cost;Object.assign(W_,{atk:.7,sk:n,hit:false});goal=null;}
function hit(m,mul){const r=raceOf(),held=KINDS[arm];
  let d=P.atk*mul*RC().atk*fam('STRENGTH')*(held===POWER[r][1]?1.25:1);
  if(r==='ELF'&&(wild.buff>0||Math.random()<.2))d*=1.5;
  if(r==='GOBLIN'&&m.hp>=m.max)d*=1.5;
  if(r==='ORC')d*=(P.hp<maxHp()/2?1.3:1)*(wild.buff>0?1.5:1);
  if(r==='DEMON')m.burn=3;
  d=Math.round(d);m.hp-=d;m.flash=.25;wild.sparks.push({x:m.x,y:m.y-14,t:0,v:d});}
function ability(){const w=wild,r=raceOf(),q=RC();if(w.cd>0)return;w.cd=q.cd;w.buff=q.dur;
  if(r==='HUMAN')P.hp=Math.min(maxHp(),P.hp+Math.round(maxHp()*.3));
  if(r==='DEMON')for(const m of w.mobs)if(Math.hypot(m.x-w.x,m.y-w.y)<110)hit(m,2.5);
  say(q.active+'!');}
function drink(){if(P.pots&&P.hp<maxHp()){P.pots--;P.hp=Math.min(maxHp(),P.hp+50);}}
function stepWild(dt){const w=wild;w.t+=dt;w.inv-=dt;noteT-=0;
  for(const[k,n]of[['j',0],['k',1],['l',2]])if(keys.has(k))strike(n);if(keys.has('h')){keys.delete('h');drink();}if(keys.has('r')){keys.delete('r');ability();}
  w.cd=Math.max(0,w.cd-dt);w.buff=Math.max(0,w.buff-dt);
  const pace=(1+.5*lv(4))*110*RC().spd*fam('SPEED')*(raceOf()==='GOBLIN'&&w.buff>0?1.8:1);
  let dx=(keys.has('d')||keys.has('arrowright'))-(keys.has('a')||keys.has('arrowleft')),dy=(keys.has('s')||keys.has('arrowdown'))-(keys.has('w')||keys.has('arrowup'));
  if(stick.on){dx=stick.x;dy=stick.y;if(dx||dy)goal=null;}
  if(!dx&&!dy&&goal){dx=goal[0]-w.x;dy=goal[1]-w.y;if(Math.hypot(dx,dy)<4){goal=null;dx=dy=0;}}
  const n=Math.hypot(dx,dy);w.moving=n>0&&w.atk<=0;if(w.moving){w.x=Math.max(20,Math.min(460,w.x+dx*pace*(stick.on?stick.mag*(stick.sprint?1.5:1):1)*dt/n));w.y=Math.max(70,Math.min(232,w.y+dy*pace*(stick.on?stick.mag*(stick.sprint?1.5:1):1)*dt/n));if(dx)w.left=dx<0;w.back=dy<0&&-dy>=Math.abs(dx);w.oct=face8(dx,dy);}
  if(w.atk>0){w.atk-=dt;if(!w.hit&&w.atk<.35){w.hit=true;const held=KINDS[arm],range=(w.sk===2?100:w.sk||['BOW','CROSSBOW','STAFF'].includes(held)?140:60)*(raceOf()==='ELF'?1.2:1);
    for(const m of w.mobs){const ahead=(m.x-w.x)*(w.left?-1:1),ok=w.sk===2?Math.hypot(m.x-w.x,m.y-w.y)<range:ahead>-12&&ahead<range&&Math.abs(m.y-w.y)<34;
      if(ok){m.x+=w.left?-14:14;hit(m,[1,1.7,2.2][w.sk]);}}}}
  for(const m of w.mobs){m.flash-=dt;if(m.burn>0){m.burn-=dt;m.hp-=(3+P.lvl)*dt;}const[,atk,,v]=KIND[m.k],d=Math.hypot(w.x-m.x,w.y-m.y)||1;m.hop=(m.hop??m.i??0)+dt*6;m.rest=(m.rest||0)-dt;m.lunge=(m.lunge||0)-dt;const air=m.k!=='slime'||Math.sin(m.hop)>0;
    let bite=false;if(m.wind>0){m.wind-=dt;if(m.wind<=0){m.rest=.7;m.lunge=.15;bite=d<32;}}else if(d<24&&m.rest<=0)m.wind=m.k==='bat'?.3:m.k==='slime'?.45:.55;
    else if(m.flash<=0&&d>16&&air){const s=v*(m.k==='slime'?1.8:1)*dt/d;m.x+=(w.x-m.x)*s;m.y+=(w.y-m.y)*s;}
    if(bite&&w.inv<=0&&!(w.buff>0&&(raceOf()==='DWARF'||raceOf()==='GOBLIN'))){w.inv=1;const more=P.tr.includes(6)&&P.hp>maxHp()/2?1.25:1,hurt=Math.round(atk*more*(raceOf()==='DWARF'?.8:1)*(1-.5*lv(6))*(1-.05*(look.armor||0)));P.hp-=hurt;w.sparks.push({x:w.x,y:w.y-50,t:0,v:hurt});}}
  for(const m of w.mobs.filter(m=>m.hp<=0)){P.gold+=Math.round((KIND[m.k][2]>>1)*fam('LUCK')*(1+lv(7)));P.xp+=Math.round(KIND[m.k][2]*(raceOf()==='HUMAN'?1.1:1));if(P.quest>=0)P.quest++;}
  w.mobs=w.mobs.filter(m=>m.hp>0);while(P.xp>=P.lvl*60){P.xp-=P.lvl*60;P.lvl++;P.atk+=2;P.hp=maxHp();P.mp=maxMp();}
  P.mp=Math.min(maxMp(),P.mp+dt*2);w.sparks=w.sparks.filter(p=>(p.t+=dt)<.6);if(!w.mobs.length){if(w.foe){city_.bandits.splice(city_.bandits.indexOf(w.foe),1);peace=5;wild=null;goal=null;say(w.foe.k.toUpperCase()+' DEFEATED');store();}else spawn();}
  if(P.hp<=0){P.gold>>=1;P.hp=maxHp();wild=null;goal=null;store();}}
function fighter(){const w=wild,save=[OX,OY,SC,face,uiT,fx,skill],p=1-w.atk/.7,under=F.d.slice();
  OX=200;OY=100;SC=1;face=0;skill=w.sk;uiT=w.atk>0?3.6*9+2.4+p*1.2:uiT%2.4;F.d.fill(CLEAR);hero2d('HUMAN',false,KINDS[arm]);
  const got=[];for(let y=70;y<200;y++)for(let x=170;x<360;x++){const c=F.d[y*480+x];if(c!==CLEAR)got.push(x-228,y-178,c);}
  F.d.set(under);[OX,OY,SC,face,uiT,fx,skill]=save;shadow(F.d,480,w.x+4,w.y,18,5);
  if(w.inv>.7&&Math.floor(uiT*16)%2)return;
  for(let i=0;i<got.length;i+=3){const X=Math.round(w.x)+(w.left?-got[i]:got[i]),Y=Math.round(w.y)+got[i+1]-(w.moving&&Math.floor(uiT*8)%2?2:0);if(X>=0&&X<480&&Y>=0&&Y<270)F.d[Y*480+X]=got[i+2];}}
const LAG={};
function bar(y,v,max,c,label){const now=performance.now(),r=Math.max(0,Math.min(1,v/max||0));let s=LAG[label];
  if(!s||now-s.t>500)s=LAG[label]={v:r,to:r,t:now,f:0};
  const dt=Math.min(.05,(now-s.t)/1000);s.t=now;s.f-=dt;if(Math.abs(r-s.to)>.02)s.f=.25;s.to=r;s.v+=Math.sign(r-s.v)*Math.min(Math.abs(r-s.v),dt*.6);
  const px=u=>Math.round(86*u),lo=px(Math.min(r,s.v)),hi=px(Math.max(r,s.v));
  text(label,14,y+1,C.au0);F.rect(30,y-1,92,11,C.b0);F.rect(31,y,90,9,C.au3);F.rect(33,y+1,86,7,C.ink);
  F.rect(33,y+1,hi,7,C[r<s.v?'y0':'au0']);F.rect(33,y+1,lo,7,C[s.f>0&&(s.f*16|0)%2?'white':c]);F.rect(33,y+1,lo,2,C.white);
  for(let x=8;x<86;x+=9)F.rect(33+x,y+1,1,7,C.ink);}
function drawWild(){const w=wild;camx=camy=0;F.d.set(field.d);
  for(let i=0;i<260;i++){const x=hs(i,31)%480,y=50+hs(i,32)%220,b=Math.round(Math.sin(uiT*2.4-x*.03)*2);for(const d of[-2,0,2]){F.rect(x+d,y-3,1,3,C.g1);F.rect(x+d+b,y-7,1,4,C.g5);F.set(x+d+b,y-8,C.g6);}}
  const list=w.mobs.map(m=>[m.y,()=>{const wind=m.wind>0,x=Math.round(m.x+(m.lunge>0?Math.sign(w.x-m.x)*8:wind&&m.k==='goblin'?Math.sin(uiT*60)*2:0)),y=Math.round(m.y),t=uiT*6+m.x*.05,h=m.k==='slime'&&!wind?Math.sin(m.hop||0):0,air=m.k==='bat'?22+Math.sin(t)*5+(wind?12:0):Math.max(0,h)*12;if(wind)mid('!',x,y-44-air,C.au1,2,C.ink);shadow(F.d,480,x+3,y,14,4);
    if(m.k==='bandit'||m.k==='fiend')person(banditLook(m),x,y,m.x<w.x?3:1,true,m.i);else art(m.k,x-ART[m.k][0].length,y-ART[m.k].length*2-air,2,m.k==='goblin'?0:m.k==='bat'?(1-Math.cos(t))*.22:wind?.7:m.flash>0?.6:h>0?-.4*h:-.6*h,m.x<w.x);if(m.flash>0)for(let i=0;i<24;i++)F.rect(x+hs(i,3)%30-15,y-air-hs(i,4)%24,2,2,C.white);
    F.rect(x-12,y+4,24,3,C.ink);F.rect(x-11,y+5,Math.max(1,22*m.hp/(KIND[m.k][0]+w.wave*3)|0),1,C.r1);}]);
  if(w.buff>0)for(let a=0;a<6.3;a+=.25)F.rect(Math.round(w.x+Math.cos(a+uiT*3)*18),Math.round(w.y+Math.sin(a+uiT*3)*7),2,2,C.au1);
  list.push([w.y,fighter]);list.sort((a,b)=>a[0]-b[0]).forEach(e=>e[1]());
  for(const p of w.sparks){const x=Math.round(p.x),y=Math.round(p.y-p.t*30),r=3+p.t*20|0;if(p.t<.25)for(let i=0;i<8;i++){const a=i*.785;F.rect(x+Math.cos(a)*r|0,y+Math.sin(a)*r|0,2,2,C[i%2?'au1':'white']);}mid(''+p.v,x,y-12,C.white);}
  frame(0,0,140,64);bar(14,P.hp,maxHp(),'r1','HP');bar(28,P.mp,maxMp(),'gem','MP');bar(42,P.xp,P.lvl*60,'au1','XP');badge(8,72);
  button('race',w.cd>0?RC().active+' '+Math.ceil(w.cd):RC().active,370,196,102,ability,18,w.buff>0);mid('LV '+P.lvl+'  WAVE '+w.wave+'  GOLD '+P.gold,250,8,C.white);
  SKILLS[KINDS[arm]].forEach((n,i)=>button('use'+i,n,8+i*106,246,102,()=>strike(i),20,w.atk>0&&w.sk===i));
  button('drink','POTION '+P.pots,330,246,76,drink,20);button('home','TOWN',412,246,60,()=>{wild=null;goal=null;store();},20);
  if(noteT>0)mid(note,240,230,C.white);}
function badge(x,y){const q=RC(),t=raceOf()+' - '+q.passive,w=textW(t)+26;frame(x-8,y-8,w+16,31);
  const k=RSKIN[look.race];F.rect(x+5,y+3,9,9,C.ink);F.rect(x+6,y+4,7,7,C[k?k[0]:skinOf(look)[0]]);text(t,x+18,y+4,C.au0);}
const SERVICE={0:['TAKE QUEST',()=>{if(P.quest<0){P.quest=0;say('SLAY 5 MONSTERS');}else if(P.quest>=5){P.quest=-1;P.gold+=75;say('PAID 75 GOLD');}else say('SLAIN '+P.quest+' OF 5');}],
 1:['POTION 20G',()=>buy(20,()=>P.pots++)],2:['SHARPEN 60G',()=>buy(60,()=>P.atk+=4)],3:['REST 10G',()=>buy(10,()=>{P.hp=maxHp();P.mp=maxMp();})],
 4:['STUDY 80G',()=>buy(80,()=>P.mp2+=20)],5:['NEW TUNIC 15G',()=>buy(15,()=>look.topc=(look.topc+1)%6)],6:['BREAD 8G',()=>buy(8,()=>P.hp=Math.min(maxHp(),P.hp+30))]};
function buy(n,f){if(P.gold<n){say('NOT ENOUGH GOLD');return;}P.gold-=n;f();say('DONE');store();}
const townStep=stepTown,townDraw=drawTown;
stepTown=function(dt){if(!hero_)return;if(wild)stepWild(dt);else townStep(dt);};
drawTown=function(){
  if(wild){drawWild();return;}townDraw();
  if(inside!==null){const v=SERVICE[inside];if(v)button('serve',v[0],170,244,140,v[1],20);frame(2,236,130,34);art('coin',13,245);text(''+P.gold,34,250,C.au0);if(noteT>0){frame(112,32,256,32);mid(note,240,45,C.au0);}return;}
  F.rect(402,26,74,36,C.ink);for(let y=0;y<31;y++)for(let x=0;x<70;x++)F.set(404+x,28+y,world.d[y*20*WW+x*20]);F.rect(403+hero_.x/20,27+hero_.y/20,3,3,C.r1);
  button('fight','WILDS',420,246,56,toWild,18);button('bag','BAG',6,246,56,()=>satchel=!satchel,18);
  if(satchel){frame(100,80,280,110);mid('SATCHEL  LV '+P.lvl,240,88,C.au0);[['potion',P.pots+' POTIONS'],['coin',P.gold+' GOLD'],['sword','ATTACK '+P.atk]].forEach(([n,t],i)=>{art(n,132+i*90,110,3);mid(t,144+i*90,146,C.au0);});mid('HP '+Math.ceil(P.hp)+'  MP '+Math.floor(P.mp)+(P.quest>=0?'  QUEST '+Math.min(5,P.quest)+' OF 5':''),240,170,C.au0);}
};
const noteStep=stepUI;stepUI=function(dt){noteStep(dt);if(hero_&&noteT>0)noteT-=dt;};
