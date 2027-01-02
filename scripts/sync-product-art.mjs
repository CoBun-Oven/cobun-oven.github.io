// Refresh the checked-in Elma mark without making the website build depend on the app.
import {readFileSync,writeFileSync} from 'node:fs'
const mark=readFileSync(new URL('../../Elma/assets/brand/Elma-Mark.svg',import.meta.url),'utf8')
if(!mark.includes('question-exclamation')||/<(?!\/?(?:svg|g|path|title)\b)|\bon\w+\s*=|href|url\(/i.test(mark)){
 throw Error('Check the Elma mark before syncing')
}
writeFileSync(new URL('../dist/media/elma.svg',import.meta.url),mark)
