(()=>{
 const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
 const reduce=matchMedia('(prefers-reduced-motion:reduce)'),cn=()=>document.documentElement.lang!=='en';
 const T=(en,zh)=>cn()?zh:en;
 const name=$('.identity p'), home=$('.hero'), sound=$('#sound'), response=$('#result'), send=$('#send');
 let applied=0, poem=0, line=-1, phase='ready',requestId=0;
 let cueTimer;
 const poems=[
 ['The moon leaves a silver door ajar','月亮给海留了一道门'],
 ['Evening folds its gold into the waves','黄昏把最后一寸金色折进浪里'],
 ['The shore remembers every return','每一次归来，岸都记得']
 ];
 function cue(en,zh){const hint=$('#cue');hint.textContent=T(en,zh);hint.classList.add('show');clearTimeout(cueTimer);cueTimer=setTimeout(()=>hint.classList.remove('show'),3100)}
 function select(group,target){all(group).forEach(a=>a.setAttribute('aria-pressed',String(a===target)))}
 function animate(e){if(!reduce.matches)e.animate([{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'translateY(0)'}],{duration:500,easing:'cubic-bezier(.16,1,.25,1)'})}
function linesForHome(){return [
   poems,
   [['A crescent catches on a thread of tide','一弯月，挂在潮水的银线上'],['The sun goes down in a thousand copper coins','落日碎成一千枚铜币，沉入海底'],['The waves return to finish yesterday’s sentence','潮水回来，把昨天的话说完']]
 ];}
 if(home){
 function noteTitle(){
   name.classList.toggle('poetry',line!==-1);
   name.textContent=line===-1?T(name.dataset.en,name.dataset.cn):T(...line);
   $('#restore').hidden=!applied&&line===-1;
 }
 const skies=$('#skies'),sky=$('#sky');
 function choose(open){skies.hidden=!open;sky.setAttribute('aria-expanded',String(open))}
 sky.onclick=()=>choose(skies.hidden);
 document.addEventListener('click',e=>{if(!e.target.closest('.scenery'))choose(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!skies.hidden){choose(false);sky.focus()}});
 function paintScene(i){applied=i;home.dataset.sky=String(i);try{sessionStorage.setItem('oven-sky',String(i))}catch{}renderScene(i);select('[data-scene]',all('[data-scene]')[i]);noteTitle()}
 all('[data-scene]').forEach(b=>b.onclick=()=>{paintScene(+b.dataset.scene);choose(false);sky.focus({preventScroll:true});animate($('#ocean'))});
 $('#restore').onclick=()=>{line=-1;paintScene(0);animate(name);sky.focus({preventScroll:true})};
 let saved=0;try{saved=Number(sessionStorage.getItem('oven-sky'))}catch{}
 const opts=new URLSearchParams(location.search),skyIndex=Number(opts.get('sky')||saved);
 const couplet=opts.get('line');
 if(couplet&&/^[01][0-2]$/.test(couplet))line=linesForHome()[+couplet[0]][+couplet[1]];
 paintScene([0,1,2,3].includes(skyIndex)?skyIndex:0);
 document.addEventListener('locale',noteTitle);
 }
 if($('#walk')){
 all('[data-view]').forEach(b=>b.onclick=()=>{
   select('[data-view]',b);
   for(const id of ['walk','workspace'])$('#'+id).hidden=id!==b.dataset.view;
   animate($('#'+b.dataset.view))
 });
 let step=0,passed=false,project='CoBun';
 const input=$('#draft'),stored=new Map();
 function change(drafts,id,text,nextId){drafts.set(id,text);return drafts.get(nextId)??''}
 function switchTo(b){
   input.value=change(stored,project,input.value,b.dataset.draft);
   project=b.dataset.draft;select('[data-draft]',b);
   input.setAttribute('aria-label',project+T(' draft',' 草稿'));
 }
 all('[data-draft]').forEach(b=>b.onclick=()=>switchTo(b));
 function fresh(){
   stored.clear();input.value=T('A note for CoBun','给 CoBun 的草稿');project='CoBun';
   stored.set('Atlas',T('A note for Atlas','给 Atlas 的草稿'));switchTo(all('[data-draft]')[0])
 }
 const progress=$('#progress'),next=$('#next');
 function walk(){
   const pages=[
     [T('The editor clears its only draft on every switch. I can save a separate draft for each conversation.','所有对话共用一份草稿，切换时就被清空了。可以让每个对话单独保存草稿。'),T('Create task','创建任务')],
     [T('Save the draft before switching projects. Restore it by conversation ID when you return.','切换前保存草稿，回来时按对话 ID 恢复。'),T('Run task','执行任务')],
     [T('I’ve updated draft.ts. Review the changes and check that switching projects preserves both drafts.','已修改 draft.ts。检查改动，再试试切换项目能否保留两份草稿。'),T('Review changes','查看改动')],
     ['<code>src/draft.ts</code><pre><del>− draft = ""</del><ins>+ drafts.set(id, text)</ins><ins>+ draft = drafts.get(nextId) ?? ""</ins></pre>',T('Run local test','运行本地测试')],
     [passed?T('✓ Both drafts restored. Edit one and switch projects.','✓ 两份草稿都已恢复。改一改文字，再切换项目试试。'):T('Draft check failed','草稿恢复失败'),T('Try again','再试一次')]
   ];
   $('#drafts').hidden=step!==4||!passed;
   input.setAttribute('aria-label',project+T(' draft',' 草稿'));
   progress.innerHTML=pages[step][0];next.textContent=pages[step][1];
   $('#again').hidden=step===0||step===4;
   $('#walk').dataset.step=step
   $('#stepNumber').textContent=(step+1)+' / '+pages.length
   $('#walk').style.setProperty('--complete',(step+1)/pages.length)
   animate(progress)
 }
 function testDrafts(){
   const drafts=new Map();

   const first=change(drafts,'CoBun','Hello','Atlas');
   const second=change(drafts,'Atlas','World','CoBun');
   return first===''&&second==='Hello'&&change(drafts,'CoBun',second,'Atlas')==='World'
 }
 next.onclick=()=>{step=(step+1)%5;if(step===4){passed=testDrafts();fresh()}walk()};
 $('#again').onclick=()=>{step=0;walk();next.focus({preventScroll:true})};
 walk();document.addEventListener('locale',walk);
 }
 if(send){
 function sdk(on){$('.promptbox').hidden=on;$('.sdk').hidden=!on;animate(on?$('.sdk'):$('.promptbox'));(on?$('.exit-code'):$('#model')).focus({preventScroll:true})}
 if($('#connect'))$('#connect').onclick=()=>{sdk(true);const area=$('.ember'),rect=area.getBoundingClientRect();if(rect.bottom>innerHeight||rect.top<68)area.scrollIntoView({block:'start'})};
 $('.exit-code').onclick=()=>sdk(false);
 const model=$('#model'),put=$('#put'),usage=$('#usage');
 // Sample token counts and USD per million tokens. No provider request or billing.
 const demoRates=[{input:1,output:4,counts:[18,17,16]},{input:3,output:12,counts:[22,24,21]}]
 const lines=linesForHome();
 const answer=()=>lines[+model.value][poem];
 function status(){
  const prompts=[['Write a line about the moon','写一句关于月亮的诗'],['Capture the last light of day','写一句关于余晖的诗'],['Write about the returning tide','写一句关于潮汐的诗']];
  const running=phase==='running',done=phase==='done';
  send.textContent=running?T('Receiving…','接收中…'):done?T('Send again','再次发送'):T('Send request','发送请求');
  send.disabled=running;put.hidden=!done;
  response.textContent=phase==='ready'?T(...prompts[poem]):done?T(...answer()):'';
  const rate=demoRates[+model.value]
  const total=rate.counts[poem],input=[8,7,7][poem],output=total-input
  const fee=((input*rate.input+output*rate.output)/1e6).toFixed(6)
  usage.textContent=done?total+' tokens':running?T('Streaming','接收中'):'0 tokens'
  $('#receipt').textContent=done?
   T(input+' in · '+output+' out · $'+fee,'输入 '+input+' · 输出 '+output+' · $'+fee):
   T('Send to see usage and cost','发送后查看用量和费用')
  $('#hearth').classList.toggle('flow',running)
  $('#hearth').dataset.skyline=poem
 }
 function stop(){requestId++;phase='ready';status()}
 all('[data-poem]').forEach(b=>b.onclick=()=>{poem=+b.dataset.poem;select('[data-poem]',b);stop();animate(response)});
 model.onchange=stop;
 put.onclick=()=>{let sky=0;try{sky=Number(sessionStorage.getItem('oven-sky'))||0}catch{}location.assign('/?line='+model.value+poem+'&sky='+sky)};
 send.onclick=()=>{
  if(reduce.matches){phase='done';status();return}
  const key=++requestId,text=T(...answer());phase='running';status();
  const then=performance.now();
  function type(now){if(requestId!==key)return;
   const f=Math.max(0,(now-then-280)/(model.value==='0'?1000:1660));response.textContent=text.slice(0,Math.ceil(f*text.length));
   if(f<1)requestAnimationFrame(type);else{phase='done';status()}}
  requestAnimationFrame(type)
 };
 status();document.addEventListener('locale',()=>{if(phase==='running')stop();else status()});
 }
 if(!home)return;
 function labels(){
   sound.setAttribute('aria-label',sound.getAttribute('aria-pressed')==='true'?T('Mute the sea','关闭海浪琴'):T('Play the sea','弹奏海浪'));

 }
 labels();document.addEventListener('locale',labels);
 // The wave instrument only creates an audio context after explicit opt-in.
 const canvas=$('#trails'),g=canvas.getContext('2d');
 let instrument=false,audio,master,delay,voices=[],width,height,trail=[],lastNote=-1,lastAt=-1e3,raf=0;
 const scale=[50,54,57,59,62,66,69,71,74,78,81,83];
 function tone(i,amount=.15){
   if(!instrument||!audio)return;
   const time=audio.currentTime,freq=440*Math.pow(2,(scale[i]-69)/12);
   const gain=audio.createGain();gain.connect(master);
   gain.gain.setValueAtTime(0,time);gain.gain.linearRampToValueAtTime(amount,time+.021);gain.gain.exponentialRampToValueAtTime(.0001,time+1.9);
   for(const [r,vol] of [[1,1],[2.002,.14],[3.01,.045]]){
    const o=audio.createOscillator(),level=audio.createGain();level.gain.value=vol;
    o.frequency.value=freq*r;o.connect(level);level.connect(gain);o.start(time);o.stop(time+2.1);
    o.onended=()=>{o.disconnect();level.disconnect()}
   }
   voices=voices.filter(v=>v.end>time);voices.push({gain,end:time+2.1});
   if(voices.length>9)voices.shift().gain.gain.setTargetAtTime(.0001,time,.035)
 }
 sound.onclick=async()=>{
   try{
    if(!audio){
     audio=new (window.AudioContext||window.webkitAudioContext)();master=audio.createGain();master.connect(audio.destination);
     delay=audio.createDelay(1);delay.delayTime.value=.325;
     const wet=audio.createGain();wet.gain.value=.215;master.connect(delay);delay.connect(wet);wet.connect(audio.destination);wet.connect(delay)
    }
    await audio.resume();instrument=!instrument;
    if(instrument){master.gain.setTargetAtTime(.62,audio.currentTime,.02);tone(4);setTimeout(()=>tone(6,.10),165);cue('Glide across the waves to play','在海面上划动，试着弹一段旋律')}
    else {master.gain.setTargetAtTime(0,audio.currentTime,.012);setTimeout(()=>{if(!instrument)audio.suspend()},170);cue('Sound off','海浪琴已关闭')}
    sound.setAttribute('aria-pressed',String(instrument));
    sound.querySelector('span').textContent=instrument?T('Mute','静音'):T('Play the sea','弹奏海浪');
    home.classList.toggle('playable',instrument);sound.setAttribute('aria-label',instrument?T('Mute the sea','关闭海浪琴'):T('Play the sea','弹奏海浪'))
   }catch{cue('Audio is unavailable in this browser','当前浏览器暂时无法播放声音')}
 };
 document.addEventListener('locale',()=>{sound.querySelector('span').textContent=instrument?T('Mute','静音'):T('Play the sea','弹奏海浪')});
 function render(now){
  g.clearRect(0,0,width,height);trail=trail.filter(p=>now-p.time<1270);
  g.globalCompositeOperation='lighter';
  for(const p of trail){
   const age=(now-p.time)/1270,fade=Math.max(0,1-age);const x=p.x,y=p.y;
   const light=g.createRadialGradient(x,y,0,x,y,28+age*42);
   light.addColorStop(0,'rgba(255,212,142,'+fade*.29+')');light.addColorStop(1,'rgba(255,199,123,0)');
   g.fillStyle=light;g.fillRect(x-78,y-78,156,156);
   for(let i=0;i<18;i++){
    const d=i*2.4,dist=(i%7+2)*(age*14+1.8);
    const a=x+Math.cos(d)*dist,b=y+.33*Math.sin(d)*dist-age*age*(9+i*2);
    g.fillStyle='rgba(255,229,173,'+fade*(.51+.44*Math.sin(age*11+i))+')';
    g.beginPath();g.arc(a,b,(.7+i%3*.52)*fade,0,Math.PI*2);g.fill()
   }
  }
  raf=trail.length?requestAnimationFrame(render):0
 }
 new ResizeObserver(()=>{width=home.clientWidth;height=home.clientHeight;const d=Math.min(devicePixelRatio,2);canvas.width=width*d;canvas.height=height*d;g.setTransform(d,0,0,d,0,0)}).observe(home);
 function perform(e){
   if(e.target.closest('a,button,header'))return;
   const box=home.getBoundingClientRect(),x=e.clientX-box.left,y=e.clientY-box.top,now=performance.now();
   const tap=e.type==='pointerdown';
   if(y<.515*height||(!tap&&!instrument&&!e.buttons))return;
   const index=Math.max(0,Math.min(11,Math.floor(x/width*12)));
   if(!tap&&(now-lastAt<93||lastNote===index&&now-lastAt<420))return;
   lastNote=index;lastAt=now;tone(index,.11+(y/height-.51)*.12);
   if(!reduce.matches&&$('#motion').getAttribute('aria-pressed')!=='true'){
    trail.push({time:now,x,y});if(!raf)raf=requestAnimationFrame(render)
   }
 }
 home.addEventListener('pointermove',perform);home.addEventListener('pointerdown',perform);
 home.addEventListener('keydown',e=>{if(instrument&&e.target===sound&&'asdfghjkl'.includes(e.key)&&!e.repeat)tone('asdfghjkl'.indexOf(e.key)+2)});
})();
