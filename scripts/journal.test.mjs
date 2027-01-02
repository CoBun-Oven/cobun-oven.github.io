import test from 'node:test'
import assert from 'node:assert/strict'
import {collectReleases,sync} from './sync-releases.mjs'
import {journal,releasePost} from '../content/journal.mjs'
import {products,topics,updates} from '../catalog.mjs'
import {feeds} from '../components/feeds.mjs'
import {buildJournal,digest,productNews} from '../components/journal.mjs'

const sample={id:300,tag_name:'cobun-v8.2.1',draft:false,prerelease:false,
 published_at:'2026-10-22T10:20:30Z',updated_at:'2026-10-23T10:20:30Z',
 assets:['Mac.dmg','Linux.deb','Win.exe','NotMac.pkg.sha256','cli.tgz'].map(name=>({name,state:'uploaded',size:200}))}
const source=(list,latest=sample)=>path=>{
 if(!path)return {visibility:'public'}
 if(path.endsWith('latest'))return latest
 const n=Number(path.split('=').at(-1))
 return list.slice((n-1)*100,n*100)
}
const post={category:'lab',date:'2026-11-02',slug:'letter',title:['A & B','甲与乙'],description:['<hello>','你好']}
const build=rows=>journal(rows,products,topics)

test('Public stable releases only, with pagination and deterministic ordering',()=>{
 const other=Array.from({length:100},(_,i)=>({...sample,tag_name:'cobun-v1.0.'+i,id:i,published_at:'2026-10-01T10:20:30Z'}))
 const rows=collectReleases(source([...other,sample,{...sample,draft:true},
  {...sample,prerelease:true},{...sample,tag_name:'cobun-v1.2.4-rc.1'},{...sample,tag_name:'another-v4.0.0'}]))
 assert.equal(rows.length,101)
 assert.equal(rows[0].latest,true)
 assert.deepEqual(rows[0].platforms,['CLI','Linux','Windows','macOS'])
 assert.equal(rows.filter(r=>r.latest).length,1)
})
test('Failed, empty, private, or inconsistent sync cannot replace the snapshot',()=>{
 for(const read of [()=>({visibility:'private'}),source([]),source([sample,sample]),
  source([{...sample,id:5}]),source([{...sample,published_at:'broken'}]),()=>{throw Error('offline')}]){
  assert.throws(()=>collectReleases(read))
 }
})
test('A release without an editorial note links to the correct tag in every view',()=>{
 const item=releasePost(collectReleases(source([sample]))[0])
 const rows=build([item,post])
 const pages=new Map()
 buildJournal((path,kind,html)=>pages.set(path,html),rows,products,topics)
 assert.match(pages.get('updates/cobun-v8-2-1'),/releases\/tag\/cobun-v8.2.1/)
 assert.ok(pages.has('updates/category/product'))
 assert.ok(pages.has('updates/category/lab'))
 assert(!pages.has('updates/category/research'))
 assert.match(digest(rows,products),/cobun-v8-2-1/)
 assert.match(productNews(products.find(p=>p.slug==='cobun'),rows),/8\.2\.1/)
 assert.equal(productNews({slug:'hearth'},rows),'')
})
test('Bilingual JSON and both RSS feeds use stable permalinks, escape XML and omit drafts',()=>{
 const files=feeds(build([post,{...post,slug:'later',draft:true}]))
 const data=JSON.parse(files.get('feed.json'))
 assert.equal(data.items.length,1)
 assert.equal(data.items[0].title['zh-CN'],'甲与乙')
 for(const name of ['rss.xml','rss.zh.xml'])assert(files.get(name).includes(data.items[0].url))
 assert.match(files.get('rss.xml'),/A &amp; B/)
 assert.match(files.get('rss.xml'),/&lt;hello&gt;/)
 assert.match(files.get('rss.zh.xml'),/甲与乙/)
 assert.equal(JSON.parse(feeds([]).get('feed.json')).items.length,0)
})
test('Invalid paths, empty translations, broken references and invalid dates stop the build',()=>{
 for(const fields of [{slug:'../oops'},{category:'unknown'},{product:'missing'},{topic:'missing'},
  {title:['Missing','']},{date:'2026-02-30'},{link:'javascript:invalid()'}]){
  assert.throws(()=>build([{...post,...fields}]))
 }
 assert.throws(()=>build([post,post]))
})
test('Offline catalog and feeds agree about published releases',()=>{
 const rows=build(updates)
 const {items}=JSON.parse(feeds(rows).get('feed.json'))
 assert.equal(items.filter(i=>i.latest&&i.product==='cobun').length,1)
 assert.deepEqual(items.map(i=>i.id),rows.map(r=>r.slug))
 for(const row of rows.filter(r=>r.version))assert.equal(row.version.split('.').length,3)
})

test('Transient failures restart sync and persistent outages stop after three attempts',async()=>{
 let calls=0
 const skip=async()=>{}
 const rows=await sync(path=>{
  if(++calls===1)throw Error('TLS handshake timeout')
  return source([sample])(path)
 },skip)
 assert.equal(rows.length,1)
 calls=0
 await assert.rejects(sync(()=>{calls++;throw Error('HTTP 503')},skip),/HTTP 503/)
 assert.equal(calls,3)
})

test('Editorial picks use their own order without changing the feed or creating duplicate items',()=>{
 const rows=build([post,{...post,slug:'older',date:'2026-10-01',spotlight:1},
  {...post,slug:'recent',date:'2026-10-02',spotlight:2}])
 const html=digest(rows,products)
 assert.ok(html.includes('/older/')&&html.indexOf('/older/')<html.indexOf('/recent/'))
 assert.ok(!html.includes('/letter/'))
 assert.equal(JSON.parse(feeds(rows).get('feed.json')).items[0].id,'letter')
 for(const spotlight of [-1,0,1.5,'1'])assert.throws(()=>build([{...post,spotlight}]))
})

test('Only the corresponding CoBun story gets an interactive revision example',()=>{
 const article={...post,category:'product',product:'cobun',demo:'revision'}
 const pages=new Map()
 buildJournal((path,kind,html)=>pages.set(path,html),build([article]),products,topics)
 assert.match(pages.get('updates/letter'),/class="revisionPrompt"/)
 assert.throws(()=>build([{...article,product:'hearth'}]))
 assert.throws(()=>build([{...article,demo:'missing'}]))
})
