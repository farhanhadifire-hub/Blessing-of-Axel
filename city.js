'use strict';
/* ---------- isometric city ---------- */
const rgb=h=>{ /* 8-bit palette holds 255 colours (255 = clear): reuse a near match, add only if there is room */
  let best=1e9,at=0;LUT.forEach((q,i)=>{const d=((q&255)-(h>>16))**2+((q>>8&255)-(h>>8&255))**2+((q>>16&255)-(h&255))**2;if(d<best&&i!==CLEAR){best=d;at=i;}});
  if(best<300||PALETTE.length>=CLEAR)return at;
  def('iso'+h,'#'+h.toString(16).padStart(6,'0'));LUT.push((0xff000000|(h&255)<<16|h&0xff00|h>>16)>>>0);return COL['iso'+h];};
const ramp=s=>s.split(' ').map(h=>rgb(parseInt(h,16)));
const INK=rgb(0x2e222f),WALL=['6e5a4e 9e8271 c7ab93','7a4a52 a8606a cf8a80','4c5a78 6d80a6 9badc9','8a6a3e c09050 e8c078','4a6a5a 68907a 92b89a','96908a c4beb2 e6e0d0','6a4a70 8e6496 b88ab8','8a4a36 b86a44 dc9866'].map(ramp),
 ROOF=['8a2f3c b8434a e06c5a','24506a 2f7a8c 4fa8a0','3a3a68 545496 7a76c0','5c3a2c 88583a b48050','2f5a3a 47804a 74aa58','8a5a1e c08a28 ecbc48','4a3d4e 6c5a70 93809a','7a2e62 a8447e d070a0'].map(ramp),
 GRASS=ramp('1e5a48 2f7d4c 55a552 8fca5a d2ea78'),STONE=ramp('4a4458 6a6478 8c879a b4afbc'),LIT=ramp('c0602c f0a038 ffd860 fff4b8');
let N=293;const KX=64,KY=496,WIDE=1728,CITY=243,S=CITY-140,LV=20,SECT=[['GUILD WARD',0,2],['MARKET',3,5],['FORGE ROW',7,6],['TEMPLE HILL',5,1],['ARCANUM',6,2],['HARBOUR',2,1],['NOBLE QUARTER',1,7],['OLD TOWN',4,3]],
 CENTRE=[[122,122],[174,108],[187,187],[115,42],[45,52],[38,190],[194,42],[111,198]];
