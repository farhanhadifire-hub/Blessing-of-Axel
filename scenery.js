'use strict';
/* ---------- sky ---------- */
const SUN={x:196,y:62};
const sky=layer(W,H,C.s8);
(function(){
  const ramp=['s0','s1','s2','s3','s4','s5','s6','s7','s8'].map(n=>C[n]);
  for(let y=0;y<180;y++)for(let x=0;x<W;x++){
    let v=Math.min(8,Math.pow(y/150,1.15)*8);
    const dx=x-SUN.x,dy=(y-SUN.y)*1.3,d=Math.hypot(dx,dy);
    v+=Math.max(0,1-d/110)*2.6;
    v=Math.min(8,v);
    const b=Math.floor(v),f=v-b;
    sky.set(x,y,ramp[Math.min(8,b+(f>.25+dith(x,y)*.5?1:0))]);
  }
  sky.disc(SUN.x,SUN.y,13,C.s8);sky.disc(SUN.x,SUN.y,10,C.c0);
})();
const stars=Array.from({length:45},()=>({x:ri(0,W-1),y:ri(2,42),p:rr(0,6.3),s:rr(.6,1.8)}));
function drawSky(t){
  F.d.set(sky.d);
  for(const s of stars){const v=Math.sin(t*s.s+s.p);if(v>.3){F.set(s.x,s.y,v>.85?C.c0:C.s3);
    if(v>.96){F.set(s.x-1,s.y,C.s3);F.set(s.x+1,s.y,C.s3);F.set(s.x,s.y-1,C.s3);F.set(s.x,s.y+1,C.s3);}}}
  /* slow sun rays */
  for(let k=0;k<9;k++){const a=k*.698+t*.03;for(let r=17;r<46;r+=1){const x=Math.round(SUN.x+Math.cos(a)*r),y=Math.round(SUN.y+Math.sin(a)*r);
    if(dith(x,y)<.42*(1-r/46))F.set(x,y,C.s8);}}
}

/* ---------- clouds: rounded puffs, lit from the sun side, shaded below ---------- */
function makeCloud(w,h,tone){
  const cl=layer(w,h);
  const base=h-5, puffs=[];
  const n=Math.round(w/11)+3;
  for(let i=0;i<n;i++){const u=(i+.5)/n, arch=Math.sin(u*Math.PI);
    const r=Math.max(4,h*(.14+.24*arch)*rr(.75,1.15));
    puffs.push({x:Math.max(r+1,Math.min(w-r-2,u*w+rr(-5,5))),y:base-r*rr(.45,1)-arch*h*.14*rnd(),r});}
  puffs.sort((a,b)=>a.y-b.y);
  const R=tone;
  for(const p of puffs){
    for(let y=Math.floor(p.y-p.r);y<=p.y+p.r;y++)for(let x=Math.floor(p.x-p.r);x<=p.x+p.r;x++){
      const nx=(x-p.x)/p.r,ny=(y-p.y)/p.r,d=nx*nx+ny*ny;
      if(d>1||y>base)continue;
      let light=-.45*nx-.8*ny+.25-Math.max(0,(y-(base-h*.28))/(h*.28))*.9;
      light+=(dith(x,y)-.5)*.28;
      let c=light>.72?R[0]:light>.22?R[1]:light>-.3?R[2]:R[3];
      if(d>.8&&ny>-.2&&cl.get(x,y)!==CLEAR)continue;
      cl.set(x,y,c);
    }
  }
  /* wispy dreamy tails */
  for(let k=0;k<9;k++){const y=base+ri(-3,4),x0=ri(-6,w-20),len=ri(10,34);
    for(let x=x0;x<x0+len;x++)if(dith(x,y)<.8*Math.sin((x-x0)/len*Math.PI))cl.set(x,y,y>base?R[3]:R[2]);}
  return cl;
}
const CLOUDS=[];
(function(){
  const far=[C.c1,C.c2,C.s4,C.s3], mid=[C.c0,C.c1,C.c2,C.c3], near=[C.c0,C.c1,C.c2,C.c3];
  const add=(n,wMin,wMax,hr,yMin,yMax,sp,tone)=>{for(let i=0;i<n;i++){const w=ri(wMin,wMax);
    CLOUDS.push({img:makeCloud(w,Math.round(w*hr),tone),x:(i+rr(0,.6))*(W+160)/n,y:ri(yMin,yMax),sp,p:rr(0,6)});}};
  add(7,34,62,.34,78,118,1.6,far);
  add(4,70,104,.40,34,70,3.4,mid);
  add(3,112,150,.38,2,26,5.6,near);
})();
function drawClouds(t){
  for(const c of CLOUDS){
    const span=W+180, x=mod(c.x+t*c.sp*(typeof SET==='object'?[.4,1,3][SET.clouds]:1),span)-160;
    blit(c.img,x,c.y+Math.sin(t*.25+c.p)*1.6);
  }
}

