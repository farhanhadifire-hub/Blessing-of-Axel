'use strict';
/* ---------- the book: one torn-paper menu for saving, loading, codex, atlas, settings ---------- */
let book=null,wipe=null,drag=null;
const TABS=['game','animals','lore','map','settings'];
const BEAST={slime:['WET MEADOWS',1,['SOFT AND SLOW.','STRIKE BEFORE IT','CROWDS YOU.']],bat:['DUSK SKIES',2,['QUICK AND FRAIL.','KEEP MOVING AND','SWING AS IT DIPS.']],goblin:['THE WILDS',3,['TOUGH AND CUNNING.','SAVE YOUR MANA','AND A POTION.']]};
const LORE=['THE FIRST ROADS MEET HERE.','SNOW HOLDS ITS OLD SECRETS.','SPIRES CATCH THE LAST SUN.','BELLS RING WITH THE TIDE.','WOODCUTTERS GUARD THE PINES.','THE WHEEL NEVER STOPS.','FISHERS BREAK ICE AT DAWN.','FORGES GLOW ALL NIGHT.','GULLS KNOW EVERY SHIP.'];
const pages=t=>t==='animals'?3:t==='lore'?CITIES.length:t==='map'?CITIES.length+1:1;
const world0=()=>({x:KX+800,y:KY+368,z:4});
function openBook(){autosave();keys.clear();goal=null;satchel=false;book={tab:'game',page:0,t:0,dir:1,flip:null,sure:'',view:world0()};}
function closeBook(){if(book)book.dir=-1;}
function turn(tab,page){
  if(!book||book.flip||page<0||page>=pages(tab)||(tab===book.tab&&page===book.page))return;
  const back=TABS.indexOf(tab)<TABS.indexOf(book.tab)||(tab===book.tab&&page<book.page);
  book.flip={p:0,back,old:F.d.slice()};Object.assign(book,{tab,page,sure:'',view:world0()});
}
const through=fn=>{wipe={p:0,fn};};
function saveTo(j){
  if(saves[j]&&saves[j]!==cur&&book.sure!=='s'+j){book.sure='s'+j;return;}
  if(saves[j]!==cur){const v=saves[j];
    try{if(v&&(v.id||!saves.some((o,k)=>o&&k!==j&&!o.id&&o.name===v.name)))localStorage.removeItem('rpg_'+(v.id||v.name));}catch(e){}
    saves[j]=cur={...cur,look:{...look},id:Date.now()};}
  autosave();book.sure='';say('SAVED IN SLOT '+(j+1));
}
function chart(cx,cy,z,X,Y,w,h){
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=cx+(i-w/2)*z|0,y=cy+(j-h/2)*z|0,n=hs(x,y)%1000;let c=ROOF[1][(i+j*3+(uiT*6|0))%11?2:1];
    if(x>=0&&y>=0&&x<N&&y<N){const k=y*N+x,t=city_.g[k],o=city_.bio[k];
      if(t!==4)c=t===7?WOOD3[2]:t===1?STONE[n<200?2:3]:t===8?(city_.E[k]>4?SNOW[2]:STONE[n<300?0:1]):t===2?ROOF[(city_.B[city_.own[k]]?.roof||0)%ROOF.length][1]:o===1?SNOW[n<120?1:2]:o===2?C.pa2:o===3?LIT[n<300?1:2]:city_.tr[k]?GRASS[0]:GRASS[n<150?1:2];}
    F.set(X+i,Y+j,c);}
}
const lines=(a,x,y,c=C.b0)=>a.forEach((s,i)=>text(s,x,y+i*14,c));
const row=(id,label,x,y,w,fn)=>button(id,label,x,y,w,fn,18);
function bookPage(){
  const{tab,page,view}=book,n=pages(tab),l=n>1?Math.round(10*page/(n-1)):5;
  scrap(6,20,468,248,3);F.rect(10,24,460,240,C.b0);
  for(let i=0;i<=l;i+=2)scrap(20-i,28+i/2,40,230,20+i);
  for(let i=0;i<=10-l;i+=2)scrap(420+i,28+i/2,40,230,40+i);
  scrap(22,26,218,232,11);scrap(240,26,218,232,12);
  for(let i=-5;i<=5;i++)F.rect(240+i,28,1,228,Math.abs(i)<2?C.b0:Math.abs(i)<4?C.p3:C.p2);
  TABS.forEach((t,i)=>button('bktab'+t,t.toUpperCase(),28+i*82,tab===t?3:7,74,()=>turn(t,0),18,tab===t));
  button('bkclose','X',446,3,26,closeBook,18);
  if(tab==='game'){
    mid('JOURNEY',130,40,C.r0,2,C.p2);
    row('bkgo','CONTINUE',70,80,120,closeBook);
    row('bkquit','QUIT TO TITLE',70,112,120,()=>through(()=>{autosave();book=null;hero_=null;keys.clear();}));
    mid('SAVE AND LOAD',350,40,C.r0);
    saves.forEach((v,i)=>{const y=56+i*62;text('SLOT '+(i+1)+(v===cur?'  - PLAYING':''),256,y,C.p3);text(v?v.name:'EMPTY',256,y+13,C.b0);
      row('bksave'+i,book.sure==='s'+i?'SURE?':'SAVE',256,y+27,70,()=>saveTo(i));
      if(v)row('bkload'+i,'LOAD',340,y+27,70,()=>through(()=>{autosave();book=null;resume(i);}));});
  }else if(tab==='animals'){
    const k=Object.keys(BEAST)[page],[home,threat,note_]=BEAST[k];
    mid(k.toUpperCase(),130,40,C.r0,2,C.p2);frame(66,66,128,112);
    art(k,130-ART[k][0].length*3,k==='bat'?98:k==='slime'?94:88,6,Math.max(0,Math.sin(uiT*4))*.5);
    mid(home,130,183,C.b0);text('THREAT',70,208,C.p3);for(let i=0;i<threat;i++)art('sword',116+i*22,201,2);
    text('DROPS',70,232,C.p3);art('coin',116,227,2);
    mid('FIELD NOTES',350,48,C.r0);lines(note_,262,80);text('HEALTH '+KIND[k][0],262,150,C.p3);
  }else if(tab==='lore'||(tab==='map'&&page)){
    const i=tab==='lore'?page:page-1,c=CITIES[i],[tx,ty]=townAt(c),hx_=townAt(CITIES[0]);
    if(tab==='map'){const e=ease(Math.min(1,book.zoomT)),a=world0();F.rect(33,39,196,196,C.ink);chart(lerp(a.x,tx,e),lerp(a.y,ty,e),lerp(a.z,.9,e),35,41,192,192);}
    else{F.rect(53,71,156,116,C.ink);chart(tx,ty+Math.sin(uiT*.5)*8,1.6,55,73,152,112);mid('CHRONICLE',130,48,C.r0);}
    mid(c[0],350,44,C.r0,2,C.p2);
    if(tab==='lore')mid(LORE[i],350,90,C.b0);
    else{text('DANGER '+'!'.repeat(c[5]),262,80,C.r0);lines(i?[(tx<hx_[0]?'WEST':'EAST')+' OF HEARTHGATE.',c[5]<2?'A SAFE PLACE TO START.':c[5]<4?'PACK POTIONS FIRST.':'NOT FOR NEW HEROES.']:['BOUNTY BOARD STANDS HERE.','SHARPEN BLADES AT THE','SMITHY FOR 60 GOLD.'],262,110);art('potion',262,170,3);art('coin',310,170,3);art('sword',358,170,3);}
  }else if(tab==='map'){
    F.rect(27,39,426,202,C.ink);chart(view.x,view.y,view.z,28,40,424,200);
    CITIES.forEach((c,i)=>{const[tx,ty]=townAt(c),X=240+(tx-view.x)/view.z|0,Y=140+(ty-view.y)/view.z|0;
      if(X>40&&X<440&&Y>52&&Y<230){button('bkpin'+i,'*',X-7,Y-8,14,()=>turn('map',i+1),14);if(hits[focus]?.id==='bkpin'+i){const w=textW(c[0])+14;scrap(X-w/2,Y-26,w,15,5);mid(c[0],X,Y-22,C.r0);}}});
    row('bkout','-',32,44,26,()=>view.z=Math.min(4,view.z*1.5));row('bkin','+',62,44,26,()=>view.z=Math.max(.8,view.z/1.5));
    row('bklocal','CITY MAP',356,44,90,()=>{book=null;showMap=true;});
  }else{
    mid('SETTINGS',130,40,C.r0,2,C.p2);
    [['wind','WIND',['CALM','BREEZE','GALE'][SET.wind],()=>SET.wind=(SET.wind+1)%3],['clouds','CLOUDS',['SLOW','DRIFT','FAST'][SET.clouds],()=>SET.clouds=(SET.clouds+1)%3],['sparks','LEAVES',SET.sparks?'ON':'OFF',()=>SET.sparks=!SET.sparks]]
      .forEach(([id,name,val,fn],i)=>{text(name,262,62+i*36,C.b0);row('bk'+id,val,340,57+i*36,90,()=>{fn();keep('settings',SET);});});
  }
  if(n>1){if(page)row('bkprev','<',30,238,30,()=>turn(tab,page-1));if(page<n-1)row('bknext','>',420,238,30,()=>turn(tab,page+1));}
  if(noteT>0&&tab==='game')mid(note,130,160,C.r0);
}
function drawBook(){
  const under=F.d.slice(),f=book.flip;
  if(f&&f.now)F.d.set(f.now);else{bookPage();if(f)f.now=F.d.slice();}
  if(f){const e=ease(f.p),arc=Math.sin(Math.PI*e),base=lerp(f.back?18:462,f.back?462:18,e),s=f.back?-1:1,w=Math.round(arc*70)+2;
    for(let y=24;y<264;y++){const v=(y-24)/240,edge=Math.round(base+s*arc*(v*v*34-10)),lift=Math.round(arc*5*(1-v));
      for(let x=18;x<462;x++)if((x-edge)*s<0)F.d[y*480+x]=f.old[y*480+x];
      for(let i=0;i<w+24;i++){const x=edge+i*s;if(x<18||x>=462||y<24+lift||y>=264-lift)continue;const q=i/w;
        if(i<w)F.set(x,y,i<2?C.ink:q<.2?C.p3:q<.45?C.p1:q<.5?C.au0:q<.75?C.p1:q<.9?C.p2:C.p3);
        else if((i-w)/24<dith(x,y)*.9+.1)shadeAt(x,y);}}
    hits=[];}
  if(book.t<1){const k=Math.max(.02,ease(book.t)),out=F.d.slice();
    for(let y=0;y<270;y++)for(let x=0;x<480;x++){const X=240+(x-240)/k|0,Y=135+(y-135)/(.4+.6*k)|0;F.d[y*480+x]=X>=0&&X<480&&Y>=0&&Y<270?out[Y*480+X]:under[y*480+x];}
    hits=[];}
}
const plainDraw=drawUI,plainStep=stepUI;
drawUI=function(){
  if(book&&hero_){if(book.t<1)plainDraw();hits=[];drawBook();}
  else{plainDraw();if(hero_&&!wild&&inside!==null)button('menu','MENU',420,5,56,openBook,17);}
  if(wipe){const k=wipe.p<.5?wipe.p*2:2-wipe.p*2;for(let y=0;y<270;y++){const e=k*500-hs(y>>2,7)%14|0;if(e>0){F.rect(0,y,Math.min(480,e),1,C.b0);if(e<480)F.rect(e,y,2,1,C.p2);}}hits=[];}
};
stepUI=function(dt){
  if(wipe){const before=wipe.p;wipe.p+=dt/.8;if(before<.5&&wipe.p>=.5){wipe.p=.5;wipe.fn();}if(wipe.p>=1)wipe=null;}
  if(!book)return plainStep(dt);
  menuStep(dt);
  book.t=Math.max(0,Math.min(1,book.t+book.dir*dt/.35));
  book.zoomT=book.flip||!book.page?0:(book.zoomT||0)+dt/.9;
  if(book.flip&&(book.flip.p+=dt/.5)>=1)book.flip=null;
  if(book.dir<0&&!book.t)book=null;
};
addEventListener('keydown',e=>{
  if(!hero_)return;
  if(!book){if(e.key==='Escape'&&!wild&&!showMap){openBook();e.stopImmediatePropagation();}return;}
  if(e.key==='Escape')closeBook();else if(e.key==='ArrowRight')turn(book.tab,book.page+1);else if(e.key==='ArrowLeft')turn(book.tab,book.page-1);
  else if(e.key==='Enter'||e.key===' ')return;
  e.stopImmediatePropagation();
},true);
const onChart=()=>book&&book.tab==='map'&&!book.page&&!book.flip;
cv.addEventListener('pointerdown',e=>{if(onChart())drag=pt(e);});
cv.addEventListener('pointermove',e=>{if(!drag||!onChart())return;const[x,y]=pt(e),v=book.view;v.x=Math.max(KX,Math.min(KX+1600,v.x-(x-drag[0])*v.z));v.y=Math.max(KY,Math.min(KY+736,v.y-(y-drag[1])*v.z));drag=[x,y];});
addEventListener('pointerup',()=>drag=null);
cv.addEventListener('wheel',e=>{if(onChart())book.view.z=Math.max(.8,Math.min(4,book.view.z*(e.deltaY<0?.8:1.25)));},{passive:true});

