(()=>{
 const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)];
 const nav=$('nav'),menu=$('#hamb'),lang=$('#language'),viewer=$('#viewer'),video=$('video'),screen=$('#expand img'),zoom=$('dialog img'),copy=$('#copy'),code=$('#code');
 const reduce=matchMedia('(prefers-reduced-motion:reduce)');
 let zh=false,timer;
 function showMenu(b){nav.classList.toggle('open',b);menu.setAttribute('aria-expanded',b)}
 menu.onclick=()=>showMenu(!nav.classList.contains('open'));
 document.addEventListener('click',e=>{if(!e.target.closest('#hamb,nav'))showMenu(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')showMenu(false)});
 all('[data-cn]').forEach(a=>a.dataset.en=a.textContent);
 function localize(cn){zh=cn;document.documentElement.lang=zh?'zh-CN':'en';
 all('[data-cn]').forEach(a=>a.textContent=zh?a.dataset.cn:a.dataset.en);
 lang.textContent=zh?'EN':'中文';lang.setAttribute('aria-label',zh?'Switch to English':'切换到中文');
 const names={hamb:['Menu','菜单'],close:['Close','关闭'],expand:['Enlarge CoBun','放大界面'],shape:['Rotate geometry','旋转模型']};
 for(const [k,n] of Object.entries(names))$('#'+k)?.setAttribute('aria-label',n[Number(zh)]);
 document.title=zh?document.body.dataset.zh:document.body.dataset.en;document.dispatchEvent(new Event('locale'))}
 lang.onclick=()=>{localize(!zh);try{localStorage.setItem('oven-language',zh?'zh':'en')}catch{}};
 try{localize((localStorage.getItem('oven-language') || navigator.language || 'en').startsWith('zh'))}catch{}
 function select(btn){for(let b of btn.parentElement.children)b.setAttribute('aria-pressed',String(b===btn))}
 if(viewer){
 function modal(film){zoom.hidden=film;video.hidden=$('dialog p').hidden=!film;
 if(!film)zoom.src=screen.src;
 viewer.showModal();if(film){video.currentTime=0;video.play().catch(()=>{})}}
 viewer.onclose=()=>video.pause();$('#close').onclick=()=>viewer.close();
 viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
 $('#watch').onclick=()=>modal(true);$('#expand').onclick=()=>modal(false);

 all('[data-theme]').forEach(b=>b.onclick=()=>{select(b);screen.src='/media/'+b.dataset.theme+'.png';$('#workspace').classList.toggle('night',b.dataset.theme==='dark')});
 }
 if(code){
 const examples={python:`import os
from openai import OpenAI

client = OpenAI(
    base_url="https://api.norabrown.studio/v1",
    api_key=os.environ["HEARTH_API_KEY"]
)
print(client.models.list())`,js:`import OpenAI from "openai";

const client = new OpenAI({
  baseURL: "https://api.norabrown.studio/v1",
  apiKey: process.env.HEARTH_API_KEY
});

console.log(await client.models.list());`};
 function reset(){copy.textContent=zh?'复制':'Copy'}
 all('[data-sdk]').forEach(b=>b.onclick=()=>{select(b);code.textContent=examples[b.dataset.sdk];reset()});
 code.textContent=examples.python;document.addEventListener('locale',reset);
 copy.onclick=async()=>{clearTimeout(timer);try{await navigator.clipboard.writeText(code.textContent);copy.textContent=zh?'已复制':'Copied'}catch{const r=document.createRange();r.selectNodeContents(code);getSelection().removeAllRanges();getSelection().addRange(r);copy.textContent=zh?'已选中，请手动复制':'Selected for copying'}timer=setTimeout(reset,2100)};

 }
 const sin=Math.sin,cos=Math.cos,pi=Math.PI;
 function scene(canvas,draw){
 if(!canvas)return;
 let vis=false,w,h,clock=0,last=0,id=0,ctx=canvas.getContext('2d');
 const render=()=>{if(w&&h){ctx.clearRect(0,0,w,h);draw(ctx,w,h,clock)}};
 const tick=tm=>{id=0;if(!vis||document.hidden||reduce.matches)return;
 if(tm-last>39){clock+=Math.min(tm-last,75)/1000;last=tm;render()}id=requestAnimationFrame(tick)};
 const play=()=>{if(!id&&vis&&!document.hidden)id=requestAnimationFrame(tick)};
 new ResizeObserver(()=>{w=canvas.clientWidth;h=canvas.clientHeight;let d=Math.min(devicePixelRatio,2);canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0);render()}).observe(canvas);
 new IntersectionObserver(([e])=>{vis=e.isIntersecting;play()}).observe(canvas);
 document.addEventListener('visibilitychange',play);reduce.addEventListener('change',play);
 return render
 }
 scene($('#threads'),(g,w,h,t)=>{
 for(let i=0;i<35;i++){
 const v=i/35;g.beginPath();g.moveTo(-2,h*(.26+.47*v));
 g.bezierCurveTo(.37*w,h*(1.49-.88*v+.08*sin(t*.5)),.6*w,h*(-.51+.8*v+.14*cos(t*.44)),w+1,h*(.12+v*.48));
 g.lineWidth=.86;g.strokeStyle='rgba(255,255,255,'+(.36+v*.52)+')';g.stroke()}
 });
 scene($('#fire'),(g,w,h,t)=>{
 let hot=!!$('#hearth').classList.contains('flow');
 for(let i=0;i<42;i++){
 let v=i/42;g.beginPath();g.moveTo(-1,h*(.1+v*.85));
 g.bezierCurveTo(w*(.32+.19*sin(t*.35+(hot?1:0))),h*(1.57-v*.83),w*.48,h*(-.52+.33*cos(v*3.1+t*.4)),w+1,h*(v*.62+.22));
 g.lineWidth=hot?1.45:.78;g.strokeStyle='rgba(255,'+(127+Math.round(66*cos(v*7)))+',86,'+(.43+.32*cos(v*7+t))+')';g.stroke()}
 });
})();
