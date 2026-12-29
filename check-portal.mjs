// Render the local static build. No external account or model call is needed.
import {test,after} from 'node:test'
import assert from 'node:assert/strict'
const {webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const base=process.env.PREVIEW_URL||'http://127.0.0.1:8000/'
const browser=await webkit.launch({headless:true})
after(()=>browser.close())

async function visit(t,path,width=1211,reduce=true){
 const phone=width<500,errors=[]
 const page=await browser.newPage({viewport:{width,height:phone?844:736},locale:'zh-CN',
  isMobile:phone,hasTouch:phone,reducedMotion:reduce?'reduce':'no-preference'})
 page.on('pageerror',e=>errors.push(e.message))
 page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 page.setDefaultTimeout(6000)
 t.after(async()=>{await page.close();assert.deepEqual(errors,[])})
 await page.goto(new URL(path,base).href)
 return page
}

for(const width of [320,1211]){
 test('Menu, type and footer in both languages at '+width,async t=>{
  const p=await visit(t,'about/',width)
  for(const path of ['about/','models/','products/','products/cobun/','products/hearth/','research/agent-systems/']){
   if(path!=='about/')await p.goto(new URL(path,base).href)
   for(const lang of ['zh-CN','en']){
    if(await p.locator('html').getAttribute('lang')!==lang)await p.locator('#language').click()
    const view=await p.evaluate(()=>{
     const box=q=>document.querySelector(q).getBoundingClientRect()
     return {width:document.documentElement.scrollWidth,right:box('#download').right,
      gap:box('#language').left-box(innerWidth<801?'.brand':'#links').right,
      footer:box('footer').height}
    })
    assert.ok(view.width<=width&&view.right<=width&&view.gap>0&&view.footer<240,path+' '+lang+JSON.stringify(view))
    if(path==='about/'){
     const intro=p.locator('.imprint')
     assert.equal(await intro.locator('h1').innerText(),'CoBun Oven')
     assert(await intro.evaluate(el=>{
      const lead=el.querySelector('.tagline'),body=el.querySelector('.practice')
      return lead.clientHeight<=parseFloat(getComputedStyle(lead).lineHeight)+1&&
       parseFloat(getComputedStyle(lead).fontSize)>parseFloat(getComputedStyle(body).fontSize)
     }))
     assert.doesNotMatch(await intro.innerText(),/[。.]/)
     assert.deepEqual(await intro.locator('a').evaluateAll(links=>links.map(a=>a.getAttribute('href'))),
      ['/research/spatial-intelligence/','/products/','https://github.com/CoBun-Oven'])
     assert.equal(await p.locator('main canvas,script[src^="/sea.js"],script[src^="/star.js"]').count(),0)
     assert(await intro.evaluate(el=>el.querySelector('.git').getBoundingClientRect().bottom<=innerHeight))
    }
    if(path==='research/agent-systems/'&&lang==='zh-CN'){
     const title=await p.locator('.essayText h2').innerText()
     assert.equal(title,'任务中断后，\n智能体应该记住什么？')
    }
   }
  }
  await p.locator('.next').click()
  await p.waitForURL('**/research/model-architectures/')
 })

 test('Hearth keeps the verse clear of the landscape and returns it to the sea at '+width,async t=>{
  const p=await visit(t,'products/hearth/',width)
  await p.locator('#connect').click()
  await p.locator('[data-sdk="js"]').click()
  assert.match(await p.locator('#code').textContent(),/import OpenAI from/)
  await p.locator('.exit-code').click()
  await p.locator('#model').selectOption('1')
  for(const i of [0,1,2]){
   await p.locator('[data-poem="'+i+'"]').click()
   await p.locator('#send').click()
   await p.waitForSelector('#put')
   assert.equal(await p.locator('#hearth').getAttribute('data-skyline'),String(i))
   assert.match(await p.locator('#usage').innerText(),/^[1-9]\d* tokens$/)
   assert.ok(await p.evaluate(()=>{
    const box=q=>document.querySelector(q).getBoundingClientRect()
    return box('#result').bottom<=box('#fire').top+1&&box('#put').bottom<box('#send').top&&box('#fire').width>200
   }))
  }
  const line=await p.locator('#result').innerText()
  await p.locator('#put').click()
  await p.waitForSelector('.identity .poetry')
  assert.equal(await p.locator('.identity p').innerText(),line)
  assert.doesNotMatch(line,/[。.]$/)
  await p.locator('#restore').click()
  for(const lang of ['zh-CN','en']){
   if(lang==='en')await p.locator('#language').click()
   const intro=p.locator('.identity p')
   assert.match(await intro.innerText(),lang==='en'?/sea.*AI[?]$/:/AI.*海.*？$/)
   assert(await intro.evaluate(el=>el.clientHeight<=parseFloat(getComputedStyle(el).lineHeight)+1))
  }
 })
}

test('Mobile room link clears the pinned header',async t=>{
 const p=await visit(t,'#atelier',390)
 await p.locator('.roomBar a').tap()
 await p.waitForURL('**/#lab')
 await p.waitForFunction(()=>document.querySelector('.prologue').getBoundingClientRect().top<60)
 assert.ok(await p.evaluate(()=>document.querySelector('.prologue h2').getBoundingClientRect().top>=document.querySelector('header').getBoundingClientRect().bottom))
})

test('CoBun preserves the two edited drafts and supports a restart',async t=>{
 const p=await visit(t,'products/cobun/',390)
 for(let step=1;step<=4;step++){
  assert.equal(await p.locator('#stepNumber').innerText(),step+' / 5')
  await p.locator('#next').click()
 }
 const input=p.locator('#draft')
 await input.fill('note one')
 await p.locator('[data-draft="Atlas"]').click()
 await input.fill('note two')
 await p.locator('[data-draft="CoBun"]').click()
 assert.equal(await input.inputValue(),'note one')
 await p.locator('[data-draft="Atlas"]').click()
 assert.equal(await input.inputValue(),'note two')
 await p.locator('#next').click()
 assert.equal(await p.locator('#stepNumber').innerText(),'1 / 5')
 await p.locator('[data-view="workspace"]').click()
 await p.locator('[data-theme="dark"]').click()
 assert.equal(await p.locator('#expand img').getAttribute('src'),'/media/dark.png')
})

test('Model representations, keyboard rotation and reset',async t=>{
 const p=await visit(t,'models/')
 const prism=p.locator('#prism')
 for(const i of [1,2,0]){
  const choice=p.locator('[data-mode="'+i+'"]')
  await choice.click()
  assert.equal(await choice.getAttribute('aria-pressed'),'true')
 }
 const yaw=await prism.getAttribute('aria-valuenow')
 await prism.press('ArrowRight')
 assert.notEqual(await prism.getAttribute('aria-valuenow'),yaw)
 await p.locator('#reset').click()
 assert.equal(await prism.getAttribute('aria-valuenow'),yaw)
})

test('Switching scenes during a request keeps the latest verse and the controls in place',async t=>{
 const p=await visit(t,'products/hearth/',390,false)
 const send=p.locator('#send')
 const start=await send.boundingBox()
 await send.click()
 await p.waitForSelector('#send:disabled')
 await p.locator('[data-poem="2"]').click()
 await send.click()
 await p.waitForSelector('#put')
 assert.equal(await p.locator('#result').innerText(),'每一次归来，岸都记得')
 assert.ok(Math.abs((await send.boundingBox()).y-start.y)<1)
})

for(const width of [320,801,1211]){
 test('Updates connect home, feeds and the current product release at '+width,async t=>{
  const p=await visit(t,'',width)
  const response=await p.request.get(new URL('updates/feed.json',base).href)
  const {items}=await response.json()
  const latest=items.find(i=>i.product==='cobun'&&i.latest)
  const url=item=>new URL(item.url).pathname
  const noOverflow=async()=>{
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  }
  await noOverflow()
  const digest=p.locator('.digest .postLine')
  assert.equal(await digest.count(),Math.min(2,items.length))
  assert.equal(await digest.first().getAttribute('href'),url(items[0]))
  await p.locator('.digest .newsHead a').click()
  await p.waitForURL('**/updates/')
  await noOverflow()
  assert.equal(await p.locator('.subscription a:visible').getAttribute('href'),'/updates/rss.zh.xml')
  await p.locator('#language').click()
  assert.equal(await p.locator('.subscription a:visible').getAttribute('href'),'/updates/rss.xml')
  assert.equal(await p.locator('.leadPost h2').textContent(),items[0].title.en)
  if(width>=801){
   assert(await p.evaluate(()=>{
    const box=q=>document.querySelector(q).getBoundingClientRect()
    const links=[...document.querySelectorAll('#links .navitem')]
    return box('.brand').right+8<links[0].getBoundingClientRect().left&&
     links.at(-1).getBoundingClientRect().right+8<box('#language').left
   }))
  }
  await p.locator('.leadPost').click()
  await p.waitForURL('**'+url(items[0]))
  assert.equal(await p.locator('h1').textContent(),items[0].title.en)
  await noOverflow()
  await p.locator('.backNews').click()
  await p.waitForURL('**/updates/')
  await p.locator('footer a[href="/products/cobun/"]').click()
  await p.waitForURL('**/products/cobun/')
  assert.equal(await p.locator('#download').getAttribute('href'),await p.locator('.product .solid').getAttribute('href'))
  await p.locator('.versionNote').click()
  await p.waitForURL('**'+url(latest))
  await p.locator('#language').click()
  assert.equal(await p.locator('h1').textContent(),latest.title['zh-CN'])
  assert.equal(await p.locator('.newsLinks a').first().getAttribute('href'),latest.source)
  await noOverflow()
  await p.locator('.newsLinks a[href="/products/cobun/"]').click()
  await p.waitForURL('**/products/cobun/')
 })
}

test('Mobile menu accepts a tap in the row and keeps the submenu separate',async t=>{
 const p=await visit(t,'updates/',390)
 await p.locator('#hamb').tap()
 const product=p.locator('.navitem:has(a[href="/products/"])')
 await product.locator('.drop').tap()
 assert.equal(await product.locator('.drop').getAttribute('aria-expanded'),'true')
 await product.locator('.drop').tap()
 const row=p.locator('.navitem:has(>a[href="/models/"])')
 const r=await row.boundingBox()
 await p.touchscreen.tap(r.x+r.width*.62,r.y+r.height/2)
 await p.waitForURL('**/models/')
})

for(const width of [390,1211]){
 test('An article returns to the same row and shared links still open the archive at '+width,async t=>{
  const p=await visit(t,'updates/',width)
  const link=p.locator('.postLine').nth(4)
  await link.scrollIntoViewIfNeeded()
  const position=(await link.boundingBox()).y
  const path=await link.getAttribute('href')
  await link.click()
  await p.waitForURL('**'+path)
  assert.equal(await p.locator('.backNews').innerText(),'返回列表')
  await p.locator('#language').click()
  assert.equal(await p.locator('.backNews').innerText(),'Back to list')
  await p.locator('.backNews').click()
  await p.waitForURL('**/updates/')
  await p.waitForFunction(y=>Math.abs(document.querySelectorAll('.postLine')[4].getBoundingClientRect().top-y)<3,position)
  const direct=await visit(t,path,width)
  assert.equal(await direct.locator('.backNews').innerText(),'全部动态')
  assert.equal(await direct.locator('.backNews').getAttribute('href'),'/updates/')
 })
}

test('Both desktop previews open on the start of the conversation and can pan',async t=>{
 const p=await visit(t,'#lab',390)
 for(const detail of [false,true]){
  if(detail){
   await p.goto(new URL('products/cobun/',base).href)
   await p.locator('[data-view=workspace]').tap()
  }
  await p.locator(detail?'[data-theme=dark]':'[data-peek=dark]').tap()
  await p.locator(detail?'#expand':'.zoom').tap()
  const pan=p.locator('.screenPan')
  await p.waitForFunction(()=>document.querySelector('.screenPan').scrollLeft>0)
  assert.equal(new URL(await pan.locator('img').getAttribute('src'),base).pathname,'/media/dark.png')
  assert(await pan.evaluate(el=>{
   const aligned=Math.abs(el.scrollLeft/el.scrollWidth-.18)<.01
   el.scrollLeft=el.scrollWidth
   return aligned&&el.scrollLeft>400
  }))
  await p.locator('dialog[open] button').first().tap()
  assert.equal(await p.locator('dialog[open]').count(),0)
 }
 await p.locator('#watch').tap()
 assert(!await p.locator('.screenPan').isVisible())
 assert(await p.locator('#viewer video').isVisible())
 await p.locator('#close').tap()
})

test('Hearth preview reports sample costs for the selected model and clears stale totals',async t=>{
 const p=await visit(t,'products/hearth/',320)
 await p.locator('#send').click()
 assert.match(await p.locator('#receipt').innerText(),/输入 8 · 输出 10 · \$0\.000048/)
 await p.locator('#model').selectOption('1')
 assert.equal(await p.locator('#usage').innerText(),'0 tokens')
 assert.doesNotMatch(await p.locator('#receipt').innerText(),/\$/)
 await p.locator('#send').click()
 assert.match(await p.locator('#receipt').innerText(),/输入 8 · 输出 14 · \$0\.000192/)
 await p.locator('#language').click()
 assert.match(await p.locator('#receipt').innerText(),/8 in · 14 out/)
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
})