/* ---------- autosave: progress, place and looks ---------- */
function autosave(){
  if(!hero_||!P||!cur)return;
  if(inside===null&&!wild)P.at=[hero_.x,hero_.y]; /* indoors or fighting: keep the last street spot */
  store();cur.look={...look};cur.when=Date.now();keep('saves',saves);
}
const enterFresh=enter;enter=function(){enterFresh();if(P.at)[hero_.x,hero_.y]=P.at;autosave();};
const resumeSlot=resume;resume=function(i){spot=Math.max(0,CITIES.findIndex(c=>c[0]===saves[i].town));resumeSlot(i);};
setInterval(autosave,2000);
addEventListener('pagehide',autosave);
document.addEventListener('visibilitychange',autosave);
/* ---------- wardrobe upgrade: capes, fabric shading, equip animation, page curl, preload ---------- */
const CAPES=['NONE','RED CLOAK','BLUE SILK','LEATHER'],CAPE_C=[null,0,1,8],WEAR=['top2','tcol','bot','bcol','shoe','hat2','specs','neck','pack','ear','cape'];
look.cape=look.cape||0;
const bare=model,shaded=new WeakSet(),dressed=new Map();
function fabric(sp,lk){ /* folds and rim light on the mid tone of top and bottoms */
  const at=new Map();for(let i=0;i<sp.length;i+=3)at.set(sp[i]+','+sp[i+1],sp[i+2]);
  for(const[d,m,l]of[CLOTH[lk.tcol],CLOTH[lk.bcol]])for(let i=0;i<sp.length;i+=3){const a=sp[i],b=sp[i+1];if(sp[i+2]!==m)continue;
    if(at.get(a+','+(b-1))===C.ink)sp[i+2]=l;else if(mod(a+(b>>2),5)===0&&b%3)sp[i+2]=d;}
  shaded.add(sp);}