const rn=(i,k)=>hs(i*31+k*7,k*131+i)/997,pick_i=(i,k,n)=>(rn(i,k)*n)|0;
const sector=(x,y)=>CENTRE.reduce((b,[a,c],i)=>Math.hypot(x-a,y-c)<Math.hypot(x-CENTRE[b][0],y-CENTRE[b][1])?i:b,0);
let city_=null,sprites=new Map(),showMap=false;
/* a door sits on whichever visible face meets the street: side 0 = +y face, side 1 = +x face */
const doorPt=(b,out=0)=>b.side?[b.x+b.a+out,b.y+b.b/2]:[b.x+b.a/2,b.y+b.b+out];
function buildCity(){
  const g=new Uint8Array(N*N),D=new Uint8Array(N*N),E=new Int8Array(N*N),O=new Uint8Array(N*N),own=new Int32Array(N*N).fill(-1),B=[];
  const at=(x,y)=>y*N+x,inC=(x,y)=>x>1&&y>1&&x<CITY&&y<CITY;
  const rect=(x0,y0,x1,y1,fn)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)fn(at(x,y),x,y);},paths=[];
  /* winding river and a second canal, sunk below street level */
  for(let y=0;y<CITY;y++){const c=Math.round(78+14*Math.sin(y/31)+6*Math.sin(y/13));rect(c,y,c+6,y,i=>{g[i]=4;E[i]=-1;});}
  for(let x=0;x<CITY;x++){const c=Math.round(160+10*Math.sin(x/27));rect(x,c,x,c+3,i=>{g[i]=4;E[i]=-1;});}
  /* irregular stone terraces: temple hill, noble tier, castle crown */
  const raise=(l)=>i=>{E[i]=l;};
  rect(98,26,130,58,raise(1));rect(110,22,138,44,raise(1));
  rect(168,24,214,62,raise(1));rect(180,14,226,48,raise(1));rect(184,18,212,44,raise(2));
  const pave=(x,y)=>{if(!inC(x,y))return;const i=at(x,y);if(g[i]===5)return;if(g[i]===4){g[i]=7;E[i]=0;}else if(g[i]===0)g[i]=1;};
  /* Catmull-Rom through the waypoints; two-point streets get a bowed midpoint so nothing runs dead straight */
  const road=(pts,w,wob)=>{const path=[];paths.push(path);
    if(pts.length===2){const[[ax,ay],[bx,by]]=pts,len=Math.hypot(bx-ax,by-ay);if(len>20){const o=(hs(ax,by)&1?1:-1)*len*.12;pts=[pts[0],[(ax+bx)/2-(by-ay)/len*o,(ay+by)/2+(bx-ax)/len*o],pts[1]];}}
    for(let k=0;k<pts.length-1;k++){const p0=pts[k-1]||pts[k],p1=pts[k],p2=pts[k+1],p3=pts[k+2]||p2,len=Math.hypot(p2[0]-p1[0],p2[1]-p1[1]);
      for(let s=0;s<=len*2.5;s++){const t=s/(len*2.5),at=n=>.5*(2*p1[n]+(p2[n]-p0[n])*t+(2*p0[n]-5*p1[n]+4*p2[n]-p3[n])*t*t+(3*p1[n]-p0[n]-3*p2[n]+p3[n])*t*t*t),
        o=Math.sin(t*Math.PI)*Math.sin(t*5+k+p1[0])*Math.min(wob,len/14),x=Math.round(at(0)-(p2[1]-p1[1])/len*o),y=Math.round(at(1)+(p2[0]-p1[0])/len*o);
        if(inC(x,y))path.push([x,y]);for(let v=0;v<w;v++)for(let u=0;u<w;u++)pave(x+u-(w>>1),y+v-(w>>1));}}};
  /* stairs first so streets meet them */
  const stair=(x,y,E0)=>rect(x,y,x+4,y,i=>{g[i]=5;E[i]=E0;D[i]=4;});
  stair(113,58,0);stair(192,62,0);stair(192,44,1);
  road([[122,122],[115,90],[115,60]],5,5);road([[115,57],[118,40],[104,30]],3,3);
  road([[122,122],[158,96],[194,64]],5,8);road([[194,61],[194,46]],5,0);road([[194,43],[198,33]],5,0);road([[194,54],[172,34]],3,4);
  road([[122,122],[170,96],[200,72],[242,72]],5,4);road([[122,122],[96,150],[72,200],[72,242]],5,5);
  road([[122,122],[70,110],[4,122]],5,9);road([[122,122],[187,187],[236,214]],4,10);
  road([[122,122],[45,52],[4,30]],3,11);road([[70,110],[38,190],[6,226]],3,8);road([[122,130],[111,198],[150,236]],3,9);road([[187,187],[120,214],[72,214]],3,7);road([[174,108],[226,130],[230,200],[187,187]],3,6);
  /* ring streets around the fountain, then walks that follow the river and canal banks */
  const dry=(x,y)=>{if(inC(x,y)){const i=at(x,y);if(g[i]===0&&E[i]===0)g[i]=1;}};
  for(const[rad,wob,w]of[[20,1.5,3],[46,5,3],[74,8,2]])for(let t=0;t<6.283;t+=.4/rad){const r=rad+Math.sin(t*3+rad)*wob*.6+Math.sin(t*7)*wob*.4,x=Math.round(122+Math.cos(t)*r),y=Math.round(122+Math.sin(t)*r);
    for(let v=0;v<w;v++)for(let u=0;u<w;u++){if(rad<30)pave(x+u,y+v);else dry(x+u,y+v);}}
  for(let y=3;y<CITY-3;y++){const c=Math.round(78+14*Math.sin(y/31)+6*Math.sin(y/13));for(const o of[-5,-4,10,11])dry(c+o,y);}
  for(let x=3;x<CITY-3;x++){const c=Math.round(160+10*Math.sin(x/27));for(const o of[-4,-3,7,8])dry(x,c+o);}
  /* central plaza, market square, tavern courtyard */
  const disc=(cx,cy,r)=>rect(cx-r,cy-r,cx+r,cy+r,(i,x,y)=>{if(Math.hypot(x-cx,y-cy)<r+Math.sin(x*1.7+y))pave(x,y);});
  disc(122,122,13);disc(172,112,10);disc(174,105,6);disc(108,200,8);
  /* crooked alleys branching off the streets */
  for(let a=0,made=0;a<14000&&made<260;a++){let x=(rn(a,1)*CITY)|0,y=(rn(a,2)*CITY)|0;if(!inC(x,y)||g[at(x,y)]!==1)continue;
    made++;let h=rn(a,3)*6.283;const l=E[at(x,y)],len=14+(rn(a,4)*30|0);
    for(let t=0;t<len;t++){h+=(rn(a,10+t)-.5)*.35+Math.sin(a)*.07;x+=Math.cos(h);y+=Math.sin(h);const X=x|0,Y=y|0;if(!inC(X,Y)||E[at(X,Y)]!==l||g[at(X,Y)]>1)break;pave(X,Y);pave(X+1,Y);pave(X,Y+1);}}
  /* buildings: wings are [dx,dy,width,depth,height,noDoor] */
  const SHAPES={town:[[0,0,2,4,122]],deep:[[0,0,3,5,100]],hall:[[0,0,7,3,82]],ell:[[0,0,5,3,90],[0,3,2,3,70,1]],tee:[[0,0,7,2,78,1],[2,2,3,3,98]],tower:[[0,0,3,3,156]],cot:[[0,0,3,3,58]],house:[[0,0,4,3,76]],wide:[[0,0,5,4,90]],nook:[[0,0,2,2,64]],loft:[[0,0,3,4,132]],step:[[0,0,3,3,86],[3,1,3,3,72]]};
  const THEME=[['hall','ell','house','wide','tee'],['town','town','house','ell','deep'],['hall','wide','cot','ell','deep'],['tower','hall','tee','house'],['tower','tower','town','ell','cot'],['cot','cot','house','town'],['wide','tee','ell','tower','hall'],['town','deep','cot','ell','house']],
    ROOFS=[[0,5],[5,1,0],[3,6],[1,2],[2,7],[4,3],[2,0],[3,4,6]],WALLS=[[0,2],[5,0,7],[3,7],[5,2],[6,2],[4,3],[5,6],[7,3,1]];
  const clear=(x,y,l,id)=>{if(!inC(x,y)||x>=CITY-2||y>=CITY-2)return false;const i=at(x,y);if(g[i]!==0||E[i]!==l||O[i])return false;
    for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const o=own[at(x+u,y+v)];if(o>=0&&B[o].id!==id)return false;}return true;};
  let id=0;const used={};
  const span=(name,side)=>SHAPES[name].reduce(([w,h],[dx,dy,a,b])=>side?[Math.max(w,dy+b),Math.max(h,dx+a)]:[Math.max(w,dx+a),Math.max(h,dy+b)],[0,0]);
  const build=(x,y,name,force,side=0)=>{const wings=side?SHAPES[name].map(([dx,dy,a,b,h,nd])=>[dy,dx,b,a,h,nd]):SHAPES[name],l=E[at(x,y)]||0,me=id;
    for(const[dx,dy,a,b]of wings)for(let v=0;v<b;v++)for(let u=0;u<a;u++)if(!clear(x+dx+u,y+dy+v,l,me))return false;
    if(!force&&(used[name]||[]).some(([p,q])=>Math.hypot(x-p,y-q)<6))return false;
    /* the doorstep must not be another house, water or a cliff */
    const[mx,my,ma,mb]=wings[0],fx=side?x+mx+ma:x+mx+(ma>>1),fy=side?y+my+(mb>>1):y+my+mb,f=at(fx,fy);if(!inC(fx,fy)||g[f]===2||g[f]===4||E[f]!==l)return false;
    const s_=sector(x,y),roof=ROOFS[s_][rn(me,61)*ROOFS[s_].length|0],wall=WALLS[s_][rn(me,62)*WALLS[s_].length|0],hv=(rn(me,63)*18|0)-6;
    for(const[dx,dy,a,b,h,nd]of wings){const i=B.length;B.push({i,id:me,x:x+dx,y:y+dy,a,b,s:s_,h:h+hv,roof,wall,nodoor:nd,side,e:l,key:x+dx+y+dy+(a+b)/2});rect(x+dx,y+dy,x+dx+a-1,y+dy+b-1,j=>{g[j]=2;own[j]=i;});}
    (used[name]=used[name]||[]).push([x,y]);id++;return true;};
  /* the castle, then a hand-set tavern courtyard */
  rect(194,22,201,29,i=>{g[i]=2;own[i]=B.length;});B.push({i:0,id:id++,x:194,y:22,a:8,b:8,castle:1,side:0,s:6,e:2,key:224});
  for(const[x,y,n,side]of[[99,188,'wide',0],[108,187,'hall',0],[97,196,'town',1],[104,207,'ell',0]])build(x,y,n,1,side);
  const shapeFor=(x,y,k)=>{const T=[...THEME[sector(x,y)],'step','loft','nook','cot','house'];return T[rn(k,23)*T.length|0];};
  const front=(rx,ry,side,k,gap)=>{if(!inC(rx,ry)||Math.hypot(rx-122,ry-122)<12||Math.hypot(rx-172,ry-112)<11)return false;
    const name=shapeFor(rx,ry,k),[w,h]=span(name,side),x=side?rx-gap-w:rx-(w>>1),y=side?ry-(h>>1):ry-gap-h;
    if(Math.hypot(Math.max(x-122,0,122-x-w),Math.max(y-122,0,122-y-h))<12)return false; /* keep the fountain plaza open */
    return build(x,y,name,0,side);};
  /* shared courtyards: a paved court reached by a garden lane, houses on the two sides that can show their doors */
  const open=(x,y,r)=>{for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u++){const i=at(x+u,y+v);if(!inC(x+u,y+v)||g[i]!==0||E[i]!==0||own[i]>=0)return false;}return true;};
  const courts=[];
  for(let t=0,made=0;t<5000&&made<34;t++){const cx=12+(rn(t,71)*(CITY-24)|0),cy=12+(rn(t,72)*(CITY-24)|0);if(!open(cx,cy,6)||courts.some(([p,q])=>Math.hypot(p-cx,q-cy)<20))continue;
    /* straight-line search for the nearest street to the east or south */
    let lane=null;for(const[du,dv]of[[1,0],[0,1]]){const path=[];for(let k=3;k<26;k++){const x=cx+du*k,y=cy+dv*k;if(!inC(x,y))break;const j=at(x,y);if(g[j]===1){if(!lane||path.length<lane.length)lane=path;break;}if(g[j]!==0||E[j]!==0)break;path.push([x,y]);}}
    if(!lane)continue;made++;courts.push([cx,cy]);
    for(const[x,y]of lane){pave(x,y);}
    rect(cx-2,cy-2,cx+2,cy+2,(i,x,y)=>pave(x,y));
    for(const k of[-2,2])front(cx+k,cy-2,0,t+k,0);
    for(const k of[-1,2])front(cx-2,cy+k,1,t+k+9,0);
    O[at(cx,cy)]=[1,8,1,10][made%4];O[at(cx+2,cy+2)]=4;}
  /* frontage rows: walk every street tile and set a house just north or west of it, door toward the street */
  {const lane=[];for(let y=2;y<CITY-2;y++)for(let x=2;x<CITY-2;x++)if(g[at(x,y)]===1)lane.push([x,y,hs(x,y)]);
   lane.sort((a,b)=>a[2]-b[2]||a[1]-b[1]||a[0]-b[0]);
   for(const gap of[0,1,2])lane.forEach(([x,y],k)=>{const first=hs(y,x)&1;for(const side of[first,1-first])front(x,y,side,k*3+gap+side,gap);});}
  /* market rows: stalls in two gentle arcs on the market square */
  for(const r of[5,8])for(let t=.3;t<5.9;t+=3.4/r){const x=Math.round(172+Math.cos(t)*r),y=Math.round(112+Math.sin(t)*r),i=at(x,y);if(own[i]<0&&g[i]<2)O[i]=6;}
  /* props: 1 tree 2 barrel 3 lamp 4 wood bench 5 stone bench 6 stall 7 fountain 8 well 9 crates 10 flowers 11 signpost 12 bin */
  const PROPS=[[1,4,10,11],[6,9,2,6,12],[9,2,9,12,8],[5,1,10,5],[1,3,11,8],[2,1,9,10,4],[10,5,1,10],[2,4,8,12,1,10]];
  const put=(x,y,p)=>{const i=at(x,y);if(own[i]<0&&g[i]<2&&!O[i])O[i]=p;};
  for(let y=3;y<CITY-3;y++)for(let x=3;x<CITY-3;x++){const i=at(x,y);if(g[i]!==0||own[i]>=0)continue;
    const by=g[i-1]===1||g[i+1]===1||g[i-N]===1||g[i+N]===1,r=hs(x*5+1,y*3+2),L=PROPS[sector(x,y)];
    if(O[i])continue;
    if(by&&(x*7+y*13)%11===0)put(x,y,3);
    else if(r<(by?220:75)){const p=by?L[hs(y,x)%L.length]:[1,1,1,10][r%4];if(![[-1,0],[-2,0],[0,-1],[0,-2],[-1,-1],[1,-1]].some(([u,v])=>O[at(x+u,y+v)]===p)||p===1)put(x,y,p);}}
  for(let k=0;k<60;k++){const x=163+(rn(k,31)*19|0),y=104+(rn(k,32)*17|0);if(![[0,0],[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,-1]].some(([u,v])=>O[at(x+u,y+v)]))put(x,y,k%7===6?9:6);}
  for(const[x,y]of[[114,127],[170,116],[110,195],[117,62],[191,66],[238,76],[75,236],[42,188]]){O[at(x,y)]=0;put(x,y,13);}
  for(const[x,y]of[[114,127],[165,116],[103,199],[118,62],[190,66],[76,124]])put(x,y,13);
  put(122,122,7);put(176,103,8);put(108,200,8);
  for(const[x,y,p]of[[117,119,4],[127,120,5],[119,128,5],[128,127,4],[113,115,3],[131,116,3],[115,132,3],[130,133,10],[125,112,11],[105,198,4],[111,203,2],[112,198,9],[110,125,1],[134,124,1]])put(x,y,p);
  /* every door gets a flagstone walkway to the road network */
  const W=new Uint8Array(N*N),stoop=[];
  {const net=new Uint8Array(N*N),walkable=k=>k===1||k===5||k===6||k===7;
   const ht=(x,y,u,v)=>{const i=at(x,y),d=D[i];return E[i]+(d===1?u:d===2?1-u:d===3?v:d===4?1-v:0);};
   const level=(x,y,X,Y)=>Math.abs(ht(x,y,.5+(X-x)*.5,.5+(Y-y)*.5)-ht(X,Y,.5-(X-x)*.5,.5-(Y-y)*.5))<=.45;
   const DIR=[[0,1],[1,0],[-1,0],[0,-1]],flood=[at(122,122)];net[flood[0]]=1;
   while(flood.length){const i=flood.pop(),x=i%N,y=i/N|0;for(const[a,b]of DIR){const X=x+a,Y=y+b,j=at(X,Y);if(inC(X,Y)&&!net[j]&&walkable(g[j])&&level(x,y,X,Y)){net[j]=1;flood.push(j);}}}
   /* cheapest route: grass costs 1, a boardwalk over water costs 5 */
   const route=(sx,sy,l)=>{const s=at(sx,sy),cost=new Map([[s,0]]),from=new Map(),q=[[s]];
     if(!inC(sx,sy)||g[s]===2||g[s]===8||(g[s]!==4&&E[s]!==l&&!D[s]))return null;
     for(let c=0;c<q.length&&c<400;c++)for(const i of q[c]||[]){if(cost.get(i)!==c)continue;
       if(net[i]){const p=[];for(let k=i;k!==undefined;k=from.get(k))p.push(k);return p;}
       const x=i%N,y=i/N|0;for(const[a,b]of DIR){const X=x+a,Y=y+b,j=at(X,Y);if(!inC(X,Y)||g[j]===2||g[j]===8)continue;
         const wet=g[j]===4;if(!wet&&g[i]!==4&&!level(x,y,X,Y))continue;if(wet&&g[i]!==4&&E[i]!==0)continue;if(!wet&&g[i]===4&&E[j]!==0)continue;
         const n=c+(wet?5:1);if(n<(cost.get(j)??1e9)){cost.set(j,n);from.set(j,i);(q[n]=q[n]||[]).push(j);}}}
     return null;};
   const lay=i=>{if(net[i])return;O[i]=0;if(g[i]===4){g[i]=7;E[i]=0;}else if(g[i]===0||g[i]===9)g[i]=1;if(g[i]!==5&&g[i]!==6)W[i]=1;net[i]=1;};
   const doorTiles=b=>{const len=b.side?b.b:b.a,m=(b.side?b.y:b.x)+len/2;return(len%2?[Math.floor(m)]:[m-1,m]).map(k=>b.side?[b.x+b.a,k]:[k,b.y+b.b]);};
   for(const b of B){if(b.nodoor)continue;const xs=doorTiles(b);
     let paths=xs.map(([x,y])=>route(x,y,b.e)),ok=paths.some(p=>p);
     if(!ok){b.nodoor=1;b.sealed=1;continue;} /* nowhere to lead: no door is drawn */
     paths.forEach(p=>p&&p.forEach(lay));
     for(const[x,y]of xs){const i=at(x,y);if(inC(x,y)&&g[i]!==2&&g[i]!==8){O[i]=0;if(net[i])W[i]=1;}}
     stoop.push(b.i);b.stoop=1;}
   for(const b of B)if(b.stoop)for(const[x,y]of doorTiles(b))if(inC(x,y))O[at(x,y)]=0;
  }
  const land=landscape(g);
  for(let i=0;i<N*N;i++){const x=i%N,y=i/N|0;if(x>=CITY||y>=CITY){E[i]=land.E[i];D[i]=land.D[i];}}
  const roads=[];for(let i=0;i<N*N;i++)if(g[i]===1&&i%N<CITY&&(i/N|0)<CITY)roads.push(i);
  return{g,B,E,D,O,W,own,roads,depth:land.depth,paths};
}
const SHOPKIND=[['GUILD HALL',0],['APOTHECARY',1],['SMITHY',2],['TAVERN',3],['SCRIPTORIUM',4],['TAILOR',5],['BAKERY',6],['HOUSE'],['COTTAGE'],['LODGE'],['WORKSHOP'],['MANOR']];
const title_i=b=>{if(b.name)return[b.name,b.svc];if(b.slum)return['HOVEL'];if(b.castle)return['ROYAL CASTLE',0];const k=SHOPKIND[pick_i(b.i,8,SHOPKIND.length)];return[['OLD','RED','MOSS','GOLD','MOON','FOX','OAK','STAR','IVY','CROW','SALT','EMBER'][pick_i(b.i,9,12)]+' '+k[0],k[1]];};
const H3=s=>ramp(s),STUCCO=['b97a34 e0a44a f6c86a','a84a40 d06a55 ec9270','c0a478 e8d4a8 fbeeca','a85a72 d07e90 eca8b0','5f8a6a 86b088 b0d4a4','5a7a9a 7ea4c0 a8c8dc'].map(H3),TILE=['8a2c24 bc4430 e4704a','8a2c24 bc4430 e4704a','9a4a1c cc6c28 f09a44','2a6a4a 3c9060 68b880','2c4a86 4470b8 70a0dc'].map(H3),WOOD=H3('4a2a1c 74462a a06c40'),SHUT=H3('2c6a54 3c8a70 2e5a90'),GLASS=H3('3a5a8a 6a9ac8 bce0f4');
function bake(b){
  let sp=sprites.get(b.i);if(sp)return sp;
  const{i,a,b:d,castle}=b,H=castle?112:b.h,R=castle?20:44,
   wall=b.evil?H3(castle?'241a2c 3a2a44 564060':'2e222f 4a3040 6a4458'):b.slum?H3('3e3440 5a4c50 726460'):castle?H3('8a86a0 bcb6c8 e4dfe8'):STUCCO[b.wall%6],roof=b.evil?TILE[0]:b.slum?H3('2e222f 4a3a34 66524a'):castle?TILE[4]:TILE[b.roof%5];
  const ex=castle?90:0,w=(a+d)*16+24,h=(a+d)*8+H+R+ex+30,ox=d*16+12,oy=H+R+ex+14,p=new Uint8Array(w*h).fill(CLEAR);
  const put=(x,y,c)=>{x|=0;y|=0;if(x>=0&&y>=0&&x<w&&y<h)p[y*w+x]=c;},rect=(x,y,W_,H_,c)=>{for(let j=0;j<H_;j++)for(let q=0;q<W_;q++)put(x+q,y+j,c);};
  const face=(x0,base,len,dir,dim,door)=>{for(let u=0;u<len;u++)for(let v=0;v<H;v++){
    let c=wall[dim+(hs(u>>1,(v>>1)+i)<90?0:1)];
    if(castle){if(v%8===0||(u+(v>>3&1)*7)%14===0)c=wall[0];}
    else if(u<4||u>len-5||(v>62&&v<68)||v>H-5)c=WOOD[v%9===0?0:1+(u<2)];
    if(v<14)c=STONE[(v%7===0||(u+(v>6?5:0))%11===0)?0:1+dim];
    const wu=(u-6)%22,rows=b.tall?[[22,26],[74,20],[112,16]]:[[22,26],[74,20]];
    for(const[y0,hh]of rows){const wv=v-y0;if(y0+hh+4>H||u<6||u>len-8||(door&&y0<40&&Math.abs(u-len/2)<22))continue;
      if(wv>=0&&wv<hh&&wu<12){c=wu===0||wu===11||wv===0||wv===hh-1||wu===5||wv===(hh>>1)?WOOD[0]:GLASS[wv>hh/2&&wu+wv%7<9?2:1];}
      else if(wv>=0&&wv<hh&&wu<16&&!castle)c=wv%4?SHUT[hs(i,5)%3]:WOOD[0];
      if(wv>=-6&&wv<0&&wu<13)c=wv>-4?GRASS[hs(u,v)%3+1]:WOOD[1];
      if(wv>=-2&&wv<2&&wu<13&&hs(u,i)%3===0)c=[LIT[2],ROOF[7][2],C.white][hs(i,u)%3];}
    const du=Math.abs(u-len/2),top=54-(du*du)/18;
    if(door&&du<15&&v<top+3){c=du>12||v>top?STONE[3]:u%6===0||du<1?WOOD[0]:v%20===10?STONE[0]:WOOD[du<12?1:2];if(du>3&&du<6&&v>24&&v<28)c=LIT[2];}
    put(x0+u,base+dir*(u>>1)-v,c);}};
  face(ox-d*16,oy+d*8,a*16,1,1,!b.nodoor&&!b.side);face(ox+(a-d)*16,oy+(a+d)*8,d*16,-1,0,!b.nodoor&&!!b.side);
  for(let k=0;k<R;k++){const s=k/R,iu=castle?s*.5:s*a/2,iv=castle?s*.5:s*d/2,o=k<6&&!castle?.35:0;
    for(let u=iu-o;u<=a-iu+o;u+=1/20)for(let v=iv-o;v<=d-iv+o;v+=1/20){const front=d-iv+o-v,side=a-iu+o-u,f=front<side,q=(f?u:v)*16+((k/6|0)&1)*4;
      let c=roof[k<2||k%6===0?0:(q%8|0)===0?0:(f?1:2)-((q%8)>5?1:0)+((f&&k%6===5)?1:0)];
      if(castle&&k===R-1)c=STONE[3];put(ox+(u-v)*16,oy+(u+v)*8-H-k,c);}}
  if(castle){const tower=(cx,base,r,th,rh)=>{for(let q=-r;q<=r;q++){const yy=base+Math.sqrt(r*r-q*q)/2|0;for(let v=0;v<th;v++)put(cx+q,yy-v,wall[v%9===0||(q+(v/9|0)*5)%11===0?0:q<-r/3?2:q<r/3?1:0]);}
      for(const v of[30,62,94])if(v<th-12){rect(cx-3,base-v,7,14,WOOD[0]);rect(cx-2,base-v+1,5,12,GLASS[1]);}
      for(let k=0;k<rh;k++){const hw=Math.round((r+5)*(1-k/rh));for(let q=-hw;q<=hw;q++)put(cx+q,base-th-k+(k<5?Math.sqrt(1-q*q/(hw*hw||1))*6:0),roof[k%7===0?0:q<-hw/3?2:q<hw/3?1:0]);}
      rect(cx,base-th-rh-12,1,13,INK);rect(cx+1,base-th-rh-12,11,7,TILE[0][2]);};
    tower(ox,oy-H+26,22,90,62);tower(ox-d*16+6,oy+d*8-4,13,H+22,40);tower(ox+a*16-6,oy+a*8-4,13,H+22,40);tower(ox+(a-d)*16,oy+(a+d)*8-6,11,H+14,36);}
  else if(!b.nodoor){ /* door plants, barrel */
    const side=b.side,dx=side?ox+(a-d)*16+d*8:ox-d*16+a*8,dy=side?oy+(a+d)*8-d*4:oy+d*8+a*4;
    for(const s of[-24,23]){const x=dx+s,y=dy+((side?-s:s)>>1)+4;rect(x-5,y-9,10,9,ROOF[6][1]);for(const[u,v,c]of[[-4,-14,1],[3,-15,2],[0,-19,3]])for(let q=-4;q<=4;q++)for(let r=-4;r<=4;r++)if(q*q+r*r<17)put(x+u+q,y+v+r,GRASS[q+r<-2?c+1:c]);}
    const x=side?ox-d*16+a*10:ox+(a-d)*16+d*10,y=side?oy+d*8+a*5:oy+(a+d)*8-d*5;rect(x-7,y-18,14,18,WOOD[1]);rect(x-5,y-18,3,18,WOOD[2]);rect(x-7,y-14,14,2,STONE[0]);rect(x-7,y-5,14,2,STONE[0]);}
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++)if(p[y*w+x]===CLEAR&&[p[y*w+x-1],p[y*w+x+1],p[(y-1)*w+x],p[(y+1)*w+x]].some(c=>c!==CLEAR&&c!==INK))p[y*w+x]=INK;
  sp={w,h,p,ox,oy,lights:[],top:[ox+(a-d)*8,oy+(a+d)*4-H-R-(castle?146:0)],flag:roof[2],kind:castle?0:hs(i,6)%3===0?1:9};
  if(sp.kind===9)sp.kind=3;sprites.set(b.i,sp);return sp;
}
const WAT=[];
/* ---------- PART 3: elevation, water, trees ---------- */
/* tile kinds: 0 grass 1 road 2 building 4 water 5 stairs 6 ramp 7 bridge 8 mountain 9 rocky foothill */
function landscape(g){
  const E=new Int8Array(N*N),D=new Uint8Array(N*N),depth=new Uint8Array(N*N);
  const box_=(x0,y0,x1,y1,fn)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)fn(y*N+x,x,y);};
  const level=l=>i=>{E[i]=l;},kind=k=>i=>{g[i]=k;},slope=(k,l,d)=>i=>{g[i]=k;E[i]=l;D[i]=d;};
  /* east: river gorge, two-tier plateau (shifted out past the bigger city) */
  const bx=(x0,y0,x1,y1,fn)=>box_(x0+S,y0,x1+S,y1,fn),by=(x0,y0,x1,y1,fn)=>box_(x0,y0+S,x1,y1+S,fn);
  bx(150,0,161,CITY-1,level(-1));bx(153,0,158,CITY+5,(i)=>{g[i]=4;E[i]=-1;});
  bx(166,50,178,95,level(1));bx(170,60,176,80,level(2));
  by(36,150,86,180,(i,x,y)=>{E[i]=-1;if(((x-61)/21)**2+((y-S-165)/12)**2<1)g[i]=4;});
  by(105,152,130,175,level(1));
  box_(CITY,70,164+S,74,kind(1));bx(166,70,168,74,kind(1));box_(70,CITY,74,149+S,kind(1));
  bx(150,70,161,74,(i)=>{g[i]=7;E[i]=0;});
  by(70,150,72,180,(i)=>{g[i]=7;E[i]=0;});
  bx(165,70,165,74,slope(5,0,1));bx(169,70,169,74,slope(5,1,1));
  bx(150,90,150,93,slope(6,-1,2));bx(161,90,161,93,slope(6,-1,1));
  by(50,150,53,150,slope(5,-1,4));by(115,151,118,151,slope(6,0,3));
  /* foothills and layered mountains on the outer edges */
  box_(0,0,N-1,N-1,(i,x,y)=>{if(x<CITY&&y<CITY)return;
    const d=Math.max(x-179-S,x>=CITY&&!(x>=153+S&&x<=158+S)?9-y:-9,y-183-S);
    if(d>0){g[i]=8;E[i]=Math.min(8,2+(d>>1)+hs(x>>1,y>>1)%3);}else if(d>-4&&g[i]===0)g[i]=9;});
  /* water depth: rings in from the shore */
  const wet=(x,y)=>x<0||y<0||x>=N||y>=N||g[y*N+x]===4||g[y*N+x]===7;
  box_(0,0,N-1,N-1,(i,x,y)=>{if(!wet(x,y))return;let d=0;
    ring:for(;d<2;d++)for(let v=-d-1;v<=d+1;v++)for(let u=-d-1;u<=d+1;u++)if(!wet(x+u,y+v))break ring;depth[i]=d;});
  return{E,D,depth};
}
const kindAt=(x,y)=>x<0||y<0||x>=N||y>=N?-1:city_.g[y*N+x];
function hAt(x,y){const i=(y|0)*N+(x|0),d=city_.D[i],u=x-(x|0),v=y-(y|0);let o=0;const f=city_.off;if(f&&!d){const k=(y|0)*(N+1)+(x|0);o=(f[k]*(1-u)+f[k+1]*u)*(1-v)+(f[k+N+1]*(1-u)+f[k+N+2]*u)*v;}
  return (city_.E[i]+(d===1?u:d===2?1-u:d===3?v:d===4?1-v:0))*LV+o;}
