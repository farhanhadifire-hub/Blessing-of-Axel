'use strict';
/* roaming beasts in the fields and forests round Hearthgate, and their field-guide pages */
const ROAM={slime:['FIELDS',14],bat:['FOREST EDGES',10],goblin:['DEEP FOREST',8]};
let dens=null,denCity=null,denT=0;
function findDens(){
  const c=city_,s=hero_,seen=new Set(),q=[[s.x|0,s.y|0]],found={slime:[],bat:[],goblin:[]};
  seen.add(q[0][1]*N+q[0][0]);
  for(let h=0;h<q.length&&h<400000;h++){const[x,y]=q[h];
    for(const[a,b]of[[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){const i=b*N+a;
      if(a>6&&b>6&&a<N-6&&b<N-6&&!seen.has(i)&&canGo(x+.5,y+.5,a+.5,b+.5)){seen.add(i);q.push([a,b]);}}
    if(x>c.ox-9&&x<c.ox+CITY+8&&y>c.oy-9&&y<c.oy+CITY+8)continue; /* inside Hearthgate */
    if(c.g[y*N+x]!==0||c.bio[y*N+x])continue;
    let trees=0,town=false;
    for(let v=-5;v<=5&&!town;v++)for(let u=-5;u<=5;u++){const j=(y+v)*N+x+u;if(c.own[j]>=0||c.g[j]===1){town=true;break;}if(c.tr[j])trees++;}
    if(town)continue;
    const k=trees>=9?'goblin':trees>=2?'bat':'slime',list=found[k];
    if(list.length<ROAM[k][1]&&list.every(([p,r])=>Math.hypot(p-x,r-y)>9))list.push([x,y]);
    if(Object.keys(ROAM).every(k=>found[k].length>=ROAM[k][1]))break;}
  let id=2000;
  return Object.entries(found).flatMap(([k,l])=>l.map(([x,y])=>({x:x+.5,y:y+.5,hx:x+.5,hy:y+.5,i:id++,k})));}
const beastStep=stepBandits;
stepBandits=function(dt){
  if(denCity!==city_){denCity=city_;dens=findDens();city_.bandits.push(...dens);}
  if((denT+=dt)>60){denT=0;for(const d of dens)if(!city_.bandits.includes(d)&&Math.hypot(d.hx-hero_.x,d.hy-hero_.y)>30){Object.assign(d,{x:d.hx,y:d.hy,chase:false});city_.bandits.push(d);}}
  beastStep(dt);};
function roamer(n,x,y){const t=uiT*5+n.i,air=n.k==='bat'?20+Math.sin(t)*5|0:n.k==='slime'?Math.max(0,Math.sin(t))*6|0:0;
  shadow(F.d,480,x+2,y,12,4);art(n.k,x-ART[n.k][0].length,y-ART[n.k].length*2-air,2,n.k==='bat'?(1-Math.cos(t*2))*.2:0,n.dx-n.dy<0);
  mid(n.chase?'!':n.k.toUpperCase(),x,y-ART[n.k].length*2-air-10,LIT[n.chase?3:1],1,INK);}

/* deeply ripped paper card with tape */
function rip(x,y,w,h,seed){
  const cut=(i,s)=>(hs(i/9|0,seed+s)%5)+Math.abs((i%8)-4)*(hs(i/8|0,s)&1)+(hs(i,seed*s)&1);
  const in_=(i,j)=>i>=cut(j,1)&&i<w-cut(j,2)&&j>=cut(i,3)&&j<h-cut(i,4);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(in_(i,j))F.set(x+i+3,y+j+3,C.b1);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(in_(i,j)){const edge=!in_(i-1,j)||!in_(i+1,j)||!in_(i,j-1)||!in_(i,j+1),near=!in_(i-3,j)||!in_(i+3,j)||!in_(i,j-3)||!in_(i,j+3);
    F.set(x+i,y+j,edge?C.b0:near?C.pa3:hs(x+i,y+j)%100<6?C.pa2:C.pa1);}
  for(const a of[x+2,x+w-18])for(let i=0;i<16;i++)for(let j=0;j<6;j++)if((i>0&&i<15)||j&1)F.set(a+i,y+j+1,(i+j)&1?C.p2:C.p3);}
const GUIDE=['slime','bat','goblin','bandit','fiend'];
const ABOUT={...BEAST,bandit:['TOWN SLUMS',3,['COWARDS IN PAIRS.','WATCH YOUR PURSE.']],fiend:['DEVILS REACH',4,['BORN OF EMBERS.','NOT FOR NEW HEROES.']]};
function entry(k,X){
  const[,threat,note_]=ABOUT[k],[hp,bite,,speed]=KIND[k];
  mid(k.toUpperCase(),X+104,33,C.r0,2,C.p2);
  rip(X+46,52,116,84,GUIDE.indexOf(k)+3);
  if(ART[k])art(k,X+104-ART[k][0].length*2,k==='slime'?78:k==='bat'?84:72,4,Math.max(0,Math.sin(uiT*4))*.5);
  else person(banditLook({i:900,k}),X+104,130,0,false,900);
  mid(ROAM[k]?'HEARTHGATE '+ROAM[k][0]:ABOUT[k][0],X+104,142,C.b0);
  [['HEALTH',hp,85],['BITE',bite,19],['SPEED',speed,60]].forEach(([name,v,max],i)=>{const y=156+i*12;text(name,X+14,y,C.p3);
    F.rect(X+62,y,102,8,C.b0);F.rect(X+63,y+1,Math.round(100*v/max),6,C.r1);text(''+v,X+172,y,C.b0);});
  text('THREAT',X+14,194,C.p3);for(let i=0;i<threat;i++)art('sword',X+62+i*20,190,2);
  note_.forEach((s,i)=>text(s,X+14,210+i*10,C.b0));}
function guidePages(page){
  GUIDE.slice(page*2,page*2+2).forEach((k,i)=>entry(k,26+i*218));
  if(page===2){mid('WHERE TO LOOK',348,40,C.r0);lines(['SLIMES: OPEN FIELDS.','BATS: AMONG THE TREES.','GOBLINS: THICK FOREST.','ALL OUTSIDE HEARTHGATE.'],262,80);}}
