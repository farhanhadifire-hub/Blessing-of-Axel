'use strict';
/* ---------- pixel fonts, drawn from bit rows ---------- */
const GL={};
('A:0E11111F111111 B:1E11111E11111E C:0E11101010110E D:1E11111111111E E:1F10101E10101F F:1F10101E101010 G:0E11101713110F H:1111111F111111 I:0E04040404040E J:0702020202120C K:11121418141211 L:1010101010101F M:111B1515111111 N:11191915131311 O:0E11111111110E P:1E11111E101010 Q:0E11111115120D R:1E11111E141211 S:0F10100E01011E T:1F040404040404 U:1111111111110E V:11111111110A04 W:11111115151B11 X:11110A040A1111 Y:11110A04040404 Z:1F01020408101F '+
'0:0E11131519110E 1:040C040404040E 2:0E11010608101F 3:1E01010E01011E 4:02060A121F0202 5:1F101E0101110E 6:0608101E11110E 7:1F010204080808 8:0E11110E11110E 9:0E11110F01020C '+
'.:00000000000404 ,:00000000040408 !:04040404040004 ?:0E110102040004 -:0000001F000000 <:02040810080402 >:08040201020408 /:01010204081010 _:0000000000001F').split(' ')
 .forEach(e=>{const k=e[0],h=e.slice(2);GL[k]=Array.from({length:7},(_,i)=>parseInt(h.substr(i*2,2),16));});
GL[':']=[0,4,4,0,4,4,0];GL["'"]=[4,4,8,0,0,0,0];
const textW=(str,s=1)=>str.length*6*s-s;
function text(str,x,y,c,s=1,sh){
  x=Math.round(x);y=Math.round(y);
  if(sh!==undefined)text(str,x+s,y+s,sh,s);
  for(const ch of str){const g=GL[ch];if(g)for(let r=0;r<7;r++)for(let b=0;b<5;b++)if(g[r]&(16>>b))F.rect(x+b*s,y+r*s,s,s,c);x+=6*s;}
}
const mid=(str,cx,y,c,s=1,sh)=>text(str,cx-textW(str,s)/2,y,c,s,sh);
/* the title: its own serifed fantasy letters */
const TL={
 B:['########..','.###..###.','.###...###','.###...###','.###..###.','.######...','.###..###.','.###...###','.###...###','.###...###','.###..###.','########..'],
 A:['....##....','...####...','...####...','..##.###..','..##.###..','.##...###.','.##...###.','.########.','##.....###','##.....###','##.....###','###...####'],
 l:['###.','.##.','.##.','.##.','.##.','.##.','.##.','.##.','.##.','.##.','.##.','####'],
 e:['','','','','.#####.','##...##','##...##','#######','##.....','##.....','##...##','.#####.'],
 s:['','','','','.######','##...##','##....#','.####..','...###.','#....##','##...##','######.'],
 i:['.##.','.##.','....','....','###.','.##.','.##.','.##.','.##.','.##.','.##.','####'],
 n:['','','','','##.###..','.###.##.','.##..##.','.##..##.','.##..##.','.##..##.','.##..##.','####.###'],
 g:['','','','','.###.##','##..###','##...##','##...##','##...##','##...##','.##.###','..##.##','.....##','##...##','.#####.'],
 o:['','','','','.#####.','##...##','##...##','##...##','##...##','##...##','##...##','.#####.'],
 f:['..###','.##.#','.##..','.##..','#####','.##..','.##..','.##..','.##..','.##..','.##..','####.'],
 x:['','','','','###..##','.##..#.','..###..','..##...','...##..','..###..','.#..##.','##..###']};
const title=layer(150,80);
(function(){
  const fill=layer(150,80);
  const word=(str,x,y)=>{[...str].forEach((ch,i)=>{const g=GL[ch];if(g)for(let r=0;r<7;r++)for(let b=0;b<5;b++)if(g[r]&(16>>b))
    for(let k=0;k<9;k++){const row=r*3+(k/3|0);fill.set(x+(i*6+b)*3+k%3,y+row,row<4?C.au0:row<10?C.au1:row<16?C.au2:C.au3);}});};
  word('BLESSING',4,10);word('OF AXEL',13,44);
  for(let y=0;y<80;y++)for(let x=0;x<150;x++){const c=fill.get(x,y);
    if(c!==CLEAR){title.set(x,y,c);continue;}
    let edge=false;for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(Math.abs(i)+Math.abs(j)<4&&fill.get(x+i,y+j)!==CLEAR)edge=true;
    if(edge)title.set(x,y,C.ink);}
})();
function drawTitle(t){
  for(let y=0;y<80;y++)for(let x=0;x<150;x++)if(title.d[y*150+x]!==CLEAR){shadeAt(x+10,y+11);shadeAt(x+10,y+11);}
  blit(title,6,6);
  const g=mod(t*45,420)-40; /* a glint sweeps the gold */
  for(let y=0;y<80;y++)for(let x=0;x<150;x++){const c=title.d[y*150+x];
    if(c!==CLEAR&&c!==C.ink&&Math.abs(x+y*.5-g)<3)F.set(x+6,y+6,C.au0);}
}

/* ---------- saves and settings (kept in this browser) ---------- */
function loadKey(k,d){try{const v=JSON.parse(localStorage.getItem('axel.'+k));return v===null?d:v;}catch(e){return d;}}
function keep(k,v){try{localStorage.setItem('axel.'+k,JSON.stringify(v));}catch(e){note='COULD NOT SAVE IN THIS BROWSER';noteT=4;}}
const SET=Object.assign({wind:1,clouds:1,sparks:true,hud:0,dead:1},loadKey('settings',{}));
let saves=loadKey('saves',[null,null,null]);
if(!Array.isArray(saves))saves=[null,null,null];
saves=[0,1,2].map(i=>saves[i]&&typeof saves[i].name==='string'?saves[i]:null);
const CALLINGS=['KNIGHT','MAGE','RANGER','WITCH','ROGUE','CLERIC','BARBARIAN','BARD'];
let hero='',calling=0,note='',noteT=0,armed=-1;
const latest=()=>saves.map((v,i)=>v&&{...v,i}).filter(Boolean).sort((a,b)=>b.when-a.when)[0];
const day=ms=>{const d=new Date(ms),p=n=>String(n).padStart(2,'0');return p(d.getDate())+'/'+p(d.getMonth()+1)+'/'+d.getFullYear()+' '+p(d.getHours())+':'+p(d.getMinutes());};

/* ---------- scrolls ---------- */
const MOT=new Float32Array(1024*272);
for(let j=0;j<272;j++)for(let i=0;i<1024;i++)MOT[j*1024+i]=Math.sin(i*.061+j*.033)+Math.sin(i*.023-j*.079+2)+Math.sin((i+j)*.14)*.4;
function paper(x,y,w,h){ /* battered parchment rolled at both ends */
  x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h);
  for(let j=-1;j<h+6;j++)for(let i=Math.max(5,-x),z=Math.min(w+5,W-x);i<z;i++)shadeAt(x+i,y+j);
  const k=h>100?3:1, rips=[[.3,0,4],[.72,0,3],[.55,1,5],[.14,1,3]];
  const put=(i,j,c)=>{if(i>7&&i<w-8&&j>0&&j<h-1)F.set(x+i,y+j,c);};
  for(let j=0;j<h;j++)for(let i=Math.max(5,-x),z=Math.min(w-5,W-x);i<z;i++){
    const e=Math.min(j,h-1-j), side=Math.min(i-5,w-6-i);
    if(e===0&&((i*7)%11)<3)continue;
    let cut=9;for(const[u,b,d]of rips)cut=Math.min(cut,(b?h-1-j:j)+Math.abs(i-Math.round(w*u))*1.6+((i+j)&1)-d*k);
    if(cut<0)continue;
    const m=MOT[(j%272)*1024+(i&1023)]+(dith(x+i,y+j)-.5)*.9;
    let c=grain(i,j,m);
    if(e<2||side<2||cut<1.5)c=e<1||side<1?C.pa4:C.pa3;else if((e<6&&dith(x+i,y+j)<(6-e)/6)||(side<18&&dith(x+i,y+j)<(18-side)/18))c=C.pa2;
    F.set(x+i,y+j,c);}
  if(w<70)k;
  else{
    for(const[u,v,r]of[[.93,.08,7],[.08,.95,6],[.82,.98,4],[.03,.3,3]]){const R=r*k;
      for(let b=-R;b<=R;b++)for(let a=-R;a<=R;a++){const i=Math.round(w*u)+a,j=Math.round(h*v)+b,d=Math.hypot(a,b)+((i*13+j*7)%5)*.5;
        if(d<R*.45)put(i,j,C.ink);else if(d<R*.65)put(i,j,C.b0);else if(d<R*.8)put(i,j,(i+j)%9?C.b1:C.y0);else if(d<R+1&&dith(i,j)<.6)put(i,j,C.b3);}}
    for(const[u,v,l]of[[.16,.12,9],[.86,.66,11]])for(let n=0;n<l*k;n++){const i=Math.round(w*u)+n,j=Math.round(h*v)+Math.round(n*.5)+((n>>1)&1);
      put(i,j,C.b1);put(i,j+1,C.p0);if(n>l*k*.3&&n<l*k*.7)put(i,j-1,C.b3);}
    for(const[u,v,r]of[[.89,.3,2],[.11,.72,3],[.68,.9,1]]){const i=Math.round(w*u),j=Math.round(h*v),R=r*k*.8;
      for(let b=-4*k;b<=4*k;b++)for(let a=-4*k;a<=4*k;a++)if(a*a+b*b<=R*R)put(i+a,j+b,C.ink);
      for(const[a,b]of[[R+2,1],[R+4,-2],[-R-2,R],[1,R+3]]){put(i+Math.round(a),j+Math.round(b),C.ink);put(i+Math.round(a)+1,j+Math.round(b),C.s0);}}
  }
  const big=h>60,R=big?11:6,o=big?4:2;
  for(const cx of [x+4,x+w-5]){
    for(let i=-R;i<=R;i++){const u=i/R,c=Math.abs(i)===R?C.ink:u<-.75?C.pa3:u<-.45?C.pa1:u<0?C.pa0:u<.3?C.pa1:u<.6?C.pa2:u<.85?C.pa3:C.pa4;
      F.rect(cx+i,y-o,1,h+o*2,c);if(i<0&&h>60)for(let j=9;j<h;j+=23)F.set(cx+i,y+j+(i&3),C.pa3);}
    for(const cy of [y-o,y+h+o-1]){const q=big?6:2;
      for(let b=-q;b<=q;b++)for(let a=-R;a<=R;a++){const d=Math.hypot(a/R,b/q);if(d>1.05)continue;
        const t=d*3+Math.atan2(b,a)/6.283;F.set(cx+a,cy+b,d>.9?C.ink:t%1<.3?C.pa4:d<.35?C.pa3:C.pa1);}
      if(big){F.rect(cx-2,cy-q-4,5,4,C.au3);F.rect(cx-1,cy-q-5,3,2,C.au1);}}
  }
}
const ITEMS=[['new','NEW GAME'],['continue','CONTINUE'],['load','LOAD GAME'],['settings','SETTINGS']];
const openness=[0,0,0,0];
let hits=[],focus=-1,screen=null,progress=0,dir=0,origin=null,uiT=0;
const touch=matchMedia('(hover: none)').matches;
const ease=u=>u*u*(3-2*u), lerp=(a,b,u)=>a+(b-a)*u, part=(a,b)=>ease(Math.max(0,Math.min(1,(progress-a)/(b-a))));
const slot=i=>({x:12,y:97+i*43,w:40+ease(openness[i])*110,h:31});
function seal(x,y,i){ /* wax seal with an emblem */
  F.disc(x+1,y+1,7,C.r0);F.disc(x,y,6,C.r1);const k=C.au0;
  if(i===0){F.rect(x,y-4,1,9,k);F.rect(x-4,y,9,1,k);F.set(x-1,y-1,k);F.set(x+1,y+1,k);F.set(x+1,y-1,k);F.set(x-1,y+1,k);}
  if(i===1){for(let j=-3;j<=3;j++)F.rect(x-2,y+j,4-Math.abs(j),1,k);}
  if(i===2){F.rect(x-4,y-3,4,6,k);F.rect(x+1,y-3,4,6,k);F.rect(x,y-2,1,6,C.au3);}
  if(i===3){F.disc(x,y,3,k);F.disc(x,y,1,C.r1);for(const[a,b]of[[0,-4],[0,4],[-4,0],[4,0]])F.set(x+a,y+b,k);}
}
function button(id,label,x,y,w,fn,h=16,sel,note2){
  const n=hits.length, on=n===focus||sel;
  for(let j=0;j<h;j++){const a=((j*7+x)%5)%3+(j===0||j===h-1?2:0),b=((j*11+y)%7)%4+(j===0||j===h-1?2:0);
    F.rect(x+a+2,y+j+2,w-a-b,1,C.b0);
    F.rect(x+a,y+j,w-a-b,1,on?C.au1:j<2?C.pa0:j>h-4?C.pa2:C.pa1);
    F.rect(x+a,y+j,2,1,C.pa4);F.rect(x+w-b-2,y+j,2,1,C.pa3);}
  for(let i=6;i<w-6;i+=3){F.set(x+i,y+((i*5)%2),C.pa4);F.set(x+i+1,y+h-1,C.pa4);if(i%4===0)F.set(x+i,y+3+(i*3)%10,C.pa2);}
  F.line(x+w-9,y+1,x+w-12,y+5,C.pa4);
  text(label,x+(w-textW(label))/2,y+5,on?C.r0:C.b0,1,C.pa3);
  if(note2)mid(note2,x+w/2,y+h-13,C.b1);
  hits.push({id,x,y,w,h,fn});
}
GL['.']=GL['.']||[0,0,0,0,0,12,12];
const STYLES=['SHORT CROP','UNDERCUT','SWEPT BACK','LONG STRAIGHT','LONG WAVY','CURLY','AFRO','BRAIDS','LOCS','TOP KNOT','PONYTAIL','MOHAWK','SPIKY','BALD'],HEIGHTS=['SHORT','MIDDLE','TALL'];
const HAIRS=['SHORT CROP','SIDE SWEPT','CREW CUT','BOB','LONG STRAIGHT','HIGH PONYTAIL','BUN','CURLY','BRAIDED','PARTED BANGS','MESSY SPIKES','TWIN TAILS','UNDERCUT','POMPADOUR','AFRO','LOCS','MOHAWK','CURLY BOB','HALF-UP','BOWL CUT','WINDSWEPT','WIZARD MANE','SHAVED FADE'],TOPS2=['T-SHIRT','SHIRT','HOODIE','JACKET','VEST','SWEATER','TANK TOP','TUNIC'],BOTS=['TROUSERS','JEANS','SHORTS','SKIRT','LONG SKIRT','CARGOS','LEGGINGS'],CNAME=['RED','BLUE','GREEN','YELLOW','PINK','PURPLE','CREAM','CHARCOAL','BROWN','TEAL'],SHOES=['BOOTS','TRAINERS','SANDALS'],HATS=['NONE','BEANIE','CAP','STRAW HAT','HEADBAND','BOW'],SPECS=['NONE','ROUND','SQUARE','SHADES'],NECKS=['NONE','SCARF','NECKLACE'],PACKS=['NONE','BACKPACK','SATCHEL'],EARS=['NONE','GOLD','SILVER'];
const look={hair2:0,top2:0,bot:0,tcol:1,bcol:8,shoe:0,hat2:0,neck:0,pack:0,ear:0,sex:0,base:0,skin:1,eyes:1,hair:1,style:0,height:1,top:0,topc:1,leg:0,legc:0,specs:0,hat:0,scarf:0,acc:3};
const DYE=['MUD','MOSS','FADED BLUE','FADED RED','OAT','ASH'],TOPS=['TUNIC','SHIRT','VEST','HOODIE'],LEGS=['TROUSERS','PATCHED','SHORTS'];
const ARMS={SWORD:['RUSTY BLADE','STEEL SWORD','SUN SABER','STARCALIBUR'],KATANA:['BENT KATANA','RONIN EDGE','SAKURA CUT','MOONSLASH'],
 DAGGER:['COPPER PAIR','STEEL FANGS','VIPER KISS','VOID TWINS'],AXE:['WOOD AXE','WAR AXE','LION CLEAVE','FROSTBITER'],
 HAMMER:['STONE MAUL','IRON MAUL','GOLD CRUSH','TITANFALL'],SPEAR:['FARM SPEAR','PIKE','DRAKE LANCE','SKYPIERCER'],
 BOW:['BENT BOW','HUNTER BOW','PHOENIX BOW','STAR BOW'],CROSSBOW:['OLD ARBALEST','SIEGE BOLT','GILDED SHOT','STORMCALLER'],
 STAFF:['GNARLED ROD','ADEPT STAFF','FIRE SCEPTER','ARCHSTAFF'],SCYTHE:['HAY SCYTHE','REAPER','SOUL HOOK','NIGHTFALL'],
 WHIP:['FRAYED ROPE','BULLWHIP','THORN LASH','SERPENT'],GAUNTLET:['CLOTH WRAPS','IRON FISTS','DRAGON PAWS','GOD HANDS']};