/* walkable only if the ground changes height gently: stairs and ramps yes, cliffs no */
const baseHit=(x,y)=>{const i=(y|0)*N+(x|0),o=city_.O[i];return(o===14||o===1||o===3||o===4||o===5||o===11||o===13||(city_.tr[i]===1&&city_.g[i]===0&&!city_.D[i]))&&Math.hypot(x%1-.5,y%1-.5)<(o===4||o===5||o===13?.36:.24);};
const canGo=(x,y,X,Y)=>{if(baseHit(X,Y)&&!baseHit(x,y))return false;const k=tileAt(X,Y);const p=city_.O[(Y|0)*N+(X|0)];return k!==2&&k!==4&&k!==8&&p!==14&&!(p>=6&&p<=8)&&Math.abs(hAt(X,Y)-hAt(x,y))<=9;};
const DEEP=['4fb4c4 6cccd0 a8e8e0','2f86b4 469cc4 8fd0e0','1f5a8c 2a6a9a 5fa8c8'].map(ramp),FOAM=ramp('cfeef2 ffffff'),
  WOOD3=ramp('4a2c24 7a4a30 a8703c d09c5c'),LEAF=['1e4a3c 2c6a44 469048 78b84c c0dc68','3a4a2c 5c6c30 8c8c34 c4ac40 f0d466'].map(ramp),SNOW=ramp('9badc9 d8e4f0 ffffff');