/* ---------- distant mountains and the city ---------- */
const far=layer(W,190), city=layer(W,190);
const windows=[], flags=[], chimneys=[];
(function(){
  /* two mountain ridges */
  function ridge(base,amp,col,snow,f){for(let x=0;x<W;x++){
    const tri=v=>Math.abs(mod(v,2)-1);
    const y=Math.round(base-amp*(.6*tri(x/f+.3)+.3*tri(x/(f*.41)+1.1)+.1*tri(x/9)));
    for(let j=y;j<190;j++)far.set(x,j,col);
    if(y<base-amp*.62)for(let j=y;j<y+5+((x*7)%4);j++)if(j<base-amp*.55||dith(x,j)<.4)far.set(x,j,snow);
  }}
  ridge(146,62,C.s4,C.c1,96);
  ridge(160,42,C.m1,C.s4,67);

  /* crag the city stands on */
  const top=x=>{ if(x<178)return 190;
    if(x<205)return 160-(x-178)*.9; if(x<245)return 136-(x-205)*.35;
    if(x<300)return 122-(x-245)*.45; if(x<390)return 97;
    if(x<430)return 97+(x-390)*.9; return 133+(x-430)*.5; };
  for(let x=178;x<W;x++){const y0=Math.round(top(x)+((x*13)%5)*.6);
    for(let y=y0;y<190;y++){
      const k=Math.sin(x*.21+Math.sin(y*.13)*2.2)+Math.sin(x*.057-y*.09);
      let c=k>.5?C.w1:k>-.6?C.w0:C.m0;
      if(y<y0+3)c=k>0?C.g3:C.g2;
      city.set(x,y,c);
    }}

  /* little forest along the foot of the crag */
  for(let i=0;i<330;i++){const x=ri(180,W+2),y=Math.round(rr(Math.max(top(x)+5,151),173)),r=rr(1.6,3.6);
    if(Math.abs(x-270)<6||Math.abs(x-448)<5)continue;
    city.disc(x,y,r,C.g0);city.disc(x-1,y-1,r*.75,C.g2);city.disc(x-1,y-2,r*.35,rnd()<.5?C.g3:C.g4);}

  /* building blocks, lit on the sun side (left) */
  function wall(x,y,w,h){city.rect(x,y,w,h,C.w2);city.rect(x,y,Math.max(1,w*.28),h,C.w3);
    city.rect(x+w-Math.max(1,w*.25),y,Math.max(1,w*.25),h,C.w1);
    for(let j=y+3;j<y+h;j+=4)for(let i=x+((j>>2)&1)*3;i<x+w;i+=6)if(city.get(i,j)===C.w2)city.set(i,j,C.w1);}
  function cone(cx,y,half,h,a,b){for(let j=0;j<h;j++){const r=Math.max(0,Math.round(half*(j+1)/h));
      for(let i=-r;i<=r;i++)city.set(cx+i,y-h+j,i<0?b:a);
      city.set(cx+r,y-h+j,C.b0);}
    city.line(cx,y-h-3,cx,y-h,C.ink);}
  function win(x,y,h=2){city.rect(x,y,1,h,C.b0);if(rnd()<.62)windows.push({x,y,h,p:rr(0,99),s:rr(.08,.35)});}
  function gable(x,base,w,h,roof){wall(x,base-h,w,h);
    const rh=Math.round(w*.55);
    for(let j=0;j<rh;j++){const inset=Math.round((rh-1-j)*(w/2)/rh);
      for(let i=x+inset-1;i<=x+w-inset;i++)city.set(i,base-h-rh+j,i<x+w/2?roof[1]:roof[0]);}
    city.line(x-1,base-h,x+w,base-h,C.b0);
    for(let i=x+2;i<x+w-1;i+=3)win(i,base-h+3);
    if(rnd()<.14)chimneys.push({x:x+w-2,y:base-h-rh+2,p:rr(0,9)}),city.rect(x+w-3,base-h-rh+1,2,5,C.w0);
  }
  function tower(cx,base,w,h,roof,ch,flag){const x=cx-(w>>1);wall(x,base-h,w,h);
    city.rect(x-1,base-h,w+2,3,C.w3);city.line(x-1,base-h+3,x+w,base-h+3,C.w0);
    cone(cx,base-h,(w>>1)+2,ch,roof[0],roof[1]);
    for(let y=base-h+7;y<base-5;y+=9){win(cx-1,y,3);if(w>9)win(cx+2,y,3);}
    if(flag)flags.push({x:cx,y:base-h-ch-9,c:pick([C.r1,C.y0,C.t1]),p:rr(0,6)}),city.line(cx,base-h-ch-9,cx,base-h-ch,C.ink);
  }
  const RED=[C.r0,C.r1], TEAL=[C.t0,C.t1], roof=()=>rnd()<.7?RED:TEAL;
  function rampart(x0,x1,base,h){wall(x0,base-h,x1-x0,h);
    for(let x=x0;x<x1;x+=5)city.rect(x,base-h-3,3,3,C.w3);
    city.line(x0,base-h+1,x1,base-h+1,C.w0);
    for(let x=x0+8;x<x1-5;x+=13)win(x,base-h+5,3);
    for(let x=x0;x<=x1;x+=38)tower(x,base,9,h+11,roof(),12,rnd()<.6);}
  function houses(x0,x1,base,jit){let x=x0;while(x<x1-8){const w=ri(8,14);gable(x,base+ri(-jit,jit),Math.min(w,x1-x),ri(8,15),roof());x+=w+ri(-2,1);}}

  /* castle, back to front */
  tower(352,98,20,66,TEAL,30,true);
  tower(329,98,11,48,RED,21,true);
  tower(377,98,11,54,RED,23,true);
  tower(309,100,9,31,TEAL,16,false);
  tower(397,100,9,36,TEAL,17,true);
  wall(316,70,76,30);
  for(let x=316;x<392;x+=6)city.rect(x,67,3,3,C.w3);
  gable(337,84,30,14,TEAL);
  for(let x=321;x<390;x+=8){win(x,75,4);win(x,88,4);}
  /* great arched gate of the keep */
  city.disc(354,92,6,C.b0);city.rect(348,92,13,9,C.b0);city.disc(354,93,4,C.b2);city.rect(350,93,9,8,C.b2);
  tower(285,112,10,30,RED,15,true);
  tower(422,122,10,44,RED,18,true);
  houses(262,420,108,3);
  houses(256,424,116,2);
  rampart(250,430,130,13);
  houses(216,300,134,2); houses(322,430,138,3); houses(422,474,152,3);
  tower(232,138,11,40,TEAL,19,true);
  tower(456,154,12,48,TEAL,20,true);
  houses(208,292,146,2); houses(330,442,150,2);
  rampart(196,292,162,13);
  rampart(330,474,166,13);
  /* gate, road and arched bridge over the falls */
  wall(292,140,38,26);tower(294,166,11,34,RED,15,true);tower(328,166,11,34,RED,15,true);
  city.disc(311,155,6,C.ink);city.rect(305,155,13,11,C.ink);
  for(let x=308;x<316;x+=3)city.line(x,150,x,164,C.b2);
  wall(292,166,38,8);
  for(let x=298;x<326;x+=12){city.disc(x+1,176,4,C.ink);}
})();
const FALLS=[{x:267,y:162,w:7},{x:446,y:166,w:5}];

