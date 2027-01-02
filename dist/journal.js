// Only a same-tab trip from the list may use Back. A shared URL always
// keeps the ordinary link to the archive, including when storage is blocked.
(()=>{
 const key='oven:news-visit'
 const primary=e=>!e.defaultPrevented&&e.button===0&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey
 const back=document.querySelector('.backNews')
 if(!back){
  document.addEventListener('click',event=>{
   const post=event.target.closest('a.leadPost,a.postLine')
   if(!post||!primary(event))return
   try{
    sessionStorage.setItem(key,JSON.stringify({from:location.href,to:post.href}))
    history.replaceState({...history.state,reading:{href:post.href,top:post.getBoundingClientRect().top,
     keyboard:event.detail===0}},'')
   }catch{}
  })
  addEventListener('pageshow',()=>{
   const item=history.state?.reading
   if(!item)return
   const post=[...document.querySelectorAll('.postLine,.leadPost')].find(a=>a.href===item.href)
   if(!post)return
   history.replaceState({...history.state,reading:null},'')
   requestAnimationFrame(()=>{
    const top=Math.min(innerHeight-74,Math.max(74,item.top))
    const delta=post.getBoundingClientRect().top-top
    if(Math.abs(delta)>1)scrollBy({top:delta,behavior:'instant'})
    if(item.keyboard)post.focus({preventScroll:true})
   })
  })
  return
 }
 try{
  const trip=JSON.parse(sessionStorage.getItem(key))
  sessionStorage.removeItem(key)
  if(trip?.to===location.href&&trip.from===document.referrer&&history.length>1)
   history.replaceState({...history.state,fromNews:trip.from},'')
 }catch{}
 if(!history.state?.fromNews)return
 back.href=history.state.fromNews
 const label=back.querySelector('span')
 function translate(){label.textContent=document.documentElement.lang==='en'?'Back to list':'返回列表'}
 translate()
 document.addEventListener('locale',translate)
 back.addEventListener('click',event=>{
  if(!primary(event))return
  event.preventDefault()
  history.back()
 })
})()

// This is a local, bounded edit. Do not send input to the feed, URL or storage.
;(()=>{
 const demo=document.querySelector('.revise')
 if(!demo)return
 const word=demo.querySelector('input'),submit=demo.querySelector('button[type=submit]')
 const preview=demo.querySelector('.buttonSample'),code=demo.querySelector('code')
 const initial=()=>document.documentElement.lang==='en'?'Send':'发送'
 const preset=()=>document.documentElement.lang==='en'?'Set sail':'出发'
 let changed=false,edited=false
 function validate(){submit.disabled=!word.value.trim()||word.value.trim()===preview.textContent}
 function show(value){
  preview.textContent=value
  code.textContent='<button>'+value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')+'</button>'
  validate()
 }
 function translate(){
  if(!edited)word.value=preset()
  if(!changed)show(initial())
  else if(!edited)show(preset())
  validate()
 }
 word.oninput=()=>{edited=true;validate()}
 demo.querySelector('form').onsubmit=event=>{
  event.preventDefault()
  if(submit.disabled)return
  show(word.value.trim());changed=true
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches)
   preview.animate([{transform:'scale(.94)'},{transform:'scale(1)'}],{duration:280,easing:'ease-out'})
 }
 demo.querySelector('.revisionFoot button').onclick=()=>{
  edited=changed=false;translate();word.focus({preventScroll:true});word.select()
 }
 document.addEventListener('locale',translate)
 translate()
 demo.hidden=false
})()
