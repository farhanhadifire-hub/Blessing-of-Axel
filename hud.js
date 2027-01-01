'use strict';
/* ---------- PART 5: touch HUD ---------- */
const coarse=matchMedia('(any-pointer: coarse)');let touched=false;
const hudOn=()=>SET.hud===1||(SET.hud===0&&(touched||coarse.matches));
const stick={on:false,id:null,ox:0,oy:0,x:0,y:0,mag:0,sprint:false,kx:0,ky:0},dash={t:0,cd:0,x:1,y:0},last_={x:1,y:0},held=new Map();
const RING=18,OUTER=1.25;
const ACT=[{k:'atk',x:-22,y:-22,r:14},{k:'dash',x:-52,y:-16,r:10},{k:'talk',x:-47,y:-43,r:10},{k:'race',x:-18,y:-53,r:10}];
const ICONS={atk:['.......ww','......www','.....www.','a...www..','aa.www...','.aawww...','..aaa....','.bbaaa...','bb...aa..'],
  dash:['.........','.y..w....','.yy..ww..','..yy..ww.','...yy..ww','..yy..ww.','.yy..ww..','.y..w....','.........'],
  use:['...ww....','...ww....','...ww.ww.','...wwwwww','ww.wwwwww','wwwwwwwww','.wwwwwwww','..wwwwww.','..wwwwww.'],
  talk:['.wwwwwww.','wwwwwwwww','ww.w.w.ww','wwwwwwwww','.wwwwwww.','..ww.....','.ww......','.........','.........'],
  race:['....y....','...yyy...','...yyy...','yyyywyyyy','.yywwwyy.','..yywyy..','..yyyyy..','.yy...yy.','.y.....y.']};
const PIX={w:'#fff4e0',a:'#f0b848',b:'#a8703c',y:'#ffd860'};
const hud=document.body.appendChild(document.createElement('canvas')),hx=hud.getContext('2d');
hud.style.cssText='position:fixed;left:env(safe-area-inset-left,0px);top:env(safe-area-inset-top,0px);width:calc(100% - env(safe-area-inset-left,0px) - env(safe-area-inset-right,0px));height:calc(100% - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));pointer-events:none;z-index:5;image-rendering:pixelated';
document.body.style.cssText+=';touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none';cv.style.touchAction='none';
let unit=3;
const local=e=>{const r=hud.getBoundingClientRect();return[(e.clientX-r.left)/unit,(e.clientY-r.top)/unit];};
const actAt=(x,y)=>showMap?null:ACT.find(a=>Math.hypot(x-(hud.width+a.x),y-(hud.height+a.y))<=a.r+3);
function release(){stick.on=stick.sprint=false;stick.id=null;stick.x=stick.y=stick.mag=0;held.clear();}
function dashNow(){if(dash.cd>0||!hero_)return;dash.x=last_.x;dash.y=last_.y;dash.t=.18;dash.cd=1.2;goal=null;}
function press(k){if(k==='dash')dashNow();else if(k==='talk')talk();else if(wild){if(k==='atk')strike(0);else ability();}}
let swallow=false;
addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch')touched=true;
  const game=!!hero_&&hudOn()&&!book;if(e.isPrimary)swallow=game;
  if(!game)return;e.preventDefault();
  const[x,y]=local(e),a=actAt(x,y);
  if(a){held.set(e.pointerId,a.k);press(a.k);return;}
  const i=at(e);if(i>=0){hits[i].fn();return;}
  if(e.clientX<innerWidth/2){if(stick.id===null)Object.assign(stick,{on:true,id:e.pointerId,ox:x,oy:y,kx:0,ky:0,x:0,y:0,mag:0});return;}
  const[px,py]=pt(e);if(!wild&&px>=0&&px<W&&py>=0&&py<H)goal=[px+camx,py+camy];
},{passive:false});
addEventListener('pointermove',e=>{if(e.pointerId!==stick.id)return;
  const[x,y]=local(e),dx=x-stick.ox,dy=y-stick.oy,d=Math.hypot(dx,dy),dz=RING*[.1,.2,.32][SET.dead],c=d>RING?RING/d:1;
  stick.kx=dx*c;stick.ky=dy*c;stick.sprint=d>RING*OUTER;
  if(d<=dz){stick.x=stick.y=stick.mag=0;return;}
  stick.x=dx/d;stick.y=dy/d;stick.mag=Math.max(.35,Math.min(1,(d-dz)/(RING-dz)));});
