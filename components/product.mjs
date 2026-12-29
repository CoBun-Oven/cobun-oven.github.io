import {txt,esc} from './html.mjs'
import {productNews} from './journal.mjs'

export function productView(template,item,updates){
 const links=(item.links??[]).map(l=>'<a href="'+esc(l.url)+'" target="_blank" rel="noopener"'+
  (l.china?' class="china"':'')+'>'+txt(l.label)+'</a>').join('')
 return template.replace('{{pitch}}',()=>txt(item.pitch)).replace('{{intro}}',()=>txt(item.intro,'p'))
  .replace('{{action}}',()=>'<a class="solid" href="'+esc(item.url)+'" target="_blank" rel="noopener">'+txt(item.action)+'</a>')
  .replace('{{links}}',()=>links).replace('{{news}}',()=>productNews(item,updates))
}
