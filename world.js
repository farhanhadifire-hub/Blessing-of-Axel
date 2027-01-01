'use strict';
/* ---------- PART 6: continuous relief ---------- */
let heightMap=null; /* heightMap[y][x]: float height in px at each tile corner */
const smooth=u=>u*u*(3-2*u);
function noise(x,y,s){const X=x/s,Y=y/s,i=X|0,j=Y|0,u=smooth(X-i),v=smooth(Y-j),r=(a,b)=>hs(a+s*7,b+s*13)/996;
  return (r(i,j)*(1-u)+r(i+1,j)*u)*(1-v)+(r(i,j+1)*(1-u)+r(i+1,j+1)*u)*v;}
function relief(){const c=city_,M=N+1,off=new Float32Array(M*M),dist=new Uint8Array(M*M).fill(255);
  const open=(x,y)=>{if(x<0||y<0||x>=N||y>=N)return false;const i=y*N+x;return(c.g[i]===0||c.g[i]===9)&&c.own[i]<0&&!c.O[i]&&!c.W[i]&&!c.D[i];};
  /* terraced plateaus: one level up, a grass ramp on the south side */
  for(let y=8;y<N-9;y+=9)for(let x=8;x<N-9;x+=9){if(hs(x,y)>620)continue;let ok=true;
    for(let v=-4;v<=5&&ok;v++)for(let u=-5;u<=5;u++)if(!open(x+u,y+v)||c.E[(y+v)*N+x+u]){ok=false;break;}
    if(!ok)continue;
    for(let v=-2;v<=2;v++)for(let u=-3;u<=3;u++)if(Math.abs(u)+Math.abs(v)<5)c.E[(y+v)*N+x+u]=1;
    const r=(y+3)*N+x;c.g[r]=6;c.D[r]=4;}
  /* corners next to roads, buildings, water or a cliff stay pinned flat */
  const q=[];
  for(let y=0;y<M;y++)for(let x=0;x<M;x++){let free=true,e=null;
    for(const[u,v]of[[x-1,y-1],[x,y-1],[x-1,y],[x,y]]){if(!open(u,v)){free=false;break;}const E=c.E[v*N+u];if(e===null)e=E;else if(e!==E){free=false;break;}}
    if(!free){dist[y*M+x]=0;q.push(y*M+x);}}
  for(let h=0;h<q.length;h++){const k=q[h];for(const d of[-1,1,-M,M,-M-1,-M+1,M-1,M+1]){const n=k+d;
    if(n>=0&&n<M*M&&dist[n]>dist[k]+1){dist[n]=dist[k]+1;q.push(n);}}}
  for(let y=0;y<M;y++)for(let x=0;x<M;x++){const k=y*M+x;if(!dist[k])continue;
    const roll=(noise(x,y,9)-.45)*34,ridge=Math.pow(1-Math.abs(noise(x,y,13)*2-1),4)*(noise(x,y,31)>.5?40:8),vale=Math.max(0,.4-noise(x,y,17))*-70;
    off[k]=Math.min(1,dist[k]/4)*(roll+ridge+vale);}
  c.off=off;
  heightMap=Array.from({length:M},(_,y)=>Float32Array.from({length:M},(_,x)=>off[y*M+x]+(x<N&&y<N?c.E[y*N+x]*LV:0)));
  console.assert(off.every(v=>Math.abs(v)<90),'relief range');}
/* corner offsets of a grass tile in 2px steps, or null when it is flat */
function corners(x,y){const o=city_.off;if(!o||city_.D[y*N+x])return null;const k=y*(N+1)+x,a=[o[k],o[k+1],o[k+N+1],o[k+N+2]].map(v=>Math.round(v/2)*2);
  return a[0]||a[1]||a[2]||a[3]?a:null;}
const hillLift=(x,y)=>{const a=corners(x,y);return a?Math.round((a[0]+a[1]+a[2]+a[3])/4):0;};
const slopes=new Map();
/* slope sprite: ramps and diagonal corners, lit from the north-west, rock strata where steep */
function bakeSlope([p,r,s,t],n){const hi=Math.max(p,r,s,t),H=16+hi-Math.min(p,r,s,t)+2,d=new Uint8Array(32*H).fill(CLEAR);
  for(let q=0;q<32;q++){const k=(q+.5-16)/16;let top=H;
    for(let m=2-Math.abs(k);m>=Math.abs(k)-.001;m-=1/32){const u=(m+k)/2,v=(m-k)/2,h=(p*(1-u)+r*u)*(1-v)+(s*(1-u)+t*u)*v,
      y=Math.max(0,Math.floor(m*8-h+hi));if(y>=top)continue;
      const du=(r-p)*(1-v)+(t-s)*v,dv=(s-p)*(1-u)+(t-r)*u,light=du+dv,rock=Math.hypot(du,dv)>20;
      const end=top===H?y+2:top;
      for(let Y=y;Y<end&&Y<H;Y++){const g=hs((q+n*40)>>1,Y),z=dith(q,Y)-.5;
        let col;
        if(rock&&g<780){const band=mod(Math.round(h+(g&3))+(q>>3),7);col=STONE[band===0?0:Math.max(1,Math.min(3,Math.round(2+light/22+z)))-(band===1?1:0)];}
        else col=GRASS[Math.max(0,Math.min(4,Math.round(1.1+light/11+z*.9+(g<110?-1:g>900?1:0))))];
        d[Y*32+q]=col;}
      top=y;}}
  return{d,H,hi};}
