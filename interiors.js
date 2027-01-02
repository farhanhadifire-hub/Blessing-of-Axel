'use strict';
/* ---------- interiors: 2:1 isometric (32x16), every object a baked pixel matrix ---------- */
const WALLH=76;let ROX=240,ROY=108; /* room origin, set per building */
const tone=s=>s.split(' ').map(h=>rgb(parseInt(h,16)));
const OUT=rgb(0x1e1614);
/* tones: 0 rim, 1 top, 2 left face, 3 right shadow face */
const M_OAK=tone('dba06a b87a48 8c5630 5e361c'),M_DARK=tone('a8704a 7a4c2c 5e3822 3a2234'),M_STONE=tone('c8d2e4 8c879a 6a6478 4a4458'),
 M_IRON=tone('b4afbc 6a6478 4a4458 2e222f'),M_LINEN=tone('ffffff e6e0d0 c4beb2 96908a'),M_WARM=tone('e8d4a8 c0a478 9e8271 6e5a4e'),
 CLOTHS=['ee7868 c83c44 8a2430 5c1c28','6c9cdc 3a68b4 24407a 1a2850','7cbc6c 46884a 2c5a30 1e3a28','a884d0 7450a4 4a2c70 2c1c48','ffdc6c e4b030 a8761c 6a4810'].map(tone),
 FIRE=tone('ffffff fff4b8 ffd860 f0a038 c0602c 8a2c24');
const isoSheet=()=>({w:240,h:240,ax:120,ay:170,d:new Uint8Array(57600).fill(CLEAR)});
const sput=(g,x,y,c)=>{x=Math.floor(x+g.ax);y=Math.floor(y+g.ay);if(x>=0&&y>=0&&x<g.w&&y<g.h)g.d[y*g.w+x]=c;};
/* material -> three face textures */
const matr=(t,kind)=>({
 top:(s,q,S,Q)=>{if(s<1.1||q<1.1)return t[0];const n=hs(s|0,q|0);
   if(kind==='wood')return (q|0)%5===4?t[2]:hs((s|0)>>2,q|0)<180?t[2]:n<60?t[0]:t[1];
   if(kind==='stone')return (q|0)%7===6||((s|0)+((q/7|0)&1)*5)%11===0?t[2]:n<120?t[2]:n<180?t[0]:t[1];
   return ((s|0)+(q|0))%4===0?t[2]:n<50?t[0]:t[1];},
 left:(s,z,S,H)=>{if(z>H-1.2)return t[0];const n=hs(s|0,z|0);
   if(kind==='wood')return (s|0)%6===5?t[3]:hs(s|0,(z|0)>>2)<170?t[3]:n<50?t[1]:t[2];
   if(kind==='stone')return (z|0)%7===0||((s|0)+((z/7|0)&1)*6)%12===0?t[3]:(z|0)%7===6?t[1]:n<150?t[3]:t[2];
   return ((s|0)+(z|0))%4===0?t[3]:n<50?t[1]:t[2];},
 right:(s,z,S,H)=>{if(z>H-1.2)return t[1];const n=hs(s|0,(z|0)+31);
   if(kind==='wood')return (s|0)%6===5?OUT:hs(s|0,(z|0)>>2)<120?t[2]:t[3];
   if(kind==='stone')return (z|0)%7===0||((s|0)+((z/7|0)&1)*6)%12===0?OUT:n<80?t[2]:t[3];
   return ((s|0)+(z|0))%4===0?OUT:n<40?t[2]:t[3];}});
const woodM=matr(M_OAK,'wood'),darkM=matr(M_DARK,'wood'),stoneM=matr(M_STONE,'stone'),ironM=matr(M_IRON,'cloth'),linenM=matr(M_LINEN,'cloth'),warmM=matr(M_WARM,'stone');
/* rasterise one isometric prism into a sheet, pixel by pixel */
function prism(g,u,v,z,du,dv,h,m){
 const cx=(u-v)*16,cy=(u+v)*8-z,x0=Math.floor(cx-dv*16),x1=Math.ceil(cx+du*16),y0=Math.floor(cy-h-1),y1=Math.ceil(cy+(du+dv)*8+1);
 for(let py=y0;py<=y1;py++)for(let px=x0;px<=x1;px++){const X=px+.5-cx,Y=py+.5-cy;let c;
   const a=X/16,b=(Y+h)/8,tu=(a+b)/2,tv=(b-a)/2;
   if(tu>=0&&tv>=0&&tu<=du&&tv<=dv)c=m.top(tu*16,tv*16,du*16,dv*16);
   else{const lu=X/16+dv,lz=(lu+dv)*8-Y,rv=du-X/16,rz=(du+rv)*8-Y;
     if(lu>=0&&lu<=du&&lz>=0&&lz<=h)c=m.left(lu*16,lz,du*16,h);else if(rv>=0&&rv<=dv&&rz>=0&&rz<=h)c=m.right(rv*16,rz,dv*16,h);}
   if(c!==undefined&&c!==null)sput(g,px,py,c);}}
/* hand matrices: '.' clear, letters from PAL_ */
const PAL_={O:OUT,H:M_OAK[0],T:M_OAK[1],L:M_OAK[2],R:M_OAK[3],W:M_LINEN[0],w:M_LINEN[2],S:M_STONE[0],s:M_STONE[1],d:M_STONE[3],r:CLOTHS[0][1],e:CLOTHS[0][2],b:CLOTHS[1][1],B:CLOTHS[1][0],g:CLOTHS[2][1],G:CLOTHS[2][0],p:CLOTHS[3][1],y:CLOTHS[4][1],Y:CLOTHS[4][0],1:FIRE[0],2:FIRE[1],3:FIRE[3],4:FIRE[4]};
const ITEM={
 plate:['..OOOOO..','.OWWwwwO.','OWwLTLwwO','.OwwwwwO.','..OOOOO..'],
 mug:['.OOOO...','OWWWWOO.','OTTTLOLO','OTLLROLO','OTLLROO.','.ORRO...'],
 bread:['...OOOO...','.OOHHHTOO.','OHHTHTTTLO','OTTLTTLLRO','.OOOOOOOO.'],
 jug:['..OOO..','..OBO..','.OBbbO.','OBbbbbOO','OBbbbbO.','.ObbbO..','..OOO...'],
 book:['.OOOOOO..','OrrrrrrO.','OWWWWWWeO','OeeeeeeeO','.OOOOOOO.'],
 flask:['..OO..','..WO..','.OGGO.','OGGggO','OGgggO','.OOOO.'],
 phial:['..OO..','..WO..','..OO..','.OrrO.','OrWreO','.OeeO.','..OO..'],
 scrolls:['..OOOOOOO.','.OWWWWWWOO','OwwwwwwwOw','.OOOOOOOOO'],
 coins:['...OOO..','..OYYyO.','.OOYyyOO','OYYyOYyO','OyyyOyyO','.OOOOOO.'],
 candle:['..OO...','.OWWO..','.OWwOW.','.OWwOWO','.OWwOO.','OOWwOOO','OyyyyyO','.OOOOO.'],
 flame0:['..4..','..3..','.323.','32123','.323.'],
 flame1:['.4...','.34..','.323.','.3213','..33.'],
 flame2:['...4.','..43.','.323.','3123.','.33..'],
 hammer:['OOOOO.....','OSSsOO....','OsssdOHO..','OOOOO.OTO.','.......OLO','........OO'],
 sword:['.OO.','.OSO','.OSs','.OSs','.OSs','.OSs','.OSs','.OSs','.OSs','.OSs','OyyyO','.OLO','.OLO','.OyO'],
 axe:['..OOO..','.OSSsOT','OSSssOT','OSsssOL','.OssO.L','..OO.OL','.....OL','.....OL','.....OL','.....OL','.....OL','.....OO'],
 leaf:['...OO....','..OGGO...','.OGGggOO.','OGggggGgO','OggGOggggO','.OggOOggO.','..OO..OO..']
};
const stamp=(g,name,x,y)=>ITEM[name].forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]!=='.')sput(g,x+i-(row.length>>1),y+j-ITEM[name].length+1,PAL_[row[i]]);});
const at3=(u,v,z=0)=>[(u-v)*16,(u+v)*8-z];
/* crop to content and add the tinted outline */
function finish(g,outline=1){
 if(outline){const e=[];for(let y=1;y<g.h-1;y++)for(let x=1;x<g.w-1;x++){const i=y*g.w+x;if(g.d[i]===CLEAR&&[i-1,i+1,i-g.w,i+g.w].some(j=>g.d[j]!==CLEAR&&g.d[j]!==OUT))e.push(i);}for(const i of e)g.d[i]=OUT;}
 let x0=g.w,y0=g.h,x1=0,y1=0;for(let y=0;y<g.h;y++)for(let x=0;x<g.w;x++)if(g.d[y*g.w+x]!==CLEAR){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
 if(x1<x0)return{w:1,h:1,ax:0,ay:0,d:new Uint8Array([CLEAR])};
 const w=x1-x0+1,h=y1-y0+1,d=new Uint8Array(w*h);for(let y=0;y<h;y++)d.set(g.d.subarray((y+y0)*g.w+x0,(y+y0)*g.w+x0+w),y*w);
 return{w,h,ax:g.ax-x0,ay:g.ay-y0,d};}
const blitS=(s,x,y,dither)=>{x|=0;y|=0;for(let j=0;j<s.h;j++)for(let i=0;i<s.w;i++){const c=s.d[j*s.w+i];if(c!==CLEAR&&!(dither&&((x+i+y+j)&1)))px_(x-s.ax+i,y-s.ay+j,c);}};
const flat=(rows_)=>{const h=rows_.length,w=Math.max(...rows_.map(r=>r.length)),d=new Uint8Array(w*h).fill(CLEAR);rows_.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]!=='.')d[j*w+i]=PAL_[r[i]];});return{w,h,ax:w>>1,ay:h-1,d};};
const pix=(w,h,ax,ay,fn)=>{const d=new Uint8Array(w*h).fill(CLEAR);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=fn(x,y);if(c!==undefined)d[y*w+x]=c;}return{w,h,ax,ay,d};};

