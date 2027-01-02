// Run with the same WebKit and local preview settings as check-atelier.mjs.
import {after,test} from 'node:test'
import assert from 'node:assert/strict'
const {webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const base=process.env.PREVIEW_URL||'http://127.0.0.1:8000/'
const browser=await webkit.launch({headless:true})
after(()=>browser.close())

async function preview(t,width,reduce=false){
 const phone=width<500
 const page=await browser.newPage({viewport:{width,height:phone?844:736},locale:phone?'zh-CN':'en-US',
  hasTouch:phone,isMobile:phone,reducedMotion:reduce?'reduce':'no-preference'})
 const errors=[]
 page.setDefaultTimeout(6000)
 page.on('pageerror',error=>errors.push(error.message))
 page.on('response',response=>{if(response.status()>=400)errors.push(response.url())})
 t.after(async()=>{await page.close();assert.deepEqual(errors,[])})
 return page
}

async function checkPlate(page,selector,expected){
 const img=page.locator(selector+' img').first()
 const plate=await img.evaluate(async el=>{
  await el.decode()
  return [new URL(el.src).pathname,el.naturalWidth,el.naturalHeight]
 })
 assert.deepEqual(plate,[expected,1344,756])
 return plate[0]
}

for(const width of [390,1211]){
 test('Notebook artwork transitions cleanly from research index and returns to the same crop at '+width,async t=>{
  const page=await preview(t,width)
  const act=selector=>page.locator(selector)[width<500?'tap':'click']()
  await page.goto(new URL('research/#areas',base).href)
  const card='#study-agent-systems'
  await page.locator(card).evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
  await page.waitForSelector(card+'.active')
  const src=await checkPlate(page,card,'/media/research-agents.jpg')
  const before=await page.evaluate(()=>scrollY)
  const supports=await page.evaluate(()=>'onpagereveal' in window&&'CSSViewTransitionRule' in window)
  await act(card)
  await page.waitForURL('**/agent-systems/')
  if(supports){
   await page.waitForSelector('.movingArt img')
   assert.equal(new URL(await page.locator('.movingArt img').first().getAttribute('src'),base).pathname,src)
  }
  await page.waitForSelector('.movingArt',{state:'detached'})
  assert.equal(await checkPlate(page,'.windowPainting',src),src)
  await act('.returnIndex')
  await page.waitForURL('**/research/#areas')
  await page.waitForFunction(y=>Math.abs(scrollY-y)<2,before)
  await page.waitForSelector('.movingArt',{state:'detached'})
  assert.equal(await page.locator('.studyCard.active').getAttribute('id'),card.slice(1))
  assert.equal(await page.locator('.studyCard:focus-visible').count(),0)
 })
}

test('Reduced motion keeps the keyboard path and focus',async t=>{
 const page=await preview(t,1211,true)
 await page.goto(new URL('research/',base).href)
 const card=page.locator('#study-agent-systems')
 await card.focus()
 await page.keyboard.press('Enter')
 await page.waitForURL('**/agent-systems/')
 assert.equal(await page.locator('.movingArt').count(),0)
 await page.locator('.returnIndex').press('Enter')
 await page.waitForURL('**/research/')
 await page.waitForFunction(()=>document.activeElement.id==='study-agent-systems')
})

test('Manual input cancels both the journey and the moving picture',async t=>{
 const page=await preview(t,1211)
 await page.goto(base)
 await page.waitForFunction(()=>document.querySelector('#interior').naturalWidth>0)
 await page.locator('.journeyLink').click()
 await page.waitForFunction(()=>scrollY>50)
 await page.keyboard.press('Escape')
 const stopped=await page.evaluate(()=>scrollY)
 await page.waitForTimeout(200)
 assert.equal(await page.evaluate(()=>scrollY),stopped)
 assert.ok(stopped<await page.locator('#atelier').evaluate(el=>el.offsetTop))
 await page.goto(new URL('research/',base).href)
 await page.locator('#study-spatial-intelligence').click()
 await page.waitForURL('**/spatial-intelligence/')
 if(await page.evaluate(()=>'onpagereveal' in window&&'CSSViewTransitionRule' in window)){
  await page.waitForSelector('.movingArt')
  await page.keyboard.press('Escape')
  assert.equal(await page.locator('.movingArt').count(),0)
  assert.equal(await page.locator('.windowPainting').evaluate(el=>getComputedStyle(el).opacity),'1')
 }
})

test('A direct mobile visit returns to the matching illustration without a tap outline',async t=>{
 const page=await preview(t,390)
 await page.goto(new URL('research/agent-systems/',base).href)
 await page.locator('.returnIndex').tap()
 await page.waitForURL('**/research/#study-agent-systems')
 await page.waitForSelector('#study-agent-systems.active')
 await page.waitForSelector('.movingArt',{state:'detached'})
 const offset=await page.locator('#study-agent-systems .studyArt').evaluate(el=>{
  const {top,height}=el.getBoundingClientRect()
  return top+height/2-innerHeight/2
 })
 assert.ok(Math.abs(offset)<12)
 assert.equal(await page.locator('.studyCard:focus-visible').count(),0)
})

for(const width of [320,390,1211]){
 test('Spatial intelligence artwork, 3D geometry study and clean copy at '+width,async t=>{
  const page=await preview(t,width)
  await page.goto(new URL('research/spatial-intelligence/',base).href)
  await checkPlate(page,'.windowPainting','/media/research-spatial.jpg')
  assert.equal(await page.locator('.crossing,.clearance').count(),0)
  const details=page.locator('.geometry')
  await details.locator('summary').click()
  assert.equal(await details.getAttribute('open'),'')
  assert.ok(await page.locator('#prism').isVisible())
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 })
 test('Reading order, artwork and house punctuation under reduced motion at '+width,async t=>{
  const page=await preview(t,width,true)
  await page.goto(new URL('research/#notes',base).href)
  const links=await page.locator('.noteIndex a').evaluateAll(nodes=>nodes.map(el=>el.href))
  assert.deepEqual(links.map(link=>new URL(link).pathname.split('/')[2]),['spatial-intelligence','model-architectures','agent-systems'])
  const plates=['/media/research-spatial.jpg','/media/research-architecture.jpg','/media/research-agents.jpg']
  for(const [i,url] of links.entries()){
   await page.goto(url)
   await page.waitForFunction(()=>document.querySelector('#note').getBoundingClientRect().top<innerHeight*.5)
   await checkPlate(page,'.windowPainting',plates[i])
   assert.equal(await page.locator('.next').getAttribute('href'),new URL(links[(i+1)%3]).pathname)
   for(let j=0;j<2;j++){
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    if(await page.locator('html').getAttribute('lang')==='zh-CN'){
     const text=await page.locator('.essay').innerText()
     assert.doesNotMatch(text,/。/)
     assert.doesNotMatch(text,/[桥船]/)
    }
    await page.locator('#language').click()
   }
  }
 })
}
