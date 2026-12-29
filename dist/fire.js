// Render in the coordinates of the firebox, independently of the page resolution.
// The base follows the ridge of the two logs. The air above it carries heat upwards.
function createWoodFire(canvas){
 const ctx=canvas.getContext('2d')
 const width=canvas.width,height=canvas.height
 const frame=ctx.createImageData(width,height)
 const pixels=frame.data
 // A repeatable field lets a paused or reduced-motion room display a complete fire.
 const field=new Float32Array(256*256)
 let seed=2381
 for(let i=0;i<field.length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  field[i]=seed/2147483648-1
 }
 function noise(x,y){
  const i=Math.floor(x),j=Math.floor(y)
  const row=(j&255)<<8,next=((j+1)&255)<<8,a=i&255,b=(i+1)&255
  const u=x-i,v=y-j,s=u*u*(3-2*u),t=v*v*(3-2*v)
  return (field[row+a]*(1-s)+field[row+b]*s)*(1-t)+(field[next+a]*(1-s)+field[next+b]*s)*t
 }
 const clamp=x=>Math.max(0,Math.min(1,x))
 const ridge=new Float32Array(width)
 function logs(left,peak,right,split){
  for(let i=0;i<width;i++){
   const x=i/width
   ridge[i]=x<split?left+(peak-left)*x/split:peak+(right-peak)*(x-split)/(1-split)
  }
 }
 function draw(time){
  const lift=time*1.22
  const swell=.06*Math.sin(time*3.7)+.075*noise(time*2,17)
  for(let y=0,p=0;y<height;y++){
   const v=y/height
   const drift=noise(14,(1-v)*3.6-time*2.9)
   for(let i=0;i<width;i++,p+=4){
    const x=i/width,h=(ridge[i]-v)/ridge[i]
    const edge=Math.min(x,1-x)
    if(h<-.04||edge<.015){pixels[p+3]=0;continue}
    // Upward flow stretches turbulence vertically. Domain warping folds the flame
    // front back on itself and separates thin, cooler wisps from the main plume.
    const z=h-lift
    const eddy=noise(5*x+.5*time,z*3)
    const bend=x+(.03+.12*h)*(eddy+.58*drift)+.03*noise(x*12,z*6)
    const swirl=z+.12*eddy+.045*noise(bend*17,z*4)
    const ribbon=noise(10*bend,swirl*3.7)
    const detail=noise(24*bend+1.5*ribbon,swirl*8)
    const grain=noise(56*bend,swirl*18)
    const fuel=.245+.41*(1-Math.abs(bend-.52)*2)+swell
    const heat=fuel-h+.28*ribbon+.158*detail+.069*grain+.11*eddy
    const fade=clamp((edge-.015)*9)*clamp((h+.04)*19)*clamp(v*8)
    // A thin orange edge, luminous gold folds and a near-white heart.
    pixels[p]=255
    pixels[p+1]=45+209*clamp(.14+heat*1.55)
    pixels[p+2]=8+197*clamp((heat-.23)*1.55)
    pixels[p+3]=fade*(55*clamp((heat+.24)*4)+190*clamp((heat+.022)*7))
   }
  }
  ctx.putImageData(frame,0,0)
  ctx.globalCompositeOperation='lighter'
  for(let k=0;k<11;k++){
   const t=time*(.45+.035*k)+k*13.72
   const age=t%1,id=Math.floor(t)
   const x=.49+.31*noise(id,7*k)+age*.1*Math.sin(6*age+k)
   const y=ridge[Math.floor(x*width)]-age*.91
   const alpha=Math.sin(Math.PI*age)*clamp(noise(id,4*k)+.19)
   if(alpha<=.02)continue
   ctx.fillStyle='rgba(255,186,86,'+alpha+')'
   ctx.beginPath();ctx.ellipse(x*width,y*height,.85,1.9,.5*Math.sin(t*5),0,2*Math.PI);ctx.fill()
  }
  ctx.globalCompositeOperation='source-over'
 }
 return {logs,draw}
}
