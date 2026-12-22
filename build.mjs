import fs from 'node:fs'
import {products,topics,publications,models,updates} from './catalog.mjs'
const pages=new Map(),view=id=>fs.readFileSync('views/'+id+'.html','utf8')
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const txt=([en,zh],tag='span')=>'<'+tag+' data-cn="'+esc(zh)+'">'+esc(en)+'</'+tag+'>'
const title={research:['Research','研究'],products:['Products','产品'],models:['Models','模型'],about:['About','关于'],updates:['Updates','动态'],'research/publications':['Publications','论文与报告']}
const archive='research/publications'
const icon=d=>'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>'
const link=(k,label=title[k],a='')=>'<a href="/'+k+'/" '+a+'>'+txt(label)+'</a>'
const go=(k,label)=>'<a class="more" href="/'+k+'/">'+txt(label)+ '</a>'
const github='<a href="https://github.com/CoBun-Oven" target="_blank" rel="noopener" class="git">GitHub</a>'
const primary=['research','products','models',...(updates.length?['updates']:[]),'about']
const brand='<a href="/" class="brand" aria-label="CoBun Oven"><img src="/huilan.svg" alt="" width="40" height="40"><span>CoBun Oven</span></a>'
const sub={research:topics,products:products.slice(0,2)}
const trailer='<button id="trailer" aria-haspopup="dialog" aria-controls="short"><svg viewBox="0 0 12 12" width="11" height="11" fill="currentColor" aria-hidden="true"><path d="M2 1.6Q2 .7 3 1.3L10 5.5Q11 6 10 6.5L3 10.7Q2 11.3 2 10.4Z"/></svg>'+txt(['CoBun film','CoBun 短片'])+'</button>'
function header(path){
 const items=primary.map(k=>{
  const current=path.split('/')[0]===k
  return '<div class="navitem">'+link(k,title[k],current?'aria-current="page"':'')+(sub[k]?
   '<button class="drop" aria-label="'+title[k][0]+' menu" data-label="'+title[k][1]+'菜单" aria-expanded="false" aria-controls="menu-'+k+'">'+icon('M6 9l6 6 6-6')+'</button><div class="fly" id="menu-'+k+'" hidden>'+
    sub[k].map(i=>link(k+'/'+i.slug,i.title)).join('')+(k==='research'?link(archive):go('products',['All products','全部产品']))+'</div>':'')+'</div>'
 }).join('')
 return '<header><div class="mast">'+brand+'<nav id="links">'+items+'</nav><div class="utils">'+github+'<button id="language" aria-label="切换到中文">中文</button>'+(path?'':trailer)+'<button id="hamb" aria-expanded="false" aria-controls="links" aria-label="Menu"><span></span><span></span></button></div></div></header>'
}
const seal='<a class="seal" href="#top" aria-label="Back to top" data-label="回到顶部"><svg viewBox="0 0 120 120" aria-hidden="true"><defs><path id="rim" d="M60,60 m-45,0 a45,45 0 1,1 90,0 a45,45 0 1,1 -90,0"/></defs><text><textPath href="#rim" textLength="282">COBUN OVEN · INDEPENDENT AI LAB · </textPath></text></svg><img alt="" src="/huilan.svg" width="54" height="54"></a>'
const footer='<footer><div>'+link('products')+products.slice(0,2).map(p=>link('products/'+p.slug,p.title)).join('')+'</div><div>'+link('research')+link(archive)+link('models')+'</div><div>'+link('about')+github+(updates.length?link('updates'):'')+'</div>'+seal+'<div class="colophon"><span>© 2026 CoBun Oven</span><a href="#top">'+txt(['Back to top','回到顶部'])+'</a></div></footer>'
function page(path,kind,body,label=title[path],description=label[0]){
 if(pages.has(path))throw Error('Duplicate '+path)
 const names=label.map(v=>path?v+' — CoBun Oven':'CoBun Oven — '+v)
 const scripts=['app','routes',...(kind.includes('areas')||kind.includes('notebook')?['study/reader']:[]),...(body.includes('paperPlane')?['study/folio']:[]),...(body.includes('data-landscape')?['study/lanterns']:[]),...(body.includes('class="voyage"')?['voyage']:[]),...(body.includes('id="ocean"')?['sea']:[]),...(body.includes('id="prism"')?['study/prism']:[]),...(!path||kind.includes('detail')||body.includes('id="send"')?['lab']:[])]
 pages.set(path,'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>'+esc(names[0])+'</title><meta name="description" content="'+esc(description)+'"><link rel="icon" href="/huilan-icon.svg">'+['site','lab','index','edition'].map(n=>'<link rel="stylesheet" href="/'+n+'.css?v='+(n==='edition'&&body.includes('paperPlane')?'23a':'20a')+'">').join('')+(kind.includes('notebook')||kind.includes('areas')?'<style>@view-transition{navigation:auto}</style>':'')+scripts.map(s=>'<script defer src="/'+s+'.js?v=20a"></script>').join('')+'</head><body id="top" data-en="'+esc(names[0])+'" data-zh="'+esc(names[1])+'" class="'+kind+'">'+header(path)+'<main>'+body+'</main>'+footer+'</body></html>\n')
}
const tabs=k=>'<div class="tabs">'+['research',archive].map(t=>link(t,t==='research'?['Research areas','研究方向']:title[t],t===k?'aria-current="page"':'')).join('')+'</div>'
const stage=form=>view('sculpture').replace('{{form}}',form)
const controls=view('controls')
const feature=topics.find(t=>t.featured)??topics[0]
const crumb=k=>'<a class="crumb" href="/'+k+'/">'+txt(k==='research'?['Research areas','研究方向']:title[k])+'</a>'
const more=(k,item)=>go(k+'/'+item.slug,item.title)
function next(k,item){return '<section class="next">'+txt(k==='products'?['Next product','下一款产品']:['Next research area','下一个研究方向'])+more(k,item)+'</section>'}
function studio(text,form,extra=''){
 return '<div class="studio"><div class="writing">'+text+'</div><div class="exhibit">'+stage(form)+controls+'</div></div>'+extra
}
function preview(p){
 if(p.view==='cobun')return '<div class="desktop"><canvas aria-hidden="true" id="threads"></canvas><button class="zoom" aria-label="Enlarge CoBun" data-label="放大 CoBun 界面"><img width="1950" height="1170" alt="CoBun" src="/media/ui.png"></button><dialog id="lightbox"><button aria-label="Close" data-label="关闭">×</button><img alt="CoBun"></dialog><div class="seg"><button data-peek="ui" aria-pressed="true" data-cn="浅色">Light</button><button data-peek="dark" aria-pressed="false" data-cn="深色">Dark</button></div></div>'
 if(p.view==='hearth')return '<div id="hearth">'+view('hearth').split('<div class="ember">').map((a,i)=>i?'<div class="ember">'+a.split('</article>')[0]:'').join('')+'</div>'
 return '<div class="print"><canvas data-art="bun" aria-hidden="true"></canvas></div>'
}
function showcase(home){
 const rows=[...(home?[feature]:[]),...products.slice(0,home?2:6)]
 const info=rows.map((item,i)=>{
 const topic=home&&i===0, key=topic?'research':'products',intro=topic?(item.slug==='spatial-intelligence'?['The rings seem to touch. Rotate them to find the gap. How can a model tell what changes with the view and what stays the same?','两个环看起来碰在了一起。转一转，看看它们之间的空隙。换个视角，模型还能判断它们的位置关系吗？']:item.description):
 item.slug==='cobun'?['Describe a change to your local project. CoBun turns the conversation into a coding task and lets you review each edit.','在本地项目里说说你想改什么。CoBun 会把对话整理成编程任务，改完后你可以逐行检查。']:
 item.slug==='hearth'?['Connect to model APIs and track usage in Hearth. Try the demo and send a line of poetry back to the ocean.','在 Hearth 里接入模型 API，查看用量和费用。试试这里的演示，把一句诗送回海面。']:item.description
 const label=topic?['Read about our research','了解研究方向']:['Explore '+item.title[0],'了解 '+item.title[1]]
 const subject=item.slug==='cobun'?['CoBun','CoBun']:item.slug==='hearth'?['Hearth','Hearth']:item.title
 return {heading:txt(subject),copy:txt(intro,'p')+go(key+'/'+item.slug,label),tone:topic?'glass':item.slug,
 art:topic?'<div class="exhibit">'+stage(item.mode)+controls+'</div>':preview(item)}
 })
 const heading=home?txt(['Inside the lab','研究与产品'],'h2'):txt(title.products,'h1')
 const directory=home?go('products',['All products','全部产品']):''
 if(rows.length<=3){
  const menu=info.map(({heading,copy},i)=>
   '<div class="chapter"><button class="chapterLink" aria-controls="panel'+i+'" aria-expanded="'+!i+'">'+heading+'</button>'+
   '<div class="reveal" '+(i?'inert':'')+'><div><div class="blurb">'+copy+'</div></div></div></div>').join('')
  const plates=info.map(({heading,copy,tone,art},i)=>
   '<div class="panel" data-tone="'+tone+'" id="panel'+i+'"><div class="mobileCopy"><h3>'+heading+'</h3><div class="blurb">'+copy+'</div></div>'+
   '<div class="plate">'+art+'</div></div>').join('')
  return '<section class="voyage" id="lab">'+(home?view('tide'):'')+'<div class="prologue">'+heading+'</div>'+
   '<div class="dock"><div class="picker"><div class="chapters">'+menu+'</div></div></div>'+
   '<div class="reel">'+plates+'</div>'+(home?'<div class="directoryExit">'+directory+'</div>':'')+'</section>'
 }
 return '<section class="showcase" id="lab" data-tone="'+info[0].tone+'"><div class="picker">'+heading+
 '<div class="choices">'+info.map(({heading,copy,tone},i)=>
  '<div class="choice"><button class="cap" aria-controls="panel'+i+'" aria-expanded="'+!i+'" data-tone="'+tone+'">'+heading+icon('M6 12h12M12 6v12')+'</button><div class="blurb" '+(i?'hidden':'')+'>'+copy+'</div></div>'
 ).join('')+'</div></div><div class="panels">'+info.map(({art},i)=>'<div class="panel" id="panel'+i+'" '+(i?'hidden':'')+'>'+art+'</div>').join('')+'</div></section>'
}
const studies=topics.filter(t=>t!==feature).slice(0,2)
const questions=studies.length?'<section class="questions"><h2>'+txt(['Open questions','我们在研究的问题'])+'</h2><div class="papers">'+studies.map((t,i)=>'<a href="/research/'+t.slug+'/" class="paper"><div class="caption">'+txt(t.title)+'</div>'+txt(t.description,'h3')+'<canvas aria-hidden="true" data-drawing="'+i+'"></canvas></a>').join('')+'</div></section>':''
const film='<dialog id="short"><button aria-label="Close film" data-label="关闭短片">×</button><video controls playsinline preload="none" src="/media/film.mp4" aria-label="CoBun First Bite"></video>'+txt(['CoBun concept film. The tasks and test results are animated examples.','CoBun 概念短片。任务与测试结果均为动画演示。'],'p')+'</dialog>'
page('','front',view('home')+showcase(true)+questions+film,['Independent AI lab','独立人工智能实验室'],'An independent AI lab exploring spatial intelligence and coding agents. Discover our research, products and models.')
const art=t=>t.mode===0?'window-rest.webp':'lakeside.jpg'
const focus=t=>['50%','0%','60%'][t.mode]||'50%'
const identifier=t=>'study-'+t.slug
const rail=topics.map((t,i)=>'<div class="selector"><button aria-controls="'+identifier(t)+'" aria-expanded="'+(i===0)+'"><small>'+String(i+1).padStart(2,'0')+'</small>'+txt(t.title)+'</button><div><div>'+txt(t.description,'p')+go('research/'+t.slug,['Read more','阅读详情'])+'</div></div></div>').join('')
const areas=topics.map((t,i)=>'<a class="studyCard" aria-label="'+esc(t.title[0])+'" data-label="'+esc(t.title[1])+'" id="'+identifier(t)+'" href="/research/'+t.slug+'/" style="--shared:'+identifier(t)+';--focus:'+focus(t)+'"><img alt="" loading="'+(i?'lazy':'eager')+'" width="1800" height="1200" src="/media/'+art(t)+'"><div>'+txt(t.title,'h3')+txt(t.description,'p')+'</div>'+icon('M4 12h16m-7 -7 7 7-7 7')+'</a>').join('')
page('research','atrium areas',view('lantern').replace('{{controls}}',controls.replace(/<button id="freeze".*?<\/button>/,'').replace('曲面">Surface','画卷">Painting').replace(/(<button id="reset".*?<\/svg>)/,'$1'+txt(['Reset view','重置视角'])))+'<section class="areaIndex" id="areas"><div class="indexTitle">'+txt(['Research areas','研究方向'],'h2')+link(archive)+'</div><div class="studies"><div class="rail">'+rail+'</div><div class="leaves">'+areas+'</div>'+'</div></section>')
function entries(key,items){
 return '<div class="entries">'+items.map(i=>'<a href="/'+key+'/'+i.slug+'/"><time>'+esc(i.date||'')+'</time><div>'+txt(i.title,'h2')+txt(i.description,'p')+'</div>'+'</a>').join('')+'</div>'
}
for(const group of [publications,models,updates])group.sort((a,b)=>(b.date||'').localeCompare(a.date||''))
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
else page(archive,'directory library','<div class="opening">'+txt(title[archive],'h1')+tabs(archive)+'</div><section class="quiet"><div>'+txt(['Our first papers and reports will appear here. In the meantime, explore the questions we’re working on.','实验室暂未发表论文或报告。你可以先看看我们正在研究的问题。'],'p')+go('research',['Explore research areas','查看研究方向'])+'</div><canvas aria-hidden="true" data-art="paper"></canvas></section>')
if(models.length)directory('models',models)
else page('models','atrium models',studio('<div class="statement">'+txt(title.models,'h1')+'<p aria-live="polite" data-cn="从另一个角度看，&#10;模型还能认出同一个物体吗？">Can a model recognize an object from a new angle?</p>'+go('research/model-architectures',['Explore model architectures','探索模型架构'])+'</div>'+txt(['No models have been released yet.','实验室暂未发布模型。'],'small'),2))
if(updates.length)directory('updates',updates)
page('about','about','<section class="hero"><canvas id="ocean" aria-hidden="true"></canvas><div class="letter">'+txt(['About CoBun Oven','关于 CoBun Oven'],'h1')+txt(['We’re an independent AI lab. We study how models understand space and build tools for writing software.','我们是一家独立的人工智能实验室。我们研究模型如何理解空间，也为写代码的人开发工具。'],'p')+github+'</div><button id="motion" aria-label="Pause waves" aria-pressed="false"><i></i></button></section>')
for(const [key,items] of Object.entries({products,research:topics,[archive]:publications,models,updates})){
 for(const [idx,item] of items.entries()){
  if(!/^[a-z0-9-]+$/.test(item.slug))throw Error('Invalid slug')
  const url=key+'/'+item.slug
  const related=publications.filter(r=>r.topic===item.slug)
  let body=crumb(key),kind='directory'
  if(item.view){
   kind='detail '+item.slug+'Page'
   body+=view(item.view)
  }else if(key==='research'){
   kind='atrium topic'
   kind+=' notebook'
   const desk=item.slug==='agent-systems'
   const cover=desk?view('notebook'):'<figure class="windowPainting"><img src="/media/'+art(item)+'" alt="" width="1800" height="1200" fetchpriority="high"></figure>'
   const action=desk?go('products/cobun',['Explore CoBun','了解 CoBun']):item.mode===2?go('models',['Explore models','了解模型']):''
   const geometry=desk?'':'<details class="geometry"><summary>'+txt(['Explore in 3D','探索三维结构'])+'</summary><div class="exhibit">'+stage(item.mode)+controls+'</div></details>'
   body='<article class="essay" style="--shared:'+identifier(item)+';--focus:'+focus(item)+'"><div class="essayIntro"><a class="returnIndex" href="/research/#'+identifier(item)+'">'+txt(title.research)+'</a>'+txt(item.title,'h1')+'</div>'+cover+
    '<div class="essayText">'+txt(item.description,'h2')+'<div>'+item.body.map(p=>txt(p,'p')).join('')+action+'</div></div>'+geometry+'</article>'
   if(related.length)body+='<div class="related">'+txt(title[archive],'h2')+entries(archive,related)+'</div>'
  }else body+='<article class="reading">'+(item.date?'<time>'+esc(item.date)+'</time>':'')+txt(item.title,'h1')+txt(item.description,'p')+(item.body||[]).map(p=>txt(p,'p')).join('')+(item.link?'<a class="more" href="'+esc(new URL(item.link).href)+'">'+txt(item.linkLabel||['Learn more','了解详情'])+'</a>':'')+'</article>'
  if(items.length>1&&(key==='research'||key==='products'))body+=next(key,items[(idx+1)%items.length])
  page(url,kind,body,item.title,item.description[0])
 }
}
const check=process.argv.includes('--check')
const generated='generated-pages.json'
const previous=fs.existsSync(generated)?JSON.parse(fs.readFileSync(generated,'utf8')):[]
if(!check){
 for(const path of previous)if(/^[a-z0-9-]+(\/[a-z0-9-]+)*$/.test(path)&&!pages.has(path))fs.rmSync('dist/'+path+'/index.html',{force:true})
 fs.writeFileSync(generated,JSON.stringify([...pages.keys()],null,2)+'\n')
}
for(const [path,html] of pages){
 const dir='dist/'+(path?path+'/':''),file=dir+'index.html'
 for(const [,url] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)){
   const canonical=url.split(/[?#]/)[0]
   if(canonical.endsWith('/')?!pages.has(canonical.slice(1,-1)):!fs.existsSync('dist'+canonical))throw Error(path+' -> '+url)
 }
 if(!check){fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(file,html)}
 else if(fs.readFileSync(file,'utf8')!==html)throw Error('Rebuild '+file)
}
console.log(pages.size+' routes verified')
