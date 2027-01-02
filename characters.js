'use strict';
/* ---------- chibi isometric models, flagstones, plants ---------- */
let runOn=false;
const ICON=['sword','potion','anvil','mug','scroll','shirt','bread'];
Object.assign(ART,{anvil:['........','kkkkkkk.','.kkkkkkk','...kk...','..kkkk..','.kkkkkk.'],mug:['.wwwww..','.AAAAAww','.AaAAAwaw','.AaAAAww','.AaAAA..','.aaaaa..'],scroll:['.wwwwww.','wBwwwwBw','..wkkw..','..wwww..','..wkkw..','.BwwwwB.'],shirt:['.rr..rr.','rrrrrrrr','r.rrrr.r','..rrrr..','..rAAr..','..rrrr..'],bread:['........','..BBBB..','.BABABB.','BBBBBBBB','.bbbbbb.']});
const models=new Map();
/* per hair colour: [outline tint, deepest tone] */
const HDEEP=[['0a0810','100d16'],['24150f','321e17'],['3c220e','5a3318'],['5e4718','8f6c28'],['4a1810','702418'],['55556c','7c7c94'],['10204a','1c3262'],['2c1440','45205a']].map(q=>q.map(h=>rgb(parseInt(h,16))));
/* Every style is a list of shapes in head space (x 0 = middle, y 0 = crown).
   One shader gives all of them highlight, base, shade and deep tones. */
