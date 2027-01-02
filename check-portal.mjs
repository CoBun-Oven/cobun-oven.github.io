// Render the local static build. No external account or model call is needed.
import {test,after} from 'node:test'
import assert from 'node:assert/strict'
import {updates} from './catalog.mjs'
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
  for(const path of ['about/','models/','products/','products/cobun/','products/elma/','products/hearth/','research/agent-systems/']){
   if(path!=='about/')await p.goto(new URL(path,base).href)
   for(const lang of ['zh-CN','en']){
    if(await p.locator('html').getAttribute('lang')!==lang)await p.locator('#language').click()
    const view=await p.evaluate(()=>{
     const box=q=>document.querySelector(q).getBoundingClientRect()
     const edge=document.querySelector('#download')||document.querySelector('.utils')
     return {width:document.documentElement.scrollWidth,right:edge.getBoundingClientRect().right,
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
  await p.waitForURL('**/research/spatial-intelligence/')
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
   const verse=lang==='en'?'I search and search, cold and still, grief on grief':'寻寻觅觅，冷冷清清，凄凄惨惨戚戚'
   assert.equal((await intro.innerText()).replaceAll('\u00a0',' '),verse)
   assert.equal(await p.locator('.askSea').getAttribute('href'),'#waves')
   const lines=lang==='en'&&width===320?2:1
   assert(await intro.evaluate((el,n)=>el.clientHeight<=n*parseFloat(getComputedStyle(el).lineHeight)+1,lines))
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
  const picks=updates.filter(r=>r.spotlight&&!r.draft).sort((a,b)=>a.spotlight-b.spotlight||b.published.localeCompare(a.published))
  const expected=picks.length?picks.map(r=>'/updates/'+r.slug+'/'):items.map(url)
  assert.deepEqual(await digest.evaluateAll(links=>links.map(a=>a.pathname)),expected.slice(0,2))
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

for(const width of [320,1211]){
 test('Follow the opening invitation into the research hall and reach spatial intelligence at '+width,async t=>{
  const p=await visit(t,'',width)
  await p.locator('.askSea').click()
  await p.waitForSelector('#waves .researchHall')
  assert.equal(await p.locator('#waves .researchCard').count(),2)
  assert.equal(await p.locator('#waves .researchStrip').count(),1)
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await p.locator('#language').click()
  assert.equal(await p.locator('#waves .sectionHead h2').innerText(),'Research')
  await p.locator('.researchCard--spatial').click()
  await p.waitForURL('**/research/spatial-intelligence/')
 })
 test('Product draft route opens an editable, isolated draft at '+width,async t=>{
  const p=await visit(t,'products/cobun/?demo=drafts#try',width)
  const field=p.locator('#draft')
  assert.equal(await field.inputValue(),'')
  await field.fill('note to self')
  await p.locator('[data-draft=Atlas]').click()
  assert.match(await field.getAttribute('placeholder'),/Atlas/)
  assert.notEqual(await field.inputValue(),'note to self')
  await field.fill('second')
  await p.locator('#language').click()
  await p.locator('[data-draft=CoBun]').click()
  assert.equal(await field.inputValue(),'note to self')
  await p.locator('#next').click()
  assert.equal(await p.locator('#stepNumber').innerText(),'1 / 5')
  if(width<800){
   await p.locator('.startDraft').click()
   assert.equal(await field.inputValue(),'note to self')
   assert.equal(await p.locator('.actions .solid').isVisible(),false)
  }
 })
 test('An edit in the release story is local, reversible and rendered as text at '+width,async t=>{
  const p=await visit(t,'updates/cobun-v3-5-8/',width)
  const input=p.locator('#word'),preview=p.locator('.buttonSample')
  await input.fill('<b>Atlas</b>')
  await input.press('Enter')
  assert.equal(await preview.innerText(),'<b>Atlas</b>')
  assert.equal(await preview.locator('b').count(),0)
  await p.locator('#language').click()
  assert.equal(await preview.innerText(),'<b>Atlas</b>')
  await p.locator('.revisionFoot button').click()
  assert.equal(await preview.innerText(),'Send')
  await input.fill(' ')
  assert.equal(await p.locator('.revisionPrompt button').isDisabled(),true)
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 })
}

test('All three products stay consistent across the directory and home page',async t=>{
 const p=await visit(t,'products/')
 assert.deepEqual(await p.locator('.chapterLink').allTextContents(),['CoBun','Elma','Hearth'])
 await p.locator('.chapterLink').nth(1).click()
 await p.waitForFunction(()=>document.querySelectorAll('.chapterLink')[1].getAttribute('aria-expanded')==='true')
 await p.locator('#elmaFollow').click()
 assert.equal(await p.locator('#elmaDemo').getAttribute('data-device'),'desktop')
 assert.equal(await p.locator('#usage').textContent(),'0 tokens')
 await p.goto(base)
 assert.equal(await p.locator('#download').count(),0)
 assert.deepEqual(await p.locator('#lab .chapterLink').allTextContents(),['CoBun','Elma','Hearth'])
 await p.locator('[data-peek="dark"]').click()
 assert.equal(new URL(await p.locator('.zoom img').getAttribute('src'),base).pathname,'/media/dark.png')
 await p.locator('[data-model="1"]').click()
 assert.equal(await p.locator('#model').inputValue(),'1')
 assert.equal(await p.locator('#elmaDemo').count(),1)
 await p.locator('#lab .chapterLink').nth(1).click()
 await p.waitForFunction(()=>document.querySelectorAll('#lab .chapterLink')[1].getAttribute('aria-expanded')==='true')
 await p.locator('#elmaFollow').click()
 assert.equal(await p.locator('#elmaDemo').getAttribute('data-device'),'desktop')
 assert.equal(await p.locator('footer a[href="/products/elma/"]').count(),1)
})

test('Scroll feedback reverses with the page and stays still with reduced motion',async t=>{
 const p=await visit(t,'products/cobun/',1211,false)
 async function frame(selector,y,read){
  await p.evaluate(top=>window.scrollTo({top,behavior:'instant'}),y)
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  return p.locator(selector).evaluate(read)
 }
 const pixels=el=>el.toDataURL()
 // Check both the immediate response and the exact final frame after settling.
 const canvas=p.locator('.draftFlow canvas')
 await frame('.draftFlow canvas',380,pixels)
 await p.waitForTimeout(600)
 const image=await canvas.evaluate(pixels)
 assert.notEqual(await frame('.draftFlow canvas',620,pixels),image)
 await frame('.draftFlow canvas',380,pixels)
 await p.waitForFunction(expected=>document.querySelector('.draftFlow canvas').toDataURL()===expected,image,{timeout:1200})
 assert.equal(await canvas.evaluate(pixels),image)
 await p.emulateMedia({reducedMotion:'reduce'})
 assert.equal(await frame('.draftFlow canvas',380,pixels),await frame('.draftFlow canvas',620,pixels))
 await p.emulateMedia({reducedMotion:'no-preference'})
 for(const [slug,selector,read] of [
  ['elma','.flight',el=>el.getAttribute('transform')],
  ['hearth','.tokenBar',el=>el.style.transform]
 ]){
  await p.goto(new URL('products/'+slug+'/',base).href)
  assert.notEqual(await frame(selector,0,read),await frame(selector,430,read))
 }
})

for(const [slug,area,root,property] of [
 ['cobun','#walk','#try','--view'],
 ['cobun','.ink','.draftFlow','--mix'],
 ['elma','#elmaThread','.lake','--device'],
 ['hearth','.seascape','#hearth','--scene']
]){
 test('Direct control, interruption and motion preference on '+area,async t=>{
  const p=await visit(t,'products/'+slug+'/',1211,false)
  const plane=p.locator(root)
  await plane.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
  const box=await p.locator(area).boundingBox()
  const x=box.x+box.width*.6,y=box.y+box.height*.4
  const waitAt=value=>p.waitForFunction(([q,k,v])=>document.querySelector(q).style.getPropertyValue(k)===String(v),[root,property,value],{timeout:1700})
  const sample=()=>plane.evaluate((el,key)=>Number(el.style.getPropertyValue(key)),property)
  await waitAt(0)
  const top=await p.evaluate(()=>scrollY)
  await p.mouse.move(x,y)
  await p.mouse.down()
  await p.mouse.move(x-100,y,{steps:6})
  await p.waitForFunction(([q,k])=>Number(document.querySelector(q).style.getPropertyValue(k))>.4,[root,property])
  assert.ok(await sample()<.65)
  if(root==='#try'){
   await p.mouse.move(x-221,y,{steps:5})
   await waitAt(1)
   assert.equal(await p.locator('#workspace').evaluate(e=>getComputedStyle(e).opacity),'1')
   assert.equal(await p.locator('#walk').evaluate(e=>getComputedStyle(e).opacity),'0')
  }
  await p.mouse.move(x-8,y,{steps:6})
  await p.mouse.up()
  await waitAt(0)
  assert.equal(await p.evaluate(()=>scrollY),top)
  await p.mouse.down()
  await p.mouse.move(x-130,y,{steps:7})
  await p.mouse.up()
  await waitAt(1)
  await p.mouse.down()
  await p.mouse.move(x,y,{steps:7})
  await p.mouse.up()
  await waitAt(0)
  assert.equal(await p.locator('dialog[open]').count(),0)
  const buttons=plane.locator('[data-view],[data-thread],[data-device-pick],[data-poem]')
  const selected=await buttons.first().getAttribute('aria-pressed')
  assert.equal(selected,'true')
  await buttons.first().press('ArrowRight')
  await p.emulateMedia({reducedMotion:'reduce'})
  await waitAt(1)
  await buttons.nth(1).press('ArrowLeft')
  await waitAt(0)
 })
}

test('Drag across the project threads without overwriting an active draft',async t=>{
 const p=await visit(t,'products/cobun/?demo=drafts#try',1211,false)
 const input=p.locator('#draft'),flow=p.locator('.draftFlow')
 await input.fill('still writing')
 await flow.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
 const rect=await flow.boundingBox(),y=rect.y+rect.height*.72
 const drag=async(dx,dy)=>{
  await p.mouse.move(650,y)
  await p.mouse.down()
  await p.mouse.move(650+dx,y+dy,{steps:6})
  await p.mouse.up()
 }
 await drag(-8,66)
 assert.equal(await flow.getAttribute('data-project'),'CoBun')
 await drag(-105,1)
 assert.equal(await flow.getAttribute('data-project'),'Atlas')
 assert.equal(await input.inputValue(),'still writing')
 await drag(125,0)
 assert.equal(await flow.getAttribute('data-project'),'CoBun')
 assert.equal(await p.locator('#lastDraft').textContent(),'still writing')
})

for(const width of [320,1211]){
 test('CoBun restores the chosen draft and keeps actions on one line at '+width,async t=>{
  const p=await visit(t,'products/cobun/',width)
  for(const lang of ['zh-CN','en']){
   if(lang==='en')await p.locator('#language').click()
   for(let i=0;i<5;i++){
    assert.equal(await p.locator('#walk').getAttribute('data-step'),String(i))
    assert.ok(await p.locator('#next').evaluate(b=>b.offsetHeight<50&&b.parentNode.scrollWidth<=b.parentNode.clientWidth))
    if(i===4)assert.equal(await p.locator('#try').evaluate(e=>e.style.getPropertyValue('--heat')),'0.76')
    await p.locator('#next').click()
   }
   assert.equal(await p.locator('.taskOven,.studyBoxes,[data-box]').count(),0)
   const cobun=p.locator('[data-thread="CoBun"]')
   await cobun.click()
   await cobun.press('ArrowRight')
   assert.equal(await p.locator('.draftFlow').getAttribute('data-project'),'Atlas')
   const preview=p.locator('#lastDraft')
   const previous=await preview.textContent()
   await p.locator('#resumeDraft').click()
   const input=p.locator('#draft')
   assert.equal(await input.inputValue(),previous)
   assert.ok(await input.evaluate(el=>el===document.activeElement))
   await input.fill('<b>'+lang+'</b>')
   await cobun.click()
   await p.locator('#resumeDraft').click()
   await input.fill('another draft')
   await p.locator('[data-thread="Atlas"]').click()
   assert.equal(await preview.textContent(),'<b>'+lang+'</b>')
   assert.equal(await preview.locator('b').count(),0)
   await p.locator('#resumeDraft').click()
   assert.equal(await input.inputValue(),'<b>'+lang+'</b>')
   await p.locator('#next').click()
  }
 })
 test('Hearth to Elma, switch devices, download a postcard and return at '+width,async t=>{
  const p=await visit(t,'products/hearth/?verse=12#hearth',width)
  assert.equal(await p.locator('#model').inputValue(),'1')
  assert.equal(await p.locator('#rateTotal').textContent(),'$0.000189')
  await p.locator('#send').click()
  assert.equal(await p.locator('#rateState').textContent(),'模拟账单')
  assert.equal(await p.locator('#billVerse').textContent(),await p.locator('#result').textContent())
  const verse=await p.locator('#result').textContent()
  await p.locator('#toElma').click()
  await p.waitForURL('**/products/elma/?verse=12#elmaDemo')
  assert.equal(await p.locator('#elmaVerse').textContent(),verse)
  assert.ok(await p.locator('.shore').evaluate(e=>e.getBoundingClientRect().width>240))
  assert.ok(await p.locator('.elmaHead i').isHidden())
  await p.locator('#elmaFollow').click()
  assert.ok(await p.locator('.elmaHead i').isVisible())
  assert.equal(await p.locator('#elmaDemo').getAttribute('data-device'),'desktop')
  await p.locator('#elmaFollow').click()
  await p.locator('[data-device-pick="phone"]').click()
  assert.equal(await p.locator('#elmaReply').innerText(),await p.locator('#cardEnding').textContent())
  assert.equal(await p.locator('#cardVerse').textContent(),verse)
  await p.locator('#elmaFollow').click()
  assert.ok(await p.locator('#savePostcard').evaluate(el=>el===document.activeElement))
  const download=p.waitForEvent('download')
  await p.locator('#savePostcard').click()
  const file=await download
  assert.equal(file.suggestedFilename(),'Elma.svg')
  assert.equal(await file.failure(),null)
  const {readFile}=await import('node:fs/promises')
  assert.ok((await readFile(await file.path(),'utf8')).includes(verse))
  await p.locator('#language').click()
  assert.ok(await p.locator('#continuation').isVisible())
  assert.equal(await p.locator('#cardVerse').textContent(),await p.locator('#elmaVerse').textContent())
  await p.locator('#elmaReset').click()
  assert.ok(await p.locator('#continuation').isHidden())
  assert.equal(await p.locator('#elmaDemo').getAttribute('data-device'),'phone')
  await p.locator('#toHearth').click()
  await p.waitForURL('**/products/hearth/?verse=12#hearth')
  assert.equal(await p.locator('#model').inputValue(),'1')
  assert.equal(await p.locator('[data-poem="2"]').getAttribute('aria-pressed'),'true')
  await p.locator('[data-poem="0"]').click()
  assert.equal(await p.locator('#toElma').getAttribute('href'),'/products/elma/?verse=10#elmaDemo')
  assert.equal(await p.locator('#rateTotal').textContent(),'$0.000192')
  await p.goto(new URL('products/elma/?verse=bad',base).href)
  assert.equal(await p.locator('#toHearth').getAttribute('href'),'/products/hearth/?verse=00#hearth')
 })
}

test('Quick search opens with shortcut, finds bilingual pages and keeps header free of GitHub',async t=>{
 for(const width of [320,1211]){
  const p=await visit(t,'about/',width)
  assert.equal(await p.locator('header .git').count(),0)
  assert.equal(await p.locator('header #download').count(),0)
  if(width>800)await p.keyboard.press('Control+k')
  else await p.locator('#searchToggle').tap()
  await p.waitForSelector('#searchCurtain:not([hidden])')
  assert.ok(await p.locator('#searchResults .searchItem').count()>=6)
  await p.locator('#searchInput').fill('连续')
  await p.waitForFunction(()=>document.querySelector('#searchResults .searchItem')?.getAttribute('href')?.includes('spatial-intelligence'))
  await p.locator('#searchInput').press('Enter')
  await p.waitForURL('**/research/spatial-intelligence/#note')
  await p.locator('#language').click()
  await p.locator('#searchToggle').click()
  await p.waitForSelector('#searchCurtain:not([hidden])')
  await p.locator('#searchInput').fill('postcard')
  await p.waitForFunction(()=>document.querySelector('#searchResults .searchItem')?.getAttribute('href')==='/products/elma/')
  await p.keyboard.press('Escape')
  await p.waitForSelector('#searchCurtain',{state:'hidden'})
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
})

test('The footer draws the three original strokes once and has no return control',async t=>{
 const page=await visit(t,'',1211,false)
 const footer=page.locator('footer')
 assert.equal(await footer.locator('a[href="#top"],button,textPath,[tabindex]').count(),0)
 assert.equal(await footer.locator('.signature').getAttribute('aria-hidden'),'true')
 assert.equal(await footer.locator('.colophon').innerText(),'© 2027 CoBun Oven')
 const credit=await footer.locator('.colophon').boundingBox()
 const logo=await footer.locator('.signature').boundingBox()
 assert.ok(credit.y>=logo.y+logo.height&&Math.abs(credit.x+credit.width/2-logo.x-logo.width/2)<1,
  'The copyright should sit directly below the mark')
 const paths=footer.locator('.signature mask path')
 const offsets=()=>paths.evaluateAll(nodes=>nodes.map(node=>parseFloat(node.style.strokeDashoffset)))
 const hidden=await offsets()
 assert.equal(hidden.length,3)
 assert.ok(hidden.every(v=>v>0))
 const bottom=()=>page.evaluate(()=>scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}))
 const started=await page.evaluate(()=>performance.now())
 await bottom()
 await page.waitForFunction(()=>parseFloat(document.querySelector('.signature mask path').style.strokeDashoffset)<700)
 const midway=await offsets()
 assert.ok(midway[0]<hidden[0]&&midway[2]===hidden[2])
 await page.waitForFunction(()=>[...document.querySelectorAll('.signature mask path')].every(p=>parseFloat(p.style.strokeDashoffset)===0))
 const elapsed=await page.evaluate(()=>performance.now())-started
 assert.ok(elapsed>=2300,'Signature should have time to settle, measured '+elapsed+' ms')
 const rect=await footer.locator('.signature').boundingBox()
 await page.mouse.move(rect.x+rect.width/4,rect.y+rect.height/2)
 const shade=()=>footer.locator('.signature').evaluate(el=>parseFloat(el.style.getPropertyValue('--shade-x')))
 assert.ok(await shade()>0)
 await page.mouse.click(rect.x+rect.width*.8,rect.y+rect.height/2)
 assert.ok(await shade()<0)
 assert.equal(await page.evaluate(()=>location.hash),'')
 assert.ok(await page.evaluate(()=>scrollY>100))
 await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}))
 await page.waitForTimeout(80)
 await bottom()
 await page.waitForTimeout(80)
 assert.deepEqual(await offsets(),[0,0,0])
})

test('A touch or reduced-motion visit has a quiet signature and reachable links',async t=>{
 const page=await visit(t,'research/spatial-intelligence/',320)
 const footer=page.locator('footer')
 await page.locator('#language').click()
 await footer.scrollIntoViewIfNeeded()
 assert.equal(await footer.locator('.signature mask path[style],a[href="#top"]').count(),0)
 const mark=await footer.locator('.signature').boundingBox()
 const credit=await footer.locator('.colophon').boundingBox()
 assert.ok(credit.x>=mark.x+mark.width&&Math.abs(credit.y+credit.height/2-mark.y-mark.height/2)<1,
  'The copyright and mark should share one line on phones')
 const before=await page.evaluate(()=>scrollY)
 await page.touchscreen.tap(mark.x+mark.width/2,mark.y+mark.height/2)
 assert.equal(await page.evaluate(()=>scrollY),before)
 assert.equal(await footer.locator('.colophon').innerText(),'© 2027 CoBun Oven')
 await footer.locator('a[href="/updates/"]').tap()
 await page.waitForURL('**/updates/')
})

test('The footer accommodates longer product names and another link group without overlap',async t=>{
 const page=await visit(t,'about/',390)
 const footer=page.locator('footer')
 await footer.evaluate(el=>{
  const cols=el.querySelector('.footerLinks')
  const names=['CoBunDeveloperWorkbench','空间建模与设计工具','Hearth Studio']
  const products=cols.querySelectorAll('.footerGroup:first-child a')
  names.forEach((name,i)=>products[i+1].textContent=name)
  cols.append(cols.lastElementChild.cloneNode(true))
 })
 for(const width of [320,390,540,541,660,661,720,801,1211,1600]){
  await page.setViewportSize({width,height:760})
  const valid=await footer.evaluate(el=>{
   const boxes=[...el.querySelectorAll('a,.signature,.colophon')].map(node=>node.getBoundingClientRect())
   const groups=el.querySelectorAll('.footerGroup')
   const sameRow=groups[0].offsetTop===groups[3].offsetTop
   return sameRow===(innerWidth>660)&&groups[2].offsetTop===groups[3].offsetTop&&
    document.documentElement.scrollWidth<=innerWidth&&boxes.every((a,i)=>
    a.left>=0&&a.right<=innerWidth&&boxes.slice(i+1).every(b=>
     a.right<=b.left||a.left>=b.right||a.bottom<=b.top||a.top>=b.bottom))
  })
  assert.ok(valid,'Footer overlap at '+width)
 }
})