const halfRow=j=>j<8?(j+1)*2:(16-j)*2;
const px_=(x,y,c)=>{x|=0;y|=0;if(x>=0&&y>=0&&x<480&&y<270)F.d[y*480+x]=c;};
const edge=(a,b,u,v)=>[a+16+(u-v)*16,b+(u+v)*8];
function water(x,y){const d=city_.depth[y*N+x],f=Math.floor(uiT*6+x*.9+y*.6)&7,key=d*8+f;
  if(!WAT[key]){const t=new Uint8Array(512).fill(CLEAR),c=DEEP[d];
    for(let j=0;j<16;j++)for(let q=16-halfRow(j);q<16+halfRow(j);q++){
      const w=Math.sin((q+j*2)*.39+f*.785)+Math.sin((q-j*3)*.27-f*.785);t[j*32+q]=c[w>1.35?2:w>.1?1:0];}
    WAT[key]=t;}
  return WAT[key];}
function drawWater(x,y,a,b){
  if(city_.lava[y*N+x]){const f=uiT*3;for(let j=0;j<16;j++)for(let q=16-halfRow(j);q<16+halfRow(j);q++){const v=Math.sin((q+x*16)*.31+f)+Math.sin((j*2+y*16)*.27-f*.7);px_(a+q,b+j,LIT[v>1.2?3:v>.2?2:v>-.9?1:0]);}return;}
  blit_i(water(x,y),32,16,a,b);
  const land=(X,Y)=>{const k=kindAt(X,Y);return k!==-1&&k!==4&&k!==7;};
  /* reflection of the far banks */
  for(const[on,side]of[[land(x-1,y),0],[land(x,y-1),1]])if(on)for(let r=2;r<8;r+=2)for(let q=2;q<15;q+=1){
    const t=q/16,wob=Math.sin(uiT*3+r+q*.5+x+y)*1.5,[X,Y]=side?edge(a,b,t,0):edge(a,b,0,t);
    if((q+r)&2)px_(X+wob,Y+r,DEEP[2][0]);}
  /* animated shoreline foam */
  [[x-1,y,0,1],[x,y-1,1,0],[x+1,y,0,1,1,0],[x,y+1,1,0,0,1]].forEach(([X,Y,du,dv,ou=0,ov=0],n)=>{if(!land(X,Y))return;
    for(let q=0;q<=16;q++){const t=q/16,inset=.08+.07*Math.sin(uiT*2.6+q*.7+x*2+y+n),
      u=du?t:ou?1-inset:inset,v=dv?t:ov?1-inset:inset,[P,Q]=edge(a,b,u,v);
      px_(P,Q,FOAM[1]);if(hs(q+n,x*7+y)%3)px_(P+1,Q,FOAM[0]);
      if(q%3===0){const[R_,S]=edge(a,b,du?t:ou?1-inset*3:inset*3,dv?t:ov?1-inset*3:inset*3);px_(R_,S,DEEP[0][2]);}}});
  /* specular sparkle */
  const s=hs(x,y),p=Math.sin(uiT*3+s);if(p>.75&&s%3===0){const X=a+8+s%16,Y=b+5+s%6;px_(X,Y,FOAM[1]);if(p>.92){px_(X-1,Y,FOAM[0]);px_(X+1,Y,FOAM[0]);px_(X,Y-1,FOAM[0]);}}
}
/* leaf clusters are baked once, then swayed as layers */
let leafArt=null;
function bakeLeaves(){return LEAF.map(c=>[0,1,2,3].map(n=>{const s=new Uint8Array(44*32).fill(CLEAR);
  for(let k=0;k<150;k++){const ang=hs(k,n)/997*6.283,r=Math.sqrt(hs(n,k+5)/997),cx=22+Math.cos(ang)*r*19|0,cy=16+Math.sin(ang)*r*13|0,
    tone=Math.max(1,Math.min(4,Math.round(2.4-(cy-16)/6-(cx-22)/15)));
    for(const[u,v,o]of[[0,-1,0],[-1,0,0],[0,0,0],[1,0,0],[2,0,0],[0,1,-1],[1,1,-1]]){const X=cx+u,Y=cy+v;if(X>=0&&Y>=0&&X<44&&Y<32)s[Y*44+X]=c[Math.max(0,tone+o-(v<0?0:k%5===0))];}}
  return s;}));}
