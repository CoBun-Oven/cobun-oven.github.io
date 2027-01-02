import {readFileSync} from 'node:fs'
import {txt,esc,icon} from './html.mjs'
import {categories} from '../content/journal.mjs'

const path=row=>'/updates/'+row.slug+'/'
const date=row=>{
 const d=new Date(row.date)
 return '<time datetime="'+row.date+'">'+txt(['en-US','zh-CN'].map(lang=>
  d.toLocaleDateString(lang,{year:'numeric',month:'short',day:'numeric',timeZone:'UTC'})))+'</time>'
}
const image=row=>row.art?'<img class="noteArt" src="/media/'+row.art+'" width="720" height="440" alt="">':''
const arrow=icon('M4 12h16m-6-6 6 6-6 6')
const subscription='<div class="subscription">'+icon('M4 4a16 16 0 0 1 16 16M4 10a10 10 0 0 1 10 10M6 18a1 1 0 1 1-2 0 1 1 0 0 1 2 0')+
 '<a lang="en" href="/updates/rss.xml">RSS feed</a><a lang="zh-CN" href="/updates/rss.zh.xml">订阅 RSS</a></div>'

function label(row,products){
 const product=products.find(p=>p.slug===row.product)
 return product?txt(product.title.map(s=>s+(row.version?' '+row.version:''))):txt(categories[row.category])
}
const firstSentence=s=>{
 const m=s.match(/^[^。？！?!\n]+[。？！?!]?/)
 return (m?m[0]:s).trim().replace(/[。.]+$/,'')
}
function line(row,products,home=false){
 const summary=home?txt(row.description.map(firstSentence),'p'):txt(row.description,'p')
 return '<a class="postLine" href="'+path(row)+'">'+date(row)+'<div class="byline">'+label(row,products)+'</div>'+
  '<div>'+txt(row.title,home?'h3':'h2')+summary+'</div>'+arrow+'</a>'
}
export function digest(rows,products){
 if(!rows.length)return ''
 const picks=rows.filter(r=>r.spotlight).sort((a,b)=>a.spotlight-b.spotlight)
 const visible=picks.length?picks:rows
 return '<section class="digest"><div class="newsHead">'+txt(['Fresh from the oven','最近出炉'],'h2')+
  '<a href="/updates/">'+txt(['All updates','全部动态'])+arrow+'</a></div>'+
  visible.slice(0,2).map(r=>line(r,products,true)).join('')+'</section>'
}
export function productNews(product,rows){
 const list=rows.filter(r=>r.product===product.slug)
 const post=list.find(r=>r.latest)??list[0]
 if(!post)return ''
 const name=post.version?['What’s new in '+post.version,post.version+' 更新说明']:post.title
 return '<a class="versionNote" href="'+path(post)+'">'+txt(name)+arrow+'</a>'
}

export function buildJournal(page,rows,products,topics){
 if(!rows.length)return
 const kinds=Object.keys(categories).filter(k=>rows.some(r=>r.category===k))
 const groups=kinds.length>1?['all',...kinds]:['all']
 const root=k=>k==='all'?'updates':'updates/category/'+k
 for(const key of groups){
  const list=key==='all'?rows:rows.filter(r=>r.category===key)
  const count=Math.ceil(list.length/12)
  const target=n=>root(key)+(n===1?'':'/page/'+n)
  const menu=groups.length===1?'':'<div class="newsTabs">'+groups.map(k=>
   '<a href="/'+root(k)+'/"'+(k===key?' aria-current="page"':'')+'>'+txt(categories[k]??['All','全部'])+'</a>').join('')+'</div>'
  for(let n=1;n<=count;n++){
   const entries=list.slice((n-1)*12,n*12)
   const first=n===1?entries.shift():null
   const feature=!first?'':'<a class="leadPost" href="'+path(first)+'">'+
    '<div><div class="postMeta">'+label(first,products)+date(first)+'</div>'+txt(first.title,'h2')+txt(first.description,'p')+
    '<span class="readPost">'+txt(['Read update','阅读详情'])+arrow+'</span></div>'+image(first)+'</a>'
   const pager=count===1?'':'<div class="paging">'+
    (n>1?'<a href="/'+target(n-1)+'/">'+txt(['Newer','上一页'])+'</a>':'<span></span>')+
    '<span>'+n+' / '+count+'</span>'+(n<count?'<a href="/'+target(n+1)+'/">'+txt(['Older','下一页'])+'</a>':'<span></span>')+'</div>'
   page(target(n),'journal','<div class="newsHead">'+txt(['Updates','动态'],'h1')+subscription+'</div>'+
    menu+feature+entries.map(r=>line(r,products)).join('')+pager,categories[key]??['Updates','动态'])
  }
 }
 for(const row of rows){
  const product=products.find(p=>p.slug===row.product)
  const topic=topics.find(t=>t.slug===row.topic)
  const related=[product,topic].filter(Boolean)
  const links=(row.link?'<a href="'+esc(row.link)+'">'+txt(row.version?
   ['Release notes and downloads','完整说明与下载']:['Read more','延伸阅读'])+icon('M6 18 18 6M7 6h11v11')+'</a>':'')+
   related.map(ref=>'<a href="/'+(ref===product?'products':'research')+'/'+ref.slug+'/">'+txt(ref.title)+arrow+'</a>').join('')
  const body='<article class="newsArticle"><a href="/updates/" class="backNews">'+icon('M20 12H4m6 6-6-6 6-6')+txt(['All updates','全部动态'])+'</a>'+
   '<div class="postMeta">'+label(row,products)+date(row)+'</div>'+txt(row.title,'h1')+txt(row.description,'p')+
   (row.demo==='revision'?readFileSync(new URL('../views/revision.html',import.meta.url),'utf8'):image(row))+row.body.map(t=>txt(t,'p')).join('')+
   (row.platforms?.length?'<small>'+txt(['Downloads for ','可下载版本　'])+esc(row.platforms.join(' / '))+'</small>':'')+
   (links?'<div class="newsLinks">'+links+'</div>':'')+'</article>'
  page('updates/'+row.slug,'journal',body,row.title,row.description[0])
 }
}