function hairKit(lk,ox,oy,back,put,skin){
  const base=C[HAIR[lk.hair][0]],shade=C[HAIR[lk.hair][1]],hi=C['hrh'+lk.hair],[tint,deep]=HDEEP[lk.hair],st=lk.hair2;
  const R=(x,y,w,h)=>(s)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)s.add((x+i)+','+(y+j));};
  const E=(cx,cy,rx,ry)=>(s)=>{for(let j=-ry;j<=ry;j++)for(let i=-rx;i<=rx;i++)if((i/(rx+.4))**2+(j/(ry+.4))**2<=1)s.add((cx+i)+','+(cy+j));};
  function paintPiece(shapes,mode){const s=new Set();for(const f of shapes)f(s);
    const has=(x,y)=>s.has(x+','+y);
    for(const p of s){const[x,y]=p.split(',').map(Number);let c=base;
      if(mode==='braid'){const q=(y+(x&1))%4;c=q===0?hi:q===3?deep:q===2?shade:base;}
      else if(!has(x,y+1))c=deep;
      else if(!has(x,y-1)||(!has(x-1,y)&&y<9))c=hi;
      else if(!has(x+1,y)||!has(x,y+2)||!has(x+2,y))c=shade;
      else if(mode==='curl'){const q=(x*5+y*3+40)%7;c=q===0?hi:q<3?shade:base;}
      else if((y===2||y===3)&&x>-7&&x<2&&(x+y)%3)c=hi;
      else if(y>4&&(x+40+(y>>2))%4===0)c=shade;
      put(x+ox,y+oy,1,1,c);}}
  const fuzz=(x,y,w,h)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)if((i+j)&1)put(x+i+ox,y+j+oy,1,1,j<h/2?shade:hi===skin?shade:base);};
  /* skull cap shared by most styles */
  const cap=back?[R(-6,-1,13,1),R(-9,0,19,2),R(-10,2,21,11),R(-9,13,19,2),R(-7,15,15,2)]:[R(-6,-1,13,1),R(-9,0,19,2),R(-10,2,21,3)];
  const sides=(n,w=3)=>back?[R(-10,5,21,n)]:[R(-11,5,w,n),R(12-w,5,w,n)];
  const fringe=(...d)=>back?[]:d.map((n,i)=>R(-9+i*3,5,3,n)).filter((_,i)=>d[i]>0);
  const each=(list,mode)=>list.forEach(f=>paintPiece([f],mode));
  const main=(...extra)=>paintPiece([...cap,...extra]);
  const S={
   0:()=>main(...sides(4,2),...fringe(1,2,1,2,1,2)),
   1:()=>main(...sides(5,2),...fringe(6,5,4,3,2,1),R(-2,-3,11,2)),
   2:()=>{paintPiece([R(-6,0,13,1),R(-8,1,17,3),...(back?[R(-9,4,19,11)]:[])]);if(!back){fuzz(-9,4,2,5);fuzz(8,4,2,5);}},
   3:()=>main(...sides(12,4),...fringe(3,3,2,3,3,3),...(back?[R(-11,12,23,5)]:[R(-10,17,3,2),R(8,17,3,2)])),
   4:()=>{main(...sides(back?22:24,3),...fringe(4,2,1,0,2,3));},
   5:()=>main(...sides(3,2),...fringe(3,2,1,1,2,2)),
   6:()=>{main(...sides(3,2),...fringe(2,1,1,0,1,2));paintPiece([E(0,-4,5,3)],'curl');put(-3+ox,oy-1,7,1,C.r1);},
   7:()=>{main();const c=[[-8,0],[-3,-2],[3,-2],[8,0],[-10,5],[10,5]];if(back)c.push([-6,5],[0,4],[6,5],[-9,10],[-3,11],[3,11],[9,10],[-6,15],[0,16],[6,15]);else c.push([-11,10],[11,10],[-6,4],[-1,3],[4,4]);each(c.map(([a,b])=>E(a,b,3,3)),'curl');},
   8:()=>{main(...fringe(3,2,1,1,2,3));if(back)each([R(-7,14,4,16),R(4,14,4,16)],'braid');else each([R(-13,8,4,17),R(10,8,4,17)],'braid');for(const a of back?[-7,4]:[-13,10]){put(a+ox,oy+(back?30:25),4,2,C.r1);paintPiece([R(a,back?32:27,4,3)]);}},
   9:()=>main(...sides(10),...(back?[]:[R(-9,5,7,2),R(-9,7,4,3),R(-9,10,2,3),R(3,5,7,2),R(6,7,4,3),R(8,10,2,3)])),
   10:()=>{main(...sides(5,3),...fringe(4,1,5,2,4,2));each([[-9,-1,-3],[-5,-2,-2],[0,-2,1],[5,-2,2],[9,0,3]].map(([a,b,l])=>s=>{for(let j=0;j<6;j++){const w=5-j;R(a+(l*j>>2)-(w>>1),b-j,Math.max(1,w),1)(s);}}));each([R(-13,5,3,2),R(11,8,3,2),R(-13,11,2,2)]);},
   11:()=>{main(...fringe(3,3,2,1,3,3));for(const a of[-13,13])put(a-1+ox,oy+4,3,3,C.r1);if(!back)each([E(-11,3,2,2),E(11,3,2,2)]);else{each([s=>{for(let j=0;j<18;j++)R(-14+(j>>3),5+j,j>14?3:5,1)(s);},s=>{for(let j=0;j<18;j++)R(10-(j>>3),5+j,j>14?3:5,1)(s);}]);}},
   12:()=>{if(!back){fuzz(-9,4,3,8);fuzz(7,4,3,8);}else fuzz(-9,8,19,9);paintPiece([R(-6,-3,14,2),R(-8,-1,18,4),R(-9,3,8,2),...(back?[R(-8,3,17,5)]:[R(-9,5,4,3)])]);},
   13:()=>{if(!back)fuzz(-10,6,2,5),fuzz(9,6,2,5);paintPiece([...cap]);paintPiece(back?[E(1,-3,8,4)]:[E(1,-3,9,5),R(-8,0,18,3)]);if(!back)for(let i=0;i<5;i++)put(-5+i+ox,oy-4-i,6,1,hi);},
   14:()=>{paintPiece(back?[E(0,4,15,12)]:[E(0,-1,14,7),E(-11,6,4,5),E(11,6,4,5)],'curl');},
   15:()=>{main();const l=back?[-11,-8,-5,-2,1,4,7,10]:[-12,-9,9,12];each(l.map((a,i)=>R(a,3+(i&1),2,back?20:19-(i&1)*3)),'braid');if(!back)each([R(-8,4,2,4),R(-2,3,2,3),R(5,4,2,4)],'braid');},
   16:()=>{if(!back){fuzz(-9,3,6,6);fuzz(4,3,6,6);}else{fuzz(-9,3,7,13);fuzz(4,3,7,13);}paintPiece(back?[R(-3,-5,7,21),R(-2,-6,5,1)]:[R(-3,-3,7,9),R(-2,-5,5,2)]);each([[-3,-6],[-1,-7],[1,-7],[3,-6]].map(([a,b])=>R(a,b,1,3)));},
   17:()=>{main(...fringe(2,3,1,2,3,2));const c=back?[[-9,8],[-3,9],[3,9],[9,8],[-7,14],[0,15],[7,14]]:[[-10,6],[10,6],[-11,11],[11,11],[-9,16],[9,16]];each(c.map(([a,b])=>E(a,b,3,3)),'curl');},
   18:()=>{main(...sides(20,3),...fringe(3,1,0,0,1,3));if(back){paintPiece([E(0,6,4,3)],'curl');put(-3+ox,oy+9,7,2,C.r1);paintPiece([R(-2,11,5,9)]);}else paintPiece([E(0,-3,4,2)],'curl');},
   19:()=>main(...(back?[R(-11,5,23,9)]:[R(-11,4,23,4),R(-11,8,3,4),R(9,8,3,4)])),
   20:()=>{main(...sides(4,2),...fringe(1,1,2,3,4,5));each([[-8,-2,13],[-5,1,17],[-9,5,12]].map(([a,b,n])=>s=>{for(let i=0;i<n;i++)R(a+i,b-(i>>2),2,i<n-4?3:2)(s);}));each([R(10,5,5,2),R(11,9,6,2)]);},
   21:()=>{main(...sides(back?28:30,4),...fringe(5,2,0,0,1,4),...(back?[R(-12,14,25,14),R(-10,28,21,4)]:[R(-13,14,4,14),R(10,14,4,14)]));each(back?[R(-13,20,3,10),R(11,20,3,10)]:[R(-14,22,2,8),R(13,22,2,8)]);},
   22:()=>{paintPiece([R(-6,-2,13,1),R(-8,-1,17,3),R(-9,2,19,2)]);if(!back){fuzz(-10,4,2,4);fuzz(9,4,2,4);}else{paintPiece([R(-9,4,19,3)]);fuzz(-9,7,19,6);}}
  };
  /* long hair that hangs behind the head and shoulders */
  const B={
   4:[R(-11,5,23,26)],5:[s=>{for(let j=0;j<24;j++){const w=j<3?5:j<14?7:j<20?5:3;R(8+Math.round(Math.sin(j/8)*5)-(w>>1)+(back?-8:0),-3+j,w,1)(s);}}],
   8:[R(-9,5,19,12)],18:[R(-11,5,23,22)],21:[R(-14,5,29,24),R(-12,29,25,6),R(-9,35,19,3)],
   11:back?[]:[s=>{for(let j=0;j<22;j++)R(-16+(j>>3),3+j,j>18?3:6,1)(s);},s=>{for(let j=0;j<22;j++)R(11-(j>>3),3+j,j>18?3:6,1)(s);}],
   15:[R(-10,5,21,14)]};
  return{set:new Set([base,shade,hi,deep]),tint,tones:[base,shade,hi,deep],
    behind(){for(const f of B[st]||[])paintPiece([f]);if(st===5)put(4+ox+(back?-8:0),oy-1,6,2,C.r1);},
    front(){(S[st]||S[0])();}};
}
const CLOTH=['8a2430 c83c44 ee7868','24407a 3a68b4 6c9cdc','2c5a30 46884a 7cbc6c','a8761c e4b030 ffdc6c','a84468 e072a0 ffaac8','4a2c70 7450a4 a884d0','a89474 e4d4b0 fff6de','24222c 44404e 6c6878','4a2c1c 7a4c2c ac7848','1c5c60 2c8c8c 64c0b8'].map(s=>s.split(' ').map(h=>rgb(parseInt(h,16))));
/* 8 attack frames: anticipation, strike, follow-through, recover */
const ATK_LEAN=[-1,-2,-3,2,5,4,2,0],ATK_CROUCH=[0,1,2,0,2,2,1,0],ATK_STEP=[0,-1,-2,3,6,5,2,0];
for(const a of[ATK_LEAN,ATK_CROUCH,ATK_STEP])a.splice(0,8,...a.flatMap((v,i,o)=>[v,Math.round((v+(i<7?o[i+1]:0))/2)]));
const ATK_T=[0,.1,.2,.42,.5,.58,.72,.86,1];
const atkFrame=p=>{let i=0;while(i<7&&p>=ATK_T[i+1])i++;return i*2+(p>=(ATK_T[i]+ATK_T[i+1])/2?1:0);};
function model(lk,back,anim,f,view){
  if(view!==undefined)back=view>=3?1:0;const vw=view||0,turn=[0,3,7,0,0][vw];
  const key=JSON.stringify(lk)+back+anim+f+vw+(view===0);let sp=models.get(key);if(sp)return sp;
  const m=new Map(),r=(x,y,w,h,c)=>{x=Math.round(x);y=Math.round(y);for(let j=0;j<h;j++)for(let i=0;i<w;i++)m.set((x+i)+','+(y+j),c);};
  const race=lk.race||'HUMAN',[sk,sd]=skinOf(lk).map(n=>C[n]),[hc,hd]=HAIR[lk.hair].map(n=>C[n]),[td,tc,tl]=CLOTH[lk.tcol],[ld,lc,ll]=CLOTH[lk.bcol],W_=C.white,au=C.au1;
  const run=anim==='run',move=run||anim==='walk',ph=f/16*6.283,stride=move?Math.sin(ph)*(run?7:4):anim==='atk'?ATK_STEP[f]:0,bob=move?-Math.round(Math.abs(Math.cos(ph))*(run?3:1)):anim==='idle'&&f===1?1:0,x=run?3:0;
  const T=lk.top2,Bt=lk.bot,skirt=Bt===3||Bt===4;
  const shoe=lk.shoe===1?[W_,CLOTH[lk.tcol][1]]:lk.shoe===2?[sk,CLOTH[8][1]]:[C.b1,C.b3];
  const leg=(px,s,up,c,d)=>{const knee=kneeOf(up);for(let j=0;j<11;j++){const q=j/10,bare=(Bt===2&&j>4)||(skirt&&j>(Bt===3?3:8)),w=Bt===6?4:5,X=px+s*q+Math.sin(q*3.1416)*knee;r(X,-13+j-up*q,w,1,bare?sk:c);r(X+w-2,-13+j-up*q,2,1,bare?sd:d);if(Bt===1&&j%3===0)r(X+1,-13+j-up*q,1,1,ll);}
    if(Bt===5)r(px+s*.5,-8-up/2,3,3,d);r(px+s-1,-3-up,7,3,shoe[0]);r(px+s-1,lk.shoe===2?-2-up:-1-up,7,1,shoe[1]);};
  const lift=v=>move?Math.round(Math.max(0,v)*(run?7:3)):0; /* high knee on run, planted when 0 */
  const arm=(px,s,c)=>{const elbow=elbowOf(s);const end=T===6?0:T===0?4:T===4?7:8;for(let j=0;j<10;j++)r(px+s*j/9+Math.sin(j/9*3.1416)*elbow+x,-25+bob+j,4,1,j<end?(T===4?W_:c):sk);r(px+s+x,-16+bob,4,3,sk);};
  const h=-46+bob;
  const side=view===0||view===4?0:1,acting=move||anim==='atk',kneeOf=up=>side*(acting?Math.min(4,1+up*.7):0),elbowOf=s=>side*(acting?-Math.min(3,1+Math.abs(s)*.3):0);
  /* turned heads reuse both hair kits: back-of-head art on the rear columns, fringe art on the face side */
  const clip=keep=>(X,Y,w,hh,c)=>{for(let j=0;j<hh;j++)for(let i=0;i<w;i++)if(keep(Math.round(X)+i-x,Math.round(Y)+j-h))r(X+i,Y+j,1,1,c);};
  let hair=hairKit(lk,x,h,back,r,sk);
  if(vw===1||vw===2){const split=vw===1?-5:1,fk=hairKit(lk,x,h,false,clip(a=>a>=split),sk),bk=hairKit(lk,x,h,true,clip(a=>a<split),sk),far=hairKit(lk,x-vw*3,h,false,r,sk);
    hair={...fk,behind:far.behind,front(){bk.front();fk.front();}};}
  if(vw===3){const bk=hairKit(lk,x,h,true,clip((a,b)=>a<6||b<8||b>18),sk);hair={...bk};}
  if(!back){hair.behind();if(race==='DEMON')tail();}
  function tail(){const s=Math.round(Math.sin(ph||f)*3);for(let i=0;i<18;i++){const X=6+i*.8+x,Y=-15+bob/2+Math.sin(i/17*3.6)*8+s*i/17;r(X,Y,3,2,C.dem);r(X,Y+2,3,1,C.demd);}
    const X=20+x,Y=-22+bob/2+s;r(X,Y,5,2,C.dem);r(X+1,Y-2,3,2,C.dem);r(X+2,Y-3,1,1,C.dem);}
  if(lk.pack===1&&!back)r(-10+x,-27+bob,20,13,CLOTH[8][0]);
  if(!back&&T===2)r(-9+x,-30+bob,18,6,td);
  arm(vw===2?-4:-10,stride*.7,td);leg(vw===2?-3:-6,-stride,lift(-Math.cos(ph)),ld,ld);leg(vw===2?-1:1,stride,lift(Math.cos(ph)),lc,ld);
  if(skirt)for(let j=0;j<(Bt===3?6:11);j++){const w=14+(j>>1)*2;r(-(w>>1)+x*(1-j/10),-14+j+bob/2,w,1,lc);r(-(w>>1),-14+j+bob/2,3,1,ll);r((w>>1)-4,-14+j+bob/2,4,1,ld);}
  r(-7+x,-27+bob,14,14,tc);r(-7+x,-27+bob,4,13,tl);r(4+x,-26+bob,3,13,td);
  if(T===7){r(-8+x,-15+bob,16,6,tc);r(-8+x,-10+bob,16,1,td);r(-7+x,-17+bob,14,2,C.b1);}
  else if(!skirt)r(-7+x,-14+bob,14,2,C.b1);
  if(T===6){r(-7+x,-27+bob,3,4,sk);r(4+x,-27+bob,3,4,sk);}
  if(T===5)for(const y of[-23,-19])r(-7+x,y+bob,14,2,W_);
  if(!back){r(-2+x,-27+bob,5,3,sd);
    if(T===1){r(-4+x,-27+bob,3,3,W_);r(2+x,-27+bob,3,3,W_);for(let y=-23;y<-15;y+=3)r(x,y+bob,1,1,W_);}
    if(T===2){r(-3+x,-25+bob,1,6,W_);r(3+x,-25+bob,1,6,W_);r(-4+x,-19+bob,9,4,td);}
    if(T===3){r(-3+x,-27+bob,7,13,W_);r(-4+x,-27+bob,1,13,td);r(4+x,-27+bob,1,13,td);}
    if(T===4){r(-2+x,-27+bob,5,13,W_);r(x,-22+bob,1,1,au);r(x,-18+bob,1,1,au);}}
  if(lk.neck===1){r(-5+x,-28+bob,11,4,CLOTH[(lk.tcol+3)%10][1]);r(2+x,-25+bob,4,9,CLOTH[(lk.tcol+3)%10][0]);}
  if(lk.neck===2&&!back){r(-3+x,-24+bob,1,2,au);r(3+x,-24+bob,1,2,au);r(-2+x,-22+bob,5,1,au);r(x,-21+bob,2,2,C.gem);}
  if(lk.pack===1&&back){r(-6+x,-26+bob,13,12,CLOTH[8][1]);r(-6+x,-26+bob,13,3,CLOTH[8][2]);r(-2+x,-20+bob,5,3,au);}
  if(lk.pack===2){for(let j=0;j<11;j++)r(-6+j+x,-27+bob+j,2,1,CLOTH[8][0]);r(3+x,-17+bob,8,7,CLOTH[8][1]);r(3+x,-17+bob,8,2,CLOTH[8][2]);}
  if(!lk.armed){if(vw===2){arm(-3,-stride*.7,td);arm(-1,-stride*.7,tc);}else arm(6,-stride*.7,tc);}
  if(vw&&vw<4){ /* narrow the torso and legs as the body turns away from head-on */
    const k=[1,.84,.66,.84][vw],cells=[...m];m.clear();for(const[p,c]of cells){const[a,b]=p.split(',').map(Number);m.set(Math.round((a-x)*k+x)+','+b,c);}
    if(vw<3&&lk.pack===1){r(-11+x,-26+bob,5,12,CLOTH[8][1]);r(-11+x,-26+bob,5,3,CLOTH[8][2]);}}
  r(-9+x,h+3,19,16,sk);r(-7+x,h+1,15,20,sk);r(7+x,h+5,3,13,sd);r(-5+x,h+19,11,1,sd);
  if(vw===2){r(10+x,h+12,2,4,sk);r(10+x,h+15,2,1,sd);}
  if(back&&lk.hair2!==5)hair.behind();
  hair.front();
  if(back&&lk.hair2===5)hair.behind();
  if(vw===3){r(9+x,h+11,1,3,C.ink);r(10+x,h+14,1,2,sk);}
  if(!back){
    for(const[e,ew]of[[[-5,3],[3,3]],[[-2,3],[6,2]],[[6,2]]][vw]){if(anim==='blink')r(e+x,h+13,ew,1,C.b1);else{const ic=C[EYE[lk.eyes][0]],glow=race==='DEMON'?C.pk:race==='GOBLIN'?C.au1:W_;r(e+x,h+11,ew,4,C.ink);r(e+x,h+13,ew,1,ic);r(e+x+1,h+12,1,2,ic);r(e+x,h+11,1,1,glow);if(glow!==W_)r(e+x+ew-1,h+14,1,1,glow);}}
    r(x-1+turn,h+17,vw===2?3:4,1,C.r0);if(vw<2)r(-7+x+turn,h+15,2,1,C.pk);r(vw===2?3+x:6+x+(vw?2:0),h+15,2,1,C.pk);
    if(lk.specs){const c=lk.specs===3?C.ink:C.b0;for(const e of[[-6,2],[-3,5],[4]][vw]){r(e+x,h+10,5,1,c);r(e+x,h+15,5,1,c);r(e+x,h+10,1,6,c);r(e+x+4,h+10,1,6,c);if(lk.specs===3)r(e+x,h+10,5,5,c);if(lk.specs===1){m.delete((e+x)+','+(h+10));m.delete((e+x+4)+','+(h+10));}}if(vw===2)r(-4+x,h+12,8,1,c);else r(-1+x+turn,h+12,3,1,c);}}
  if(lk.ear){const c=lk.ear===1?au:STONE[3];if(vw===2)r(-3+x,h+16,2,3,c);else{r(-9+x,h+16,2,3,c);r(8+x,h+16,2,3,c);}}
  const ears=vw===2?[[-3,-1,sd]]:[[-10,-1,sk],[10,1,sd]];
  const a=CLOTH[(lk.tcol+4)%10];
  if(lk.hat2===1){r(-10+x,top-1,21,7,a[1]);r(-7+x,top-4,15,3,a[1]);r(-10+x,top+4,21,2,a[0]);r(-1+x,top-7,4,3,a[2]);}
  if(lk.hat2===2){r(-9+x,top-2,19,7,a[1]);r(-6+x,top-3,13,1,a[2]);if(!back)r(-12+x,top+5,16,2,a[0]);}
  if(lk.hat2===3){const y=CLOTH[3];r(-8+x,top-4,17,7,y[1]);r(-14+x,top+3,29,3,y[2]);r(-8+x,top+1,17,2,CLOTH[0][1]);}
  if(lk.hat2===4){r(-10+x,h+5,21,3,a[1]);r(-10+x,h+5,6,1,a[2]);}
  if(lk.hat2===5){r(3+x,top-2,4,5,a[1]);r(10+x,top-2,4,5,a[1]);r(7+x,top-1,3,3,a[2]);}
  /* race overlays go on last so hair and hats never bury them */
  if(race==='ELF')for(const[e,d,c]of ears)for(let i=0;i<6;i++){r(e+d*i+x,h+12-i,1,i<3?4:i<5?3:2,c);if(i<3&&!back)r(e+d*i+x,h+13-i,1,1,C.pk);}
  if(race==='GOBLIN')for(const[e,d,c]of ears)for(let i=0;i<9;i++){r(e+d*i+x,h+9-(i>>1),1,Math.max(1,6-(i>>1)-(i>5)),c);if(i<5&&!back)r(e+d*i+x,h+11-(i>>1),1,2,C.pk);}
  if(race==='ORC'){for(const[e,d]of ears){r(e+x,h+10,1,4,sk);r(e+d+x,h+9,1,3,sk);}if(!back)for(const e of[[-3,3],[0,6],[8]][vw]){r(e+x,h+15,2,3,C.c0);r(e+x+(e<0?0:1),h+14,1,1,C.white);}}
  if(race==='DEMON')for(const[e,d]of[[-7,-1],[6,1]]){r(e+x,h-2,3,4,C.b0);r(e+d+x,h-4,3,3,C.b0);r(e+d*3+x,h-6,2,3,C.b1);r(e+d*3+x+(d>0?1:0),h-8,1,2,C.c1);r(e+x+1,h-1,1,2,C.b2);}
  if(race==='DWARF'&&!back){const x=(run?3:0)+[0,2,6][vw];if(!lk.sex){const[,,bh,bd]=hair.tones;for(let i=0;i<13;i++){const n=i<7?17-i:17-i*1.5|0;if(n<1)continue;r(-(n>>1)+x,h+17+i,n,1,i>9?bd:hc);r(-(n>>1)+x,h+17+i,2,1,bh);r((n>>1)-1+x,h+17+i,2,1,hd);if(i>2&&i%3===0)for(let q=-4;q<5;q+=4)r(q+x,h+17+i,1,2,bd);}
      r(-5+x,h+16,4,2,hc);r(2+x,h+16,4,2,hd);r(-1+x,h+17,3,1,C.r0);}
    else for(const e of vw===2?[-13]:[-11,10]){for(let i=0;i<12;i++)r(e+x,h+12+i,2,1,i%4<2?hc:hd);r(e+x,h+24,2,2,C.au1);}}
  if(back&&race==='DEMON')tail();
  if(RSTAT[race].short){ /* stout folk: drop leg rows and lower everything above */
    const k=RSTAT[race].short,squat=[...m].map(([p,c])=>[...p.split(',').map(Number),c]);m.clear();
    for(const[a,b,c]of squat){if(b>=-6-k&&b<-6)continue;m.set(a+','+(b<-6-k?b+k:b),c);}}
  if(run||anim==='atk'){const cells=[...m];m.clear();for(const[p,c]of cells){let[a,b]=p.split(',').map(Number);
    if(b<-13){const w=Math.min(1,(-13-b)/20);a+=Math.round((run?4:ATK_LEAN[f])*w);if(anim==='atk')b+=ATK_CROUCH[f];}m.set(a+','+b,c);}}
  const tint=hair.tint,isHair=hair.set;
  const out=new Set();sp=[];for(const[p,c]of m){const[a,b]=p.split(',').map(Number);sp.push(a,b,c);for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]]){const q=(a+i)+','+(b+j);if(!m.has(q))out.add(q);}}
  for(const p of out){const[a,b]=p.split(',').map(Number);
    const near=[[1,0],[-1,0],[0,1],[0,-1]].map(([i,j])=>m.get((a+i)+','+(b+j))).filter(c=>c!==undefined);
    sp.push(a,b,near.every(c=>isHair.has(c))?tint:C.ink);}models.set(key,sp);return sp;
}
const paint=(sp,x,y,flip)=>{for(let i=0;i<sp.length;i+=3){const X=x+(flip?-sp[i]:sp[i]),Y=y+sp[i+1];if(X>=0&&X<480&&Y>=0&&Y<270)F.d[Y*480+X]=sp[i+2];}};
person=function(lk,x,y,dir,moving,t=0,run){
  x=Math.round(x);y=Math.round(y);const T=uiT+(t||0),V=dir>=10?VIEW[dir-10]:null,flip=V?V[1]:dir&1;
  const anim=moving?run?'run':'walk':T%3.4<.14?'blink':'idle',f=moving?Math.floor(T*(run?28:20))%16:anim==='idle'&&Math.sin(T*2.4)>.2?1:0;
  const air=run&&moving?Math.round(Math.max(0,Math.sin((f%8-1)/6*Math.PI))*3):0; /* suspension frames */
  shadow(F.d,480,x+1,y,(moving&&!run&&f%8===0?15:14)-air*2,5-(air>1?1:0));
  if(run&&moving)for(let i=1;i<4;i++){const q=(T*3+i/3)%1;F.disc(x+(V?-Math.round(Math.cos((dir-10)*Math.PI/4)):flip?1:-1)*Math.round(6+q*16),y-Math.round(q*6)+((V?dir>=15:dir&2)?6:-2),Math.round(3-q*2),C.w2);}
  paint(V?model(lk,0,anim,f,V[0]):model(lk,dir>>1&1,anim,f),x,y-air,flip);
};
bakeTiles=function(){
  const st=[0x5d5142,0x857459,0xa8946c,0xc3ae7e,0xd9c693].map(rgb),lf=[0x1f3a22,0x36592b,0x527a31,0x74993a,0x9dba4c].map(rgb),road=[],grass=[],tuft=[];
  for(let n=0;n<6;n++){const R_=new Uint8Array(512).fill(CLEAR),G=new Uint8Array(512).fill(CLEAR);
    for(let y=0;y<16;y++){const half=y<8?(y+1)*2:(16-y)*2;for(let x=16-half;x<16+half;x++){
      const u=(x/2+y)|0,v=(y-x/2+16)|0,split=5+n,cu=u<split?u:u-split,cv=(v+(u<split?0:5))%11,id=(u<split?0:1)+((v+(u<split?0:5))/11|0)*2,e=hs(x+n*37,y);
      R_[y*32+x]=cu===0||cv===0?(e<300?lf[2]:st[0]):cu===1||cv===1?st[4]:cu===split-1||cv===10?st[1]:e<50?st[1]:st[2+(hs(id,n)&1)];
      G[y*32+x]=lf[hs((x+n*40)>>2,y>>1)<500?1:2];}}
    for(let k=0;k<22;k++){const x=6+hs(n,k)%20,y=4+hs(k,n)%9,c=2+hs(k,n+3)%3;for(const[a,b,q]of[[0,0,c],[1,0,c],[1,-1,c],[-1,1,1],[2,-1,c>2?4:c]])if(G[(y+b)*32+x+a]!==CLEAR)G[(y+b)*32+x+a]=lf[q];}
    if(n%3===0){let x=12,y=5;for(let k=0;k<6;k++){R_[y*32+x]=st[0];x+=1+(k&1);y+=hs(k,n)&1;}}
    road.push(R_);grass.push(G);}
  const leaf=(t,x,y,dx,dy,len,w,c)=>{for(let k=0;k<len;k++){const q=k/(len-1),cx=Math.round(x+dx*q*len),cy=Math.round(y+dy*q*len+q*q*3),r=Math.round(Math.sin(q*3.14)*w);
    for(let i=-r-1;i<=r+1;i++){const X=cx+i,Y=cy;if(X>=0&&X<24&&Y>=0&&Y<22)t[Y*24+X]=Math.abs(i)>r?lf[0]:lf[i<0?Math.min(4,c+1):i===0?4:c];}}};
  for(let f=0;f<16;f++){const t=new Uint8Array(528).fill(CLEAR),sw=Math.sin((f<8?f:(f&3)*2)*.785)*.12,kind=f<8?0:f<12?1:2;
    if(kind===0)for(const[x,d,len,w]of[[6,-.45,11,2],[18,.45,11,2],[9,-.2,16,2],[15,.25,15,2],[12,0,19,3]])leaf(t,x,21,d+sw,-1,len,w,2);
    else if(kind===1)for(const d of[-1.4,-.8,-.3,.3,.8,1.4])leaf(t,12,19,d*.75+sw,-.75,11,3,d<0?3:2);
    else{for(let k=0;k<26;k++){const a=hs(k,1)%360/57,q=hs(1,k)%8;leaf(t,Math.round(12+Math.cos(a)*q+sw*8),Math.round(14+Math.sin(a)*q*.6),Math.cos(a)*.6,-.5,6,2,1+(Math.sin(a)<0?2:1));}
      for(const[a,b]of[[7,9],[15,7],[12,13]]){t[b*24+a]=C.white;t[b*24+a+1]=C.au1;t[(b+1)*24+a]=C.au1;}}
    tuft.push(t);}
  tiles={road,grass,tuft};
};
/* isometric wilds: same tiles as the town, chibi hero with drawn weapon, skill effects on top */
const oldWild=toWild;
toWild=function(){oldWild();if(!tiles)bakeTiles();field=layer(480,270,C.g2);
  for(let j=-1;j<36;j++)for(let i=-1;i<16;i++){const x=i*32+(j&1)*16,y=j*8,path=Math.abs(y-150-Math.sin(x*.018)*34)<26,sp=(path?tiles.road:tiles.grass)[hs(i,j)%6];
    for(let b=0;b<16;b++)for(let a=0;a<32;a++)if(sp[b*32+a]!==CLEAR)field.set(x+a,y+b,sp[b*32+a]);
    if(!path&&hs(j,i)%5===0){const t=tiles.tuft[hs(i,j+9)%16];shadow(field.d,480,x+16,y+12,11,4);for(let b=0;b<22;b++)for(let a=0;a<24;a++)if(t[b*24+a]!==CLEAR)field.set(x+a+4,y+b-9,t[b*24+a]);}}};
