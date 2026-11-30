/* Homepage book access: flexible, two-sided turns while the reader warms up. */
(()=>{
 const link=document.getElementById('bookAccess'),stage=link.querySelector('.book-stage');
 const url=n=>`livro/p-${String(n).padStart(2,'0')}.webp`;
 let busy=false, generation=0, preview, frame, indicator;
 const delay=ms=>new Promise(r=>setTimeout(r,ms));
 function reset(){generation++;busy=false;preview?.remove();frame?.remove();indicator?.remove();stage.querySelector('.book-cover').style.opacity='';link.removeAttribute('aria-busy');}
 link.addEventListener('click',async e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  e.preventDefault();if(busy)return;busy=true;const token=++generation;link.setAttribute('aria-busy','true');
  indicator=document.createElement('span');indicator.className='book-loading-indicator';indicator.setAttribute('role','status');indicator.setAttribute('aria-label','Carregando livro');stage.append(indicator);
  let ready=false;
  frame=document.createElement('iframe');frame.title='Pré-carregamento do leitor';frame.setAttribute('aria-hidden','true');frame.tabIndex=-1;
  Object.assign(frame.style,{position:'fixed',width:'100vw',height:'100vh',left:'-200vw',top:'0',visibility:'hidden',pointerEvents:'none'});
  frame.addEventListener('load',async()=>{try{const im=new Image();im.src=url(1);await im.decode();if(!frame.contentDocument?.getElementById('book'))return;ready=true;}catch{}},{once:true});
  frame.src=link.href;document.body.append(frame);
  const deadline=Date.now()+20000;
  try{
   const w=Math.min(stage.clientWidth,innerWidth*.44),h=w*1053/745;
   preview=document.createElement('span');Object.assign(preview.style,{position:'absolute',width:`${2*w}px`,height:`${h}px`,left:'50%',top:'50%',transform:'translate(-50%,-50%)',display:'flex',pointerEvents:'none',zIndex:5});
   const sides=[0,1].map(()=>{const el=document.createElement('span');Object.assign(el.style,{display:'block',width:'50%',height:'100%',backgroundSize:'100% 100%',backgroundRepeat:'no-repeat'});preview.append(el);return el;});
   const paint=(i,n)=>{sides[i].style.backgroundImage=n?`url(${url(n)})`:'none';};
   const cover=new Image();cover.src=url(1);await cover.decode();if(token!==generation)return;
   stage.append(preview);stage.querySelector('.book-cover').style.opacity='0';paint(0,0);paint(1,1);
   let page=1, turns=0;
   while(token===generation){
    const next=page===1?2:page+2, forward=next<=12;
    const target=forward?next:2;
    if(!forward){paint(0,0);paint(1,1);page=1;continue;}
    await window.turnBook({book:preview,front:page===1?1:page+1,back:target,forward:true,url,edge:false,duration:1850,prepare(){paint(1,target+1);},finish(){paint(0,target);paint(1,target+1);}});
    page=target;turns++;if((ready&&turns>=2)||Date.now()>deadline)break;await delay(300);
   }
  }catch(err){console.warn('Book preview fallback',err);}
  if(token===generation)location.assign(link.href);
 });
 window.addEventListener('pageshow',reset);
})();
