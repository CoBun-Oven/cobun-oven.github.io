// Beyond the Horizon. A projected parametric ocean. No image textures.
function horizon(hero,el,scene,button){

 const low=matchMedia('(prefers-reduced-motion: reduce)');
 let gl=el.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:false});
 let slowFrames=0,active=true,paused=low.matches,time=0,frame=0,prev=0,start=-20,x=.5,y=.8,tx=x,ty=y,power=0,over=0,quality=1;
 const uniform=`precision highp float; precision highp int;
 uniform vec2 res;uniform float t,mobile,sun,viewRatio;uniform vec4 mouse;uniform float pulse;uniform int effect;
 float sq(float v){return v*v;}
 float bell(float x){return exp(-x*x);}
 `;
 const vs=`#version 300 es
 `+uniform+`
 uniform int pass;
 out vec3 pos;
 out float lift;
 void main(){
 if(pass==0){gl_Position=vec4(float(gl_VertexID==1?3:-1),float(gl_VertexID==2?3:-1),0,1);pos=vec3(0);lift=0.;return;}
 float x=float(gl_VertexID%481)/480.,z=float(gl_VertexID/481)/256.;
 float u=x*(1.-.015*mobile)+.015*mobile;
 float s=t*.23;
 float raw=.619+.58*z*z;
 float calm=smoothstep(.29,.79,u+.06*sin(z*6.));
 float wave=sin(11.*u+z*13.-s)*.025+sin(5.*u-14.*z+s*1.3)*.022+sin(19.*u-17.*z-s)*.005;
 float peak=.385*bell((u-1.032+.029*sin(s+.2)+.58*(z-.61))/(.234+.095*mobile))*bell((z-.61-.025*sin(.86*s))/.25);
 float ridge=.088*bell((z-.494-.078*sin(8.*u-s))/.153)*bell((u-.47+.054*sin(s))/.236);
 float roll=.067*bell((z-.76-.13*cos(6.*u+s))/.173)*bell((u-.44)/.41);
 float fine=.005*sin(21.*u+39.*z+s*2.)+.002*sin(32.*u-58.*z-s*2.3)+.005*sin(19.*u-71.*z+s*2.8);
 float swell=.243*bell((u+.06-.44*(z-.58)+.045*sin(s))/.226)*bell((z-.56-.03*cos(s))/.245);
 float valley=1.-.55*bell((u-.50)/.14);
 float h=peak+swell+valley*(ridge+roll)+z*(wave+fine*(1.-calm))+.017*z*sin(z*33.+6.*u-s*1.6);
 h+=z*z*(1.-calm)*(.0015*sin(u*63.+z*127.-s*3.)+.001*cos(u*94.-z*211.+s*5.));
 // Sheltered fjord, open night water and the steep breaking swell of a tidal cove.
 if(effect==1)h=.21*h+.008*z*sin(15.*u+51.*z-s);
 if(effect==2)h=.54*h+.024*z*sin(7.*u+29.*z-s);
 if(effect==3)h+=.20*peak+.032*bell((u-.24)/.31)*sin(z*21.+s*3.)*z;
 float aspect=viewRatio;
 vec2 dist=vec2((x-mouse.x)*aspect,(raw-h-mouse.y)*1.23);
 float r=length(dist);
 float ripple=.024*mouse.z*bell(r/.16)*cos(29.*r-1.2*t);
 ripple+=.023*bell((r-pulse*.32)/.061)*cos((r-pulse*.32)*64.)*max(0.,1.-pulse*.53);
 h+=ripple*smoothstep(.05,.4,z);
 lift=h;
 pos=vec3(x,raw-h,z); gl_Position=vec4(x*2.-1.,1.-pos.y*2.,0.,1.);
 }`;
 const fs=`#version 300 es
 `+uniform+`
 uniform int pass;
 in vec3 pos;in float lift;out vec4 outColor;
 float hash(vec2 v){vec3 p=fract(v.xyx*vec3(.1031,.11369,.13787));p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);}
 float noise(vec2 p){vec2 cell=floor(p),b=fract(p);b=b*b*(3.-2.*b);return mix(mix(hash(cell),hash(cell+vec2(1,0)),b.x),mix(hash(cell+vec2(0,1)),hash(cell+vec2(1)),b.x),b.y);}
 float clouds(vec2 p){float v=0.;float a=.53;
 for(int j=0;j<5;j++){v+=a*noise(p);p=mat2(2.08,.52,-.52,2.08)*p+19.1;a*=.49;}return v;}
 void main(){
 vec2 uv=vec2(gl_FragCoord.x/res.x,1.-gl_FragCoord.y/res.y);
 float aspect=viewRatio;
 vec2 light=vec2(sun,.584),coord=(uv-light)*vec2(aspect,1.);
 float dist=length(coord);
 vec3 color;
 if(pass==0){
 float v=uv.y;
 color=mix(vec3(.50,.67,.89),vec3(.864,.861,.947),smoothstep(-.14,.374,v));
 color=mix(color,vec3(1.,.852,.809),smoothstep(.28,.536,v));
 color=mix(color,vec3(.99,.674,.581),smoothstep(.506,.626,v));
 color+=vec3(.11,.036,.022)*exp(-length((uv-vec2(.09,.34))*vec2(.9,2.6))*3.);
 vec2 sky=vec2(uv.x*aspect-.0028*t,v);
 float n=clouds(sky*vec2(3.,10.)+vec2(1.2,2.3));
 float haze=clouds(sky*vec2(4.5,35.)+vec2(-.001*t,3.5*n+sin(uv.x*6.)));
 float layer=smoothstep(.52,.85,haze+.34*(n-.45))*smoothstep(.05,.36,v);
 color=mix(color,vec3(1.,.943,.9),.36*layer);
 float banks=clouds(sky*vec2(6.,108.)+vec2(.004*t,1.9*haze));
 color=mix(color,vec3(.60,.37,.45),.45*smoothstep(.44,.77,banks)*smoothstep(.46,.625,v));
 color=mix(color,vec3(1.,.66,.38),.62*exp(-length(coord*vec2(1.5,3.7))*3.4));
 color+=vec3(1.,.52,.21)*(.23*exp(-dist*10.)+.28*exp(-dist*28.));
 color=mix(color,vec3(1.,1.,.87),1.-smoothstep(.022,.0236,dist));
 float cirrus=clouds(sky*vec2(5.,21.)+vec2(.007*t,6.*n+1.8*haze+sin(uv.x*7.)));
 color+=vec3(.21,.148,.089)*smoothstep(.44,.83,cirrus)*bell((v-.37)/.17);
 color=mix(color,vec3(.88,.783,.856),.56*smoothstep(.586,.634,v)*(1.-exp(-dist*6.)));
 vec2 md=(uv-vec2(.858-.02*mobile,.207-.048*mobile))*vec2(aspect,1.);
 color+=.134*vec3(1.,.94,.8)*exp(-length(md)*30.);
 float moon=(1.-smoothstep(.014,.0156,length(md)))*smoothstep(.0147,.016,length(md+vec2(.004,.0035)));
 if(effect>0){
   vec3 dusk=mix(vec3(.012,.041,.142),vec3(.135,.236,.46),smoothstep(-.04,.59,v));
   vec3 hazeColor=effect==2?vec3(.92,.457,.4):vec3(.35,.52,.78);
   dusk=mix(dusk,hazeColor,pow(smoothstep(.28,.65,v),2.)*.89);
   dusk+=vec3(.29,.20,.26)*(cirrus*.18+haze*.11)*smoothstep(.06,.6,v);
   for(int j=0;j<3;j++){
     vec2 xy=uv*vec2(aspect,1.)*(34.+float(j)*47.);
     vec2 cell=floor(xy);
     float h=hash(cell+float(j)*1.312);
     vec2 center=vec2(.22+.56*hash(cell+3.2),.22+.56*hash(cell+21.));
     float d=length(fract(xy)-center);
     float star=(bell(d/.043)+.14*bell(d/.135))*smoothstep(.854,.997,h)*(.68+.29*sin(t*1.35+h*329.));
     dusk+=vec3(.91,.94,1.)*star;
   }
   if(effect==1){
     float axis=uv.x;
     dusk*=vec3(.56,.91,.78);
     for(int j=0;j<2;j++){
       float u=axis+.09*sin(5.*axis+.32*t)+.065*sin(9.*axis-t*.27)+float(j)*.4;
       float folded=.24+.078*sin(6.2*u+.35*t)+.056*sin(11.5*u-t*.19)+.116*float(j)+.04*sin(u*21.+.24*t);
       float off=folded-uv.y;
       float b=u-.27*off;
       float thread=.46+.5*noise(vec2(130.*b,t*.32))+.26*noise(vec2(b*35.,t*.35));
       float veil=exp(-abs(off)*(off>0.?10.5:54.))*thread*(.32+.68*smoothstep(.14,.9,axis));
       vec3 tint=mix(vec3(.21,1.,.54),vec3(.13,.46,.94),smoothstep(-.012,.12,off+.042*sin(u*9.)));
       dusk+=tint*veil*(j==0?.87:.62);
     }
     // Two receding ridgelines leave a stretch of sky above the water.
     for(int j=0;j<2;j++){
       float d=float(j),m=axis*aspect;
       float rock=clouds(vec2(6.*m,8.*d+1.));
       float ridge=.594+.024*d-(.086+.05*cos(m*6.+d*1.7))*(.32+rock*.84);
       float snow=smoothstep(.59,.84,rock+noise(vec2(m*66.,v*99.))*.24-6.*(v-ridge));
       vec3 granite=mix(vec3(.026,.10,.18),vec3(.54,.79,.93),snow*.72);
       dusk=mix(dusk,granite*(1.-.44*d),smoothstep(ridge-.002,ridge,v));
     }
   }
   if(effect==2){
     float lane=v-.57+.58*uv.x+.09*(n-.5);
     float dust=clouds(vec2(uv.x*aspect*13.,v*17.));
     dusk+=mix(vec3(.27,.068,.20),vec3(.64,.43,.48),dust)*bell(lane/.107)*pow(dust,1.8);
     dusk+=vec3(.15,.01,.062)*bell((v-.42)/.18);
     for(int j=0;j<7;j++){
       float id=float(j),q=t*.27+id*.314+.14,k=floor(q);
       float age=fract(q),rand=hash(vec2(id,k));
       vec2 base=vec2(.25+rand*.97,-.1+.27*hash(vec2(id+2.,k+1.)));
       vec2 dir=normalize(vec2(-1.34,.68+.29*rand));
       vec2 disp=(uv-base)*vec2(aspect,1.)-dir*(age*.93);
       float len=dot(disp,dir),w=abs(dot(disp,vec2(-dir.y,dir.x)));
       float f;
       f=exp(-abs(len)*11.)*smoothstep(.0,.14,age)*(1.-smoothstep(.35,.72,age));
       dusk+=vec3(1.,.749,.44)*1.38*f*((.97*bell(w/.00105)+.29*bell(w/.006))*(1.-smoothstep(.0,.002,len))+1.3*bell(length(disp)/.004));
     }
   }
   if(effect==3){
     moon=1.-smoothstep(.028,.029,length(md));
     dusk*=vec3(.49,.79,.94);
     dusk+=vec3(.14,.49,.76)*exp(-length(md)*9.);
     dusk+=vec3(.18,.39,.57)*layer*.45;
   }
   dusk+=vec3(.67,.79,1.)*.34*exp(-length(md)*21.);
   color=dusk;
 }
 color=mix(color,vec3(1.,.989,.91),moon);
 } else {
 float z=pos.z;
 float a=uv.x;
 float smoothSea=smoothstep(.28,.85,a+.085*sin(z*9.+.9)+mobile*.05);
 float rough=1.-smoothSea*.92-.62*(1.-smoothstep(.0,.27,a));
 // Directional capillary waves, superimposed on longer gravity waves.
 float dy=max(.001,z*z);
 float slow=t*.23;
 vec2 sea=vec2((a-.48)*aspect*1.35,log(.16+z)*3.45);
 vec2 flow=vec2(.33,-.35)*slow;
 float warp=noise(sea*vec2(3.,4.)+flow);
 vec2 st=sea*vec2(5.5,11.)+warp*1.2;
 float big=noise(st+flow);
 float med=noise(st*2.2+vec2(big,-.78*slow));
 float fine=noise(st*5.5+vec2(.88,1.8)*med+flow*2.);
 float micro=noise(st*vec2(12.,16.)+vec2(fine*1.6,-2.8*slow+med*2.));
 float cap=noise(st*vec2(27.,36.)+vec2(big,slow*3.+micro));
 float noiseWave=(big-.5)*.44+(med-.5)*.32+(fine-.5)*.2+(micro-.5)*.13+(cap-.5)*.09;
 float slope=dFdy(lift)*res.y;
 float side=dFdx(lift)*res.x/aspect;
 float normalY=tanh(slope*.84)*.52+rough*noiseWave*.96;
 float normalX=tanh(side*.54)*.52+rough*((warp-.5)*.25+(fine-.5)*.13);
 float qx=a*aspect*62./(.5+z);float chop=noise(vec2(qx, z*232.)+vec2(med*2.,.94*slow+fine*1.5));
 float chop2=noise(vec2(qx*2.85,z*541.)-vec2(0.,slow*2.3-chop*2.8));
 float edge=(chop-.5)*.24+(chop2-.5)*.16;
 float f=clamp(.446+normalY*.78+normalX*.14+rough*edge,.02,1.);
 float dx=(a-sun)*mix(1.05,aspect,.58);
 float warm=bell(dx/(.185+.11*z));
 float fresnel=clamp(f*f*(1.1-.52*z),.0,.85);
 vec3 water=mix(vec3(.102,.29,.46),vec3(.008,.131,.225),z);
 water+=vec3(.013,.095,.095)*smoothstep(.01,.22,lift);
 vec3 skylight=mix(vec3(.717,.802,.926),vec3(1.,.755,.58),warm*.82);
 color=mix(water,skylight,fresnel);
 float spray=pow(max(0.,.4+.23*med+.23*fine+.14*micro),9.);
 color+=vec3(.052,.086,.12)*spray*rough;
 color+=vec3(.23,.16,.2)*bell((f-.67)*6.)*rough*.24;
 float mist=exp(-z*5.);
 color=mix(color,vec3(.795,.735,.81)+vec3(.15,.05,.0)*warm,.86*mist);
 float glint=pow(clamp((micro*.4+fine*.29+cap*.31)*1.24,0.,1.),14.);
 float shimmer=bell((dx+.72*z*normalX*.17+(.12+.36*z)*noiseWave)/(.023+.038*z));
 float band=bell((normalY-.116+.59*(micro-.5))/.104);
 float spec=shimmer*band*(.41+4.75*glint);
 float gold=warm*pow(f,4.)*.44;
 color+=vec3(1.,.59,.235)*(shimmer*.19+warm*.077+gold);
 color+=vec3(1.,.82,.515)*(spec + glint*pow(f,3.)*(.47+3.45*warm));
 color+=vec3(.65,.32,.18)*exp(-abs(dx)*10.)*exp(-abs(uv.y-.586)*9.);
 float l=pos.z*(88.-mobile*10.);
 float px=max(.0001,fwidth(l));
 float stripe=(1.-smoothstep(.0,.001+px*.84,abs(fract(l)-.5)))*(1.-smoothstep(.44,1.04,px));
 float shine=.5+.5*cos(a*19.+z*16.-t*.34);
 float line=smoothstep(.13,.43,z)*smoothstep(.06,.41,abs(a-.5)+.055*sin(13.*z+3.));
 float amber=clamp(1.35*shine+.63*warm+.18*sin(z*8.),0.,1.);
 vec3 filament=mix(vec3(.75,.89,1.),vec3(1.,.784,.536),amber);
 color=mix(color,filament,line*stripe*(.30+.54*shine));
 float gloss=pow(shine,5.)*line;
 color+=vec3(1.,.58,.29)*line*(.192*pow(shine,4.)+.45*stripe*amber);
 color+=vec3(1.,.6,.34)*gloss*smoothstep(.33,.79,micro)*stripe;
 color+=vec3(1.,.64,.34)*smoothstep(.92,1.,f+.12*micro)*line*.72;
 float rim=smoothstep(.72,.92,f)*smoothstep(.12,.25,lift);
 color+=vec3(.95,.467,.197)*rim*(.53+.51*shine);
 color=mix(color,vec3(.85,.76,.83),.10*(1.-z));
 color+=vec3(.046,.031,.059)*bell((a-.1)/.27)*bell((z-.6)/.25);
 if(effect>0){
   float moonlight=bell((a-(.886-.09*mobile)+.17*noiseWave)/.092);
   color=color*vec3(.133,.265,.475)+vec3(.02,.034,.088);
   color+=vec3(.35,.57,1.)*(.24*moonlight*band+.048*mist+.45*glint*moonlight);
   color+=vec3(.28,.5,.75)*line*stripe*(.33+.26*shine);
   if(effect==1){
     float curtain=bell((a-.69+.13*sin(7.*a+t*.25)+.25*noiseWave)/.128)+.53*bell((a-.25+.17*noiseWave)/.081);
     color*=vec3(.54,.85,.77);
     color+=vec3(.15,.92,.58)*curtain*(.08+.47*band+.28*f+.34*glint);
     color+=vec3(.27,.5,.68)*mist*.25;
   }else if(effect==2){
     color+=vec3(.68,.24,.19)*(.64*mist+.16*stripe*line+.17*pow(f,3.));
     color+=vec3(.91,.54,.22)*band*bell((a-.46+.29*noiseWave)/.09)*(.38+glint*2.);
   }else{
     float radius=length((uv-mouse.xy)*vec2(aspect,1.));
     float wake=bell(radius/.12)*mouse.z+bell((radius-.32*pulse)/.042)*max(0.,1.-pulse*.61);
     float curl=pow(.5+.5*sin(lift*29.+z*15.+11.*a+t*.72+noiseWave*4.),4.);
     float foam=pow(clamp(.31*micro+.31*cap+.38*chop2,0.,1.),4.);
     color+=vec3(.011,.91,1.)*(.14*f+.47*line*stripe+.54*curl*(.26+foam*6.)+wake*(.28+foam*5.)+glint*.55);
   }
 }
 }
 // Tiny suspended flashes of light just above the swells.
 if(uv.y>.445){
 vec2 cell=vec2(uv.x*aspect,uv.y);
 float speck=0.;
 for(int i=0;i<2;i++){float scale=18.+float(i)*22.;
 vec2 p=cell*scale;
 vec2 key=floor(p);
 float ran=hash(key+float(i)*.548);
 vec2 pt=vec2(.21+.55*ran,.38+.17*sin(t*.34+ran*61.));
 float d=length(fract(p)-pt);
 float size=(.019+.04*ran)*scale/29.;
 float power=pow(.5+.5*sin(ran*62.+t*.96),5.)*smoothstep(.65,.99,hash(key+7.));
 speck+=power*(.68*bell(d/size)+.37*bell(d/(size*3.3)));
 }
 color+=vec3(1.,.75,.41)*speck*smoothstep(.45,.76,uv.y);
 }
 color+=(hash(gl_FragCoord.xy)-.5)*.013;
 outColor=vec4(color,1.);
 }`;
 let paint;
 function setup(){
 const prog=gl.createProgram();
 for(const [kind,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
 const shader=gl.createShader(kind);gl.shaderSource(shader,src);gl.compileShader(shader);
 if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
 gl.attachShader(prog,shader)}
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);
 const loc=Object.fromEntries('t res mobile mouse pulse sun pass effect viewRatio'.split(' ').map(k=>[k,gl.getUniformLocation(prog,k)]));
 const indices=new Uint32Array(256*480*6);
 for(let row=0,k=0;row<256;row++)for(let i=0;i<480;i++){
 const j=row*481+i;indices.set([j,j+1,j+481,j+1,j+482,j+481],k);k+=6;}
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
 paint=()=>{
 const ratio=el.sceneRatio||el.width/el.height;
 const mob=Math.min(1,Math.max(0,(1.08-ratio)/.28));
 gl.uniform1f(loc.viewRatio,ratio);
 gl.viewport(0,0,el.width,el.height);gl.uniform1i(loc.effect,scene);gl.uniform2f(loc.res,el.width,el.height);
 gl.uniform1f(loc.t,time);gl.uniform1f(loc.sun,.50);gl.uniform1f(loc.mobile,mob);
 gl.uniform4f(loc.mouse,x,y,power,0);gl.uniform1f(loc.pulse,time-start);
 gl.uniform1i(loc.pass,0);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.uniform1i(loc.pass,1);gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_INT,0)
 }}
 function fallback(){
 const canvas=document.createElement('canvas');el.after(canvas);const c=canvas.getContext('2d');
 paint=()=>{let w=el.width,h=el.height;if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 const sky=c.createLinearGradient(0,0,0,h*.625);
 const palettes=[
  ['#88a8d3','#bcc8e0','#d5d0dd','#ffe3c6','#f9ac86'],
  ['#05172e','#0b2d49','#094e69','#178383','#95cdcc'],
  ['#080c2a','#1a1941','#512b57','#ac525f','#ed8d60'],
  ['#020819','#051636','#103f69','#176593','#437fb1']
 ];
 palettes[scene].forEach((s,i)=>sky.addColorStop([0,.34,.6,.88,1][i],s));c.fillStyle=sky;c.fillRect(0,0,w,h);
 const sx=scene?w*.84:w*.50,sy=scene ? .195*h : .577*h;
 if(scene){
  for(let i=1;i<=185;i++){
   c.fillStyle='rgba(221,239,255,'+(.5+.38*Math.sin(i+time))+')';
   c.fillRect(w*((i*.618)%1),h*((i*i*.0273)%.54),1+i%2,1+i%2)
  }
 }
 const glow=c.createRadialGradient(sx,sy,1,sx,sy,h*(scene ? .105 : .31));glow.addColorStop(0,'#fffccd');glow.addColorStop(.21,'#ffd58ba1');glow.addColorStop(1,'#ffad5400');c.fillStyle=glow;c.fillRect(0,0,w,h);
 c.fillStyle='#fffde9';c.beginPath();c.arc(sx,sy,.016*h,0,7);c.fill();
 const bell=k=>Math.exp(-k*k);
 for(let j=0;j<=106;j++){
 let z=j/106;
 c.beginPath();
 for(let i=0;i<=210;i++){
 const u=i/210,v=.611+.54*z*z-.28*bell((u-1+.05*Math.sin(time*.3)+.3*(z-.6))/.24)*bell((z-.61)/.25)-z*(.066*Math.sin(u*6+z*11-time*.37)+.026*Math.sin(15*u-12*z+time*.32));
 const r=Math.hypot((x-u)*w/h,y-v);
 c.lineTo(u*w,(v-power*.03*bell(r/.12)-.03*bell((r-(time-start)*.3)/.045)*Math.max(0,1-(time-start)*.6))*h)}
 const sea=c.createLinearGradient(0,0,w,0);
 sea.addColorStop(0,'hsl(212 46% '+(45-26*z+6*Math.cos(27*z+time*.6))+'%)');sea.addColorStop(sx/w,['#d0a68d','#4ca98f','#cc7a50','#53dfef'][scene]);sea.addColorStop(1,'#375673');
 c.lineTo(w,h*1.5);c.lineTo(0,h*1.5);c.fillStyle=sea;c.fill();c.strokeStyle='rgba(255,233,199,'+(.18+.47*z)+')';c.lineWidth=1;c.stroke()}
 if(scene){c.fillStyle=scene===3?"#01344595":scene===2?"#28094b91":"#042b5088";c.fillRect(0,h*.61,w,h*.39);let v=c.createLinearGradient(0,0,w,h);v.addColorStop(0,"#62ffdd");v.addColorStop(1,"#a49afa");c.strokeStyle=v;for(let i=0;i<50;i++){c.globalAlpha=.05+.5*i/50;c.beginPath();if(scene===1){c.moveTo(0,h*.003*i);c.bezierCurveTo(w*.35,h*(.58+.09*Math.sin(time*.38)),w*.55,h*(.003*i-.12),w,h*(.003*i+.25))}else if(scene===2){let u=(i*.53+time*.17)%1;c.moveTo(w*(1-u),h*.5*u);c.lineTo(w*(1-u)+w*.09,h*.5*u-h*.04)}else{c.moveTo(0,h*(.77+i*.004));c.quadraticCurveTo(w*.42,h*(1.19-.15*Math.sin(time)),w,h*(.61+i*.007))}c.stroke()}c.globalAlpha=1;}
 }}
 try{if(gl)setup();else fallback()}catch(err){console.warn(err);fallback()}
 // Resize the backing surface once at the end of the zoom, never on every scroll.
 let framed=false;
 el.addEventListener('reframe',()=>{
  if(framed!==!!el.framed){framed=!!el.framed;size()}
  else if(paused&&active)paint()
 });
 function size(){
  const w=hero.clientWidth,h=hero.clientHeight;if(!w||!h)return;
  const r=Math.min(Math.max(devicePixelRatio||1,1.15),Math.sqrt(2350000/(w*h)),2)*quality*(framed ? .66 : 1);
  el.width=Math.round(w*r);el.height=Math.round(h*r);paint()
 }
 el.addEventListener('webglcontextlost',e=>{e.preventDefault();active=false});el.addEventListener('webglcontextrestored',()=>{setup();size();active=true;play()});
 function loop(now){frame=0;if(paused||!active||document.hidden)return;
 if(now-prev>=31){if(now-prev>59&&quality>.69){if(++slowFrames>11){quality*=.86;size();slowFrames=0}}else slowFrames=Math.max(0,slowFrames-1);time+=Math.min(.07,(now-prev)/1000);prev=now;x+=(tx-x)*.15;y+=(ty-y)*.15;power+=(over-power)*.15;paint()}
 frame=requestAnimationFrame(loop)}
 function play(){if(!frame&&!paused&&active&&!document.hidden){prev=performance.now();frame=requestAnimationFrame(loop)}
 if(!button)return;button.setAttribute('aria-pressed',String(paused));button.setAttribute('aria-label',document.documentElement.lang==='en'?(paused?'Play waves':'Pause waves'):(paused?'播放海浪':'暂停海浪'))}
 const aim=e=>{const r=hero.getBoundingClientRect();tx=(e.clientX-r.left)/r.width;ty=(e.clientY-r.top)/r.height;over=1};
 hero.addEventListener('pointermove',aim);hero.addEventListener('pointerleave',()=>over=0);
 hero.addEventListener('pointerdown',e=>{if(e.target.closest('a,button'))return;aim(e);x=tx;y=ty;start=time});
 hero.addEventListener('pointercancel',()=>over=0);hero.addEventListener('pointerup',e=>{if(e.pointerType==='touch')over=0});
 if(button)button.onclick=()=>{paused=!paused;play()};
 low.onchange=()=>{paused=low.matches;play()};document.addEventListener('visibilitychange',play);
 document.addEventListener('locale',play);
 new IntersectionObserver(([e])=>{active=e.isIntersecting;play()}).observe(hero);
 new ResizeObserver(size).observe(hero);size();play();
 return next=>{scene=next;hero.classList.toggle('starlit',scene>0);document.body.classList.toggle('nightSky',scene>0);start=time;paint();play()}
}
const renderScene=horizon(document.querySelector('.hero'),document.querySelector('#ocean'),0,document.querySelector('#motion'));