const KINDS=Object.keys(ARMS);let arm=0;
function weapon(k,q){const B=layer(32,32),R=(...a)=>B.rect(...a),m=C[['du5','st2','au1','t1'][q]],w=C[['du0','b2','b1','w0'][q]],a=C[['du4','st3','r1','gem'][q]];
  const haft=y=>R(15,y,3,31-y,w);
  if(k==='SWORD'){R(15,4,3,17,m);B.set(16,3,m);R(10,21,13,2,a);R(15,23,3,6,w);B.disc(16,30,1,a);}
  if(k==='KATANA'){for(let y=2;y<22;y++)R(16+Math.round(((22-y)/20)**2*6),y,2,1,m);R(12,22,9,2,a);R(15,24,3,7,w);for(let y=25;y<31;y+=2)B.set(16,y,a);}
  if(k==='DAGGER')for(const x of[8,21]){R(x,9,3,11,m);B.set(x+1,8,m);R(x-2,20,7,2,a);R(x,22,3,6,w);}
  if(k==='AXE'){haft(3);for(let y=-7;y<8;y++)R(18,11+y,4+Math.round(Math.abs(y)*.6),1,m);R(9,9,6,4,m);R(15,9,3,5,a);}
  if(k==='HAMMER'){haft(14);R(7,4,19,11,m);R(10,4,2,11,a);R(21,4,2,11,a);R(15,23,3,2,a);}
  if(k==='SPEAR'){haft(10);for(let i=0;i<10;i++){const n=i<7?i:13-i;R(16-(n>>1),1+i,n+1,1,m);}R(12,11,9,2,a);}
  if(k==='BOW'){B.line(9,2,9,30,C.c0);for(let i=-14;i<15;i++)R(22-Math.round(i*i/15),16+i,3,1,w);R(21,13,4,7,a);R(5,16,24,1,m);R(28,15,2,3,m);}
  if(k==='CROSSBOW'){haft(6);for(let i=-13;i<14;i++)R(16+i,5+Math.round(i*i/24),1,3,m);B.line(3,13,16,19,C.c0);B.line(29,13,16,19,C.c0);R(16,2,1,17,a);}
  if(k==='STAFF'){haft(9);B.line(11,12,12,3,m);B.line(21,12,20,3,m);B.disc(16,7,3,a);B.set(15,6,C.white);R(15,14,3,2,m);}
  if(k==='SCYTHE'){B.line(10,31,20,3,w);B.line(11,31,21,3,w);for(let i=0;i<19;i++)R(21-i,3+Math.round(i*i/30),1,Math.max(1,5-(i>>2)),m);R(18,6,4,2,a);}
  if(k==='WHIP'){R(6,22,4,9,w);R(6,24,4,1,a);for(let t=0;t<13;t+=.08){const r=11-t*.6;R(Math.round(17+Math.cos(t+2.4)*r),Math.round(14+Math.sin(t+2.4)*r),2,2,q?m:w);}B.disc(17,14,1,a);}
  if(k==='GAUNTLET')for(const x of[3,18]){R(x,10,11,9,m);for(let i=0;i<4;i++)R(x+i*3,8,2,2,a);R(x+1,19,9,7,w);R(x+1,21,9,1,a);R(x+4,13,3,3,a);}
  if(q>1&&!['GAUNTLET','DAGGER','BOW'].includes(k)){B.set(16,21,C.gem);B.set(16,22,C.white);}
  if(q===3)for(const[x,y]of[[4,6],[27,24],[26,5]]){R(x-1,y,3,1,C.white);R(x,y-1,1,3,C.white);}
  return B;}
function sprite(k,q,X,Y){const B=weapon(k,q),on=(x,y)=>x>=0&&y>=0&&x<32&&y<32&&B.get(x,y)!==CLEAR;
  for(let y=0;y<32;y++)for(let x=0;x<32;x++)if(on(x,y))F.rect(X+x*2+4,Y+y*2+4,2,2,C.pa3);
  for(let y=0;y<32;y++)for(let x=0;x<32;x++){if(!on(x,y)){if(on(x+1,y)||on(x-1,y)||on(x,y+1)||on(x,y-1))F.rect(X+x*2,Y+y*2,2,2,C.ink);continue;}
    let c=B.get(x,y);const h=SH[c];if(h)c=!on(x+1,y)||!on(x,y+1)?h[1]:!on(x-1,y)||!on(x,y-1)?h[0]:c;F.rect(X+x*2,Y+y*2,2,2,c);}}
const RARE=[['COMMON',45,1,'b1',['MILLER','FLETCHER','THATCHER']],['UNCOMMON',27,1.1,'g2',['ASHFORD','BRIARWOOD','HOLLOWAY']],['RARE',16,1.2,'s1',['RAVENCREST','STORMVALE','IRONHART']],
 ['EPIC',8,1.27,'w0',['DUSKBANE','EMBERFALL','FROSTMERE']],['LEGENDARY',3,1.35,'b2',['DRAGONMERE','SUNFORGE','WYRMGUARD']],['MYTHIC',1,1.5,'r1',['STARBORN','GODSWOOD','EVERFLAME']]];
const STATS=['STRENGTH','MAGIC','SPEED','LUCK'];
let flip=null,pan=null,gear=false,page=1,face=0,roll=loadKey('roll',{n:0,f:null});
function makeRoll(){let p=Math.random()*100,r=0;while(r<5&&p>=RARE[r][1]){p-=RARE[r][1];r++;}
  roll={n:roll.n+1,f:{r,name:RARE[r][4][Math.random()*3|0],stat:Math.random()*4|0}};keep('roll',roll);armed=-1;}
const RACES=['HUMAN','ELF','DWARF','GOBLIN','ORC','DEMON'],RSKIN={GOBLIN:['gob','gobd'],ORC:['orc','orcd'],DEMON:['dem','demd']};
const POWER={HUMAN:['ADAPTABLE','SWORD','LUCK'],ELF:['KEEN EYE','BOW','DEXTERITY'],DWARF:['STONE SKIN','HAMMER','STAMINA'],
 GOBLIN:['SNEAK STRIKE','DAGGER','SPEED'],ORC:['BLOOD RAGE','AXE','STRENGTH'],DEMON:['HELLFIRE','STAFF','MAGIC']};
/* hp/mp/atk/spd scale the base stats; short = leg rows removed from the sprite */
const RSTAT={HUMAN:{hp:1,mp:1,atk:1,spd:1,short:0,passive:'XP +10%',active:'RALLY',cd:15,dur:0},
 ELF:{hp:.9,mp:1.15,atk:1,spd:1.1,short:0,passive:'CRIT 20%',active:'TRUE SIGHT',cd:18,dur:6},
 DWARF:{hp:1.25,mp:.9,atk:1.05,spd:.9,short:4,passive:'HURT -20%',active:'BULWARK',cd:18,dur:4},
 GOBLIN:{hp:.85,mp:.9,atk:.95,spd:1.2,short:5,passive:'AMBUSH +50%',active:'SHADOW STEP',cd:14,dur:3},
 ORC:{hp:1.15,mp:.8,atk:1.2,spd:1,short:0,passive:'RAGE +30%',active:'WAR CRY',cd:18,dur:6},
 DEMON:{hp:1,mp:1.3,atk:1.05,spd:1,short:0,passive:'BURN',active:'INFERNO',cd:16,dur:0}};
