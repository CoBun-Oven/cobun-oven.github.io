import {createSpring} from './vendor/sprung-0.1.2.js'
(()=>{
 const $=s=>document.querySelector(s)
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const clamp=x=>Math.max(0,Math.min(1,x))
 const smooth=x=>x*x*(3-2*x)
 // Read the actual viewport position, so restoring a tab or reversing a swipe
 // always restores the same frame. Never intercept a wheel or vertical scroll.
 const flow=$('.draftFlow'),lake=$('#elmaDemo'),ledger=$('.ledger')
 if(!flow&&!lake&&!ledger)return
 let frame=0
 function request(){if(!frame&&!document.hidden)frame=requestAnimationFrame(update)}
 const draw=flow?inkMotion():lake?lakeMotion():meterMotion()
 function update(now){
  frame=0
  const height=innerHeight
  const progress=el=>{
   if(reduce.matches)return .5
   const rect=el.getBoundingClientRect()
   return smooth(clamp((height-rect.top)/(height+rect.height)))
  }
  draw(progress,now)
 }
 const observer=new ResizeObserver(request)
 observer.observe(document.body)
 observer.observe(flow||lake||ledger)
 window.addEventListener('scroll',request,{passive:true})
 window.addEventListener('resize',request)
 window.addEventListener('pageshow',request)
 document.addEventListener('visibilitychange',request)
 reduce.addEventListener('change',request)
 request()

 // A critically damped spring retains its current velocity when interrupted.
 // One clock for all layers. Dragging is direct, only release uses physics.
 function spring(frequency){
  let curve,start,goal,value
  return (target,time,direct=false,releaseSpeed=0)=>{
   if(value===undefined||direct||reduce.matches){
    curve=null
    goal=value=target
    return target
   }
   let velocity=0
   if(curve){
    const state=curve.at(Math.max(0,(time-start)/1000))
    value=state.value
    velocity=state.velocity
    if(state.done)curve=null
   }
   if(goal!==target){
    const distance=target-value
    const speed=releaseSpeed||velocity
    // Don't spring past the destination even after a fast flick.
    const limit=frequency*Math.abs(distance)
    const initial=speed*distance>0?Math.sign(distance)*Math.min(Math.abs(speed),limit):releaseSpeed?0:speed
    curve=createSpring({from:value,to:target,velocity:initial,stiffness:frequency**2,
     damping:frequency*2,restDistance:.0003,restVelocity:.005})
    goal=target
    start=time
   }
   if(curve)request()
   return value
  }
 }

 // Keep the semantic buttons and their handlers as the single source of truth.
 function swipe(surface,buttons){
  const choice=()=>buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true')
  const moving=spring(21)
  const bound=value=>Math.max(0,Math.min(buttons.length-1,value))
  const changes=new MutationObserver(request)
  buttons.forEach((b,i)=>{
   changes.observe(b,{attributes:true,attributeFilter:['aria-pressed']})
   b.addEventListener('keydown',e=>{
    const to={ArrowRight:bound(i+1),ArrowLeft:bound(i-1),Home:0,End:buttons.length-1}[e.key]
    if(to===undefined)return
    e.preventDefault()
    if(i!==to){buttons[to].focus({preventScroll:true});buttons[to].click()}
   })
  })
  let drag=null,position=choice(),releaseSpeed=0
  surface.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0||e.target.closest('button:not(#expand),a,input,select,pre'))return
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,origin:position,index:choice(),amount:0,
    time:e.timeStamp,speed:0,width:Math.min(196,surface.clientWidth*.42),active:false}
   if(!e.target.closest('#expand'))surface.setPointerCapture(e.pointerId)
  })
  surface.addEventListener('pointermove',e=>{
   if(drag?.id!==e.pointerId)return
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   if(!drag.active){
    if(Math.max(Math.abs(dx),Math.abs(dy))<6)return
    if(Math.abs(dy)>=Math.abs(dx)){finish(e);return}
    surface.setPointerCapture(e.pointerId)
    drag.origin=position
    drag.active=true
    surface.setAttribute('data-drag','')
   }
   const amount=-dx/drag.width
   const dt=Math.max(1,e.timeStamp-drag.time)
   const speed=1000*(amount-drag.amount)/dt
   drag.speed=dt>80?speed:drag.speed*.35+speed*.65
   drag.time=e.timeStamp
   drag.amount=amount
   request()
  })
  function finish(e){
   if(drag?.id!==e.pointerId||e.type==='lostpointercapture'&&e.target!==surface)return
   const {active,index,time,speed,amount}=drag
   drag=null
   surface.removeAttribute('data-drag')
   if(surface.hasPointerCapture(e.pointerId))surface.releasePointerCapture(e.pointerId)
   if(!active)return
   if(e.type==='pointerup'&&index===choice()){
    releaseSpeed=e.timeStamp-time<85?Math.max(-4,Math.min(4,speed)):0
    const intent=amount+releaseSpeed*.055
    if(Math.abs(intent)>.34&&Math.abs(amount)>.075){
     const target=bound(index+Math.sign(intent))
     if(target!==index)buttons[target].click()
    }
   }
   request()
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])surface.addEventListener(event,finish)
  return time=>{
   const held=drag?.active&&!reduce.matches
   const target=held?bound(drag.origin+drag.amount):choice()
   position=bound(moving(target,time,held,releaseSpeed))
   releaseSpeed=0
   return position
  }
 }
 function inkMotion(){
  const canvas=flow.querySelector('canvas'),g=canvas.getContext('2d')
  const projectButtons=[...flow.querySelectorAll('[data-thread]')]
  const editor=$('#try'),walk=$('#walk')
  const glide=swipe(flow,projectButtons),silk=spring(30)
  const view=swipe(editor,[...editor.querySelectorAll('[data-view]')])
  editor.classList.add('gliding')
  let w=0,h=0,scale=0,previous='',mix=0,trail=0
  function task(){
   editor.style.setProperty('--heat',walk.hidden||walk.classList.contains('quick')?0:Number(walk.dataset.step)*.19)
   request()
  }
  const state=new MutationObserver(task)
  state.observe(walk,{attributes:true,attributeFilter:['data-step','hidden','class']})
  task()

  // Two filaments share a seam below the text. Each has its own curvature
  // and a small pool of light which follows the reader through the crossing.
  function trace(p,side){
   const warm=side===1,weight=warm?mix:1-mix
   const rgb=warm?'184,113,48':'25,105,96'
   const count=w<640?24:42,compact=w<=800
   const ink=g.createLinearGradient(0,0,w,0)
   ink.addColorStop(0,'rgba('+rgb+',.88)')
   ink.addColorStop(.38,'rgba('+rgb+',.24)')
   ink.addColorStop(.5,'rgba('+rgb+',.56)')
   ink.addColorStop(.62,'rgba('+rgb+',.24)')
   ink.addColorStop(1,'rgba('+rgb+',.93)')
   const dir=warm?-1:1,shift=(p-.5+trail*.46)*dir,mid=compact?.83:.79
   const valley=mid+(warm?.02:-.02)+shift*.09
   const sweep=(compact?.24:.43)+shift*.52+.12*(1-weight)
   const end=(compact?.92:.84)-shift*.41
   const focus=clamp((p-.13)/.74)
   const x=clamp(focus+(mix-.5)*.18+trail*.35)
   const curve=(a,b,c,d,t)=>a*(1-t)**3+3*b*t*(1-t)**2+3*c*t*t*(1-t)+d*t**3
   const height=x=>x<.5?curve(sweep,1.05,valley,valley,2*x):curve(valley,valley,.08+end*.13,end,x*2-1)
   g.save()
   if(warm){g.translate(w,0);g.scale(-1,1)}
   // Keep clear space around the live draft on narrow screens.
   if(compact){g.translate(0,h*.55);g.scale(1,.45)}
   g.strokeStyle=ink
   for(let i=0;i<count;i++){
    const f=i/(count-1)-.5
    g.beginPath()
    g.moveTo(0,h*(sweep+f*.55))
    g.bezierCurveTo(.13*w,h*(1.05-f*.42),.24*w,h*(valley+f*.16),.5*w,h*(valley+f*.03))
    g.bezierCurveTo(.67*w,h*(valley-f*.08),.83*w,h*(.08+end*.13+f*.76),w,h*(end-f*.41))
    g.lineWidth=i%9===0?1.05:.72
    g.globalAlpha=(.26+.55*weight)*(.85-.56*Math.abs(f))
    g.stroke()
   }
   const t=x<.5?2*x:2*x-1
   const px=w*(x<.5?curve(0,.13,.24,.5,t):curve(.5,.67,.83,1,t))
   const py=h*height(x)
   g.translate(px,py)
   if(compact)g.scale(1,1/.45)
   const glow=g.createRadialGradient(0,0,0,0,0,30)
   glow.addColorStop(0,'#fff8cf');glow.addColorStop(.22,'#efb05599');glow.addColorStop(1,'#ffda7e00')
   g.globalAlpha=.35+.65*weight
   g.fillStyle=glow;g.fillRect(-30,-30,60,60)
   g.fillStyle='#fffdf3';g.beginPath();g.arc(0,0,3.2,0,Math.PI*2);g.fill()
   g.restore()
   if(warm&&weight>0){
    // Atlas leaves a few connected stars just above the fold of its thread.
    const sky=[[.07,.47],[.138,.255],[.23,.33],[.28,.24],[.35,.32],[.46,.26]]
    g.save()
    g.strokeStyle='#ae7b3a';g.lineWidth=.85
    g.translate(w*(.035*(p-.5)),h*(compact?.57:.04))
    const span=compact?w*.82:w*.65,depth=compact?h*.44:h
    const appear=weight*(.38+.62*Math.sin(p*Math.PI))
    for(let i=0;i<sky.length;i++){
     const [x,y]=sky[i],sx=x*span,sy=y*depth
     const fade=clamp(appear*2-i*.15)
     if(i){
      const [a,b]=sky[i-1]
      g.beginPath();g.moveTo(a*span,b*depth);g.lineTo(sx,sy)
      g.globalAlpha=.41*fade;g.stroke()
     }
     g.globalAlpha=fade;g.fillStyle='#b17a3e'
     g.beginPath();g.arc(sx,sy,i%2?2.1:1.45,0,Math.PI*2);g.fill()
    }
    g.restore()
   }
  }
  return (progress,now)=>{
   const p=progress(flow),lift=progress(editor)
   const width=canvas.clientWidth,height=canvas.clientHeight,dpr=Math.min(2,devicePixelRatio)
   mix=glide(now)
   trail=silk(p,now)-p
   const panel=view(now)
   editor.style.setProperty('--view',panel)
   editor.toggleAttribute('data-blending',panel!==Number(walk.hidden))
   editor.style.setProperty('--lift',(lift-.5)*18+'%')
   flow.style.setProperty('--mix',mix)
   flow.style.setProperty('--breath',reduce.matches?1:.74+.26*Math.cos(p*5*Math.PI+mix*2))
   if((p===0||p===1)&&!reduce.matches){previous='';return}
   const key=[p,mix,trail,width,height,dpr].join(',')
   if(!g||!width||!height||key===previous)return
   previous=key
   if(width!==w||height!==h||scale!==dpr){
    w=width;h=height;scale=dpr
    canvas.width=w*scale;canvas.height=h*scale
    g.setTransform(scale,0,0,scale,0,0)
   }
   g.clearRect(0,0,w,h)
   trace(p,1);trace(p,0)
  }
 }
 function lakeMotion(){
  const letter=$('.letter'),sun=$('.sunlight'),birds=$('.flight')
  const glide=swipe(lake,[...lake.querySelectorAll('[data-device-pick]')])
  const air=spring(19),paper=spring(24)
  lake.classList.add('gliding')
  return (progress,now)=>{
   const device=glide(now)
   const drift=progress(lake)-.5
   const angle=progress(letter)-.5
   const turn=paper(angle,now)
   const breeze=air(drift+device*.22,now)
   lake.style.setProperty('--device',device)
   sun.setAttribute('transform','translate(0 '+(-85*drift-18*breeze)+')')
   birds.setAttribute('transform','translate('+(-80*drift-88*breeze)+' '+(-38*breeze)+')')
   letter.style.transform='translateY('+(-30*angle-18*turn)+'px) rotate('+(-9*turn)+'deg)'
  }
 }
 function meterMotion(){
  const bar=ledger.querySelector('.tokenBar'),hearth=$('#hearth')
  const glide=swipe(hearth.querySelector('.verse'),[...hearth.querySelectorAll('[data-poem]')])
  const fill=spring(23)
  hearth.classList.add('gliding')
  let last
  return (progress,now)=>{
   const scene=glide(now)
   const reveal=reduce.matches?1:smooth(clamp(progress(ledger)*2.6))
   bar.style.transform='scaleX('+(reveal*.62+fill(reveal,now)*.38)+')'
   if(scene===last)return
   last=scene
   hearth.style.setProperty('--scene',scene)
   hearth.dispatchEvent(new CustomEvent('coast',{detail:scene}))
  }
 }
})()
