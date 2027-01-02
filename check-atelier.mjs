// Run against a locally served build with Playwright WebKit. No online requests required.
import {after, test} from 'node:test'
import assert from 'node:assert/strict'
const {webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const base=process.env.PREVIEW_URL||'http://127.0.0.1:8000/'
const browser=await webkit.launch({headless:true})
after(()=>browser.close())

for(const [width,height] of [[390,844],[820,1024],[1320,820]]){
 test('Lakeside study '+width+' × '+height,async t=>{
  const phone=width<600
  const page=await browser.newPage({viewport:{width,height},hasTouch:phone,isMobile:phone,
   locale:phone?'zh-CN':'en-US',reducedMotion:phone?'reduce':'no-preference'})
  t.after(()=>page.close())
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  const act=selector=>page.locator(selector)[phone?'tap':'click']()
  await page.goto(base)
  await act('#sky')
  await act('[data-scene="1"]')
  await act('.journeyLink')
  await page.waitForFunction(()=>Math.abs(scrollY-document.querySelector('#atelier').offsetTop)<2)
  assert.equal(await page.locator('.hero').getAttribute('data-sky'),'1')
  assert.equal(await page.locator('.spot').count(),7)
  assert.equal(await page.locator('.objects').evaluate(el=>el.inert),false)
  assert.equal(await page.locator('#find,.inscription,.spot[title],.spot > *').count(),0)
  for(const lang of ['en','zh-CN']){
   if(await page.locator('html').getAttribute('lang')!==lang)await act('#language')
   assert.equal(await page.locator('.journal').getAttribute('aria-label'),lang==='en'?'Research notes':'研究笔记')
   assert.deepEqual(await page.locator('.spot').evaluateAll(items=>items.filter(el=>{
    const {left,right,top,bottom}=el.getBoundingClientRect()
    const hit=document.elementFromPoint((left+right)/2,(top+bottom)/2)
    return hit!==el||!el.ariaLabel||el.textContent||getComputedStyle(el).cursor!=='default'
   }).map(el=>el.className)),[])
  }
  if(!phone){
   for(const target of ['.laptop','.fireplace']){
    await page.locator(target).hover()
    assert.equal(await page.locator(target).evaluate(el=>getComputedStyle(el,'::before').content),'none')
   }
  }
  await act('.puzzle')
  await page.locator('#star').focus()
  const yaw=await page.locator('#star').getAttribute('aria-valuenow')
  await page.keyboard.press('ArrowRight')
  await page.waitForFunction(old=>document.querySelector('#star').getAttribute('aria-valuenow')!==old,yaw)
  await page.locator('#parts').focus()
  await page.keyboard.press('End')
  assert.equal(await page.locator('#parts').inputValue(),'100')
  await page.keyboard.press('Escape')
  await act('.roomBar a')
  await page.waitForFunction(()=>Math.abs(document.querySelector('#lab').getBoundingClientRect().top)<2)
  const link=phone?'#panel2 .mobileCopy a':'.chapter:nth-child(3) a'
  if(phone)await page.locator(link).evaluate(el=>el.scrollIntoView({block:'center'}))
  else await act('.chapter:nth-child(3) button')
  await page.waitForFunction(()=>document.querySelector('.chapter:nth-child(3) button').ariaExpanded==='true')
  await page.waitForFunction(()=>!document.getAnimations().some(a=>a instanceof CSSTransition&&a.playState==='running'))
  const y=await page.evaluate(()=>scrollY)
  await act(link)
  await page.waitForURL('**/products/hearth/')
  await page.goBack()
  await page.waitForFunction(pos=>Math.abs(scrollY-pos)<3,y,{timeout:3200})
  assert.deepEqual(errors,[])
 })
}

test('Room stays visually unchanged on hover and the laptop base opens CoBun',async t=>{
 const page=await browser.newPage({viewport:{width:1211,height:736},reducedMotion:'reduce'})
 t.after(()=>page.close())
 await page.goto(base+'#atelier')
 await page.waitForFunction(()=>!document.querySelector('.objects').inert)
 await page.evaluate(()=>document.fonts.ready)
 // Wait for the sticky header and initial canvas render before comparing pixels.
 await page.waitForFunction(()=>!document.getAnimations().some(a=>a instanceof CSSTransition&&a.playState==='running'))
 let before=await page.screenshot()
 for(let i=0;i<8;i++){
  const next=await page.screenshot()
  if(before.equals(next))break
  before=next
 }
 for(const target of await page.locator('.spot').all()){
  await target.hover()
  const after=await page.screenshot({animations:'disabled'})
  assert.ok(before.equals(after),'Unexpected hover effect on '+await target.getAttribute('class'))
 }
 const laptop=page.locator('.laptop')
 const {width,height}=await laptop.boundingBox()
 await laptop.click({position:{x:width*.57,y:height*.85}})
 await page.waitForURL('**/products/cobun/')
})

test('Each sky loads only its own artwork across all three compositions',async t=>{
 const page=await browser.newPage({viewport:{width:1320,height:820},reducedMotion:'reduce'})
 t.after(()=>page.close())
 const requests=[]
 page.on('request',r=>{if(r.url().includes('/media/atelier'))requests.push(new URL(r.url()).pathname)})
 const scenes=['','-aurora','-meteors','-tide']
 for(const [width,height,format] of [[1320,820,''],[820,1024,'-square'],[390,844,'-tall']]){
  await page.goto('about:blank')
  await page.setViewportSize({width,height})
  for(const [i,scene] of scenes.entries()){
   requests.length=0
   await page.goto(base+'?sky='+i+'#atelier')
   const file='/media/atelier'+scene+format+'.webp'
   await page.waitForFunction(path=>document.querySelector('#interior').src.includes(path),file,{timeout:4000})
   assert.deepEqual(requests,[file])
   assert.equal(await page.locator('.hero').getAttribute('data-sky'),String(i))
   assert.equal(await page.locator('#woodFire').evaluate(el=>{
    const rect=el.getBoundingClientRect()
    return document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2)?.classList.contains('fireplace')
   }),true)
  }
 }
})