function tree(x,y,X,Y,see){
  leafArt=leafArt||bakeLeaves();const n=hs(x,y),set=leafArt[n%7===0?1:0],ph=uiT*1.7-x*.55-y*.35,sw=Math.sin(ph)+.4*Math.sin(ph*2.3+n);
  shadow(F.d,480,X+7,Y+2,34,12);
  for(let j=0;j<78;j++){const o=Math.round(sw*(j/78)**2*3),w=j<8?20-j:j<50?12:9;if(see&&j&1)continue;F.rect(X-(w>>1)+o,Y-j,w,1,WOOD3[0]);F.rect(X-(w>>1)+o+1,Y-j,3,1,WOOD3[2]);if((j+n)%7<2)F.rect(X+o,Y-j,3,1,WOOD3[1]);}
  [[-26,-68,0],[26,-72,1],[0,-64,2],[-30,-90,3],[30,-92,0],[0,-86,1],[-17,-108,2],[18,-110,3],[0,-124,0]].forEach(([u,v,m],k)=>{
    const t=Math.sin(ph-k*.6),o=Math.round(sw*(1+k*.45)+t*.6);
    blit_i(set[m],44,32,X+u-22+o,Y+v-16+Math.round(Math.cos(ph-k)*.6),see);});
}
function drawTile(x,y,a,b,see){
  const i=y*N+x,k=city_.g[i],E=city_.E[i],n=hs(x,y),top=E*LV,Y=b-top;
  const low=(X,Z)=>{if(X>=N||Z>=N)return -2*LV;const j=Z*N+X;return (city_.g[j]===7||city_.D[j]?-1:city_.E[j])*LV;};
  /* cliff walls on the two faces toward the viewer */
  if(k!==7&&!city_.D[i]&&k!==4){const dl=top-low(x,y+1),dr=top-low(x+1,y),rock=k===8;
    for(let q=0;q<32;q++){const d=q<16?dl:dr;if(d<=0)continue;const ey=Y+(q<16?8+(q>>1):16-((q-16)>>1));
      for(let j=0;j<d;j++){const band=((j+Y+b+(hs(q>>2,x+y)%3))%7),c=j<2+hs(q+x*7,y)%4&&!rock?(city_.bio[i]===1?SNOW[j<1?2:j<3?1:0]:GRASS[j<1?3:j<3?1:0]):j>d-4&&(j>d-2||(q+j)&1)?STONE[0]:band===0||hs(q+x*32,j+y*16)<50?STONE[0]:STONE[q<16?(band<3?2:1):(band<3?1:0)];
        px_(a+q,ey+j,c);}
      px_(a+q,ey+d,INK);}}
  if(k===4){drawWater(x,y,a,Y);}
  else if(k===7){ /* bridge deck over water */
    drawWater(x,y,a,b+LV);const ns=kindAt(x-3,y)===4||kindAt(x+3,y)===4,stone=hs(x>>4,y>>4)&1;
    for(const[on,right]of[[kindAt(x,y+1)===4,0],[kindAt(x+1,y)===4,1]])if(on)for(let q=0;q<16;q++){const ex=a+q+right*16,ey=b+(right?16-(q>>1):8+(q>>1)),d=LV-Math.round(Math.sin((q+.5)/16*Math.PI)*15);
      if(stone)for(let j=0;j<d;j++)px_(ex,ey+j,j===d-1?INK:STONE[(j%5===0||q%8===0)?0:right?1:2]);
      else{for(let j=0;j<3;j++)px_(ex,ey+j,WOOD3[j]);if(q<3)for(let j=3;j<LV;j++)px_(ex,ey+j,WOOD3[q===1?2:0]);px_(ex,ey+3+(q>>1),WOOD3[1]);}}
    for(let j=0;j<16;j++)for(let q=16-halfRow(j);q<16+halfRow(j);q++){const u=(q-16)/32+j/16,v=j/16-(q-16)/32,t=(ns?v:u)*4;px_(a+q,b+j,stone?STONE[t%1<.2||(u*4+(t|0)*.5)%1<.15?0:2+((t|0)+n)%2]:WOOD3[t%1<.2?0:1+((t|0)+n)%2]);}
    for(let q=0;q<=16;q++)for(const s of[0,1]){const rail=ns?kindAt(x+(s?1:-1),y)===4:kindAt(x,y+(s?1:-1))===4;if(!rail)continue;
      const[P,Q]=ns?edge(a,b,s,q/16):edge(a,b,q/16,s);px_(P,Q-7,stone?STONE[3]:WOOD3[3]);px_(P,Q-6,stone?STONE[1]:WOOD3[0]);if(q%8===0)for(let j=-7;j<3;j++)px_(P,Q+j,WOOD3[j<-5?3:0]);}}
  else if(city_.D[i]){ /* stairs and grassy ramps */
    for(let s=0;s<=32;s++)for(let t=0;t<=32;t++){const u=s/32*.999,v=t/32*.999,d=city_.D[i],f=d===1?u:d===2?1-u:d===3?v:1-v,
      step=k===5?Math.ceil(f*5)/5:f,[P,Q]=edge(a,b,u,v),h=(E+step)*LV,q=f*5%1;
      const c=k===5?STONE[q<.3?3:q>.85?0:2]:city_.bio[i]===1?SNOW[hs(P>>1,Q>>1)<500?1:0]:hs(P>>1,Q>>1)<500?GRASS[1]:WOOD3[3];
      px_(P,Q-h,c);if(u>.96||v>.96)for(let j=Q-h+1;j<Q-E*LV;j++)px_(P,j,STONE[u>.96?0:1]);else px_(P,Q-h+1,c);}}
  else if(k===8){
    const snow=E>=6,rocky=STONE[n%3===0?2:1];
    for(let j=0;j<16;j++)for(let q=16-halfRow(j);q<16+halfRow(j);q++)px_(a+q,Y+j,snow?SNOW[hs(q>>1,j+x)<150?0:j<6?2:1]:hs(q>>1,j+y*5)<250?STONE[0]:rocky);
    if(n%3===0){const h=10+n%17,cx=a+12+n%9;for(let j=0;j<h;j++){const w=Math.round((j+1)/h*10),py=Y+9-h+j,cap=E>=5&&j<h*.45+(j&1)*2;
      for(let q=-w;q<=w;q++)if(!see||(q+j)&1)px_(cx+q,py,q===-w||q===w?INK:cap?SNOW[q<0?2:0]:STONE[q<0?2:q<w>>1?1:0]);}}}
  else{
    const slope=k===1?null:corners(x,y);if(slope)drawSlope(slope,x,y,a,Y,see,city_.bio[i]);else blit_i(k===1?(city_.dirt[i]?tiles.dirt:tiles.road)[n%6]:tiles.bio[city_.bio[i]][n%6],32,16,a,Y,see);
    if(city_.W[i])walkTile(x,y,a,Y);
    /* drop shadow under a higher neighbour behind */
    for(const[X,Z,s]of[[x-1,y,0],[x,y-1,1]]){if(X<0||Z<0||city_.D[Z*N+X]||city_.g[Z*N+X]===7||city_.E[Z*N+X]<=E)continue;
      for(let q=0;q<16;q++){const px=a+(s?16+q:15-q),py=Y+(q>>1);for(let j=0;j<6;j++)shadeAt(px,py+j);}}
    if(k===9&&n%4===0){const X=a+9+n%12,Z=Y+9-hillLift(x,y),r=3+n%5;shadow(F.d,480,X+2,Z+r-2,r+3,3);F.disc(X,Z,r+1,INK);F.disc(X,Z,r,STONE[1]);F.disc(X-1,Z-1,r-2,STONE[2]);px_(X-2,Z-r+2,STONE[3]);}
  }
}
function drawGround(list,cx,cy,h){
  const tufts_=[],low=[],hk=(h.x|0)+(h.y|0)+1.5,hh=hAt(h.x,h.y);
  for(let t=-26;t<=36;t++)for(let s=-18;s<=18;s++){if((s+t)&1)continue;const x=cx+((s+t)>>1),y=cy+((t-s)>>1);if(x<0||y<0||x>=N||y>=N)continue;
    const[X,Y]=toScr(x,y),a=X-camx-16,b=Y-camy,i=y*N+x,k=city_.g[i],top=city_.E[i]*LV;
    if(a<-80||a>520||b-top<-60||b-top>420)continue;
    const n=hs(x,y),outer=x>=CITY||y>=CITY,forest=city_.tr[i]&&k===0&&!city_.D[i],o=city_.O[i],own=city_.own[i],see=x+y>hk&&top>hh+LV;
    const extra=()=>{
      const up=hillLift(x,y);if(forest){if(city_.tr[i]===2)ball(a+16,b-top+3-up,6);else tree(x,y,a+16,b-top+8-up,x+y>hk-1.5&&Math.abs(a+16-240)<60&&b-top>150&&b-top<300);}
      if(k===0&&n%3===0&&!o&&!city_.bio[i]){const f=Math.floor(uiT*7-x*.6-y*.3)&7,q=hs(y,x)%20;blit_i(tiles.tuft[q<12?f:q<15?8+(f>>1&3):q<18?12+(f>>1&3):f],24,22,a+4+n%5,b-top-11-up);}};
    if(k===0&&!o&&!forest&&!city_.bio[i]&&!city_.D[i]&&n%9===1)list.push([x+y+1,()=>{ART2=ART2||bakeProps();blitS(ART2.flora[hs(y,x)%4][Math.floor(uiT*4-x*.5)&3],a+16,b-top+9-hillLift(x,y));}]);
    if(o)list.push([x+y+1.6,()=>prop(o,x,y,a+16,b-top+8)]);
    const front=forest;
    if(city_.E[i]<=0&&!city_.D[i]&&!corners(x,y)&&!front){drawTile(x,y,a,b);extra();}
    else list.push([own>=0?city_.B[own].key-.01:x+y,()=>{drawTile(x,y,a,b,see);extra();}]);
  }
}
const AWN=()=>[ROOF[0][1],ROOF[1][2],ROOF[5][2],ROOF[4][1],ROOF[7][2]];
/* ---------- baked props ---------- */
function spr(w,h,fn){const d=new Uint8Array(w*h).fill(CLEAR),p=(x,y,c)=>{x|=0;y|=0;if(x>=0&&y>=0&&x<w&&y<h)d[y*w+x]=c;};
  fn((x,y,W_,H_,c)=>{for(let j=0;j<H_;j++)for(let i=0;i<W_;i++)p(x+i,y+j,c);},p);
  const o=d.slice();for(let i=0;i<d.length;i++)if(o[i]===CLEAR&&[i%w?i-1:-1,i%w<w-1?i+1:-1,i-w,i+w].some(j=>j>=0&&j<d.length&&o[j]!==CLEAR))d[i]=INK;
  return{w,h,ax:w>>1,ay:h-3,d};}