const oldHero=hero2d;
hero2d=function(race,job,held){
  if(screen!=='new'||wild)return oldHero(race,job,held);
  const stageView=held!==undefined&&held!==false,cx=OX+(stageView?60:56),fy=stageView?196:206,sp=model(look,face>>1&1,Math.sin(uiT*2.4)>.3?'idle':'still',Math.sin(uiT*2.4)>.3?1:0);
  if(stageView&&KINDS.includes(held)){const c=uiT%2.2;rig(look,held,cx,fy,{p:c<1.1?c/1.1:-1,flip:!!(face&1),back:face>>1===1,s:2,clip:[7,46,159,212]});return;}
  for(let i=0;i<sp.length;i+=3)F.rect(cx+(face&1?-sp[i]:sp[i])*(stageView?2:3),fy+sp[i+1]*(stageView?2:3),stageView?2:3,stageView?2:3,sp[i+2]);
};
/* ---------- weapons: 2D character maps, baked at startup ----------
   1234 metal, abcd wood, pqrs trim, wxyz leather, efgh gem (dark to specular) */
const WMAP={
SWORD:{g:[5,21],m:`
.....4
....432
....432
...43122
...43122
...43122
...43122
...44122
...44122
...43122
...43122
...43122
...43122
...43122
...43122
...43122
.s.43122.s
sssrrhfrrqq
.qqpqgeqpp
....yzx
....xyw
....yzx
....xyw
....yzx
....rsq
...qrsqp
....pqp`},
KATANA:{g:[4,22],m:`
.......4
......43
......42
.....431
.....431
.....42
....431
....431
....431
....42
...431
...431
...431
...431
...431
...431
...431
...431
..srrrq
..qqppp
...yzx
...xsw
...yzx
...xsw
...yzx
...xsw
...qrp`},
DAGGER:{g:[3,11],m:`
...4
..432
..43122
..431
..43122
..431
..43122
..431
.s43122q
sqrrhrrqp
..yzx
..xyw
..yzx
..rsq
...p`},
AXE:{g:[3,23],m:`
...s
..dcb.....44
..dcb...44332
..rsq12233322
..rsq122333222
..rsq1223332221
..rsq1223332221
..rsq122333222
..rsq12233322
..dcb...44332
..dcb.....44
..dcb
..dab
..dcb
..dcb
..dcb
..dcb
..dab
..dcb
..dcb
..yzx
..xyw
..yzx
..xyw
..yzx
..xyw
..rsq`},
HAMMER:{g:[7,22],m:`
..444444444444
.43333333333322
.4sr22333322rq2
.4sr23333322rq2
.4sr22232222rq1
.4sr22222221rq1
.4sr21222211qp1
.42111111111111
..111111111111
......rsq
......dcb
......dcb
......dab
......dcb
......dcb
......dcb
......dab
......dcb
......dcb
......yzx
......xyw
......yzx
......xyw
......yzx
.....qrsqp`},
SPEAR:{g:[3,20],m:`
...4
..432
..432
.43122
.43122
.43122
..432
..431
.srrrq
..fhg
.efgfe
..dcb
..dcb
..dab
..dcb
..dcb
..dcb
..dab
..yzx
..xyw
..yzx
..xyw
..dcb
..dcb
..dab
..dcb
..dcb
..rsq
...3`},
CROSSBOW:{g:[8,23],m:`
.......444
..444443333444443
.433322rsq2233332
.2.....dcb.....2
.......dcb
.......dcb
.......dcb
.......dcb
.......dcb
.......dcb
.......dcb
......rssq
......dcb
......dcb
......dcbrq
......dcb.q
......dcb
......dcb
.....ddcbb
.....dccbb
.....yzzxx
.....xyyww
.....yzzxx
.....dccbb
.....dcbba
......aaa`},
STAFF:{g:[5,20],m:`
.....h
....ghg
.s.fghgf.s
.r.efggfe.r
.rq.effe.qp
..rq.ee.qp
...rqrrqp
....rsqp
.....dcb
.....dcb
....dcab
....dcb
....dcb
.....dcb
.....dab
.....dcb
....dcb
....dcb
.....yzx
.....xyw
.....yzx
.....xyw
.....dcb
.....dab
.....dcb
....dcb
....rsq
.....p`},
SCYTHE:{g:[3,21],m:`
..44444444
..dcb3333333444
..rsq22222233334
..rsq.1112222333
..dcb.....11122233
..dcb........111223
..dcb..........11223
..dcb............1123
..dcb.............112
..dcb..............12
..dab...............1
..dcb
..dcb
.yzdcb
.xywzx
..dcb
..dcb
..dab
..dcb
..yzx
..xyw
..yzx
..xyw
..dcb
..dab
..dcb
..rsq`},
WHIP:{g:[2,5],m:`
.rsq
rsqpp
.yzx
.xyw
.yzx
.xyw
.yzx
.xyw
.rsq
qrsqp
.pqp`},
GAUNTLET:{g:[5,8],m:`
.44.44.44
4332432432
4322322322
.rssrrrqqp
4333322221
43sh322221
43fe222211
.322222111
.rssrrrqqp
..yzzzyxx
..xyyyxww
..yzzzyxx
..xxxxwww`}};
/* upper bow limb; the lower one is its mirror */
const BOWTOP=`
sr
.sq
..dc
..dcb
...dcb
....dcb
....dcb
.....dcb
.....dcb
.....dcb
.....dcb
.....rsq
.....yzx
.....xyw`,
ARROW=`
rs................3
.qr...............443
ddccccccccccccccrr4444
.qr...............221
rq................2`,
LIMB=`
.CC
CCBA
BBAA
.AA`,
HAND=`
.SSS
SSSSD
SSDDD
.DDD`,
FLASH=`
...4
...4
..444
4444444
..444
...4
...4`,
LASH=`
.dc
dcba
cbaa
.aa`,
LASHTIP=`
rq
qp`;
const hexes=t=>t.split(' ').map(h=>rgb(parseInt(h,16)));
const TIER=[{m:'4a3a34 7c665a a89080 dcc8b0',p:'4a2c1c 7a4c2c a8743c dcac60',e:'34404a 506470 78909c b4c8d0',d:'2e1c14 523420 7a5232 a87a4c'},
 {m:'34405c 66789c a0b4d0 f0f8ff',p:'6a4810 b08020 e4b838 fff090',e:'701c2c b03040 e86060 ffc0b0',d:'3c2214 643c22 93603a c49060'},
 {m:'7c4a10 c88c1c f8cc40 fffcd0',p:'68181c a42c2c dc5840 ffa880',e:'084c50 109890 3ee0d0 d0fff8',d:'401c20 6c3030 9c5440 d08c64'},
 {m:'2c1c60 5a48a8 8c90f0 e8f8ff',p:'14505c 20949c 50dcd0 d8fff4',e:'5c1060 a428a0 f060d8 ffd0f8',d:'181430 2c2850 48447c 7870ac'}];
