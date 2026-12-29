// WebDriver is started on the hosted macOS runner, never on the developer's Mac.
import assert from 'node:assert/strict'

async function command(path, data, method=data?'POST':'GET'){
 const response=await fetch('http://127.0.0.1:4444'+path,{
  method,headers:{'Content-Type':'application/json'},body:JSON.stringify(data),
  signal:AbortSignal.timeout(45000)
 })
 const {value}=await response.json()
 if(!response.ok)throw Error(path+' '+value.message)
 return value
}

const {sessionId,capabilities}=await command('/session',{capabilities:{alwaysMatch:{browserName:'safari'}}})
const session='/session/'+sessionId
console.log('Safari',capabilities.browserVersion)
try{
 for(const [route,selector] of [['/','.identity p'],['/about/','.tagline'],['/updates/','.newsHead h1']]){
  await command(session+'/url',{url:'http://127.0.0.1:8197'+route})
  const labels=await command(session+'/execute/sync',{args:[selector],script:`
   const title=document.querySelector(arguments[0])
   const language=document.querySelector('#language')
   const labels={}
   for(let i=0;i<2;i++){
    const rect=title.getBoundingClientRect()
    if(rect.width<1 || rect.left<0 || rect.right>innerWidth+1 || rect.bottom>innerHeight+1)
     throw Error('Heading outside viewport')
    labels[document.documentElement.lang]=title.innerText.trim()
    language.click()
   }
   return labels
  `})
  assert(labels.en && labels['zh-CN'] && labels.en!==labels['zh-CN'],route+' did not switch languages')
  console.log(route,labels)
 }
}finally{
 await command(session,undefined,'DELETE')
}
