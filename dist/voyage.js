(()=>{
 const q=s=>document.querySelector(s)
 const root=q('.voyage'),hero=q('.front .hero'),dock=q('.dock'),titles=q('.chapters')
 const links=[...root.querySelectorAll('.chapterLink')]
 const panels=links.map(b=>document.getElementById(b.getAttribute('aria-controls')))
 const still=matchMedia('(prefers-reduced-motion: reduce)')
 const compact=matchMedia('(max-width:800px), (max-height:565px)')
 const film=q('#short'),trailer=q('#trailer'), shore=q('.tide')
 let active=-1,frame=0,centers=[],start=0,height=0,cover=0
 const clamp=x=>Math.min(1,Math.max(0,x))
 const ease=x=>clamp(x)**2*(3-2*clamp(x))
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
  const y=scrollY,focus=y+height*.51
  let next=0
  for(let i=1;i<centers.length;i++)if(focus>(centers[i-1]+centers[i])*.5)next=i
  select(next)
  if(hero){
   const f=clamp(y/cover)
   // One continuous shoreline follows the scroll, never trapping the wheel.
   const move=still.matches?0:ease(f)
   hero.style.setProperty('--drift',(move*cover*.22).toFixed(2)+'px')
   hero.style.setProperty('--recede',still.matches?1:1-ease((f-.035)/.3))
   hero.style.setProperty('--sail', (move*cover*.10).toFixed(2)+'px')
   const rise=still.matches?0:Math.sin(Math.PI*f)
   hero.style.setProperty('--crest',rise.toFixed(4))
   shore.style.setProperty('--crest',rise.toFixed(4))
  }
  if(compact.matches)return
  panels.forEach((panel,i)=>{
   const from=i?(centers[i-1]+centers[i])*.5:centers[i]-height*.38
   const to=i+1<centers.length?(centers[i]+centers[i+1])*.5:centers[i]+height*.38
   links[i].parentElement.style.setProperty('--read',clamp((focus-from)/(to-from)).toFixed(3))
  })
 }
 function measure(){
  height=innerHeight
  cover=hero?.offsetHeight||1
  start=scrollY+rect(root).top
  centers=panels.map(p=>{const r=rect(p);return scrollY+r.top+r.height*.5})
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
  const target=Math.max(start,centers[i]-height*.53)
  window.scrollTo({top:target,behavior:still.matches?'instant':'smooth'})
 }
 links.forEach((b,i)=>{
  b.onclick=()=>go(i)
  b.onkeydown=e=>{
   if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return
   e.preventDefault()
   const n=e.key==='Home'?0:e.key==='End'?links.length-1:(i+links.length+(e.key==='ArrowDown'?1:-1))%links.length
   links[n].focus({preventScroll:true});go(n)
  }
 })
 if(film){
  const video=film.querySelector('video')
  trailer.onclick=()=>{film.showModal();video.currentTime=0;video.play().catch(()=>{})}
  film.querySelector('button').onclick=()=>film.close()
  film.onclick=e=>{if(e.target===film)film.close()}
  film.onclose=()=>video.pause()
 }
 const observer=new ResizeObserver(measure)
 for(const el of [root,document.body,...panels,...links,...titles.querySelectorAll('.blurb')])observer.observe(el)
 document.addEventListener('locale',measure)
 window.addEventListener('resize',measure)
 window.addEventListener('pageshow',measure)
 window.addEventListener('scroll',request,{passive:true})
 still.addEventListener('change',measure);compact.addEventListener('change',measure)
 measure();paint()
})()

