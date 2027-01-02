(()=>{
 const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)];
 const nav=$('nav'),menu=$('#hamb'),lang=$('#language'),viewer=$('#viewer'),video=$('video'),screen=$('#expand img'),zoom=$('dialog img'),copy=$('#copy'),code=$('#code');
 const reduce=matchMedia('(prefers-reduced-motion:reduce)');
 let zh=false,timer;
 function showMenu(b){nav.classList.toggle('open',b);menu.setAttribute('aria-expanded',b)}
 menu.onclick=()=>showMenu(!nav.classList.contains('open'));
 document.addEventListener('click',e=>{if(!e.target.closest('#hamb,nav'))showMenu(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')showMenu(false)});
 all('[data-cn]').forEach(a=>a.dataset.en=a.textContent);
 function localize(cn){zh=cn;document.documentElement.lang=zh?'zh-CN':'en';
 all('[data-cn]').forEach(a=>a.textContent=zh?a.dataset.cn:a.dataset.en);
 lang.textContent=zh?'EN':'中文';lang.setAttribute('aria-label',zh?'Switch to English':'切换到中文');
 const names={hamb:['Menu','菜单'],close:['Close','关闭'],expand:['Enlarge CoBun','放大界面'],shape:['Rotate geometry','旋转模型']};
 for(const [k,n] of Object.entries(names))$('#'+k)?.setAttribute('aria-label',n[Number(zh)]);
 document.title=zh?document.body.dataset.zh:document.body.dataset.en;document.dispatchEvent(new Event('locale'))}
 lang.onclick=()=>{localize(!zh);try{localStorage.setItem('oven-language',zh?'zh':'en')}catch{}};
 try{localize((localStorage.getItem('oven-language') || navigator.language || 'en').startsWith('zh'))}catch{}
 function select(btn){for(let b of btn.parentElement.children)b.setAttribute('aria-pressed',String(b===btn))}
 // Start on the conversation column. The full image remains pannable without scripting gestures.
 for(const pan of all('.screenPan')){
  const dialog=pan.closest('dialog')
  const centre=()=>{
   if(!dialog.open||pan.hidden)return
   // Keep the first character in view when the column is wider than the phone.
   pan.scrollLeft=Math.min(pan.scrollWidth*.18,Math.max(0,pan.scrollWidth*.417-pan.clientWidth/2))
   pan.scrollTop=0
  }
  new ResizeObserver(centre).observe(pan)
  dialog.addEventListener('toggle',centre)
 }
 if(viewer){
 function modal(film){zoom.parentElement.hidden=film;video.hidden=$('dialog p').hidden=!film;
 if(!film)zoom.src=screen.src;
 viewer.showModal();if(film){video.currentTime=0;video.play().catch(()=>{})}}
 viewer.onclose=()=>video.pause();$('#close').onclick=()=>viewer.close();
 viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
 $('#watch').onclick=()=>modal(true);$('#expand').onclick=()=>modal(false);

 all('[data-theme]').forEach(b=>b.onclick=()=>{select(b);screen.src='/media/'+b.dataset.theme+'.png';$('#workspace').classList.toggle('night',b.dataset.theme==='dark')});
 }
 if(code){
 const examples={python:`import os
from openai import OpenAI

client = OpenAI(
    base_url="https://api.norabrown.studio/v1",
    api_key=os.environ["HEARTH_API_KEY"]
)
print(client.models.list())`,js:`import OpenAI from "openai";

const client = new OpenAI({
  baseURL: "https://api.norabrown.studio/v1",
  apiKey: process.env.HEARTH_API_KEY
});

console.log(await client.models.list());`};
 function reset(){copy.textContent=zh?'复制':'Copy'}
 all('[data-sdk]').forEach(b=>b.onclick=()=>{select(b);code.textContent=examples[b.dataset.sdk];reset()});
 code.textContent=examples.python;document.addEventListener('locale',reset);
 copy.onclick=async()=>{clearTimeout(timer);try{await navigator.clipboard.writeText(code.textContent);copy.textContent=zh?'已复制':'Copied'}catch{const r=document.createRange();r.selectNodeContents(code);getSelection().removeAllRanges();getSelection().addRange(r);copy.textContent=zh?'已选中，请手动复制':'Selected for copying'}timer=setTimeout(reset,2100)};

 }
 const sin=Math.sin,cos=Math.cos,pi=Math.PI;
 function scene(canvas,draw){
 if(!canvas)return;
 let vis=false,w,h,clock=0,last=0,id=0,ctx=canvas.getContext('2d');
 const render=()=>{if(w&&h){ctx.clearRect(0,0,w,h);draw(ctx,w,h,clock)}};
 const tick=tm=>{id=0;if(!vis||document.hidden||reduce.matches)return;
 if(tm-last>39){clock+=Math.min(tm-last,75)/1000;last=tm;render()}id=requestAnimationFrame(tick)};
 const play=()=>{if(!id&&vis&&!document.hidden&&!reduce.matches)id=requestAnimationFrame(tick)};
 new ResizeObserver(()=>{w=canvas.clientWidth;h=canvas.clientHeight;let d=Math.min(devicePixelRatio,2);canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0);render()}).observe(canvas);
 new IntersectionObserver(([e])=>{vis=e.isIntersecting;play()}).observe(canvas);
 document.addEventListener('visibilitychange',play);reduce.addEventListener('change',play);
 return render
 }
 scene($('#threads'),(g,w,h,t)=>{
 for(let i=0;i<35;i++){
 const v=i/35;g.beginPath();g.moveTo(-2,h*(.26+.47*v));
 g.bezierCurveTo(.37*w,h*(1.49-.88*v+.08*sin(t*.5)),.6*w,h*(-.51+.8*v+.14*cos(t*.44)),w+1,h*(.12+v*.48));
 g.lineWidth=.86;g.strokeStyle='rgba(255,255,255,'+(.36+v*.52)+')';g.stroke()}
 });
 // A low strip of coast below the poem. The three skies share the same
 // headlands and lighthouse so changing the subject keeps the horizon still.
 const shore=$('#fire')
 if(shore){
  const hearth=$('#hearth')
  const skies=[
   ['#223047','#a78485','#ffcd9d','#47526b','#18293b','#ffeac2'],
   ['#432739','#d57050','#ffde95','#93504b','#321e2b','#fff7be'],
   ['#092e40','#247887','#a8e3cb','#206072','#0b2639','#aafcea']
  ]
  const noise=i=>{const x=sin(i*437.77)*892.23;return x-Math.floor(x)}
  // Only the product detail page scrubs between skies. The home and gallery
  // keep their discrete themes and need no extra animation driver.
  let coast
  function blend(a,b,t){
   return '#'+[1,3,5].map(i=>{
    const from=parseInt(a.slice(i,i+2),16),to=parseInt(b.slice(i,i+2),16)
    return Math.round(from+(to-from)*t).toString(16).padStart(2,'0')
   }).join('')
  }
  const paint=scene(shore,(g,w,h,t)=>{
   const position=coast?.position??(Number(hearth.dataset.skyline)||0)
   const [sky,haze,light,far,ink,glow]=coast?.colors||skies[position]
   const dusk=1-Math.abs(1-position),tide=Math.max(0,position-1)
   const moving=hearth.classList.contains('flow')
   const y=h*.53,x=w*(.47+.09*dusk-.11*tide),r=Math.min(h*.082,w*.037)
   const band=g.createLinearGradient(0,0,0,h)
   for(const [at,tint] of [[0,sky],[.36,haze],[.53,light],[.54,far],[.84,ink],[1,ink]])band.addColorStop(at,tint)
   g.fillStyle=band;g.fillRect(0,0,w,h)
   g.save()
   const cy=y-r*(2.75-1.55*dusk)
   const halo=g.createRadialGradient(x,cy,0,x,cy,9*r)
   halo.addColorStop(0,glow+'a3');halo.addColorStop(1,light+'00')
   g.fillStyle=halo;g.fillRect(0,0,w,y)
   // Thin bands of distant, illuminated haze.
   for(let i=1;i<=26;i++){
    const u=noise(i+62),half=w*(.04+noise(i+26)*.19)
    const cloud=g.createLinearGradient(w*u-half,0,w*u+half,0)
    cloud.addColorStop(0,light+'00');cloud.addColorStop(.5,light+'26');cloud.addColorStop(1,light+'00')
    g.fillStyle=cloud;g.fillRect(w*u-half,y*(.46+.43*noise(i+12)),half*2,.6+noise(i)*1.6)
   }
   if(tide<1){
    g.globalAlpha=1-tide
    g.fillStyle=glow;g.beginPath()
    if(dusk===1)g.arc(x,cy,r*1.35,0,2*pi)
    else {
     const radius=r*(1+.35*dusk)
     g.arc(x,cy,radius,-1.48,3.04)
     g.bezierCurveTo(x-radius*(.29+.77*dusk),cy+radius*(.57-1.1*dusk),
      x+radius*(.58-1.12*dusk),cy-radius*(.34+.71*dusk),x+radius*cos(-1.48),cy+radius*sin(-1.48))
    }
    g.fill()
   }
   for(let i=0;i<80;i++){
    g.globalAlpha=(.45+.34*sin(i+t*.9))*(1-.7*dusk)
    g.fillStyle=glow;g.fillRect(noise(i)*w,noise(i+382)*y*.78,1,1)
   }
   g.restore()
   // Broken reflections widen with distance from the horizon.
   for(let i=0;i<420;i++){
    const v=noise(i+3),a=noise(i+741)-.5
    const cx=i<260?x+a*(.08+.42*v)*w:w*(a+.5)
    const shimmer=.5+.5*sin(i*9+t*(moving?4:1.5)+cos(12*v+t))
    g.fillStyle=i<260?glow:light
    g.globalAlpha=(1-v)*shimmer*(i<260 ? .86 : .43)
    const py=y+1+v*(h-y)
    g.fillRect(cx+sin(t+i)*4,py,1+noise(i+137)*(4+v*22),.55+v)
   }
   g.globalAlpha=1
   if(tide){
    g.globalAlpha=tide
    for(let i=0;i<7;i++){
     g.beginPath()
     for(let j=0;j<=100;j++){
      const u=j*.01
      g.lineTo(w*u,y+h*(.11+.023*i+sin(12*u+t*.7+i*.22)*.037+cos(u*4-i*.16)*.04))
     }
     g.lineWidth=.7;g.strokeStyle=glow+'66';g.stroke()
    }
   }
   g.globalAlpha=1
   function headland(right,span,high,base,fill){
    g.beginPath()
    for(let i=0;i<=120;i++){
     const v=i/120
     const height=(1-v)*(.82+.18*sin(10*v+span)+.06*sin(31*v)+noise(i)*.065)
     g.lineTo(right?w-span*v:span*v,base-high*height)
    }
    g.lineTo(right?w:0,base);g.closePath();g.fillStyle=fill;g.fill()
   }
   headland(false,w*.29,h*.22,y+1,far)
   headland(true,w*.36,h*.31,y+1,far)
   headland(false,w*.16,h*.27,y+h*.09,ink)
   headland(true,w*.27,h*.22,y+h*.12,ink)
   // A single beacon on the near promontory.
   g.save();g.translate(w*.828,y-h*.11);g.scale(h/146,h/146)
   g.fillStyle=ink;g.beginPath();g.moveTo(-4,32);g.lineTo(-2,2);g.lineTo(2,2);g.lineTo(4,32);g.fill()
   g.fillRect(-3,-1,6,2);g.fillRect(-3,4,6,2)
   g.beginPath();g.moveTo(-4,0);g.lineTo(0,-4);g.lineTo(4,0);g.fill()
   g.save();g.rotate(.07+.22*sin(t*.45))
   const beam=g.createLinearGradient(-98,0,0,0)
   beam.addColorStop(0,'#ffdf9700');beam.addColorStop(1,moving?'#ffdf9777':'#ffdf9744')
   g.fillStyle=beam;g.beginPath();g.moveTo(0,2);g.lineTo(-98,-8);g.lineTo(-98,12);g.fill()
   g.restore();g.fillStyle='#fff2bc';g.shadowBlur=moving?15:7;g.shadowColor=glow;g.fillRect(-2,1,4,3)
   g.restore()
  })
  // Static scenes still need to reflect a new selection.
  if($('.ledger'))hearth.addEventListener('coast',event=>{
   const position=event.detail
   const i=Math.min(1,Math.floor(position)),ratio=position-i
   const colors=skies[i].map((c,j)=>blend(c,skies[i+1][j],ratio))
   coast={position,colors}
   const night=['#1a2739','#352334','#0b2835']
   const glint=['#ffe3ae','#ffda9c','#b8f1e7']
   hearth.style.setProperty('--night',blend(night[i],night[i+1],ratio))
   hearth.style.setProperty('--glint',blend(glint[i],glint[i+1],ratio))
   hearth.style.setProperty('--shore',colors[4])
   paint()
  })
  new MutationObserver(paint).observe(hearth,{attributes:true,attributeFilter:['data-skyline']})
 }
})();