/* ---- furniture builders; (du,dv) is the footprint in tiles ---- */
/* books / jars drawn on a shelf front face */
function frontTex(kind,base){return(s,z,S,H)=>{
 if(s<2||s>S-2||z>H-3||z<3)return base;const row=(z-3)/13|0,zz=(z-3)%13;
 if(zz<2)return M_OAK[0];if(zz>=11)return OUT;
 const id=(s/3|0)+row*17,n=hs(id,row+5);
 if(kind==='books'){const tall=6+n%4;if(zz-2>=tall)return OUT;const c=CLOTHS[n%5];return (s|0)%3===0?c[0]:(s|0)%3===2?c[3]:zz===5||zz===6&&n%3===0?CLOTHS[4][0]:c[1];}
 if(kind==='bread'){const q=(s%8)-4,h=zz-2;return q*q/14+(h-2.5)*(h-2.5)/9<1?(h>3?M_OAK[0]:h>1?M_OAK[1]:M_OAK[2]):OUT;}
 if(kind==='cloth'){const c=CLOTHS[(id>>1)%5];return zz>8?OUT:(s|0)%6===0?OUT:zz%3===0?c[2]:zz>6?c[0]:c[1];}
 const q=(s%6)-3,h=zz-2,c=CLOTHS[n%5];if(h<6&&Math.abs(q)<2.4)return q<-1?M_LINEN[0]:h>3?c[0]:c[1];if(h<8&&Math.abs(q)<1)return M_OAK[1];return OUT;};}
function mkShelf(kind,face){const g=isoSheet(),long=1.6,deep=.55,du=face==='v'?long:deep,dv=face==='v'?deep:long,t=frontTex(kind,M_DARK[1]);
 prism(g,0,0,0,du,dv,46,face==='v'?{top:darkM.top,left:t,right:darkM.right}:{top:darkM.top,left:darkM.left,right:(s,z,S,H)=>t(s,z,S,H)});
 prism(g,-.03,-.03,46,du+.06,dv+.06,4,woodM);return finish(g);}
function mkTable(set){const g=isoSheet();
 for(const u of[.18,1.22]){prism(g,u,.12,0,.14,.14,11,darkM);prism(g,u,.72,0,.14,.14,11,darkM);prism(g,u,.12,4,.14,.74,2,darkM);}
 prism(g,0,0,11,1.6,1,4,woodM);
 const put=(n,u,v)=>{const[x,y]=at3(u,v,15);stamp(g,n,x,y);};
 for(const[n,u,v]of set)put(n,u,v);return finish(g);}
function mkChair(face){const g=isoSheet();
 const legs=()=>{for(const[u,v]of[[0,0],[.42,0],[0,.42],[.42,.42]])prism(g,u,v,0,.1,.1,9,darkM);};
 const back=(u,v,a,b)=>{const alongU=a>b;for(const k of[0,.4])prism(g,u+(alongU?k:0),v+(alongU?0:k),11,.12,.12,18,darkM);
   for(const z of[17,25])prism(g,u,v,z,a,b,4,woodM);};
 legs();if(face==='+v')back(0,0,.52,.1);if(face==='+u')back(0,0,.1,.52);
 prism(g,0,0,9,.52,.52,3,woodM);prism(g,.06,.06,12,.4,.4,2,matr(CLOTHS[0],'cloth'));
 if(face==='-v')back(0,.42,.52,.1);if(face==='-u')back(.42,0,.1,.52);return finish(g);}
function mkBench(col,face){const g=isoSheet(),long=1.5,du=face==='u'?.55:long,dv=face==='u'?long:.55,cm=matr(CLOTHS[col],'cloth');
 for(const a of[.05,long-.17])for(const b of[.05,.4])prism(g,face==='u'?b:a,face==='u'?a:b,0,.12,.12,7,darkM);
 prism(g,0,0,7,du,dv,3,woodM);prism(g,.04,.04,10,du-.08,dv-.08,4,cm);
 for(let k=.3;k<long-.1;k+=.4){const[x,y]=at3(face==='u'?.27:k,face==='u'?k:.27,14);sput(g,x,y,CLOTHS[col][3]);sput(g,x+1,y,CLOTHS[col][0]);}
 return finish(g);}
function mkBed(col){const g=isoSheet(),c=CLOTHS[col],d=CLOTHS[(col+1)%5];
 prism(g,0,0,0,1.5,.14,30,darkM);prism(g,0,.14,0,.14,.14,10,darkM);prism(g,1.36,.14,0,.14,.14,10,darkM);
 prism(g,0,.14,4,1.5,2.1,6,woodM);prism(g,.06,.18,10,1.38,2.02,6,linenM);
 prism(g,.25,.24,16,1,.5,4,linenM);
 const quilt={top:(s,q)=>{if(s<1.1||q<1.1)return c[0];const a=(s/6|0),b=(q/6|0);if((s|0)%6===0||(q|0)%6===0)return c[3];const k=(a+b)&1?c:d;return hs(s|0,q|0)<80?k[0]:k[1];},left:(s,z)=>((s/6|0)&1?c:d)[2],right:(s,z)=>((s/6|0)&1?c:d)[3]};
 prism(g,0,.95,9,1.5,1.3,9,quilt);prism(g,0,.92,18,1.5,.22,3,linenM);
 prism(g,0,2.24,0,1.5,.12,19,darkM);return finish(g);}
function mkCounter(goods){const g=isoSheet();
 const panel={top:darkM.top,left:(s,z,S,H)=>{const q=s%16;return z>H-3?M_DARK[0]:z<3?OUT:q<2||q>14?M_DARK[2]:q<4||z<5||z>H-5?M_DARK[3]:hs(s|0,z>>2)<120?M_DARK[2]:M_DARK[1];},right:darkM.right};
 prism(g,0,0,0,2.8,.6,18,panel);prism(g,-.06,-.06,18,2.92,.74,4,woodM);
 goods.forEach((n,k)=>{const[x,y]=at3(.35+k*1.05,.32,22);stamp(g,n,x,y);});return finish(g);}
/* round things are shaded column by column into the matrix */
function cyl(g,cx,cy,r,h,bulge,tones,band,staves){
 for(let z=0;z<=h;z++){const R_=Math.round(r+bulge*Math.sin(z/h*3.14));for(let x=-R_;x<=R_;x++){const a=x/(R_+.5),y=cy-z+Math.sqrt(Math.max(0,1-a*a))*R_*.5;
   const t=a<-.55?0:a<-.05?1:a<.5?2:3;let c=tones[t];if(staves&&(x+40)%5===0)c=tones[Math.min(3,t+1)];if(band&&band.includes(z))c=M_IRON[t];sput(g,cx+x,y,c);if(z===0)sput(g,cx+x,y+1,OUT);}}}
const disc_=(g,cx,cy,rx,ry,fn)=>{for(let y=-ry;y<=ry;y++)for(let x=-rx;x<=rx;x++){const q=(x/(rx+.4))**2+(y/(ry+.4))**2;if(q<=1)sput(g,cx+x,cy+y,fn(x,y,q));}};
function mkBarrel(){const g=isoSheet(),[x,y]=at3(.35,.35);cyl(g,x,y,8,20,2,M_OAK,[3,4,16,17],1);disc_(g,x,y-20,8,4,(a,b,q)=>q>.7?M_IRON[1]:q>.45?M_OAK[3]:(a+b*2+40)%5===0?M_OAK[2]:M_OAK[1]);return finish(g);}
function mkCauldron(){const g=isoSheet(),[x,y]=at3(.5,.5);for(const s of[-9,8])for(let k=0;k<5;k++){sput(g,x+s,y-k,M_IRON[2]);sput(g,x+s+1,y-k,M_IRON[3]);}
 cyl(g,x,y-5,9,13,4,M_IRON,[12,13],0);disc_(g,x,y-18,11,5,(a,b,q)=>q>.62?(b<0?M_IRON[0]:M_IRON[1]):CLOTHS[2][q<.25?0:1]);return finish(g);}
function mkPlant(){const g=isoSheet(),[x,y]=at3(.3,.3);cyl(g,x,y,5,9,1,tone('e4704a bc4430 8a2c24 5c1c28'),[8],0);
 [[-6,-12],[6,-12],[0,-9],[-4,-18],[5,-19],[0,-24],[-1,-15]].forEach(([a,b])=>stamp(g,'leaf',x+a,y+b));return finish(g);}
function mkAnvil(){const g=isoSheet();prism(g,.1,.15,0,.6,.5,11,darkM);prism(g,.22,.25,11,.36,.3,6,ironM);prism(g,0,.2,17,1,.4,6,ironM);
 const[x,y]=at3(.35,.4,23);stamp(g,'hammer',x,y);return finish(g);}
function mkRack(){const g=isoSheet();prism(g,0,0,0,.16,.16,34,darkM);prism(g,1.34,0,0,.16,.16,34,darkM);prism(g,0,0,8,1.5,.14,3,woodM);prism(g,0,0,28,1.5,.14,3,woodM);
 ['sword','axe','sword','axe'].forEach((n,k)=>{const[x,y]=at3(.3+k*.32,.18,n==='axe'?12:14);stamp(g,n,x,y);});return finish(g);}
function mkDummy(col){const g=isoSheet(),[x,y]=at3(.3,.3),c=CLOTHS[col];prism(g,.15,.15,0,.3,.3,3,darkM);cyl(g,x,y-3,2,14,0,M_OAK,null,0);
 for(let j=0;j<22;j++){const w=j<3?4+j:j<10?7:j<14?6:6+((j-13)>>1);for(let i=-w;i<=w;i++){const a=i/w;sput(g,x+i,y-39+j,(j===13||j===14)?M_DARK[2]:i===0?c[3]:c[a<-.5?0:a<.25?1:a<.7?2:3]);}}
 cyl(g,x,y-40,3,4,0,M_WARM,null,0);return finish(g);}
/* the stone hearth: the fire box is a dark arch cut into the front face */
const HEARTH={w:2.4,d:.8};
function mkHearth(){const g=isoSheet(),{w,d}=HEARTH,fx0=w*16/2;
 const front=(s,z,S,H)=>{const q=Math.abs(s-fx0),top=27-q*q/40;if(q<13&&z<top&&z>3)return z>top-1.5||q>11.5?OUT:hs(s|0,z|0)<120?M_IRON[3]:OUT;
   if(q<16&&z<top+4&&z>3)return (Math.atan2(z-8,s-fx0)*6|0)&1?M_STONE[0]:M_STONE[1];return stoneM.left(s,z,S,H);};
 prism(g,0,0,0,w,d,36,{top:stoneM.top,left:front,right:stoneM.right});
 prism(g,-.08,0,36,w+.16,d+.1,5,woodM);prism(g,.35,0,41,w-.7,.45,WALLH-43,stoneM);
 prism(g,0,d,0,w,.35,4,warmM);
 for(const[n,u]of[['jug',.35],['candle',1.2],['book',2]]){const[x,y]=at3(u,d-.2,41);stamp(g,n,x,y);}return finish(g);}