let ART2=null;
function bakeProps(){const[W0,W1,W2,W3]=WOOD3,S=STONE,G=GRASS;
  const bench=(c,moss)=>spr(44,40,(R,p)=>{for(let i=0;i<34;i++){const y=6+(i>>1);if(!moss){R(5+i,y,1,3,c[2]);R(5+i,y+4,1,2,c[1]);if(i%9<1)p(5+i,y+1,c[0]);}R(5+i,y+9,1,3,c[3]);R(5+i,y+12,1,2,c[i%11<2?0:1]);if(moss&&hs(i,3)<450)R(5+i,y+9,1,1+hs(i,5)%3,G[1+hs(i,7)%2]);}
    for(const i of[1,29]){R(5+i,15+(i>>1),3,moss?7:8,c[1]);R(5+i,15+(i>>1),1,7,c[2]);if(!moss)R(5+i,6+(i>>1),2,10,c[0]);}});
  const low=s=>(s.ay=31,s);
  return{
  flora:[0,1,2,3].map(t=>[0,1,2,3].map(f=>spr(22,24,(R,p)=>{const sw=[0,1,0,-1][f];for(let k=0;k<(t===2?14:8);k++){const x=3+hs(k,t)%16,hh=[7,11,2,16][t]+hs(t,k)%5;
    for(let j=0;j<hh;j++){const X=x+Math.round(sw*j/hh*2)+(t===1?Math.round((k-4)*j*j/90):0),Y=21-j;p(X,Y,G[j<hh/2?1:2]);if(t===1&&j&1){p(X-1,Y,G[3]);p(X+1,Y,G[1]);}}
    const X=x+sw*2,Y=21-hh;if(t===0){const c=[ROOF[0][2],LIT[3],C.white,ROOF[5][2]][k%4];R(X-1,Y,3,1,c);R(X,Y-1,1,3,c);p(X,Y,LIT[2]);}if(t===2){R(X-1,Y,2,2,G[3]);p(X+1,Y+1,G[2]);if(k%5===0)p(X,Y-1,C.white);}}}))),
  lamp:[0,1,2,3].map(f=>spr(22,74,(R,p)=>{R(9,22,3,49,S[0]);R(9,22,1,49,S[2]);R(6,68,9,3,S[1]);R(6,68,3,1,S[3]);R(4,8,13,15,S[0]);R(6,10,9,11,LIT[1]);const h=[6,8,5,7][f];R(9,20-h,3,h,LIT[2]);R(10,21-h+(f&1),1,h-2,LIT[3]);R(10,10,1,11,S[0]);for(let j=0;j<5;j++)R(8-j*2+2,3+j,3+j*3,1,S[j<2?2:1]);})),
  wood:low(bench(WOOD3,0)),stone:low(bench(STONE,1)),
  sign:spr(44,62,(R)=>{R(20,8,4,52,W1);R(20,8,1,52,W3);R(23,8,1,52,W0);for(const[y,d]of[[12,1],[26,-1]])for(let i=0;i<26;i++){const x=d>0?12+i:32-i,t=i>20?i-20:0,Y=y+(d>0?i>>2:-(i>>2)+4);R(x,Y+t,1,10-2*t,W2);R(x,Y+t,1,2,W3);R(x,Y+9-t,1,1,W0);if(i>3&&i<18&&i%3)R(x,Y+4,1,2,W0);}}),
  board:spr(52,56,(R,p)=>{for(const x of[5,43]){R(x,8,4,46,W1);R(x,8,1,46,W3);}R(8,14,36,28,W0);for(let y=16;y<40;y+=6)R(9,y,34,4,W1);
    for(let j=0;j<8;j++)R(2+j,10-j,48-j*2,1,ROOF[3][j&1]);
    [[11,17,11,14],[24,16,9,11],[34,19,8,13],[15,27,12,12],[29,29,11,10]].forEach(([x,y,a,b],n)=>{R(x+1,y+1,a,b,W0);R(x,y,a,b,n&1?C.pa1:C.white);for(let q=3;q<b-4;q+=2)R(x+2,y+q,a-4-(q+n)%3,1,C.p1);R(x+a-4,y+b-4,3,3,ROOF[0][1]);p(x+a-4,y+b-4,ROOF[0][2]);p(x+(a>>1),y+1,S[0]);});})};}
function prop2(p,x,y,X,Y){ART2=ART2||bakeProps();const f=Math.floor(uiT*6+hs(x,y))&3;
  if(p===3){for(let j=-30;j<=30;j++)for(let i=-30;i<=30;i++){const q=1-Math.hypot(i,j)/(30+(f&1));if(q>0&&dith(X+i+camx,Y-57+j+camy)<q*.4)px_(X+i,Y-57+j,LIT[0]);}}
  shadow(F.d,480,X+3,Y,p===3?8:p===11?10:22,p===3||p===11?4:7);
  blitS(p===3?ART2.lamp[f]:p===4?ART2.wood:p===5?ART2.stone:p===11?ART2.sign:ART2.board,X,Y);}
function prop(p,x,y,X,Y){if(p===3||p===4||p===5||p===11||p===13)return prop2(p,x,y,X,Y);const n=hs(x,y),R_=(u,v,w,h,c)=>F.rect(X+u,Y+v,w,h,c),W0=WOOD3[0],W1=WOOD3[1],W2=WOOD3[2];
  if(p===1)return tree(x,y,X,Y);
  if(p===14){const evil=city_.bio[y*N+x]===4,m=evil?ramp('241a2c 3a2a44 564060'):[STONE[1],STONE[2],STONE[3]];shadow(F.d,480,X+6,Y+2,30,11);
    for(const[w,h,v]of[[46,8,0],[34,8,-8],[24,18,-16]]){R_(-w/2-1,v-h-1,w+2,h+2,INK);R_(-w/2,v-h,w,h,m[1]);R_(-w/2,v-h,w,2,m[2]);}
    R_(-8,-66,16,32,INK);R_(-7,-65,14,31,m[1]);R_(-7,-65,4,31,m[2]);R_(-7,-78,14,13,INK);R_(-6,-77,12,11,m[1]);
    if(evil){for(const u of[-11,7]){R_(u,-88,4,13,INK);R_(u+1,-87,2,11,m[2]);}for(const u of[-4,2])R_(u,-73,3,2,LIT[(uiT*3|0)&1?1:2]);R_(-22,-62,14,22,m[0]);R_(8,-62,14,22,m[0]);}
    else{R_(11,-94,3,56,INK);R_(12,-93,1,54,LIT[2]);R_(7,-64,11,3,LIT[1]);R_(-6,-82,12,4,LIT[2]);}return;}
  shadow(F.d,480,X+2,Y+2,p===6||p===7?20:10,p===7?10:4);
  if(p===2){R_(-7,-16,14,17,INK);R_(-6,-15,12,15,W1);R_(-4,-15,3,15,W2);R_(-6,-11,12,2,STONE[0]);R_(-6,-4,12,2,STONE[0]);if(n&1){R_(6,-10,8,11,W0);R_(7,-9,6,9,W2);}}
  else if(p===3){R_(-1,-36,3,37,INK);R_(-5,-45,11,11,INK);R_(-3,-43,7,7,LIT[(uiT*3+n)%2<1?2:3]);R_(-6,-47,13,2,STONE[1]);}
  else if(p===4){R_(-12,-9,25,4,W2);R_(-12,-17,25,3,W1);for(const u of[-11,10]){R_(u,-17,2,18,W0);}}
  else if(p===5){R_(-13,-10,27,5,STONE[3]);R_(-13,-6,27,2,STONE[1]);R_(-10,-5,5,6,STONE[2]);R_(6,-5,5,6,STONE[2]);}
  else if(p===6){const c=AWN()[n%5];for(const u of[-17,15])R_(u,-28,2,29,W0);R_(-18,-13,37,13,W1);R_(-18,-13,37,2,W2);
    for(let q=0;q<11;q++)F.disc(X-15+q*3,Y-15-(q&1),2,[LIT[1],ROOF[0][2],GRASS[3],ROOF[5][2],LIT[3]][(n+(q/4|0))%5]);
    for(let q=0;q<42;q+=6)R_(-21+q,-37,6,10+(q%12?2:0),q%12?C.white:c);R_(-21,-38,42,2,INK);}
  else if(p===7){F.disc(X,Y-4,21,STONE[0]);F.disc(X,Y-6,19,STONE[3]);F.disc(X,Y-6,15,DEEP[0][0]);R_(-3,-30,6,24,STONE[2]);R_(-9,-31,18,3,STONE[3]);
    for(let k=0;k<24;k++){const q=(uiT*.8+k/24)%1,d=k&1?1:-1,r=5+k%3*3;px_(X+d*q*r*1.6,Y-33-Math.sin(q*3.14)*9+q*26,FOAM[k%2]);}}
  else if(p===8){R_(-9,-10,19,11,STONE[1]);R_(-9,-12,19,3,STONE[3]);for(const u of[-8,7])R_(u,-28,2,17,W0);for(let k=0;k<8;k++)R_(-12+k,-35+k,25-k*2,1,ROOF[3][k&1]);R_(-1,-27,1,11,INK);R_(-3,-18,5,4,W1);}
  else if(p===9){for(const[u,v]of n&1?[[-11,-11],[1,-11],[-5,-22]]:[[-7,-12],[3,-8]]){R_(u,v,12,12,INK);R_(u+1,v+1,10,10,W2);R_(u+1,v+5,10,2,W0);R_(u+5,v+1,2,10,W1);}}
  else if(p===10){R_(-11,-7,23,8,W1);R_(-11,-7,23,2,W2);for(let q=0;q<9;q++){R_(-10+q*2.4|0,-11-(q*5+n)%4,2,5,GRASS[2]);R_(-10+q*2.4|0,-12-(q*5+n)%4,3,3,[ROOF[7][2],LIT[2],C.white,ROOF[0][2]][(n+q)%4]);}}
  else if(p===11){R_(-1,-30,3,31,W0);R_(-11,-30,18,6,W2);R_(7,-29,3,4,W2);R_(-7,-21,18,6,W1);R_(-10,-20,3,4,W1);}
  else if(p===13){for(const u of[-14,12])R_(u,-34,3,35,W0);R_(-16,-31,33,21,INK);R_(-15,-30,31,19,W2);for(let q=0;q<5;q++){const u=-12+q*5+(n+q)%3,v=-28+(q*7+n)%9;R_(u,v,6,7,q&1?C.white:LIT[3]);R_(u+2,v,1,1,ROOF[0][1]);R_(u+1,v+3,4,1,STONE[1]);}R_(-19,-36,39,3,ROOF[3][1]);R_(-17,-38,35,2,ROOF[3][2]);}
  else if(p===13){R_(-13,-26,2,27,W0);R_(12,-26,2,27,W0);R_(-14,-27,29,18,W1);R_(-16,-31,33,4,ROOF[0][1]);for(const[u,v]of[[-11,-24],[-2,-22],[6,-25]]){R_(u,v,7,10,C.white);R_(u+1,v+2,5,1,INK);R_(u+1,v+5,4,1,INK);}}
  else{R_(-5,-13,11,14,INK);R_(-4,-12,9,12,STONE[1]);R_(-6,-15,13,3,STONE[2]);R_(-2,-11,2,10,STONE[3]);}}