const lift=e=>{if(e.pointerId===stick.id){stick.on=stick.sprint=false;stick.id=null;stick.x=stick.y=stick.mag=0;}held.delete(e.pointerId);};
addEventListener('pointerup',lift);addEventListener('pointercancel',lift);addEventListener('blur',release);
document.addEventListener('visibilitychange',release);addEventListener('contextmenu',e=>{if(hero_&&hudOn())e.preventDefault();});
addEventListener('click',e=>{if(swallow){swallow=false;e.stopImmediatePropagation();}},true);
/* canvas buttons make room for the thumb cluster */
const MOVE={talk:null,run:null,race:null,use0:null,bag:[220,5],fight:[282,5],use1:[170,22,104],use2:[278,22,104],drink:[386,5,88],home:[414,24],exit:[398,56]};
const button0=button;
button=function(id,label,x,y,w,fn,h,sel,note2){if(hudOn()&&hero_){const m=MOVE[id];if(m===null)return;if(m){x=m[0];y=m[1];w=m[2]||w;}}button0(id,label,x,y,w,fn,h,sel,note2);};
const drawTown0=drawTown;
drawTown=function(){drawTown0();if(!wild&&inside===null&&noteT>0){const w=textW(note)+16;scrap(240-(w>>1),52,w,16,6);mid(note,240,57,C.r0);}};
const stepTown0=stepTown;
stepTown=function(dt){
  if(!hero_){release();return stepTown0(dt);}
  const kx=keys.has('d')||keys.has('arrowright')?1:keys.has('a')||keys.has('arrowleft')?-1:0,ky=keys.has('s')||keys.has('arrowdown')?1:keys.has('w')||keys.has('arrowup')?-1:0,
    mx=stick.on&&stick.mag?stick.x:kx,my=stick.on&&stick.mag?stick.y:ky,len=Math.hypot(mx,my);
  if(len){last_.x=mx/len;last_.y=my/len;}
  dash.cd=Math.max(0,dash.cd-dt);
  for(const k of held.values())if(k==='atk'&&wild)strike(0);
  if(dash.t>0){const step=Math.min(dt,dash.t);dash.t-=dt;
    if(wild){wild.x=Math.max(20,Math.min(460,wild.x+dash.x*420*step));wild.y=Math.max(70,Math.min(232,wild.y+dash.y*420*step));wild.inv=Math.max(wild.inv,.25);}
    else{const h=hero_,tx=(dash.x/16+dash.y/8)/2,ty=(dash.y/8-dash.x/16)/2,m=Math.hypot(tx,ty),d=13*step/4;
      for(let i=0;i<4;i++){const X=h.x+tx/m*d,Y=h.y+ty/m*d;
        if(inside!==null){if(roomFree(X,h.y))h.x=X;if(roomFree(h.x,Y))h.y=Y;}
        else{if(canGo(h.x,h.y,X,h.y))h.x=X;if(canGo(h.x,h.y,h.x,Y))h.y=Y;}}}}
  stepTown0(dt);};
function drawHud(){
  const r=hud.getBoundingClientRect();unit=Math.max(2,Math.min(3.2,Math.min(r.width,r.height)/140));
  const w=Math.round(r.width/unit),h=Math.round(r.height/unit);if(hud.width!==w||hud.height!==h){hud.width=w;hud.height=h;}
  hx.clearRect(0,0,w,h);if(!hero_||!hudOn()||showMap||book)return;
  const disc=(cx,cy,rad,colour)=>{for(let y=-rad;y<=rad;y++)for(let x=-rad;x<=rad;x++){const c=colour(Math.hypot(x,y),x,y);if(c){hx.fillStyle=c;hx.fillRect(Math.round(cx)+x,Math.round(cy)+y,1,1);}}};
  const sx=stick.on?stick.ox:34,sy=stick.on?stick.oy:h-34,o=Math.round(RING*OUTER),alpha=stick.on?1:.5;
  hx.globalAlpha=alpha;
  disc(sx,sy,o,(d,x,y)=>Math.round(d)===o?((x+y)&2?(stick.sprint?'#ffd860':'rgba(255,244,224,.45)'):null):Math.round(d)===RING?'rgba(255,244,224,.85)':Math.round(d)===RING+1?'rgba(46,34,47,.7)':d<RING?'rgba(46,34,47,.28)':null);
  disc(sx+stick.kx*(stick.on?1:0),sy+stick.ky*(stick.on?1:0),8,d=>d>8?null:d>6.5?'#2e222f':d>5?'#fff4e0':'rgba(240,184,72,.85)');
  hx.globalAlpha=1;
  for(const a of ACT){const cx=w+a.x,cy=h+a.y,down=[...held.values()].includes(a.k),act=a.k==='talk'?context():null,ready=a.k==='dash'?true:a.k==='talk'?!!act:!!wild,
      cool=a.k==='dash'?dash.cd/1.2:a.k==='race'&&wild?wild.cd/RC().cd:a.k==='atk'&&wild?Math.max(0,wild.atk)/.7:0;
    hx.globalAlpha=ready?1:.4;const R=down?a.r-1:a.r,lift_=down?1:0;
    disc(cx,cy+lift_,R,(d,x,y)=>{if(d>R+.3)return null;if(d>R-1.2)return'#2e222f';if(d>R-2.5)return down?'#ffd860':y<0?'#fff4e0':'#a8703c';
      const t=(Math.atan2(x,-y)/6.2832+1)%1;return t<cool?'rgba(20,12,24,.8)':down?'rgba(200,120,48,.9)':'rgba(150,88,48,.88)';});
    const art_=ICONS[a.k==='talk'&&!(act&&act.chat)?'use':a.k],k=a.r>12?2:1;art_.forEach((row,j)=>[...row].forEach((c,i)=>{if(PIX[c]){hx.fillStyle=PIX[c];hx.fillRect(Math.round(cx-4.5*k)+i*k,Math.round(cy-4.5*k)+j*k+lift_,k,k);}}));
    if(a.k==='race'&&cool>0){hx.fillStyle='#2e222f';hx.fillRect(Math.round(cx)-6,Math.round(cy)-5,13,11);hx.fillStyle='#fff4e0';const n=''+Math.ceil(wild.cd),l=Math.round(cx-n.length*3)+1,u=Math.round(cy)-3;[...n].forEach((ch,i)=>GL[ch].forEach((r,j)=>{for(let b=0;b<5;b++)if(r&(16>>b))hx.fillRect(l+i*6+b,u+j,1,1);}));}
  }
  hx.globalAlpha=1;}
const render0=render;
render=function(t){render0(t);drawHud();};
