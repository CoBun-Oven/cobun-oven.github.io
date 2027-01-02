// Artwork coordinates in native pixels. Each framing keeps every destination on screen.
(()=>{
 const $=selector=>document.querySelector(selector)
 const passage=$('.passage'),view=$('.roomView'),hero=$('.hero'),sea=$('#ocean')
 const products=$('#lab'),browse=$('.roomBar a'),header=$('header')
 const wall=$('.chamber'),objects=$('.objects'),anchor=$('#atelier')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const assets=new URL('media/',document.currentScript.src)
 const scenes=['','-aurora','-meteors','-tide']
 const tall=matchMedia('(max-aspect-ratio: 7/10)'),square=matchMedia('(max-aspect-ratio: 13/10)')
 const flames=$('#woodFire'),fire=createWoodFire(flames),memory=$('#bookMemory')
 let introduced=false,scene=0,requested='',layout,requestId=0,departure=-1,exitAt=0
 const layouts={
  1672:{width:1672,height:941,suffix:'',window:[237,42,131,453],fire:[1504,577,147,155,.98,.818,.98,.58],frame:[577,150,564,305],casement:[240,376,265,320],laptop:[501,692,330,210],
   journal:[918,776,462,119],bookPage:[696,717,228,105],puzzle:[1233,688,157,144],fireplace:[1568,678,198,202],shelf:[1477,329,340,338]},
  1254:{width:1254,height:1254,suffix:'-square',window:[156,261,87,450],fire:[1110,726,113,164,.98,.84,.98,.57],frame:[394,348,464,262],casement:[178,501,199,421],laptop:[354,904,276,198],
   journal:[673,995,358,118],bookPage:[490,933,190,100],puzzle:[929,900,150,144],fireplace:[1150,842,160,193],shelf:[1111,481,259,320]},
  941:{width:941,height:1672,suffix:'-tall',window:[64,433,70,466],fire:[826,982,111,152,.98,.82,.98,.57],frame:[266,509,434,241],casement:[98,736,145,446],laptop:[268,1301,278,210],
   journal:[481,1472,440,130],bookPage:[287,1384,201,133],puzzle:[747,1326,151,148],fireplace:[869,1093,122,189],shelf:[879,605,124,575]}
 }
 const clamp=v=>Math.min(1,Math.max(0,v))
 const smooth=v=>clamp(v)**2*(3-2*clamp(v))
 const motion=$('#motion'),pause=$('.roomPause'),journey=$('.journeyLink')
 let width,height,x,y,w,h,run,zoom,frame=0,progress=-1,playing=false,visible=false
 let dustFrame=0,last=0,seconds=0
 const dust=$('#motes'),ctx=dust.getContext('2d')
 const specks=Array.from({length:52},()=>[Math.random(),Math.random(),Math.random()])
 // Clip weather to the open pane so no snow, stars or sea lights cross the room.
 function windowLight(){
  const [left,top,w,h]=layout.window
  const sx=width/layout.width,sy=height/layout.height
  ctx.save()
  ctx.scale(sx,sy)
  ctx.translate(left,top)
  ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip()
  ctx.globalCompositeOperation='lighter'
  if(scene===1){
   for(const [a,b,z] of specks){
    const u=a*w+Math.sin(b*31+seconds*(.5+z))*12
    const v=(b+seconds*(.048+.09*z))%1
    ctx.fillStyle='rgba(225,248,255,'+(.72*Math.sin(Math.PI*v))+')'
    ctx.beginPath();ctx.arc(u,h*v,.55+1.55*z,0,Math.PI*2);ctx.fill()
   }
  }else if(scene===2){
   const t=seconds/3.8,age=(t%1)*4
   if(age<1){
    const x=w*(1.05-age*1.2),y=h*(.08+.22*(.5+.5*Math.cos(Math.floor(t)*9)))+age*w*.86
    const tail=ctx.createLinearGradient(x,y,x+56,y-40)
    tail.addColorStop(0,'#fff3c5');tail.addColorStop(1,'#ff9b5800')
    ctx.globalAlpha=Math.sin(Math.PI*age)
    ctx.strokeStyle=tail;ctx.lineWidth=1.65
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+56,y-40);ctx.stroke()
   }
  }else{
   for(const [a,b,z] of specks){
    const u=(a+.065*Math.sin(seconds*1.5+b*20))*w
    const v=(.79+.19*b-.04*a+.016*Math.sin(9*a+seconds*1.5))*h
    ctx.fillStyle='rgba(86,242,255,'+(.85*Math.max(0,Math.sin(z*41+seconds*2.9))**4)+')'
    ctx.beginPath();ctx.ellipse(u,v,1+z*4,.6+z,-.19,0,Math.PI*2);ctx.fill()
   }
  }
  ctx.restore()
 }
 function light(now){
  dustFrame=0
  if(!visible||!playing||document.hidden||progress<.25)return
  if(now-last>=31){
   seconds+=Math.min(.06,(now-last)/1000);last=now
   ctx.clearRect(0,0,width,height)
   // Motions at different distances from the wall have different parallax.
   if(scene===0)for(const [a,b,z] of specks){
    const depth=1/(1-(1-progress)*(.9+.09*z))
    const u=(a*.76-.48+Math.sin(seconds*.38+12*b)*.017)*depth+.5
    const v=((b+seconds*.008*(z+1))%1-.5)*depth+.5
    const alpha=Math.sin((u+v+z+seconds*.055)*Math.PI)**2*.75*smooth((progress-.25)*2)
    ctx.fillStyle='rgba(255,246,201,'+alpha+')'
    ctx.beginPath();ctx.arc(u*width,v*height,.5+z*1.25,0,2*Math.PI);ctx.fill()
   }
   if(scene&&progress>=.98)windowLight()
   if(progress>.56)fire.draw(seconds)
  }
  dustFrame=requestAnimationFrame(light)
 }
 function ignite(){
  if(!dustFrame&&playing&&visible&&!document.hidden&&progress>=.25)dustFrame=requestAnimationFrame(light)
 }
 function sync(){
  const stopped=motion.getAttribute('aria-pressed')==='true'
  playing=!stopped
  pause.setAttribute('aria-pressed',String(stopped))
  const en=document.documentElement.lang==='en'
  pause.setAttribute('aria-label',stopped?(en?'Resume motion':'继续动画'):(en?'Pause motion':'暂停动画'))
  if(departure>0){departure=-1;paint()}
  ignite()
 }
 pause.onclick=()=>motion.click()
 new MutationObserver(sync).observe(motion,{attributes:true})
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;ignite()}).observe(view)
 document.addEventListener('visibilitychange',ignite)
 function paint(){
  frame=0
  if(!run){
   header.classList.toggle('pin',scrollY>24)
   return
  }
  const next=clamp(scrollY/run)
  const exit=clamp((scrollY-exitAt)/height)
  const pinned=next>(reduced.matches ? .45 : .14)
  header.classList.toggle('pin',pinned)
  document.body.classList.toggle('inStudy',pinned&&exit<.38)
  if(exit!==departure){
   departure=exit
   const active=exit>0.002
   view.classList.toggle('is-leaving',active)
   const calm=reduced.matches||!playing
   const zoomP=calm?0:smooth(exit/.82)
   const edgeP=smooth(exit/.08)
   const veilP=smooth((exit-.06)/.62)
   if(active){
    view.style.setProperty('--book-edge',edgeP.toFixed(3))
    view.style.setProperty('--book-veil',veilP.toFixed(3))
    if(!calm){
     view.style.setProperty('--book-zoom',(1+.16*zoomP).toFixed(4))
     view.style.setProperty('--book-blur',(5.5*zoomP).toFixed(2)+'px')
    }else{
     view.style.removeProperty('--book-zoom')
     view.style.removeProperty('--book-blur')
    }
   }else{
    for(const k of ['--book-edge','--book-veil','--book-zoom','--book-blur'])view.style.removeProperty(k)
   }
   const fadeBar=reduced.matches?smooth(exit/.2):smooth(exit/.12)
   browse.parentElement.style.opacity=1-fadeBar
   browse.parentElement.inert=fadeBar===1
   objects.inert=next<.88||exit>.16
  }
  if(next===progress)return
  progress=next
  const still=reduced.matches
  const t=still?1:smooth((next-.045)/.935)
  const scale=zoom**(1-t)
  const cx=width*.5+(x+w*.5-width*.5)*t
  const cy=height*.5+(y+h*.5-height*.5)*t
  // Project the focal plane of the painting. Crop the ocean to the viewport
  // before drawing so portrait devices never allocate a wall-sized canvas.
  const left=cx-w*scale*.5,top=cy-h*scale*.5
  const dx=Math.max(0,left),dy=Math.max(0,top)
  const cw=Math.min(width,left+w*scale)-dx,ch=Math.min(height,top+h*scale)-dy
  wall.style.transform='translate3d('+(left-x*scale)+'px,'+(top-y*scale)+'px,0) scale('+scale+')'
  const fade=1-smooth(next/.22)
  const enter=still?smooth((next-.12)/.68):1
  passage.style.setProperty('--art',still?enter:t>0?1:0)
  passage.style.setProperty('--fade',fade)
  passage.style.setProperty('--lift-title',still?'0px':(fade-1)*height*.055+'px')
  passage.style.setProperty('--door',smooth((next-.76)/.20))
  const plain=still&&enter<1
  hero.style.setProperty('--camera',plain?'none':'translate3d('+dx+'px,'+dy+'px,0) scale('+cw/width+','+ch/height+')')
  hero.style.opacity=plain?1-enter:1
  sea.sceneRatio=plain?width/height:cw/ch
  sea.framed=!plain&&t===1
  sea.dispatchEvent(new Event('reframe'))
  hero.inert=next>.21
  objects.inert=next<.88||exit>.16
  if(!introduced&&next>=.99&&exit<.1&&playing&&!still){
   introduced=true
   const laptop=$('.laptop')
   laptop.classList.add('glimpse')
   laptop.addEventListener('animationend',()=>laptop.classList.remove('glimpse'),{once:true})
  }
  if(hero.inert&&!$('#skies').hidden){
   $('#sky').setAttribute('aria-expanded','false')
   $('#skies').hidden=true
  }
  if(next<.25||scene&&next<.98)ctx.clearRect(0,0,width,height)
  ignite()
 }
 function request(){if(!frame)frame=requestAnimationFrame(paint)}
 // Only the explicit camera links drive the scroll. Manual navigation
 // cancels the trip immediately and the physical scroll position remains true.
 function travel(event){
  const link=event.currentTarget
  if(!run||event.defaultPrevented||event.button||
    event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return
  if(!['#atelier','#top','#lab'].includes(link.hash))return
  event.preventDefault()
  const onward=link===browse,enter=link===journey
  const start=scrollY,end=onward?start+products.getBoundingClientRect().top:enter?run:0
  const begin=performance.now(),distance=Math.abs(end-start)
  const duration=reduced.matches?0:(onward?680:enter?1080:920)*Math.sqrt(Math.min(1,distance/run))
  const controller=new AbortController(),options={signal:controller.signal,passive:true}
  let id
  function cancel(){
   cancelAnimationFrame(id)
   controller.abort()
  }
  for(const action of ['wheel','touchstart','pointerdown','keydown','resize','pagehide','popstate'])
   window.addEventListener(action,cancel,options)
  reduced.addEventListener('change',cancel,options)
  if(location.hash!==link.hash){
   try{history.pushState(null,'',link.hash)}catch{cancel();location.hash=link.hash;return}
  }
  function step(now){
   const u=duration?clamp((now-begin)/duration):1
   const t=onward?smooth(u):u+.055*Math.sin(Math.PI*u)
   window.scrollTo({top:start+(end-start)*t,behavior:'instant'})
   // Apply the crop in this frame, before the browser's next scroll event.
   cancelAnimationFrame(frame)
   paint(now)
   if(u<1)id=requestAnimationFrame(step)
   else{
    cancel()
    if(event.detail===0){
     const target=onward?products.querySelector('h2'):enter?$('.painting'):journey
     if(onward)target.tabIndex=-1
     target.focus({preventScroll:true})
    }
   }
  }
  id=requestAnimationFrame(step)
 }
 journey.addEventListener('click',travel)
 browse.addEventListener('click',travel)
 $('.painting').addEventListener('click',travel)
 function measure(){
  const iw=tall.matches?941:square.matches?1254:1672
  const current=Number(hero.dataset.sky)||0
  const next=layouts[iw]
  const name='atelier'+scenes[current]+next.suffix+'.webp'
  if(requested!==name){
   requested=name
   loadRoom(name,iw,current,++requestId)
  }
  if(layout!==next)return
  passage.classList.remove('failed')
  journey.setAttribute('href','#atelier')
  width=view.clientWidth;height=view.clientHeight;run=anchor.offsetTop
  exitAt=passage.offsetHeight-height;departure=-1
  const ih=layout.height,sy=height/ih,sx=width/iw
  ;[x,y,w,h]=layout.frame.map((v,i)=>v*(i%2?sy:sx))
  zoom=Math.max(width/w,height/h)
  const [jx,jy]=layout.journal
  view.style.setProperty('--book-ox',(jx/iw*100).toFixed(1)+'%')
  view.style.setProperty('--book-oy',(jy/ih*100).toFixed(1)+'%')
  const targets={...layout,painting:[(x+w*.5)/sx,(y+h*.5)/sy,w/sx,h/sy]}
  for(const spot of objects.querySelectorAll('.spot')){
   const [u,v,a,b]=targets[spot.classList[1]]
   Object.assign(spot.style,{left:u/iw*100+'%',top:v/ih*100+'%',width:a/iw*100+'%',height:b/ih*100+'%'})
  }
  if(memory){
   const [bx,by,bw,bh]=layout.bookPage
   Object.assign(memory.style,{left:bx/iw*100+'%',top:by/ih*100+'%',width:bw/iw*100+'%',height:bh/ih*100+'%'})
   memory.hidden=scene===2
  }
  const [fx,fy,fw,fh,...logs]=layout.fire
  Object.assign(flames.style,{left:fx/iw*100+'%',top:fy/ih*100+'%',width:fw/iw*100+'%',height:fh/ih*100+'%'})
  fire.logs(...logs)
  fire.draw(seconds)
  dust.width=width;dust.height=height
  progress=-1;sync();paint()
 }
 function failed(){
  if(memory)memory.hidden=true
  document.body.classList.remove('inStudy')
  progress=0;ctx.clearRect(0,0,dust.width,dust.height)
  run=0;passage.classList.add('failed')
  view.classList.remove('is-leaving')
  for(const k of ['--book-edge','--book-veil','--book-zoom','--book-blur'])view.style.removeProperty(k)
  paint()
  journey.setAttribute('href','#lab')
  hero.inert=false;objects.inert=true
  sea.framed=false;sea.sceneRatio=0;sea.dispatchEvent(new Event('reframe'))
  hero.style.removeProperty('--camera');hero.style.removeProperty('opacity')
  for(const key of ['--art','--fade','--door'])passage.style.removeProperty(key)
 }
 // Only fetch the active artwork. A slow decode must never overwrite a newer choice.
 async function loadRoom(name,iw,nextScene,id){
  const image=new Image()
  image.alt=''
  image.id='interior'
  image.src=new URL(name+'?v=3',assets).href
  try{
   await image.decode()
  }catch{
   if(id!==requestId)return
   if(nextScene)return loadRoom('atelier'+layouts[iw].suffix+'.webp',iw,0,id)
   layout=null
   failed()
   return
  }
  if(id!==requestId)return
  $('#interior').replaceWith(image)
  layout=layouts[iw]
  scene=nextScene
  measure()
 }
 new MutationObserver(measure).observe(hero,{attributes:true,attributeFilter:['data-sky']})
 new ResizeObserver(()=>requestAnimationFrame(measure)).observe(view)
 window.addEventListener('scroll',request,{passive:true})
 window.addEventListener('pageshow',measure)
 reduced.addEventListener('change',measure)
 measure()
})()
