// The miniature and the full drawing use the same pencil plate.
// Project the miniature with the same crop as the static room camera.
(()=>{
 const button=document.getElementById('pressing'),folio=document.getElementById('folio')
 if(!button||!folio)return
 const plane=button.parentElement,room=plane.parentElement
 const print=button.querySelector('img'),detail=folio.querySelector('.impression')
 const image=detail.querySelector('img'),en=image.alt
 const still=matchMedia('(prefers-reduced-motion: reduce)')
 function locale(){image.alt=document.documentElement.lang==='en'?en:image.dataset.alt}
 document.addEventListener('locale',locale);locale()
 function align(){
  const width=room.clientWidth,height=room.clientHeight
  const scale=Math.max(width/1774,height/887)
  plane.style.width=1774*scale+'px'
  plane.style.height=887*scale+'px'
  plane.style.left=(width-1774*scale)*.545+'px'
  plane.style.top=(height-887*scale)*.62+'px'
 }
 new ResizeObserver(align).observe(room);align()
 let running=[],closing=false
 function stop(){for(const item of running)item.cancel();running=[]}
 function transition(back){
  stop()
  if(still.matches||!folio.animate)return finish(back)
  const from=print.getBoundingClientRect(),to=detail.getBoundingClientRect()
  const sx=print.offsetWidth/to.width,sy=print.offsetHeight/to.height
  const pose='matrix('+[sx,-.17*sx,.31*sy,sy,from.left-to.left,from.top+.17*print.offsetWidth-to.top].join(',')+')'
  const options={duration:back?550:980,easing:'cubic-bezier(.36,.02,.16,1)',fill:'both'}
  function run(el,keys){
   const anim=el.animate(back?keys.reverse():keys,options)
   running.push(anim)
   return anim
  }
  run(detail,[{transform:pose,opacity:.48},{transform:'none',opacity:1}])
  const fade=run(folio,[{opacity:0},{opacity:1}])
  fade.onfinish=()=>finish(back)
 }
 function finish(back){
  stop()
  if(back){folio.close();closing=false;button.focus({preventScroll:true})}
 }
 function close(){
  if(closing||!folio.open)return
  closing=true
  if(running.length&&!still.matches){
   // Retrace the active transition when dismissed part-way through.
   for(const track of running)track.reverse()
   running[running.length-1].onfinish=()=>finish(true)
  }else transition(true)
 }
 button.addEventListener('click',()=>{
  if(folio.open)return
  folio.showModal();transition(false)
 })
 folio.addEventListener('cancel',event=>{event.preventDefault();close()})
 folio.addEventListener('click',close)
})()