test('Fire changes shape, holds still when paused and resumes on request',async t=>{
 const page=await browser.newPage({viewport:{width:1211,height:736},reducedMotion:'reduce'})
 t.after(()=>page.close())
 await page.goto(base+'?sky=1#atelier')
 await page.waitForFunction(()=>!document.querySelector('.objects').inert)
 const fire=page.locator('#woodFire')
 // Compare the silhouette of the luminous core, independently of the page glow.
 const silhouette=()=>fire.evaluate(el=>{
  const ctx=el.getContext('2d'),pixels=ctx.getImageData(0,0,el.width,el.height).data
  let result=''
  for(let i=1;i<pixels.length;i+=16)result+=pixels[i]>150&&pixels[i+2]>160?'1':'0'
  return result
 })
 const pause=page.locator('.roomPause')
 const before=await silhouette()
 assert.ok(before.includes('1')&&before.includes('0'))
 await page.waitForTimeout(165)
 assert.equal(await silhouette()===before,true)
 await pause.click()
 await page.waitForTimeout(480)
 const after=await silhouette()
 let gained=0,lost=0
 for(let i=0;i<before.length;i++){
  if(after[i]>before[i])gained++
  if(after[i]<before[i])lost++
 }
 assert.ok(gained>30&&lost>30,'A brightness change alone cannot move both edges')
 await pause.click()
 await page.waitForFunction(()=>document.querySelector('.roomPause').ariaPressed==='true')
 const frozen=await silhouette()
 await page.waitForTimeout(220)
 assert.equal(await silhouette()===frozen,true)
})

test('A missing night painting falls back to the study, keeping the selected sky',async t=>{
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
 t.after(()=>page.close())
 await page.route('**/atelier-meteors-tall.webp*',route=>route.abort())
 await page.goto(base+'?sky=2#atelier')
 await page.waitForFunction(()=>!document.querySelector('.objects').inert,null,{timeout:3500})
 assert.match(await page.locator('#interior').getAttribute('src'),/atelier-tall\.webp/)
 assert.equal(await page.locator('.hero').getAttribute('data-sky'),'2')
})

