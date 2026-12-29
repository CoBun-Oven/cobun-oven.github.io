(()=>{
 const previous={'#research':'/research/','#products':'/products/','#hearth':'/products/hearth/','#cobun':'/products/cobun/','#about':'/about/'}
 function legacy(){if(location.pathname==='/'&&Object.hasOwn(previous,location.hash))location.replace(previous[location.hash])}
 legacy();window.addEventListener('hashchange',legacy)
 // Procedural plates shared by the directories. Each is rendered only when visible.
 const reduce=matchMedia('(prefers-reduced-motion:reduce)')
 const {PI,sin,cos,pow}=Math
 for(const el of document.querySelectorAll('[data-art]')){
   const type=el.dataset.art,g=el.getContext('2d'),hot=type==='fire'
   let w,h,t=0,id=0,last=0,visible=false,x=0,y=0,ax=0,ay=0
   function draw(){
    if(!w||!h)return
    g.clearRect(0,0,w,h);g.save();g.translate(w*.5,h*.5)
    const d=Math.min(w*.295,h*.325)
    const grad=g.createLinearGradient(-d,-d,d,d)
    const colors=hot?['#fff5bc','#ffb341','#ff8950','#ffded5']:type==='bun'?['#fffef2','#fffdf3','#cddeff','#ffffff']:['#1c5c77','#2c6481','#7d7198','#cb6631']
    colors.forEach((c,i)=>grad.addColorStop(i/3,c))
    g.strokeStyle=grad
    const a=.55+x*.54+.16*sin(t*.52),b=-.37+y*.32
    const power=v=>Math.sign(v)*pow(Math.abs(v),.44)
    g.lineJoin='round'
    if(hot||type==='bun'){
     g.globalCompositeOperation='lighter'
     for(let i=0;i<95;i++){
       const u=i/95
       g.beginPath()
       if(hot){
        g.moveTo(-w*.55,h*(.14+.22*u))
        g.bezierCurveTo(-w*.1,h*(.55-.94*u),w*(-.09+.18*sin(t*.31)+x*.19),h*(-.94+u*.99+y*.23),w*.54,h*(.23-.51*u))
       }else{
        for(let k=0;k<=160;k++){
         const v=k/160-.5
         const s=Math.exp(-pow((v-.04-.12*x+.11*cos(u*3+t*.29))/.24,2))
         g.lineTo(v*w,h*(.23+u*.18-(.56+y*.15)*s*(.68+.32*cos(4*u+3*v+t*.37))+.11*sin(8*v-u*3+t*.4)))
        }
       }
       g.globalAlpha=.14+.52*pow(cos(5*u+t*.42),2);g.lineWidth=.95;g.stroke()
     }
    }else{
     const knot=type==='form2'||type==='model'
     for(let i=0;i<74;i++){
       const p=i/74*2*PI;g.beginPath()
       for(let j=0;j<=108;j++){
         const u=j/108*2*PI;let X,Y,Z
         if(type==='form1'){
          X=power(cos(u))*power(cos(p/2))*.86;Y=power(sin(u))*power(cos(p/2))*.86;Z=power(sin(p/2))*.86*Math.sign(cos(p*.5))
         }else if(knot){
          const r=.8+.43*cos(u*3+p);X=r*cos(u*2);Y=r*sin(u*2);Z=.59*sin(u*3+p)+.14*cos(u*2+t*.48)
         }else if(type==='form0'){
          const r=1+.23*cos(p+u*3);X=r*cos(u);Y=r*sin(u);Z=.55*sin(3*u+t*.34)+.29*sin(p+3*u)
         }else{
          X=(j/54-1)*w/d*.75;Y=.37*sin(X*2+p*.32+t*.38)+.13*(p-PI);Z=.14*cos(p*2+X)
         }
         const rx=X*cos(a)-Z*sin(a),rz=X*sin(a)+Z*cos(a),ry=Y*cos(b)-rz*sin(b),scale=d*5/(5+Y*sin(b)+rz*cos(b))
         g.lineTo(rx*scale,ry*scale)
       }
       g.lineWidth=.95;g.globalAlpha=.39+.24*cos(p);g.stroke()
     }
    }
    g.restore()
   }
   function tick(now){id=0;if(!visible||document.hidden||reduce.matches)return
    if(now-last>=42){t+=Math.min(65,now-last)/1e3;last=now;x+=(ax-x)*.12;y+=(ay-y)*.12;draw()}
    id=requestAnimationFrame(tick)
   }
   function play(){if(!id&&!reduce.matches&&visible&&!document.hidden)id=requestAnimationFrame(tick)}
   new ResizeObserver(()=>{const ratio=Math.min(devicePixelRatio,2);w=el.clientWidth;h=el.clientHeight;el.width=w*ratio;el.height=h*ratio;g.setTransform(ratio,0,0,ratio,0,0);draw()}).observe(el)
   new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;play()}).observe(el)
   document.addEventListener('visibilitychange',play);reduce.addEventListener('change',play)
   el.onpointermove=e=>{ax=e.offsetX/w-.5;ay=e.offsetY/h-.5};el.onpointerleave=()=>{ax=ay=0}
 }
})()

