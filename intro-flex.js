/* Flexible paper mesh for the homepage introduction only. */
window.ciFlexibleIntro = function(root){
 const leaves=[...root.querySelectorAll('.ci-cover,.ci-page')];
 const start=performance.now();
 for(const leaf of leaves){
  const img=leaf.querySelector('img'), cover=leaf.classList.contains('ci-cover');
  const css=getComputedStyle(leaf), delay=cover?300:parseFloat(css.getPropertyValue('--delay'))*1000, duration=cover?1900:parseFloat(css.getPropertyValue('--duration'))*1000;
  const w=leaf.clientWidth,h=leaf.clientHeight;if(!w||!h)continue;
  const canvas=document.createElement('canvas'),dpr=Math.min(devicePixelRatio||1,2),pad=h*.25;
  canvas.width=Math.ceil(w*2.5*dpr);canvas.height=Math.ceil((h+2*pad)*dpr);
  Object.assign(canvas.style,{position:'absolute',left:'-125%',top:'-25%',width:'250%',height:'150%',pointerEvents:'none'});
  const ctx=canvas.getContext('2d');if(!ctx)continue;ctx.scale(dpr,dpr);
  let active=false;
  function draw(t){
   const angle=Math.PI*t, wave=Math.sin(angle), N=100, spine=w*1.25;
   ctx.clearRect(0,0,w*2.5,h+2*pad);
   const pts=[{x:0,z:0}];for(let j=0;j<N;j++){const u=(j+.5)/N,a=angle+(cover?.72:1.05)*wave*(2*u-.65),p=pts[j];pts.push({x:p.x+w/N*Math.cos(a),z:p.z+w/N*Math.sin(a)});}
   const pp=pts.map(p=>{const s=1/(1-p.z/(w*5));return {x:spine+p.x*s,y:pad+h*(1-s)/2,h:h*s,z:p.z};});
   const tip=pp[N].x; if(wave>.001){const lo=Math.min(spine,tip)-w*.12,hi=Math.max(spine,tip)+w*.12,g=ctx.createLinearGradient(lo,0,hi,0);g.addColorStop(0,'transparent');g.addColorStop(.5,`rgba(0,0,0,${wave*.3})`);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(lo,pad,hi-lo,h);}
   const strips=Array.from({length:N},(_,j)=>j).sort((a,b)=>pp[a].z+pp[a+1].z-pp[b].z-pp[b+1].z);
   for(const j of strips){const a=pp[j],b=pp[j+1],front=b.x>=a.x,x=Math.min(a.x,b.x),ww=Math.abs(b.x-a.x)+.55,y=(a.y+b.y)/2,hh=(a.h+b.h)/2;
    if(front)ctx.drawImage(img,j*img.naturalWidth/N,0,img.naturalWidth/N,img.naturalHeight,x,y,ww,hh);else{ctx.fillStyle='#f5ecdc';ctx.fillRect(x,y,ww,hh);}
    const light=Math.cos(angle+(cover?.72:1.05)*wave*(2*j/N-.65));ctx.fillStyle=`rgba(0,0,0,${wave*(.07+.25*(1-Math.abs(light)))})`;ctx.fillRect(x,y,ww,hh);
   }
  }
  function tick(now){if(!root.isConnected)return;const r=Math.max(0,Math.min(1,(now-start-delay)/duration));if(r===0){requestAnimationFrame(tick);return;}
   if(!active){if(!img.complete||!img.naturalWidth)return;active=true;leaf.style.animation='none';leaf.style.transform='none';leaf.style.background='transparent';leaf.style.boxShadow='none';img.style.visibility='hidden';leaf.querySelector('.ci-back').style.visibility='hidden';leaf.append(canvas);}
   draw(r*r*(3-2*r));if(r<1)requestAnimationFrame(tick);
  }requestAnimationFrame(tick);
 }
};
