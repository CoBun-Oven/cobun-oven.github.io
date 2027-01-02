// GPU lake lighting, projected dynamics, and the shared camera clock.
(()=>{
// Painted surfaces are registered in the coordinates of the two original works.
// Positions are in millimetre-like scene units, with +Z towards the eye.
// Air travels from the right. Its pressure arrives at each free edge later.
const airModel=(()=>{
const {sin,cos,min,PI}=Math
function pulse(t){
 const a=sin(.656*t+.23*sin(t*.84))*.5+.5
 return .12+.78*a*a+.19*sin(1.39*t+.64)
}
function crossing(t){
 // A near crossing and a distant return, turning beyond the left bank.
 const f=(t*7.4+.45*sin(t*1.39)+492)%3100,back=f>1550,x=back?3100-f:f
 const size=back?.69:.956,fade=min(1,(1550-x)/105,x/93)
 return [x, (back?504:520)+5*sin(x*.0038)+.45*sin(1.68*t),size*(back?-1:1),fade*fade*(3-2*fade)]
}
// Pinned edges and silhouettes. The background shader fills only what is
// exposed when the surfaces lift off the painting.
const lake=[
 [1,1667,456,147,146,'M1766 459 Q1760 498 1742 508 Q1735 515 1714 514 Q1695 512 1692 521 Q1701 516 1719 523 L1673 533 L1678 545 Q1687 540 1688 548 L1674 552 L1688 566 L1706 564 L1711 572 L1735 580 L1744 588 L1788 590 L1799 581 L1796 496 L1791 470 L1788 461Z'],
 [2,1772,397,46,45,'M1779 400 Q1789 398 1791 412 L1808 419 L1796 419 L1806 428 L1797 425 L1803 433 L1795 431 L1790 435 L1782 432 L1777 420Z'],
 [3,1886,193,78,159,'M1921 201 L1925 201 L1926 227 L1936 228 L1936 233 C1964 243 1963 275 1937 283 L1934 291 L1927 292 L1929 344 L1917 344 L1920 291 L1911 290 L1910 285 C1883 274 1887 241 1911 233 L1912 227 L1921 227Z']
]
const desk=[
 [5,1444,0,330,629,'M1482 0 C1498 99 1531 147 1564 268 Q1481 323 1447 399 Q1457 424 1513 445 L1548 381 Q1582 394 1606 421 Q1566 476 1546 551 Q1554 565 1577 575 L1589 568 Q1624 593 1644 591 Q1697 615 1774 626 V0Z']
]
// Mesh bending about a clamped edge. Height, normal and projected position
// all derive from the same surface, keeping the paint attached to the fibres.
const vs=`#version 300 es
precision highp float;
layout(location=0) in vec2 pos;
uniform vec2 size;
uniform vec4 crop;
uniform highp int part;
uniform float t;
uniform float pressure;
uniform vec2 eye;
out vec2 uv;
out float shade;
vec3 point(vec2 p){
 float x=p.x,y=p.y;
 float w=pressure;
 vec3 d=vec3(0.);
 if(part==6){
  // A hanging shoot bends about its attachment, never translating
  // the branch. Integrate a travelling angle along the curved stem.
  bool nearWindow=size.x<1900.;
  float root=nearWindow?93.:216.;
  float reach=nearWindow?172.:238.;
  float lengthY=max(0.,y-root);
  float az=nearWindow?(x-234.)*.066:(x-1890.)*.047;
  float phase=.57*sin(az)+.14*sin(2.6*az);
  float len=lengthY/reach;
  for(int k=0;k<5;k++){
   float v=len*(float(k)+.5)*.2;
   float tau=t-.84*v+.0016*x+phase;
   float swing=.039*sin(tau*1.19)+.017*sin(tau*2.09+.72*az)
               -.069*pressure+.006*cos(3.71*tau+az);
   vec2 a=v*vec2(swing,.021*sin(1.24*tau+az));
   d+=.2*lengthY*vec3(a.x,-.5*dot(a,a),a.y);
  }
  d.x+=len*len*.48*sin(.089*y+.22*x-2.7*t);
  d*=1.-.66*smoothstep(1940.,2043.,x);
 }else if(part==1){
  // Chiffon. The train is caught first, the heavier skirt follows.
  float f=smoothstep(0.,106.,1778.-x)*smoothstep(467.,517.,y);
  float a=2.17*t+.052*x-.069*y;
  float b=sin(a)+.47*sin(1.45*a+.081*y);
  float h=(.32+.68*w);
  d=f*vec3(-3.9*w+1.12*b,-5.4*w+2.7*h*b,12.*h*sin(.049*x+.049*y+t*2.64));
 }else if(part==2){
  float s=smoothstep(1782.,1804.,x)*smoothstep(402.,416.,y);
  float a=3.3*t-.16*x+.18*y;
  d=s*vec3(1.75*w,1.44*sin(a)*(.31+w)-2.*w,2.6*cos(a));
 }else if(part==3){
  float a=.027*sin(1.68*t)*(.52+.65*w)+.011*sin(2.41*t-.8)+.051*w;
  float b=a+.041*sin(2.65*t-1.)+.059*w;
  vec2 r=p-vec2(1923.,201.);
  vec2 m=mat2(cos(a),sin(a),-sin(a),cos(a))*r-r;
  float lower=max(0.,y-289.);
  d=vec3(m+vec2(-lower*sin(b),lower*(cos(b)-1.)),.07*r.y*cos(1.68*t));
 }else{
  // Long travelling folds, pinned to the rail, returning to rest at the frame.
  float v=smoothstep(0.,373.,y)*(1.-smoothstep(1607.,1773.,x));
  float a=1.41*t-.012*y+.016*x;
  float b=sin(a)+.34*sin(a*1.75+.022*x);
  d=v*vec3(-10.5*w+3.1*b,-4.8*w+2.4*sin(a+1.),(4.+14.*w)*b);
 }
 return vec3(p,0.)+d;
}
void main(){
 uv=pos/size;
 vec3 q=point(pos);
 vec3 n=normalize(cross(point(pos+vec2(.8,0.))-q,point(pos+vec2(0.,.8))-q));
 shade=clamp(dot(n,normalize(vec3(-.54,-.36,.79)))-.773,-.8,.45);
 vec2 center=(crop.xy+crop.zw*.5)*size;
 float z=1.-q.z/2900.;
 vec2 project=center+(q.xy-center-eye*q.z)/z;
 vec2 clip=((project/size-crop.xy)/crop.zw)*2.-1.;
 gl_Position=vec4(clip*vec2(1.,-1.)*z,0.,z);
}`
const fs=`#version 300 es
precision highp float;
uniform sampler2D scene;
uniform sampler2D matte;
uniform highp int part;
uniform sampler2D branches;
uniform vec4 grove;
uniform vec2 size;
uniform float t;
in vec2 uv;
in float shade;
out vec4 pixel;
void main(){
 if(part==6){
  vec4 under=texture(branches,(uv*size-grove.xy)/grove.zw);
  if(under.a<.002)discard;
  vec3 leaf=texture(scene,uv).rgb-under.rgb*(1.-under.a);
  pixel=vec4(clamp(leaf/under.a+shade*.06,0.,1.),under.a);
  return;
 }
 float a=texture(matte,uv).r;
 if(a<.001)discard;
 vec3 paint=texture(scene,uv).rgb;
 vec3 warmth=vec3(1.,.82,.63);
 paint+=warmth*shade*(part==5?.128:.126);
 if(part==3)paint+=warmth*(.049+.021*sin(2.1*t)+.012*sin(3.8*t+.92));
 pixel=vec4(paint,a);
}`
// Lift only the hanging leaves out of the painting. Estimate the sky
// or mountains in each narrow gap from clear samples on that scanline.
// RGB holds the exposed background, A the coverage of the moving paint.
function canopy(g,room,photo){
 const [ox,oy,w,h]=room?[191,82,140,194]:[1800,207,270,282]
 const layer=document.createElement('canvas')
 layer.width=w;layer.height=h
 const pen=layer.getContext('2d')
 pen.drawImage(photo,-ox,-oy)
 const rgb=pen.getImageData(0,0,w,h).data
 const result=new Uint8ClampedArray(rgb)
 for(let k=3;k<result.length;k+=4)result[k]=0
 const ramp=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
 for(let j=0;j<h;j++){
  const y=oy+j,edge=ramp(j/30)*ramp((h-j)/10)
  const open=[]
  for(let i=0;i<w;i++){
   const k=4*(j*w+i),r=rgb[k],b=rgb[k+2],green=rgb[k+1]
   // The warm leaf strokes stand out against the violet hillside.
   // On the west-facing window the sky itself is already warm.
   const clear=room?r>221&&green>149&&b>110:b-green>12&&b-r>6
   if(clear)open.push(i)
  }
  if(!open.length)continue
  let cursor=0
  for(let i=0;i<w;i++){
   const x=ox+i,k=4*(j*w+i)
   let bound
   if(room){
    // Leave the latch, frame and blossom branch attached to the window.
    bound=ramp((x-193)/7)*ramp((328-x)/8)*ramp((y-1.85*(x-281)-42)/18)
    if(x<228)bound*=ramp((242-y)/13)
   }else{
    const west=ramp((x-1801)/9)*ramp((1893-x)/9)*ramp((y-253+.68*(x-1800))/15)
    const east=ramp((x-1924)/14)*ramp((2067-x)/19)*ramp((y-211-.46*(x-1970))/34)
    bound=Math.max(west,east)*ramp((Math.hypot((x-1922)*.86,y-259)-34)/10)
    bound*=1-ramp((y-432)/20)*(1-ramp((x-1952)/14))
   }
   const reach=edge*bound
   if(reach===0)continue
   while(cursor<open.length&&open[cursor]<i)cursor++
   const left=open[Math.max(0,cursor-1)],right=open[Math.min(cursor,open.length-1)]
   if(right===i)continue
   const weight=left===right?0:ramp((i-left)/(right-left))
   const distance=Math.min(Math.abs(i-left),Math.abs(i-right))
   // Dense inner clusters retain their darker underpainting.
   const dense=room?0:ramp((x-1944)/54)
   const strength=reach*(1-.79*dense)*(1-.91*ramp((distance-3)/17))
   let contrast=0
   for(let c=0;c<3;c++){
    const l=rgb[4*(j*w+left)+c],r=rgb[4*(j*w+right)+c]
    const value=rgb[k+c]+(l+(r-l)*weight-rgb[k+c])*strength
    result[k+c]=value
    contrast=Math.max(contrast,Math.abs(value-rgb[k+c]))
   }
   result[k+3]=Math.round(255*Math.min(reach,contrast/(room?86:52)))
  }
 }
 g.activeTexture(g.TEXTURE3)
 g.bindTexture(g.TEXTURE_2D,g.createTexture())
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR)
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE)
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE)
 g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(result.buffer))
 g.activeTexture(g.TEXTURE0)
 return [ox,oy,w,h]
}
function surfaces(g,room,program,grove){
 const parts=[[6,...grove],...room?desk:lake],W=room?1774:2172,H=room?887:724
 const mask=document.createElement('canvas')
 mask.width=W;mask.height=H
 const pen=mask.getContext('2d')
 pen.fillStyle='#000';pen.fillRect(0,0,W,H)
 pen.fillStyle='white'
 const verts=[],idx=[],ranges=[]
 for(const [id,x,y,w,h,path] of parts){
  if(path)pen.fill(new Path2D(path))
  const n=Math.ceil(w/3),m=Math.ceil(h/3),first=idx.length
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const k=verts.length/2
   verts.push(x+w*i/n,y+h*j/m)
   if(i<n&&j<m)idx.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)
  }
  ranges.push([id,first*2,idx.length-first,x,x+w])
 }
 const prog=program(vs,fs)
 g.useProgram(prog)
 const uniform=k=>g.getUniformLocation(prog,k)
 const tex=g.createTexture()
 g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,tex)
 g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,mask)
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR)
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE)
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE)
 g.uniform1i(uniform('branches'),3);g.uniform4fv(uniform('grove'),grove)
 g.uniform1i(uniform('matte'),1);g.uniform2f(uniform('size'),W,H)
 g.activeTexture(g.TEXTURE0)
 const vao=g.createVertexArray()
 g.bindVertexArray(vao)
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer())
 g.bufferData(g.ARRAY_BUFFER,new Float32Array(verts),g.STATIC_DRAW)
 g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0)
 g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer())
 g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),g.STATIC_DRAW)
 g.bindVertexArray(null)
 const t=uniform('t'),pressure=uniform('pressure'),eye=uniform('eye'),crop=uniform('crop'),part=uniform('part')
 return (bounds,time,wind,travel)=>{
  g.useProgram(prog);g.bindVertexArray(vao)
  g.enable(g.BLEND);g.blendFuncSeparate(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA,g.ONE,g.ONE_MINUS_SRC_ALPHA)
  g.uniform1f(t,time);g.uniform2f(eye,wind*.22,-travel*.23);g.uniform4fv(crop,bounds)
  for(const [id,offset,n,x,end] of ranges){
   if(bounds[0]*W>end+66||(bounds[0]+bounds[2])*W<x-66)continue
   g.uniform1i(part,id);g.uniform1f(pressure,pulse(time-[0,.64,.38,.15,.7,0,.41][id]))
   g.drawElements(g.TRIANGLES,n,g.UNSIGNED_SHORT,offset)
  }
  g.disable(g.BLEND);g.bindVertexArray(null)
 }
}