// Two live studies. Each reacts to focus and to the pointer inside its own sheet.
for(const canvas of document.querySelectorAll('[data-drawing]')){
 const ctx=canvas.getContext('2d'),sheet=canvas.parentElement
 const reduced=matchMedia('(prefers-reduced-motion:reduce)')
 let w,h,x=0,y=0,tx=0,ty=0,id=0
 function rect(a,b,width,height,r,fill,stroke){
  ctx.beginPath();ctx.roundRect(a,b,width,height,r)
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  if(stroke){ctx.strokeStyle=stroke;ctx.stroke()}
 }
 function desktop(){
  const zh=document.documentElement.lang!=='en'
  const copy=zh?['最近的改动','一项测试未通过','继续任务']:['Recent changes','One test failed','Resume task']
  const files=['src/draft.ts','draft.test.ts','CoBun']
  const swatches=['#e5ebf4','#e1ede5','#fae7d6']
  for(let i=0;i<3;i++){
   ctx.save()
   ctx.translate(202+(i-1)*(73+tx*1.5+x*16),91+i*33+(i-1)*y*12)
   ctx.rotate((i-1)*(.105+x*.05))
   ctx.shadowColor='#503b2f32';ctx.shadowBlur=26;ctx.shadowOffsetY=10
   ctx.lineWidth=.8;rect(-121,-52,242,168,11,swatches[i],'#0001')
   ctx.shadowColor='transparent'
   for(let j=0;j<3;j++){ctx.beginPath();ctx.arc(-106+11*j,-39,3.4,0,7);ctx.fillStyle=['#e38a78','#e6bb6c','#89b497'][j];ctx.fill()}
   ctx.fillStyle='#48403b';ctx.textAlign='center';ctx.font='10px Menlo,monospace'
   ctx.fillText(files[i],0,-36)
   rect(-117,-26,234,138,8,'#fffdf9','#0000000c')
   ctx.textAlign='left';ctx.font='500 14px "Helvetica Neue",sans-serif';ctx.fillStyle='#433d35';ctx.fillText(copy[i],-99,2)
   for(let j=0;j<4;j++){
    rect(-99,18+j*14,12,6,2,['#e78d67','#77a693','#77a693','#bdcce2'][j])
    rect(-80,18+j*14,[120,80,154,90][j],6,2,'#dcdad8')
   }
   ctx.restore()
  }
 }
 function surface(){
  const pi=Math.PI
  ctx.beginPath();ctx.strokeStyle='#8176614a';ctx.setLineDash([2,4]);ctx.lineWidth=.7
  ctx.moveTo(0,131);ctx.lineTo(404,131);ctx.moveTo(202,9);ctx.lineTo(202,252);ctx.stroke();ctx.setLineDash([])
  ctx.translate(201,134)
  ctx.rotate(-.38+x*.27)
  for(let i=0;i<95;i++){
   const t=i/94,k=2*t-1
   const a=t*Math.PI*1.1+.4+y*.54
   ctx.beginPath()
   ctx.ellipse(112*k,Math.cos(4.8*t+x*.35)*38,32+15*Math.sin(t*6.28+y),64+12*Math.cos(t*6.28),a,0,pi*2)
   ctx.fillStyle='rgba(254,251,244,.109)';ctx.fill()
   ctx.strokeStyle='rgba('+[Math.round(42+161*t),Math.round(90+23*t),Math.round(136-74*t),.88].join(',')+')';ctx.lineWidth=.92;ctx.stroke()
  }
 }
 function frame(){
  id=0
  if(!w||!h)return
  x+=(tx-x)*.13;y+=(ty-y)*.13
  const s=Math.min(w/415,h/218)
  ctx.clearRect(0,0,w,h)
  ctx.save();ctx.translate(w/2-s*202,h-s*218);ctx.scale(s,s)
  if(canvas.dataset.drawing==='0')desktop();else surface()
  ctx.restore()
  if(Math.abs(x-tx)+Math.abs(y-ty)>.002)start()
 }
 function start(){if(!id)id=requestAnimationFrame(frame)}
 sheet.onpointermove=e=>{
  if(reduced.matches||e.pointerType!=='mouse')return
  const b=sheet.getBoundingClientRect()
  tx=2*(e.clientX-b.left)/b.width-1;ty=2*(e.clientY-b.top)/b.height-1;start()
 }
 sheet.onfocus=()=>{if(!reduced.matches){tx=ty=.6;start()}}
 sheet.onpointerleave=sheet.onblur=()=>{tx=ty=0;start()}
 document.addEventListener('locale',start)
 new ResizeObserver(()=>{
  const d=Math.min(2,devicePixelRatio)
  w=canvas.clientWidth;h=canvas.clientHeight;canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0);start()
 }).observe(canvas)
}