function drawSlope(a,x,y,X,Y,see,bio){const n=hs(x,y)%4,key=a.join()+','+n+','+bio;let sp=slopes.get(key);
  if(!sp){if(slopes.size>5000)slopes.clear();sp=bakeSlope(a,n);sp.d=remap(sp.d,bio);slopes.set(key,sp);}
  blit_i(sp.d,32,sp.H,X,Y-sp.hi,see);}

/* ---------- PART 7: contextual interact / chat, bounty board ---------- */
const BPOS=[0,0];
const CHAT={0:'THE BOARD HAS FRESH BOUNTIES',1:'MIX NOTHING ON AN EMPTY STOMACH',2:'A SHARP BLADE SAVES LIVES',3:'PULL UP A CHAIR AND REST',4:'KNOWLEDGE WEIGHS NOTHING',5:'THAT COLOUR WOULD SUIT YOU',6:'FIRST LOAF IS STILL WARM'};
function bounty(){SERVICE[0][1]();store();}
function context(){const h=hero_;if(!h||wild)return null;const near=(x,y,r)=>Math.hypot(h.x-x,h.y-y)<r;
  if(inside!==null){const R=roomFor(inside),who=[...(R.keeper&&R.svc!==undefined?[R.keeper]:[]),...(R.patrons||[])].find(p=>near(p[0],p[1],2.2));
    if(who)return{chat:true,label:'CHAT',fn:()=>say(CHAT[R.svc]||'MAKE YOURSELF AT HOME')};
    if(near(R.spawn[0],R.spawn[1],1.5))return{label:'LEAVE',fn:leave};
    return R.svc===0?{label:'BOUNTY',fn:bounty}:null;}
  if(near(BPOS[0],BPOS[1],1.6))return{label:'BOUNTY',fn:bounty};
  const b=city_.B.find(b=>!b.nodoor&&near(...doorPt(b,.3),1.4));if(b)return{label:'ENTER',fn:()=>goInside(b.i)};
  const f=folk.find(n=>near(n.x,n.y,1.8));
  return f?{chat:true,label:'CHAT',fn:()=>say(['FINE DAY FOR THE MARKET','THE GORGE BRIDGE IS SAFE','MIND THE WILDS AT DUSK','HAVE YOU SEEN THE CASTLE','FRESH BREAD NEAR THE SQUARE','READ THE BOUNTY BOARD'][f.i%6])}:null;}
function talk(){const c=context();if(c)c.fn();}
addEventListener('keydown',e=>{if(hero_&&!e.repeat&&e.key.toLowerCase()==='e')talk();});
function contextButton(x,y,w){const c=context();if(c)button('talk',c.label,x,y,w,c.fn,18);}
function drawBoard(){const[X,Y]=toScr(...BPOS),x=X-camx|0,y=Y-camy-hAt(...BPOS)|0;
  prop2(13,0,0,x,y);
  if(Math.hypot(hero_.x-BPOS[0],hero_.y-BPOS[1])<3)mid('BOUNTY BOARD',x,y-66,C.white,1,INK);}
/* ---------- PART 8: the kingdom, built from the startup map ---------- */
const townAt=c=>[c[1]*4+KX,c[2]*4+KY];
function fbm(x,y){let v=0,a=.5;for(let o=0;o<5;o++){v+=a*noise(x,y,64>>o);a*=.5;}return v/.97;}
/* ---------- organic towns: splines, districts, waypoint graphs ---------- */
/* samples a Catmull-Rom curve through pts about every half tile */
function spline(pts,fn){for(let k=0;k<pts.length-1;k++){const a=pts[k-1]||pts[k],b=pts[k],c=pts[k+1],d=pts[k+2]||c,m=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])*2)||1;
  for(let s=0;s<=m;s++){const t=s/m,at=n=>Math.round(.5*(2*b[n]+(c[n]-a[n])*t+(2*a[n]-5*b[n]+4*c[n]-d[n])*t*t+(3*b[n]-a[n]-3*c[n]+d[n])*t*t*t));fn(at(0),at(1));}}}