let want=-1; /* slot picked on the load screen */
const freeSlot=()=>want>=0&&!saves[want]?want:saves.indexOf(null);
let cur=null,fresh=false; /* the save slot being played; fresh = just created */
const raceOf=()=>RSTAT[look.race]?look.race:'HUMAN',RC=()=>RSTAT[raceOf()];
const fam=s=>cur&&cur.stat===s?cur.mult||1:1;
/* green and red folk keep the skin picker: light, middle or deep tone */
function skinOf(lk){const q=RSKIN[lk.race];if(!q)return SKIN[lk.skin];const[b,d]=q;return lk.skin<2?[b+'L',b]:lk.skin<4?[b,d]:[b+'D',d];}
const WEAPON=['SWORD','STAFF','BOW','SCYTHE','DAGGER','HAMMER','AXE','WHIP'];
const FATE=['A ROYAL GUARDIAN','AN ARCHMAGE','A BEAST WARDEN','A COVEN MISTRESS','A SHADOW BLADE','A HIGH PRIEST','A WARCHIEF','A LEGEND SINGER'];
let OX=44,OY=58,SC=2;
/* [rest pose, attack keys]; a pose is angle (0 up, + clockwise), hand x, hand y */
const MOVES={SWORD:[[2.5,0,1],[[.3,-.9,-4,-11],[.45,1.9,5,-2],[.62,2.6,2,4],[.8,2.6,1,3]]],
 KATANA:[[2.4,-4,3],[[.3,-1.6,-12,0],[.42,1.57,7,-4],[.75,1.3,7,-5]]],
 DAGGER:[[2.2,0,0],[[.2,1.57,-5,-4],[.35,1.57,7,-5],[.6,1.57,-5,-4],[.75,1.57,7,-5]]],
 AXE:[[.5,0,0],[[.35,-1.5,-6,-12],[.52,2,6,1],[.78,2.3,4,4]]],
 HAMMER:[[3.14,1,-1],[[.42,-.9,-6,-13],[.55,2,5,3],[.85,2,5,3]]],
 SPEAR:[[.2,0,2],[[.3,1.57,-12,0],[.45,1.57,12,0],[.7,1.57,10,0]]],
 BOW:[[.15,0,0],[[.25,0,5,-9],[.55,0,5,-10],[.62,-.2,6,-9]]],
 CROSSBOW:[[2.3,0,2],[[.3,1.57,0,-6],[.5,1.57,0,-6],[.58,1.2,-6,-9],[.8,1.57,0,-6]]],
 STAFF:[[0,1,1],[[.3,-.4,-4,-11],[.5,1,6,-7],[.8,1,6,-7]]],
 SCYTHE:[[.15,0,1],[[.35,-1.5,-9,-7],[.55,1.6,4,0],[.75,2.7,-3,4]]],
 WHIP:[[3.14,0,1],[[.3,-1.1,-7,-11],[.45,1.5,5,-5],[.75,1.7,4,-2]]],
 GAUNTLET:[[0,-2,-6],[[.2,0,-7,-7],[.32,0,3,-7],[.6,0,-7,-7],[.72,0,3,-7]]]};
const W_=(t,f)=>Math.sin(t*f),Z=()=>[0,0,0];
const IDLE={SWORD:t=>[W_(t,2)*.08,0,W_(t,2)],KATANA:t=>[W_(t,1.5)*.04,0,t%2<1?-1:0],
 DAGGER:t=>[t%3<1?t*12%6.28:0,0,0],AXE:t=>[W_(t,2)*.06,0,t%2<.3?-3:0],HAMMER:t=>[W_(t,1.5)*.1,W_(t,1.5),0],
 SPEAR:t=>[W_(t,1.2)*.05,0,t%1.6<.2?-2:0],BOW:t=>[W_(t,2)*.1,0,W_(t,2)],CROSSBOW:t=>[W_(t,1.4)*.15,0,0],
 STAFF:t=>[W_(t,1.3)*.12,0,W_(t,2.6)*2],SCYTHE:t=>[W_(t,1.1)*.1,0,W_(t,2.2)],WHIP:t=>[W_(t,4)*.2,W_(t,4),0],
 GAUNTLET:t=>[0,W_(t,6)*1.5,W_(t,3)]};