function drawCity(t){
  blit(far,0,0);
  /* airship behind the castle */
  const ax=mod(262+t*4,W+120)-60, ay=46+Math.sin(t*.6)*3;
  for(let y=-7;y<=7;y++)for(let x=-18;x<=18;x++)if(x*x/324+y*y/49<=1)F.set(ax+x,ay+y,y<-2?C.w3:mod(x,9)===0?C.r0:y>3?C.w1:C.r1);
  F.line(ax-8,ay+7,ax-6,ay+11,C.ink);F.line(ax+8,ay+7,ax+6,ay+11,C.ink);
  F.rect(Math.round(ax)-7,Math.round(ay)+11,15,4,C.b2);F.rect(Math.round(ax)-7,Math.round(ay)+11,15,1,C.b3);
  const fan=Math.floor(t*14)%2;F.line(ax-20,ay-(fan?4:1),ax-20,ay+(fan?4:1),C.b0);
  blit(city,0,0);
  /* windows glow and flicker */
  for(const w of windows){const v=Math.sin(t*w.s+w.p);if(v>-.55){const c=Math.sin(t*7+w.p*3)>.8?C.y0:C.y1;F.rect(w.x,w.y,1,w.h,c);}}
  /* crystal above the great tower */
  const gy=Math.round(-1+Math.sin(t*1.4)*2)+0, cy=Math.max(5,32-30+gy);
  for(let r=1;r<=9;r++){const n=r*7;for(let i=0;i<n;i++){const a=i/n*6.283,x=Math.round(352+Math.cos(a)*r),y=Math.round(cy+Math.sin(a)*r);
      if(dith(x,y)<.3*(1-r/10)*(1+Math.sin(t*2)*.6))F.set(x,y,C.s8);}}
  for(let j=-4;j<=4;j++){const r=2-Math.floor(Math.abs(j)/2);for(let i=-r;i<=r;i++)F.set(352+i,cy+j,i<0?C.c0:i===0?C.y1:C.t1);}
  /* banners */
  for(const f of flags)for(let i=1;i<=9;i++){const dy=Math.round(Math.sin(t*5-i*.8+f.p)*(i/6));
    const h=i<6?4:i<8?3:2;for(let j=0;j<h;j++)F.set(f.x+i,f.y+j+dy,j===h-1?C.r0:f.c);}
  /* chimney smoke */
  for(const s of chimneys)for(let k=0;k<6;k++){const u=mod(t*.22+k/6+s.p,1),x=s.x+u*u*16+Math.sin(u*9+s.p)*1.5,y=s.y-u*24,r=.8+u*2.6;
    for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const px=Math.round(x+i),py=Math.round(y+j);if(i*i+j*j<=r*r&&dith(px,py)>u)F.set(px,py,j<0?C.c1:C.s4);}}
  /* river at the foot of the crag, mirroring the city lights */
  for(let y=174;y<190;y++)for(let x=206;x<W;x++){
    if(x<224&&dith(x,y)>(x-206)/18)continue;
    const v=Math.sin(x*.31+y*1.9+t*2.2)+Math.sin(x*.11-y*.8-t*1.3);
    F.set(x,y,y===174?C.s4:v>1.35?C.c1:v>.6?C.t1:v>-.9?C.t0:C.s1);}
  for(const w of windows)if(w.y>150&&Math.sin(t*3+w.p)>0)F.set(w.x+Math.round(Math.sin(t*4+w.p)),174+mod(w.x,4),C.y0);
  /* bridge */
  for(let y=166;y<190;y++)for(let x=297;x<326;x++){
    const ax=mod(x-297,10)-5;if(y>175&&ax*ax+(y-180)*(y-180)*.8<13)continue;
    F.set(x,y,y<169?C.w3:x<304?C.w3:x>319?C.w1:C.w2);
    if(y===169||(y>169&&(y%3===0)&&(x+y)%7<2))F.set(x,y,C.w0);}
  /* waterfalls */
  for(const w of FALLS){for(let x=0;x<w.w;x++)for(let y=w.y;y<176;y++){
      const v=mod(y-t*34+((x*17)%11)*3,11);F.set(w.x+x,y,v<3?C.c0:v<6?C.s4:C.t1);}
    for(let i=0;i<22;i++){const u=mod(t*.9+i*.137,1);F.set(w.x+w.w/2+Math.sin(i*5.1)*(3+u*8),176-Math.sin(u*3.14)*6,C.c0);}}
  /* birds */
  for(let i=0;i<9;i++){const x=Math.round(mod(i*13+(i%3)*30+t*(11+(i%3)),W+60)-30),y=Math.round(52+(i*17)%38+Math.sin(t*.8+i)*5);
    const up=Math.sin(t*9+i*1.7)>0;F.set(x,y,C.ink);F.set(x-1,y+(up?-1:0),C.ink);F.set(x+1,y+(up?-1:0),C.ink);F.set(x-2,y+(up?-1:1),C.ink);F.set(x+2,y+(up?-1:1),C.ink);}
}

