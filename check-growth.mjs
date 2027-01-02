// Smoke-test future catalog sizes in an isolated copy. No fixtures enter dist.
import fs from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const cwd=fs.mkdtempSync(join(tmpdir(),'oven-catalog-'))
const page=path=>fs.readFileSync(join(cwd,'dist',path,'index.html'),'utf8')
try{
 for(const f of ['build.mjs','components','content','views','catalog.mjs','dist','generated-pages.json'])fs.cpSync(f,join(cwd,f),{recursive:true})
 const base=fs.readFileSync('catalog.mjs','utf8')
 fs.appendFileSync(join(cwd,'catalog.mjs'),`
 updates.push({slug:'post-for-product',date:'2024-12-01',category:'product',product:'fixture-2',title:['Release','发布'],description:['Preview','测试']})
 for(const group of [products,publications,models,updates])for(let i=1;i<=15;i++)group.push({
   slug:'fixture-'+i,title:['Fixture '+i,'测试 '+i],description:['Preview','测试'],category:'research',topic:'spatial-intelligence',date:'2025-01-'+String(i).padStart(2,'0')
 })
 `)
 const run=()=>execFileSync(process.execPath,['build.mjs'],{cwd,stdio:'inherit'})
 run()
 assert.equal((page('products').match(/class="cap"/g)||[]).length,6)
 assert(page('products/page/3').includes('fixture-15'))
 assert(page('research/spatial-intelligence').includes('research/publications/fixture-1/'))
 assert(page('').includes('href="/updates/"')&&!page('').includes('fixture-'))
 for(const key of ['models','research/publications'])assert(page(key+'/page/2').includes('fixture-1/'))
 assert(page('updates/category/research/page/2').includes('fixture-1/'))
 assert(page('updates/category/product').includes('CoBun'))
 assert(!page('updates/category/product').includes('fixture-1/'))
 assert(page('updates/fixture-1').includes('href="/research/spatial-intelligence/"'))
 assert(page('products/fixture-2').includes('/updates/post-for-product/'))
 assert(!page('products/fixture-1').includes('versionNote'))
 assert(!page('updates/category/research').includes('href="/updates/cobun-v'))
 // The complete directory stays reachable even as featured products accumulate.
 const footer=()=>page('').split('<footer>')[1].split('</footer>')[0]
 assert.match(footer(),/href="\/products\/"[^>]*><span data-cn="全部产品">All products/)
 fs.appendFileSync(join(cwd,'catalog.mjs'),`
 for(const item of products.filter(p=>p.slug.startsWith('fixture-')))item.featured=100
 `)
 run()
 assert.equal((footer().match(/href="\/products\/[^"]+\/"/g)||[]).length,3)
 assert.doesNotMatch(footer(),/fixture-/)
 assert(page('products/page/3').includes('fixture-15'))
 fs.writeFileSync(join(cwd,'catalog.mjs'),base)
 run()
 assert(!fs.existsSync(join(cwd,'dist/products/page/3/index.html')))
 assert(!fs.existsSync(join(cwd,'dist/updates/fixture-1/index.html')))
 assert.equal(page(''),fs.readFileSync('dist/index.html','utf8'))
 console.log('Catalog growth and removal checks passed')
}finally{fs.rmSync(cwd,{recursive:true,force:true})}