const outlineOf=c=>{const q=LUT[c],f=.42;return rgb((Math.round((q&255)*f)<<16)|(Math.round((q>>8&255)*f)<<8)|Math.round((q>>16&255)*f+14));};
function colours(q){const t=TIER[q],o={};const put=(l,list)=>[...l].forEach((ch,i)=>o[ch]=list[i]);
  put('1234',hexes(t.m));put('pqrs',hexes(t.p));put('efgh',hexes(t.e));put('abcd',hexes(t.d));put('wxyz',hexes('24140e 45281a 6c4426 9a6a3c'));return o;}
const rows=m=>m.replace(/^\n/,'').split('\n');
const pixels=(m,col,ox=0,oy=0,out=new Map())=>{rows(m).forEach((line,y)=>[...line].forEach((ch,x)=>{if(ch!=='.')out.set((x+ox)+','+(y+oy),col[ch]);}));return out;};
const inkCache=new Map(),ink=c=>{let v=inkCache.get(c);if(v===undefined){v=outlineOf(c);inkCache.set(c,v);}return v;};
/* pixel map -> flat [dx,dy,colour] list with a tinted 1px outline, relative to (gx,gy) */
function outlined(map,gx=0,gy=0){const out=[],edge=new Map();
  for(const[p,c]of map){const[x,y]=p.split(',').map(Number);out.push(x-gx,y-gy,c);for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]]){const q=(x+i)+','+(y+j);if(!map.has(q))edge.set(q,ink(c));}}
  for(const[p,c]of edge){const[x,y]=p.split(',').map(Number);out.push(x-gx,y-gy,c);}return out;}
