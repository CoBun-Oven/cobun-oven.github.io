(()=>{
'use strict'
const el=document.querySelector('#prism'),stage=el.parentElement,pause=document.querySelector('#freeze'),reset=document.querySelector('#reset'),switches=Array.from(document.querySelectorAll('[data-mode]'))
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const {cos,sin,PI,exp,sqrt}=Math,tau=2*PI
const unit=([x,y,z])=>{const r=Math.hypot(x,y,z);return [x/r,y/r,z/r]}
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
const sub=(a,b)=>a.map((v,i)=>v-b[i])
// One topology supports a trefoil, two linked rings and a folded flower.
let form=Number(el.dataset.form??2),inView=true
const knot=t=>[.51*(sin(t)+2*sin(2*t)),.51*(cos(t)-2*cos(2*t)),-.54*sin(3*t)]
const rings=432,sections=96,verts=[],strips=[],dots=[],lines=[]
function track(t,second=false){
 if(form===2)return knot(t)
 if(form===0){
  const r=1.22+.265*cos(5*t)
  return [r*cos(t),r*sin(t),.45*sin(5*t)]
 }
 const a=cos(t)*(.96+.21*sin(t)**2),b=sin(t)*(.96+.21*cos(t)**2)
 return second?[a+.55,.36*b,.93*b]:[a-.55,b*.93,-b*.36]
}
const meshes=new Map()
function geometry(){
 const samples=Array.from({length:96},(_,i)=>track(tau*i/(form===1?48:96),i>=48))
 verts.length=0;strips.length=0;dots.length=0;lines.length=0
 const stride=form===1?rings/2:rings
 for(let i=0;i<=rings;i++){
   const spine=t=>track(t,i>=stride),t=tau*i/stride,c=spine(t),axis=unit(sub(spine(t+.001),spine(t-.001)))
   const side=unit(cross(axis,[0,0,1])),up=cross(side,axis)
   const radius=form===1?.264:form===0?.342+.05*cos(t*5):.414+.039*cos(3*t)+.025*sin(6*t+.4)
   for(let j=0;j<=sections;j++){
     const v=j/sections*tau,angle=v+t*2+.32*sin(3*t)
     const n=side.map((z,k)=>z*cos(angle)+up[k]*sin(angle))
     const pos=c.map((z,k)=>z+radius*n[k])
     let occ=0
     for(const s of samples){
       const a=s[0]-pos[0],b=s[1]-pos[1],d=s[2]-pos[2],r2=a*a+b*b+d*d
       if(r2>3)continue
       const proj=a*n[0]+b*n[1]+d*n[2]
       occ+=Math.max(0,proj+.11)/(r2*r2+.06)
     }
     verts.push(...pos,...n,...axis,t,v,exp(-occ*.069))
     if(i===rings||j===sections)continue
     const p=i*(sections+1)+j,q=form===1&&i%stride===stride-1?p-(stride-1)*(sections+1):p+sections+1
     strips.push(p,q,p+1,q,q+1,p+1)
     if(i%5===0)lines.push(p,p+1)
     if(j%6===0)lines.push(p,q)
     if(i%2===0&&j%3===0)dots.push(p)
   }
 }
}
let rx=form===1?-.24:.23,ry=form===1?.04:-.28,rz=form===1?.44:.34,mode=0,drag=null,playing=!reduce.matches,clock=0,dx=0,dy=0,px=0,py=0,size=0
const vs=`#version 300 es
precision highp float;
layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec3 tangent;layout(location=3) in vec3 info;
uniform vec3 angle;uniform float size;
out vec3 P,N,T,D;
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec3 turn(vec3 v){v.xy=rot(angle.z)*v.xy;v.yz=rot(angle.x)*v.yz;v.xz=rot(angle.y)*v.xz;return v;}
void main(){
 P=turn(p);N=turn(n);T=turn(tangent);D=info;
 float z=1.-P.z*.084;
 gl_Position=vec4(P.xy*.408,-P.z*.22,z);
 gl_PointSize=max(1.75,size*.0042*(.92+.34*P.z)/z);
}`
const fs=`#version 300 es
precision highp float;
in vec3 P,N,T,D;
uniform vec2 pointer;
uniform float time;
uniform int mode;
out vec4 color;
void main(){
 vec3 n=normalize(N),v=normalize(vec3(.0,.0,11.9)-P);
 float depth=smoothstep(-1.,1.,P.z);
 vec3 ink=mix(vec3(.235,.28,.49),vec3(.068,.215,.38),depth);
 if(mode!=0){
   if(mode==2&&distance(gl_PointCoord,vec2(.5))>.47)discard;
   float opacity=(mode==1?.54:.94)*(.38+.62*depth);
   vec3 shade=mix(ink,vec3(.87,.41,.15),smoothstep(-.4,.87,-n.y+.3*n.x)*.95);
   color=vec4(shade,opacity);
   return;
 }
 vec3 t=normalize(T),b=normalize(cross(n,t));
 // Satin with fine filaments that follow the local frame of the curve.
 float angle=(D.y+1.68*D.x+.27*sin(3.*D.x))*64.;
 float aa=1.-smoothstep(.72,3.65,fwidth(angle));
 float thread=cos(angle);
 vec3 light=normalize(vec3(-.46+pointer.x*.49,.84+pointer.y*.28,.5));
 vec3 h=normalize(light+v);
 vec3 rimDir=normalize(vec3(.9,-.4,.27));
 float facing=max(0.,dot(n,v));
 float rim=pow(1.-facing,2.);
 float diffuse=.5+.5*dot(n,light);
 float edge=max(0.,dot(n,rimDir));
 float spec=pow(max(dot(n,h),0.),12.);
 float spun=pow(max(0.,1.-pow(abs(dot(t,h)),2.)),7.);
 vec3 shade=mix(vec3(.074,.15,.34),vec3(.40,.57,.82),smoothstep(.0,.61,diffuse));
 shade=mix(shade,vec3(.95,.967,1.),smoothstep(.54,1.,diffuse));
 shade=mix(shade,vec3(.955,.69,.52),pow(edge,3.)*.93);
 shade+=vec3(.92,.93,1.)*(.27*spec+.091*spun*diffuse);
 shade+=aa*(.048*thread+.115*pow(max(0.,thread),6.)-.066);
 shade*=.22+.78*pow(D.z,1.55);
 shade=mix(shade,vec3(.86,.917,1.),rim*.69);
 color=vec4(shade,1.);
}`
function webgl(gl){
 const program=gl.createProgram()
 for(const [kind,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
   const shader=gl.createShader(kind)
   gl.shaderSource(shader,src);gl.compileShader(shader)
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
   gl.attachShader(program,shader)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 const loc=Object.fromEntries(['angle','size','pointer','mode','time'].map(k=>[k,gl.getUniformLocation(program,k)]))
 const buffer=gl.createBuffer()
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
 meshes.clear()
 let loaded=-1
 function upload(){
   if(loaded===form)return
   if(!meshes.has(form)){
     geometry()
     meshes.set(form,[new Float32Array(verts),...[strips,lines,dots].map(d=>new Uint16Array(d))])
   }
   const [points,...indices]=meshes.get(form)
   gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,points,gl.STATIC_DRAW)
   indices.forEach((data,i)=>{
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indexes[i][0]);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,data,gl.STATIC_DRAW)
    indexes[i][1]=data.length
   })
   loaded=form
 }
 for(let i=0;i<4;i++){gl.vertexAttribPointer(i,3,gl.FLOAT,false,48,i*12);gl.enableVertexAttribArray(i)}
 const indexes=[strips,lines,dots].map(data=>{
  const index=gl.createBuffer()
  return [index,data.length]
 })
 gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
 return (x,y,z)=>{
  upload();gl.viewport(0,0,size,size);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.uniform3f(loc.angle,x,y,z);gl.uniform1f(loc.size,size);gl.uniform1i(loc.mode,mode);gl.uniform1f(loc.time,clock);gl.uniform2f(loc.pointer,px,py)
  if(mode===0){gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND)}
  else{gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND)}
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indexes[mode][0])
  gl.drawElements([gl.TRIANGLES,gl.LINES,gl.POINTS][mode],indexes[mode][1],gl.UNSIGNED_SHORT,0)
 }
}
function fallback(){
 let loaded=-1;const c=el.getContext('2d')
 return (x,y,z)=>{
   if(loaded!==form){geometry();loaded=form}
   c.clearRect(0,0,size,size)
   const project=i=>{
    const [a,b,d]=verts.slice(i*12,i*12+3)
    const u=a*cos(z)-b*sin(z),v=b*cos(z)+a*sin(z),w=v*sin(x)+d*cos(x)
    const r=size*.204/(1-(u*sin(y)+w*cos(y))*.084)
    return [size*.5+(u*cos(y)-w*sin(y))*r,size*.5-(v*cos(x)-d*sin(x))*r]
   }
   const gr=c.createLinearGradient(size*.35,0,size*.63,size)
   gr.addColorStop(0,'#8fc2ff');gr.addColorStop(.43,'#1c496c');gr.addColorStop(.68,'#b77659');gr.addColorStop(1,'#f6b179')
   c.strokeStyle=c.fillStyle=gr;c.globalAlpha=.68
   if(mode===2){for(const idx of dots){const p=project(idx);c.fillRect(...p,2,2)}return}
   for(let i=0;i<rings;i+=(mode===1?5:1)){
    c.beginPath()
    for(let j=0;j<=sections;j+=2)c.lineTo(...project(i*(sections+1)+j))
    c.lineWidth=mode===0?size*.0025:1;c.stroke()
   }
 }
}
let render
function setup(){
 const gl=el.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
 render=gl?webgl(gl):fallback()
}
setup()
let frame=0,last=0,turn=0
if(el.closest('.voyage')){
 const plate=el.closest('.panel')
 const rotate=()=>{
  if(!playing||drag||reduce.matches||stage.classList.contains('used'))return
  const r=plate.getBoundingClientRect()
  turn=Math.max(-1,Math.min(1,(r.top+r.height*.5-innerHeight*.5-28)/innerHeight))
 }
 window.addEventListener('scroll',rotate,{passive:true})
 rotate()
}
function draw(){
 if(!size)return
 render(rx-turn*.29+sin(clock*.38)*.085+py*.08,ry+turn*.72+sin(clock*.31)*.23-px*.09,rz+.105*sin(clock*.29))
}
function tick(now){
 frame=0
 if(document.hidden||!inView)return
 if(now-last>=30){
  const dt=Math.min(.06,(now-last)/1000);last=now
  if(playing&&!drag)clock+=dt
  px+=(dx-px)*.12;py+=(dy-py)*.12
  draw()
 }
 if(playing||Math.abs(dx-px)+Math.abs(dy-py)>.001)start()
}
function start(){if(!frame)frame=requestAnimationFrame(tick)}
function label(){
 const zh=document.documentElement.lang!=='en'
 for(const [b,en,cn] of [[pause,playing?'Pause motion':'Play motion',playing?'暂停动态':'播放动态'],[reset,'Reset view','重置视角'],[el,'Rotate sculpture','旋转雕塑']]){
  b.setAttribute('aria-label',zh?cn:en)
  if(b!==el)b.title=zh?cn:en
 }
 document.querySelector('.represent').setAttribute('aria-label',zh?'表示方式':'Representation')
}
function value(){el.setAttribute('aria-valuenow',Math.round(((ry+(form===1?-.04:.28))*360/tau%360+360)%360))}
function setMotion(on){
 playing=on;pause.querySelector('path').setAttribute('d',on?'M9 6v12M15 6v12':'M7 5 18 12 7 19Z')
 label();start()
}
document.addEventListener('locale',label)
pause.onclick=()=>setMotion(!playing)
reset.onclick=()=>{turn=clock=px=py=dx=dy=0;rx=form===1?-.24:.23;ry=form===1?.04:-.28;rz=form===1?.44:.34;stage.classList.remove('used');value();draw()}
const question=document.querySelector('.statement p')
const questions=question&&[
 [question.dataset.en,question.dataset.cn],
 ['Where two lines cross, which one passes in front?','两条线交叉时，\n你能分清哪一条在前面吗？'],
 ['How does a cloud of dots become a solid shape?','当曲面只剩下点，\n你还能看出它的形状吗？']
]
switches.forEach((b,i)=>b.onclick=()=>{
 if(i===mode)return
 if(question){
 const [en,cn]=questions[i]
 Object.assign(question.dataset,{en,cn})
 question.textContent=document.documentElement.lang==='en'?en:cn
 }
 mode=i;switches.forEach(k=>k.setAttribute('aria-pressed',String(k===b)))
 stage.querySelector('.shadow').style.opacity=mode===0?'1':'.42';draw()
 if(!reduce.matches)el.animate([{opacity:.35},{opacity:1}],{duration:320})
})
el.onpointerdown=e=>{
 if(!e.isPrimary)return
 el.setPointerCapture(e.pointerId)
 drag=[e.clientX,e.clientY,rx,ry];stage.classList.add('used')
}
el.onpointermove=e=>{
 if(!e.isPrimary)return
 if(drag){
  const speed=4/el.clientWidth
  ry=drag[3]-(e.clientX-drag[0])*speed;rx=drag[2]+(e.clientY-drag[1])*speed
  value();draw()
 }else if(playing){dx=e.offsetX/el.clientWidth-.5;dy=e.offsetY/el.clientHeight-.5;start()}
}
el.onlostpointercapture=()=>{drag=null}
el.onpointerleave=()=>{dx=dy=0;start()}
el.onkeydown=e=>{
 const delta={ArrowRight:[0,.15],ArrowLeft:[0,-.15],ArrowUp:[.15,0],ArrowDown:[-.15,0]}[e.key]
 if(!delta)return
 e.preventDefault();rx+=delta[0];ry+=delta[1];value();draw();stage.classList.add('used')
}
el.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(frame);frame=0})
el.addEventListener('webglcontextrestored',()=>{setup();draw();start()})
new ResizeObserver(()=>{
 size=Math.min(1650,Math.round(el.clientWidth*Math.min(2,devicePixelRatio||1)))
 el.width=el.height=size;draw()
}).observe(el)
new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;if(inView)start()}).observe(el)
const areas=[...document.querySelectorAll('.area')]
for(const a of areas){
 const change=()=>{
  if(form===+a.dataset.form)return
  form=+a.dataset.form;el.dataset.form=form
  for(const item of areas)item.classList.toggle('chosen',item===a)
  reset.click()
  if(!reduce.matches)el.animate([{opacity:.14,transform:'scale(.93)'},{opacity:1,transform:'none'}],{duration:400,easing:'ease-out'})
 }
 a.onpointerenter=e=>{if(e.pointerType==='mouse')change()}
 a.onfocus=change
}
areas[0]?.classList.add('chosen')
document.addEventListener('visibilitychange',start);reduce.onchange=()=>setMotion(!reduce.matches)
setMotion(playing)
})()