// Project both sides of a shallow hull, a lattice canopy and the rower
// into a small pre-multiplied colour buffer. The lake uses the same render
// above and below the waterline. Nothing floats on top of the final frame.
function punt(g){
 const tile=document.createElement('canvas')
 tile.width=384;tile.height=144
 const c=tile.getContext('2d')
 const raw=g.createTexture()
 g.activeTexture(g.TEXTURE2);g.bindTexture(g.TEXTURE_2D,raw)
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR)
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR)
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE)
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE)
 g.texImage2D(g.TEXTURE_2D,0,g.RGBA,tile.width,tile.height,0,g.RGBA,g.UNSIGNED_BYTE,null)
 g.generateMipmap(g.TEXTURE_2D)
 g.activeTexture(g.TEXTURE0)
 c.setTransform(3,0,0,3,213,108);c.lineCap='round';c.lineJoin='round'
 let last=-1
 return t=>{
  if(t===last)return
  last=t
  c.clearRect(-71,-36,128,48)
  const pitch=.014*sin(1.38*t)+.007*sin(2.4*t+.3),yaw=.118+.046*sin(.17*t)
  const cy=cos(yaw),sy=sin(yaw)
  const project=(x,y,z)=>[cy*x+sy*z,y+pitch*x+.168*(z*cy-x*sy)]
  const path=(color,pts,w=0)=>{
   c.beginPath()
   for(let i=0;i<pts.length;i+=3)c.lineTo(...project(pts[i],pts[i+1],pts[i+2]))
   if(w){c.lineWidth=w;c.strokeStyle=color;c.stroke()}
   else{c.closePath();c.fillStyle=color;c.fill()}
  }
  const stroke=(color,w,...points)=>path(color,points,w)
  const rim=(x,z)=>-4.35-3.58*(x/41)**4+z*.024
  for(const side of [-1,1]){
   let row=[]
   for(let x=-41;x<=41;x+=2)row.push(x,rim(x,side*8),side*8*(1-(x/41)**4))
   path(side<0?'#81595b':'#503d49',row.concat([33,-1,2,23,.2,5,-25,.2,4,-36,-1,0]))
   path(side<0?'#dda483':'#b68068',row,1.06)
   for(let i=0;i<4;i++){
    const x=-11+11*i
    stroke('#785251',i%3?.51:1.04,x,-4,side*7,x-.8,-20,side*6)
    stroke('#f2c697',.45,x+.62,-6,side*7,x-.12,-20,side*6)
   }
  }
  // The colours pick up the pink of the hills above the far bank.
  stroke('#af7764',.83,-36,-2,1,-23,-1,4,19,-1,5,33,-2.3,1)
  stroke('#f1bb85',.67,10,-4.8,7,33,-6,5,39,-7,1)
  for(let i=0;i<=12;i++){
   const z=-9+i*1.5,y=-22+z*z*.045
   stroke(i<6?'#70515c':i<9?'#9b7061':'#75535a',1.44,-16,y+1,z,-12,y,z,22,y,z,28,y+1,z)
  }
  for(let j=0;j<20;j++){
   const x=-12+j*1.88
   stroke('#f6b88181',.55,x,-22,1,x+.82,-20,9)
  }
  stroke('#eac096',.8,-13,-21,1,20,-22,2,27,-20,3)
  stroke('#604356',.9,-15,-18,8,27,-18,8)
  path('#945948bd',[14,-18,6,21,-18,6,20,-6,7,17,-8,7])
  path('#c9916f99',[-10,-18,5,-4,-18,5,-6,-10,5,-10,-8,5])
  const glow=c.createRadialGradient(4,-9,1,4,-9,10)
  glow.addColorStop(0,'#ffe4acdc');glow.addColorStop(.52,'#ffae5f73');glow.addColorStop(1,'#efa16300')
  c.fillStyle=glow;c.fillRect(-7,-20,22,22)
  stroke('#d88d4e',5,4,-11,1,4,-8,1)
  stroke('#ffdaa1',4.2,4,-11,2,4,-8,2)
  stroke('#fff6ce',2,3.7,-11,2,3.7,-8,2)
  stroke('#a5593e',.53,4,-17,0,4,-13,0)
  const a=t*1.39,lean=cos(a)*1.34,shirt='#434058',coat='#59465a'
  path(shirt,[-32,-5,1,-29,-9,0,-27+lean,-15,0,-24+lean,-16,0,-22,-10,0,-19,-5,0])
  stroke('#a47765',.97,-21,-6,0,-25+lean,-14,0)
  stroke(coat,3.8,-25+lean,-16,0,-25+lean,-18,0)
  path('#614553',[-31+lean,-18,0,-25+lean,-21.5,0,-19+lean,-18,0])
  stroke('#edb976',.78,-31+lean,-18,1,-25+lean,-21,0,-20+lean,-18,0)
  const o=-51+sin(a)*7,blade=-3+3.45*cos(a)
  stroke(shirt,1.76,-24+lean,-14,0,-28+lean,-10,3,-31+lean,-12,4)
  stroke('#6c5052',1.22,-29+lean,-12,4,o,blade,10)
  stroke('#624750',1.86,o,blade,10,o+4,blade-1,10)
  g.activeTexture(g.TEXTURE2)
  g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true)
  g.texSubImage2D(g.TEXTURE_2D,0,0,0,g.RGBA,g.UNSIGNED_BYTE,tile)
  g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)
  g.generateMipmap(g.TEXTURE_2D);g.activeTexture(g.TEXTURE0)
 }
}