/* nodes every few tiles along each road; shared cells merge, which joins crossing roads */
function roadGraph(paths){const nodes=[],adj=[],id=new Map();
  for(const path of paths){let prev=-1;for(const[x,y]of path){const k=(x>>2)+','+(y>>2);let n=id.get(k);
    if(n===undefined){n=nodes.push([x,y])-1;adj.push([]);id.set(k,n);}
    if(prev>=0&&prev!==n&&!adj[prev].includes(n)){adj[prev].push(n);adj[n].push(prev);}prev=n;}}
  return{nodes,adj};}
function townGen(ci,cx,cy,rx,ry,W_){const{g,O,W,own,bio,tr,dirt,lava,B,pave}=W_,evil=ci===8,paths=[],bandits=[];
  let k=0;const r=()=>rn(ci*977+ (k++),ci+3),inside=(x,y)=>((x-cx)/rx)**2+((y-cy)/ry)**2<1,at=(x,y)=>y*N+x;
  const turn=r()*6.283,spot=(a,q)=>[Math.round(cx+Math.cos(turn+a)*rx*q),Math.round(cy+Math.sin(turn+a)*ry*q)];
  const guild=spot(0,.34),market=spot(2.1,.42),slum=spot(4.2,.68);
  const near=(x,y,[a,b],d)=>Math.hypot(x-a,y-b)<d;
  const district=(x,y)=>near(x,y,[cx,cy],17)?'plaza':near(x,y,slum,evil?36:27)?'slum':near(x,y,market,17)?'market':near(x,y,guild,20)?'guild':'homes';
  const road=(pts,w,soil)=>{const path=[];spline(pts,(x,y)=>{if(!inside(x,y))return;const l=path[path.length-1];if(!l||l[0]!==x||l[1]!==y)path.push([x,y]);
      for(let v=0;v<w;v++)for(let u=0;u<w;u++){const i=at(x+u-(w>>1),y+v-(w>>1));if(g[i]!==1&&g[i]!==7){pave(i);dirt[i]=soil;}else if(!soil)dirt[i]=0;}});paths.push(path);return path;};
  const bend=(a,b,o)=>{const dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy)||1;return[a,[Math.round((a[0]+b[0])/2-dy/n*o),Math.round((a[1]+b[1])/2+dx/n*o)],b];};
  const wig=n=>Math.round((r()-.5)*n),C0=[cx,cy];
  /* two cobbled avenues and a ring */
  road([[cx-rx+3,cy+wig(40)],[cx-rx/2|0,cy+wig(30)],C0,[cx+rx/2|0,cy+wig(30)],[cx+rx-3,cy+wig(40)]],3,0);
  road([[cx+wig(50),cy-ry+3],[cx+wig(36),cy-ry/2|0],C0,[cx+wig(36),cy+ry/2|0],[cx+wig(50),cy+ry-3]],3,0);
  const ring=Array.from({length:10},(_,i)=>{const q=.5+r()*.2;return[Math.round(cx+Math.cos(i*.628)*rx*q),Math.round(cy+Math.sin(i*.628)*ry*q)];});
  road([...ring,ring[0],ring[1]],2,0);
  for(const p of[guild,market])road(bend(C0,p,wig(20)),3,0);
  road(bend(C0,slum,wig(30)),2,1);
  /* winding dirt lanes branching off what is already there */
  const trunk=paths.flat();
  for(let i=0;i<22;i++){const a=trunk[r()*trunk.length|0],h=Math.atan2(a[1]-cy,a[0]-cx)+(r()-.5)*2.4,len=18+r()*26,
    b=[Math.round(a[0]+Math.cos(h)*len),Math.round(a[1]+Math.sin(h)*len)];road(bend(a,b,wig(16)),2,1);}
  for(let i=0;i<9;i++){const h=i*.7+r(),a=[slum[0]+wig(12),slum[1]+wig(12)];road(bend(slum,[Math.round(a[0]+Math.cos(h)*18),Math.round(a[1]+Math.sin(h)*18)],wig(9)),1,1);}
  const disc=([a,b],d,soil)=>{for(let y=b-d;y<=b+d;y++)for(let x=a-d;x<=a+d;x++)if(inside(x,y)&&Math.hypot(x-a,y-b)<d+Math.sin(x*1.3+y*.7)){const i=at(x,y);pave(i);dirt[i]=soil;}};
  disc(C0,14,0);disc(market,13,0);disc([guild[0],guild[1]+3],6,0);
  const add=(x,y,a,b,h,side,extra)=>{for(let v=-1;v<=b;v++)for(let u=-1;u<=a;u++){const X=x+u,Y=y+v,i=at(X,Y);if(!inside(X,Y)||own[i]>=0||(u>=0&&v>=0&&u<a&&v<b&&g[i]!==0))return null;}
    const n=B.length,o={i:n,id:n,x,y,a,b,s:ci%8,h,roof:(ci+hs(x,y)%3)%8,wall:(ci*3+hs(y,x)%4)%8,side,e:0,key:x+y+(a+b)/2,evil,...extra};B.push(o);
    for(let v=0;v<b;v++)for(let u=0;u<a;u++){g[at(x+u,y+v)]=2;own[at(x+u,y+v)]=n;}return o;};
  /* flagstone footpath from a door out to its street */
  const walk=(o,gap)=>{for(let q=0;q<=gap;q++)for(let s=-1;s<1;s++){const x=o.side?o.x+o.a+q:o.x+(o.a>>1)+s,y=o.side?o.y+(o.b>>1)+s:o.y+o.b+q,i=at(x,y);if(own[i]<0){if(g[i]===0){pave(i);W[i]=1;}O[i]=0;}}};
  /* landmark halls take the first free lot near their anchor */
  const hall=(p,a,b,h,extra)=>{for(let d=0;d<34;d++)for(let t=0;t<6.283;t+=1/(d+1)){const x=Math.round(p[0]+Math.cos(t)*d)-(a>>1),y=Math.round(p[1]+Math.sin(t)*d)-b,o=add(x,y,a,b,h,0,extra);
    if(o){walk(o,2);road(bend([x+(a>>1),y+b+2],p,4),2,0);return o;}}};
  if(evil){const q=[cx,cy-34];for(let y=q[1]-13;y<=q[1]+12;y++)for(let x=q[0]-13;x<=q[0]+13;x++){const d=Math.max(Math.abs(x-q[0]),Math.abs(y-q[1])),i=at(x,y);
      if(own[i]>=0)continue;if(d>=8&&d<=11){g[i]=4;lava[i]=1;dirt[i]=0;}else if(d<8){g[i]=0;dirt[i]=0;}}
    for(let y=q[1]+5;y<=cy;y++)for(let x=cx-2;x<=cx+2;x++){const i=at(x,y);if(own[i]<0){lava[i]=0;pave(i);dirt[i]=0;}}
    paths.push(Array.from({length:cy-q[1]-4},(_,i)=>[cx,cy-i]));
    const o=add(cx-4,q[1]-4,8,8,112,0,{castle:1,name:'DEMON CITADEL',svc:0});if(o)walk(o,1);}
  hall(guild,11,6,128,{name:'GUILD HALL',svc:0,tall:1});hall([guild[0]+14,guild[1]+6],8,5,112,{name:'CIVIC HALL',tall:1});
  /* frontage rows: a house north or west of each street point, door toward the street */
  const street=paths.flat();
  for(const gap of[1,2,5])for(let s=gap;s<street.length;s+=3){const[px,py]=street[s],where=district(px,py);if(where==='plaza'||where==='market')continue;
    const poor=where==='slum',side=hs(px+gap,py)&1,a=poor?3+hs(px,py)%2:4+hs(px,py)%3,b=poor?3:4+hs(py,px)%2,h=poor?44+hs(px,s)%22:72+hs(s,py)%70,
      x=side?px-gap-1-a:px-(a>>1),y=side?py-(b>>1):py-gap-1-b;
    if(district(x+(a>>1),y+(b>>1))==='plaza'||district(x+(a>>1),y+(b>>1))==='market')continue;
    const o=add(x,y,a,b,h,side,{slum:poor?1:0,tall:h>132?1:0});if(o)walk(o,gap+1);}
  const put=(x,y,p)=>{const i=at(x,y);if(inside(x,y)&&own[i]<0&&!W[i]&&g[i]<2){O[i]=p;tr[i]=0;}};
  for(let y=cy-ry;y<=cy+ry;y++)for(let x=cx-rx;x<=cx+rx;x++){if(!inside(x,y))continue;const i=at(x,y);if(evil)bio[i]=4;
    if(g[i]!==0||own[i]>=0||O[i])continue;const by=g[i-1]===1||g[i+1]===1||g[i-N]===1||g[i+N]===1,n=hs(x*5+1,y*3+2),where=district(x,y);
    if(by&&(x*7+y*13)%17===0)put(x,y,3);else if(where==='slum'){if(n<90)put(x,y,[2,9,12][n%3]);}
    else if(by&&n<60)put(x,y,[2,10,4,9][n%4]);else if(!by&&n<(evil?25:70))put(x,y,1);}
  /* market: rows of striped stalls with barrels and crates, aisles left open */
  for(let v=-9;v<=9;v+=4)for(let u=-9;u<=9;u+=3){const x=market[0]+u,y=market[1]+v;if(Math.abs(u)>2&&Math.hypot(u,v)<11)put(x,y,hs(x,y)%7<5?6:hs(x,y)&1?2:9);}
  put(cx-7,cy-7,7);put(cx+7,cy-7,14);put(cx-8,cy+7,8);
  for(const[u,v]of[[-10,-3],[10,-3],[-3,-11],[5,10]])put(cx+u,cy+v,3);
  for(const[u,v]of[[-6,6],[6,6]])put(cx+u,cy+v,5);
  /* bandits loiter on the slum's own alleys */
  const alleys=street.filter(([x,y])=>near(x,y,slum,20));
  for(let i=0;i<(evil?16:7)&&alleys.length;i++){const[x,y]=alleys[(i*alleys.length/(evil?16:7))|0];bandits.push({x:x+.5,y:y+.5,hx:x+.5,hy:y+.5,i:900+ci*20+i,k:evil?'fiend':'bandit'});}
  return{graph:roadGraph(paths),bandits,slum};}
