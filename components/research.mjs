import {txt} from './html.mjs'

const notes=['Research notes','研究手记']

/** Each note lives alongside its question, with one shared index. */
export function noteIndex(topics){
 const links=topics.filter(t=>t.note).map(t=>
  '<a href="/research/'+t.slug+'/#note">'+txt(t.title)+txt(t.note.title,'strong')+'<span aria-hidden="true">↗</span></a>')
 return links.length?'<section class="noteIndex" id="notes">'+txt(notes,'h2')+links.join('')+'</section>':''
}

export function readingNote(topic,experiment=''){
 const note=topic.note
 if(!note)return ''
 return '<section class="readingNote" id="note"><a href="/research/#notes">'+txt(notes)+'</a>'+
  txt(note.title,'h2')+note.body.map((line,i)=>txt(line,'p')+(i===0?experiment:'')).join('')+'</section>'
}