function mkForge(){const g=isoSheet();
 const front=(s,z,S,H)=>{const q=Math.abs(s-S/2),top=16-q*q/30;return q<10&&z<top&&z>2?(hs(s|0,z|0)<200?FIRE[5]:OUT):stoneM.left(s,z,S,H);};
 prism(g,0,0,0,2.2,1,22,{top:(s,q,S,Q)=>s>6&&s<S-6&&q>4&&q<Q-3?(hs(s>>1,q>>1)<350?FIRE[4]:hs(s>>1,q>>1)<500?FIRE[3]:OUT):stoneM.top(s,q),left:front,right:stoneM.right});
 prism(g,.25,0,48,1.7,.8,10,ironM);prism(g,.6,0,58,1,.45,WALLH-58,stoneM);return finish(g);}
/* ---------- walkway flagstones and door stoops ---------- */
const WALKT=[0,1,2,3].map(n=>pix(32,16,0,0,(x,y)=>{const half=y<8?(y+1)*2:(16-y)*2;if(x<16-half||x>=16+half)return;
  const u=(x-16)/32+y/16,v=y/16-(x-16)/32,row=v*3|0,q=(u*2+(row&1)*.5+n*.13)%1,fv=v*3-row,s=hs((u*2+(row&1)*.5|0)+n*7,row);
  return fv<.14||q<.08?M_IRON[2]:fv<.3||q<.17?M_STONE[0]:s%3===0?M_STONE[2]:hs(x>>1,y+n*9)<90?M_STONE[2]:M_STONE[1];}));
function walkTile(x,y,a,b){
  blit_i(WALKT[hs(x,y)&3].d,32,16,a,b);
  /* kerb stones wherever the walkway meets bare ground */
  for(const[dx,dy,u0,v0,u1,v1]of[[-1,0,0,0,0,1],[0,-1,0,0,1,0],[1,0,1,0,1,1],[0,1,0,1,1,1]]){const k=kindAt(x+dx,y+dy);if(k!==0&&k!==9)continue;
    for(let q=0;q<=16;q++){const[P,Q]=edge(a,b,u0+(u1-u0)*q/16,v0+(v1-v0)*q/16);px_(P,Q-1,q%5===0?M_IRON[2]:M_STONE[0]);px_(P,Q,q%5===0?M_IRON[2]:M_STONE[1]);px_(P,Q+1,M_IRON[2]);}}}
/* two stone steps against the door; index = building width odd/even */
const STOOP=[1.5,1].map(w=>{const g=isoSheet();prism(g,-w/2,0,0,w,.5,2,stoneM);prism(g,-w/2+.12,0,2,w-.24,.26,3,stoneM);return finish(g);});
const STOOPR=STOOP.map(s=>{const d=new Uint8Array(s.d.length);for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++)d[y*s.w+x]=s.d[y*s.w+s.w-1-x];return{w:s.w,h:s.h,ax:s.w-s.ax,ay:s.ay,d};});
/* fire: six frames, white-yellow core, orange tongues, red tips */
const FIREF=Array.from({length:6},(_,f)=>{const ph=f/6*6.283;return pix(26,26,13,25,(x,y)=>{const u=(x-12.5)/12,up=(25-y)/25;
 const tongue=.52+.2*Math.sin(u*7+ph)+.14*Math.sin(u*13-ph*2)+.1*Math.sin(u*3+ph*1),lim=tongue*(1-u*u*.85);
 if(up>lim||Math.abs(u)>.97)return;const heat=1-up/lim-Math.abs(u)*.35+(hs(x,y+f*29)%100-50)/420;
 return heat>.62?FIRE[0]:heat>.46?FIRE[1]:heat>.33?FIRE[2]:heat>.18?FIRE[3]:heat>.04?FIRE[4]:FIRE[5];});});
const EMBERS=Array.from({length:4},(_,f)=>pix(28,7,14,5,(x,y)=>{const q=((x-13.5)/14)**2+((y-3.5)/3.4)**2;if(q>1)return;const n=hs((x>>1)+f*13,y);return y<1&&n<500?undefined:n<170?FIRE[2]:n<380?FIRE[3]:n<560?FIRE[4]:n<700?FIRE[5]:OUT;}));
const PUFF=[2,3,4,5].map(r=>pix(11,11,5,5,(x,y)=>{const a=x-5,b=y-5;if(a*a+b*b>r*r+1||(x+y+r)&1&&a*a+b*b>(r-1)*(r-1))return;return a+b<-1?M_STONE[0]:a+b<3?M_STONE[1]:M_STONE[2];}));
const SPARK=flat(['.2.','231','.3.']),MOTE=flat(['2']),BUBBLE=[flat(['G']),flat(['.G.','G.G','.G.']),flat(['.GG.','G..G','G..G','.GG.']),flat(['G..G','....','G..G'])];
const FLAMES=[0,1,2].map(i=>flat(ITEM['flame'+i])),CANDLE=flat(ITEM.candle),
 SCONCE=flat(['.OWwO.','.OWwO.','OOOOOOO','OyYyyyO','.OOOOO.','..ssd..','..sdd..','.sssdd.','..ddd..']);
/* wall art */
const framed=(fn)=>pix(28,22,0,0,(x,y)=>x<1||y<1||x>26||y>20?OUT:x<3||y<3||x>24||y>18?(x<3||y<3?M_OAK[0]:M_OAK[2]):fn(x-3,y-3));
const PAINTS=[framed((x,y)=>{const m=Math.min(6+Math.abs(x-6)*.8,4+Math.abs(x-15)*.7);return y>11?CLOTHS[2][y>13?2:1]:y>m?(y<m+2?M_LINEN[0]:M_STONE[2]):(x-18)**2+(y-3)**2<5?CLOTHS[4][0]:CLOTHS[1][y>4?0:1];}),
 framed((x,y)=>{const f=(x-10.5)**2/14+(y-6)**2/18<1;return f?(y<4?M_DARK[2]:(x===9||x===12)&&y===6?OUT:M_WARM[0]):y>10&&Math.abs(x-10.5)<y-6?CLOTHS[0][x<10?1:2]:M_DARK[3];}),
 framed((x,y)=>y>11?CLOTHS[1][(x+y)%4?2:0]:y>9&&x>5&&x<17?M_DARK[1]:x===11&&y>2?M_DARK[3]:y>2&&y<9&&x>11&&x<11+y?M_LINEN[x>14?2:0]:CLOTHS[y>7?4:1][0])];
const TAPS=[0,1,2,3].map(k=>pix(18,36,0,0,(x,y)=>{const c=CLOTHS[k];if(y<2)return y?M_OAK[2]:M_OAK[0];if(y>30&&Math.abs(x-8.5)<(y-30)*1.6)return;if(y>33)return x%2?c[0]:undefined;
 if(x<2||x>15)return CLOTHS[4][x<2?0:1];const d=Math.abs(x-8.5)+Math.abs(y-15)*.7;return d<3?CLOTHS[4][0]:d<5?CLOTHS[4][1]:d<6?c[3]:(x+y)%3===0?c[2]:x<6?c[0]:c[1];}));
const WINDOW=pix(26,30,0,0,(x,y)=>x<1||y<1||x>24||y>28?OUT:y>26?M_OAK[0]:x<3||y<3||x>22||y>25?M_OAK[2]:x===12||x===13||y===14?M_DARK[2]:y>20?CLOTHS[2][(x+y)%5?2:1]:(x-7)**2+(y-8)**2*2<14?M_LINEN[0]:CLOTHS[1][x+y<18?0:1]);
const BOARD=framed((x,y)=>{const p=[[1,1,6,8],[9,3,6,9],[16,1,5,7],[2,11,6,4],[16,10,5,5]].find(([a,b,w,h])=>x>=a&&x<a+w&&y>=b&&y<b+h);if(!p)return hs(x,y)<300?M_DARK[1]:M_DARK[2];return x===p[0]+(p[2]>>1)&&y===p[1]?CLOTHS[0][1]:(y-p[1])%2===0&&y>p[1]+1&&x<p[0]+p[2]-1?M_WARM[3]:M_WARM[0];});
/* hang a flat matrix on a back wall, sheared to the 2:1 slope; side 'L' or 'R', s = pixels from the corner */
function hang(side,s,z,art_,sway){for(let j=0;j<art_.h;j++){const o=sway?Math.round(Math.sin(uiT*1.6-j*.14+s)*j/art_.h*2):0;
 for(let i=0;i<art_.w;i++){const c=art_.d[j*art_.w+i];if(c===CLEAR)continue;const p=side==='R'?s+i:s+art_.w-1-i;px_(side==='R'?ROX+p:ROX-p,ROY+(p>>1)-z+j+o,c);}}}

/* ---------- seeded interiors: every building rolls its own shape, surfaces, decor and furniture ---------- */
const mulberry=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
/* mirroring an isometric sprite swaps its u and v axes, so one matrix serves both walls */
const mirS=s=>{const d=new Uint8Array(s.d.length);for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++)d[y*s.w+x]=s.d[y*s.w+s.w-1-x];return{w:s.w,h:s.h,ax:s.w-s.ax,ay:s.ay,d};};
Object.assign(ITEM,{
 shield:['OOOOOOOOO','OBBBYBbbO','OBBYYYbbO','OYYYYYYyO','OBBYYYbbO','.ObbYbbO.','..ObybO..','...OOO...'],
 crest:['OOOOOOOOO','OrrrWwweO','OrrWWwweO','OWWWWWwwO','OrrWWeeeO','.OrrWeeO.','..OreeO..','...OOO...'],
 round:['..OOOOO..','.OTHHTLO.','OTHSSsTLO','OHSsSsdLO','OHSsssdRO','OTsddddRO','.OLRRRRO.','..OOOOO..'],
 loaf:['..OOOO..','.OHHHTO.','OHLHLTLO','OTTTTTRO','.OOOOOO.'],
 apple:['...G...','..OgO..','.OrrrO.','OrWrreO','OrrreeO','.OOOOO.'],
 ingot:['.OOOOOO.','OSSSSsdO','OssssddO','.OOOOOO.'],
 bolt:['OOOOOOOO','OBbbbbbO','OBbWbbbO','OBbbbbbO','OOOOOOOO'],
 ink:['......W.','.....wW.','.OOOOw..','.OddO...','OddddO..','OOOOOO..'],
 skull:['.OOOOO.','OWWWWwO','OWOWOwO','OWWWWwO','.OWOwO.','..OOO..'],
 candelabra:['2.....2.....2','3.....3.....3','W.....W.....W','O.....O.....O','OyyyyyOyyyyyO','.....OyO.....','.....OyO.....','.....OyO.....','.....OyO.....','.....OyO.....','.....OyO.....','....OYyyO....','...OYyyyyO...','...OOOOOOO...'],
});
/* ---- extra furniture, all rasterised pixel by pixel into sheets ---- */
const panelM=(t,doors)=>({top:darkM.top,right:darkM.right,left:(s,z,S,H)=>{const w=S/doors,q=s%w;
 if(z>H-2)return t[0];if(z<3)return OUT;if(q<1.2||q>w-1.2||z>H-5)return t[3];if(q<3||z<6||z>H-8)return t[2];if(Math.abs(q-(doors>1&&(s/w|0)?4:w-5))<1.2&&Math.abs(z-H*.5)<2)return CLOTHS[4][0];
 return q<4.5||z>H-10?t[0]:hs(s|0,z>>2)<150?t[2]:t[1];}});