function flock(c,t,room){
 const progress=((t+6)%37)/37
 if(progress>.88)return
 const X=(room?790:1120)-progress*(room?851:1420)
 const Y=(room?185:296)+sin(progress*7)*32
 for(let i=0;i<7;i++){
  const z=(1+.18*sin(i*49))*(room?.54:.83)
  const y=Y+sin(i*23.4)*18+i*3+4*sin(t*.9+i)
  const x=X+i*24+13*sin(i*13.8)+6*sin(t*.38+.21*i)
  if(room&&(x<194||x>1300))continue
  c.save();c.translate(x,y);c.scale(z,z)
  c.globalAlpha=(.38+.063*sin(i*13.8))*min(1,progress*13,(.88-progress)*12,room?(x-194)/42:1)
  const beat=Math.pow(.5+.5*sin(t*1.8+i*.46),2)
  const angle=-.34+1.08*cos((8.9+.65*sin(i*5))*t+i*2.3)*beat
  const a=8*cos(angle),b=7*sin(angle)
  c.fillStyle='#69577a'
  c.beginPath();c.moveTo(-3,0);c.quadraticCurveTo(-2,-2,0,-1)
  c.quadraticCurveTo(1,-2+b,4-a,b);c.quadraticCurveTo(2,b*.35,1,0)
  c.quadraticCurveTo(3,b-2,3+a,b-2);c.quadraticCurveTo(4,b,2,.5)
  c.lineTo(5,1.6);c.lineTo(1,1);c.fill()
  c.restore()
 }
}