/* ---------- cloud shade sliding over city and meadow ---------- */
function drawCloudShade(t,y0,y1){
  for(let k=0;k<3;k++){
    const cx=mod(k*230+t*7,W+260)-130, cy=[176,128,226][k], rx=[76,60,100][k], ry=[24,26,30][k];
    for(let y=Math.max(y0,cy-ry);y<Math.min(y1,cy+ry);y++)for(let x=Math.max(0,Math.floor(cx-rx));x<Math.min(W,cx+rx);x++){
      const d=((x-cx)/rx)**2+((y-cy)/ry)**2+Math.sin(x*.11+k)*.12+Math.sin(y*.3+x*.05)*.1;
      if(d<.72||(d<1&&dith(x,y)<(1-d)*3.5)){const c=F.d[y*W+x];
        if(y>=148||(city.d[y*W+x]!==CLEAR&&c!==C.y1&&c!==C.y0))shadeAt(x,y);}
    }
  }
}

/* ---------- meadow ---------- */
function wind(x,t){
  const gust=Math.pow(Math.max(0,Math.sin(x*.017-t*1.25)),3);
  return (typeof SET==='object'?[.35,1,2][SET.wind]:1)*(.22*Math.sin(t*1.9+x*.045)+.95*gust+.12*Math.sin(t*4.3+x*.21));
}
const hill=x=>{const u=Math.max(0,Math.min(1,(x-170)/70));return 160+Math.sin(x*.016+1)*7+Math.sin(x*.043)*3+u*u*(3-2*u)*17;};
const ground=layer(W,H), blades=[], flowers=[];
(function(){
  for(let x=0;x<W;x++){const h0=Math.round(hill(x));
    for(let y=h0;y<H;y++){
      const u=(y-150)/120, n=Math.sin(x*.05+y*.11)+Math.sin(x*.021-y*.17);
      let v=3.9-u*3.2+n*.45+(dith(x,y)-.5)*.8;
      ground.set(x,y,[C.g0,C.g1,C.g2,C.g3,C.g4,C.g5][Math.max(0,Math.min(5,Math.round(v)))]);
    }
    ground.set(x,h0,C.g5);
  }
  /* winding path towards the city gate */
  for(let y=Math.round(hill(311))-1;y<H;y++){const u=(y-164)/106,cx=311-u*70+Math.sin(u*5)*34*u,hw=1.5+u*u*24+u*5;
    for(let x=Math.floor(cx-hw);x<=cx+hw;x++){const e=Math.abs(x-cx)/hw;if(e>.75&&dith(x,y)<(e-.75)*4)continue;
      ground.set(x,y,(x*7+y*13)%23<3?C.b2:e>.7?C.b2:C.b3);}}
  /* blades: every one has its own height, colour, stiffness and beat */
  for(let i=0;i<6200;i++){
    const u=Math.pow(rnd(),.85), x=rnd()*W; let y=Math.round(hill(x)+2+u*(H+8-hill(x)));
    const onPath=y<H&&(ground.get(Math.round(x),y)===C.b3||ground.get(Math.round(x),y)===C.b2);
    if(onPath)continue;
    const depth=(y-150)/120, h=Math.max(2,Math.round((2+depth*depth*13+depth*4)*rr(.65,1.35)));
    const tone=Math.floor(Math.max(0,Math.min(2,(Math.sin(x*.03+y*.06)+1)*1.1+rr(-.6,.6))));
    const cols=depth>.8?[[C.g0,C.g1,C.g2],[C.g1,C.g2,C.g3],[C.g1,C.g3,C.g4]][tone]
                       :[[C.g1,C.g3,C.g4],[C.g2,C.g4,C.g5],[C.g3,C.g5,C.g6]][tone];
    blades.push({x,y,h,cols,p:rr(0,6.28),s:rr(.65,1.25),lean:rr(-.22,.22)});
  }
  blades.sort((a,b)=>a.y-b.y);
  for(let i=0;i<230;i++){const x=rnd()*W,y=Math.round(rr(hill(x)+6,H-3)),d=(y-150)/120;
    flowers.push({x,y,h:Math.round(3+d*11),c:pick([C.c0,C.pk,C.y1,C.c0,C.s4]),big:d>.45,p:rr(0,6.28)});}
  flowers.sort((a,b)=>a.y-b.y);
})();
function drawBlade(b,t){
  const bend=(wind(b.x+b.y*.6,t)*b.s+b.lean+.12*Math.sin(t*3.1*b.s+b.p))*b.h*.55;
  const d=F.d, n=b.h;
  for(let k=0;k<n;k++){
    const u=(k+1)/n, x=Math.round(b.x+bend*u*u), y=b.y-k+Math.round(Math.max(0,u*u*bend*bend/(n*3)));
    if(x<0||x>=W||y<0||y>=H)continue;
    const c=u<.34?b.cols[0]:u<.76?b.cols[1]:b.cols[2];
    d[y*W+x]=c;
    if(n>11&&u<.45&&x+1<W)d[y*W+x+1]=b.cols[0];
  }
  if(bend>n*.55&&n>4)F.set(b.x+bend,b.y-n+1+bend*bend/(n*3),C.g6);
}
function drawMeadow(t){
  blit(ground,0,0);
  let f=0;
  const flower=fl=>{const bend=wind(fl.x+fl.y*.6,t)*fl.h*.35+Math.sin(t*2+fl.p)*.8,x=Math.round(fl.x+bend),y=fl.y-fl.h;
    F.line(fl.x,fl.y,x,y,C.g1);F.set(x,y,fl.big?C.y0:fl.c);
    if(fl.big){F.set(x-1,y,fl.c);F.set(x+1,y,fl.c);F.set(x,y-1,fl.c);F.set(x,y+1,fl.c);}};
  for(const b of blades){
    while(f<flowers.length&&flowers[f].y<b.y)flower(flowers[f++]);
    drawBlade(b,t);
  }
  while(f<flowers.length)flower(flowers[f++]);
}