function buildWorld(){
  /* the city is generated exactly as before, then copied in untouched */
  N=293;const old=city_=buildCity();relief();N=WIDE;if(!MAP)MAP=makeMap();
  const T=N*N,g=new Uint8Array(T),D=new Uint8Array(T),E=new Int8Array(T),O=new Uint8Array(T),W=new Uint8Array(T),own=new Int32Array(T).fill(-1),
    depth=new Uint8Array(T),bio=new Uint8Array(T),tr=new Uint8Array(T),off=new Float32Array((N+1)*(N+1)),B=[],[terr,riv,farm,tree_,peak,roadL]=K;
  const[px,py]=townAt(CITIES[0]),ox=px-122,oy=py-122,inCity=(x,y)=>x>=ox&&y>=oy&&x<ox+CITY&&y<oy+CITY;
  const mapAt=(x,y)=>{const mx=(x-KX)>>2,my=(y-KY)>>2;return mx<0||my<0||mx>=400||my>=184?-1:my*400+mx;};
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,m=mapAt(x+(noise(x,y,9)-.5)*12|0,y+(noise(x+900,y,9)-.5)*12|0),r=mapAt(x,y);
    if(m<0){g[i]=4;continue;}
    const e=EL[m],wet=e<.485||riv[m]!==terr[m]&&(riv[m]===C.t1||riv[m]===C.s1),road=r>=0&&roadL[r]!==peak[r];
    bio[i]=SN[m]&&e>=.485?1:e<.52?2:farm[m]!==riv[m]?3:0;
    if(road)g[i]=wet?7:1;else if(wet)g[i]=4;else if(peak[m]!==tree_[m])g[i]=8;else if(tree_[m]!==farm[m])tr[i]=hs(x,y)%6===0?1:0;}
  const pave=i=>{if(own[i]>=0)return;O[i]=0;tr[i]=0;g[i]=g[i]===4||g[i]===7?7:1;};
  /* towns: flat land first, then the organic generator */
  const dirt=new Uint8Array(T),lava=new Uint8Array(T),flat=new Uint8Array(T),graph={},bandits=[],radii=[];
  CITIES.forEach((c,ci)=>{if(!ci)return;const[cx,cy]=townAt(c),rx=ci===8?110:100,ry=ci===8?88:78,inside=(x,y)=>((x-cx)/rx)**2+((y-cy)/ry)**2<1;radii[ci]=[rx,ry];
    for(let y=cy-ry;y<=cy+ry;y++)for(let x=cx-rx;x<=cx+rx;x++)if(inside(x,y)){const i=y*N+x;tr[i]=O[i]=bio[i]=0;flat[i]=1;if(g[i]===4||g[i]===8||g[i]===9)g[i]=0;else if(g[i]===7)g[i]=1;}
    const t=townGen(ci,cx,cy,rx,ry,{g,O,W,own,bio,tr,dirt,lava,B,pave});graph[c[0]]=t.graph;bandits.push(...t.bandits);});
  /* paste the city */
  for(let y=0;y<CITY;y++)for(let x=0;x<CITY;x++){const j=y*293+x,i=(y+oy)*N+x+ox;g[i]=old.g[j];D[i]=old.D[j];E[i]=old.E[j];O[i]=old.O[j];W[i]=old.W[j];own[i]=old.own[j];depth[i]=old.depth[j];bio[i]=tr[i]=0;}
  for(let y=0;y<=CITY;y++)for(let x=0;x<=CITY;x++)off[(y+oy)*(N+1)+x+ox]=old.off[y*294+x];
  const town=B.length;B.unshift(...old.B.map(b=>({...b,x:b.x+ox,y:b.y+oy,key:b.key+ox+oy,seed:b.y*293+b.x+1})));
  for(let k=old.B.length;k<B.length;k++)B[k].i=B[k].id=k;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;if(own[i]>=0&&!inCity(x,y))own[i]+=old.B.length;}
  /* edges: city rivers run on and taper out, a ring road meets every city street and every minimap road */
  const side=(p,d)=>[[ox+p,oy-1-d,p,0,1,0],[ox+p,oy+CITY+d,p,CITY-1,1,0],[ox-1-d,oy+p,0,p,0,1],[ox+CITY+d,oy+p,CITY-1,p,0,1]];
  for(let p=0;p<CITY;p++)for(let d=0;d<48;d++)for(const[x,y,u,v,du,dv]of side(p,d)){let wet=true;const s=d/12|0;
    for(let k=-s;k<=s;k++)if(old.g[(v+dv*k)*293+u+du*k]!==4)wet=false;
    if(wet){const i=y*N+x;g[i]=g[i]===1||g[i]===7?7:4;bio[i]=tr[i]=0;}}
  for(let p=-6;p<CITY+6;p++)for(const d of[3,4])for(const[x,y]of side(p,d))pave(y*N+x);
  for(let p=0;p<CITY;p++)for(let d=0;d<3;d++)for(const[x,y,u,v]of side(p,d)){const t=old.g[v*293+u];if(t===1||t===7)pave(y*N+x);}
  /* join every walkable pocket to the start town, by bridge or mountain pass */
  const seen=new Uint8Array(T),from=new Int32Array(T),q=new Int32Array(T),walk=i=>g[i]!==2&&g[i]!==4&&g[i]!==8,step=[1,-1,N,-N];
  const flood=(s,mark,list)=>{let h=0;seen[s]=mark;list.push(s);while(h<list.length){const k=list[h++];for(const d of step){const n=k+d;if(n>=0&&n<T&&!seen[n]&&walk(n)){seen[n]=mark;list.push(n);}}}};
  const[sx,sy]=[px,py+9],main=[];flood(sy*N+sx,1,main);
  let tail=0;from.fill(-1);for(const k of main){q[tail++]=k;from[k]=k;}
  for(let h=0;h<tail;h++)for(const d of step){const n=q[h]+d;if(n>=0&&n<T&&from[n]<0&&g[n]!==2){from[n]=q[h];q[tail++]=n;}}
  for(let i=0;i<T;i++)if(!seen[i]&&walk(i)){const part=[];flood(i,2,part);if(part.length<30){for(const k of part){tr[k]=O[k]=0;g[k]=8;}continue;}
    for(let k=i;seen[k]!==1&&from[k]!==k;k=from[k]){pave(k);if(k%N<N-1&&g[k+1]!==2)pave(k+1);seen[k]=1;}}
  /* fBm landforms in quantized tiers, calmed near anything built, walked or wet */
  const dist=new Uint8Array(T).fill(99),q2=[];
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;if(g[i]!==0||flat[i]||inCity(x,y)||x>ox-9&&x<ox+CITY+8&&y>oy-9&&y<oy+CITY+8){dist[i]=0;q2.push(i);}}
  for(let h=0;h<q2.length;h++){const k=q2[h];if(dist[k]<20)for(const d of step){const n=k+d;if(n>=0&&n<T&&g[k]!==8&&dist[n]>dist[k]+1){dist[n]=dist[k]+1;q2.push(n);}}}
  for(let i=N*4;i<T-N*4;i++){const x=i%N,y=i/N|0;if(g[i]!==0||inCity(x,y)||dist[i]<5)continue;
    const h=Math.max(0,Math.min(1,(fbm(x+(noise(x,y,23)-.5)*30,y+(noise(x,y+700,23)-.5)*30)-.28)/.44));
    E[i]=Math.min(5,Math.floor(Math.pow(h,2.2)*6),Math.floor((dist[i]-4)/3));}
  /* mountains, water depth, foothills */
  for(let i=N*4;i<T-N*4;i++){const x=i%N,y=i/N|0;if(inCity(x,y))continue;
    if(g[i]===8){let r=1;while(r<4&&[r,-r,r*N,-r*N].every(d=>g[i+d]===8))r++;E[i]=r+1+hs(x>>1,y>>1)%2;}
    else if(g[i]===4){E[i]=-1;let d=0;while(d<2&&[-1,1,-N,N].every(o=>g[i+o*(d+1)]===4||g[i+o*(d+1)]===7))d++;depth[i]=d;}
    else if(g[i]===0&&[3,-3,3*N,-3*N].some(d=>g[i+d]===8))g[i]=9;}
  /* grass stairs up the tiers, then clustered meadow planting */
  for(let i=N*4;i<T-N*4;i++){const x=i%N,y=i/N|0;if(g[i]!==0||inCity(x,y))continue;
    if(E[i-N]===E[i]+1&&E[i+N]===E[i]&&g[i-N]===0&&hs(x,y)%7===0){g[i]=6;D[i]=4;tr[i]=0;continue;}
    if(bio[i]||E[i]>2||tr[i]||dist[i]<2)continue;const n=hs(x,y);
    if(noise(x,y,7)>.66&&n%7===0)O[i]=10;else if(noise(x+500,y,9)>.68&&n%9===0)tr[i]=2;else if(n%113===0)tr[i]=1;}
  const roads=old.roads.map(i=>(i/293|0)*N+oy*N+i%293+ox),far=[];for(let i=0;i<T;i+=7)if(g[i]===1&&!inCity(i%N,i/N|0))far.push(i);
  for(const l of LANDMARKS){l[1]+=ox;l[2]+=oy;}
  /* Hearthgate keeps its layout; it gains a graph, a monument, a guild hall name and a slum quarter */
  graph[CITIES[0][0]]=roadGraph(old.paths.map(p=>p.map(([x,y])=>[x+ox,y+oy])));
  {const sx=ox+38,sy=oy+190;
    for(const b of B.slice(0,town))if(!b.castle&&Math.hypot(b.x-sx,b.y-sy)<26)b.slum=1;
    graph[CITIES[0][0]].nodes.filter(([x,y])=>Math.hypot(x-sx,y-sy)<18&&g[y*N+x]===1).filter((_,i)=>i%3===0).slice(0,7)
      .forEach(([x,y],i)=>bandits.push({x:x+.5,y:y+.5,hx:x+.5,hy:y+.5,i:900+i,k:'bandit'}));
    const hall=B.slice(0,town).filter(b=>!b.castle&&!b.nodoor&&!b.slum).sort((a,b)=>Math.hypot(a.x-px,a.y-py)-Math.hypot(b.x-px,b.y-py)||b.a*b.b-a.a*a.b).slice(0,12).sort((a,b)=>b.a*b.b-a.a*a.b)[0];
    if(hall)Object.assign(hall,{name:'GUILD HALL',svc:0});
    const m=(py-8)*N+px+6;if(own[m]<0&&g[m]===1)O[m]=14;}
  city_={g,B,E,D,O,W,own,roads,far,depth,bio,tr,off,ox,oy,old,dirt,lava,graph,bandits,radii};return city_;}
