/* antique ink chart: an original engraved-style drawing of our own land */
let INK_MAP=null;
const waterT=t=>t===4;
function inkAt(k){const g=city_.g,t=g[k],b=city_.own[k];
  if(waterT(t))return (k/N|0)%4===0&&(k%N+(k/N|0))%9<4?C.pa3:C.pa1;
  if(!waterT(t)&&(waterT(g[k-1])||waterT(g[k+1])||waterT(g[k-N])||waterT(g[k+N])))return C.b0;
  if(b>=0)return city_.own[k-1]!==b||city_.own[k+1]!==b||city_.own[k-N]!==b||city_.own[k+N]!==b?C.b0:C.pa3;
  if(t===7||t===1)return C.pa3;if(city_.tr[k])return C.pa4;if(t===8)return hs(k%N,k/N|0)%4?C.pa2:C.b1;
  return hs(k%N,k/N|0)%37?C.pa0:C.pa2;}
function inkMap(){
  const M=layer(400,184,C.pa0),R=(x,y,w,h,c)=>M.rect(x,y,w,h,c),P=(x,y,c)=>M.set(x,y,c),L=(a,b,c,d,e)=>M.line(a,b,c,d,e);
  const E=(x,y)=>EL[y*400+x],wet=(x,y)=>x<0||y<0||x>399||y>183||E(x,y)<.47;
  const dist=(x,y)=>{for(let r=1;r<8;r++)if(!wet(x-r,y)||!wet(x+r,y)||!wet(x,y-r)||!wet(x,y+r))return r;return 9;};
  for(let y=0;y<184;y++)for(let x=0;x<400;x++){
    if(wet(x,y)){const d=dist(x,y);P(x,y,d===3||d===6?C.pa3:(y+Math.round(Math.sin(x/4)))%5===0&&hs(x>>3,y)%3?C.pa2:C.pa1);}
    else P(x,y,wet(x-1,y)||wet(x+1,y)||wet(x,y-1)||wet(x,y+1)?C.b0:hs(x,y)%23===0?C.pa3:C.pa0);}
  const clear=(x,y)=>!CITIES.some(c=>Math.abs(x-c[1])<24&&Math.abs(y-c[2])<20);
  const peaks=[[186,50,9],[200,56,12],[216,52,10],[228,60,7],[192,64,7],[104,78,8],[118,84,10],[132,80,6],[262,74,9],[276,82,11],[290,76,7],[70,48,7],[322,92,6],[176,44,6]];
  for(const[x,y,n]of peaks){for(let i=0;i<n;i++){R(x-i,y-n+i,i*2+1,1,C.pa0);P(x-i,y-n+i,C.b0);P(x+i,y-n+i,C.b0);for(let j=1;j<i;j+=2)if(i>2)P(x+j,y-n+i,C.b1);}R(x-n,y,n*2+1,1,C.pa4);}
  for(let y=16;y<170;y+=9)for(let x=12;x<388;x+=10){const X=x+hs(x,y)%4,Y=y+hs(y,x)%3;
    if(wet(X-4,Y)||wet(X+4,Y)||E(X,Y)<.54||!clear(X,Y)||hs(x>>5,y>>5)%5>1||peaks.some(([a,b,n])=>Math.abs(X-a)<n+4&&Y>b-n-4&&Y<b+6))continue;
    if(SN[Y*400+X])for(let i=0;i<7;i++)R(X-(i>>1),Y-6+i,(i>>1)*2+1,1,i%2?C.b1:C.b0);else{M.disc(X,Y-3,3,C.b1);P(X-1,Y-4,C.pa1);P(X,Y-5,C.pa1);}P(X,Y+1,C.b0);}
  const ship=(x,y)=>{R(x-9,y,19,2,C.b0);R(x-6,y+2,13,2,C.b1);P(x-10,y-1,C.b0);P(x+10,y-1,C.b0);R(x,y-14,1,14,C.b0);
    for(let i=0;i<8;i++){R(x+1,y-12+i,2+(i>>1),1,i%3?C.pa0:C.b1);R(x-2-(i>>1),y-10+i,1+(i>>1),1,i%3?C.pa0:C.b1);}R(x+1,y-14,4,2,C.b0);R(x-12,y+5,25,1,C.pa4);};
  const serpent=(x,y)=>{for(const[o,r]of[[0,7],[17,6],[32,4]])for(let a=3.14;a<6.29;a+=.08){R(x+o+Math.round(Math.cos(a)*r),y+Math.round(Math.sin(a)*r),2,2,C.b0);P(x+o+Math.round(Math.cos(a)*(r-3)),y+Math.round(Math.sin(a)*(r-3)),C.b1);}
    R(x-10,y-10,5,11,C.b0);R(x-16,y-12,9,5,C.b0);P(x-13,y-11,C.pa0);R(x-16,y-6,5,1,C.b0);R(x-12,y+2,52,1,C.pa4);};
  const rose=(x,y,r)=>{for(let a=0;a<6.28;a+=.03){P(Math.round(x+Math.cos(a)*r*.75),Math.round(y+Math.sin(a)*r*.75),C.b0);P(Math.round(x+Math.cos(a)*r*.55),Math.round(y+Math.sin(a)*r*.55),C.pa4);}
    for(let i=0;i<16;i++){const a=i*.3927,n=i%4===0?r+5:i%2?r*.55:r*.85;L(x,y,Math.round(x+Math.sin(a)*n),Math.round(y-Math.cos(a)*n),i%2?C.pa4:C.b0);L(x+1,y,Math.round(x+Math.sin(a)*n),Math.round(y-Math.cos(a)*n),i%4?C.pa3:C.b0);}M.disc(x,y,3,C.b0);M.disc(x,y,1,C.pa0);};
  /* sea art goes in the four most open patches of water */
  const spots=[];for(let y=30;y<160;y+=6)for(let x=34;x<370;x+=6){let n=0;for(let j=-18;j<=18;j+=6)for(let i=-28;i<=28;i+=7)if(wet(x+i,y+j)&&clear(x+i,y+j))n++;spots.push([n,x,y]);}
  const used=[];for(const[,x,y]of spots.sort((a,b)=>b[0]-a[0])){if(used.length>3)break;if(used.every(([a,b])=>Math.hypot(a-x,b-y)>70))used.push([x,y]);}
  used.forEach(([x,y],i)=>[()=>rose(x,y,19),()=>serpent(x-14,y+4),()=>ship(x,y+4),()=>ship(x,y+4)][i]());
  for(let i=0;i<400;i++)for(const y of[0,1,182,183,4,179])P(i,y,y===1||y===182?C.pa3:C.b0);
  for(let i=0;i<184;i++)for(const x of[0,1,398,399,4,395])P(x,i,x===1||x===398?C.pa3:C.b0);
  for(const[x,y,sx,sy]of[[0,0,1,1],[399,0,-1,1],[0,183,1,-1],[399,183,-1,-1]]){for(let i=0;i<22;i++)for(let j=0;j<22-i;j++)P(x+i*sx,y+j*sy,(i+j)%5<2?C.pa1:C.b0);M.disc(x+6*sx,y+6*sy,3,C.pa0);M.disc(x+6*sx,y+6*sy,1,C.b0);}
  return M;}
worldMap=function(){
  if(!MAP)MAP=makeMap();if(!INK_MAP)INK_MAP=inkMap();
  F.rect(37,39,406,190,C.b0);F.rect(38,40,404,188,C.pa3);
  for(let y=0;y<184;y++)for(let x=0;x<400;x++)F.d[(y+42)*W+x+40]=INK_MAP.get(x,y);
  CITIES.forEach(([n,x,y,big])=>{const X0=x+40,Y0=y+42;F.rect(X0-6,Y0-4,13,8,C.b0);F.rect(X0-5,Y0-3,11,6,C.pa0);for(const d of[-5,0,4]){F.rect(X0+d,Y0-8,2,5,C.b0);F.rect(X0+d,Y0-9,1,1,C.r0);}F.rect(X0-1,Y0,3,4,C.b0);
    const w=textW(n)+6,X=X0-(w>>1),Y=Y0+(big?9:6);F.rect(X,Y,w,11,C.b0);F.rect(X+1,Y+1,w-2,9,C.pa0);text(n,X+3,Y+2,C.b0);});
  const b=Math.round(Math.sin(uiT*5)*2);for(let i=0;i<6;i++)F.rect(131+i,146+b+i,11-i*2,1,i?C.r1:C.b0);
};
