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
 // Write once as the footer arrives. With no script or reduced motion the full mark is visible.
 const signature=$('footer .signature')
 if(signature&&!still.matches&&'IntersectionObserver' in window){
  const footer=signature.closest('footer')
  const strokes=all('.signature mask path')
  const lengths=strokes.map(stroke=>stroke.getTotalLength()+80)
  // Give the two short strokes their own lift, then ease the pen to rest.
  const delays=[0,1570,2110],durations=[1460,440,310]
  const end=delays[2]+durations[2]
  let drawn=0,target=0,frame=0,last=0
  function write(time){
   frame=0
   const step=last?Math.min(40,time-last):16
   last=time
   drawn=Math.min(target,drawn+step)
   strokes.forEach((stroke,i)=>{
    const t=Math.max(0,Math.min(1,(drawn-delays[i])/durations[i]))
    const progress=t+.46*t*(1-t)*(2*t-1)
    stroke.style.strokeDashoffset=lengths[i]*(1-progress)
   })
   if(drawn<target)frame=requestAnimationFrame(write)
   else last=0
  }
  const reveal=new IntersectionObserver(entries=>{
   for(const entry of entries){
    if(still.matches||entry.intersectionRatio<=.16)continue
    target=Math.max(target,Math.min(1,(entry.intersectionRatio-.16)/.72)*end)
    if(!frame&&drawn<target)frame=requestAnimationFrame(write)
    if(target===end)reveal.disconnect()
   }
  },{threshold:Array.from({length:61},(_,i)=>i/60)})
  strokes.forEach((stroke,i)=>{
   stroke.style.strokeDasharray=lengths[i]
   stroke.style.strokeDashoffset=lengths[i]
  })
  reveal.observe(signature)
  function light(event){
   if(event.pointerType!=='mouse')return
   const box=signature.getBoundingClientRect()
   const offset=(v,size)=>Math.tanh(v/size-.5)
   signature.style.setProperty('--shade-x',-3*offset(event.clientX-box.left,box.width)+'px')
   signature.style.setProperty('--shade-y',1.5-2*offset(event.clientY-box.top,box.height)+'px')
  }
  function rest(){
   signature.style.removeProperty('--shade-x')
   signature.style.removeProperty('--shade-y')
  }
  footer.addEventListener('pointermove',light)
  footer.addEventListener('pointerleave',rest)
  still.addEventListener('change',()=>{
   reveal.disconnect()
   cancelAnimationFrame(frame)
   for(const stroke of strokes)stroke.removeAttribute('style')
   footer.removeEventListener('pointermove',light)
   footer.removeEventListener('pointerleave',rest)
   rest()
  },{once:true})
 }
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
   const next='/media/'+b.dataset.peek+'.png',img=$('.zoom img')
   all('[data-peek]').forEach(k=>k.setAttribute('aria-pressed',k===b))
   if(img&&!img.src.endsWith(next)){
    img.src=next
    if(!matchMedia('(prefers-reduced-motion:reduce)').matches)
     img.animate([{opacity:.72,transform:'scale(.994)'},{opacity:1,transform:'none'}],{duration:220,easing:'cubic-bezier(.22,.75,.27,1)'})
   }
 })

 // Site-wide top paper search curtain (⌘K / Ctrl+K / `/`). Lazy-loads /search.json on first open.
 const searchBtn=$('#searchToggle'),curtain=$('#searchCurtain'),scrim=$('#searchScrim')
 if(searchBtn&&curtain&&scrim){
  const input=$('#searchInput'),list=$('#searchResults')
  const clearBtn=curtain.querySelector('.searchClear'),closeBtn=curtain.querySelector('.searchClose')
  const kindLabels={
   product:['Product','产品'],research:['Research','研究'],
   note:['Note','手记'],update:['Update','动态'],page:['Page','页面']
  }
  const enPlaceholder=input.placeholder
  let index=null,loading=null,active=-1,matches=[],closeTimer=0,fadeTimer=0,returnTo=null,themeMeta=null
  const isZh=()=>document.documentElement.lang!=='en'
  const isOpen=()=>!curtain.hidden&&!curtain.classList.contains('is-closing')
  const overSea=()=>document.body.classList.contains('front')&&(document.body.classList.contains('inStudy')||window.scrollY<window.innerHeight*.85)
  const setSafariTint=on=>{
   if(on){
    const sea=overSea()
    const dark=sea&&(document.body.classList.contains('starlit')||document.body.classList.contains('inStudy'))
    const color=dark?'#182538':sea?'#cedced':'#f3f5f9'
    if(!themeMeta){
     themeMeta=document.createElement('meta')
     themeMeta.name='theme-color'
     document.head.append(themeMeta)
    }
    themeMeta.content=color
   }else if(themeMeta){
    themeMeta.remove();themeMeta=null
   }
  }
  const arrowSvg=()=>{
   const ns='http://www.w3.org/2000/svg'
   const svg=document.createElementNS(ns,'svg')
   svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('fill','none')
   svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round')
   const p=document.createElementNS(ns,'path')
   p.setAttribute('d','M5 12h14m-5-5 5 5-5 5')
   svg.append(p)
   return svg
  }
  const syncSearchLocale=()=>{
   input.placeholder=isZh()?(input.dataset.placeholderZh||enPlaceholder):enPlaceholder
   if(!curtain.hidden)render()
  }
  function loadIndex(){
   if(index)return Promise.resolve(index)
   const v=new URL(document.querySelector('script[src*="/routes.js"]').src).search
   loading??=fetch('/search.json'+v).then(r=>r.ok?r.json():[]).then(data=>{index=data;return data}).catch(()=>[])
   return loading
  }
  function highlight(el,text,terms){
   el.textContent=''
   if(!terms.length){el.textContent=text;return}
   const low=text.toLowerCase()
   let pos=0
   while(pos<text.length){
    let best=-1,len=0
    for(const t of terms){
     const at=low.indexOf(t,pos)
     if(at!==-1&&(best===-1||at<best)){best=at;len=t.length}
    }
    if(best===-1){el.append(document.createTextNode(text.slice(pos)));break}
    if(best>pos)el.append(document.createTextNode(text.slice(pos,best)))
    const mark=document.createElement('mark')
    mark.textContent=text.slice(best,best+len)
    el.append(mark)
    pos=best+len
   }
  }
  function setActive(n){
   const items=[...list.querySelectorAll('.searchItem')]
   if(!items.length){active=-1;return}
   active=(n+items.length)%items.length
   items.forEach((a,i)=>a.setAttribute('aria-selected',String(i===active)))
   items[active].scrollIntoView({block:'nearest'})
  }
  function buildItem(item,i,terms,zh,showKind,preselect){
   const [title,desc]=zh?item.zh:item.en
   const a=document.createElement('a')
   a.className='searchItem';a.href=item.u;a.setAttribute('role','option')
   a.setAttribute('aria-selected',String(preselect&&i===0))
   if(item.k==='product'){
    const slug=item.u.split('/')[2]
    if(slug)a.dataset.tone=slug
   }
   const copy=document.createElement('div');copy.className='searchCopy'
   const head=document.createElement('div');head.className='searchHead'
   const strong=document.createElement('strong');highlight(strong,title,terms)
   head.append(strong)
   const inlineMeta=!showKind&&item.m
   if(inlineMeta){
    const meta=document.createElement('span');meta.className='searchMeta'
    meta.textContent=inlineMeta
    head.append(meta)
   }
   const span=document.createElement('span');highlight(span,desc,terms)
   copy.append(head,span)
   const aside=document.createElement('div');aside.className='searchAside'
   if(showKind){
    const meta=document.createElement('span');meta.className='searchMeta'
    meta.textContent=(kindLabels[item.k]||kindLabels.page)[Number(zh)]
    aside.append(meta)
   }
   const go=document.createElement('span');go.className='searchGo';go.setAttribute('aria-hidden','true')
   go.append(arrowSvg())
   aside.append(go)
   a.append(copy,aside)
   a.onpointerenter=()=>{if(active!==i)setActive(i)}
   a.onclick=()=>closeSearch(true)
   return a
  }
  function render(){
   const q=input.value.trim(),low=q.toLowerCase(),zh=isZh()
   clearBtn.hidden=!q
   list.textContent=''
   if(!index){
    const msg=document.createElement('div');msg.className='searchEmpty'
    msg.textContent=zh?'正在准备索引…':'Loading…'
    list.append(msg);return
   }
   const terms=low?low.split(/\s+/).filter(Boolean):[]
   if(!terms.length){
    const columns=document.createElement('div');columns.className='searchColumns'
    const groups=[
     ['01',['Products','产品'],index.filter(item=>item.f&&item.k==='product')],
     ['02',['Research','研究'],index.filter(item=>item.f&&item.k==='research')],
     ['03',['Notes & updates','手记与动态'],[...index.filter(item=>item.f&&item.k==='update'),...index.filter(item=>item.f&&item.k==='note')]]
    ]
    matches=[]
    for(const [num,label,rows] of groups){
     if(!rows.length)continue
     const col=document.createElement('div');col.className='searchCol'
     const head=document.createElement('div');head.className='searchGroup'
     const idx=document.createElement('span');idx.className='searchIdx';idx.setAttribute('aria-hidden','true');idx.textContent=num
     const text=document.createElement('span');text.textContent=label[Number(zh)]
     head.append(idx,text)
     col.append(head)
     for(const item of rows){
      col.append(buildItem(item,matches.length,terms,zh,false,false))
      matches.push(item)
     }
     columns.append(col)
    }
    list.append(columns)
    active=-1
    return
   }
   matches=index.map(item=>{
    const main=zh?item.zh:item.en,alt=zh?item.en:item.zh
    const title=main[0].toLowerCase(),desc=main[1].toLowerCase(),extra=main[2].toLowerCase()
    const allText=(title+' '+desc+' '+extra+' '+alt.join(' ').toLowerCase())
    if(!terms.every(t=>allText.includes(t)))return null
    let score=0
    for(const t of terms){
     if(title===t)score+=100
     else if(title.startsWith(t))score+=50
     else if(title.includes(t))score+=30
     else if(desc.includes(t))score+=15
     else if(alt[0].toLowerCase().includes(t))score+=24
     else score+=5
    }
    return {item,score}
   }).filter(Boolean).sort((a,b)=>b.score-a.score).slice(0,8).map(x=>x.item)
   if(!matches.length){
    const empty=document.createElement('div');empty.className='searchEmpty'
    empty.textContent=zh?'没有找到匹配内容':'No matching pages'
    list.append(empty);active=-1;return
   }
   const wrap=document.createElement('div');wrap.className='searchList'
   matches.forEach((item,i)=>wrap.append(buildItem(item,i,terms,zh,true,true)))
   list.append(wrap)
   active=0
  }
  function openSearch(){
   clearTimeout(closeTimer);clearTimeout(fadeTimer)
   curtain.classList.remove('is-closing');scrim.classList.remove('is-closing')
   fold()
   if(nav.classList.contains('open')){nav.classList.remove('open');$('#hamb').setAttribute('aria-expanded','false')}
   if(curtain.hidden){
    returnTo=document.activeElement
    curtain.hidden=false;scrim.hidden=false
   }
   searchBtn.setAttribute('aria-expanded','true')
   const sea=overSea()
   document.body.classList.toggle('is-search-sea',sea)
   document.body.classList.add('is-search-open','is-search-fade')
   setSafariTint(true)
   syncSearchLocale()
   input.focus({preventScroll:true});input.select()
   loadIndex().then(()=>{if(!curtain.hidden)render()})
  }
  function closeSearch(immediate=false){
   if(curtain.hidden)return
   clearTimeout(closeTimer);clearTimeout(fadeTimer)
   searchBtn.setAttribute('aria-expanded','false')
   document.body.classList.remove('is-search-open')
   const finish=()=>{
    curtain.classList.remove('is-closing');scrim.classList.remove('is-closing')
    curtain.hidden=true;scrim.hidden=true
    document.body.classList.remove('is-search-sea')
    setSafariTint(false)
    fadeTimer=setTimeout(()=>document.body.classList.remove('is-search-fade'),immediate?0:240)
    if(!immediate&&returnTo instanceof HTMLElement&&returnTo.isConnected)returnTo.focus({preventScroll:true})
   }
   if(immediate||still.matches){finish();return}
   curtain.classList.add('is-closing');scrim.classList.add('is-closing')
   closeTimer=setTimeout(finish,165)
  }
  searchBtn.onclick=()=>isOpen()?closeSearch():openSearch()
  closeBtn.onclick=()=>closeSearch()
  scrim.onclick=()=>closeSearch()
  clearBtn.onclick=()=>{input.value='';render();input.focus({preventScroll:true})}
  input.oninput=render
  input.onkeydown=e=>{
   if(e.key==='Escape'){e.preventDefault();closeSearch()}
   else if(e.key==='ArrowDown'){e.preventDefault();setActive(active+1)}
   else if(e.key==='ArrowUp'){e.preventDefault();setActive(active<0?matches.length-1:active-1)}
   else if(e.key==='Enter'){
    const idx=active>=0?active:0
    const target=list.querySelectorAll('.searchItem')[idx]
    if(target){e.preventDefault();closeSearch(true);location.assign(target.href)}
   }
  }
  document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&isOpen()){e.preventDefault();closeSearch();return}
   if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){
    if(document.querySelector('dialog[open]'))return
    e.preventDefault()
    if(isOpen())closeSearch();else openSearch()
    return
   }
   if(e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!isOpen()&&!document.querySelector('dialog[open]')){
    const tag=document.activeElement?.tagName
    if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||document.activeElement?.isContentEditable)return
    e.preventDefault();openSearch()
   }
  })
  document.addEventListener('locale',syncSearchLocale)
  syncSearchLocale()
 }
})()