;(()=>{
 const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
 const still=matchMedia('(prefers-reduced-motion: reduce)')
 const small=matchMedia('(max-width: 800px)')
 const buttons=all('.drop'),header=$('header'),nav=$('#links')
 let closeTimer,openTimer
 function fold(active){
  clearTimeout(openTimer);clearTimeout(closeTimer)
  for(const button of buttons){
   button.setAttribute('aria-expanded',button===active)
   button.nextElementSibling.hidden=button!==active
  }
 }
 for(const b of buttons){
  const parent=b.parentElement
  b.onclick=()=>fold(b.nextElementSibling.hidden?b:null)
  parent.onpointerenter=e=>{
    if(small.matches||e.pointerType!=='mouse')return
    clearTimeout(closeTimer);clearTimeout(openTimer)
    openTimer=setTimeout(()=>fold(b),135)
  }
  parent.onpointerleave=()=>{
   clearTimeout(openTimer)
   if(!small.matches)closeTimer=setTimeout(()=>fold(),170)
  }
  parent.onkeydown=e=>{
   if(e.key==='ArrowDown'&&e.target.closest('.navitem')===parent){
    e.preventDefault();fold(b)
    const links=[...b.nextElementSibling.children]
    links[(links.indexOf(e.target)+1)%links.length].focus()
   }
  }
 }
 const labels=all('[data-label]')
 labels.forEach(b=>b.dataset.orig=b.getAttribute('aria-label'))
 function translate(){for(const b of labels)b.setAttribute('aria-label',document.documentElement.lang==='en'?b.dataset.orig:b.dataset.label)}
 translate();document.addEventListener('locale',translate)
 document.addEventListener('click',e=>{if(!e.target.closest('.navitem'))fold()})
 document.addEventListener('focusin',e=>{if(!e.target.closest('.navitem:has(.drop[aria-expanded=true])'))fold()})
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
   const b=buttons.find(b=>!b.nextElementSibling.hidden)
   if(b&&!small.matches)b.focus()
   if(small.matches&&e.target.closest('nav'))$('#hamb').focus()
   fold()
  }
 })
 small.onchange=()=>{fold();nav.classList.remove('open');$('#hamb').setAttribute('aria-expanded','false')}
 const pin=()=>header.classList.toggle('pin',window.scrollY>24)
 if(!$('.passage')){addEventListener('scroll',pin,{passive:true});pin()}
 const zoom=$('.zoom'),box=$('#lightbox')
 if(zoom){
  zoom.onclick=()=>{box.querySelector('img').src=zoom.querySelector('img').src;box.showModal()}
  box.querySelector('button').onclick=()=>box.close()
  box.onclick=e=>{if(e.target===box)box.close()}
 }
 const caps=all('.cap')
 function pick(b){
  if(b.getAttribute('aria-expanded')==='true')return
  for(const k of caps){
   k.setAttribute('aria-expanded',b===k)
   k.nextElementSibling.hidden=k!==b
   $('#'+k.getAttribute('aria-controls')).hidden=k!==b
  }
  $('.showcase').dataset.tone=b.dataset.tone
  const panel=$('#'+b.getAttribute('aria-controls'))
  if(!still.matches){
   panel.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.7,.3,1)'})
   b.nextElementSibling.animate([{opacity:0},{opacity:1}],{duration:340})
  }
 }
 caps.forEach((b,i)=>{
  b.onclick=()=>pick(b)
  b.onkeydown=e=>{
   if(!['ArrowDown','ArrowUp'].includes(e.key))return
   e.preventDefault();const n=caps[(i+caps.length+(e.key==='ArrowDown'?1:-1))%caps.length]
   n.focus();pick(n)
  }
 })
 all('[data-peek]').forEach(b=>b.onclick=()=>{
   all('[data-peek]').forEach(k=>k.setAttribute('aria-pressed',k===b))
   $('.zoom img').src='/media/'+b.dataset.peek+'.png'
 })
})()