function mkWardrobe(h){const g=isoSheet();prism(g,.04,.04,0,1.02,.52,3,darkM);prism(g,0,0,3,1.1,.6,h,panelM(M_DARK,2));prism(g,-.05,-.05,3+h,1.2,.7,4,woodM);return finish(g);}
function mkDresser(){const g=isoSheet();
 prism(g,0,0,0,1.3,.55,17,{top:woodM.top,right:darkM.right,left:(s,z,S,H)=>z>H-2?M_OAK[0]:z<2?OUT:(z|0)%5===0||(s|0)%10===0?M_DARK[3]:Math.abs(s%10-5)<1.5&&(z|0)%5===2?CLOTHS[4][0]:(z|0)%5===4?M_OAK[1]:M_OAK[2]});
 for(const[n,u]of[['jug',.3],['plate',.75],['candle',1.1]]){const[x,y]=at3(u,.3,17);stamp(g,n,x,y);}return finish(g);}
function mkChest(col){const g=isoSheet(),band=(s,z,S,H,base)=>s<2||s>S-2||Math.abs(s-S/2)<1?M_IRON[1]:base(s,z,S,H);
 prism(g,0,0,0,.9,.55,9,{top:darkM.top,left:(s,z,S,H)=>band(s,z,S,H,woodM.left),right:darkM.right});
 prism(g,-.03,-.03,9,.96,.61,5,{top:(s,q,S,Q)=>(s<2.5||s>S-2.5||Math.abs(s-S/2)<1)?M_IRON[0]:CLOTHS[col][(q|0)%5===0?2:1],left:(s,z,S,H)=>band(s,z,S,H,()=>CLOTHS[col][z>H-2?0:2]),right:()=>CLOTHS[col][3]});
 const[x,y]=at3(.45,.58,9);stamp(g,'ingot',x,y+3);return finish(g);}
function mkDesk(col){const g=isoSheet();prism(g,0,0,0,.4,.65,13,panelM(M_OAK,1));for(const v of[.04,.5])prism(g,1.18,v,0,.1,.1,13,darkM);
 prism(g,-.03,-.03,13,1.38,.72,3,woodM);prism(g,.5,.18,16,.5,.36,1,linenM);
 for(const[n,u,v]of[['book',.22,.3],['ink',1.12,.25],['candle',1.15,.55],['scrolls',.7,.5]]){const[x,y]=at3(u,v,17);stamp(g,n,x,y);}
 for(const[u,v]of[[.5,.85],[.82,.85]])prism(g,u,v,0,.09,.09,8,darkM);prism(g,.46,.82,8,.5,.42,3,matr(CLOTHS[col],'cloth'));return finish(g);}
const crateM={top:woodM.top,right:darkM.right,left:(s,z,S,H)=>z>H-2||s<2?M_OAK[0]:z<2||s>S-2?M_OAK[3]:Math.abs(s/S-z/H)<.1?M_OAK[0]:(z|0)%4===0?M_OAK[3]:M_OAK[2]};
function mkCrate(goods){const g=isoSheet();prism(g,0,0,0,.8,.8,12,crateM);
 for(const[u,v]of[[.22,.22],[.56,.22],[.22,.56],[.56,.56]]){const[x,y]=at3(u,v,12);stamp(g,goods,x,y+1);}return finish(g);}
function mkSacks(){const g=isoSheet();for(const[u,v,r]of[[.25,.2,7],[.65,.3,6],[.35,.65,7]]){const[x,y]=at3(u,v);cyl(g,x,y,r,11,2,M_WARM,null,0);disc_(g,x,y-12,r-1,3,(a,b)=>M_WARM[a<0?0:1]);cyl(g,x,y-13,2,3,0,M_OAK,null,0);}return finish(g);}
function mkOven(){const g=isoSheet();
 const front=(s,z,S,H)=>{const q=Math.abs(s-S/2),top=20-q*q/14;if(q<9&&z<top&&z>8)return z>top-1.5?OUT:hs(s|0,z|0)<250?FIRE[5]:OUT;if(q<12&&z<top+3&&z>6)return CLOTHS[0][(s/3|0)%2?0:2];return (z|0)%5===0||(s+(z/5|0)%2*4)%9<1?CLOTHS[0][3]:CLOTHS[0][2];};
 prism(g,0,0,0,1.4,1,24,{top:stoneM.top,left:front,right:stoneM.right});prism(g,.1,.1,24,1.2,.8,6,warmM);prism(g,.45,.2,30,.5,.4,30,stoneM);
 for(const u of[.25,1.15]){const[x,y]=at3(u,.9,30);stamp(g,'loaf',x,y);}return finish(g);}
function mkStool(col){const g=isoSheet();for(const[u,v]of[[0,0],[.28,0],[0,.28],[.28,.28]])prism(g,u,v,0,.08,.08,7,darkM);prism(g,-.02,-.02,7,.4,.4,3,matr(CLOTHS[col],'cloth'));return finish(g);}
function mkCandelabra(){const g=isoSheet(),[x,y]=at3(.2,.2);stamp(g,'candelabra',x,y);return finish(g);}
function mkLectern(col){const g=isoSheet();prism(g,.1,.1,0,.4,.4,3,darkM);prism(g,.22,.22,3,.16,.16,20,woodM);prism(g,0,.06,23,.62,.48,4,darkM);prism(g,.05,.1,27,.5,.38,2,matr(CLOTHS[col],'cloth'));const[x,y]=at3(.3,.3,29);stamp(g,'book',x,y);return finish(g);}
function mkLamp(){const g=isoSheet();prism(g,0,0,26,.14,.14,0,woodM);return finish(g);}
function mkPartition(alongU){const g=isoSheet(),w=alongU?1:.16,d=alongU?.16:1;
 const face=(s,z,S,H)=>z>H-3?M_OAK[0]:z<3?OUT:(s|0)%16<2?M_DARK[2]:z<11?M_DARK[(s|0)%5===0?3:1]:hs(s>>1,z>>1)<90?M_WARM[1]:M_WARM[0];
 prism(g,0,0,0,w,d,26,{top:woodM.top,left:face,right:(s,z,S,H)=>z>H-3?M_OAK[1]:z<3?OUT:(s|0)%16<2?M_DARK[3]:z<11?M_DARK[2]:M_WARM[2]});return finish(g);}
function mkRail(alongU,len){const g=isoSheet(),w=alongU?len:.1,d=alongU?.1:len;
 for(let k=0;k<=len-.1;k+=Math.max(.2,(len-.1)/Math.round(len*2)))prism(g,alongU?k:0,alongU?0:k,0,.09,.09,13,darkM);
 prism(g,0,0,13,w,d,3,woodM);return finish(g);}
const cached=(m,k,fn)=>{let v=m.get(k);if(!v)m.set(k,v=fn());return v;};
const art3=new Map(),FURN={};
function bakeRoomArt(){
 for(const k of['books','jar','bread','cloth'])FURN['shelf'+k]=mkShelf(k,'v');
 for(let c=0;c<5;c++){FURN['bed'+c]=mkBed(c);FURN['bench'+c]=mkBench(c,'v');FURN['dummy'+c]=mkDummy(c);FURN['chest'+c]=mkChest(c);FURN['desk'+c]=mkDesk(c);FURN['stool'+c]=mkStool(c);FURN['lectern'+c]=mkLectern(c);}
 for(const f of['+u','-u','+v','-v'])FURN['chair'+f]=mkChair(f);
 for(const n of['loaf','apple','ingot','bolt','jug','flask','coins','skull','book'])FURN['crate'+n]=mkCrate(n);
 Object.assign(FURN,{barrel:mkBarrel(),cauldron:mkCauldron(),plant:mkPlant(),anvil:mkAnvil(),rack:mkRack(),hearth:mkHearth(),forge:mkForge(),
  wardrobe:mkWardrobe(40),wardrobeT:mkWardrobe(48),dresser:mkDresser(),sacks:mkSacks(),oven:mkOven(),candelabra:mkCandelabra(),partu:mkPartition(true),partv:mkPartition(false)});
}
/* footprint of each piece when its back is against a right-hand (v) wall */
const SIZE={shelfbooks:[1.6,.55],shelfjar:[1.6,.55],shelfbread:[1.6,.55],shelfcloth:[1.6,.55],wardrobe:[1.15,.62],wardrobeT:[1.15,.62],dresser:[1.3,.55],chest:[.9,.55],desk:[1.35,1.2],
 bed:[1.5,2.36],hearth:[2.4,1.15],forge:[2.2,1],oven:[1.4,1],rack:[1.5,.35],bench:[1.5,.55],anvil:[1,.8],barrel:[.7,.7],plant:[.6,.6],cauldron:[1,1],dummy:[.6,.6],
 crate:[.8,.8],sacks:[.9,.9],stool:[.4,.4],candelabra:[.4,.4],lectern:[.65,.55]};
const FIRES={hearth:'hearth',forge:'forge',oven:'oven',cauldron:'pot'};
const TABLEWARE={tavern:['mug','mug','jug','plate','bread','candle'],smith:['hammer','ingot','ingot','mug','scrolls'],bakery:['bread','loaf','loaf','plate','jug','apple'],
 library:['book','book','scrolls','ink','skull'],alchemist:['flask','flask','phial','book','skull','scrolls'],tailor:['bolt','bolt','scrolls','coins'],guild:['scrolls','coins','mug','sword','book'],home:['plate','mug','bread','jug','apple','book','flask','candle']};
