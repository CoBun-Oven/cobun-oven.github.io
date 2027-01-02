import {noteIndex,readingNote} from './components/research.mjs'
import fs from 'node:fs'
import {products,topics,publications,models,updates as records} from './catalog.mjs'
import {esc,txt,icon} from './components/html.mjs'
import {journal} from './content/journal.mjs'
import {feeds} from './components/feeds.mjs'
import {buildJournal,digest,productNews} from './components/journal.mjs'
import {productView} from './components/product.mjs'

const updates=journal(records,products,topics)
const listed=products.filter(p=>p.featured)
const featured=[...listed].sort((a,b)=>a.featured-b.featured).slice(0,3)
const flagship=products.find(p=>p.slug==='cobun')
const pages=new Map(),view=id=>fs.readFileSync('views/'+id+'.html','utf8')
const title={research:['Research','研究'],products:['Products','产品'],models:models.length?['Models','模型']:['3D study','三维探索'],about:['About','关于'],updates:['Updates','动态'],'research/publications':['Publications','论文与报告']}
const archive='research/publications'
const link=(k,label=title[k],a='')=>'<a href="/'+k+'/" '+a+'>'+txt(label)+'</a>'
const go=(k,label)=>'<a class="more" href="/'+k+'/">'+txt(label)+ '</a>'
const github='<a href="https://github.com/CoBun-Oven" target="_blank" rel="noopener" class="git">GitHub</a>'
const primary=['research','products','models',...(updates.length?['updates']:[]),'about']
const brand='<a href="/" class="brand" aria-label="CoBun Oven"><img src="/huilan.svg" alt="" width="40" height="40"><span>CoBun Oven</span></a>'
// The landing page and its shared menu keep their original sequence.
const menuTopics=[...topics].sort((a,b)=>Number(b.featured??false)-Number(a.featured??false)||(a.menuOrder??0)-(b.menuOrder??0))
const sub={research:menuTopics,products:listed}
const trailer='<button id="trailer" aria-haspopup="dialog" aria-controls="short"><svg viewBox="0 0 12 12" width="11" height="11" fill="currentColor" aria-hidden="true"><path d="M2 1.6Q2 .7 3 1.3L10 5.5Q11 6 10 6.5L3 10.7Q2 11.3 2 10.4Z"/></svg>'+txt(['CoBun film','CoBun 短片'])+'</button>'
function mastAction(path){
 if(!path.startsWith('products/'))return ''
 const item=products.find(p=>'products/'+p.slug===path)
 if(!item?.url||!item?.action)return ''
 const glyph=item===flagship?icon('M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5'):''
 const arrow=item===flagship?'':icon('M7 17 17 7M8 7h9v9')
 return '<a id="download" href="'+esc(item.url)+'" target="_blank" rel="noopener">'+glyph+txt(item.action)+arrow+'</a>'
}
const searchButton='<button id="searchToggle" type="button" aria-label="Search site" data-label="搜索全站" aria-expanded="false" aria-controls="searchCurtain">'+icon('M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zm10 2-4.35-4.35')+'</button>'
const searchCurtain='<div id="searchScrim" class="searchScrim" hidden></div><aside id="searchCurtain" class="searchCurtain" role="dialog" aria-modal="true" aria-label="Search site" data-label="搜索全站" hidden><div class="searchSheet"><div class="searchBar"><span class="searchMark" aria-hidden="true"><img src="/huilan.svg" alt="" width="21" height="21"></span>'+icon('M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zm10 2-4.35-4.35')+'<input id="searchInput" type="text" inputmode="search" enterkeyhint="search" autocomplete="off" spellcheck="false" placeholder="Search CoBun Oven…" data-placeholder-zh="搜索 CoBun Oven…" aria-label="Search" data-label="搜索"><button type="button" class="searchClear" hidden data-cn="清空">Clear</button><button type="button" class="searchClose" aria-label="Close search" data-label="关闭搜索">'+icon('M6 6 18 18M18 6 6 18')+'</button></div><div id="searchResults" role="listbox" aria-label="Search results" data-label="搜索结果"></div></div></aside>'
function header(path){
 const items=primary.map(k=>{
  const current=path.split('/')[0]===k
  return '<div class="navitem">'+link(k,title[k],current?'aria-current="page"':'')+(sub[k]?
   '<button class="drop" aria-label="'+title[k][0]+' menu" data-label="'+title[k][1]+'菜单" aria-expanded="false" aria-controls="menu-'+k+'">'+icon('M6 9l6 6 6-6')+'</button><div class="fly" id="menu-'+k+'" hidden>'+
    sub[k].map(i=>link(k+'/'+i.slug,i.title)).join('')+(k==='research'?link(archive):go('products',['All products','全部产品']))+'</div>':'')+'</div>'
 }).join('')
 const action=mastAction(path)
 return '<header><div class="mast">'+brand+'<nav id="links">'+items+'</nav><div class="utils">'+searchButton+'<button id="language" aria-label="切换到中文">中文</button>'+action+'<button id="hamb" aria-expanded="false" aria-controls="links" aria-label="Menu"><span></span><span></span></button></div></div></header>'
}
// Reuse the three original outlines so crossing strokes cannot expose each other.
const logo=fs.readFileSync('dist/huilan.svg','utf8')
const outlines=logo.match(/<path\b[^>]*\sd="([^"]+)"/)?.[1].match(/M[^M]*?Z/g)
if(outlines?.length!==3)throw Error('Check the three signature strokes in dist/huilan.svg')
const seal=['loop','left','right'].reduce((html,key,i)=>
 html.replace('{{'+key+'}}',esc(outlines[i].replace(/\s+/g,' '))),view('seal').trim())