/* nearest-neighbour turn about the grip, clockwise from upright */
function turned(map,[gx,gy],deg){const a=deg*Math.PI/180,co=Math.cos(a),si=Math.sin(a),out=new Map();
  for(let y=-34;y<=34;y++)for(let x=-34;x<=34;x++){const c=map.get(Math.round(gx+co*x+si*y)+','+Math.round(gy-si*x+co*y));if(c!==undefined)out.set(x+','+y,c);}
  return outlined(out);}
const line=(map,x0,y0,x1,y1,c)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++)map.set(Math.round(x0+(x1-x0)*i/n)+','+Math.round(y0+(y1-y0)*i/n),c);};
/* bow at pull 0..3: limbs bend back, string tightens, arrow rides the nock */
function bowMap(q,step,nocked){const col=colours(q),top=rows(BOWTOP),all=[...top,...top.slice().reverse()],map=new Map(),mid=(all.length-1)/2,pull=step*3;
  const bend=y=>-Math.round(step*1.4*((y-mid)/mid)**2);
  const tipY=all.length-1,sx=bend(0),nx=sx-pull,my=Math.round(mid);
  line(map,sx,0,nx,my,step===3?rgb(0xffffff):rgb(0xd8d0c0));line(map,nx,my,sx,tipY,step===3?rgb(0xffffff):rgb(0xd8d0c0));
  all.forEach((l,y)=>[...l].forEach((ch,x)=>{if(ch!=='.')map.set((x+bend(y))+','+y,col[ch]);}));
  if(nocked)pixels(ARROW,col,nx,my-2,map);
  return{map,grip:[6,my],nock:[nx-6,0]};}