let fx=[];
function hero2d(race,job,held){
  fx=[];
  const B=layer(72,80),L={rect:(x,y,w,h,c)=>B.rect(x+16,y+8,w,h,c),set:(x,y,c)=>B.set(x+16,y+8,c),disc:(x,y,r,c)=>B.disc(x+16,y+8,r,c),line:(a,b,c,d,k)=>B.line(a+16,b+8,c+16,d+8,k)},R=(x,y,w,h,c)=>L.rect(x,y,w,h,c),T=C;
  const[sk,sd]=(RSKIN[race]||SKIN[look.skin]).map(n=>C[n]),[hc,hd]=HAIR[look.hair].map(n=>C[n]),ec=C[EYE[look.eyes][0]],st=look.style;
  const side=face%2,back=face===2,bob=Math.sin(uiT*2.4)>.3?1:0;
  const legs=race==='DWARF'?10:race==='GOBLIN'?11:17+look.height*3,torso=18+look.height,ly=70-legs,ty=ly-torso+bob,hy=ty-15;
  const hw=side?11:14,hx=20-(hw>>1),tw=side?10:look.sex?14:16,tx=20-(tw>>1);
  if((st===3||st===4)&&!back)R(side?23:hx-1,hy+4,side?6:hw+2,18,hd);
  const tc=C['du'+look.topc],lc=C['du'+look.legc],ac=C['du'+look.acc],short=look.leg===2;
  const [tl,td]=SH[tc],[ll,ld]=SH[lc],up=(legs-7)>>1;
  for(const[x,w]of side?[[17,6]]:[[13,6],[21,6]]){const n=short?up+1:legs-7;if(short)R(x,ly,w,legs-7,sk);R(x,ly,w,n,lc);
    R(x+2,ly+2,1,n-3,ld);R(x,ly+n-2,w,2,short?ll:ld);if(look.leg===1){R(x+1,ly+3,4,4,T.du4);for(const[i,j]of[[0,3],[5,4],[0,6],[2,7]])L.set(x+i,ly+j,T.b0);}
    const b=x-(side?2:0),bw=w+(side?2:0);R(x,63,w,7,T.b1);R(b,66,bw,4,T.b1);R(x-1,62,w+2,2,T.b2);for(let j=64;j<68;j+=2)R(x+2,j,2,1,T.du4);R(b,69,bw,1,T.b0);}
  const hoodie=look.top===3,tunic=look.top===0,waist=ty+torso-4;
  R(tx,ty,tw,torso+1,tc);
  if(tunic){R(tx-1,waist,tw+2,8,tc);for(let x=tx-1;x<=tx+tw;x+=2)R(x,waist+8,1,1+(x%3===0),tc);R(tx-1,waist+6,tw+2,1,td);R(tx,waist,tw,2,T.b2);if(!back){R(19,waist,3,3,T.du4);R(20,waist+2,1,5,T.du4);}}
  else{for(let x=tx;x<tx+tw;x+=3)R(x,ty+torso+1,2,1,tc);R(tx,waist+1,tw,3,T.b1);if(!back){R(side?tx+1:18,waist+1,4,3,T.du5);R(side?tx+2:19,waist+2,2,1,T.b0);R(tx+tw-4,waist+3,4,5,T.b2);R(tx+tw-4,waist+3,4,1,T.b3);}}
  if(back){R(20,ty+2,1,torso-7,td);R(tx+2,ty+6,3,3,T.du4);}
  else if(!side){
    if(tunic){R(17,ty,6,2,tl);R(18,ty,4,5,sk);for(let j=2;j<9;j+=2){L.set(19,ty+j,T.du4);L.set(21,ty+j+1,T.du4);}R(20,ty+5,1,4,td);}
    if(look.top===1){R(18,ty,4,3,sk);R(16,ty,3,3,tl);R(21,ty,3,3,tl);R(20,ty+3,1,torso-8,td);for(let j=4;j<torso-5;j+=3)L.set(21,ty+j,T.du4);R(tx+2,ty+5,4,4,td);R(tx+2,ty+5,4,1,tl);}
    if(look.top===2){R(16,ty,8,torso-4,T.du4);R(19,ty,2,2,sk);for(let j=3;j<torso-5;j+=3)L.set(20,ty+j,T.b1);for(const x of[tx,23]){R(x,ty,tw/2-3,torso-3,tc);}R(15,ty,1,torso-4,td);R(24,ty,1,torso-4,td);R(tx+1,ty+torso-9,3,2,T.b2);R(tx+tw-4,ty+torso-9,3,2,T.b2);}
    if(hoodie){R(18,ty+1,4,2,T.du0);for(const x of[18,22]){R(x,ty+3,1,5,T.du4);L.set(x,ty+8,T.du5);}R(16,waist-6,9,6,td);R(17,waist-5,7,5,tc);}
  }
  if(hoodie){R(tx-1,ty-2,tw+2,4,td);R(tx,ty-2,tw,2,tl);if(back){R(15,ty,11,8,td);R(17,ty+8,7,2,td);}R(tx,waist,tw,1,td);}
  for(const x of held?(side||held==='DAGGER'||held==='GAUNTLET'||TWO.includes(held)?[]:[tx-4]):side?[18]:[tx-4,tx+tw]){const n=look.top===1?7:look.top===2?5:12;R(x,ty+1,4,18,sk);R(x,ty+1,4,n,tc);R(x,ty+n-1,4,2,look.top===2?td:tl);if(hoodie)R(x,ty+n+1,4,1,td);R(x,ty+15,4,2,T.b2);R(x+3,ty+n+2,1,3,sd);}
  R(hx+1,hy,hw-2,15,sk);R(hx,hy+2,hw,11,sk);R(hx+3,hy+14,hw-6,1,sd);
  if(!side){R(hx-1,hy+6,1,4,sk);R(hx+hw,hy+6,1,4,sd);}
  const eye=x=>{if(uiT%3.4<.13){R(x,hy+8,3,1,sd);return;}R(x+1,hy+7,2,1,T.ink);R(x+1,hy+8,2,1,ec);};
  if(face===0){eye(16);eye(22);if(look.sex){for(const x of[16,25])L.set(x,hy+7,T.ink);R(19,hy+12,3,1,T.r1);}else{R(17,hy+5,2,1,hd);R(23,hy+5,2,1,hd);}R(19,hy+12,3,1,T.r0);}
  if(side){eye(hx+1);R(hx+1,hy+5,3,1,hd);R(hx-1,hy+8,1,3,sk);R(hx+1,hy+12,3,1,T.r0);R(22,hy+7,2,4,sd);}
  const hi=C['hrh'+look.hair];
  const cap=()=>{R(hx+2,hy-2,hw-4,1,hc);R(hx,hy-1,hw,4,hc);R(hx+3,hy-1,4,1,hi);
    if(back){R(hx,hy+2,hw,10,hc);for(let x=hx+2;x<hx+hw;x+=3)R(x,hy+3,1,8,hd);}
    else if(side){R(hx+hw-4,hy+3,4,8,hc);R(hx+hw-2,hy+4,1,7,hd);}
    else{R(hx,hy+3,2,4,hc);R(hx+hw-2,hy+3,2,4,hd);R(hx+2,hy+3,4,1,hc);R(hx+8,hy+3,3,1,hd);}};
  const lock=(x,y,n,w,kind)=>{for(let j=0;j<n;j++){const o=kind===1?Math.round(Math.sin(j*.8)):0;
    for(let i=0;i<w;i++)L.set(x+i+o,y+j,kind===2?((j+i*2)%4<2?hc:hd):kind===3&&j%4===3?hd:i===0?hi:i===w-1?hd:hc);}
    if(kind===2)R(x,y+n,w,2,C.au1);};
  const mane=(n,k)=>{if(back)for(let x=hx-1;x<hx+hw;x+=3)lock(x,hy+4,n,3,k);else if(side)for(let x=hx+8;x<hx+hw+2;x+=3)lock(x,hy+4,n,3,k);
    else{lock(hx-2,hy+3,n,3,k);lock(hx+hw-1,hy+3,n,3,k);}};
  const curl=(x,y)=>{L.disc(x,y,2,hc);L.set(x-1,y-1,hi);L.set(x+1,y+1,hd);};
  if(st===0)cap();
  if(st===1){for(let y=hy;y<hy+8;y++)for(let x=hx;x<hx+hw;x++)if((back||y<hy+3||(side?x>hx+8:x<hx+2||x>hx+hw-3))&&(x+y)%2)L.set(x,y,hd);R(hx+2,hy-4,hw-3,5,hc);R(hx+1,hy-3,2,6,hc);R(hx+4,hy-3,5,1,hi);}
  if(st===2){cap();R(hx+1,hy-4,hw-2,3,hc);for(let i=2;i<hw-2;i+=3){L.line(hx+i,hy+1,hx+i+3,hy-4,hd);L.set(hx+i+1,hy-2,hi);}}
  if(st===3){cap();mane(19,0);} if(st===4){cap();mane(19,1);}
  if(st===5){cap();for(let x=hx;x<=hx+hw;x+=3){curl(x,hy-1);curl(x+1,hy+1-(x%2)*3);}for(let y=hy+3;y<hy+13;y+=3){if(back)for(let x=hx;x<=hx+hw;x+=3)curl(x,y);else{curl(side?hx+hw:hx-1,y);if(!side)curl(hx+hw,y);}}}
  if(st===6){const mx=side?22:20;for(let y=-11;y<=11;y++)for(let x=-11;x<=11;x++){const X=mx+x,Y=hy+2+y;
      if(x*x+y*y>121||(!back&&Y>hy+2&&(side?X<hx+8:X>hx&&X<hx+hw-1)))continue;L.set(X,Y,(x*7+y*13)%5===0?hd:x+y<-9&&(x+y)%2?hi:hc);}}
  if(st===7){cap();if(back){lock(15,hy+9,22,3,2);lock(22,hy+9,22,3,2);}else if(side)lock(23,hy+7,22,3,2);else{lock(hx-2,hy+5,22,3,2);lock(hx+hw-1,hy+5,22,3,2);}}
  if(st===8){cap();mane(15,3);for(let x=hx;x<hx+hw;x+=3)lock(x,hy-3,5,2,3);}
  if(st===9){cap();L.disc(20,hy-5,3,hc);R(18,hy-7,2,1,hi);R(18,hy-3,5,1,T.r1);}
  if(st===10){cap();const x=side?hx+hw:back?18:hx+hw;R(x-1,hy+1,4,3,T.r1);lock(x,hy+4,16,4,1);}
  if(st===11){const x=side?hx+1:18,w=side?hw:5;R(x,hy-5,w,8,hc);for(let i=0;i<w;i+=2){R(x+i,hy-7,1,3,hc);L.set(x+i,hy-4,hi);}if(back)R(x,hy,w,11,hc);}
  if(st===12){cap();for(let i=0;i<hw;i+=3){L.line(hx+i,hy,hx+i-1,hy-6,hc);R(hx+i,hy-3,2,3,hc);L.set(hx+i+1,hy-4,hd);}}
  if(st===13){R(hx+3,hy+1,3,1,T.c1);}
  const t=uiT,w=Math.round(Math.sin(t*3)),hX=side?19:tx+tw+2,hY=ty+17;
  if(race==='ELF'||race==='GOBLIN'){const n=race==='ELF'?4:6;for(let i=0;i<n;i++){const y=hy+8-i;if(!side){R(hx-1-i,y,1,3,sk);R(hx+hw+i,y,1,3,sd);}else R(hx+hw-4+i,y,1,3,sk);}}
  if(race==='ORC'){const y=hy+10;R(side?hx+1:17,y,1,3,T.c0);if(!side&&!back)R(23,y,1,3,T.c0);}
  if(race==='DEMON'){for(const[x,d]of[[hx+1,-1],[hx+hw-3,1]]){R(x,hy-4,2,4,T.b0);R(x+d,hy-6,2,3,T.b0);L.set(x+d*2,hy-7,T.c1);}L.line(tx+tw-1,ly,tx+tw+7,ly+10+w,T.demd);R(tx+tw+6,ly+10+w,3,3,T.dem);}
  if(race==='DWARF'&&!back&&!look.sex)for(let i=0;i<10;i++){const n=(side?7:12)-i;R(side?hx:20-(n>>1),hy+11+i,n,1,C[HAIR[look.hair][i%3?0:1]]);}
  if(look.specs){const xs=side?[hx]:back?[]:[15,21];for(const x of xs){R(x,hy+6,5,1,T.du0);R(x,hy+9,5,1,T.du0);R(x,hy+7,1,2,T.du0);R(x+4,hy+7,1,2,T.du0);if(look.specs===1)for(const[i,j]of[[0,6],[4,6],[0,9],[4,9]])L.set(x+i,hy+j,sk);}if(!side&&!back)L.set(20,hy+7,T.du0);}
  if(look.hat===1){R(hx+2,hy-5,hw-4,2,ac);R(hx,hy-3,hw,6,ac);R(hx-1,hy+2,hw+2,3,ac);for(let x=hx;x<hx+hw;x+=2)L.set(x,hy+3,T.b0);L.set(hx+3,hy-2,T.b0);R(19,hy-7,3,2,T.du4);}
  if(look.hat===2){R(hx+1,hy-3,hw-2,6,ac);R(back?17:side?hx-4:hx-1,hy+3,back?6:side?8:hw+2,2,ac);L.set(hx+4,hy-1,T.du4);L.set(hx+5,hy,T.du4);}
  if(look.scarf){R(tx,ty-1,tw,4,ac);for(let x=tx+1;x<tx+tw;x+=3)L.set(x,ty+1,T.b0);if(look.scarf===2){const x=back?18:side?22:tx+1;R(x,ty+2,4,12,ac);L.set(x,ty+14,ac);L.set(x+2,ty+14,ac);L.set(x+1,ty+8,T.b0);}}
  if(held&&!job){
    const [gx,gy]={SWORD:[16,25],KATANA:[16,27],DAGGER:[22,24],AXE:[16,24],HAMMER:[16,25],SPEAR:[16,23],BOW:[23,16],CROSSBOW:[16,23],STAFF:[16,23],SCYTHE:[14,22],WHIP:[7,26],GAUNTLET:[23,17]}[held];
    const [rest,keys]=MOVES[held],u=(uiT%3.6-2.4)/1.2,W2=weapon(held,0),twin=held==='DAGGER'||held==='GAUNTLET';
    for(const d of twin?[1,-1]:[1]){
      let [a,ox,oy]=rest;
      if(u<0){const I=IDLE[held](uiT);a+=I[0];ox+=I[1];oy+=I[2];if(twin&&d<0)oy+=bob;}
      else{const K=[[0,...rest],...keys,[1,...rest]],i=K.findIndex(k=>k[0]>=u),A=K[Math.max(0,i-1)],Z=K[Math.max(1,i)],v=ease(Math.max(0,Math.min(1,(u-A[0])/(Z[0]-A[0]))));
        [a,ox,oy]=[1,2,3].map(n=>lerp(A[n],Z[n],v));
        if(twin&&(d>0?u>.5:u<=.5))[a,ox,oy]=rest;} /* twin weapons strike one hand at a time */
      const px=Math.round(tx+tw+4+ox),py=Math.round(ty+13+oy),co=Math.cos(a),si=Math.sin(a);
      const M=(x,y,w,h,c)=>R(d>0?x:40-x-w,y,w,h,c),n=look.top===1?6:look.top===2?4:9,mx=d>0?px:39-px;
      M(tx+tw,ty+1,4,n,tc);M(tx+tw,ty+n,4,1,SH[tc][1]);if(n<9)M(tx+tw,ty+n+1,4,9-n,sk);
      for(let i=0;i<=8;i++){const t=i/8;M(Math.round(lerp(tx+tw+1,px-1,t)),Math.round(lerp(ty+8,py-1,t)),3,3,i<3&&n>=9?tc:sk);}
      const lash=held==='WHIP'&&u>.38&&u<.78;
      if(held!=='GAUNTLET')for(const ink of[1,0])for(let y=-30;y<31;y++)for(let x=-30;x<31;x++){const X=x*d,i=Math.round(gx+co*X+si*y),j=Math.round(gy-si*X+co*y);
        let c=(held==='DAGGER'&&i<16)||(lash&&i>11)?CLEAR:W2.get(i,j);if(held==='BOW'&&(c===C.c0||j===16||i>=27))c=CLEAR;if(c===CLEAR)continue;
        if(ink)for(const[p,q]of[[1,0],[-1,0],[0,1],[0,-1]])L.set(mx+x+p,py+y+q,T.ink);else L.set(mx+x,py+y,c);}
      if(held==='GAUNTLET'){const punch=u>=0&&ox<-6,w=punch?11:7,h=w>>1;M(px-h-1,py-h-1,w+2,w+2,T.ink);M(px-h,py-h,w,w,T.du5);M(px-h,py+h-1,w,2,T.du0);for(let i=1;i<w;i+=2)M(px-h+i,py-h+1,1,2,T.du4);
        if(punch)for(const[x,y]of[[-9,-5],[-10,1],[-8,6]])M(px+x,py+y,3,1,T.white);}
      else{M(px-2,py-2,5,5,sk);M(px-2,py,3,1,sd);M(px-2,py+2,5,1,sd);}
      if(TWO.includes(held)){ /* second hand: haft, stock or bowstring */
        const rot=(x,y)=>[Math.round(px+co*x-si*y),Math.round(py+si*x+co*y)],pull=u<.08||u>=.58?0:Math.round(ease(Math.min(1,(u-.08)/.4))*9);
        const [qx,qy]=held==='BOW'?rot(-14-pull,0):held==='CROSSBOW'?[px-8,py+2]:rot(0,6);
        const seg=(x0,y0,x1,y1,c)=>L.line(x0,y0,x1,y1,c);
        if(held==='BOW'){const nock=u>=.58?rot(-14,0):[qx,qy];for(const y of[-14,14])seg(...rot(-14,y),...nock,T.white);
          if(u<.58){seg(qx,qy,...rot(8,0),T.b3);const[ax,ay]=rot(9,0);R(ax-1,ay-1,3,3,T.st3);R(qx-1,qy-2,3,1,T.r1);R(qx-1,qy+2,3,1,T.r1);}}
        for(let i=0;i<=10;i++){const t=i/10,x=Math.round(lerp(tx,qx-1,t)),y=Math.round(lerp(ty+3,qy-1,t)+Math.sin(t*3.14)*4);R(x-1,y-1,4,4,SH[tc][1]);}
        for(let i=0;i<=10;i++){const t=i/10;R(Math.round(lerp(tx,qx-1,t)),Math.round(lerp(ty+3,qy-1,t)+Math.sin(t*3.14)*4),3,3,i<4?tc:sk);}
        R(qx-2,qy-2,5,5,sk);R(qx-2,qy+2,5,1,sd);}
      if(u>=0&&d>0)vfx(held,u,px,py,a);
    }
  }
  if(job){
    const robe=(c,d,e2)=>{for(let y=ty;y<66;y++){const e=Math.min(4,(y-ty)>>3);R(tx-e,y,tw+e*2,1,c);R(tx+tw+e-3,y,3,1,d);L.set(20,y,e2);}
      for(const x of side?[18]:[tx-4,tx+tw]){R(x,ty+1,4,13,c);R(x,ty+13,4,2,e2);}R(tx-4,65,tw+8,1,e2);};
    const spark=(x,y,c)=>{for(let i=0;i<3;i++){const u=(t*.8+i/3)%1;L.set(x+Math.round(Math.sin(i*4+t*4)*4),Math.round(y-u*12),c);}};
    const staff=()=>R(hX+1,ty-6,2,70-ty+6,T.b2);
    const hat=(c,band,brim)=>{for(let i=0;i<10;i++){const n=Math.max(2,hw-2-i);R(20-(n>>1)+(i>6?i-6+w:0),hy-i,n,1,c);}R(hx-brim,hy+1,hw+brim*2,2,c);R(hx+2,hy-1,hw-4,2,band);};
    if(job==='KNIGHT'){R(tx,ty,tw,torso-4,T.st2);R(tx+1,ty+1,4,6,T.st3);R(tx+tw-4,ty+1,4,torso-6,T.st1);for(let j=9;j<torso-4;j+=4)R(tx,ty+j,tw,1,T.st1);
      R(19,ty+1,2,torso-7,T.au1);R(18,ty+4,4,4,T.au2);R(19,ty+5,2,2,T.gem);for(const x of[tx+1,tx+tw-2]){L.set(x,ty+1,T.au0);L.set(x,ty+torso-6,T.au0);}
      R(tx,ty+torso-5,tw,2,T.b1);R(17,ty+torso-3,6,9,T.r1);R(17,ty+torso+5,6,1,T.au1);
      for(const x of side?[17]:[tx-5,tx+tw-1]){R(x,ty-1,6,4,T.st3);R(x,ty+3,6,2,T.st2);R(x,ty+5,6,1,T.au2);R(x+1,ty+11,4,1,T.au1);R(x+1,ty+12,4,6,T.st2);}
      for(const x of side?[17]:[13,21]){R(x,ly+4,6,66-ly,T.st2);R(x,ly+6,6,3,T.st3);L.set(x+2,ly+7,T.au1);R(x,63,6,2,T.st3);}
      R(hx-1,hy-2,hw+2,5,T.st2);R(hx+1,hy-3,hw-2,2,T.st3);R(hx-1,hy+3,hw+2,1,T.au1);R(hx-1,hy+4,2,8,T.st1);R(hx+hw-1,hy+4,2,8,T.st1);if(!side&&!back)R(20,hy+3,1,6,T.st2);
      R(18+w,hy-8,5,6,T.r1);R(19+w,hy-9,3,2,T.pk);R(21+w,hy-6,3,6,T.r0);
      R(hX+1,hY-24,3,24,T.st3);R(hX+2,hY-21,1,19,T.st1);L.set(hX+2,hY-25,T.st3);R(hX-2,hY,9,2,T.au1);L.set(hX+2,hY,T.gem);R(hX+1,hY+2,3,4,T.b1);R(hX+1,hY+6,3,2,T.au2);
      if(!back)for(let j=0;j<17;j++){const n=j<8?14:14-Math.round((j-7)*1.5),x=tx-2-(n>>1),y=ty+8+j;R(x,y,n,1,T.au2);if(n>4&&j)R(x+2,y,n-4,1,(j<8)===(0<1)?T.r1:T.s1);
        if(n>4&&j>0){R(tx-2,y,n/2-2|0,1,j<8?T.s1:T.r1);R(tx-3,y,2,1,T.au1);}if(j===6||j===7)R(x+3,y,n-6,1,T.au1);}}
    if(job==='MAGE'){robe(T.s1,T.s0,T.au1);hat(T.s1,T.au1,2);staff();L.disc(hX+2,ty-9,3+(w>0),T.t1);L.set(hX+1,ty-10,C.white);spark(hX+2,ty-9,C.au0);}
    if(job==='WITCH'){robe(T.w0,T.ink,T.w1);hat(T.ink,T.g4,5);L.line(hX-3,66+w,hX+9,ty-2+w,T.b2);for(let i=-4;i<=4;i++)L.line(hX-3,60+w,hX-3+i,71+w,T.y0);spark(tx-6,hY,T.g5);}
    if(job==='RANGER'){robe(T.g2,T.g1,T.b2);R(hx-1,hy-3,hw+2,5,T.g2);R(hx-2,hy,3,13,T.g1);R(hx+hw-1,hy,3,13,T.g1);const d=(w+1)*2;
      for(let i=-14;i<=14;i++)R(hX+5-Math.round(i*i/28),hY-4+i,2,1,T.b3);L.line(hX-2,hY-18,hX-2-d,hY-4,T.c0);L.line(hX-2-d,hY-4,hX-2,hY+10,T.c0);R(hX-2-d,hY-5,12+d,1,T.au0);}
    if(job==='ROGUE'){robe(T.b0,T.ink,T.r0);R(hx-1,hy-3,hw+2,6,T.ink);R(hx-2,hy,3,14,T.ink);R(hx+hw-1,hy,3,14,T.ink);if(!back)R(hx+1,hy+10,hw-2,5,T.r0);
      const a=t*6,x=hX+3,y=hY-5;L.line(x,y,x+Math.cos(a)*8,y+Math.sin(a)*8,T.st3);L.set(x,y,T.gem);L.line(x,y,x-Math.cos(a)*3,y-Math.sin(a)*3,T.au2);}
    if(job==='CLERIC'){robe(T.c0,T.c1,T.au2);R(19,ty+4,3,11,T.au1);R(16,ty+7,9,3,T.au1);for(let a=0;a<6.3;a+=.3)L.set(Math.round(20+Math.cos(a)*7),Math.round(hy-7+w+Math.sin(a)*2),T.au1);R(hX+1,ty,2,70-ty,T.b2);R(hX-3,ty-9,10,9,T.st2);R(hX-3,ty-9,10,2,T.st3);R(hX,ty-9,3,9,T.au1);L.set(hX+1,ty-5,T.gem);spark(tx-5,hY,C.au0);}
    if(job==='BARBARIAN'){if(!back){R(tx+1,ty+2,tw-2,torso-6,sk);R(19,ty+4,1,9,sd);L.line(tx+1,ty+1,tx+tw-2,ty+torso-5,T.b1);}
      R(tx-4,ty-1,tw+8,4,T.b2);for(let x=tx-4;x<tx+tw+4;x+=2)L.set(x,ty+3,T.b3);for(let x=tx;x<tx+tw;x+=3)R(x,ly-1,2,7,T.b1);
      const x=hX+3+w*2,y=ty-6;L.line(hX,hY+6,x,y,T.b2);L.disc(x+3,y+2,5,T.st2);L.disc(x-3,y+2,4,T.st1);R(x+6,y-1,2,7,T.st3);R(x-1,y,3,5,T.au2);L.set(x,y+2,T.gem);}
    if(job==='BARD'){robe(T.r1,T.r0,T.au1);R(tx-4,58,tw+8,8,T.b0);R(hx-1,hy-3,hw+2,4,T.t0);L.line(hx+hw-3,hy-2,hx+hw+6,hy-10+w,T.y1);
      L.disc(16,ty+17,6,T.b3);L.disc(16,ty+17,2,T.b0);L.line(19,ty+14,31,ty+5,T.b1);for(let i=0;i<2;i++){const u=(t*.6+i/2)%1,x=Math.round(30+u*8),y=Math.round(ty-u*14);R(x,y,2,2,T.ink);R(x+1,y-4,1,4,T.ink);}}
  }
  const g=(x,y)=>B.get(face===3?71-x:x,y),metal=[T.st1,T.st2,T.st3,T.au1,T.au2];
  for(let y=0;y<80;y++)for(let x=0;x<72;x++){let c=g(x,y);const X=OX+(x-8)*SC,Y=OY+y*SC;
    if(c===CLEAR){if(g(x+1,y)!==CLEAR||g(x-1,y)!==CLEAR||g(x,y+1)!==CLEAR||g(x,y-1)!==CLEAR)F.rect(X,Y,SC,SC,C.ink);continue;}
    const m=SH[c];
    if(m&&g(x+1,y)===CLEAR)c=m[1];
    F.rect(X,Y,SC,SC,c);}
  for(const[x,y,w,h,c]of fx){const X=Math.round(OX+(face===3?55-x:x+8)*SC),Y=Math.round(OY+(y+8)*SC),n=Math.max(1,Math.round(w*SC));if(X>=7&&X+n<=159&&Y>=46&&Y<211||wild)F.rect(X,Y,n,Math.max(1,Math.round(h*SC)),c);}
}
const TWO=['BOW','CROSSBOW','AXE','HAMMER','SPEAR','SCYTHE','KATANA'];
function stage(){
  const u=(uiT%3.6-2.4)/1.2,flash=KINDS[arm]==='STAFF'&&u>.48&&u<.55;
  scrap(3,42,160,174,7);F.rect(7,46,152,166,flash?C.s0:C.ink);F.rect(7,196,152,16,C.b0);F.rect(7,196,152,1,C.b2);
  for(let i=0;i<30;i++)F.set(9+hs(i,1)%148,48+hs(i,2)%140,hs(i,3)%3?C.s0:C.s1);
}
function vfx(held,u,px,py,a){ /* whole sprite pixels only: buildup, impact, fade */
  const T=C,P=(x,y,c,w=1,h=w)=>fx.push([Math.round(x),Math.round(y),w,h,c]);
  const span=(a,b)=>(u-a)/(b-a),on=(a,b)=>u>=a&&u<b,lives=(x,y,k)=>hs(Math.round(x),Math.round(y))/997>k;
  const line=(x0,y0,x1,y1,c,w=1)=>{const n=Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0)))||1;for(let i=0;i<=n;i++)P(lerp(x0,x1,i/n)-(w>>1),lerp(y0,y1,i/n)-(w>>1),c,w);};
  const disc=(x,y,r,c,k=0)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(i*i+j*j<=r*r&&lives(x+i,y+j,k))P(x+i,y+j,c);};
  const ring=(x,y,r,c,sq=1,k=0)=>{for(let t=0;t<6.28;t+=.8/r){const X=x+Math.cos(t)*r,Y=y+Math.sin(t)*r*sq;if(lives(X,Y,k))P(X,Y,c);}};
  const hit=(x,y,k,c,d)=>{if(k<0||k>=1)return;const R=Math.round(4+k*8);
    if(k<.35){disc(x,y,5,c);disc(x,y,3,T.white);}
    for(let i=0;i<8;i++){const t=i*.785,q=i%2?R*.7:R+3;line(x+Math.cos(t)*R*k,y+Math.sin(t)*R*k,x+Math.cos(t)*q,y+Math.sin(t)*q,k<.5?T.white:c,k<.4?2:1);}
    ring(x,y,R,d,1,k*.8);
    for(let i=0;i<14;i++){const t=hs(i,9),v=4+hs(i,4)%12;P(x+Math.cos(t)*v*k*1.4,y+Math.sin(t)*v*k+k*k*8,i%3?c:d,k<.6?2:1);}};
  const swing={SWORD:[-.9,2.6,1,T.au1,T.au2,T.b3],KATANA:[-1.5,2,.45,T.gem,T.t1,T.s1],AXE:[-1.4,2.4,1,T.au1,T.r1,T.r0],SCYTHE:[-1.5,2.8,.7,T.gem,T.s1,T.s0]}[held];
  if(swing&&on(.36,.85)){const[from,to,sq,c1,c2,c3]=swing,head=Math.min(1,span(.36,.54)),tail=Math.max(0,span(.46,.8)),x=px-4,y=py-2;
    for(let j=-25;j<=25;j++)for(let i=-25;i<=25;i++){const Y=j/sq,r=Math.hypot(i,Y);if(r>24||r<12)continue;let t=Math.atan2(i,-Y);if(t<from)t+=6.283;
      const f=(t-from)/(to-from);if(f>head||f<tail)continue;const th=(f-tail)/(head-tail||1),d=24-r;
      if(d<=th*11&&lives(x+i,y+j,u>.6?span(.6,.85):0))P(x+i,y+j,d<2?T.white:d<th*4?c1:d<th*7?c2:c3);}
    const t=from+(to-from)*head;hit(x+Math.sin(t)*21,y-Math.cos(t)*21*sq,span(.5,.85),c1,c2);}
  if(held==='DAGGER')for(const[t,d]of[[.3,1],[.7,-1]]){const k=span(t,t+.22);if(k>=0&&k<1){const e=Math.min(1,k*3);if(k<.6){line(px+2,py-9*d,px+2+18*e,py-9*d+17*d*e,T.gem,3);line(px+2,py-9*d,px+2+18*e,py-9*d+17*d*e,T.white);}hit(px+18,py+4*d,k,T.gem,T.s1);}}
  if(held==='SPEAR'&&on(.38,.85)){const k=Math.min(1,span(.38,.52));if(u<.6)for(const[y,w]of[[-5,1],[0,3],[5,1]]){line(px-4,py+y,px+6+22*k,py+y*.3,w>1?T.gem:T.t1,w);if(w>1)line(px,py,px+6+22*k,py,T.white);}hit(px+27,py,span(.48,.85),T.gem,T.t1);}
  if(held==='HAMMER'&&on(.54,1)){const k=span(.54,1),x=px+12;hit(x,66,k*1.2,T.au1,T.r1);
    ring(x,69,Math.round(4+k*20),T.au1,.3,k*.7);ring(x,69,Math.round(2+k*13),T.white,.3,k);
    for(let i=-4;i<=4;i++){if(!i)continue;const X=x+i*(2+k*4),h=Math.sin(Math.min(1,k*1.2)*3.14)*(16-Math.abs(i)*2);disc(X,69-h,2-(k>.6),i%2?T.b3:T.b2);disc(x+i*k*6,68,Math.round(1+k*3),T.du4,k);}
    let X=x,Y=69;for(let i=1;i<7;i++){line(X,Y,x+i*4,69+(i%2),T.au2);X=x+i*4;Y=69+(i%2);}}
  if(held==='BOW'||held==='CROSSBOW'){const k=span(.58,.74);if(on(.58,.74)){const x=px+4+k*(64-px-4);line(px+2,py,x-10,py,T.s1,3);line(x-18,py,x,py,T.white);line(x-10,py,x,py,T.au1);P(x,py-1,T.white,3);for(const d of[-2,2])line(x-12,py+d,x-9,py,T.r1);}hit(64,py,span(.74,1),T.au1,T.r1);}
  if(held==='STAFF'){const x=Math.round(px+19*Math.sin(a)),y=Math.round(py-19*Math.cos(a)),tick=Math.floor(uiT*14),rnd=n=>hs(n,tick)/997-.5;
    if(on(.12,.48)){const k=span(.12,.48),r=Math.round(1+k*4);disc(x,y,r+2,T.s1,.5);disc(x,y,r,T.gem);disc(x,y,r>>1,T.white);
      for(let i=0;i<8;i++){const t=i*.785+k*3,q=(1-(k*2.5+i*.13)%1)*14+4;line(x+Math.cos(t)*q,y+Math.sin(t)*q,x+Math.cos(t)*(q-3),y+Math.sin(t)*(q-3),i%2?T.gem:T.white);}}
    if(on(.48,.82)){const tx=Math.min(66,x+16),ty=68,fade=Math.max(0,span(.68,.82));
      const bolt=(x0,y0,x1,y1,seed,w)=>{const p=[[x0,y0]];for(let i=1;i<7;i++)p.push([lerp(x0,x1,i/7)+rnd(seed+i)*11,lerp(y0,y1,i/7)+rnd(seed+i+20)*6]);p.push([x1,y1]);
        for(const[c,q]of[[T.s1,w+2],[T.gem,w],[T.white,1]])for(let i=0;i<7;i++)if(lives(i,seed+tick,fade))line(...p[i],...p[i+1],c,q);return p;};
      const p=bolt(x,y,tx,ty,1,u<.62?3:2);for(const i of[2,4])bolt(...p[i],p[i][0]+(i>2?-11:12),p[i][1]+9+rnd(i)*6,i*31,1);
      disc(x,y,4,T.s1,fade);disc(x,y,2,T.white,fade);hit(tx,ty-2,span(.5,.9),T.gem,T.s1);ring(tx,69,Math.round(3+span(.48,.82)*15),T.gem,.28,fade);
      for(let i=0;i<5;i++){const X=tx+rnd(i+50)*26;line(X,69,X+rnd(i+60)*9,60+rnd(i+70)*8,i%2?T.gem:T.white);}}}
  if(held==='WHIP'&&on(.38,.85)){const len=Math.min(1,span(.38,.54))*27;let X=px+2,Y=py-3;if(u<.72)for(let i=1;i<=len;i++){const nx=px+2+i,ny=py-3+Math.sin(i*.4-u*25)*(1-i/30)*7;line(X,Y,nx,ny,T.b3,i<14?3:2);line(X,Y,nx,ny,T.au1);X=nx;Y=ny;}hit(px+29,py-3,span(.54,.85),T.au1,T.au2);}
  if(held==='GAUNTLET')for(const t of[.28,.68]){const k=span(t,t+.22);if(k>=0&&k<.5)for(const y of[-4,0,4])line(px-4,py+y,px+8,py+y,T.au1);hit(px+12,py,k,T.au1,T.r1);}
}
function nameLine(x,y){text(hero+(mod(uiT,1)<.5&&hero.length<10?'_':''),x,y+4,C.ink);}
function coin(cx,cy,r,a){ /* 2px blocks, no smoothing */
  const c=Math.cos(a),sx=Math.max(.14,Math.abs(c)),th=Math.round((1-sx)*r*.22)*2;
  const disc=(ox,f)=>{for(let y=-r;y<r;y+=2)for(let x=-r;x<r;x+=2){const u=(x+1)/(r*sx),v=(y+1)/r,d=Math.hypot(u,v);
    if(d<=1)F.rect(Math.round(cx+ox+x),Math.round(cy+y),2,2,f(u,v,d,x,y));}};
  for(let k=th;k>0;k-=2)disc(k,(u,v,d,x,y)=>d>.85?C.ink:(y&2)?C.au3:C.au2);
  disc(0,(u,v,d)=>d>.9?C.ink:d>.76?(u+v<0?C.au1:C.au3):d>.66?C.au3:u+v<-.75?C.au0:u+v>.7?C.au2:C.au1);
  for(let y=-r;y<r;y+=2)for(let x=-r;x<r;x+=2){const u=Math.abs(x/(r*sx*.55)),v=Math.abs(y/(r*.55));
    if(Math.sqrt(u)+Math.sqrt(v)<1)F.rect(Math.round(cx+x),Math.round(cy+y),2,2,c>0?C.au3:C.au2);}
  const gl=(x,y,n)=>{x=Math.round(x);y=Math.round(y);F.rect(x-n,y,n*2+2,2,C.white);F.rect(x,y-n,2,n*2+2,C.white);};
  if(sx>.5){gl(cx-r*sx*.45,cy-r*.45,4);if(Math.sin(a*2)>.6)gl(cx+r*sx*.5,cy+r*.35,2);}
}
let clean=null,tab=0;
function go(n){pan={t:0,old:clean,d:n>page?1:-1,from:page};page=n;focus=-1;armed=-1;flip=null;}
function roller(cx,R,turn){
  for(let i=-R;i<=R;i++){const u=i/R,c=Math.abs(i)===R?C.ink:u<-.7?C.pa3:u<-.3?C.pa1:u<.1?C.pa0:u<.5?C.pa1:u<.8?C.pa2:C.pa3;
    F.rect(cx+i,9,1,252,c);
    if(Math.abs(i)<R&&mod(Math.asin(u)*R+turn,11)<1)F.rect(cx+i,9,1,252,C.pa3);}
  for(const cy of[9,261])for(let b=-5;b<=5;b++)for(let a=-R;a<=R;a++){const d=Math.hypot(a/R,b/5);if(d>1)continue;
    F.set(cx+a,cy+b,d>.88?C.ink:(d*R/4+Math.atan2(b,a)/6.283+turn/11+9)%1<.3?C.pa4:C.pa1);}
}
function rollScroll(under){ /* one long sheet: the camera moves right, the unread roll gets thinner */
  if(!pan)clean=F.d.slice();
  const cur=F.d.slice(),e=pan?ease(Math.min(1,pan.t)):1,at=pan?lerp(pan.from,page,e):page,cam=Math.round(at*W);
  const R=Math.round(25-at*2.7),end=W-2-R,shift=pan?Math.round(e*W):W;
  F.d.set(under);
  for(let y=8;y<263;y++)for(let x=0;x<end;x++){
    let u=(x+cam)%2048;if(u>1023)u=2047-u;
    const k=Math.min(y-8,262-y),m=MOT[(y%272)*1024+u]+(dith(x+cam,y)-.5)*.9;
    let c=k<1?C.pa4:k<3?C.pa3:k<7&&dith(x+cam,y)<(7-k)/7?C.pa2:grain(x+cam,y,m);
    let v=cur[y*W+x];
    if(pan){const a=x+pan.d*shift,b=a-pan.d*W;v=a>=0&&a<W?pan.old[y*W+a]:b>=0&&b<W?cur[y*W+b]:CLEAR;}
    F.d[y*W+x]=v===CLEAR?c:v;}
  roller(end,R,cam);
  if(pan)hits=[];
}
function turner(){
  const c=hits.length===focus?C.r1:C.b0;
  for(let a=.9;a<6;a+=.08)F.rect(69+Math.cos(a)*9,233+Math.sin(a)*7,2,2,c);
  for(let i=0;i<4;i++)F.rect(73+i,236+i,1,7-i*2,c);
  hits.push({id:'turn',x:56,y:223,w:28,h:22,fn:()=>face=(face+1)%4});
}
function tossButton(x,n,has,loses,fn){
  if(n<3&&flip===null)button('flip',armed==='flip'?'LOSE '+loses+'?':(has?'FLIP AGAIN':'FLIP COIN')+' ('+(3-n)+')',x-70,184,140,()=>{if(has&&armed!=='flip')armed='flip';else{fn();flip=0;armed=-1;}});
}
function toss(x){const u=flip===null?1:flip/1.6,h=Math.sin(u*Math.PI);coin(x,Math.round(108-h*24),Math.round(24+h*4),u*Math.PI*10);}
// a glint that sweeps only the pixels drawn since `bare`
function shine(x,y,w,h,bare){const g=(uiT*70)%(w+h+90);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const p=(y+j)*480+x+i,d=i+j-g;if(d>=0&&d<6&&F.d[p]!==bare[p]&&F.d[p]!==C.ink)F.d[p]=d<2||d>3?C.au0:C.white;}}
function bag(k){
  scrap(56,46,368,170,9);
  mid('INVENTORY',240,57,C.b0);
  [[ARMS[k][0],k],['CLOTHES',TOPS[look.top]],['100 GOLD','COINS']].forEach(([a,b],i)=>{const x=74+i*114;
    scrap(x,78,104,104,21+i);mid(a,x+52,186,C.b0);mid(b,x+52,196,C.p3);});
  const bare=F.d.slice();sprite(k,0,94,98);shine(94,98,64,64,bare);
  const [tl,td]=SH[C['du'+look.topc]],t=C['du'+look.topc],l=C['du'+look.legc],ld=SH[l][1];
  const box=(x,y,w,h,c)=>{F.rect(x-2,y-2,w+4,h+4,C.ink);F.rect(x,y,w,h,c);};
  box(212,92,56,42,t);const sw=Math.round(Math.sin(uiT*2.2));box(198,92+sw,12,26,t);box(270,92-sw,12,26,t);F.rect(232,92,16,10,C.pa1);F.rect(212,126,56,6,C.b1);F.rect(236,125,9,8,C.du5);F.rect(216,106,12,12,C.du4);F.rect(198,112,12,4,tl);F.rect(270,112,12,4,tl);F.rect(239,102,2,22,td);
  box(218,140,44,30,l);F.rect(238,150,4,22,C.ink);F.rect(222,150,10,10,C.du4);F.rect(219,166,18,4,ld);F.rect(243,166,18,4,ld);
  const coins=F.d.slice();for(const[x,y]of[[336,148],[368,150],[352,128]]){coin(x,y,20,0);}shine(316,108,72,62,coins);
}
let MAP=null;const K=[],EL=new Float32Array(73600),SN=new Uint8Array(73600);
const CITIES=[['HEARTHGATE',96,128,1],['FROSTHOLM',150,34,1],['SUNSPIRE',300,132,1],['TIDEWATCH',318,54,1],
  ['PINEFORD',62,66,0],['MILLBROOK',190,152,0],['ICEWAKE',238,26,0],['EMBERDEN',232,96,0],['GULLSTEAD',356,156,0]];
