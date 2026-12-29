import {origin} from '../content/journal.mjs'
import {esc} from './html.mjs'

const bilingual=([en,zh])=>({en,'zh-CN':zh})
const permalink=row=>origin+'/updates/'+row.slug+'/'
export function feeds(rows){
 const items=rows.map(r=>({
  id:r.slug,url:permalink(r),published:r.published,updated:r.updated,
  category:r.category,product:r.product,topic:r.topic,version:r.version,
  platforms:r.platforms,latest:r.latest,source:r.link,
  title:bilingual(r.title),summary:bilingual(r.description),body:r.body.map(bilingual)
 }))
 const files=new Map([['feed.json',JSON.stringify({schema:1,items},null,2)+'\n']])
 for(const [i,lang] of ['en','zh-CN'].entries()){
  const rss=rows.map(row=>{
   const url=permalink(row)
   return '<item><title>'+esc((row.version?'CoBun '+row.version+' · ':'')+row.title[i])+'</title>'+
    '<link>'+url+'</link><guid isPermaLink="true">'+url+'</guid>'+
    '<pubDate>'+new Date(row.published).toUTCString()+'</pubDate>'+
    '<description>'+esc(row.description[i])+'</description></item>'
  }).join('\n')
  files.set(i?'rss.zh.xml':'rss.xml','<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel>'+
   '<title>CoBun Oven · '+(i?'动态':'Updates')+'</title><link>'+origin+'/updates/</link>'+
   '<description>'+(i?'产品更新、研究进展与实验室消息':'Products, research and lab news')+'</description>'+
   '<language>'+lang+'</language>\n'+rss+'\n</channel></rss>\n')
 }
 return files
}
