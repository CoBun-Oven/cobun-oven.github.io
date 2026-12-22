// The centre of the viewport is the only selection state. A click and a
// trackpad scroll travel on the same axis. No wheel or touch interception.
(()=>{
 const $$=s=>[...document.querySelectorAll(s)],$=s=>document.querySelector(s)
 const still=matchMedia('(prefers-reduced-motion: reduce)')
 const cards=$$('.studyCard'),buttons=$$('.selector button'),lake=$('.panorama')
 const clamp=x=>Math.min(1,Math.max(0,x))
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
  draw()
 }
 // Keep the same illustration in view while the article opens. Where
 // cross-document transitions are unavailable the anchors work unchanged.
 window.addEventListener('pageswap',event=>{
   if(event.viewTransition&&still.matches)event.viewTransition.skipTransition()
 })
})()