function capeCells(id,ph,moving,vw,short){
  const[d,m,l]=CLOTH[CAPE_C[id]],cells=new Map(),len=23-(short||0),top=-28+(short||0),amp=moving?5:2;
  for(let j=0;j<len;j++){const q=j/len,off=Math.round(Math.sin(ph*.3927-j*.33)*amp*q+(moving?q*4:0)),half=Math.round((8+q*5)*(vw?.75:1));
    for(let i=-half;i<=half;i++){const fold=mod(i+Math.round(Math.sin(ph*.3927-j*.2)*2),6);
      cells.set((i+off)+','+(top+j),fold===0?d:fold===(id===2?3:2)&&(id===2||j%4)?l:id===3&&mod(i*7+j*3,11)===0?d:m);}}
  const out=[];for(const[p,c]of cells){const[a,b]=p.split(',').map(Number);
    out.push(a,b,[[1,0],[-1,0],[0,1]].some(([x,y])=>!cells.has((a+x)+','+(b+y)))?C.ink:c);}
  return out;}
function worn(lk,back,anim,f,view){
  const sp=bare(lk,back,anim,f,view);if(!shaded.has(sp))fabric(sp,lk);
  if(!lk.cape)return sp;
  const moving=anim==='walk'||anim==='run'||anim==='atk',ph=Math.floor(uiT*(moving?20:10))%16,rear=view===undefined?back:view>=3;
  let set=dressed.get(sp);if(!set)dressed.set(sp,set=[]);
  const k=ph*8+lk.cape;if(set[k])return set[k];
  const cape=capeCells(lk.cape,ph,moving,view,RSTAT[lk.race||'HUMAN'].short);
  if(!rear)return set[k]=cape.concat(sp);
  const head=[];for(let i=0;i<sp.length;i+=3)if(sp[i+1]<-29)head.push(sp[i],sp[i+1],sp[i+2]);
  return set[k]=sp.concat(cape,head);}