/* snow, sand and wheat are the grass pixel tiles recoloured */
const remap=(d,b)=>b?d.map(c=>{if(c===CLEAR)return c;const n=parseInt(PALETTE[c].slice(1),16),r=n>>16,g=n>>8&255,u=n&255;if(g<r||g<=u)return c;
  const k=Math.max(0,Math.min(4,(r*.3+g*.6+u*.1-55)/30|0));return[[SNOW[0],SNOW[1],SNOW[1],SNOW[2],SNOW[2]],[WOOD3[2],C.pa2,C.p1,C.pa1,C.pa0],[WOOD3[1],WOOD3[2],LIT[1],LIT[2],LIT[3]],[INK,INK,STONE[0],STONE[0],STONE[1]]][b-1][k];}):d;
function bakeBiomes(){tiles.dirt=tiles.road.map((t,n)=>t.map((c,i)=>c===CLEAR?c:hs(i+n*512,7)%11===0?WOOD3[1]:hs(i,n+3)%5===0?WOOD3[2]:C.pa2));
  tiles.bio=[0,1,2,3,4].map(b=>tiles.grass.map(t=>remap(t,b)));slopes.clear();}
/* the part of the world the screen shows, in the same tile space as every marker */
function viewBox(h,to,l,t,w,ht){const p=[[-240,-160],[240,-160],[240,110],[-240,110]].map(([X,Y])=>to(h.x+(X/16+Y/8)/2,h.y+(Y/8-X/16)/2));
  p.forEach((a,i)=>{const b=p[(i+1)%4];for(let k=0;k<=1;k+=.02){const x=a[0]+(b[0]-a[0])*k|0,y=a[1]+(b[1]-a[1])*k|0;if(x>=l&&y>=t&&x<l+w&&y<t+ht)F.d[y*480+x]=C.white;}});}
