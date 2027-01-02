import {readFileSync} from 'node:fs'
import {repository} from './products.mjs'
import {notes,posts} from './updates.mjs'

export const categories={product:['Product updates','产品更新'],research:['Research','研究进展'],lab:['Lab news','实验室消息']}
export const origin='https://cobun.tech'

export function releasePost({tag,published,updated,platforms,latest},copy=notes[tag]){
 if(!/^cobun-v\d+\.\d+\.\d+$/.test(tag))throw Error('Invalid stable tag')
 const version=tag.slice(7)
 return {
  slug:tag.replaceAll('.','-'),date:published.slice(0,10),published,updated,platforms,latest,version,
  category:'product',product:'cobun',link:'https://github.com/'+repository+'/releases/tag/'+tag,
  title:['CoBun '+version+' is available','CoBun '+version+' 已发布'],
  description:['Read the release notes and find the available downloads on GitHub.','在 GitHub 查看此版本的完整更新说明和下载文件'],
  ...copy
 }
}

export function journal(rows,products,topics){
 const ids=new Set()
 const localized=v=>Array.isArray(v)&&v.length===2&&v.every(s=>typeof s==='string'&&s.trim())
 const result=[]
 for(const item of rows){
  if(item.draft)continue
  const {slug,date,category,product,topic,title,description,body=[],art,spotlight,demo}=item
  if(typeof slug!=='string'||!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug||'')||ids.has(slug)||!Object.hasOwn(categories,category)
    ||!/^\d{4}-\d\d-\d\d$/.test(date)||new Date(date).toISOString().slice(0,10)!==date
    ||(spotlight!==undefined&&(!Number.isSafeInteger(spotlight)||spotlight<1))
    ||(demo!==undefined&&(demo!=='revision'||product!=='cobun'))
    ||!localized(title)||!localized(description)||!Array.isArray(body)||!body.every(localized)
    ||(product&&!products.some(p=>p.slug===product))||(topic&&!topics.some(t=>t.slug===topic))
    ||(category==='product'&&!product)||(art&&!/^[a-z0-9-]+\.(svg|webp|jpg|png)$/.test(art))
    ||(item.link&&new URL(item.link).protocol!=='https:'))throw Error('Invalid or duplicate post '+slug)
  ids.add(slug)
  const published=item.published??date+'T00:00:00.000Z'
  if(new Date(published).toISOString().slice(0,10)!==date)throw Error('Invalid publication time '+slug)
  result.push({...item,published,updated:new Date(item.updated??published).toISOString(),body})
 }
 return result.sort((a,b)=>b.published.localeCompare(a.published)||a.slug.localeCompare(b.slug))
}

const snapshot=JSON.parse(readFileSync(new URL('releases.json',import.meta.url),'utf8'))
export const updates=[...snapshot.map(r=>releasePost(r)),...posts]
