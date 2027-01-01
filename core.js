'use strict';
addEventListener('error',e=>{let d=document.getElementById('err');if(!d){d=document.body.appendChild(document.createElement('pre'));d.id='err';d.style.cssText='position:fixed;left:0;top:0;right:0;margin:0;padding:8px;background:#400;color:#fff;font:12px monospace;white-space:pre-wrap;z-index:9';}d.textContent='GAME ERROR (send this): '+e.message+' @ line '+e.lineno+':'+e.colno;});
const W=480,H=270,CLEAR=255;

/* ---------- palette: every pixel on screen comes from this list ---------- */
const COL={}, PALETTE=[], SHADE=new Uint8Array(256);
function def(name,hex){COL[name]=PALETTE.length;PALETTE.push(hex);}
[['ink','#1a1c2c'],
 ['s0','#34407a'],['s1','#475a98'],['s2','#6474b0'],['s3','#8c88c0'],['s4','#b898c0'],['s5','#dca6ae'],['s6','#f4bca0'],['s7','#ffd8a2'],['s8','#fff0c4'],
 ['c0','#fff8e6'],['c1','#ffdcc6'],['c2','#e8aab8'],['c3','#b488b2'],
 ['m0','#6c6aa2'],['m1','#8a82b4'],
 ['w0','#5a4a76'],['w1','#8a719a'],['w2','#c79aa4'],['w3','#f2cca6'],
 ['r0','#7c3458'],['r1','#c25468'],['t0','#2c5a72'],['t1','#4a93a0'],
 ['y0','#ff9e4a'],['y1','#ffe27a'],
 ['g0','#142a30'],['g1','#1e473a'],['g2','#2f6a3e'],['g3','#4c8c3e'],['g4','#80ae44'],['g5','#bacc50'],['g6','#f0e27c'],
 ['b0','#3a2234'],['b1','#5e3842'],['b2','#8c5644'],['b3','#bc7a50'],
 ['pk','#ff7e92']].forEach(([n,h])=>def(n,h));
const tones=(p,l)=>l.map(([b,d],i)=>{def(p+i,b);def(p+'d'+i,d);return [p+i,p+'d'+i];});
const SKIN=tones('sk',[['#ffe0c4','#dfae92'],['#f5c49c','#c98e6e'],['#dba272','#a8704e'],['#b47a4e','#85533a'],['#8a5636','#613a28'],['#5c3826','#3d241c']]);
const HAIR=tones('hr',[['#2c2430','#15121c'],['#6b432c','#43281e'],['#a86b36','#754420'],['#f2d46a','#c09a3c'],['#d8582c','#99341e'],['#e8e8f0','#a8a8bc'],['#4a78c8','#2c4a88'],['#9a58b8','#623478']]);
const EYE=tones('ey',[['#6a3f24','#000000'],['#3a78d0','#000000'],['#3f9a54','#000000'],['#8a8e9a','#000000'],['#d89a24','#000000']]);
['#fdf0cc','#f0d9a4','#d9b678','#b48a52','#7d5a36'].forEach((h,i)=>def('pa'+i,h));
['#fff0e2','#ffdcc0','#f4c294','#d29a6c','#ac7650','#7c5038'].forEach((h,i)=>def('skh'+i,h));
['#a86c60','#8e5446','#6e4030','#52301f','#3c2017','#22120e'].forEach((h,i)=>def('skx'+i,h));
['#4c4258','#96643e','#d49454','#fff0a8','#f8904c','#ffffff','#80acf0','#c690e0'].forEach((h,i)=>def('hrh'+i,h));
def('white','#ffffff');
[['gob','#7cb648'],['gobd','#4e7e30'],['orc','#8a9a72'],['orcd','#5c6a4c'],['dem','#c8506a'],['demd','#8c2c4a']].forEach(([n,h])=>def(n,h));
['st1','#4a5470','st2','#8894b0','st3','#c8d2e4','gem','#3ee0d0'].forEach((v,i,a)=>{if(i%2===0)def(v,a[i+1]);});
['#8a7a66','#77764f','#66778a','#8e5f58','#b3a488','#7d7f86'].forEach((h,i)=>def('du'+i,h));
const SH={};
{const mix=(h,t,f)=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.substr(i,2),16)*(1-f)+parseInt(t.substr(i,2),16)*f).toString(16).padStart(2,'0')).join('');
'sk0 sk1 sk2 sk3 sk4 sk5 hr0 hr1 hr2 hr3 hr4 hr5 hr6 hr7 gob orc dem t0 t1 b0 b1 b2 b3 r0 r1 s0 s1 g1 g2 g3 g4 w0 w1 c0 c1 y1 y0 st1 st2 st3 du0 du1 du2 du3 du4 du5'.split(' ').forEach(n=>{
  const h=PALETTE[COL[n]];def(n+'L',mix(h,'#fff2c8',.3));def(n+'D',mix(h,'#1c1440',.36));SH[COL[n]]=[COL[n+'L'],COL[n+'D']];});}