function makeMap(){
  K.length=0;const snap=()=>K.push(M.d.slice()),M=layer(400,184,C.t0),R=(...a)=>M.rect(...a),P=(x,y,c)=>M.set(x,y,c);
  const h=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n);};
  const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=ease(x-i),v=ease(y-j);return lerp(lerp(h(i,j),h(i+1,j),u),lerp(h(i,j+1),h(i+1,j+1),u),v);};
  const elev=(x,y)=>noise(x/38,y/38)*.6+noise(x/11,y/11)*.28+noise(x/4,y/4)*.12+.42-Math.pow(Math.hypot((x-200)/205,(y-92)/100),4)*.7;
  const snowy=(x,y)=>y<60+noise(x/20,3)*24+noise(x/5,9)*6;
  const near=(x,y,r)=>CITIES.some(([,a,b,big])=>Math.abs(x-a)<(big?26:16)+r&&Math.abs(y-b)<(big?22:12)+r);
  for(let y=0;y<184;y++)for(let x=0;x<400;x++){const e=elev(x,y),d=dith(x,y),n=noise(x/9+9,y/9)+(d-.5)*.18,z=snowy(x,y);EL[y*400+x]=e;SN[y*400+x]=z;
    P(x,y,e<.3?(d<.25?C.s0:C.t0):e<.42?((y+(noise(x/7,y/3)*9|0))%9===0&&x%11<5?C.t1:C.t0):e<.47?C.t1:e<.485?C.c0:e<.52?(z?C.s3:d<.3?C.p1:C.pa2):z?(n>.66?C.s3:n>.42?C.c0:C.white):n>.66?C.g4:n>.4?C.g3:C.g2);}
  snap();
  const river=(x,y,dx,dy)=>{for(let i=0;i<150&&elev(x,y)>.47;i++){const px=Math.round(x),py=Math.round(y);R(px,py,3,2,C.t1);P(px+1,py,C.s1);x+=dx+(noise(i/6,dx*9)-.5)*2.4;y+=dy+(noise(i/6,dy*9+5)-.5)*2.4;}};
  river(206,66,-.3,1);river(262,80,1,.3);river(120,92,-1,.4);
  for(let y=-9;y<10;y++)for(let x=-20;x<21;x++)if(x*x/400+y*y/81<1-noise(x/4,y/4)*.4)P(96+x,50+y,(x+y*2)%13===0?C.white:C.s3);
  snap();
  for(const[,cx,cy,big]of CITIES)if(cy>75)for(let f=0;f<(big?4:2);f++){const x=cx+[-38,24,-30,22][f],y=cy+[-6,2,12,-18][f];if(elev(x,y)<.53||elev(x+13,y+8)<.53)continue;
    for(let j=0;j<9;j++)R(x,y+j,14,1,j%2?C.b2:f%2?C.y1:C.g5);for(let i=0;i<15;i+=3){P(x+i,y-1,C.b1);P(x+i,y+9,C.b1);}}
  snap();
  for(let y=8;y<178;y+=5)for(let x=4;x<394;x+=6){const X=x+(h(x,y)*4|0),Y=y+(h(y,x)*3|0);if(elev(X,Y)<.55||near(X,Y,0)||noise(X/26+4,Y/26)<.5)continue;
    const z=snowy(X,Y),dk=z?C.t0:C.g1,lt=z?C.t1:h(X,9)>.8?C.g5:C.g3;R(X+1,Y+2,3,1,z?C.s2:C.g1);
    for(let i=0;i<6;i++){const w=(i+1)>>1;R(X-w,Y-5+i,w+1,1,lt);R(X+1,Y-5+i,w,1,dk);}P(X,Y+1,C.b0);if(z){P(X,Y-5,C.white);P(X-1,Y-3,C.white);}}
  snap();
  const peak=(x,y,n)=>{for(let i=0;i<n;i++){R(x-i,y-n+i,i+1,1,i<n*.4?C.white:C.m1);R(x+1,y-n+i,i,1,i<n*.4?C.s3:C.w0);P(x-i-1,y-n+i,C.ink);P(x+i+1,y-n+i,C.ink);}R(x-n,y,n*2+1,1,C.w0);};
  for(const[x,y,n]of[[186,50,9],[200,56,12],[216,52,10],[228,60,7],[192,64,7],[104,78,8],[118,84,10],[132,80,6],[262,74,9],[276,82,11],[290,76,7],[70,48,7],[322,92,6],[176,44,6]])peak(x,y,n);
  snap();
  const road=(a,b)=>{const[,x,y]=CITIES[a],[,X,Y]=CITIES[b],n=Math.hypot(X-x,Y-y);for(let i=0;i<n;i++){const u=i/n,px=Math.round(lerp(x,X,u)+Math.sin(u*9)*4),py=Math.round(lerp(y,Y,u)+Math.sin(u*7)*3),c=M.get(px,py);
    if(c===C.t0||c===C.t1||c===C.s1){R(px,py-1,2,4,C.b1);R(px,py,2,2,C.b3);}else{R(px,py,2,2,i%7<5?C.b3:C.pa2);P(px,py+2,C.b2);}}};
  for(const[a,b]of[[0,4],[0,5],[4,1],[1,6],[6,3],[0,7],[7,2],[5,2],[2,8],[7,3]])road(a,b);
  snap();
  const house=(x,y,roof,z)=>{R(x,y+7,8,1,C.b0);R(x-1,y+3,9,4,C.ink);R(x,y+3,7,4,C.w3);for(let i=0;i<4;i++){R(x+2-i,y+i,i*2+3,1,C.ink);R(x+3-i,y+i,i*2+1,1,z&&i<2?C.white:roof);}R(x+3,y+5,1,2,C.b0);P(x+1,y+4,C.au1);P(x+5,y+4,C.au1);P(x+5,y,C.b1);};
  CITIES.forEach(c=>town(R,c[1],c[2],c[4]));
  for(const[x,y]of[[30,96],[372,70],[196,176],[44,158]]){R(x-5,y,11,2,C.b2);R(x-3,y+2,7,1,C.b1);R(x,y-8,1,8,C.b0);for(let i=0;i<6;i++)R(x+1,y-7+i,i,1,C.c0);R(x-7,y+4,15,1,C.s1);}
  const X=374,Y=24;for(let i=0;i<14;i++){const w=Math.max(0,3-(i>>2));R(X-w,Y-i,w*2+1,1,C.au1);R(X-w,Y+i,w*2+1,1,C.au2);R(X-i,Y-w,1,w*2+1,C.au2);R(X+i,Y-w,1,w*2+1,C.au1);}M.disc(X,Y,2,C.r1);
  R(X-1,Y-21,1,5,C.white);R(X+2,Y-21,1,5,C.white);P(X,Y-20,C.white);P(X+1,Y-19,C.white);
  return M;
}
function worldMap(){
  if(!MAP)MAP=makeMap();
  F.rect(37,39,406,190,C.b0);F.rect(38,40,404,188,C.au2);
  for(let y=0;y<184;y++)for(let x=0;x<400;x++)F.d[(y+42)*W+x+40]=MAP.get(x,y);
  CITIES.forEach(([n,x,y,big])=>{const w=textW(n)+4,X=x+40-(w>>1),Y=y+42+(big?17:11);F.rect(X,Y,w,9,C.ink);text(n,X+2,Y+1,big?C.au1:C.white);});
  const b=Math.round(Math.sin(uiT*5)*2),x=136,y=142+b;for(let i=0;i<6;i++)F.rect(x-5+i,y-8+i,11-i*2,1,i?C.r1:C.ink);
}
const BASE=[[0,1,0,1,0,1,1,0,0],[0,4,2,0,13,2,3,0,3],[0,0,1,4,12,1,2,2,0],[0,2,3,3,2,2,0,0,1],[0,5,4,0,8,0,5,0,2],
 [1,0,1,3,3,1,3,0,2],[1,3,0,0,7,2,1,0,4],[1,1,2,4,10,0,0,2,3],[1,4,4,5,6,1,2,1,1],[1,2,3,6,9,2,4,0,5]]
 .map(([sex,skin,eyes,hair,style,height,topc,leg,legc],base)=>({sex,base,skin,eyes,hair,style,height,topc,leg,legc,top:[0,1,3,2,1][base%5],specs:0,hat:0,scarf:0}));