/* ---------- tree ---------- */
const trunk=layer(W,H), clumps=[];
(function(){
  function limb(pts){for(let i=0;i<pts.length-1;i++){const[x0,y0,r0]=pts[i],[x1,y1,r1]=pts[i+1],n=Math.ceil(Math.hypot(x1-x0,y1-y0));
    for(let k=0;k<=n;k++){const u=k/n,cx=x0+(x1-x0)*u,cy=y0+(y1-y0)*u,r=r0+(r1-r0)*u;
      for(let x=Math.floor(cx-r);x<=cx+r;x++){const e=(x-cx)/(r||1),yy=Math.round(cy);
        let c=e>.55?C.b3:e>0?C.b2:e>-.6?C.b1:C.b0;
        if(Math.sin(x*1.9+Math.sin(yy*.17)*3)>.72)c=SHADE[c];
        trunk.set(x,yy,c);}}}}
  limb([[66,246,17],[68,228,12],[66,190,10],[70,155,9],[68,120,7],[72,82,4],[74,55,2]]);
  limb([[62,236,8],[42,248,4],[24,252,1]]); limb([[72,236,8],[92,247,4],[112,249,1]]); limb([[66,238,7],[62,254,2]]);
  limb([[68,160,7],[46,132,4],[26,112,3],[8,104,1]]);
  limb([[70,148,6],[96,124,4],[118,112,3],[142,98,1]]);
  limb([[69,118,5],[48,94,3],[34,70,1]]);
  limb([[70,108,5],[94,82,3],[112,60,1]]);
  /* clumps of leaves */
  const blobs=[[72,50,52,36],[32,80,38,30],[112,74,42,32],[72,88,48,30],[14,108,26,20],[136,100,30,22],[46,44,34,26],[102,42,34,26],[74,24,32,20],[40,112,24,14],[108,112,24,14]];
  for(const[bx,by,rx,ry]of blobs){const n=Math.round(rx*ry/95)+3;
    for(let i=0;i<n;i++){const a=rr(0,6.28),q=Math.sqrt(rnd());clumps.push({x:bx+Math.cos(a)*rx*q*.85,y:by+Math.sin(a)*ry*q*.85,r:rr(7,11),p:rr(0,6.28)});}}
  clumps.sort((a,b)=>(b.y-b.x*.6)-(a.y-a.x*.6)); /* shaded ones first, sunlit ones on top */
  for(const cl of clumps){
    const lit=Math.max(0,Math.min(1,.5+(cl.x-72)/190-(cl.y-72)/90));
    cl.leaves=[];
    for(let i=0;i<34;i++){const a=rr(0,6.28),q=Math.sqrt(rnd()),dx=Math.cos(a)*cl.r*q*1.15,dy=Math.sin(a)*cl.r*q*.85;
      const v=lit*3.4+(dx-dy*1.6)/cl.r*1.1+rr(-.6,.8);
      cl.leaves.push({dx,dy,i:Math.max(0,Math.min(5,Math.round(v+.6))),p:rr(0,6.28),o:rnd()<.5});}
    cl.leaves.sort((a,b)=>a.i-b.i);
    cl.back=lit>.6?C.g2:lit>.3?C.g1:C.g0;
  }
})();
const RAMP=[C.g0,C.g1,C.g2,C.g3,C.g4,C.g5,C.g6];
function drawTreeShadow(t){
  const sway=wind(90,t)*3;
  const blot=(cx,cy,rx,ry,holes)=>{for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){
    const d=((x-cx)/rx)**2+((y-cy)/ry)**2+Math.sin(x*.23+y*.5)*.14;
    if(d>1||(d>.75&&dith(x,y)>(1-d)*4))continue;
    if(holes&&Math.sin((x-sway)*.33+y*.21)+Math.sin((x-sway)*.13-y*.6)>1.25)continue;
    shadeAt(x,y);if(d<.7||dith(x,y)<.5)shadeAt(x,y);}};
  blot(146+sway*.6,252,98,17,true);
  blot(72,247,30,7,false);
}
function drawTree(t){
  blit(trunk,0,0);
  /* canopy shade on the upper trunk */
  for(let y=96;y<150;y++)for(let x=40;x<104;x++)if(trunk.d[y*W+x]!==CLEAR&&dith(x,y)<(150-y)/40)shadeAt(x,y);
  for(const cl of clumps){
    const w=wind(cl.x,t)+.25*Math.sin(t*1.7+cl.p);
    const ox=Math.round(w*2.2), oy=Math.round(Math.sin(t*2.1+cl.p)*.9);
    F.disc(Math.round(cl.x)+ox,Math.round(cl.y)+oy+2,cl.r*.6,cl.back);
    for(const l of cl.leaves){
      const fl=Math.sin(t*5.5+l.p+w*2);
      const x=Math.round(cl.x+l.dx+ox+(fl>.55?1:fl<-.75?-1:0)), y=Math.round(cl.y+l.dy+oy);
      const c=RAMP[l.i+(fl>.9&&l.i>2?1:0)];
      F.set(x,y,c);F.set(x+1,y,c);F.set(x+(l.o?1:0),y-1,c);F.set(x+(l.o?0:1),y+1,SHADE[c]);
    }
  }
}
function drawDrifters(t){
  for(let i=0;i<22;i++){ /* falling leaves */
    const u=mod(t*(.055+(i%5)*.008)+i*.618,1), sx=18+(i*47)%130;
    const x=Math.round(sx+u*u*120+Math.sin(u*19+i)*9), y=Math.round(84+(i*13)%40+u*(150-(i*7)%40));
    const turn=Math.sin(t*4+i)>0, c=[C.g5,C.g4,C.y0,C.g6][i%4];
    F.set(x,y,c);F.set(x+1,y+(turn?0:1),c);F.set(x+(turn?2:0),y+(turn?0:1),SHADE[c]);
  }
  for(let i=0;i<26;i++){ /* glowing motes */
    const x=Math.round(mod(i*97+t*(3+i%4)+Math.sin(t*.7+i)*14,W)), y=Math.round(178+(i*37)%80+Math.sin(t*1.1+i*2)*7);
    if(Math.sin(t*2+i*3)>-.2){F.set(x,y,C.s8);if(Math.sin(t*2+i*3)>.8){F.set(x+1,y,C.y1);F.set(x,y+1,C.y1);}}
  }
  for(let i=0;i<4;i++){ /* butterflies and their shadows */
    const x=Math.round(190+i*68+Math.sin(t*.5+i*2)*30+Math.sin(t*1.7+i)*8), y=Math.round(196+i*13+Math.sin(t*.9+i)*12+Math.sin(t*6+i)*2);
    const open=Math.sin(t*14+i)>0, c=i%2?C.pk:C.y1;
    shadeAt(x,y+16);shadeAt(x+1,y+16);shadeAt(x-1,y+16);
    F.set(x,y,C.ink);F.set(x,y+1,C.ink);
    for(const s of[-1,1]){F.set(x+s,y-(open?1:0),c);if(open){F.set(x+2*s,y-2,c);F.set(x+2*s,y-1,c);F.set(x+s,y+1,c);}}
  }
}