// Keep the directory title as the way into the full catalog.
const shortcuts=listed.slice(0,3)
const footerGroups=[
 [link('products',products.length>shortcuts.length?['All products','全部产品']:title.products),
  ...shortcuts.map(p=>link('products/'+p.slug,p.title))],
 [link('research'),link(archive),link('models')],
 [link('about'),github,updates.length?link('updates'):'']
]
const columns=footerGroups.map(group=>'<div class="footerGroup">'+group.join('')+'</div>').join('')
const footer='<footer><div class="footerLinks">'+columns+'</div><div class="footerCredit">'+seal+
 '<small class="colophon">© 2027 CoBun Oven</small></div></footer>'
function page(path,kind,body,label=title[path],description=label[0]){
 if(pages.has(path))throw Error('Duplicate '+path)
 const names=label.map(v=>path?v+' — CoBun Oven':'CoBun Oven — '+v)
 const research=kind.includes('areas')||kind.includes('notebook')
 const edition='42a'
 const version=s=>['app','product-motion','lab','journal','routes','atelier','star','sea','voyage','study/lanterns'].includes(s)?edition:s==='study/reader'?'28c':s==='fire'?'26a':'24a'
 const preload=(kind==='front'?'<link rel="preload" as="font" type="font/woff2" href="/wordmark.woff2" crossorigin>':'')+'<link rel="preload" as="font" type="font/woff2" href="/fonts/ibm-plex-sans-400.woff2" crossorigin>'
 const scripts=['app','routes',...(kind==='journal'?['journal']:[]),...(research?['study/reader']:[]),...(body.includes('data-landscape')?['study/lanterns']:[]),...(body.includes('class="voyage"')?['voyage']:[]),...(body.includes('id="ocean"')?['sea']:[]),...(body.includes('id="prism"')?['study/prism']:[]),...(!path||kind.includes('detail')||body.includes('id="send"')?['lab']:[]),...(kind.startsWith('detail ')?['product-motion']:[]),...(!path?['fire','atelier','star']:[])]
 pages.set(path,'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>'+esc(names[0])+'</title><meta name="description" content="'+esc(description)+'"><link rel="icon" type="image/svg+xml" href="/huilan-icon.svg?v=2">'+preload+'<link rel="alternate" type="application/rss+xml" hreflang="en" title="CoBun Oven Updates" href="/updates/rss.xml"><link rel="alternate" type="application/rss+xml" hreflang="zh-CN" title="CoBun Oven 动态" href="/updates/rss.zh.xml">'+['site','lab','index','edition',...(['front','journal'].includes(kind)||path.startsWith('products/')?['journal']:[]),...(kind.includes('detail')||body.includes('id="elmaDemo"')?['products']:[]),...(research?['study/reading']:[]),...(!path?['atelier']:[])].map(n=>'<link rel="stylesheet" href="/'+n+'.css?v='+edition+'">').join('')+'<style>@media(prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}</style>'+scripts.map(s=>'<script '+(s==='product-motion'?'type="module"':'defer')+' src="/'+s+'.js?v='+version(s)+'"></script>').join('')+'</head><body id="top" data-en="'+esc(names[0])+'" data-zh="'+esc(names[1])+'" class="'+kind+'">'+header(path)+searchCurtain+'<main>'+body+'</main>'+footer+'</body></html>\n')
}
const tabs=k=>'<div class="tabs">'+['research',archive].map(t=>link(t,t==='research'?['Research areas','研究方向']:title[t],t===k?'aria-current="page"':'')).join('')+'</div>'
const stage=form=>view('sculpture').replace('{{form}}',form)
const controls=view('controls')
const screenPan='<div class="screenPan" tabindex="0" role="region" aria-label="CoBun desktop" data-label="CoBun 桌面"><img width="1950" height="1170" alt="CoBun"></div><span class="panHint" data-cn="滑动查看完整界面">Scroll to explore the desktop</span>'
const feature=topics.find(t=>t.featured)??topics[0]
const crumb=k=>'<a class="crumb" href="/'+k+'/">'+txt(k==='research'?['Research areas','研究方向']:title[k])+'</a>'
function next(k,item){return '<a class="next" href="/'+k+'/'+item.slug+'/">'+txt(k==='products'?['Next product','下一款产品']:['Next research area','下一个研究方向'])+'<span class="destination">'+txt(item.title)+icon('M3 12h18m-7-7 7 7-7 7')+'</span></a>'}
function studio(text,form,extra=''){
 return '<div class="studio"><div class="writing">'+text+'</div><div class="exhibit">'+stage(form)+controls+'</div></div>'+extra
}
function preview(p,movie=''){
 if(p.view==='elma')return view('conversation')
 if(p.view==='cobun')return '<div class="desktop"><canvas aria-hidden="true" id="threads"></canvas><button class="zoom" aria-label="Enlarge CoBun" data-label="放大 CoBun 界面"><img width="1950" height="1170" alt="CoBun" src="/media/ui.png"></button><dialog id="lightbox"><button aria-label="Close" data-label="关闭">×</button>'+screenPan+'</dialog><div class="desktopBar"><div class="seg"><button data-peek="ui" aria-pressed="true" data-cn="浅色">Light</button><button data-peek="dark" aria-pressed="false" data-cn="深色">Dark</button></div>'+movie+'</div></div>'
 if(p.view==='hearth')return '<div id="hearth">'+view('hearth').split('<div class="ember">').map((a,i)=>i?'<div class="ember">'+a.split('</article>')[0]:'').join('')+'</div>'
 return '<div class="print"><canvas data-art="bun" aria-hidden="true"></canvas></div>'
}
function showcase(home){
 const rows=home?featured:products.slice(0,6)
 if(!rows.length)return ''
 const info=rows.map(item=>{
  const intro=item.demo??item.intro??item.description
  const label=['Explore '+item.title[0],'了解 '+item.title[1]]
  const movie=home&&item.view==='cobun'?trailer:''
  return {heading:txt(item.title),copy:txt(intro,'p')+go('products/'+item.slug,label),tone:item.slug,
   art:preview(item,movie)}
 })
 const heading=home?txt(['Products','产品'],'h2'):txt(title.products,'h1')
 const allLink=home?'<a class="sectionLink" href="/products/">'+txt(['All products','全部产品'])+icon('M4 12h16m-6-6 6 6-6 6')+'</a>':''
 const directory=''
 if(rows.length<=3){
  const menu=info.map(({heading,copy},i)=>
   '<div class="chapter"><button class="chapterLink" aria-controls="panel'+i+'" aria-expanded="'+!i+'">'+heading+'</button>'+
   '<div class="reveal" '+(i?'inert':'')+'><div><div class="blurb">'+copy+'</div></div></div></div>').join('')
  const plates=info.map(({heading,copy,tone,art},i)=>
   '<div class="panel" data-tone="'+tone+'" id="panel'+i+'"><div class="mobileCopy"><h3>'+heading+'</h3><div class="blurb">'+copy+'</div></div>'+
   '<div class="plate">'+art+'</div></div>').join('')
  return '<section class="voyage" id="lab"><div class="prologue'+(allLink?' sectionHead':'')+'">'+heading+allLink+'</div>'+
   '<div class="dock"><div class="picker"><div class="chapters">'+menu+'</div></div></div>'+
   '<div class="reel">'+plates+'</div>'+(directory?'<div class="directoryExit">'+directory+'</div>':'')+'</section>'
 }
 return '<section class="showcase" id="lab" data-tone="'+info[0].tone+'"><div class="picker">'+heading+
 '<div class="choices">'+info.map(({heading,copy,tone},i)=>
  '<div class="choice"><button class="cap" aria-controls="panel'+i+'" aria-expanded="'+!i+'" data-tone="'+tone+'">'+heading+icon('M6 12h12M12 6v12')+'</button><div class="blurb" '+(i?'hidden':'')+'>'+copy+'</div></div>'
 ).join('')+'</div></div><div class="panels">'+info.map(({art},i)=>'<div class="panel" id="panel'+i+'" '+(i?'hidden':'')+'>'+art+'</div>').join('')+'</div></section>'
}
// In short headlines, let the pause between clauses determine the line break.
const questionTitle=(item,tag)=>{
 const [en,zh]=item.description
 return txt([en,zh.replace('，','，\n')],tag)
}
const questions=topics.length?'<section class="questions" id="waves" tabindex="-1"><div class="sectionHead"><h2>'+txt(['Research','研究'])+'</h2><a class="sectionLink" href="/research/">'+txt(['All research','全部研究'])+icon('M4 12h16m-6-6 6 6-6 6')+'</a></div>'+view('research-hall')+'</section>':''
const film='<dialog id="short"><button aria-label="Close film" data-label="关闭短片">×</button><video controls playsinline preload="none" src="/media/film.mp4" aria-label="CoBun First Bite"></video>'+txt(['CoBun concept film with simulated tasks and test results','CoBun 概念短片，任务与测试结果均为动画演示'],'p')+'</dialog>'
page('','front',view('atelier').replace('{{home}}',view('home'))+showcase(true)+questions+digest(updates,products)+film,['Spatial intelligence and developer tools','空间智能与编程工具'],'Explore how AI understands space and try CoBun and Hearth, our tools for developers')
const art=t=>({'spatial-intelligence':'research-spatial.jpg','model-architectures':'research-architecture.jpg','agent-systems':'research-agents.jpg?v=38a'})[t.slug]||'research-spatial.jpg'
const focus=()=>'50% 50%'
function studyArt(t,i){
 return '<span class="studyArt"><img alt="" loading="'+(i?'lazy':'eager')+'" width="1344" height="756" src="/media/'+art(t)+'"></span>'
}
const identifier=t=>'study-'+t.slug
const rail=topics.map((t,i)=>'<div class="selector"><button aria-controls="'+identifier(t)+'" aria-expanded="'+(i===0)+'"><small>'+String(i+1).padStart(2,'0')+'</small>'+txt(t.title)+'</button><div><div>'+txt(t.description,'p')+go('research/'+t.slug,['Follow the question','接着读'])+'</div></div></div>').join('')
const areas=topics.map((t,i)=>'<a class="studyCard" aria-label="'+esc(t.title[0])+'" data-label="'+esc(t.title[1])+'" id="'+identifier(t)+'" href="/research/'+t.slug+'/" style="--focus:'+focus(t)+'">'+studyArt(t,i)+'<div>'+txt(t.title,'h3')+txt(t.description,'p')+'</div>'+icon('M4 12h16m-7 -7 7 7-7 7')+'</a>').join('')
page('research','atrium areas',view('lantern')+'<section class="areaIndex" id="areas"><div class="indexTitle">'+txt(['Research areas','研究方向'],'h2')+link(archive)+'</div><div class="studies"><div class="rail">'+rail+'</div><div class="leaves">'+areas+'</div>'+'</div></section>'+noteIndex(topics),title.research,'How might a model develop a sense of space? Explore our questions about geometry, model architectures and agents')
function entries(key,items){
 return '<div class="entries">'+items.map(i=>'<a href="/'+key+'/'+i.slug+'/"><time>'+esc(i.date||'')+'</time><div>'+txt(i.title,'h2')+txt(i.description,'p')+'</div>'+'</a>').join('')+'</div>'
}
for(const group of [publications,models])group.sort((a,b)=>(b.date||'').localeCompare(a.date||''))
function directory(key,rows){
 const tools=key==='products',size=tools?6:12,total=Math.max(1,Math.ceil(rows.length/size))
 const target=n=>n===1?key:key+'/page/'+n
 for(let n=1;n<=total;n++){
   const group=rows.slice((n-1)*size,n*size)
   const pager=total===1?'':'<div class="paging">'+(n>1?link(target(n-1),['← Previous','← 上一页']):'<span></span>')+'<span>'+n+' / '+total+'</span>'+(n<total?link(target(n+1),['Next →','下一页 →']):'<span></span>')+'</div>'
   const opening='<div class="opening">'+txt(title[key],'h1')+(key===archive?tabs(key):'')+'</div>'
   const gallery=tools&&n===1&&rows.length
   page(target(n),gallery?'gallery':'directory',(gallery?showcase(false):opening+entries(key,group))+pager,title[key])
 }
}
directory('products',products)
if(publications.length)directory(archive,publications)
else page(archive,'directory library','<div class="opening">'+txt(title[archive],'h1')+tabs(archive)+'</div><section class="quiet"><div>'+txt(['No papers here yet. Our notebook is open','这里还没有论文，手记倒是写了几页'],'p')+'<a class="more" href="/research/#notes">'+txt(['Read the notes','翻翻研究手记'])+'</a>'+'</div><canvas aria-hidden="true" data-art="paper"></canvas></section>')
if(models.length)directory('models',models)
else page('models','atrium models',studio('<div class="statement">'+txt(title.models,'h1')+'<p aria-live="polite" data-cn="从另一个角度看，&#10;模型还能认出同一个物体吗？">Can a model recognize an object from a new angle?</p>'+go('research/model-architectures',['Explore model architectures','探索模型架构'])+'</div>'+txt(['Interactive geometry study','三维几何演示'],'small'),2))
buildJournal(page,updates,products,topics)
page('about','about',view('about').replace('{{github}}',github),title.about,'At CoBun Oven, we study spatial intelligence and build tools for developers')
for(const [key,items] of Object.entries({products,research:topics,[archive]:publications,models})){
 for(const [idx,item] of items.entries()){
  if(!/^[a-z0-9-]+$/.test(item.slug))throw Error('Invalid slug')
  const url=key+'/'+item.slug
  const related=publications.filter(r=>r.topic===item.slug)
  let body=crumb(key),kind='directory'
  if(item.view){
   kind='detail '+item.slug+'Page'
   let template=view(item.view).replace('{{screen}}',screenPan)
   if(item.view==='elma')template=template.replace('{{conversation}}',view('conversation'))
   body+=productView(template,item,updates)
  }else if(key==='research'){
   kind='atrium topic'
   kind+=' notebook'
   const desk=item.slug==='agent-systems'
   const alt=desk?' alt="Sunlit travertine museum gallery sculpture with two parallel brushed-brass rails threading five alternating carved limestone and frosted quartz-glass monoliths beneath a vertical brass checkpoint rod" data-alt="日光洒入暖石灰华美术馆展厅，两根细黄铜长轨串联起五枚交替排布的石材与磨砂石英玻璃体块，一根垂落黄铜定位杆轻落于中央石块凹槽处"':' alt=""'
   const cover='<figure class="windowPainting"><img src="/media/'+art(item)+'"'+alt+' width="1344" height="756" fetchpriority="high"></figure>'
   const action=desk?go('products/cobun',['Explore CoBun','了解 CoBun']):go('models',title.models)
   const geometry=desk?'':'<details class="geometry"><summary>'+txt(['Explore in 3D','探索三维结构'])+'</summary><div class="exhibit">'+stage(item.mode)+controls+'</div></details>'
   body='<article class="essay" style="--focus:'+focus(item)+'"><div class="essayIntro"><a class="returnIndex" href="/research/#'+identifier(item)+'">'+txt(title.research)+'</a>'+txt(item.title,'h1')+'</div>'+cover+
    '<div class="essayText">'+questionTitle(item,'h2')+'<div>'+item.body.map(p=>txt(p,'p')).join('')+action+'</div></div>'+readingNote(item)+geometry+'</article>'
   if(related.length)body+='<div class="related">'+txt(title[archive],'h2')+entries(archive,related)+'</div>'
  }else body+='<article class="reading">'+(item.date?'<time>'+esc(item.date)+'</time>':'')+txt(item.title,'h1')+txt(item.description,'p')+(item.body||[]).map(p=>txt(p,'p')).join('')+(item.link?'<a class="more" href="'+esc(new URL(item.link).href)+'">'+txt(item.linkLabel||['Learn more','了解详情'])+'</a>':'')+'</article>'
  if(key==='products'&&!item.view)body+=productNews(item,updates)
  if(items.length>1&&(key==='research'||key==='products'))body+=next(key,items[(idx+1)%items.length])
  page(url,kind,body,item.title,item.description[0])
 }
}
// The room selects these assets at runtime, outside the HTML link check.
for(const scene of ['','-aurora','-meteors','-tide']){
 for(const size of ['','-square','-tall']){
  const path='dist/media/atelier'+scene+size+'.webp'
  if(!fs.existsSync(path))throw Error('Missing study artwork '+path)
 }
}
const trimDot=s=>s.replace(/[。.]+$/,'')
const firstSentence=s=>{
 const m=s.match(/^[^。？！?!\n]+[。？！?!]?/)
 return trimDot((m?m[0]:s).trim())
}
const searchIndex=JSON.stringify([
 ...products.map(p=>({u:'/products/'+p.slug+'/',k:'product',f:1,
  en:[p.title[0],trimDot(p.description[0]),[p.pitch?.[0],p.intro?.[0],p.demo?.[0],p.slug,p.view==='elma'?'postcard':''].filter(Boolean).join(' ')],
  zh:[p.title[1],trimDot(p.description[1]),[p.pitch?.[1],p.intro?.[1],p.demo?.[1],p.slug,p.view==='elma'?'明信片':''].filter(Boolean).join(' ')]})),
 ...topics.map(t=>({u:'/research/'+t.slug+'/',k:'research',f:1,
  en:[t.title[0],trimDot(t.description[0]),(t.body||[]).map(b=>b[0]).join(' ')],
  zh:[t.title[1],trimDot(t.description[1]),(t.body||[]).map(b=>b[1]).join(' ')]})),
 ...topics.filter(t=>t.note).map((t,i)=>({u:'/research/'+t.slug+'/#note',k:'note',f:i===0?1:0,
  en:[t.note.title[0],trimDot(t.note.body[0][0].split('\n')[0]),t.title[0]+' '+t.note.body.map(b=>b[0]).join(' ')],
  zh:[t.note.title[1],trimDot(t.note.body[0][1].split('\n')[0]),t.title[1]+' '+t.note.body.map(b=>b[1]).join(' ')]})),
 ...updates.map((u,i)=>({u:'/updates/'+u.slug+'/',k:'update',f:i<2?1:0,m:u.version?'CoBun '+u.version:'',
  en:[u.title[0],firstSentence(u.description[0]),[u.version,u.slug,u.description[0],...(u.body||[]).map(b=>b[0])].filter(Boolean).join(' ')],
  zh:[u.title[1],firstSentence(u.description[1]),[u.version,u.slug,u.description[1],...(u.body||[]).map(b=>b[1])].filter(Boolean).join(' ')]})),
 ...publications.map(p=>({u:'/'+archive+'/'+p.slug+'/',k:'research',
  en:[p.title[0],trimDot(p.description[0]),(p.body||[]).map(b=>b[0]).join(' ')],
  zh:[p.title[1],trimDot(p.description[1]),(p.body||[]).map(b=>b[1]).join(' ')]})),
 ...models.map(m=>({u:'/models/'+m.slug+'/',k:'page',
  en:[m.title[0],trimDot(m.description[0]),(m.body||[]).map(b=>b[0]).join(' ')],
  zh:[m.title[1],trimDot(m.description[1]),(m.body||[]).map(b=>b[1]).join(' ')]})),
 {u:'/#waves',k:'page',en:['Research overview','Native spatial perception, model architectures and agent systems','spatial perception architecture agents geometry'],zh:['研究展厅','原生空间感知、模型架构与智能体系统','空间智能 空间感知 模型架构 智能体 几何']},
 {u:'/#atelier',k:'page',en:['Lakeside study','Enter the lakeside room and wooden star puzzle','room fireplace desk painting'],zh:['湖畔研究室','走进湖畔书房与木构星体','书房 壁炉 桌面 画框 木构']},
 {u:'/models/',k:'page',en:[title.models[0],'Can a model recognize an object from a new angle?','interactive 3d geometry mesh points'],zh:[title.models[1],'从另一个角度看，模型还能认出同一个物体吗？','三维 几何 曲面 线框 点云 模型']},
 {u:'/research/publications/',k:'page',en:['Publications','Research papers and notes archive','papers reports'],zh:['论文与报告','研究论文与手记归档','论文 报告']},
 {u:'/updates/',k:'page',en:['Updates','Release notes and lab news','releases changelog rss'],zh:['动态','版本更新与实验室消息','更新日志 订阅']},
 {u:'/about/',k:'page',en:['About CoBun Oven','Wild ideas, fresh from the oven','lab github spatial intelligence developer tools'],zh:['关于 CoBun Oven','这里，奇思妙想正在出炉','实验室 github 空间智能 编程工具']}
])+'\n'
const check=process.argv.includes('--check')
if(!check)fs.mkdirSync('dist/updates',{recursive:true})
for(const [name,data] of feeds(updates)){
 const file='dist/updates/'+name
 if(!check)fs.writeFileSync(file,data)
 else if(fs.readFileSync(file,'utf8')!==data)throw Error('Rebuild '+file)
}
if(!check)fs.writeFileSync('dist/search.json',searchIndex)
else if(fs.readFileSync('dist/search.json','utf8')!==searchIndex)throw Error('Rebuild dist/search.json')
const generated='generated-pages.json'
const previous=fs.existsSync(generated)?JSON.parse(fs.readFileSync(generated,'utf8')):[]
if(!check){
 for(const path of previous)if(/^[a-z0-9-]+(\/[a-z0-9-]+)*$/.test(path)&&!pages.has(path))fs.rmSync('dist/'+path+'/index.html',{force:true})
 fs.writeFileSync(generated,JSON.stringify([...pages.keys()],null,2)+'\n')
}
for(const [path,html] of pages){
 if(/{{[a-z]+}}/.test(html))throw Error('Unresolved placeholder in '+path)
 const dir='dist/'+(path?path+'/':''),file=dir+'index.html'
 for(const [,url] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)){
   const canonical=url.split(/[?#]/)[0]
   if(canonical.endsWith('/')?!pages.has(canonical.slice(1,-1)):!fs.existsSync('dist'+canonical))throw Error(path+' -> '+url)
 }
 if(!check){fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(file,html)}
 else if(fs.readFileSync(file,'utf8')!==html)throw Error('Rebuild '+file)
}
console.log(pages.size+' routes verified')