function choose(){
  const mine={...look},f=face;face=0;
  BASE.forEach((b,i)=>{const x=50+(i%5)*78,y=i<5?38:132,on=mine.base===i;
    Object.assign(look,b);OX=x+4;OY=y;SC=1;hero2d('HUMAN');Object.assign(look,mine);
    button('base'+i,(i<5?'BOY ':'GIRL ')+(i%5+1),x,y+78,64,()=>Object.assign(look,b),14,on);
    hits.push({id:'pic'+i,x,y,w:64,h:76,fn:()=>Object.assign(look,b)});});
  OX=44;OY=58;SC=2;face=f;
}
function creator(){
  look.race=(flip===null&&RACES[roll.rc])||'HUMAN';
  mid(['PICK YOUR HERO','CREATE HERO','YOUR FAMILY','CUSTOMISE','YOUR RACE','CHOOSE YOUR JOB','CHOOSE WEAPON','YOUR BAG','WORLD MAP'][page],page?240:214,22,C.r0,2,C.p2);
  text(page+'/8',396,26,C.b1);
  const f=roll.f,race=RACES[roll.rc]||'HUMAN',busy=flip!==null,full=hero.trim()+' '+(f?f.name:'');
  if(page===0){
  }else if(page===1){
    hero2d('HUMAN');turner();
    text('FIRST NAME',190,56,C.b0);
    F.rect(260,48,136,24,C.p3);F.rect(261,49,134,22,C.p1);nameLine(268,52);
    const row=(label,key,list,y,show,sw)=>{text(label,190,y+4,C.b0);if(sw){const on=hits[focus]?.id===key&&Math.sin(uiT*6)>-.3;F.rect(276,y,13,15,C.ink);F.rect(275,y+1,15,13,C.ink);F.rect(276,y+1,13,13,C[on?'white':'au2']);F.rect(277,y+2,11,11,C.b0);F.rect(278,y+3,9,9,C[list[look[key]][0]]);F.rect(279,y+4,3,1,C.white);F.rect(279,y+5,1,2,C.white);}
      button(key,'< '+show+' >',296,y,110,()=>look[key]=(look[key]+1)%list.length);};
    row('SKIN','skin',SKIN,78,'TONE '+(look.skin+1),1);
    row('EYE COLOUR','eyes',EYE,101,['BROWN','BLUE','GREEN','GREY','AMBER'][look.eyes],1);
    row('HAIR COLOUR','hair',HAIR,124,['BLACK','BROWN','AUBURN','BLONDE','RED','WHITE','BLUE','PURPLE'][look.hair],1);
    row('HAIRSTYLE','hair2',HAIRS,147,HAIRS[look.hair2]);
    row('HEIGHT','height',HEIGHTS,170,HEIGHTS[look.height]);
    button('next','NEXT',296,200,110,()=>{if(!hero.trim()){say('WRITE A NAME FIRST');return;}go(2);});
  }else if(page===2){
    mid(hero.trim()+' '+(f&&!busy?f.name:'?????'),240,46,C.r0,1,C.p2);toss(240);
    if(f&&!busy){const q=RARE[f.r];mid(q[0]+' FAMILY',240,147,C[q[3]],1,C.p2);mid(STATS[f.stat]+' X'+q[2].toFixed(2),240,160,C.b0);button('next','NEXT',190,208,100,()=>go(3));}
    tossButton(240,roll.n,f,f&&f.name,makeRoll);
  }else if(page===3){
    hero2d('HUMAN');turner();
    ['CLOTHES','EXTRAS'].forEach((n,i)=>button('tab'+i,n,190+i*114,46,106,()=>tab=i,18,tab===i));
    [[['TOP','top2',TOPS2],['TOP COLOUR','tcol',CNAME],['BOTTOMS','bot',BOTS],['BOTTOM COLOUR','bcol',CNAME],['SHOES','shoe',SHOES]],[['HEADWEAR','hat2',HATS],['GLASSES','specs',SPECS],['SCARF','neck',NECKS],['BAG','pack',PACKS],['EARRINGS','ear',EARS],['CAPE','cape',CAPES]]][tab]
      .forEach(([label,key,list],i)=>{const y=70+i*26;text(label,190,y+5,C.b0);button(key,'< '+list[look[key]]+' >',290,y,130,()=>look[key]=(look[key]+1)%list.length,18);});
    button('next','NEXT',296,204,110,()=>go(4));
  }else if(page===4){
    const has=roll.rc!==undefined&&!busy;
    mid(full,240,46,C.r0,1,C.p2);hero2d(has?race:'HUMAN');toss(310);
    mid(has?race:'?????',310,142,C.r0,1,C.p2);
    if(has){const q=POWER[race];mid(RSTAT[race].passive+' / '+RSTAT[race].active,310,156,C.b0);mid(q[1]+': '+q[2]+' X1.25',310,170,C.b1);}
    tossButton(310,roll.rn||0,roll.rc!==undefined,race,()=>{roll.rc=Math.random()*6|0;roll.rn=(roll.rn||0)+1;keep('roll',roll);});
    if(has)button('next','NEXT',260,208,100,()=>go(5));
  }else if(page===5){
    stage();OX=0;hero2d(race,false,KINDS[arm]);OX=44;turner();
    CALLINGS.forEach((n,i)=>button('job'+i,n,170+(i%2)*134,46+(i>>1)*37,128,()=>{calling=i;arm=KINDS.indexOf(WEAPON[i]);},33,calling===i,'BEST: '+WEAPON[i]));
    mid('YOU CAN BECOME '+FATE[calling],300,200,C.r0);
    button('next','NEXT',300,232,100,()=>go(6));
  }else if(page===6){
    const k=KINDS[arm],q=POWER[race],best=k===q[1];
    stage();OX=0;hero2d(race,false,k);OX=44;turner();
    KINDS.forEach((n,i)=>button('w'+i,n+(n===WEAPON[calling]?' !':''),164+(i%4)*71,46+(i>>2)*23,69,()=>arm=i,19,arm===i));
    ARMS[k].forEach((n,i)=>{const x=174+i*72;sprite(k,i,x,120);mid(n,x+32,190,C.b0);mid(['START','LV 10','LV 25','LV 50'][i],x+32,200,i?C.p3:C.r0);});
    SKILLS[k].forEach((n,i)=>button('sk'+i,n,163+i*99,211,97,()=>{skill=i;uiT+=(2.4-uiT%3.6+3.6)%3.6;},17,skill===i));
    button('next','NEXT',300,232,100,()=>go(7));
  }else if(page===7){
    bag(KINDS[arm]);
    button('next','NEXT',300,232,100,()=>go(8));
  }else{
    const k=KINDS[arm],q=POWER[race];
    worldMap();
    const free=freeSlot();
    if(free<0)mid('SLOTS FULL - ERASE ONE',350,238,C.r0);
    else button('begin','BEGIN JOURNEY',300,232,120,()=>{saves[free]={name:hero.trim(),calling,family:f.name,rarity:f.r,stat:STATS[f.stat],mult:RARE[f.r][2],race,gear:false,weapon:k,item:ARMS[k][0],gold:100,bonus:k===POWER[race][1]?{stat:POWER[race][2],mult:1.25}:null,look:{...look},when:Date.now(),id:Date.now()};cur=saves[free];fresh=true;
      keep('saves',saves);roll={n:0,f:null};keep('roll',roll);say(full+' SAVED IN SLOT '+(free+1));shut();});
  }
}
function body(){
  if(screen==='new'){const under=F.d.slice();F.d.fill(CLEAR);creator();if(!kb)button('back','BACK',210,232,60,()=>{if(page>1)go(page-1);else shut();});rollScroll(under);return;}
  const head=ITEMS.find(i=>i[0]===screen)[1];
  mid(head,240,24,C.r0,2,C.p2);F.rect(130,52,220,1,C.p3);F.rect(150,54,180,1,C.p2);
  if(screen==='continue'){
    const v=latest();
    if(v){mid(v.name+' '+(v.family||''),240,84,C.r0,1,C.p2);mid('THE '+CALLINGS[v.calling%8],240,110,C.p3);mid('SLOT '+(v.i+1)+'  -  '+day(v.when),240,126,C.p3);
      button('resume','RESUME',190,154,100,()=>{resume(v.i);});}
    else{mid('NO JOURNEY YET',240,100,C.b0);button('tonew','NEW GAME',190,140,100,()=>{screen='new';focus=-1;});}
  }
  if(screen==='load'){
    saves.forEach((v,i)=>{const y=68+i*40;scrap(90,y,300,34,i+5);
      text('SLOT '+(i+1),98,y+5,C.p3);
      if(!v){text('EMPTY',98,y+18,C.p3);button('make'+i,'NEW',340,y+8,42,()=>{want=i;screen='new';page=1;face=0;flip=null;pan=null;gear=false;focus=-1;armed=-1;});return;}
      text(v.name+' '+(v.family||''),148,y+5,C.b0);text(CALLINGS[v.calling%8]+' '+day(v.when),148,y+18,C.p3);
      button('load'+i,'LOAD',290,y+8,40,()=>resume(i));
      button('erase'+i,armed===i?'SURE?':'ERASE',340,y+8,42,()=>{if(armed===i){try{if(v.id||!saves.some((o,j)=>o&&j!==i&&!o.id&&o.name===v.name))localStorage.removeItem('rpg_'+(v.id||v.name));}catch(e){}saves[i]=null;keep('saves',saves);armed=-1;}else armed=i;});});
  }
  if(screen==='settings'){
    const row=(id,name,val,y,fn)=>{text(name,120,y+4,C.b0);button(id,'< '+val+' >',260,y,100,()=>{fn();keep('settings',SET);});};
    row('wind','WIND',['CALM','BREEZE','GALE'][SET.wind],72,()=>SET.wind=(SET.wind+1)%3);
    row('clouds','CLOUDS',['SLOW','DRIFT','FAST'][SET.clouds],98,()=>SET.clouds=(SET.clouds+1)%3);
    row('sparks','LEAVES AND SPARKS',SET.sparks?'ON':'OFF',124,()=>SET.sparks=!SET.sparks);
    row('full','FULL SCREEN',document.fullscreenElement||document.webkitFullscreenElement?'ON':'OFF',150,fsToggle);
    row('hud','TOUCH CONTROLS',['AUTO','ON','OFF'][SET.hud],176,()=>SET.hud=(SET.hud+1)%3);
    row('dead','STICK DEADZONE',['SMALL','MEDIUM','LARGE'][SET.dead],200,()=>SET.dead=(SET.dead+1)%3);
    if(noteT>0)mid(note,240,62,C.r0);
  }
  button('back','BACK',210,222,60,shut);
}
function say(m){note=m;noteT=4;}
function resume(i){const v=saves[i];v.when=Date.now();fresh=false;cur=v;hero=v.name;calling=v.calling||0;arm=Math.max(0,KINDS.indexOf(v.weapon));Object.assign(look,v.look,{race:v.race||'HUMAN'});keep('saves',saves);say('WELCOME BACK, '+v.name+'. THE ROAD AHEAD IS NOT BUILT YET.');shut();}
function openScroll(i){if(screen)return;screen=ITEMS[i][0];origin={...slot(i),i};progress=0;dir=1;page=screen==='new'?1:0;want=-1;face=0;flip=null;pan=null;gear=false;focus=-1;armed=-1;note='';}
function shut(){dir=-1;focus=-1;armed=-1;}
function drawUI(){
  hits=[];
  if(progress<1){
    drawTitle(uiT);
    ITEMS.forEach(([id,label],i)=>{
      if(screen&&origin.i===i)return;
      const r=slot(i), on=focus===i&&!screen;
      scrap(r.x,r.y,r.w,r.h,i+3,on);
      if(openness[i]>.55){const shown=label.slice(0,Math.ceil((openness[i]-.55)/.4*label.length));
        text(shown,r.x+37,r.y+12,on?C.r0:C.b0,1,C.p2);}
      seal(Math.round(r.x+lerp(20,22,openness[i])),r.y+15,i);
      if(on){const b=Math.round(Math.sin(uiT*6));F.rect(r.x-9+b,r.y+13,3,5,C.au1);F.rect(r.x-6+b,r.y+14,2,3,C.au1);F.set(r.x-4+b,r.y+15,C.au0);}
      if(!screen)hits.push({id,x:r.x,y:r.y-5,w:r.w,h:41,fn:()=>openScroll(i)});
    });
    if(!screen&&noteT>0){const w=textW(note)+16;F.rect(240-w/2,250,w,15,C.ink);mid(note,240,254,C.au0);}
  }
  if(!screen)return;
  /* glide to the middle, unroll, then zoom until the screen is filled */
  const o=origin, a=part(0,.34), b=part(.3,.64), z=part(.6,1);
  const w=lerp(lerp(o.w,300,b),470,z), h=lerp(lerp(o.h,170,b),258,z);
  const cx=lerp(o.x+o.w/2,240,a), cy=lerp(o.y+o.h/2,135,a)-Math.sin(a*Math.PI)*18;
  if(!(screen==='new'&&progress===1))paper(cx-w/2,cy-h/2,w,h);
  if(z<.5){const s=b>.5?2:1,l=ITEMS.find(i=>i[0]===screen)[1];mid(l,cx,cy-3*s,C.b0,s,C.p2);}
  if(progress===1)body();
}
function stepUI(dt){
  uiT+=dt;
  if(flip!==null&&(flip+=dt)>=1.6)flip=null;
  if(pan&&(pan.t+=dt/1.4)>=1)pan=null;
noteT=Math.max(0,noteT-dt);
  for(let i=0;i<4;i++){const want=touch||focus===i&&!screen?1:0;
    openness[i]=Math.max(0,Math.min(1,openness[i]+(want?1:-1)*dt*4.5));}
  if(screen&&dir){progress=Math.max(0,Math.min(1,progress+dir*dt/(dir>0?.9:.55)));
    if(progress===1&&dir>0)dir=0;
    if(progress===0&&dir<0){dir=0;screen=null;}}
}

