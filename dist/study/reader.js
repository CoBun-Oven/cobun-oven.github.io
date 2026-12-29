// The centre of the viewport is the only selection state. A click and a
// trackpad scroll travel on the same axis. No wheel or touch interception.
(()=>{
 const $$=s=>[...document.querySelectorAll(s)],$=s=>document.querySelector(s)
 const still=matchMedia('(prefers-reduced-motion: reduce)')
 const cards=$$('.studyCard'),buttons=$$('.selector button'),lake=$('.panorama')
 const clamp=x=>Math.min(1,Math.max(0,x))
 const pointerReturn='oven:study-pointer-return'
 let queued=false,current=-1
 const active=i=>{
  if(current===i)return
  current=i
  buttons.forEach((b,k)=>{
   const on=k===i,link=b.parentElement.querySelector('a')
   b.setAttribute('aria-expanded',String(on))
   link.parentElement.inert=!on
   cards[k].classList.toggle('active',on)
  })
 }
 function draw(){
  queued=false
  const h=innerHeight
  if(lake){
   const y=clamp(scrollY/lake.offsetHeight)
   lake.style.setProperty('--travel',still.matches?0:y)
   let best=Infinity,choice=0
   const boxes=cards.map(el=>el.getBoundingClientRect())
   for(let [i,rect] of boxes.entries()){
    const centre=rect.top+rect.height*.5
    const d=Math.abs(centre-h*.55)
    if(d<best){best=d;choice=i}
    if(rect.top<h&&rect.bottom>0){
     cards[i].style.setProperty('--reveal',still.matches?1:clamp((h-rect.top)/(.38*h)))
    }
   }
   active(choice)
  }
 }
 function request(){if(!queued){queued=true;requestAnimationFrame(draw)}}
 if(lake){
  buttons.forEach((b,i)=>{
    b.onclick=()=>cards[i].scrollIntoView({block:'center',behavior:still.matches?'instant':'smooth'})
    b.onkeydown=e=>{
     if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return
     e.preventDefault()
     const n=e.key==='Home'?0:e.key==='End'?cards.length-1:(i+(e.key==='ArrowDown'?1:-1)+cards.length)%cards.length
     buttons[n].focus({preventScroll:true});buttons[n].click()
    }
  })
  for(const e of ['scroll','resize','pageshow','load'])window.addEventListener(e,request,{passive:true})
  document.addEventListener('locale',request);still.addEventListener('change',request)
  // Restore the initiating control only for keyboard navigation.
  const links=$$('.selector a,.studyCard')
  links.forEach((link,index)=>link.addEventListener('click',event=>{
    if(event.detail===0&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey)
      history.replaceState({...history.state,studyFocus:index},'')
  }))
  window.addEventListener('pageshow',event=>{
    let pointer
    try{
      pointer=sessionStorage.getItem(pointerReturn)
      sessionStorage.removeItem(pointerReturn)
    }catch{}
    // WebKit may focus the fragment just after pageshow.
    if(!event.persisted&&pointer===location.href)requestAnimationFrame(()=>{
      if(document.activeElement?.matches('.studyCard:target'))document.activeElement.blur()
    })
    const link=links[history.state?.studyFocus]
    if(!link)return
    history.replaceState({...history.state,studyFocus:null},'')
    requestAnimationFrame(()=>{draw();link.focus({preventScroll:true})})
  })
  draw()
 }

 // Retrace the actual directory entry. A direct visit keeps its normal deep link.
 const back=$('.returnIndex')
 const path=url=>url&&new URL(url,location.href).pathname
 if(back)back.addEventListener('click',event=>{
   if(event.defaultPrevented||event.button||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
   const nav=window.navigation
   const previous=nav?.currentEntry&&nav.entries()[nav.currentEntry.index-1]
   if(!previous?.url||path(previous.url)!==back.pathname){
     if(event.detail>0)try{sessionStorage.setItem(pointerReturn,back.href)}catch{}
     return
   }
   event.preventDefault()
   history.back()
 })

 // Pass only the visible picture's crop to the next same-tab document.
 const key='oven:study-frame'
 function artwork(url){
   if(lake)return cards.find(a=>a.pathname===path(url))?.querySelector('.studyArt')
   if(back&&path(url)===back.pathname)return $('.windowPainting')
 }
 function crop(frame){
   const {x,y,width,height}=frame.getBoundingClientRect()
   const radius=parseFloat(getComputedStyle(frame).borderTopLeftRadius)
   return {x,y,width,height,radius}
 }
 let stop
 window.addEventListener('pageswap',event=>{
   stop?.()
   if(!event.viewTransition)return
   if(still.matches)return event.viewTransition.skipTransition()
   const url=event.activation?.entry?.url,frame=artwork(url)
   if(!frame)return
   const box=crop(frame)
   if(box.y>innerHeight-40||box.y+box.height<100)return
   const visit={box,from:location.pathname,to:path(url),width:innerWidth,height:innerHeight,time:Date.now()}
   try{sessionStorage.setItem(key,JSON.stringify(visit))}catch{}
 })
 window.addEventListener('pagereveal',event=>{
   if(!event.viewTransition||still.matches||!Element.prototype.animate)return
   let visit
   try{
     visit=JSON.parse(sessionStorage.getItem(key))
     sessionStorage.removeItem(key)
   }catch{return}
   if(!visit?.box||typeof visit.from!=='string'||!visit.from.startsWith('/')||
     ![visit.box.x,visit.box.y,visit.box.width,visit.box.height,visit.box.radius,visit.time].every(Number.isFinite)||
     visit.box.width<=0||visit.box.height<=0||visit.to!==location.pathname||Date.now()-visit.time>4000||
     innerWidth!==visit.width||innerHeight!==visit.height)return
   const target=artwork(visit.from)
   if(!target)return
   const to=crop(target)
   if(to.y>=innerHeight||to.y+to.height<=0)return
   if(lake)draw()
   movePicture(target,visit.box,to)
 })

 // Interpolate the viewport over one undistorted print. The live scene takes
 // over at the final crop, so its lake and the still never appear side by side.
 function movePicture(target,from,to){
   const image=target.querySelector('img')
   const ratio=Number(image.getAttribute('width'))/Number(image.getAttribute('height'))
   const [fx,fy]=getComputedStyle(image).objectPosition.split(' ').map(n=>parseFloat(n)/100)
   const w=Math.max(to.width,to.height*ratio),h=w/ratio
   function pose(box){
     const scale=Math.max(box.width/w,box.height/h)
     const dx=w-box.width/scale,dy=h-box.height/scale
     const left=dx*fx,top=dy*fy
     return {
       transform:'translate('+(box.x-left*scale)+'px,'+(box.y-top*scale)+'px) scale('+scale+')',
       clipPath:'inset('+[top,dx-left,dy-top,left].map(n=>n+'px').join(' ')+' round '+box.radius/scale+'px)'
     }
   }
   const print=document.createElement('div')
   print.className='movingArt'
   print.setAttribute('aria-hidden','true')
   Object.assign(print.style,{width:w+'px',height:h+'px'})
   print.append(image.cloneNode())
   const sketch=target.querySelector('.paperPlane')
   if(sketch)print.append(sketch.cloneNode(true))
   for(const img of print.querySelectorAll('img'))img.loading='eager'
   document.body.append(print)
   document.documentElement.classList.add('turning')
   const hold=125,move=490,land=hold+move
   const flight=print.animate([pose(from),pose(to)],{
     duration:move,delay:hold,easing:'cubic-bezier(.24,.68,.23,1)',fill:'both'
   })
   const reveal=target.animate([{opacity:0},{opacity:1}],{duration:80,delay:land-64,fill:'backwards'})
   const copy=lake?$$('.rail,.studyCard>div,.studyCard>svg'):$$('.essayIntro,.essayText')
   const text=copy.map(el=>el.animate([{opacity:0,translate:'0 6px'},{opacity:1,translate:'0 0'}],
     {duration:260,delay:lake?160:245,easing:'ease-out',fill:'backwards'}))
   const fade=print.animate([{opacity:1},{opacity:0}],{duration:130,delay:land+16,fill:'forwards'})
   const cancel=new AbortController()
   const width=innerWidth,height=innerHeight,y=scrollY
   stop=event=>{
     if(event?.type==='resize'&&width===innerWidth&&height===innerHeight)return
     if(event?.type==='scroll'&&y===scrollY)return
     cancel.abort()
     document.documentElement.classList.remove('turning')
     print.remove()
     for(const track of [flight,reveal,fade,...text])track.cancel()
     stop=null
   }
   for(const type of ['resize','wheel','pointerdown','keydown','pagehide','scroll'])
     window.addEventListener(type,stop,{signal:cancel.signal,passive:true})
   still.addEventListener('change',stop,{signal:cancel.signal})
   fade.onfinish=stop
 }
})()