/* shadow table: each colour has a darker partner inside the palette */
'ink:ink s0:s0 s1:s0 s2:s1 s3:s2 s4:s3 s5:s4 s6:s5 s7:s6 s8:s7 c0:c1 c1:c2 c2:c3 c3:s2 m0:s1 m1:m0 w0:ink w1:w0 w2:w1 w3:w2 r0:b0 r1:r0 t0:g0 t1:t0 y0:r1 y1:y0 g0:ink g1:g0 g2:g1 g3:g2 g4:g3 g5:g4 g6:g5 b0:ink b1:b0 b2:b1 b3:b2 pk:r1'
 .split(' ').forEach(p=>{const[a,b]=p.split(':');SHADE[COL[a]]=COL[b];});
const C=COL;
/* parchment and gold reuse colours already in the scene */
Object.assign(C,{p0:C.s8,p1:C.s7,p2:C.b3,p3:C.b1,au0:C.c0,au1:C.y1,au2:C.y0,au3:C.b2});

/* ---------- helpers ---------- */
let seed=7;
const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};
const rr=(a,b)=>a+rnd()*(b-a);
const ri=(a,b)=>Math.floor(rr(a,b+1));
const pick=a=>a[Math.floor(rnd()*a.length)];
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
const dith=(x,y)=>BAYER[((y&3)<<2)|(x&3)];
const mod=(a,n)=>((a%n)+n)%n;

function layer(w,h,fill=CLEAR){
  const d=new Uint8Array(w*h).fill(fill);
  const L={w,h,d,
    set(x,y,c){x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<w&&y<h)d[y*w+x]=c;},
    get(x,y){return (x>=0&&y>=0&&x<w&&y<h)?d[y*w+x]:CLEAR;},
    rect(x,y,rw,rh,c){for(let j=0;j<rh;j++)for(let i=0;i<rw;i++)L.set(x+i,y+j,c);},
    disc(cx,cy,r,c){for(let y=-Math.ceil(r);y<=r;y++)for(let x=-Math.ceil(r);x<=r;x++)if(x*x+y*y<=r*r)L.set(cx+x,cy+y,c);},
    line(x0,y0,x1,y1,c){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++)L.set(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,c);}
  };
  return L;
}
const F=layer(W,H,0); /* the frame */
function blit(src,ox,oy){
  ox=Math.round(ox);oy=Math.round(oy);
  for(let y=0;y<src.h;y++){const ty=y+oy;if(ty<0||ty>=H)continue;
    for(let x=0;x<src.w;x++){const c=src.d[y*src.w+x];if(c===CLEAR)continue;const tx=x+ox;if(tx>=0&&tx<W)F.d[ty*W+tx]=c;}}
}
function shadeAt(x,y){if(x>=0&&y>=0&&x<W&&y<H){const i=y*W+x;F.d[i]=SHADE[F.d[i]];}}