const LANDMARKS=[['PLAZA',122,122],['CASTLE',198,30],['MARKET',172,112],['TAVERN',108,200],['TEMPLE',118,34],['GORGE',155+S,40],['LAKE',61,165+S]];
const mini=(i)=>{const k=city_.g[i],e=city_.E[i],b=city_.own[i];
  if(b>=0){const edge_=city_.own[i+1]!==b||city_.own[i-1]!==b||city_.own[i+N]!==b||city_.own[i-N]!==b,r=city_.B[b];return edge_?INK:r.castle?STONE[3]:ROOF[r.roof][1];}
  if(city_.lava[i])return LIT[1];if(k===1&&city_.dirt[i])return C.pa2;
  return k===4?ROOF[1][2]:k===7?WOOD3[2]:k===5||k===6?C.white:k===8?(e>=6?SNOW[2]:STONE[1]):k===1?STONE[3]:city_.bio[i]?[SNOW[1],C.pa2,LIT[1],STONE[0]][city_.bio[i]-1]:e<0?GRASS[0]:GRASS[Math.min(3,1+e)];};
function minimap(h,left,top,w,ht,labels){
  const x0=Math.max(0,Math.min(N-w,(h.x|0)-(w>>1))),y0=Math.max(0,Math.min(N-ht,(h.y|0)-(ht>>1)));
  F.rect(left-2,top-2,w+4,ht+4,INK);
  for(let y=0;y<ht;y++)for(let x=0;x<w;x++)F.d[(top+y)*480+left+x]=mini((y0+y)*N+x0+x);
  const dot=(x,y,r,c)=>{const X=(x|0)-x0,Y=(y|0)-y0;if(X>=r&&Y>=r&&X<w-r&&Y<ht-r)F.rect(left+X-r,top+Y-r,r*2+1,r*2+1,c);};
  for(const n of folk)dot(n.x,n.y,0,LIT[2]);
  for(const[name,x,y]of LANDMARKS){dot(x,y,2,INK);dot(x,y,1,ROOF[7][2]);const X=x-x0,Y=y-y0;if(labels&&X>20&&Y>12&&X<w-20&&Y<ht)mid(name,left+X,top+Y-9,C.white);}
  viewBox(h,(x,y)=>[left+x-x0,top+y-y0],left,top,w,ht);dot(h.x,h.y,2,INK);dot(h.x,h.y,1,(uiT*4&1)?C.white:LIT[2]);}
const landName=(x,y)=>{const c=CITIES.find(c=>{const[a,b]=townAt(c);const[p,q]=city_.radii[CITIES.indexOf(c)]||[72,42];return Math.hypot((x-a)/p,(y-b)/q)<1;}),i=(y|0)*N+(x|0);const u=x-city_.ox,v=y-city_.oy;return u>=0&&v>=0&&u<CITY&&v<CITY?SECT[sector(u,v)][0]:c?c[0]:city_.tr[i]?'DEEP FOREST':['GREEN MEADOWS','SNOWFIELDS','SHORE','FARMLAND'][city_.bio[i]];};
const ball=(x,y,r)=>{F.disc(x,y,r+1,INK);F.disc(x,y,r,GRASS[1]);F.disc(x-2,y-2,r-3,GRASS[2]);F.disc(x-3,y-4,r>>1,GRASS[3]);};
function props(list,x,y,X,Y){const n=hs(x*3,y*5)%29;if(n>5)return;
  list.push([x+y+1,()=>{shadow(F.d,480,X+3,Y+2,12,5);
    if(n===0){tree(x,y,X,Y);}
    else if(n===1){F.rect(X-8,Y-19,16,20,INK);F.rect(X-7,Y-18,14,18,WOOD[1]);F.rect(X-5,Y-18,3,18,WOOD[2]);F.rect(X-7,Y-14,14,2,STONE[0]);F.rect(X-7,Y-5,14,2,STONE[0]);}
    else if(n===2){F.rect(X-1,Y-40,3,41,INK);F.rect(X-5,Y-49,11,11,INK);F.rect(X-3,Y-47,7,7,LIT[2]);}
    else if(n===3){for(const q of[-16,15])F.rect(X+q,Y-30,2,31,WOOD[0]);F.rect(X-18,Y-14,37,12,WOOD[1]);for(let q=0;q<12;q++)F.disc(X-14+q*3,Y-16,2,[LIT[1],ROOF[0][2],GRASS[3]][(q/4|0)]);for(let q=0;q<40;q+=5)F.rect(X-20+q,Y-38,5,10+(q%10?0:2),q%10?C.white:ROOF[0][1]);}
    else{ball(X-6,Y-5,8);ball(X+6,Y-4,7);if(n===5)for(let q=0;q<5;q++)F.rect(X-9+q*4,Y-10+(q*7%9),2,2,q&1?LIT[3]:C.white);}}]);}
const blit_i=(s,w,h,x,y,see)=>{for(let j=Math.max(0,-y);j<h&&y+j<270;j++)for(let i=Math.max(0,-x);i<w&&x+i<480;i++){const c=s[j*w+i];if(c!==CLEAR&&!(see&&((i+j)&1)&&Math.abs(x+i-240)<40&&Math.abs(y+j-135)<45))F.d[(y+j)*480+x+i]=c;}};
let tiles=null;
function bakeTiles(){
  const road=[],grass=[],tuft=[];
  for(let n=0;n<6;n++){const R_=new Uint8Array(32*16).fill(CLEAR),G=new Uint8Array(32*16).fill(CLEAR);
    for(let y=0;y<16;y++){const half=y<8?(y+1)*2:(16-y)*2;for(let x=16-half;x<16+half;x++){
      const u=x/2+y,v=y-x/2+16,row=v/5|0,cu=(u+row*3+n*2)%7,m=hs((u+row*3)/7|0,row+n*9);
      R_[y*32+x]=cu<1||v%5<1?STONE[0]:cu<2||v%5<2?STONE[3]:m%11===0&&(u+v)%3===0?STONE[0]:m%13===0?GRASS[1]:STONE[1+(m&1)];
      const q=hs((x+n*40)>>2,y>>1);G[y*32+x]=GRASS[q<130?0:q<800?1:2];}}
    road.push(R_);grass.push(G);}
  for(let f=0;f<8;f++){const t=new Uint8Array(24*22).fill(CLEAR),sw=Math.sin(f*.785)*3;
    for(const[bx,len,lean,wd]of[[5,11,-5,4],[18,12,5,4],[9,17,-2,5],[15,15,3,5],[12,20,0,5]]){for(let k=0;k<len;k++){const q=k/len,cx=Math.round(bx+(lean+sw)*q*q),r=Math.max(0,Math.round(wd*(1-q)*.6)),y=21-k;
        for(let x=cx-r-1;x<=cx+r+1;x++)if(x>=0&&x<24)t[y*24+x]=x<cx-r||x>cx+r?GRASS[0]:x<cx?GRASS[3]:x===cx&&q>.5?GRASS[4]:GRASS[2];}}
    tuft.push(t);}
  tiles={road,grass,tuft};
}
const toScr=(x,y)=>[(x-y)*16,(x+y)*8];
const tileAt=(x,y)=>x<0||y<0||x>=N||y>=N?2:city_.g[(y|0)*N+(x|0)];
const advEnter=enter;
enter=function(){world=world||true;advEnter();if(!city_){city_=buildWorld();bakeTiles();bakeBiomes();}{const[px,py]=townAt(CITIES[0]),[x,y]=spot?townAt(CITIES[spot]):[px,py+9];Object.assign(hero_,{x:x+.5,y:y+.5,d:12});BPOS[0]=px+3.5;BPOS[1]=py+8.5;}showMap=false;folk=Array.from({length:450},(_,i)=>{const R_=i<300?city_.roads:city_.far,c=R_[rn(i,90)*R_.length|0];return{x:c%N+.5,y:(c/N|0)+.5,dx:rn(i,32)<.5?1:-1,dy:0,i};});
  /* extra townsfolk who walk each settlement's road graph */
  Object.values(city_.graph).forEach((net,t)=>{for(let j=0;j<45;j++){const i=450+t*45+j,at=rn(i,91)*net.nodes.length|0,[x,y]=net.nodes[at];folk.push({x:x+.5,y:y+.5,dx:1,dy:0,i,net,to:at,from:-1});}});};
