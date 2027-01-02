(()=>{
 const q=s=>document.querySelector(s)
 const root=q('.voyage'),dock=q('.dock'),titles=q('.chapters')
 const links=[...root.querySelectorAll('.chapterLink')]
 const panels=links.map(b=>document.getElementById(b.getAttribute('aria-controls')))
 const still=matchMedia('(prefers-reduced-motion: reduce)')
 const compact=matchMedia('(max-width:800px), (max-height:565px)')
 const film=q('#short'),trailer=q('#trailer')
 let active=-1,frame=0,targetLock=-1,lockTimer=0
 const clamp=x=>Math.min(1,Math.max(0,x))
 const rect=el=>el.getBoundingClientRect()
 function select(i){
  if(active===i)return
  active=i
  links.forEach((b,j)=>{
   b.setAttribute('aria-expanded',i===j)
   b.nextElementSibling.inert=i!==j
  })
 }
 function paint(){
  frame=0
  const height=innerHeight,focus=height*.51
  const mids=panels.map(p=>{const r=rect(p);return r.top+r.height*.5})
  let next=0
  for(let i=1;i<mids.length;i++)if(focus>(mids[i-1]+mids[i])*.5)next=i
  if(targetLock<0||next===targetLock){
   if(next===targetLock){targetLock=-1;clearTimeout(lockTimer)}
   select(next)
  }
  if(compact.matches)return
  panels.forEach((_,i)=>{
   const from=i?(mids[i-1]+mids[i])*.5:mids[i]-height*.38
   const to=i+1<mids.length?(mids[i]+mids[i+1])*.5:mids[i]+height*.38
   links[i].parentElement.style.setProperty('--read',clamp((focus-from)/(to-from)).toFixed(3))
  })
 }
 function measure(){
  const height=innerHeight
  if(!compact.matches){
   const bodies=links.map(b=>b.nextElementSibling.querySelector('.blurb').offsetHeight)
   const headers=links.reduce((h,b)=>h+b.offsetHeight,0)
   const h=Math.ceil(headers+parseFloat(getComputedStyle(titles).rowGap)*(links.length-1)+Math.max(...bodies))
   titles.style.minHeight=h+'px'
   dock.style.setProperty('--dock-top',Math.max(88,Math.floor((height-h)*.46))+'px')
  }
  request()
 }
 function request(){if(!frame)frame=requestAnimationFrame(paint)}
 function go(i){
  const r=rect(panels[i]),start=scrollY+rect(root).top
  const target=Math.max(start,scrollY+r.top+r.height*.5-innerHeight*.53)
  clearTimeout(lockTimer)
  if(!still.matches){
   targetLock=i
   select(i)
   lockTimer=setTimeout(()=>{targetLock=-1;request()},950)
  }
  window.scrollTo({top:target,behavior:still.matches?'instant':'smooth'})
 }
 for(const ev of ['wheel','touchstart','pointerdown'])window.addEventListener(ev,()=>{if(targetLock>=0){targetLock=-1;clearTimeout(lockTimer)}},{passive:true})
 links.forEach((b,i)=>{
  b.onclick=()=>go(i)
  b.onkeydown=e=>{
   if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return
   e.preventDefault()
   const n=e.key==='Home'?0:e.key==='End'?links.length-1:(i+links.length+(e.key==='ArrowDown'?1:-1))%links.length
   links[n].focus({preventScroll:true});go(n)
  }
 })
 if(film&&trailer){
  const video=film.querySelector('video')
  trailer.onclick=()=>{film.showModal();video.currentTime=0;video.play().catch(()=>{})}
  film.querySelector('button').onclick=()=>film.close()
  film.onclick=e=>{if(e.target===film)film.close()}
  film.onclose=()=>video.pause()
 }
 // WebKit may snap to #lab after Back instead of the selected product.
 // Save the position on the departing history entry, never on a shared URL.
 const destinations=[...document.querySelectorAll('.voyage .blurb a,.objects a.spot:not(.painting)')]
 destinations.forEach((link,index)=>link.addEventListener('click',event=>{
  if(event.defaultPrevented||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
  const visit={index,keyboard:event.detail===0,x:innerWidth,y:scrollY,viewport:innerHeight}
  history.replaceState({...history.state,visit},'')
 }))
 window.addEventListener('pageshow',event=>{
  const visit=history.state?.visit
  if(!visit||!destinations[visit.index])return
  history.replaceState({...history.state,visit:null},'')
  if(!event.persisted&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward')return
  if(visit.x!==innerWidth||visit.viewport!==innerHeight)return
  requestAnimationFrame(()=>{
   window.scrollTo({top:visit.y,behavior:'instant'})
   measure()
   if(visit.keyboard)requestAnimationFrame(()=>destinations[visit.index].focus({preventScroll:true}))
  })
 })
 const observer=new ResizeObserver(measure)
 for(const el of [root,document.body,...panels,...links,...titles.querySelectorAll('.blurb')])observer.observe(el)
 document.addEventListener('locale',measure)
 window.addEventListener('resize',measure)
 window.addEventListener('pageshow',measure)
 window.addEventListener('scroll',request,{passive:true})
 still.addEventListener('change',measure);compact.addEventListener('change',measure)
 measure();paint()
})()