function details(c,t,room,bounds,w,h){
 c.save()
 c.scale(w/bounds[2]/(room?1774:2172),h/bounds[3]/(room?887:724))
 c.translate(-bounds[0]*(room?1774:2172),-bounds[1]*(room?887:724))
 flock(c,t,room)
 c.restore()
}
return {canopy,surfaces,pulse,details,punt,boat(t,room){
 const b=crossing(t)
 return room?[200+b[0]*.56,425+(b[1]-524)*.61,b[2]*.72,b[3]]:b
}}
})();
const q=s=>document.querySelector(s),wrap=q('[data-landscape]'),room=wrap.dataset.landscape==='room'
const canvas=q('#lanterns'),photo=q('[data-landscape] img'),breeze=q('.breeze'),ctx=breeze.getContext('2d')
const pause=q('#freeze'),title=q('.sceneTitle'),look=q('#look'),reset=q('#reset'),tools=q('#tools'),menu=q('#sceneMenu')
const modes=Array.from(document.querySelectorAll('[data-mode]'))
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const {PI,sin,cos,abs,min,max}=Math,clamp=x=>max(0,min(1,x)),mix=(a,b,t)=>a+(b-a)*t
function smooth(a,b,x){const u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
let play=!reduce.matches,visible=true,mode=0,p=0,frame=0,time=0,last=0,gesture=null,motion=null
let w=0,h=0,dpr=1,bounds=[0,0,1,1],over=false,passed=false,reading=0,moved=false,aim=0,wind=0
let rings=[0,0,-12,0,0,-12],ringSlot=0
let splash=[0,0,-12],pending=false
const weather=`#version 300 es
precision highp float;
uniform sampler2D scene;
uniform sampler2D matte;
uniform sampler2D branches;
uniform vec4 grove;
uniform float turning;
uniform vec4 boat;
uniform sampler2D ferry;
uniform float pressure;
uniform vec3 rings[2];
uniform float t;
uniform int variant;
uniform bool room;
uniform vec4 crop;
uniform vec2 resolution;
uniform vec3 touch;
out vec4 color;
float sq(float a){return a*a;}
float hash(vec2 p){
 vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
 q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float bell(vec2 p){return exp(-dot(p,p));}
// The hull, roof, oar and lamp have separate silhouettes in the water.
// Sample in boat coordinates so that the grain travels with the wood.
vec4 vessel(vec2 p,float level){
 return textureLod(ferry,(p+vec2(71.,36.))/vec2(128.,48.),level);
}
vec3 crossingLight(vec2 P,vec3 ink,vec2 pixels,float mask,float wave,float chop,float shimmer){
 vec2 d=(P-boat.xy)/vec2(boat.z,abs(boat.z));
 if(boat.w<=0.||d.x< -256.||d.x>62.||abs(d.y)>67.)return ink;
 float nearSide=smoothstep(.53,1.1,abs(boat.z));
 float fade=boat.w;
 if(room)fade*=smoothstep(181.,204.,P.x)*(1.-smoothstep(1020.,1080.,P.x));
 float size=resolution.x/(crop.z*pixels.x)*abs(boat.z);
 float lod=clamp(log2(3.25/max(.1,size)),.67,3.);
 float rough=(wave-.5)*2.3+(chop-.5)*1.65;
 float run=32.-d.x;
 float crest=abs(d.y+rough)-(.09*run+1.2);
 float turbulence=sin(crest*1.87-.095*run+1.12*t);
 float wake=exp(-abs(crest)*.36-max(run,0.)*.012)*smoothstep(0.,52.,run);
 ink+=vec3(1.,.854,.69)*wake*(.069+.148*turbulence)*fade*mask;
 if(d.x< -78.)return ink;
 float y=d.y+.17*rough;
 float contact=exp(-sq(d.x*.029)-sq(y*.38));
 ink-=vec3(.28,.25,.215)*fade*mask*contact;
 if(y>0.&&mask>.0){
  float depth=smoothstep(0.,34.,y);
  float sliver=noise(vec2(.073*d.x,1.54*y+.96*t))-.5;
  vec2 bend=vec2((2.+depth*12.)*(rough+sliver),(.6+depth*5.)*rough);
  vec2 mir=vec2(d.x,-y*.81)+bend;
  vec4 ref=vessel(mir,lod+.57+depth*.94);
  vec3 light=ref.rgb+ref.a*vec3(.06,.047,.04);
  float visibility=mask*fade*(.59-.36*depth)*(.84+.65*sliver);
  ink+=visibility*(light-ink*ref.a);
  float lantern=bell(vec2((mir.x-4.)*.19,(y-10.)*.074));
  ink+=vec3(.33,.19,.057)*lantern*(.25+1.2*shimmer)*mask*fade;
 }
 if(d.x> -67.&&d.x<47.&&d.y> -29.&&d.y<7.){
  vec2 q=d+vec2(noise(d*vec2(.72,.51)),noise(d*vec2(.36,1.23)+12.))*.84-.42;
  vec4 mat=vessel(q,lod);
  if(mat.a>.001){
   // Paint tooth at two scales and bounced light from the lake.
   vec3 reflectance=mat.rgb/mat.a;
   float fibre=noise(q*vec2(.42,1.4))-.5;
   float fleck=hash(floor(q*1.31))-.5;
   reflectance+=vec3(.134,.108,.099)*fibre+fleck*.058;
   vec3 air=mix(vec3(.76,.66,.69),textureLod(scene,P/pixels,3.).rgb,.62);
   reflectance=mix(reflectance,air,.22-.096*nearSide);
   reflectance+=vec3(.065,.039,.021)*(1.-smoothstep(-7.,-3.,d.y))*(.4+wave);
   float contactLine=smoothstep(-1.1,1.8,d.y+rough);
   ink=mix(ink,reflectance,fade*mat.a*(.98-.66*contactLine));
  }
 }
 return ink;
}

// Fixed projection of the resting leaf. The lower paper remains
// visible in the triangular gap, with a narrow contact shadow.
// This function has no clock, pointer or camera input.
vec3 restingLeaf(vec3 base,vec2 p,vec2 size){
 if(p.x<1000.||p.x>1240.||p.y<493.||p.y>600.)return base;
 float x=p.x,y=p.y;
 float arc=smoothstep(1011.,1122.,x)*(1.-smoothstep(1122.,1191.,x));
 float curl=smoothstep(1095.,1174.,x);
 float edge=523.-.00023*sq(x-1020.)+1.95*arc-10.2*curl;
 float f=max(0.,y-510.);
 float side=1166.+.25*f+.0063*f*f;
 float layer=1156.+.8*(y-519.)+.00265*sq(y-519.)+9.5*(1.-smoothstep(545.,604.,y));
 float dy=y-edge,dx=(side-x)*.77;
 float d=min(dx,dy)-1.6*exp(-abs(dx-dy)*.36);
 float strength=smoothstep(1000.,1060.,x)*(1.-smoothstep(561.,597.,y));
 float aa=max(.8,.66*size.x*crop.z/resolution.x);
 // Pull unbroken fibres from the same sheet, below the lip.
 vec2 paper=vec2(min(x,1150.+.64*max(0.,y-519.)),max(525.,y));
 paper.x-=11.*smoothstep(1112.,1178.,x)*(1.-smoothstep(555.,590.,y));
 paper.y=y+15.*(1.-smoothstep(510.,554.,y))*curl;
 paper.y=max(524.,paper.y);
 vec3 paint=textureLod(scene,paper/size,0.).rgb;
 float fold=exp(-sq((dy+.34*dx)/19.))*smoothstep(1060.,1165.,x);
 paint+=vec3(.033,.108,.126)*fold;
 paint+=vec3(.045,.073,.089)*exp(-sq((d-1.1)/1.52));
 vec3 under=base;
 if(d<aa){
  // Follow the sill behind the shallow arc where the original cut
  // ran straight across the wood grain.
  float seam=smoothstep(516.,520.,y)*(1.-smoothstep(1159.,1168.,x));
  vec3 wood=textureLod(scene,vec2(x-154.,y-7.)/size,0.).rgb;
  under=mix(under,wood,seam);
  float ledge=smoothstep(523.,529.,y)*smoothstep(-aa,aa,layer-x);
  vec3 stack=textureLod(scene,vec2(x-18.,y+5.)/size,0.).rgb;
  float gap=layer-x;
  stack-=vec3(.087,.153,.193)*exp(-abs(dx)*.24);
  stack+=vec3(.024,.046,.056)*sin(1.96*gap)*smoothstep(1.,6.,gap);
  under=mix(under,stack,ledge);
 }
 return mix(base,mix(under,paint,smoothstep(-aa,aa,d)),strength);
}
float hill(float x){
 return .5+.045*sin(x*18.1)+.035*cos(31.*x)+.024*sin(44.*x);
}
void main(){
 vec2 screen=gl_FragCoord.xy/resolution;
 vec2 uv=crop.xy+vec2(screen.x,1.-screen.y)*crop.zw;
 // A reflection is sampled through a travelling short-wave field. In
 // particular the boat, its reflection and the wake share one position.
 vec2 pixels=room?vec2(1774.,887.):vec2(2172.,724.);
 vec2 P=uv*pixels;
 vec3 ink=texture(scene,uv).rgb;
 // Keep every page, the ribbon, nib and pressed flower in the original
 // still. Fade any ambient light out on the wood, outside the binding.
 float still=0.;
 if(room){
  ink=restingLeaf(ink,P,pixels);
  float left=1.-smoothstep(0.,56.,550.-P.x);
  float right=1.-smoothstep(0.,42.,P.x-(1205.+.96*clamp(P.y-525.,0.,175.)));
  still=left*right*smoothstep(486.,502.,P.y);
  if(still>=1.){color=vec4(ink,1.);return;}
 }
 // Restore the exposed spaces between the moving sprays. The upper
 // canopy and the mountains stay in their original registration.
 vec2 at=(P-grove.xy)/grove.zw;
 if(all(greaterThan(at,vec2(0.)))&&all(lessThan(at,vec2(1.)))){
  vec4 skyGap=textureLod(branches,at,0.);
  if(skyGap.a>.001)ink=skyGap.rgb;
 }
 float X=uv.x,Y=uv.y;
 float line=room?.427:.66;
 float dy=Y-line;
 float inside=1.;
 if(room){
  inside=smoothstep(.10,.11,X)*(1.-smoothstep(.64,.66,X))*(1.-smoothstep(.551,.572,Y));
  inside*=1.-smoothstep(.58,.635,X)*smoothstep(.50,.55,Y);
 }else{
  float bank=mix(1.04,.67,smoothstep(.53,.94,X));
  inside=(1.-smoothstep(bank-.03,bank,Y))*(1.-smoothstep(.753,.774,X));
 }
 float mask=smoothstep(.0,.009,dy)*inside;
 float lum=dot(ink,vec3(.27,.58,.15));
 vec2 world=uv*vec2(room?2.:3.,1.);
 float clouds=0.;
 {
  // Environment behind the dynamic surfaces: lake, stone sill, willow
  // canopy and air. Never stretch the figure or the book to fill a gap.
  float cover=texture(matte,uv).r;
  if(cover>0.){
   vec2 back=P;
   if(room){
    // Keep the exposed pane clear of the dark casement.
    back.x=max(1441.,P.x-24.);
    if(P.x>1550.)back=P;
    // When the hem lifts the table and the shadowed sill continue behind
    // it. Sample at the same depth so the exposed strip follows the wood.
    if(P.y>515.&&P.x>1542.){
     back.x=1506.+.16*(P.x-1545.);
     back.y=P.y-.09*(P.x-1545.);
    }
   }else{
    if(P.x>1860.)back.x-=96.;
    else if(P.y<450.)back.x-=46.;
    else if(P.y<572.)back.x-=143.;
    else back=P;
   }
   ink=mix(ink,textureLod(scene,back/pixels,0.).rgb,cover);
   mask*=1.-cover;
  }
  float outside=room?smoothstep(.095,.11,X)*(1.-smoothstep(.747,.77,X)):1.;
  float sky=(1.-smoothstep(room?.22:.32,room?.31:.49,Y))*outside;
  if(!room)sky*=1.-smoothstep(.687,.85,X);
  if(sky>.0){
   vec2 v=world*vec2(3.,9.)+vec2(.065*t,.043*t);
   v.y+=v.x*.44;
   clouds=noise(v)*.58+noise(v*2.39-vec2(.012*t,0.))*.29+noise(v*5.7)*.13;
   float lace=smoothstep(.37,.82,clouds)-.4;
   float ray=sin(13.*world.x+2.*world.y+.34*t);
   ink+=sky*(vec3(.148,.099,.062)*lace+.022*ray);
  }
  float sun=sin(.69*t+.65*sin(t*.359))*.5+.5;
  float mist=bell((world-vec2(room?.42:.36,room?.29:.44))*vec2(2.6,4.));
  ink+=mist*vec3(.101,.061,.016)*(sun-.19);
  if(room){
   // Light reflected from the lake skims the sill. Restrict it to the
   // warm strokes already in the painting and the foot of the vase.
   float gold=smoothstep(.04,.26,ink.r-ink.b)*smoothstep(.29,.94,lum);
   float sill=smoothstep(497.,527.,P.y)*(1.-smoothstep(840.,872.,P.y));
   vec2 ray=vec2((P.x-.67*P.y)*.022+.35*pressure,P.y*.059);
   float caustic=noise(ray+vec2(.17*t,-.28*t))*.61+
                 noise(ray*vec2(.46,2.4)+vec2(-.12*t,.53*t))*.39;
   float shade=noise(vec2(.010*P.x-.003*P.y+.34*pressure,.008*P.y+.087*t));
   ink+=sill*gold*vec3(1.,.74,.42)*(.23*(caustic-.48)+.14*(shade-.5));
   vec2 vase=P-vec2(1362.,613.);
   float glass=bell(vase/vec2(73.,33.));
   float prism=noise(vec2(.082*vase.x+.34*pressure,.046*vase.y-.44*t));
   ink+=vec3(1.,.80,.48)*glass*smoothstep(.49,.92,lum)*(.19*prism+.03*sun);
   ink-=.041*pressure*bell((P-vec2(1518.,592.))/vec2(126.,44.));
  }
 }
 vec3 waveState=vec3(.5);
 if(mask>.0){
  float depth=clamp(dy*3.,0.,1.);
  vec2 st=vec2(X*(room?134.:185.),-72./(dy+.24));
  float a=noise(st*vec2(.44,.95)+vec2(.41*t,.63*t));
  float b=noise(st*vec2(1.21,2.7)+vec2(-.59*t,1.08*t)+a);
  float c=noise(st*vec2(2.5,6.1)+vec2(.45*t,.8*t)+b);
  waveState=vec3(a,b,c);
  float N=.42*a+.31*b+.27*c;
  float light=smoothstep(.611,.84,lum)*.8+.24;
  float glint=smoothstep(.66,.857,N)*light*(room?.68:1.);
  vec2 Q=P;
  {
   // Reconstruct the narrow strip of water previously occupied by the
   // painted skiff before reflecting the moving vessel.
   vec2 d=abs(P-vec2(1177.,507.));
   float clear=room?0.:1.-smoothstep(.81,1.,max(d.x/79.,d.y/45.));
   Q.x+=136.;
   vec2 refractPx=(vec2(a-b,b-c)*vec2(2.1,5.)+vec2(0.,1.6*sin(t*1.58+st.x*.54+3.*a)))*(.48+depth);
   vec3 surface=texture(scene,(P+refractPx)/pixels).rgb;
   ink=mix(ink,surface,mask*.61);
   if(clear>0.)ink=mix(ink,textureLod(scene,(Q+refractPx)/pixels,0.).rgb,clear);
  }
  float shift=dy*(N-.5)*.13;
  vec3 reflected=texture(scene,vec2(X+shift*.16,line-abs(dy+shift))).rgb;
  ink=mix(ink,reflected,mask*(.032+.07*light));
  ink+=mask*(vec3(1.,.85,.68)*glint*.58+vec3(.38,.42,.51)*(N-.51)*.35);
  for(int i=0;i<3;i++){
   vec3 event=i==0?touch:rings[i-1];
   float age=t-event.z;
   if(age>=0.&&age<3.6){
    vec2 dist=(uv-event.xy)*vec2(room?2.:3.,2.9);
    float r=length(dist);
    float wave=sin(279.*r-18.*age+.85*(a-b))*exp(-sq(51.*(r-age*.061)));
    ink+=mask*wave*(i==0?.16:.065)*exp(-1.13*age)*(.58+.61*c);
   }
  }
 }
 ink=crossingLight(P,ink,pixels,mask,waveState.x,waveState.y,waveState.z);
 lum=dot(ink,vec3(.27,.58,.15));
 float flicker=.87+.09*sin(2.1*t)+.04*sin(3.8*t+.92);
 float twinkle=noise(vec2(220.*X+7.*Y,.67*t));
 float gold=smoothstep(.06,.255,ink.r-ink.b)*smoothstep(.68,.96,ink.r);
 ink+=gold*vec3(1.,.67,.29)*(.23*twinkle-.061)*exp(-sq((Y-line+.035)*19.));
 if(!room){
  float arrive=smoothstep(.55,1.,turning);
  float blue=smoothstep(.4,.85,X)*arrive;
  // As the sun leaves view, retain warm strokes and let shadowed
  // passages cool. The lamp's light reaches its surroundings last.
  ink+=blue*(1.-smoothstep(.42,.93,lum))*vec3(-.046,-.033,.008);
  vec2 lamp=(P-vec2(1923.-3.7*pressure,258.));
  float halo=.058*bell(lamp/103.)+.049*bell(lamp/51.);
  ink+=vec3(1.,.57,.21)*halo*(.52+1.08*arrive)*flicker;
  float leafLight=bell((lamp-vec2(54.,22.))/vec2(89.,124.));
  ink+=leafLight*arrive*vec3(.097,.051,.012)*smoothstep(.026,.19,ink.r-ink.b);
  vec2 moon=(P-vec2(1581.,174.));
  ink+=vec3(1.,.84,.58)*(.063*bell(moon/49.)+.043*bell(moon/98.)*arrive);
  // A broken column of light beneath the crescent, broken by the
  // very same wave normals that cut up the reflections on the lake.
  if(mask>0.&&arrive>0.){
   float depthK=clamp((P.y-474.)/170.,0.,1.);
   float lane=(moon.x+41.*(waveState.y-.5))/(12.+58.*depthK);
   float glints=smoothstep(.51,.84,.34*waveState.x+.66*waveState.z);
   ink+=vec3(1.,.79,.50)*mask*arrive*exp(-lane*lane)*(.022+.31*glints);
  }

  // Atmospheric separation of the sky and typography.
  ink=mix(ink,vec3(1.,.96,.901),.21*(1.-smoothstep(.06,.42,1.-screen.y)));
 }
 if(variant!=0){
  float g=hill(X);
  float height=lum*.135+.09*(1.-smoothstep(g-.05,g+.08,Y));
  vec2 net=vec2(X*157.,Y*49.-height*5.+sin(18.*X+Y*12.+t*.25)*.47);
  vec2 delta=abs(fract(net)-.5)/max(fwidth(net),vec2(.0001));
  float edge=variant==1?1.-smoothstep(.4,1.38,min(delta.x,delta.y)):1.-smoothstep(1.1,2.4,length(delta));
  vec3 blue=mix(vec3(.093,.158,.32),vec3(.45,.52,.71),lum);
  vec3 silk=mix(vec3(.62,.82,1.),vec3(1.,.83,.65),smoothstep(.05,.29,ink.r-ink.b));
  float fade=smoothstep(.31,.47,Y);
  vec3 tone=variant==1?mix(ink,blue,.44):mix(ink,blue,.73);
  ink=mix(ink,mix(tone,silk,edge*(variant==1?.67:.98)),fade);
 }
 color=vec4(mix(ink,texture(scene,uv).rgb,still),1.);
}`
function init(g){
 function program(vert,frag){
 const prog=g.createProgram()
 for(const [type,src] of [[g.VERTEX_SHADER,vert],[g.FRAGMENT_SHADER,frag]]){
  const shader=g.createShader(type)
  g.shaderSource(shader,src);g.compileShader(shader)
  if(!g.getShaderParameter(shader,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(shader))
  g.attachShader(prog,shader);g.deleteShader(shader)
 }
 g.linkProgram(prog)
 if(!g.getProgramParameter(prog,g.LINK_STATUS))throw Error(g.getProgramInfoLog(prog))
 return prog
 }
 const vert=`#version 300 es
 void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}`
 const prog=program(vert,weather)
 const grove=airModel.canopy(g,room,photo)
 const renderSurfaces=airModel.surfaces(g,room,program,grove)
 g.useProgram(prog)
 const ferry=airModel.punt(g)
 const keys=['branches','grove','turning','ferry','crop','resolution','room','t','variant','touch','boat','pressure','matte','rings']
 const loc=Object.fromEntries(keys.map(k=>[k,g.getUniformLocation(prog,k)]))
 const texture=g.createTexture()
 g.bindTexture(g.TEXTURE_2D,texture)
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE)
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE)
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR)
 g.uniform1i(loc.branches,3);g.uniform4fv(loc.grove,grove)
 g.uniform1i(loc.ferry,2)
 g.uniform1i(loc.matte,1)
 g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,photo)
 g.generateMipmap(g.TEXTURE_2D)
 g.uniform1i(loc.room,+room)
 return ()=>{
  g.useProgram(prog)
  g.viewport(0,0,canvas.width,canvas.height)
  g.uniform1f(loc.turning,p)
  g.uniform4fv(loc.crop,bounds);g.uniform2f(loc.resolution,canvas.width,canvas.height)
  g.uniform1i(loc.variant,mode);g.uniform1f(loc.t,time);g.uniform3fv(loc.touch,splash)
  const boat=airModel.boat(time,room)
  const view=room?1774:2172
  if(boat[0]>bounds[0]*view-65&&boat[0]<(bounds[0]+bounds[2])*view+97)ferry(time)
  g.uniform4fv(loc.boat,boat)
  g.uniform1f(loc.pressure,airModel.pulse(time))
  g.uniform3fv(loc.rings,rings)
  g.drawArrays(g.TRIANGLES,0,3)
  renderSurfaces(bounds,time,wind,reading)
 }
}
let paint=null
function setup(){
 try{
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,powerPreference:'low-power'})
  if(gl){paint=init(gl);canvas.style.opacity='1'}
 }catch(error){console.warn(error.message);paint=null}
 if(!paint){canvas.style.opacity='0';if(menu)menu.querySelector('.represent').hidden=true}
 start()
}
if(photo.complete&&photo.naturalWidth)setup()
else photo.addEventListener('load',setup,{once:true})
canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();paint=null;canvas.style.opacity=0;start()})
canvas.addEventListener('webglcontextrestored',setup)