leave=function(){const b=city_.B[inside],[x,y]=doorPt(b,.5);inside=null;Object.assign(hero_,{x,y,d:b.side?11:13});goal=null;};
const face4=(sx,sy)=>(sy<-1?2:0)+(sx<0?1:0);
const face8=(sx,sy)=>10+(Math.round(Math.atan2(sy,sx)/(Math.PI/4))+8)%8;
/* octant -> [view: 0 front, 1 front three-quarter, 2 profile, 3 back three-quarter, 4 back; mirrored] */
const VIEW=[[2,0],[1,0],[0,0],[1,1],[2,1],[3,1],[4,0],[3,0]];
console.assert([[1,0],[0,1],[-1,0],[0,-1]].map(([x,y])=>face8(x,y)).join()==='10,12,14,16','face8 octants');
function isoStep(dt){
  const h=hero_,has=(...k)=>k.some(n=>keys.has(n));
  let sx=has('arrowright','d')-has('arrowleft','a'),sy=has('arrowdown','s')-has('arrowup','w');
  if(stick.on){sx=stick.x;sy=stick.y;}
  if(sx||sy)goal=null;else if(goal){const[px,py]=inside===null?toScr(h.x,h.y):[ROX+(h.x-h.y)*16,ROY+(h.x+h.y)*8];sx=goal[0]-px;sy=goal[1]-py;if(Math.hypot(sx,sy)<5){goal=null;sx=sy=0;}}
  if(inside===null){stepBandits(dt);if(wild)return;}
  for(const n of folk){if(n.net){const t=n.net.nodes[n.to],ex=t[0]+.5-n.x,ey=t[1]+.5-n.y,m=Math.hypot(ex,ey),v=dt*1.4;
      if(m<=v){const all=n.net.adj[n.to],on=all.filter(q=>q!==n.from),next=(on.length?on:all)[Math.random()*(on.length||all.length)|0];n.from=n.to;if(next!==undefined)n.to=next;}
      else{n.dx=ex/m;n.dy=ey/m;n.x+=n.dx*v;n.y+=n.dy*v;}continue;}
    const X=n.x+n.dx*dt*1.4,Y=n.y+n.dy*dt*1.4;if((tileAt(X,Y)===1||tileAt(X,Y)===7)&&canGo(n.x,n.y,X,Y)&&Math.random()>.004){n.x=X;n.y=Y;}else{[n.dx,n.dy]=[[1,0],[-1,0],[0,1],[0,-1]][Math.random()*4|0];}}
  const len=Math.hypot(sx,sy);h.moving=len>0;if(!len)return;h.d=face8(sx,sy); /* only written while input is live, so release keeps the last facing */h.run=stick.sprint||runOn||keys.has('shift')||(!!goal&&len>130);
  const tx=(sx/16+sy/8)/2,ty=(sy/8-sx/16)/2,m=Math.hypot(tx,ty),sp=(inside===null?4:3.2)*(h.run?1.9:1)*RC().spd*fam('SPEED')*(stick.on?stick.mag:1)*dt/m;let X=h.x+tx*sp,Y=h.y+ty*sp;
  if(inside===null&&canGo(h.x,h.y,X,Y)){const k=Math.max(.75,Math.min(1.15,1-(hAt(X,Y)-hAt(h.x,h.y))/Math.hypot(X-h.x,Y-h.y)*.012));X=h.x+tx*sp*k;Y=h.y+ty*sp*k;}
  if(inside!==null){if(roomFree(X,h.y))h.x=X;if(roomFree(h.x,Y))h.y=Y;return;}
  let hit=false;if(canGo(h.x,h.y,X,h.y))h.x=X;else hit=true;if(canGo(h.x,h.y,h.x,Y))h.y=Y;else hit=true;
  if(hit){const b=city_.B.find(b=>{if(b.nodoor)return false;const[x,y]=doorPt(b),out=b.side?h.x-x:h.y-y,along=b.side?h.y-y:h.x-x;return Math.abs(along)<.8&&out>=0&&out<.6;});if(b&&(b.side?tx:ty)<0){goInside(b.i);}}
}
const P_gold=()=>P.gold;
let camH=0;
/* surface under a tile, for audio and movement */
function materialAt(x,y){x|=0;y|=0;const k=kindAt(x,y),i=y*N+x;if(k<0)return null;if(k===4)return'water';if(k===7)return hs(x>>4,y>>4)&1?'cobblestone':'wood';if(k===1&&city_.dirt[i])return'dirt';if(k===1||k===5)return'cobblestone';if(city_.bio[i]===1||(k===8&&city_.E[i]>=6))return'snow';if(k===8)return'stone';return city_.bio[i]||k===6?'dirt':'grass';}
function isoDraw(){
  const h=hero_;if(inside!==null){camx=camy=0;isoRoom(city_.B[inside]);return;}
  const[hx,hy]=toScr(h.x,h.y);camx=Math.round(hx-240);const hz=hAt(h.x,h.y);camH=Math.abs(hz-camH)>48?hz:camH+(hz-camH)*.12;camy=Math.round(hy-camH-160); /* shortcut: per-frame easing, use dt if frame rate varies */F.d.fill(INK);
  const cx=h.x|0,cy=h.y|0,list=[];
  drawGround(list,cx,cy,h);
  for(const b of city_.B){const[X,Y]=toScr(b.x,b.y),x=X-camx,y=Y-camy-b.e*LV;if(x<-200||x>680||y<-100||y>520)continue;
    list.push([b.x+b.y+(b.a+b.b)/2,()=>{const s=bake(b),L=x-s.ox,T=y-s.oy;blit_i(s.p,s.w,s.h,L,T,b.x+b.y+(b.a+b.b)/2>h.x+h.y&&240>L&&240<L+s.w&&140>T&&140<T+s.h);
      if(b.stoop)blitS(b.side?STOOPR[b.b%2]:STOOP[b.a%2],...toScr(...doorPt(b)).map((q,n)=>q-(n?camy+b.e*LV:camx)));
      s.lights.forEach(([u,v],n)=>{if((Math.floor(uiT*5)+n*3+b.i)%7<2)F.rect(L+u,T+v,3,3,LIT[3]);});
      const[tx,ty]=[L+s.top[0],T+s.top[1]];
      const svc=title_i(b)[1];if(svc!==undefined){const sx=L+s.ox+(b.side?(b.a-b.b)*16+b.b*8:b.a*8-b.b*16)-12,sy=T+s.oy+(b.side?(b.a+b.b)*8-b.b*4:b.b*8+b.a*4)-76;F.rect(sx-2,sy-2,28,20,INK);F.rect(sx,sy,24,16,C.b3);F.rect(sx,sy,24,2,C.au1);art(ICON[svc],sx+4,sy+2,2);}
      if(s.kind===0){F.rect(tx,ty-14,1,15,INK);for(let i=0;i<11;i++)F.rect(tx+1+i,ty-14+Math.round(Math.sin(uiT*6-i*.6+b.i)*1.5),1,6,s.flag);}
      else if(s.kind===1){F.rect(tx-8,ty-2,7,12,STONE[1]);F.rect(tx-9,ty-4,9,3,INK);for(let k=0;k<4;k++){const q=(uiT*.35+k/4+b.i*.1)%1;F.disc(tx-5+Math.round(q*12),ty-7-Math.round(q*22),2+(q*3|0),STONE[q<.6?3:2]);}}
      else{const q=Math.floor(uiT*4+b.i)%4;F.rect(tx,ty-7,1,8,INK);F.disc(tx,ty-8,2+(q&1),LIT[1+(q>>1)]);}}]);}
  for(const n of folk){const[X,Y]=toScr(n.x,n.y),x=Math.round(X-camx),y=Math.round(Y-camy-hAt(n.x,n.y));if(x<-20||x>500||y<0||y>330)continue;list.push([(n.x|0)+(n.y|0)+1.5,()=>person(npcLook(n.i),x,y,face4((n.dx-n.dy)*16,(n.dx+n.dy)*8),true,n.i)]);}
  for(const n of city_.bandits){const[X,Y]=toScr(n.x,n.y),x=Math.round(X-camx),y=Math.round(Y-camy-hAt(n.x,n.y));if(x<-20||x>500||y<0||y>330)continue;const dx=n.dx||0,dy=n.dy||0;
    list.push([(n.x|0)+(n.y|0)+1.5,()=>{if(ROAM[n.k])return roamer(n,x,y);person(banditLook(n),x,y,face4((dx-dy)*16,(dx+dy)*8),!!(dx||dy),n.i);mid(n.chase?'!':'THUG',x,y-58,LIT[n.chase?3:1],1,INK);}]);}
  list.push([(BPOS[0]|0)+(BPOS[1]|0)+1.4,drawBoard]);
  list.push([(h.x|0)+(h.y|0)+1.5,()=>person(look,240,Math.round(hy-hz)-camy,h.d,h.moving,0,h.run)]);list.sort((a,b)=>a[0]-b[0]).forEach(e=>e[1]());
  for(const b of city_.B){const[x,y]=doorPt(b,.3);if(b.nodoor||Math.hypot(h.x-x,h.y-y)>1.8)continue;const[X,Y]=toScr(x,y),n=title_i(b)[0],w=textW(n)+12;scrap(X-camx-(w>>1),Y-camy+8-b.e*LV,w,15,3);mid(n,X-camx,Y-camy+12-b.e*LV,C.b0);break;}
  scrap(4,4,130,17,8);text(landName(h.x,h.y),11,9,C.r0);badge(4,23);
  if(showMap){goal=null;bigMap(h);return;}minimap(h,398,28,76,64);
  contextButton(200,246,80);
  button('run','RUN',68,246,56,()=>runOn=!runOn,18,runOn);
  button('menu','MENU',420,5,56,openBook,17);
  button('fight','WILDS',420,246,56,toWild,18);button('bag','BAG',6,246,56,()=>satchel=!satchel,18);
  if(satchel){scrap(100,80,280,80,8);mid('LV '+P.lvl+'  GOLD '+P.gold,240,94,C.r0);mid('POTIONS '+P.pots+'  ATTACK '+P.atk,240,114,C.b0);mid('HP '+Math.ceil(P.hp)+'  MP '+Math.floor(P.mp),240,134,C.b0);}
}
stepTown=function(dt){if(!hero_)return;if(wild)stepWild(dt);else isoStep(dt);};
drawTown=function(){if(wild)drawWild();else isoDraw();};