const art2={};
function crossMap(q,loaded){const col=colours(q),map=pixels(WMAP.CROSSBOW.m,col),y=loaded?10:3,st=rgb(0xd8d0c0);
  line(map,1,3,8,y,st);line(map,15,3,8,y,st);if(loaded){line(map,8,0,8,10,col.c);pixels('.4\n434\n.2',col,7,-3,map);}return map;}
const baseMap=(k,q)=>k==='BOW'?bowMap(q,0,false).map:k==='CROSSBOW'?crossMap(q,true):pixels(WMAP[k].m,colours(q));
/* icons (bag, tier list): the same art centred on a 32x32 offscreen sheet, outline included */
weapon=function(k,q){const id=k+q;if(art2[id])return art2[id];const B=layer(32,32),list=outlined(baseMap(k,q));
  let x0=99,y0=99,x1=-99,y1=-99;for(let i=0;i<list.length;i+=3){x0=Math.min(x0,list[i]);x1=Math.max(x1,list[i]);y0=Math.min(y0,list[i+1]);y1=Math.max(y1,list[i+1]);}
  const ox=(31-x0-x1)>>1,oy=(31-y0-y1)>>1;for(let i=0;i<list.length;i+=3)B.set(list[i]+ox,list[i+1]+oy,list[i+2]);
  if(q===3)for(const[x,y]of[[2,2],[24,22]])for(const[p,c]of pixels(FLASH,{4:rgb(0xd8fff4)})){const[a,b]=p.split(',').map(Number);B.set(x+a,y+b,c);}
  return art2[id]=B;};
sprite=function(k,q,X,Y){const B=weapon(k,q);
  for(let y=0;y<32;y++)for(let x=0;x<32;x++)if(B.get(x,y)!==CLEAR)F.rect(X+x*2+4,Y+y*2+4,2,2,C.pa3);
  for(let y=0;y<32;y++)for(let x=0;x<32;x++){const c=B.get(x,y);if(c!==CLEAR)F.rect(X+x*2,Y+y*2,2,2,c);}};