/* ---------- frame ---------- */
const cv=document.querySelector('canvas'), ctx=cv.getContext('2d');
const img=ctx.createImageData(W,H), out=new Uint32Array(img.data.buffer);
const LUT=PALETTE.map(h=>{const n=parseInt(h.slice(1),16);return (0xff000000|((n&255)<<16)|(n&0xff00)|(n>>16))>>>0;});
let bg=null;
function render(t){
  if(progress===1&&bg)F.d.set(bg);else if(!hero_){
  drawSky(t);
  drawClouds(t);
  drawCity(t);
  drawCloudShade(t,0,150);
  drawMeadow(t);
  drawCloudShade(t,150,H);
  drawTreeShadow(t);
  drawTree(t);
  if(SET.sparks)drawDrifters(t);
  bg=progress===1?F.d.slice():null;}
  drawUI();
  for(let i=0;i<out.length;i++)out[i]=LUT[F.d[i]];
  ctx.putImageData(img,0,0);
}
function fit(){
  const v=window.visualViewport,vw=v?v.width:innerWidth,vh=v?v.height:innerHeight,s=Math.min(vw/W,vh/H);
  const d=devicePixelRatio||1,k=s*d>=1?Math.floor(s*d)/d:s; /* whole device pixels: no shimmer */
  cv.style.transform='';cv.style.width=W*k+'px';cv.style.height=H*k+'px';
}
const refit=()=>{fit();setTimeout(fit,350);scrollTo(0,0);};
addEventListener('orientationchange',refit);if(window.visualViewport)visualViewport.addEventListener('resize',fit);
addEventListener('resize',fit);fit();
function pt(e){const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height];}
function at(e){const[x,y]=pt(e);
  return hits.findIndex(h=>x>=h.x&&x<h.x+h.w&&y>=h.y&&y<h.y+h.h);}
cv.addEventListener('pointermove',e=>{focus=at(e);cv.style.cursor=focus<0?'default':'pointer';});
cv.addEventListener('pointerleave',()=>focus=-1);
cv.addEventListener('click',e=>{if(screen&&dir){progress=dir>0?1:0;return;}const i=at(e);if(i>=0){focus=i;hits[i].fn();}});
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.key,n=hits.length;
  if(k==='Escape'){if(screen)shut();return;}
  if(k==='ArrowDown'||k==='ArrowRight'||(k==='Tab'&&!e.shiftKey)){focus=n?(focus+1)%n:-1;}
  else if(k==='ArrowUp'||k==='ArrowLeft'||k==='Tab'){focus=n?(focus<=0?n-1:focus-1):-1;}
  else if(k==='Enter'||(k===' '&&(screen!=='new'||page!==1))){if(hits[focus])hits[focus].fn();}
  else if(screen==='new'&&page===1&&progress===1&&k==='Backspace')hero=hero.slice(0,-1);
  else if(screen==='new'&&page===1&&progress===1&&/^[a-z0-9 '-]$/i.test(k)&&hero.length<10)hero+=k.toUpperCase();
  else return;
  e.preventDefault();
});
/* phones: tapping the name box brings up a prompt for typing */