const pick1=(r,a)=>a[r()*a.length|0];
function tableSprite(r,role){
 const set=[],spots=[[.3,.3],[.75,.22],[1.25,.3],[.35,.75],[.9,.7],[1.35,.75]];
 for(const s of spots)if(r()<.62)set.push([pick1(r,TABLEWARE[role]),...s]);
 if(!set.length)set.push([pick1(r,TABLEWARE[role]),.8,.5]);
 return cached(art3,'t'+set.join(),()=>mkTable(set));}
const roleOf=name=>name.includes('SMITHY')?'smith':name.includes('TAVERN')?'tavern':name.includes('BAKERY')?'bakery':name.includes('SCRIPTORIUM')?'library':name.includes('APOTHECARY')?'alchemist':name.includes('TAILOR')?'tailor':name.includes('GUILD')||name.includes('CASTLE')?'guild':'home';
const homeOf=name=>['MANOR','COTTAGE','LODGE','WORKSHOP'].find(k=>name.includes(k))||'HOUSE';
/* ---- room plan: floor mask, loft, partition, furniture ---- */
const WALLS=['stone','brick','plaster0','plaster1','plaster2','plaster3','timber','panel'],FLOORS=['oak','herring','slate','terra','flags'];
const LOFT=16;
const inF=(R,u,v)=>u>=0&&v>=0&&u<R.nu&&v<R.nv&&R.mask[(v|0)*R.nu+(u|0)]===1;
function roomHeight(R,u,v){if(!R.loft)return 0;const{at,su}=R.loft;if(v<at)return LOFT;if(v<at+1.2&&u>su&&u<su+1.5)return LOFT*(at+1.2-v)/1.2;return 0;}
function freeIn(R,x,y,pad=.22){
 for(const[a,b]of[[-.3,-.3],[.3,-.3],[-.3,.3],[.3,.3]])if(!inF(R,x+a,y+b))return false;
 for(const o of R.block)if(x>o.u-pad&&x<o.u+o.w+pad&&y>o.v-pad&&y<o.v+o.d+pad)return false;
 return true;}
/* flood the walkable floor from the door; reject any piece that walls part of the room off */
function reach(R){const S=4,W_=R.nu*S,H_=R.nv*S,free=new Uint8Array(W_*H_);let n=0;
 for(let y=0;y<H_;y++)for(let x=0;x<W_;x++)if(freeIn(R,(x+.5)/S,(y+.5)/S)){free[y*W_+x]=1;n++;}
 let start=(R.spawn[1]*S|0)*W_+(R.spawn[0]*S|0);if(!free[start])return{frac:0};
 const q=[start];free[start]=2;for(let k=0;k<q.length;k++){const i=q[k],x=i%W_;for(const j of[x>0?i-1:-1,x<W_-1?i+1:-1,i-W_,i+W_])if(j>=0&&j<W_*H_&&free[j]===1){free[j]=2;q.push(j);}}
 return{frac:q.length/n,has:(x,y)=>free[(y*S|0)*W_+(x*S|0)]===2};}