/* ---------- full map: facility key and zoom ---------- */
const KEY=['GUILD','APOTHECARY','SMITHY','TAVERN','SCRIBE','TAILOR','BAKERY'],TPP=[4.8,2.4,1.2,.6];
const shown=loadKey('facilities',KEY.map(()=>true));let zoom=0,mapKey='';const mapBuf=new Uint8Array(344*220);
const zoomBy=d=>zoom=Math.max(0,Math.min(3,zoom+d));
addEventListener('wheel',e=>{if(hero_&&showMap)zoomBy(e.deltaY<0?1:-1);},{passive:true});
function bigMap(h){const L=6,T=24,w=344,ht=220,z=TPP[zoom];
  /* zoom 0 shows the whole kingdom; closer levels follow the player */
  const x0=zoom?h.x-w*z/2:KX-(w*z-1600)/2,y0=zoom?h.y-ht*z/2:KY-(ht*z-736)/2,key=zoom+','+(x0/z|0)+','+(y0/z|0);
  if(key!==mapKey){mapKey=key;for(let j=0;j<ht;j++)for(let i=0;i<w;i++){const x=x0+i*z|0,y=y0+j*z|0;let c=ROOF[1][2];
    if(x>=0&&y>=0&&x<N&&y<N){const k=y*N+x,t=city_.g[k],b=city_.bio[k],n=zoom>1?hs(x*3+(i&1),y*3+(j&1)):500;
      c=t===4?ROOF[1][n<80?1:2]:t===7?WOOD3[2]:t===1?STONE[n<200?2:3]:t===8?(city_.E[k]>4?SNOW[2]:STONE[n<300?0:1]):
        t===2&&zoom?(city_.own[k-1]!==city_.own[k]||city_.own[k-N]!==city_.own[k]?INK:ROOF[(city_.B[city_.own[k]].roof||0)%ROOF.length][1]):
        zoom&&city_.E[k]!==city_.E[k+N]?STONE[1]:b===1?SNOW[n<120?1:2]:b===2?C.pa2:b===3?LIT[n<300?1:2]:city_.tr[k]||(!zoom&&city_.tr[k+1])?GRASS[0]:GRASS[n<150?1:2];
      if(zoom===3&&city_.O[k]===10&&n<300)c=C.white;}
    mapBuf[j*w+i]=c;}}
  scrap(2,2,476,266,8);F.rect(L-2,T-2,w+4,ht+4,INK);for(let j=0;j<ht;j++)F.d.set(mapBuf.subarray(j*w,(j+1)*w),(T+j)*480+L);
  const to=(x,y)=>[L+(x-x0)/z|0,T+(y-y0)/z|0],mark=(x,y,m,fn)=>{const[X,Y]=to(x,y);if(X>L+m&&Y>T+m&&X<L+w-m&&Y<T+ht-m)fn(X,Y);};
  if(zoom>=2)for(const b of city_.B){const k=b.castle?0:title_i(b)[1];if(k!==undefined&&shown[k])mark(b.x+b.a/2,b.y+b.b/2,8,(X,Y)=>{F.rect(X-7,Y-7,14,14,INK);F.rect(X-6,Y-6,12,12,C.pa2);art(ICON[k],X-5,Y-5,1);});}
  if(zoom>=2)for(const n of folk)mark(n.x,n.y,2,(X,Y)=>F.rect(X,Y,2,2,LIT[3]));
  if(zoom)viewBox(h,to,L,T,w,ht);else for(const c of CITIES)mark(...townAt(c),30,(X,Y)=>mid(c[0],X,Y,C.white,1,INK));
  mark(h.x,h.y,3,(X,Y)=>{F.rect(X-2,Y-2,5,5,INK);F.rect(X-1,Y-1,3,3,(uiT*4&1)?C.white:C.r1);});
  mid('KINGDOM MAP',178,9,C.r0);
  KEY.forEach((n,k)=>{const y=24+k*24;button('key'+k,n+(shown[k]?'':' OFF'),372,y,102,()=>{shown[k]=!shown[k];keep('facilities',shown);},20,shown[k]);art(ICON[k],356,y+4,1);});
  button('zout','-',356,196,56,()=>zoomBy(-1),20);button('zin','+',418,196,56,()=>zoomBy(1),20);
  button('map','CLOSE',356,224,118,()=>showMap=false,20);
  if(zoom<2)mid('ZOOM IN FOR MARKERS',178,251,C.b0);else mid('ZOOM '+(zoom+1)+' OF 4',178,251,C.b0);}
bakeRoomArt();
const render1=render;
render=function(t){roomScene=null;render1(t);if(roomScene&&hero_&&inside!==null&&!book)lightRoom();};