// Blossom origins and water contacts stay in the same coordinate system
// as the trees, even during a pan, a resize or a change of pixel density.
const worldW=room?1774:2172,worldH=room?887:724
const seeds=Array.from({length:room?10:46},(_,i)=>{
 const a=(i*.75487766+.035)%1,b=(i*.61803399+.42)%1,d=(i*.324717957+.24)%1
 const bank=!room&&i<11,close=room?i%4===0:i>=27
 const x=room?310+684*a:bank?58+780*a:close?1340+830*a:110+1490*a
 const y=room?20+98*d:bank?347+80*d:close?27+d*151:-70-90*d
 const stop=room?410+62*d:bank?491+65*b:close?563+d*119:501+149*d
 const drift=room?67+min(153,x-293)*b:bank?43+54*b:close?177+254*b:230+308*b
 return {x,y,stop,drift,offset:b,phase:i*2.4,close,
  duration:(stop-y)/(bank?16+d*6:room?22+d*13:37+d*17),
  size:bank?1.4+d:close?4.3+d*3.9:2.1+d*2.3,
  hue:i%3,landed:-1}
})
function petal(x,y,r,phi,tilt,hue,alpha){
 ctx.save();ctx.translate(x,y);ctx.rotate(phi);ctx.scale(r,r)
 const turn=cos(tilt),fold=.17*sin(tilt*1.27)
 const edge=.18+.82*abs(turn)
 const glaze=ctx.createLinearGradient(-.84,-.2,.83,.12)
 glaze.addColorStop(0,['#d48480','#dd979b','#c88789'][hue])
 glaze.addColorStop(.54,['#ffc2b0','#ffdad0','#f7baba'][hue])
 glaze.addColorStop(1,'#ffefce')
 for(const side of [1,-1]){
  const b=edge*side+fold
  ctx.globalAlpha=alpha*(.84+side*turn*.16)
  ctx.fillStyle=glaze
  ctx.beginPath();ctx.moveTo(-1,.1*turn)
  ctx.bezierCurveTo(-.32,.57*b,.47,.74*b,.94,.1*b)
  ctx.quadraticCurveTo(.95,.02*b,.74,.02)
  ctx.quadraticCurveTo(.11,-.07,-1,.1*turn);ctx.fill()
 }
 ctx.globalAlpha=.52*alpha;ctx.strokeStyle='#fff1cd';ctx.lineWidth=.11
 ctx.beginPath();ctx.moveTo(-.85,.11*turn);ctx.quadraticCurveTo(.2,-.09,.8,.02);ctx.stroke()
 ctx.restore()
}
function air(){
 ctx.clearRect(0,0,w,h)
 if(mode!==0)return
 if(paint)airModel.details(ctx,time,room,bounds,w,h)
 if(reduce.matches&&!play)return
 const scale=h/(bounds[3]*worldH)
 for(const f of seeds){
  const clock=time/f.duration+f.offset,n=Math.floor(clock),u=clock-n
  const phase=f.phase+time*(.93+.21*sin(f.phase))
  const gust=airModel.pulse(time-.36-(worldW-f.x)*.00068)
  const path=u*(1-u)*4
  const X=f.x-u*f.drift+path*f.size*(2.55*sin(phase)-5.6*gust+1.7*cos(.54*phase))
  const Y=mix(f.y,f.stop,u)+path*f.size*(1.35*sin(phase*1.56)-2.*gust)
  const U=X/worldW,V=Y/worldH
  if(paint&&play&&f.landed!==n&&u>1-.085/f.duration){
   f.landed=n
   if((room?X>185&&X<1010:X>12&&X<1300)&&time-rings[ringSlot+2]>1.25){
    rings.splice(ringSlot,3,U,f.stop/worldH,time)
    ringSlot=3-ringSlot
   }
  }
  const x=(U-bounds[0])*w/bounds[2],y=(V-bounds[1])*h/bounds[3]
  if(x< -20||x>w+20||y< -20||y>h+20)continue
  const fall=clamp(min(u*8,(1-u)*13))
  const opacity=(f.close?.87:.68)*fall*fall*(3-2*fall)*(room?clamp((X-181)/35):1)
  petal(x,y,f.size*scale,-.57+.54*sin(phase)+.31*cos(phase*.57),phase*1.17+.4*gust,f.hue,opacity)
 }
}
function frameAt(t){
 frame=0
 if(!visible||document.hidden||!w)return
 const dt=min(.08,(t-last)/1000)
 if(dt<.015&&play&&!motion&&!gesture&&!pending){start();return}
 last=t;pending=false
 if(play)time+=dt
 if(motion){
  // Time belongs to this scene. Background tabs and a dropped frame
  // can't skip the reveal. Bias the ease toward a long, soft landing.
  motion.elapsed+=min(100,max(0,t-motion.last));motion.last=t
  const s=clamp(motion.elapsed/motion.ms)
  const eased=s*s*(3-2*s)+.83*s*s*(1-s)*(1-s)
  p=mix(motion.from,motion.to,eased+motion.speed*s*(1-s)**2)
  if(s===1){p=motion.to;motion=null}
 }
 if(play)wind+=(aim-wind)*(1-Math.exp(-4*dt))
 const ratio=w/h,aspect=room?2:3
 let sw=min(1,ratio/aspect),sh=min(1,aspect/ratio)
 if(room){
  // Match the fixed still exactly, including its CSS object position.
  bounds=[.545*(1-sw),.62*(1-sh),sw,sh]
 }else{
  sw=min(sw,.692);sh=sw*aspect/ratio
  const start=max(0,.209-.47*sw)
  const end=min(1-sw,.821-(.49+.23*sw)*sw)
  const active=reduce.matches?0:1
  const lift=sin(PI*p)
  // A single arc. Widen on the water, then ease toward the lamp.
  // The vertical framing protects the moon and the hem on wide screens.
  const approach=smooth(.28,1,p)
  const wide=smooth(.22,.48,sw)
  const reserve=clamp((sh-.77)/.18)
  const zoom=active*(reserve*(.038-.032*lift+(.069*wide-.009*(1-wide))*approach)+
                 .009*reading+.0011*sin(time*.32)+.003)
  const cx=mix(start,end,p)+sw*zoom*(.5+.13*approach+.10*wind)
  const cy=(1-sh)*(.5+.034*p)+sh*zoom*(.48+.084*approach-.25*lift)
  bounds=[cx,cy,sw*(1-zoom),sh*(1-zoom)]
 }
 if(!paint&&!room){
  photo.style.width=(100/bounds[2])+'%';photo.style.height=(100/bounds[3])+'%'
  photo.style.transform='translate('+(-bounds[0]*100)+'%,'+(-bounds[1]*100)+'%)'
 }
 if(!room){
  const now=p>.5
  if(over!==now){over=now;labels()}
  const opacity=(1-smooth(0,.18,p))*(1-smooth(0,.44,reading))
  title.style.setProperty('--alpha',opacity);title.inert=opacity<.06
  title.style.setProperty('--drift',(reduce.matches?0:reading*h*.18-14*smooth(0,.22,p))+'px')
  look.style.setProperty('--spin',(-180*smooth(.04,.94,p))+'deg')
  look.style.setProperty('--label',motion||gesture?smooth(0,.17,abs(p-.5)):'1')
  canvas.setAttribute('aria-valuenow',Math.round(p*100))
 }
 if(paint)paint()
 air()
 if(play||gesture||motion)start()
}
function start(){if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(frameAt)}
function update(){pending=true;start()}
function labels(){
 const en=document.documentElement.lang==='en'
 pause.toggleAttribute('data-paused',!play)
 pause.title=play?(en?'Pause motion':'暂停动态'):(en?'Play motion':'播放动态')
 pause.setAttribute('aria-label',pause.title)
 pause.querySelector('path').setAttribute('d',play?'M9 6v12M15 6v12':'M7 5 18 12 7 19Z')
 if(room){
   if(!photo.dataset.en)photo.dataset.en=photo.alt
   photo.alt=en?photo.dataset.en:photo.dataset.alt
   return
 }
 look.querySelector('span').textContent=over?(en?'Return':'归去'):(en?'Look back':'回首')
 reset?.setAttribute('aria-label',en?'Reset view':'重置视角')
 menu?.querySelector('.represent')?.setAttribute('aria-label',en?'Representation':'表示方式')
 canvas.setAttribute('aria-valuetext',over?(en?'A figure under a lantern':'树下，一盏灯，一个人'):(en?'Lights on the bridge':'桥上的灯火'))
}
function turn(to,ms,velocity=0){
 gesture=null
 const distance=abs(to-p)
 if(reduce.matches||distance<.001){p=to;motion=null}
 else{
  // More than three view widths on a phone, less than one on desktop.
  const narrow=clamp((1.55-w/h)/.91)
  const duration=ms??((to>p?3390:2800)+narrow*1130)
  const span=ms?duration:duration*Math.sqrt(distance)
  const speed=min(1.82,max(0,velocity*span/(to-p)))
  motion={from:p,to,elapsed:0,last:performance.now(),ms:max(230,span),speed}
 }
 update()
}
function choose(i){
 mode=i;modes.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)))
 update()
}
function toggle(open){if(!tools||!menu)return;tools.setAttribute('aria-expanded',String(open));menu.hidden=!open}
function scroll(){
 if(room)return
 reading=clamp(scrollY/wrap.offsetHeight)
 const bar=look.parentElement
 if(bar.inert!==(reading>.31))bar.inert=reading>.31
 if(reading>.78)passed=true
 if(reading<.35&&passed&&!moved&&play&&!reduce.matches&&!gesture){
  passed=false;moved=true;turn(1)
 }
 update()
}
pause.onclick=()=>{play=!play;labels();update()}
if(!room){
 look.onclick=()=>{moved=true;turn(motion?Number(motion.to<p):over?0:1)}
 if(tools&&menu){
  tools.onclick=()=>toggle(menu.hidden)
  modes.forEach((b,i)=>b.onclick=()=>{choose(i);toggle(false);tools.focus({preventScroll:true})})
  if(reset)reset.onclick=()=>{moved=passed=false;choose(0);turn(0,1380);toggle(false);tools.focus({preventScroll:true})}
  document.addEventListener('click',e=>{if(!e.target.closest('#tools,#sceneMenu'))toggle(false)})
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){toggle(false);tools.focus({preventScroll:true})}})
 }
 canvas.onkeydown=e=>{
  if(!['ArrowLeft','ArrowUp','ArrowRight','ArrowDown','Home','End','Enter',' '].includes(e.key))return
  e.preventDefault();moved=true
  if(e.key==='Enter'||e.key===' ')return look.click()
  if(e.key==='Home'||e.key==='End')return turn(e.key==='End'?1:0)
  turn(clamp((motion?motion.to:p)+(['ArrowRight','ArrowUp'].includes(e.key)?.1:-.1)),290)
 }
 canvas.onlostpointercapture=()=>{
  if(!gesture)return
  const dx=gesture.start-gesture.x
  const speed=performance.now()-gesture.last<115?gesture.speed:0
  gesture=null
  update()
  if(abs(dx)<6)return
  if(abs(dx)>w*.22)turn(dx>0?1:0,undefined,speed)
  else if(p<.1||p>.90)turn(Math.round(p),500)
 }
}
window.addEventListener('scroll',scroll,{passive:true})
canvas.onpointerdown=e=>{
 if(!e.isPrimary)return
 if(room&&bounds[1]+bounds[3]*e.offsetY/h>.56)return
 if(!room){canvas.setPointerCapture(e.pointerId);gesture={start:e.clientX,x:e.clientX,p,last:performance.now(),speed:0};motion=null;update()}
 if(play){
  splash=[bounds[0]+bounds[2]*e.offsetX/w,bounds[1]+bounds[3]*e.offsetY/h,time]
  update()
 }
}
canvas.onpointermove=e=>{
 if(!e.isPrimary)return
 if(gesture){
  gesture.x=e.clientX
  const delta=(gesture.start-e.clientX)/w
  if(abs(delta)>.012)moved=true
  const span=min(.692,w/(3*h))
  const travel=min(1-span,.821-(.49+.23*span)*span)-max(0,.209-.47*span)
  const next=clamp(gesture.p+delta*span/max(.01,travel))
  const now=performance.now()
  gesture.speed=mix(gesture.speed,(next-p)/max(8,now-gesture.last),.55)
  gesture.last=now;p=next;update()
 }
 if(play&&!room)aim=e.offsetX/w-.5
}
canvas.onpointerleave=()=>{aim=0}
new ResizeObserver(()=>{
 w=wrap.clientWidth;h=wrap.clientHeight
 if(!w||!h)return
 dpr=min(2,devicePixelRatio||1,Math.sqrt(2650000/(w*h)))
 canvas.width=breeze.width=Math.round(w*dpr)
 canvas.height=breeze.height=Math.round(h*dpr)
 ctx.setTransform(dpr,0,0,dpr,0,0)
 scroll();update()
}).observe(wrap)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)update()}).observe(wrap)
reduce.onchange=()=>{play=!reduce.matches;if(motion){p=motion.to;motion=null}labels();update()}
document.addEventListener('visibilitychange',update)
document.addEventListener('locale',labels)
labels()
})()
