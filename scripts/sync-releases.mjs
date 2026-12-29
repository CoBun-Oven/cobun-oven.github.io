// Run only at sync time. The site build is deterministic and works offline.
import {execFileSync} from 'node:child_process'
import {writeFileSync,renameSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {setTimeout as wait} from 'node:timers/promises'
import {repository} from '../content/products.mjs'

function api(path){
 const json=execFileSync('gh',['api','--hostname','github.com','repos/'+repository+path],
  {encoding:'utf8',stdio:'pipe',timeout:30000,maxBuffer:32*1024*1024})
 return JSON.parse(json)
}

export function collectReleases(read=api){
 if(read('').visibility!=='public')throw Error('Only public releases can be synchronized')
 const latest=read('/releases/latest')
 const releases=[],seen=new Set()
 for(let page=1;;page++){
  const rows=read('/releases?per_page=100&page='+page)
  if(!Array.isArray(rows))throw Error('Invalid release response')
  for(const r of rows){
   if(r.draft!==false||r.prerelease!==false||!/^cobun-v\d+\.\d+\.\d+$/.test(r.tag_name))continue
   if(!Number.isSafeInteger(r.id)||seen.has(r.tag_name)||!r.published_at||!r.updated_at||!Array.isArray(r.assets))
    throw Error('Invalid or duplicate release')
   seen.add(r.tag_name)
   const platforms=new Set()
   for(const a of r.assets){
    if(a.state!=='uploaded'||!a.size)continue
    if(/\.(dmg|pkg)$/i.test(a.name))platforms.add('macOS')
    if(/\.(exe|msi)$/i.test(a.name))platforms.add('Windows')
    if(/\.(deb|rpm|AppImage)$/i.test(a.name))platforms.add('Linux')
    if(/\.tgz$/i.test(a.name))platforms.add('CLI')
   }
   releases.push({tag:r.tag_name,published:new Date(r.published_at).toISOString(),
    updated:new Date(r.updated_at).toISOString(),platforms:[...platforms].sort(),
    latest:r.id===latest.id&&r.tag_name===latest.tag_name})
  }
  if(rows.length<100)break
 }
 if(!releases.some(r=>r.latest))throw Error('Missing stable release. Keeping previous snapshot.')
 return releases.sort((a,b)=>b.published.localeCompare(a.published))
}

export async function sync(read=api,pause=wait){
 for(let attempt=0;;attempt++){
  try{return collectReleases(read)}
  catch(error){
   const transient=/timeout|timed out|connection reset|HTTP 5..|temporary failure/i.test(error.stderr??error.message)
   if(!transient||attempt>=2)throw error
   await pause(1500*(attempt+1))
  }
 }
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{
  const rows=await sync()
  const path=new URL('../content/releases.json',import.meta.url)
  const temp=new URL('./releases.json.tmp',path)
  writeFileSync(temp,JSON.stringify(rows,null,2)+'\n')
  renameSync(temp,path)
  console.log(rows.length+' public CoBun releases, latest '+rows.find(r=>r.latest).tag)
 }catch(error){
  console.error('Release sync failed. Previous snapshot retained.',error.stderr?.trim()||error.message)
  process.exitCode=1
 }
}
