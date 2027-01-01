'use strict';
/* ---- lightmap: dithered radial pools added onto a dim ambient, then multiplied over the room ---- */
const mkCanvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const glowSprite=(r,g,b)=>{const c=mkCanvas(128,128),x2=c.getContext('2d'),im=x2.createImageData(128,128);
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){const d=Math.hypot(x-63.5,y-63.5)/64,q=Math.max(0,1-d),k=Math.min(1,Math.floor(q*q*8+dith(x,y))/7),p=(y*128+x)*4;
   im.data[p]=r;im.data[p+1]=g;im.data[p+2]=b;im.data[p+3]=k*255;}x2.putImageData(im,0,0);return c;};
const GLOW={fire:glowSprite(255,176,90),warm:glowSprite(255,196,120),cool:glowSprite(150,185,255),green:glowSprite(130,255,160)};
const maskCv=mkCanvas(480,270),maskX=maskCv.getContext('2d'),uiCv=mkCanvas(480,270),uiX=uiCv.getContext('2d'),sceneImg=ctx.createImageData(480,270),sceneOut=new Uint32Array(sceneImg.data.buffer);
function lightRoom(){
 uiX.clearRect(0,0,480,270);uiX.drawImage(cv,0,0);
 for(let i=0;i<sceneOut.length;i++)sceneOut[i]=LUT[roomScene[i]];ctx.putImageData(sceneImg,0,0);
 const flick=s=>1+.06*Math.sin(uiT*13+s)+.04*Math.sin(uiT*7.3+s*2)+.03*Math.sin(uiT*23+s*5);
 const pools=(g,scale,alpha)=>{g.imageSmoothingEnabled=false;for(const l of lights){const k=l.kind==='cool'?1:flick(l.seed),r=Math.round(l.r*k*scale);g.globalAlpha=Math.min(1,alpha*k*(l.kind==='fire'?1:.75));g.drawImage(GLOW[l.kind],l.x-r,l.y-r,r*2,r*2);}g.globalAlpha=1;};
 maskX.globalCompositeOperation='source-over';maskX.fillStyle='rgb(142,128,158)';maskX.fillRect(0,0,480,270);
 maskX.globalCompositeOperation='lighter';pools(maskX,1,.85);
 ctx.save();ctx.globalCompositeOperation='multiply';ctx.drawImage(maskCv,0,0);
 ctx.globalCompositeOperation='lighter';pools(ctx,.42,.16);ctx.restore();
 ctx.drawImage(uiCv,0,0);
}
window.meadow={W,H,PALETTE,render,hold:false,ui:{state:()=>({screen,progress,open:openness.slice(),saves,settings:{...SET},hits:hits.map(({id,x,y,w,h})=>({id,x,y,w,h}))})}};
let last=null;
function tick(ms){const dt=last===null?0:Math.min(.05,(ms-last)/1000);last=ms;stepUI(dt);
  requestAnimationFrame(tick); if(!window.meadow.hold)render(ms/1000); }