function planRoom(b,salt=0){
 const[name,svc]=title_i(b),role=roleOf(name),home=role==='home'?homeOf(name):'';
 const r=mulberry(Math.imul(b.seed||b.y*N+b.x+1,2654435761)^Math.imul(b.i+7,40503)^salt*7919),int=(a,z)=>a+(r()*(z-a+1)|0);
 let shape=role==='tavern'?pick1(r,['hall','hall','ell','partition']):home==='COTTAGE'?pick1(r,['narrow','narrow','ell']):home==='MANOR'?pick1(r,['loft','partition','ell','hall']):pick1(r,['square','hall','narrow','ell','partition','loft']);
 let nu,nv;
 if(shape==='hall'){nu=int(10,11);nv=int(7,18-nu);if(r()<.4)[nu,nv]=[nv,nu];}
 else if(shape==='narrow'){nu=int(6,7);nv=int(9,11);if(r()<.5)[nu,nv]=[nv,nu];}
 else if(shape==='loft'){nv=int(9,10);nu=int(7,18-nv);}
 else{nu=int(8,10);nv=int(8,Math.min(10,18-nu));}
 const R={nu,nv,shape,role,home,name,svc,mask:new Uint8Array(nu*nv).fill(1),items:[],block:[],keeper:null,loft:null,part:null,seed:r()*1e9|0};
 const cutAll=(x0,y0,w,h)=>{for(let v=y0;v<y0+h;v++)for(let u=x0;u<x0+w;u++)R.mask[v*nu+u]=0;};
 if(shape==='ell'){const a=int(2,nu>>1),c=int(2,nv>>1),k=int(0,3);cutAll(k&1?nu-a:0,k&2?nv-c:0,a,c);R.cut=[k,a,c];}
 /* door spot: the free floor tile nearest the front corner */
 let best=-1;for(let v=0;v<nv;v++)for(let u=0;u<nu;u++)if(inF(R,u,v)){const s=u+v-Math.abs(u-v-(nu-nv)/2)*.5;if(s>best){best=s;R.spawn=[u+.5,v+.5];}}
 const keep=[{u:R.spawn[0]-.8,v:R.spawn[1]-.8,w:1.6,d:1.6}];
 if(shape==='loft'){const at=3,su=int(1,nu-3)+.2;R.loft={at,su};
  keep.push({u:su-.2,v:at-.9,w:1.9,d:3});
  for(const[u0,len]of[[0,su-.05],[su+1.5,nu-su-1.5]])if(len>.3){const o={u:u0,v:at-.1,w:len,d:.2,s:cached(art3,'railu'+len.toFixed(2),()=>mkRail(true,len)),z:LOFT};R.items.push(o);R.block.push(o);}
  for(const u of[su-.12,su+1.5])R.block.push({u,v:at,w:.12,d:1.2});}
 if(shape==='partition'){const alongU=r()<.5,line=alongU?int(3,Math.min(4,nv-4)):int(3,Math.min(4,nu-4)),len=alongU?nu:nv,gap=int(1,len-3);
  R.part={alongU,line,gap};keep.push(alongU?{u:gap-.1,v:line-1,w:2.2,d:2.2}:{u:line-1,v:gap-.1,w:2.2,d:2.2});
  for(let k=0;k<len;k++)if(k!==gap&&k!==gap+1){const u=alongU?k:line-.08,v=alongU?line-.08:k;
   if(!inF(R,alongU?k:line,alongU?line:k)||!inF(R,alongU?k:line-1,alongU?line-1:k))continue;
   const o={u,v,w:alongU?1:.16,d:alongU?.16:1,s:FURN[alongU?'partu':'partv'],z:0};R.items.push(o);R.block.push(o);}}
 const hit=(a,o,m)=>a.u<o.u+o.w+m&&o.u<a.u+a.w+m&&a.v<o.v+o.d+m&&o.v<a.v+a.d+m;
 const fits=(o,m=.04)=>{
  const z=roomHeight(R,o.u+.02,o.v+.02);
  for(let a=0;a<=4;a++)for(let c=0;c<=4;c++){const u=o.u+.01+(o.w-.02)*a/4,v=o.v+.01+(o.d-.02)*c/4;if(!inF(R,u,v)||roomHeight(R,u,v)!==z)return false;}
  if(keep.some(k=>hit(o,k,0))||R.block.some(k=>hit(o,k,m)))return false;
  o.z=z;return true;};
 const commit=(o)=>{R.block.push(o);const q=reach(R);if(q.frac<.96||(R.loft&&!q.has(R.loft.su+.75,R.loft.at-.5))){R.block.pop();return false;}R.items.push(o);return o;};
 const make=(n)=>{const base=n.startsWith('crate')?'crate':n.replace(/\d+$/,''),[w,d]=SIZE[base];return{n:base,s:FURN[n],w,d};};
 const flip=(o)=>({...o,s:cached(art3,o.s,()=>mirS(o.s)),w:o.d,d:o.w,flipped:true});
 /* back against a wall: v walls take the sprite as drawn, u walls take its mirror */
 const wall=(n,prefer)=>{for(let t=0;t<60;t++){let o=make(n);const left=r()<.5;if(left)o=flip(o);
   const u=int(0,nu-1),v=prefer&&t<30?int(0,Math.max(0,prefer-1)):int(0,nv-1);
   if(!inF(R,u,v)||inF(R,left?u-1:u,left?v:v-1))continue;
   o.u=left?u+.04:u+r()*.9;o.v=left?v+r()*.9:v+.04;
   if(fits(o)&&commit(o))return o;}return null;};
 const free=(n,m=.3)=>{for(let t=0;t<50;t++){let o=make(n);if(r()<.5)o=flip(o);o.u=.1+r()*(nu-o.w-.2);o.v=.1+r()*(nv-o.d-.2);if(fits(o,m)&&commit(o))return o;}return null;};
 const dining=(chairs)=>{for(let t=0;t<60;t++){const turned=r()<.5,tw=turned?1:1.6,td=turned?1.6:1,u=.7+r()*(nu-tw-1.4),v=.7+r()*(nv-td-1.4);
   const area={u:u-.62,v:v-.62,w:tw+1.24,d:td+1.24};if(!fits(area,0))continue;
   const s=tableSprite(r,role),o={n:'table',s:turned?cached(art3,s,()=>mirS(s)):s,u,v,w:tw,d:td,z:area.z,candle:turned?[.5,.75]:[.75,.5]};if(!commit(o))continue;
   const seats=[['chair+v',u+.2+r()*(tw-.9),v-.6],['chair-v',u+.2+r()*(tw-.9),v+td+.08],['chair+u',u-.6,v+.2+r()*(td-.9)],['chair-u',u+tw+.08,v+.2+r()*(td-.9)]];
   for(let k=0,left=chairs;k<4&&left>0;k++){const[n,x,y]=seats.splice(r()*seats.length|0,1)[0];const c={n:'chair',s:FURN[n],u:x,v:y,w:.52,d:.52};if(fits(c,0)&&commit(c))left--;}
   return o;}return null;};
 const counter=(goods)=>{for(let t=0;t<80;t++){const left=r()<.5,u=int(0,nu-1),v=int(0,nv-1);
   if(!inF(R,u,v)||inF(R,left?u-1:u,left?v:v-1))continue;
   const back=1.15+r()*.4,len=2.8,area=left?{u:u+.04,v:v+r()*.9,w:back+.74,d:len}:{u:u+r()*.9,v:v+.04,w:len,d:back+.74};
   if(!fits(area,0))continue;
   const s=cached(art3,'c'+goods,()=>mkCounter(goods)),o=left?{n:'counter',s:cached(art3,s,()=>mirS(s)),u:area.u+back,v:area.v,w:.6,d:len}:{n:'counter',s,u:area.u,v:area.v+back,w:len,d:.6};
   if(!commit(o))continue;o.z=area.z;
   keep.push(area);R.keeper=left?[area.u+back*.55,area.v+len*(.3+r()*.4),area.z]:[area.u+len*(.3+r()*.4),area.v+back*.55,area.z];
   R.block.push({u:R.keeper[0]-.2,v:R.keeper[1]-.2,w:.4,d:.4});return o;}return null;};
 const many=(k,fn)=>{for(let i=0;i<k;i++)fn(i);},crate=()=>'crate'+pick1(r,{smith:['ingot','ingot','book'],bakery:['loaf','apple'],tavern:['jug','apple','loaf'],alchemist:['flask','skull'],library:['book'],tailor:['bolt'],guild:['coins','ingot'],home:['apple','loaf','book','jug','bolt']}[role]),
  col=()=>int(0,4),bedroom=R.loft?R.loft.at:R.part?R.part.line:0,bed=()=>wall('bed'+col(),bedroom)||wall('bed'+col());
 if(role==='smith'){counter(['sword','hammer']);wall('forge');free('anvil');many(int(1,2),()=>wall('rack'));many(int(1,3),()=>wall('barrel'));free(crate());if(r()<.6)free(crate());if(r()<.5)dining(1);wall('chest'+col());}
 else if(role==='tavern'){counter(['mug','jug','plate']);wall('hearth');many(int(2,4),()=>dining(int(2,4)));many(int(2,4),()=>wall('barrel'));wall('shelfjar');if(r()<.7)wall('bench'+col());if(r()<.5)free('stool'+col(),.1);if(r()<.5)wall('candelabra');}
 else if(role==='bakery'){counter(['bread','plate','bread']);wall('oven');many(int(2,3),()=>wall('shelfbread'));many(int(1,3),()=>wall('sacks'));many(int(1,2),()=>free(crate()));dining(int(0,2));if(r()<.6)wall('barrel');}
 else if(role==='library'){counter(['scrolls','book','coins']);many(int(4,7),()=>wall('shelfbooks'));many(int(1,2),()=>wall('desk'+col()));many(int(1,2),()=>dining(int(1,3)));free('lectern'+col());wall('candelabra');if(r()<.5)wall('plant');if(r()<.5)free('cratebook');}
 else if(role==='alchemist'){counter(['phial','flask','scrolls']);free('cauldron');many(int(3,4),()=>wall('shelfjar'));wall('desk'+col());dining(int(0,1));many(int(1,3),()=>wall('plant'));if(r()<.6)free('crate'+pick1(r,['skull','flask']));if(r()<.5)wall('shelfbooks');wall('barrel');}
 else if(role==='tailor'){counter(['scrolls','coins']);many(int(2,3),()=>wall('shelfcloth'));many(int(2,4),()=>free('dummy'+col()));dining(int(1,2));wall('chest'+col());many(int(1,2),()=>free('cratebolt'));if(r()<.6)wall('wardrobe');}
 else if(role==='guild'){counter(['coins','book']);wall('hearth');many(int(1,3),()=>wall('rack'));many(int(2,3),()=>dining(int(2,4)));many(int(1,2),()=>wall('bench'+col()));wall('shelfbooks');wall('chest'+col());many(2,()=>wall('candelabra'));}
 else if(home==='MANOR'){bed();wall('hearth');dining(4);wall('wardrobeT');many(int(1,3),()=>wall('shelfbooks'));wall('desk'+col());wall('dresser');many(2,()=>wall('candelabra'));many(int(1,3),()=>wall('plant'));wall('chest'+col());if(r()<.6)wall('bench'+col());}
 else if(home==='COTTAGE'){bed();wall('hearth');dining(int(1,2));wall('chest'+col());if(r()<.7)wall('dresser');many(int(1,2),()=>wall('plant'));if(r()<.5)free('stool'+col(),.1);if(r()<.4)wall('sacks');}
 else if(home==='LODGE'){many(int(1,2),bed);wall('hearth');dining(int(2,3));wall('rack');many(int(1,3),()=>wall('barrel'));wall('chest'+col());wall('bench'+col());if(r()<.5)free(crate());}
 else if(home==='WORKSHOP'){bed();free('anvil');many(int(1,2),()=>wall('desk'+col()));dining(int(0,1));many(int(2,3),()=>free(crate()));wall('shelf'+pick1(r,['jar','cloth','books']));wall('barrel');wall('chest'+col());if(r()<.5)free('dummy'+col());}
 else{many(r()<.3?2:1,bed);wall('hearth');dining(int(2,4));const extra=['shelfbooks','wardrobe','desk'+col(),'chest'+col(),'dresser','shelfjar','plant','barrel','bench'+col(),'sacks','candelabra','wardrobeT'];many(int(4,7),()=>wall(extra.splice(r()*extra.length|0,1)[0]));}
 /* surfaces */
 R.wall=role==='smith'?pick1(r,['stone','brick','stone','timber']):role==='guild'?pick1(r,['stone','panel','brick']):home==='MANOR'?pick1(r,['panel','plaster0','plaster1','plaster3']):home==='LODGE'?pick1(r,['timber','panel','stone']):pick1(r,WALLS);
 R.floor=role==='smith'?pick1(r,['flags','slate']):home==='MANOR'?pick1(r,['herring','slate','herring','oak']):role==='bakery'?pick1(r,['terra','flags','oak','terra']):pick1(r,FLOORS);
 R.rugs=[];const want=role==='smith'?int(0,1):int(1,3);
 for(let t=0;t<60&&R.rugs.length<want;t++){const shape_=pick1(r,['round','runner','rect']),turn=r()<.5;let w,d;
  if(shape_==='round'){w=d=2+r()*1.8;}else if(shape_==='runner'){w=3.5+r()*2.5;d=1+r()*.4;if(turn)[w,d]=[d,w];}else{w=2.2+r()*2;d=1.6+r()*1.6;if(turn)[w,d]=[d,w];}
  const g={shape:shape_,u:.3+r()*(nu-w-.6),v:.3+r()*(nv-d-.6),w,d,c:col(),c2:col(),motif:int(0,3)};
  if(g.u<0||g.v<0||![[0,0],[1,0],[0,1],[1,1],[.5,.5]].every(([a,c])=>inF(R,g.u+a*w,g.v+c*d)&&roomHeight(R,g.u+a*w,g.v+c*d)===roomHeight(R,g.u+w/2,g.v+d/2))||R.rugs.some(k=>hit(g,k,.1)))continue;
  R.rugs.push(g);}
 if(role==='tavern')R.patrons=Array.from({length:int(1,3)},()=>{for(let t=0;t<30;t++){const x=1+r()*(nu-2),y=1+r()*(nv-2);if(freeIn(R,x,y,.3)&&Math.hypot(x-R.spawn[0],y-R.spawn[1])>1.6){R.block.push({u:x-.2,v:y-.2,w:.4,d:.4});if(reach(R).frac>.96)return[x,y,int(0,3),int(0,9)];R.block.pop();}}return null;}).filter(Boolean);
 return R;}
/* ---- surfaces, computed per pixel ---- */
const PL=['fbeeca e8d4a8 c0a478','ec9270 d06a55 a84a40','b0d4a4 86b088 5f8a6a','a8c8dc 7ea4c0 5a7a9a'].map(tone),
 BRICK=tone('dc9866 b86a44 8a4a36 5c3a2c'),SLATE=tone('9badc9 6d80a6 4c5a78 343a55'),TERRA=tone('f09a44 cc6c28 9a4a1c 6a3418');
function wallPix(kind,s,z,shade){
 if(z>WALLH-3)return M_DARK[z>WALLH-1.5?0:1+shade];if(z<3)return M_DARK[3];
 const row=z/8|0,n=hs(s>>1,z>>1);
 if(kind==='stone'){const q=(s+(row&1)*11)%22,m=z%8;return m===0||q<1.4?M_IRON[2]:m===7?M_STONE[shade]:n<130?M_STONE[2+shade]:M_STONE[1+shade];}
 if(kind==='brick'){const q=(s+(z/6&1)*6)%12,m=z%6;return m===0||q<1?M_WARM[2+shade]:m===5?BRICK[shade]:n<180?BRICK[2+shade]:BRICK[1+shade];}
 if(kind==='panel'){const q=s%24;if(z>WALLH-9)return M_OAK[z%3===0?3:1+shade];if(z>30&&z<34)return M_OAK[z>32?0:2+shade];return q<2?M_DARK[3]:q<4||Math.abs(z-6)<1||Math.abs(z-27)<1||Math.abs(z-WALLH+13)<1?M_DARK[2+shade]:q<5||Math.abs(z-38)<1?M_OAK[1+shade]:hs(s,z>>3)<140?M_DARK[2]:M_DARK[1+shade];}
 if(kind==='timber'){const q=s%40,brace=Math.abs((q-4)*1.1-(z-26));if(z<24){return (s%8<1)?M_DARK[3]:M_DARK[1+shade];}
  return q<4||Math.abs(z-26)<2||Math.abs(z-50)<2||(z>26&&z<50&&(s/40&1)&&brace<2.5)?M_DARK[q===0?0:1+shade+(hs(s,z>>2)<200)]:n<70?PL[0][2]:PL[0][shade];}
 const P=PL[+kind.slice(-1)];
 if(z<22){const q=s%16;return z>19?M_OAK[z>20.5?0:1+shade]:q<2?M_DARK[3]:q<4||z<6||z>16?M_DARK[2]:hs(s,z>>2)<150?M_OAK[3]:M_OAK[2+shade];}
 return n<70?P[2]:P[shade+(hs(s,z)<40?1:0)];}
