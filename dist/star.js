// Six square timbers in three perpendicular pairs. Rasterize only on interaction.
// The depth buffer keeps the crossing pieces in order even without WebGL.
(()=>{
 const dialog=document.querySelector('#workshop'),canvas=document.querySelector('#star')
 const parts=document.querySelector('#parts'),ctx=canvas.getContext('2d')
 const {sin,cos,PI}=Math,{width,height}=canvas
 let yaw=.72,pitch=-.55,drag=null,frame=0,pixels,depth
 const profiles=[[-2.48,.42],[-2.4,.49],[2.4,.49],[2.48,.42]]
 const corners=[[-1,-.91],[-.91,-1],[.91,-1],[1,-.91],[1,.91],[.91,1],[-.91,1],[-1,.91]]
 function triangle(a,b,c,shade,seed){
  const ax=b.x-a.x,ay=b.y-a.y,bx=c.x-a.x,by=c.y-a.y
  const area=ax*by-ay*bx
  if(Math.abs(area)<.001)return
  const x0=Math.max(0,Math.floor(Math.min(a.x,b.x,c.x))),x1=Math.min(width-1,Math.ceil(Math.max(a.x,b.x,c.x)))
  const y0=Math.max(0,Math.floor(Math.min(a.y,b.y,c.y))),y1=Math.min(height-1,Math.ceil(Math.max(a.y,b.y,c.y)))
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
   const u=((x-a.x)*by-(y-a.y)*bx)/area,v=((y-a.y)*ax-(x-a.x)*ay)/area
   if(u<-.00001||v<-.00001||u+v>1.00001)continue
   const k=y*width+x,z=a.z+(b.z-a.z)*u+(c.z-a.z)*v
   if(z<depth[k])continue
   depth[k]=z
   const length=a.t+(b.t-a.t)*u+(c.t-a.t)*v
   const r=a.r+(b.r-a.r)*u+(c.r-a.r)*v
   const grain=r*77+seed*23+sin(length*2+r*6)*1.9+cos(r*9)
   const light=shade*(1+.045*sin(grain)+.018*cos(grain*3))*(.83+.17*Math.min(1,Math.abs(length)*.72+parts.value/100))
   const i=k*4
   pixels.data[i]=light*232;pixels.data[i+1]=light*145+light*light*18
   pixels.data[i+2]=light*68+light*light*22;pixels.data[i+3]=255
  }
 }
 function draw(){
  frame=0
  if(!dialog.open)return
  pixels??=ctx.createImageData(width,height)
  depth??=new Float32Array(width*height)
  depth.fill(-Infinity);pixels.data.fill(0)
  const gap=parts.value/100
  const scale=height/(6.05+gap*3.3)
  const cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch)
  for(let axis=0;axis<3;axis++)for(const side of [-1,1]){
   const seed=axis*2+side
   function point(t,a,b){
    const coords=[t,a+side*(1.01+gap*2.17),b]
    const x=coords[axis],y=coords[(axis+1)%3],z=coords[(axis+2)%3]
    const d=z*cy-x*sy
    return {x:width/2+scale*(x*cy+z*sy),y:height/2+scale*(y*cp-d*sp),z:scale*(d*cp+y*sp),t,r:a+b*.72}
   }
   function face(a,b,c,d){
    const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,X=c.x-a.x,Y=c.y-a.y,Z=c.z-a.z
    const nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X
    if(nz<=0)return
    const light=.61+.54*(-.42*nx-.75*ny+.5*nz)/Math.hypot(nx,ny,nz)
    const shade=Math.max(.36,light)+seed*.021
    triangle(a,b,c,shade,seed);if(d)triangle(a,c,d,shade,seed)
   }
   const rows=profiles.map(([t,s])=>corners.map(([a,b])=>point(t,a*s,b*s)))
   for(let j=0;j<8;j++){
    const k=(j+1)%8
    for(let i=0;i<3;i++)face(rows[i][j],rows[i][k],rows[i+1][k],rows[i+1][j])
    face(point(-2.48,0,0),rows[0][k],rows[0][j])
    face(point(2.48,0,0),rows[3][j],rows[3][k])
   }
  }
  ctx.putImageData(pixels,0,0)
  canvas.setAttribute('aria-valuenow',String((Math.round(yaw*180/PI)%360+360)%360))
 }
 function queue(){if(!frame)frame=requestAnimationFrame(draw)}
 function turn(y,x){yaw=y;pitch=Math.min(PI/2,Math.max(-PI/2,x));queue()}
 canvas.onpointerdown=e=>{
  if(!e.isPrimary)return
  canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch]
 }
 canvas.onpointermove=e=>{
  if(!drag||!e.isPrimary)return
  turn(drag[2]+(e.clientX-drag[0])*5/canvas.clientWidth,drag[3]-(e.clientY-drag[1])*4/canvas.clientHeight)
 }
 canvas.onlostpointercapture=()=>{drag=null}
 canvas.onkeydown=e=>{
  const step={ArrowLeft:[-.14,0],ArrowRight:[.14,0],ArrowUp:[0,.14],ArrowDown:[0,-.14],Home:[.72-yaw,-.55-pitch]}[e.key]
  if(step){e.preventDefault();turn(yaw+step[0],pitch+step[1])}
 }
 parts.oninput=queue
 document.querySelector('.puzzle').onclick=()=>{dialog.showModal();draw()}
 dialog.querySelector('.leave').onclick=()=>dialog.close()
 dialog.onclose=()=>{depth=pixels=null}
 dialog.onclick=e=>{
  const r=dialog.getBoundingClientRect()
  if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)dialog.close()
 }
})()