/* equip/unequip: 8 frames, new pieces drop on from the top down, removed pieces lift off and dissolve */
function swap(a,b,n){
  const p=(n+1)/8,map=s=>{const m=new Map();for(let i=0;i<s.length;i+=3)m.set(s[i]+','+s[i+1],s[i+2]);return m;},A=map(a),B=map(b),out=[],fly=[];
  for(const key of new Set([...A.keys(),...B.keys()])){const[x,y]=key.split(',').map(Number),o=A.get(key),c=B.get(key);
    if(o===c){out.push(x,y,c);continue;}
    const on=(y+58)/58<=p;
    if(c!==undefined&&on)fly.push(x,y-Math.round((1-p)*6),(y+58)/58>p-.12?C.white:c);
    else if(o!==undefined){if(c===undefined){if(p<.5||(x+y)&1)fly.push(x,y-Math.round(p*10),o);}else out.push(x,y,o);}}
  return out.concat(fly);}
let seen=null,change=null;
model=function(lk,back,anim,f,view){
  const now=worn(lk,back,anim,f,view);if(lk!==look)return now;
  if(!seen)seen={...look};
  if(WEAR.some(k=>seen[k]!==look[k])){change={from:seen,t:uiT};seen={...look};}
  if(!change)return now;
  const n=Math.floor((uiT-change.t)/.06);if(n<0||n>7){change=null;return now;}
  return swap(worn(change.from,back,anim,f,view),now,n);};
/* preload: bake the hero's frames a few per tick so nothing pops in */
const warm=[];
function preload(){warm.length=0;const lk={...look};for(const back of[0,1]){for(let f=0;f<16;f++)warm.push(()=>worn(lk,back,'walk',f),()=>worn(lk,back,'run',f));warm.push(()=>worn(lk,back,'idle',0),()=>worn(lk,back,'idle',1),()=>worn(lk,back,'blink',0),()=>worn(lk,back,'still',0));}}
const step0=stepUI;stepUI=function(dt){step0(dt);const end=performance.now()+4;while(warm.length&&performance.now()<end)warm.shift()();};
const open0=openScroll;openScroll=function(i){const was=screen;open0(i);if(!was&&screen==='new'){seen={...look};change=null;preload();}};
const enter0=enter;enter=function(){look.cape=look.cape||0;enter0();seen={...look};change=null;preload();};
render(0);requestAnimationFrame(tick);