test('A slow earlier choice cannot replace the latest room',async t=>{
 const page=await browser.newPage({viewport:{width:1280,height:720},reducedMotion:'reduce'})
 t.after(()=>page.close())
 await page.goto(base+'?sky=0')
 let release
 const gate=new Promise(resolve=>{release=resolve})
 t.after(()=>release())
 await page.route('**/atelier-aurora.webp*',async route=>{
  await gate
  await route.continue()
 })
 const select=async i=>{
  await page.locator('#sky').click()
  await page.locator('[data-scene="'+i+'"]').click()
 }
 const delayed=page.waitForResponse(r=>r.url().includes('atelier-aurora.'))
 await select(1)
 await select(3)
 await page.waitForFunction(()=>document.querySelector('#interior').src.includes('atelier-tide.'))
 release()
 await delayed
 await page.locator('.journeyLink').click()
 await page.waitForFunction(()=>!document.querySelector('.objects').inert)
 assert.match(await page.locator('#interior').getAttribute('src'),/atelier-tide\.webp/)
 await page.locator('.painting').click()
 await page.locator('#restore').click()
 await page.waitForFunction(()=>document.querySelector('#interior').src.includes('atelier.webp'))
 assert.equal(await page.locator('.hero').getAttribute('data-sky'),'0')
})

test('Header changes with the camera, and manual scrolling cancels the product transition',async t=>{
 const page=await browser.newPage({viewport:{width:1211,height:736},reducedMotion:'no-preference'})
 t.after(()=>page.close())
 page.setDefaultTimeout(5000)
 await page.goto(base)
 await page.waitForFunction(()=>document.querySelector('#interior').naturalWidth>0)
 await page.evaluate(()=>scrollTo({top:35,behavior:'instant'}))
 await page.waitForTimeout(100)
 assert(await page.evaluate(()=>!document.body.classList.contains('inStudy')&&!document.querySelector('header').classList.contains('pin')))
 await page.locator('.journeyLink').click()
 await page.waitForFunction(()=>Math.abs(scrollY-document.querySelector('#atelier').offsetTop)<2)
 assert(await page.evaluate(()=>document.body.classList.contains('inStudy')&&document.querySelector('header').classList.contains('pin')))
 await page.locator('.laptop').hover()
 await page.waitForFunction(()=>document.getAnimations().some(a=>a.animationName==='catchLight'))
 await page.locator('.roomBar a').click()
 await page.waitForFunction(()=>document.querySelector('#lab').getBoundingClientRect().top<innerHeight*.85)
 const stopped=await page.evaluate(()=>{
  window.dispatchEvent(new WheelEvent('wheel',{deltaY:-20}))
  return scrollY
 })
 await page.waitForTimeout(750)
 assert.equal(await page.evaluate(()=>scrollY),stopped)
})

for(const [width,height] of [[1211,736],[390,844]]){
 test('Study transitions cleanly onto flat paper at '+width,async t=>{
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference',hasTouch:width<600})
  t.after(()=>page.close())
  await page.goto(base+'#atelier')
  await page.waitForFunction(()=>!document.querySelector('.objects').inert)
  assert.equal(await page.locator('.tide').count(),0)
  await page.evaluate(()=>{
   const lab=document.querySelector('#lab')
   scrollTo({top:scrollY+lab.getBoundingClientRect().top,behavior:'instant'})
  })
  await page.waitForFunction(()=>!document.body.classList.contains('inStudy'))
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await page.evaluate(()=>{
   scrollTo({top:document.querySelector('#atelier').offsetTop,behavior:'instant'})
  })
  await page.waitForFunction(()=>!document.querySelector('.objects').inert)
  await page.locator('.roomPause').click()
  assert.equal(await page.locator('.roomPause').getAttribute('aria-pressed'),'true')
  await page.locator('.roomPause').click()
  assert.equal(await page.locator('.roomPause').getAttribute('aria-pressed'),'false')
 })
}