function floorPix(kind,u,v,x,y){
 const s=u*16|0,q=v*16|0,n=hs(x>>1,y>>1);
 if(kind==='oak'){const row=q/6|0,a=(s+row*13)%41;return q%6===0||a===0?M_DARK[3]:q%6===1?M_DARK[0]:hs((s>>3)+row,q/6|0)<300?M_DARK[2]:n<60?M_DARK[2]:M_DARK[1];}
 if(kind==='herring'){const W_=4,i=Math.floor(s/W_),j=Math.floor(q/W_),m=mod(i-j,8),hor=m<4,a=hor?s%W_+m*W_:q%W_+(7-m)*W_,c=hor?q%W_:s%W_,id=hor?hs(i-m+64,j+64):hs(i+64,j-(7-m)+200);
  return a===0||c===0?M_OAK[3]:c===1?M_OAK[0]:id<330?M_OAK[2]:M_OAK[1];}
 if(kind==='slate'){const dk=((s/16|0)+(q/16|0))&1,a=s%16,c=q%16;return a===0||c===0?SLATE[3]:a===1||c===1?SLATE[dk?1:0]:dk?SLATE[n<120?3:2]:n<120?SLATE[0]:SLATE[1];}
 if(kind==='terra'){const a=s%10,c=q%10,id=hs(s/10|0,q/10|0);return a===0||c===0?M_WARM[1]:a===1||c===1?TERRA[0]:a===9||c===9?TERRA[2]:id<250?TERRA[2]:n<70?TERRA[0]:TERRA[1];}
 const row=q/11|0,a=(s+(row*7)%13)%(13+(row%3)*3),c=q%11,id=hs((s+row*7)/15|0,row);
 return a===0||c===0?M_IRON[2]:a===1||c===1?M_STONE[0]:id<300?M_STONE[2]:n<80?M_STONE[2]:M_STONE[1];}
function rugPix(g,u,v,x,y){
 const a=u-g.u,b=v-g.v,A=CLOTHS[g.c],B=CLOTHS[g.c2===g.c?(g.c+2)%5:g.c2];let e,m;
 if(g.shape==='round'){const rr_=g.w/2,d=Math.hypot(a-rr_,b-rr_);if(d>rr_)return;e=rr_-d;m=d/rr_;}
 else{const along=g.w>g.d?a:b,L_=Math.max(g.w,g.d);if(a<0||b<0||a>g.w||b>g.d){const off=g.w>g.d?b>0&&b<g.d&&a>-.25&&a<g.w+.25:a>0&&a<g.w&&b>-.25&&b<g.d+.25;return off&&((x+y)&1)?M_LINEN[1]:undefined;}
  e=Math.min(a,g.w-a,b,g.d-b);m=(Math.abs(a-g.w/2)/g.w+Math.abs(b-g.d/2)/g.d)*2;void along;void L_;}
 if(e<.12)return A[3];if(e<.28)return ((a*8+b*8|0)&1)?CLOTHS[4][1]:B[2];if(e<.4)return A[2];
 const k=g.motif;
 if(k===0)return m<.3?CLOTHS[4][0]:m<.45?B[1]:m<.62?A[3]:(x+y)%4===0?A[2]:A[1];
 if(k===1)return ((a*3|0)+(b*3|0))&1?((x+y)&3?A[1]:A[2]):((x+y)&3?B[1]:B[2]);
 if(k===2){const t=(g.w>g.d?a:b)*4|0;return t%4===0?B[1]:t%4===2?CLOTHS[4][1]:(x+y)%3===0?A[2]:A[1];}
 return (a*5|0)%2===0&&(b*5|0)%2===0?B[0]:Math.abs(m-.6)<.08?CLOTHS[4][0]:(x*3+y)%7===0?A[0]:A[1];}
const litC=new Map(),litUp=c=>cached(litC,c+1,()=>{const q=LUT[c],f=t=>Math.min(255,Math.round(t*1.22+14));return rgb(f(q&255)<<16|f(q>>8&255)<<8|f(q>>16&255))+1;})-1;
const EMBLEM=tone('ee7868 c83c44 8a2430 5c1c28');
const tapestry=(c,k)=>cached(art3,'tap'+c+k,()=>pix(18,36,0,0,(x,y)=>{const C_=CLOTHS[c],T_=CLOTHS[(c+1+k)%5];if(y<2)return y?M_OAK[2]:M_OAK[0];if(y>30&&Math.abs(x-8.5)<(y-30)*1.6)return;if(y>33)return x%2?C_[0]:undefined;if(x<2||x>15)return T_[x<2?0:1];
 const d=k===0?Math.abs(x-8.5)+Math.abs(y-15)*.7:k===1?Math.hypot(x-8.5,y-15):k===2?Math.max(Math.abs(x-8.5),Math.abs(y-15)*.6):Math.abs(y-10-Math.abs(x-8.5))*1.5;
 return d<3?T_[0]:d<5?T_[1]:d<6?C_[3]:(x+y)%3===0?C_[2]:x<6?C_[0]:C_[1];}));
const itemArt=n=>cached(art3,'i'+n,()=>flat(ITEM[n]));
const trophy=()=>cached(art3,'trophy',()=>{const a=flat(ITEM.sword),sh=flat(ITEM.round),w=24,h=18,d=new Uint8Array(w*h).fill(CLEAR),put=(x,y,c)=>{if(x>=0&&y>=0&&x<w&&y<h&&c!==CLEAR)d[y*w+x]=c;};
 for(let y=0;y<a.h;y++)for(let x=0;x<a.w;x++){const X=Math.round(x-a.w/2+y*.9);put(4+X,y+1,a.d[y*a.w+x]);put(w-5-X,y+1,a.d[y*a.w+x]);}
 for(let y=0;y<sh.h;y++)for(let x=0;x<sh.w;x++)put(x+8,y+5,sh.d[y*sh.w+x]);return{w,h,ax:0,ay:0,d};});
/* ---- bake the shell once per building ---- */
function bakeShell(R){
 const{nu,nv}=R,ox=240-(nu-nv)*8,oy=(36+WALLH+(230-WALLH-(nu+nv)*8>>1))|0,d=new Uint8Array(480*270).fill(OUT);
 Object.assign(R,{ox,oy,tap:[],sconce:[],shafts:[],lamps:[]});
 const put=(x,y,c)=>{if(x>=0&&y>=0&&x<480&&y<270&&c!==undefined)d[y*480+x]=c;};
 const hz=(u,v)=>R.loft&&v<R.loft.at?LOFT:0,floor=(u,v)=>inF(R,u+.5,v+.5);
 const behind=(u,v)=>{for(let b=0;b<v;b++)for(let a=0;a<u;a++)if(floor(a,b))return true;return false;};
 const edges=[];
 const order=[];for(let v=0;v<nv;v++)for(let u=0;u<nu;u++)if(floor(u,v))order.push([u,v]);order.sort((a,b)=>a[0]+a[1]-b[0]-b[1]);
 for(const[u,v]of order){const z=hz(u,v),bx=ox+(u-v)*16,by=oy+(u+v)*8;
  for(const right of[1,0]){if(floor(right?u:u-1,right?v-1:v))continue;
   const low=(right?v>0:u>0)&&behind(u,v),top=low?20:WALLH;
   for(let s=0;s<16;s++){const x=right?bx+s:bx-1-s,yb=by+(s>>1)-z,gs=(right?u:v)*16+s;
    for(let q=0;q<top-(low?0:z);q++)put(x,yb-q,low?(q>=top-2?M_DARK[0]:wallPix(R.wall,gs,q,right)):wallPix(R.wall,gs,q+z,right));}
   if(!low)edges.push({right,u,v,z});}
  for(let py=by-z;py<by-z+16;py++)for(let px=bx-16;px<bx+16;px++){const X=px+.5-ox,Y=py+.5-oy+z,tu=(Y/8+X/16)/2,tv=(Y/8-X/16)/2;
   if(tu<u||tv<v||tu>=u+1||tv>=v+1)continue;
   let c=floorPix(R.floor,tu,tv,px,py);
   for(const g of R.rugs)if((hz(0,g.v+g.d/2))===z){const k=rugPix(g,tu,tv,px,py);if(k!==undefined)c=k;}
   put(px,py,c);}
  /* front lips and the loft fascia */
  for(const right of[0,1]){const nx=right?u+1:u,ny=right?v:v+1,has=floor(nx,ny),drop=has?z-hz(nx,ny):z+7;if(drop<=0)continue;
   for(let s=0;s<16;s++){const x=right?ox+(u+1-v)*16-1-s:ox+(u-v-1)*16+s,yb=oy+(u+v+1)*8+(s>>1)-z;
    for(let q=0;q<drop;q++)put(x,yb+q,M_DARK[q<2?right:right+2+(s%8===0&&!right?1:0)]);}}}
 if(R.loft){const{at,su}=R.loft;for(let k=0;k<6;k++){const g=isoSheet();prism(g,0,0,0,1.5,.2,Math.round(LOFT*(6-k)/6),woodM);blitBuf(d,finish(g),ox+(su-at-k*.2)*16|0,oy+(su+at+k*.2)*8|0);}}
 /* decor along the back walls: window, painting, tapestry, shield, crossed arms */
 const r=mulberry(R.seed^0x5a5a),runs=new Map();
 for(const e of edges){const k=(e.right?'R'+e.v:'L'+e.u)+':'+e.z;if(!runs.has(k))runs.set(k,[]);runs.get(k).push(e);}
 const mix={smith:['trophy','shield','window','trophy','crest','round'],tavern:['window','round','paint','tap','shield','window'],bakery:['window','window','paint','tap'],library:['window','paint','tap','crest'],alchemist:['window','tap','paint','skull'],tailor:['tap','tap','window','paint'],guild:['tap','trophy','crest','shield','board','window'],home:['window','paint','window','tap','shield','paint']}[R.role];
 const pool=R.home==='LODGE'?['trophy','round','window','tap','trophy']:R.home==='MANOR'?['paint','paint','tap','crest','window','window']:mix;
 const hang=(e,art_,z,into)=>{ /* shear a flat matrix onto the wall plane, starting at edge e */
  const L_=e.u,V=e.v,w=art_.w,x0=e.right?ox+(L_-V)*16:ox+(L_-V)*16-w,y0=oy+(L_+V)*8-z-e.z;
  for(let j=0;j<art_.h;j++)for(let i=0;i<w;i++){const c=art_.d[j*w+i];if(c===CLEAR)continue;const o=(e.right?i:w-1-i)>>1;if(into)into.push([x0+i,y0+o+j,c,j]);else put(x0+i,y0+o+j,c);}};
 let windows=0;
 for(const run of runs.values()){run.sort((a,b)=>a.right?a.u-b.u:a.v-b.v);
  for(let k=0;k<run.length;){const e=run[k];
   const kind=windows===0&&run.length-k>=2?'window':pick1(r,pool),wide=kind==='tap'||kind==='skull'||kind==='shield'||kind==='crest'||kind==='round'?1:2;
   if(k+wide>run.length){k++;continue;}
   if(r()<.18&&kind!=='window'){const x=ox+(e.u-e.v)*16+(e.right?8:-8),y=oy+(e.u+e.v)*8+4-40-e.z;R.sconce.push([x,y]);k+=1;continue;}
   if(kind==='window'){windows++;hang(e,WINDOW,60);R.shafts.push(e);}
   else if(kind==='paint')hang(e,PAINTS[r()*3|0],54+(r()*6|0));
   else if(kind==='board')hang(e,BOARD,60);
   else if(kind==='tap'){const cells=[];hang(e,tapestry(r()*5|0,r()*4|0),60,cells);R.tap.push(cells);}
   else if(kind==='trophy')hang(e,trophy(),56);
   else hang(e,itemArt(kind),46+(r()*8|0));
   k+=wide+(r()<.55?1:0);}}
 /* light shafts: a sheared patch of brighter floor under each window */
 for(const e of R.shafts)for(let i=0;i<400;i++)for(let j=0;j<40;j++){const a=j/40*1.5+.1,t=i/400*2.4+.15,u=e.right?e.u+a+t*.45:e.u+t,v=e.right?e.v+t:e.v+a+t*.45;
  if(!inF(R,u,v)||hz(u,v)!==e.z)continue;const x=ox+(u-v)*16|0,y=oy+(u+v)*8-e.z|0;if((x+y)&1||(a>.75&&a<.95))continue;const k=y*480+x;if(k>=0&&k<d.length&&!d.lit?.has(k)){(d.lit=d.lit||new Set()).add(k);d[k]=litUp(d[k]);}}
 /* door mat */
 for(let a=-.45;a<.45;a+=.04)for(let c=-.35;c<.35;c+=.04){const u=R.spawn[0]+a,v=R.spawn[1]+c;put(ox+(u-v)*16|0,oy+(u+v)*8|0,M_WARM[Math.abs(a)>.34||Math.abs(c)>.24?3:((a*12|0)+(c*12|0))&1?1:2]);}
 return d;}