/* in-hand frames: every 15 degrees, baked now for the starter tier */
const HELD={};
for(const k of Object.keys(WMAP)){const map=baseMap(k,0),g=WMAP[k].g;HELD[k]=Array.from({length:24},(_,i)=>turned(map,g,i*15));}
const BOWS=[0,1,2,3].map(i=>{const b=bowMap(0,i,true);return{sp:outlined(b.map,...b.grip),nock:b.nock};});
const BOWREL=(()=>{const b=bowMap(0,0,false);return outlined(b.map,...b.grip);})();
const XBOW=[true,false].map(l=>turned(crossMap(0,l),WMAP.CROSSBOW.g,90));
const FLYING=outlined(pixels(ARROW,colours(0)),11,2);
const GLINT=outlined(pixels(FLASH,{4:rgb(0xffffff)}),3,3);
const LASHSP=outlined(pixels(LASH,colours(0)),2,2),TIPSP=outlined(pixels(LASHTIP,colours(1)),1,1);
/* smear arcs, three phases each, baked once */
function smear(from,to,cols){const c=hexes(cols);return[0,1,2].map(ph=>{const out=[],head=ph?to:from+(to-from)*.6,tail=ph===2?from+(to-from)*.55:from;
  for(let y=-30;y<=30;y++)for(let x=-30;x<=30;x++){const r=Math.hypot(x,y);if(r<12||r>29)continue;let a=Math.atan2(x,-y)*180/Math.PI;while(a<from)a+=360;
    if(a<tail||a>head)continue;const f=(a-tail)/(head-tail),d=29-r;if(d>f*13||(ph===2&&(x+y)&1))continue;out.push(x,y,d<2?c[0]:d<f*6?c[1]:c[2]);}
  return out;});}
const SMEAR={SWORD:smear(-70,110,'ffffff fff0a8 e4a838'),KATANA:smear(-40,105,'ffffff b8fff0 38a8b8'),AXE:smear(-60,125,'ffffff ffd080 c04830'),
  HAMMER:smear(-60,125,'ffffff ffe0a0 a87848'),SCYTHE:smear(-90,165,'ffffff c0b0ff 5a48a8'),DAGGER:smear(60,115,'ffffff d0e8ff 66789c')};

/* attack keys: [until, angle, hand x, hand y, smear phase (-1 none), behind body] from the feet, facing right */
const REST={SWORD:[35,12,-19],KATANA:[125,9,-18],DAGGER:[55,11,-18],AXE:[25,11,-18],HAMMER:[20,11,-18],SPEAR:[10,12,-20],
  BOW:[0,12,-22],CROSSBOW:[0,8,-20],STAFF:[5,13,-20],SCYTHE:[-5,12,-20],WHIP:[150,11,-19],GAUNTLET:[90,11,-20]};
const SWING={
 SWORD:[[.1,0,10,-24],[.2,-30,7,-30],[.3,-60,3,-35,-1,1],[.42,-90,-1,-37,-1,1],[.5,15,9,-35,0],[.58,105,15,-24,1],[.72,150,13,-15,2],[1,130,12,-16]],
 KATANA:[[.1,-105,1,-19,-1,1],[.2,-120,-3,-18,-1,1],[.3,-135,-6,-18,-1,1],[.42,-135,-8,-18,-1,1],[.5,45,9,-23,0],[.58,105,16,-26,1],[.72,105,17,-26,2],[1,120,13,-20]],
 AXE:[[.1,0,10,-26],[.2,-30,6,-34],[.3,-60,1,-39,-1,1],[.42,-75,-2,-40,-1,1],[.5,30,10,-36,0],[.58,120,15,-19,1],[.75,135,14,-14,2],[1,80,12,-18]],
 HAMMER:[[.1,-15,8,-28],[.2,-45,4,-35],[.3,-75,0,-39,-1,1],[.42,-90,-2,-39,-1,1],[.5,30,10,-36,0],[.58,120,15,-18,1],[.8,135,14,-14,2],[1,60,12,-18]],
 SCYTHE:[[.1,-45,8,-24],[.2,-75,3,-26,-1,1],[.3,-105,-2,-26,-1,1],[.42,-120,-4,-26,-1,1],[.5,15,8,-28,0],[.6,120,14,-23,1],[.75,165,6,-19,2],[1,75,9,-20]],
 SPEAR:[[.14,90,6,-23],[.28,90,0,-23],[.42,90,-6,-23],[.5,90,12,-23],[.62,90,20,-23],[.75,90,18,-23],[1,45,13,-21]],
 STAFF:[[.15,-5,13,-26],[.3,-15,12,-31],[.48,-25,11,-34],[.58,45,16,-27],[.8,60,17,-26],[1,15,13,-21]],
 WHIP:[[.12,-30,8,-30],[.25,-60,3,-34,-1,1],[.42,-90,0,-34,-1,1],[.52,45,11,-31],[.65,90,16,-27],[.8,105,16,-25],[1,150,11,-19]],
 DAGGER:[[.2,60,3,-23],[.34,45,1,-24],[.42,90,19,-24,1],[.54,90,6,-22],[.66,90,18,-20,1],[.8,75,13,-20],[1,55,11,-18]],
 GAUNTLET:[[.18,90,4,-24],[.3,90,20,-26],[.42,90,5,-22],[.54,90,21,-22],[.66,90,5,-24],[.78,90,20,-24],[1,90,11,-20]]};
const deg24=a=>mod(Math.round(a/15),24);
const armCache=new Map();
function armSprite(lk,sx,sy,hx,hy){const[sk,sd]=skinOf(lk).map(n=>C[n]),[td,tc,tl]=CLOTH[lk.tcol],key=[sk,tc,sx,sy,hx,hy].join();let sp=armCache.get(key);if(sp)return sp;
  const col={A:td,B:tc,C:tl,S:sk,D:sd},map=new Map(),bare=lk.top2===6;
  for(let i=0;i<=8;i++){const t=i/8;pixels(LIMB,bare||i>5&&lk.top2===0?{A:sd,B:sk,C:sk}:col,Math.round(sx+(hx-sx)*t)-2,Math.round(sy+(hy-sy)*t)-2,map);}
  pixels(HAND,col,hx-2,hy-2,map);sp=outlined(map);armCache.set(key,sp);return sp;}
/* one call draws hero + weapon, layered by facing; s = pixel size, clip = [x0,y0,x1,y1] */
function rig(lk,held,X,Y,o){
  const{p=-1,flip=false,back=false,moving=false,s:z=1,clip=[0,0,W,H],skill=0,oct}=o,T=uiT,k=flip?-1:1;
  const anim=moving?'run':p<0&&T%3.4<.14?'blink':'idle',f=moving?Math.floor(T*28)%16:anim==='idle'&&Math.sin(T*2.4)>.2?1:0;
  const bob=moving?-Math.round(Math.abs(Math.cos(f/16*6.283))*3):f===1&&anim==='idle'?1:0,lean=moving?3:0,short=RSTAT[lk.race]?RSTAT[lk.race].short:0;
  const put=(sp,dx,dy,mirror=flip)=>{for(let i=0;i<sp.length;i+=3){const a=X+((mirror?-(dx+sp[i]):dx+sp[i]))*z,b=Y+(dy+sp[i+1])*z;if(a>=clip[0]&&a+z<=clip[2]&&b>=clip[1]&&b+z<=clip[3])F.rect(a,b,z,z,sp[i+2]);}};
  let[ang,hx,hy]=REST[held],phase=-1,behind=0,idx=-1;
  if(p>=0){const keys=SWING[held];if(keys){idx=keys.findIndex(q=>p<q[0]);if(idx<0)idx=keys.length-1;[,ang,hx,hy,phase=-1,behind=0]=keys[idx];
    const[t0,a0,x0,y0]=idx?keys[idx-1]:[0,...REST[held]],u=Math.max(0,Math.min(1,(p-t0)/(keys[idx][0]-t0))),e=u*u*(3-2*u);
    ang=a0+(ang-a0)*e;hx=Math.round(x0+(hx-x0)*e);hy=Math.round(y0+(hy-y0)*e);}}
  const af=p>=0&&!moving&&z===1?atkFrame(p):-1,al=af<0?0:ATK_LEAN[af];
  const drop=bob+short+(af<0?0:ATK_CROUCH[af]);hx+=lean+al;hy+=drop;
  const shoulder=[7+lean+al,-24+drop];
  const twin=held==='DAGGER'||held==='GAUNTLET';
  const offHand=()=>{if(!twin)return;let a=held==='DAGGER'?165:90,x=-10+lean,y=-16+drop;
    if(p>=.54&&p<.66){a=held==='DAGGER'?110:90;x=15;y=-19+drop;}
    put(armSprite(lk,-7+lean,-24+drop,x,y),0,0);put(HELD[held][deg24(a)],x,y);};
  const weaponArm=()=>{
    if(held==='BOW'){const step=p<0?0:p<.12?0:p<.24?1:p<.36?2:p<.5?3:-1,recoil=p>=.5&&p<.62?-1:0,bx=13+lean+recoil,by=-23+drop;
      const nock=step>=0?BOWS[step].nock:[-6,0],pullX=p<0?-9+lean:bx+nock[0],pullY=p<0?-17+drop:by;
      put(armSprite(lk,6+lean,-24+drop,bx,by),0,0);
      if(p<0||step<0)put(BOWREL,bx,by);else put(BOWS[step].sp,bx,by);
      put(armSprite(lk,-6+lean,-23+drop,pullX,pullY),0,0);return;}
    if(held==='CROSSBOW'){const recoil=p>=.5&&p<.62?-3:0,cx=9+lean+recoil,cy=-22+drop,loaded=p<.5||p>=.85;
      put(XBOW[loaded?0:1],cx,cy);put(armSprite(lk,shoulder[0],shoulder[1],cx,cy+2),0,0);
      const reach=p>=.62&&p<.85?[cx+6+Math.round((p-.62)*-26),cy-2]:[cx+9,cy+2];put(armSprite(lk,-6+lean,-23+drop,...reach),0,0);return;}
    put(HELD[held][deg24(ang)],hx,hy);
    if(held!=='GAUNTLET')put(armSprite(lk,shoulder[0],shoulder[1],hx,hy),0,0);else put(armSprite(lk,shoulder[0],shoulder[1],hx-4,hy),0,0);};
  const effects=()=>{
    if(p<0)return;
    if(!skill&&SMEAR[held]&&phase>=0)put(SMEAR[held][Math.min(2,phase)],held==='DAGGER'?0:5+lean,held==='DAGGER'?hy:-26+drop);
    if(!skill&&(held==='BOW'||held==='CROSSBOW')&&p>=.5&&p<.85){const q=(p-.5)/.35,ax=24+Math.round(q*130),ay=(held==='BOW'?-23:-22)+drop;
      const trail=hexes('ffffff fff0a8 e4a838');for(let i=0;i<22;i++){if(i>9&&i%2)continue;const t=[-11-i,0,trail[i<7?0:i<15?1:2]];put(t,ax,ay);if(i<9){put(t,ax,ay-2);put(t,ax-3,ay+2);}}
      put(FLYING,ax,ay);}
    if(held==='SPEAR'&&p>=.5&&p<.75)for(const d of[-5,5]){const t=hexes('b4c8d0');for(let i=0;i<14;i+=2)put([i,0,t[0]],hx+4,hy+d);}
    const a=ang*Math.PI/180,tip=d=>[hx+Math.round(Math.sin(a)*d),hy-Math.round(Math.cos(a)*d)];
    if(held==='DAGGER'){if((p>=.34&&p<.42)||(p>=.6&&p<.66))put(GLINT,...tip(11));if(p>=.54&&p<.62)put(GLINT,27,-19+drop);}
    if((held==='SWORD'||held==='KATANA')&&p>=.3&&p<.42)put(GLINT,...tip(17));
    if(held==='STAFF'&&p>=.3&&p<.6)put(GLINT,...tip(19));
    if(held==='GAUNTLET'&&((p>=.18&&p<.24)||(p>=.42&&p<.48)||(p>=.66&&p<.72)))put(GLINT,27,hy);
    if(held==='WHIP'&&p>=.42&&p<.85){const len=Math.min(1,(p-.42)/.16)*46,[x0,y0]=tip(7);
      for(let i=0;i<=len;i+=2){const x=x0+i,y=y0+Math.round(Math.sin(i*.16-p*22)*(1-i/50)*8+i*.12);put(LASHSP,x,y);if(i+2>len){put(TIPSP,x+3,y);if(len>=46&&p<.7)put(GLINT,x+5,y);}}}
    if(held==='WHIP'&&p<.42){const[x0,y0]=tip(7);for(let i=0;i<22;i+=2)put(LASHSP,x0-i,y0+Math.round(Math.sin(i*.3)*4+i*.5));}};
  const body=()=>{person({...lk,armed:held==='GAUNTLET'&&p<0?0:1},X,Y,oct&&p<0?oct:(back?2:0)+(flip?1:0),moving,0,moving);};
  const bodyScaled=()=>{const sp=model({...lk,armed:1},back?1:0,anim,f);put(sp,0,0);};
  const strikeBody=()=>{shadow(F.d,480,X+k*Math.round(al/2),Y,14+Math.abs(al),5);const V=oct&&VIEW[oct-10];paint(model({...lk,armed:1},back?1:0,'atk',af,V?V[0]:undefined),X,Y,V?V[1]:flip);};
  const draw=z!==1?bodyScaled:af>=0?strikeBody:body;
  /* weapon's floor shadow: flattened onto the ground plane, each pixel shaded once */
  if(z===1&&HELD[held]&&held!=='BOW'&&held!=='CROSSBOW'){const sp=HELD[held][deg24(ang)],seen=new Set();
    for(let i=0;i<sp.length;i+=3){const a=X+k*(hx+sp[i]),b=Y+2-Math.round((hy+sp[i+1])*.15);if((a+b)&1||seen.has(b*W+a))continue;seen.add(b*W+a);shadeAt(a,b);}}
  if(back){const through=p>=.54&&p<.66;effects();weaponArm();if(through)offHand();draw();if(!through)offHand();}
  else if(behind){if(twin)offHand();weaponArm();draw();effects();}
  else{draw();offHand();weaponArm();effects();}
}
fighter=function(){
  const w=wild,held=KINDS[arm],p=w.atk>0?Math.min(.999,1-w.atk/.7):-1,X=Math.round(w.x),Y=Math.round(w.y);
  if(w.inv>.7&&Math.floor(uiT*16)%2)return;
  rig(look,held,X,Y,{p,flip:!!w.left,back:!!w.back,moving:!!w.moving,skill:w.sk,oct:w.oct});
  /* skill and spell effects from the effect engine (basic swings now use the baked arcs above) */
  if(p>=0&&(w.sk||held==='STAFF'||held==='HAMMER')){const save=[OX,OY,SC,face,uiT,fx,skill],under=F.d.slice();face=0;skill=w.sk;uiT=3.6*9+2.4+p*1.2;SC=1;OX=200;OY=100;oldHero('HUMAN',false,held);const got=fx;F.d.set(under);[OX,OY,SC,face,uiT,fx,skill]=save;
    for(const[a,b,wd,ht,c]of got)F.rect(w.left?X-(a-20)-wd:X+a-20,Y+b-62,wd,ht,c);}
};