const blitBuf=(d,s,x,y)=>{for(let j=0;j<s.h;j++)for(let i=0;i<s.w;i++){const c=s.d[j*s.w+i],X=x-s.ax+i,Y=y-s.ay+j;if(c!==CLEAR&&X>=0&&Y>=0&&X<480&&Y<270)d[Y*480+X]=c;}};
const rooms=new Map();
const roomFor=i=>cached(rooms,i,()=>{let R,salt=0;do R=planRoom(city_.B[i],salt);while(R.svc!==undefined&&!R.keeper&&++salt<20); /* a shop too cramped for its counter rerolls */R.shell=bakeShell(R);return R;});
function goInside(i){const R=roomFor(i),h=hero_;inside=i;ROX=R.ox;ROY=R.oy;Object.assign(h,{x:R.spawn[0],y:R.spawn[1],d:16});goal=null;keys.clear();}
const roomFree=(x,y)=>freeIn(roomFor(inside),x,y);
/* painter's order over floor footprints: A goes first when it lies wholly behind B on either axis */
function isoSort(a){
 const behind=(p,q)=>p.u+p.w<=q.u+.001||p.v+p.d<=q.v+.001,n=a.length,need=a.map(()=>0),next=a.map(()=>[]);
 for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(i!==j&&behind(a[i],a[j])&&!behind(a[j],a[i])){next[i].push(j);need[j]++;}
 const out=[],left=new Set(a.keys()),key=i=>a[i].u+a[i].v+(a[i].w+a[i].d)/2;
 while(left.size){let best=-1;for(const i of left)if(need[i]===0&&(best<0||key(i)<key(best)))best=i;
   if(best<0)for(const i of left)if(best<0||key(i)<key(best))best=i;
   left.delete(best);out.push(a[best]);for(const j of next[best])need[j]--;}
 return out;}
const scr=(u,v,z=0)=>[ROX+(u-v)*16|0,ROY+(u+v)*8-z|0];
let lights=[],roomScene=null;
const light=(x,y,r,kind,seed=0)=>lights.push({x,y,r,kind,seed});
const frame6=(rate,seed=0)=>Math.floor(uiT*rate+seed)%6;
function steam(x,y,n,rise){for(let k=0;k<n;k++){const q=(uiT*.35+k/n)%1;blitS(PUFF[Math.min(3,q*4|0)],x+Math.round(Math.sin(q*5+k*2)*4+q*5),y-Math.round(q*rise),q>.55);}}
function sparks(x,y,n,rise,spread){for(let k=0;k<n;k++){const q=(uiT*(.7+k%3*.2)+k*.37)%1;blitS(q<.5?SPARK:MOTE,x+Math.round(Math.sin(k*4.1+q*6)*spread*q),y-Math.round(q*rise));}}
function candleAt(x,y,seed){blitS(CANDLE,x,y);blitS(FLAMES[frame6(9,seed)%3],x-1,y-8);light(x,y-10,34,'warm',seed);}
function drawFurniture(o){
 const[x,y]=scr(o.u,o.v,o.z),thin=o.w<.2||o.d<.2;
 if(!thin)for(let b=.15;b<o.d;b+=.5)for(let a=.15;a<o.w;a+=.5){const[sx,sy]=scr(o.u+a+.15,o.v+b+.15,o.z);shadow(F.d,480,sx,sy,10,4);}
 blitS(o.s,x,y);
 const at=(a,b,z=0)=>scr(o.u+(o.flipped?b:a),o.v+(o.flipped?a:b),o.z+z),fire=FIRES[o.n];
 if(fire==='hearth'){const[fx,fy]=at(HEARTH.w/2,HEARTH.d,5);
   blitS(FIREF[frame6(11)],fx,fy);blitS(FIREF[frame6(9,3)],fx-5,fy-2);blitS(FIREF[frame6(13,1)],fx+5,fy+2);
   blitS(EMBERS[Math.floor(uiT*5)%4],fx,fy+1);steam(fx,fy-24,3,22);sparks(fx,fy-10,9,34,9);light(fx,fy-8,118,'fire');light(fx,fy+10,52,'fire',2);}
 if(fire==='forge'){const[fx,fy]=at(1.1,.55,22);for(const[a,f]of[[-9,0],[0,2],[9,4]])blitS(FIREF[frame6(10,f)],fx+a,fy+1);
   sparks(fx,fy-6,14,44,16);steam(fx,fy-20,4,24);light(fx,fy-6,112,'fire');}
 if(fire==='oven'){const[fx,fy]=at(.7,1,9);blitS(FLAMES[frame6(9)%3],fx-3,fy);blitS(FLAMES[frame6(11,1)%3],fx+3,fy);light(fx,fy-4,90,'fire');steam(fx,fy-26,3,20);}
 if(fire==='pot'){const[fx,fy]=at(.5,.5);blitS(EMBERS[Math.floor(uiT*6)%4],fx,fy+2);blitS(FIREF[frame6(12)],fx,fy+4);blitS(o.s,x,y);
   for(let k=0;k<5;k++){const q=(uiT*.9+k*.23)%1;blitS(BUBBLE[q*4|0],fx+((k*5)%13)-6,fy-18+(k%3)-1-(q*3|0));}steam(fx,fy-22,5,30);light(fx,fy-16,60,'green');}
 if(o.n==='candelabra'){const[cx,cy]=scr(o.u+.2,o.v+.2,o.z+14);light(cx,cy,56,'warm',o.u);}
 if(o.candle){const[cx,cy]=scr(o.u+o.candle[0],o.v+o.candle[1],o.z+15);candleAt(cx,cy,o.u*3+o.v);}}
function isoRoom(b){
 const i=b.i,R=roomFor(i),h=hero_,house=R.svc===undefined;ROX=R.ox;ROY=R.oy;
 F.d.set(R.shell);lights=[];
 for(const cells of R.tap)for(const[x,y,c,j]of cells){const o=Math.round(Math.sin(uiT*1.6-j*.14+i)*j/36*2);px_(x+o,y,c);}
 for(const e of R.shafts)light(ROX+(e.u-e.v)*16+(e.right?13:-13),ROY+(e.u+e.v)*8+6-40-e.z,56,'cool');
 for(const[x,y]of R.sconce){blitS(SCONCE,x,y);blitS(FLAMES[frame6(10,x)%3],x,y-7);light(x,y-9,46,'warm',x);}
 if(!R.sconce.length&&!R.items.some(o=>FIRES[o.n]))light(...scr(R.nu/2,R.nv/2,30),110,'warm',i);
 const parts=R.items.map(o=>({...o,draw:()=>drawFurniture(o)}));
 const who=(x,y,fn)=>parts.push({u:x-.2,v:y-.2,w:.4,d:.4,draw:fn});
 if(!house&&R.keeper)who(R.keeper[0],R.keeper[1],()=>person(npcLook(i+2),...scr(R.keeper[0],R.keeper[1],R.keeper[2]),0,false,i%9));
 for(const[x,y,dir,n]of R.patrons||[])who(x,y,()=>person(npcLook(i+5+n),...scr(x,y,roomHeight(R,x,y)),dir,false,n));
 who(h.x,h.y,()=>person(look,...scr(h.x,h.y,roomHeight(R,h.x,h.y)),h.d,h.moving));
 isoSort(parts).forEach(p=>p.draw());
 for(let k=0;k<18;k++){const q=(uiT*.03+k*.137)%1;px_(240-90+(k*53)%180+Math.sin(uiT*.5+k)*6,ROY+120-q*110,M_WARM[0]);}
 /* everything above is lit; the interface below goes on a separate unlit layer */
 roomScene=F.d.slice();F.d.fill(CLEAR);
 scrap(126,2,228,30,5);mid(R.name,240,7,C.r0);mid(SECT[b.s][0],240,20,C.b0);
 button('exit','LEAVE',398,244,74,leave,20);contextButton(316,246,72);const v=SERVICE[R.svc];if(v)button('serve',v[0],170,246,140,v[1],20);
 scrap(6,244,90,18,4);art('coin',10,245);text(''+P_gold(),30,250,C.b0);if(noteT>0){scrap(120,34,240,16,6);mid(note,240,39,C.r0);}
}
