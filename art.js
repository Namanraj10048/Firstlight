/* Firstlight. Shared linear vertex-colour shader, compatible with Babylon instancing. */
const B=BABYLON,V=B.Vector3,canvas=document.querySelector('canvas'),by=id=>document.getElementById(id);
const started=performance.now(),engine=new B.Engine(canvas,true,{preserveDrawingBuffer:false,stencil:false,alpha:false,antialias:true},false);
const scene=new B.Scene(engine);scene.useRightHandedSystem=true;
scene.clearColor=B.Color4.FromHexString('#a0dcecFF');
const camera=new B.FreeCamera('Eye',new V(0,1.95,6.15),scene);camera.minZ=.05;camera.maxZ=150;camera.fov=.845;camera.setTarget(new V(0,1.33,0));
const lib={},files={},stage=[],gl=engine._gl,dbg=gl.getExtension('WEBGL_debug_renderer_info');
window.measure={engine:B.Engine.Version,webgl:engine.webGLVersion,renderer:dbg?gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),stages:stage};
window.orchard=(key,b64)=>files[key]=b64;
const pending42=new Map();
function script(key){
 if(!pending42.has(key))pending42.set(key,request42(key));
 return pending42.get(key)
}
async function request42(key){
 await new Promise((res,rej)=>{const el=document.createElement('script');el.src='data/'+key+'.js';el.onerror=()=>rej(Error('Missing '+el.src));el.onload=res;document.head.append(el)});
}
const vertex=`
precision highp float;
attribute vec3 position;
attribute vec3 normal;
#ifdef TREE_FADE
attribute float treeOpacity;
varying float fade;
#endif
attribute vec4 color;
#include<instancesDeclaration>
uniform mat4 viewProjection;uniform vec4 actor87;uniform float breeze;uniform float kind;
varying vec3 p,n,c;
varying float height;
void main(){
#include<instancesVertex>
#ifdef TREE_FADE
 fade=treeOpacity;
#endif
 vec3 bind452=position;
 #ifdef TREE_FADE
 float tree452=mod(abs(floor(11.*finalWorld[3].x+7.*finalWorld[3].z+.5)),3.);
 float canopy452=smoothstep(1.38,3.463333,position.y);
 bind452*=1.+canopy452*(tree452<.5?vec3(.17,-.13,.08):tree452<1.5?vec3(-.31,.18,-.19):vec3(-.09,.06,.11));
 #endif
 vec4 wp=finalWorld*vec4(bind452,1.);p=wp.xyz;
 #ifdef TREE_FADE
 if(position.y>1.45){
   float crown=smoothstep(1.45,4.9,position.y);
   float gust=sin(breeze*.91+p.z*.41+sin(p.x*.7))+.22*sin(breeze*2.8+p.y*2.3);
   wp.xz+=vec2(.083,.031)*crown*gust*actor87.w;p=wp.xyz;
 }
#endif
 if(kind==8.||kind==12.){
   float tip=smoothstep(.025,.32,position.y);
   vec2 v=p.xz-actor87.xz;
   vec2 bend=normalize(v+vec2(.001))*max(0.,.72-length(v))*.46;
   float swath=sin(p.x*.41+p.z*.87+breeze*1.28);
   bend+=vec2(.054,.018)*swath*swath*swath*actor87.w;
   float wave=sin(p.x*1.42+p.z*.57+breeze*1.7)+.43*sin(4.*p.z+breeze*2.4);
   wp.xz+=(kind==12.?.36:1.)*tip*(bend+vec2(.039,.016)*wave*actor87.w);p=wp.xyz;
 }
 if((kind==1.||kind==6.)&&position.y>1.8){
 float bl=clamp((position.y-1.8)*.45,0.,1.);
 p.x+=bl*.035*sin(breeze+p.y*2.+p.z);wp.x=p.x;
 }
 n=normalize(mat3(finalWorld)*normal);c=color.rgb;height=position.y;
 if(kind==1.&&height>1.6&&c.g>c.r*.86){
 float region=sin(finalWorld[3].x*.79+finalWorld[3].z*.71);
 if(region>.87)c=vec3(c.g*1.66,c.g*.57,c.g*.48);
 else if(region<-.78)c=vec3(c.g*1.76,c.g*1.09,c.g*.16);
 else c*=vec3(.85,1.24,.71);
 }
 gl_Position=viewProjection*wp;
}`;
const fragment=`
precision highp float;
uniform float reflect451;
${lanternShader}
varying vec3 p,n,c;varying float height;
#ifdef TREE_FADE
varying float fade;
#endif
uniform float season16;uniform vec4 paws87;uniform vec4 air87;uniform vec4 wake87;uniform vec4 actor87;uniform float breeze;uniform vec4 clearView85;uniform float marketLight;uniform vec3 eye;uniform float kind; uniform float light;uniform vec3 tint;
float hash(vec2 a){return fract(sin(dot(a,vec2(12.9898,78.233)))*43758.5453);}
void main(){
 vec3 dir=normalize(eye-p);vec3 N=normalize(n);
 if(dot(N,dir)<0.)N=-N;
 vec3 sun=normalize(vec3(cos(air87.y)*.8,.82+.2*sin(air87.y),.453));
 float horizon32=(1.-smoothstep(.0,.46,abs(sin(air87.y))))*(1.-air87.z);
 float key=clamp((dot(N,sun)+.30)/1.30,0.,1.);
 float sky=N.y*.5+.5;
 vec3 base=c;
 if(kind==0.||kind==8.||kind==9.)base*=mix(.84,1.04,smoothstep(.06,.45,p.y));
 if(kind==7. && season16>=0.){
  float grain31=sin(83.*(p.x+p.z)+3.*sin(7.*p.y+p.x)+.6*sin(28.*p.y));
  base*=.93+.072*grain31+.04*hash(floor(p.xy*90.));
 }
 if(kind==1.){
   vec2 plane=vec2(p.x+p.z*.643,p.y+p.z*.35);
   float fleck=hash(floor(plane*37.));
   base*=.966+.061*fleck;
   if(height>1.6 && base.g>base.r*.58){
     vec2 uv=plane*vec2(7.8,13.);
     uv.x+=.46*floor(uv.y);
     float random=hash(floor(uv));
     vec2 q=fract(uv)-.5;
     q.y+=q.x*(random-.5)*1.52;
     float leaf=1.-smoothstep(.1,.23,dot(q,q));
     base*=.91+leaf*(random-.25)*.77;
     base*=mix(vec3(.57,.79,.78),vec3(1.13,1.05,.92),smoothstep(-.55,.66,N.y));
   }
   if(base.r>base.g*1.65){
     base*=.92+.14*sin(plane.x*49.+sin(p.y*7.));
   }
   base*=mix(vec3(.61,.721,.74),vec3(1.13,1.08,.92),smoothstep(1.6,4.4,height));
 }
 if(kind==2.||kind==5.){
   base*=.93+.104*hash(floor((p.xy+p.zy*.75)*55.));
   if(p.y>1.9&&p.y<2.88)base*=1.-.27*smoothstep(2.15,2.88,p.y);
   if(p.y<.7)base*=.89;
   if(base.r>base.g*1.67 && p.y>.55)base*=.928+.108*sin(49.*p.x+3.*sin(p.y*5.1));
   if(p.y>2.9 && base.r>.32 && base.g<.19)base*=1.14;
   if(base.b>base.r*1.58&&p.y>1.)base*=.77+.55*smoothstep(.0,1.,fract(p.y*.704));
 }
 float edge=pow(max(0.,1.-dot(N,dir)),2.6);
 vec3 col=base*(vec3(.26,.27,.32)+vec3(.098,.122,.145)*sky+vec3(1.26,1.069,.819)*key+.094*max(-N.y,0.));
 col+=vec3(1.,.793,.42)*edge*(.019+.38*max(0.,dot(N,normalize(vec3(.49,.87,-.67)))));
 col+=.036*pow(max(0.,dot(N,normalize(dir+sun))),22.);
 if(kind==13.){
  float portrait=clamp(dot(dir,N),0.,1.);
  col=mix(col,base*vec3(1.23,1.17,1.12)*(.79+.21*portrait),.39);
  col+=vec3(.046,.028,.017)*pow(1.-portrait,2.)*sky;
 }
 if(kind==3.){
   col=mix(col,base,.68);
   if(c.r>.87)col=mix(vec3(.721,.863,.91),vec3(1.,.98,.893),smoothstep(-1.,.57,N.y));
 }else col*=mix(.70,1.,smoothstep(0.,.32,p.y));
 col=pow(col*(1.+.17*col)/(1.+.336*col),vec3(.4545));
 if(kind==9.){
   vec2 uv=p.xz;
   float wave=sin(uv.x*3.+sin(uv.y*4.)+breeze*1.8)+sin(uv.y*8.-breeze*2.+sin(uv.x*2.));
   float rip=length(uv-wake87.xy);
   float ring=abs(rip-wake87.z*1.71);
   float foam=(1.-smoothstep(.008,.066,ring))*(1.-smoothstep(.08,1.32,wake87.z))*wake87.w;
   float wind=sin(uv.x*15.+sin(uv.y*17.+breeze)+breeze*.83);
   float shore32=air87.w>2.5?abs(p.z-130.+wave*.24):abs(length((uv-vec2(-5.1,22.7))/vec2(4.57,3.65))-1.)*4.;
   float shine=smoothstep(1.89,2.7,wave+.8*wind);
   float fresnel=pow(1.-abs(dir.y),3.);
   float depth=air87.w>2.5?smoothstep(105.8,117.,p.z):1.-smoothstep(.52,1.,length((uv-vec2(-5.1,22.7))/vec2(4.57,3.65)));
   col=mix(vec3(.22,.77,.72),vec3(.039,.39,.54),depth)+.024*wave;
   col=mix(col,vec3(.8,.92,.98),.69*reflect451*fresnel);
   vec2 ripples=vec2(sin(uv.x*4.+wave+breeze),cos(uv.y*5.-breeze*1.26+wind));
   vec3 surface=normalize(vec3(.09*ripples.x,1.,.12*ripples.y));
   float trail=pow(max(0.,dot(reflect(-dir,surface),normalize(vec3(cos(air87.y),abs(sin(air87.y))+.08,-.46)))),36.);
   col+=vec3(1.,.84,.51)*trail*reflect451*(.35+.21*wind)*(1.-air87.z);
   float lace=1.-smoothstep(.008,.048,abs(depth-.155-.034*wave-.013*wind));
   col=mix(col,vec3(.67,.9,.81),.5*(1.-smoothstep(.0,1.45,shore32)));
   col+=vec3(.47,.51,.49)*(1.-smoothstep(.04,.29,shore32))*(.71+.27*wind);
   col+=vec3(.39,.52,.53)*lace*smoothstep(-.6,1.,ripples.x+ripples.y);
   col+=vec3(.76,.86,.83)*(.48*foam+.43*shine+.26*(1.-smoothstep(.01,.08,abs(depth+.022*wave-.09))));
 }
 if(air87.w>1.5&&air87.w<2.5&&p.y<.09&&kind==0.){
  float sunfleck=sin(p.x*3.1+.32*breeze+sin(p.z*3.))+cos(p.z*5.7+sin(p.x*3.+breeze*.5));
  col*=.88+.18*smoothstep(-.54,1.6,sunfleck);
 }
 if(air87.w>.5&&kind==0.&&p.y<.11&&N.y>.6){
  vec2 dp=p.xz-actor87.xz;
  vec2 l=p.xz-paws87.xy,r=p.xz-paws87.zw;
  float coverage=exp(-dot(dp,dp)*5.1)+.88*exp(-dot(l,l)*8.)+.88*exp(-dot(r,r)*8.);
  col*=1.-min(.38,coverage*.34);
 }
 bool market=marketLight>.5;
 float fog=1.-exp(-max(0.,length(p-eye)-(market?16.:6.))*(market?.018:.037));
 if(market)col=clamp(mix(vec3(dot(col,vec3(.21,.72,.07))),col,1.24)*1.06,0.,1.);
 if(kind==3.&&c.r>.87)fog=.14;
 fog=min(.98,fog+(1.-fog)*air87.z*.33*smoothstep(3.,27.,length(p-eye)));
 if(air87.w>1.5&&air87.w<2.5&&tint.r>.6){
  float beam=0.;
  for(int j=0;j<5;j++){
   vec3 ray=eye-dir*min(14.,distance(p,eye))*(.11+.19*float(j));
   vec2 lane=ray.xz+ray.y*vec2(.82,.29);
   beam+=smoothstep(1.47,1.98,sin(lane.x*1.7+sin(lane.y*.76)+air87.x*.12)+cos(lane.y*1.2));
  }
  col+=vec3(1.,.86,.48)*beam*.036*smoothstep(.7,7.,distance(p,eye))*(1.-air87.z);
 }
 if(kind==1.||kind==8.){
  float back=max(0.,dot(-dir,sun));
  float rim=smoothstep(.42,1.,back)*(.24+.76*edge);
  col+=vec3(.29,.21,.065)*rim*(1.-air87.z)*smoothstep(.1,.65,height);
 }
 if(season16>=0.){
  bool crown16=(kind==4.||kind==1.)&&height>1.6;
  if(crown16||kind==8.||(kind==12.&&c.g>c.r*1.15)){
   float leaf16=sin(p.x*2.1+sin(p.y*4.))+cos(p.z*1.6+p.y);
   if(season16==0.&&crown16)col=mix(col,vec3(1.,.69,.74),.48*smoothstep(.45,1.95,leaf16));
   if(season16==1.)col*=vec3(.91,1.075,.86);
   if(season16==2.)col=mix(col,vec3(.91+.07*leaf16,.41+.15*leaf16,.09)*(.69+.3*col.g),crown16?.75:.37);
   if(season16==3.)col=mix(col,vec3(.82,.91,.99),(kind==12.?.39:1.)*clamp(.64+.23*N.y+.1*leaf16,.25,.94));
  }
  if(season16==3.&&((kind==5.&&p.y>2.8)||kind==2.)&&N.y>.42)col=mix(col,vec3(.9,.94,.99),.82);
 }
 if(kind==1.&&height>1.55){
  float clusters=sin(p.x*6.+p.y*3.1)+cos(p.z*7.+p.y*5.)+.55*sin(dot(p,vec3(11.,14.,8.)));
  col*=.93+.083*clusters;
  if(c.g>c.r*.58){
   float rim452=smoothstep(.14,.94,dot(sun,-dir));
   col+=vec3(.14,.125,.021)*rim452*(.6+.4*N.y)*(1.-air87.z);
   col*=.95+.069*smoothstep(-.1,.76,N.y);
  }
 }
 float opacity=1.;
 if(clearView85.w>.5 && p.y>.12 && kind>=5. && kind<=7.){
  vec3 toActor=clearView85.xyz-eye;
  float len=max(.1,length(toActor)); vec3 dir85=toActor/len;
  float at=dot(p-eye,dir85);
  float side=length((p-eye)-dir85*at);
  // Projected width as a fraction of screen height, restricted to large scenery.
  float span=kind==6.?(p.y<2.6?1.:3.2):kind==5.?6.:2.5;
  float coverage=span/max(.1,at*.9);
  float weight=smoothstep(.34,.55,coverage)*(1.-smoothstep(.38,.97,side))*smoothstep(.54,1.08,len-at);
  if(at>0. && weight*.94>fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837)))))discard;
 }
 #ifdef TREE_FADE
 opacity=fade;
 #endif
 float glow=exp(-.42*dot(p.xz-vec2(10.,3.65),p.xz-vec2(10.,3.65)));
 vec3 warmth=vec3(.56,.39,.18)*glow*(1.-tint.r);
 if(kind==10.)col=mix(col,vec3(.83,.26,1.45),.43+.24*sin(breeze*4.+p.y*6.));
 if(kind==11.){
  float pulse=.96+.09*sin(breeze*2.7+p.x*1.8+p.z);
  gl_FragColor=vec4(mix(c.rgb*1.34,vec3(1.,.97,.74),.18)*pulse,opacity);return;
 }
 if(season16>=0.){
   col+=vec3(.17,.067,.012)*horizon32*key*(.32+.68*edge);
   if(kind==8.)col*=1.-.12*air87.z;
   if(air87.w>0.5&&p.y<.035&&kind==0.){
    float border=abs(p.x)-2.63+.24*sin(p.z*2.1)+.14*sin(p.z*5.1);
    if(air87.w<2.5)col*=mix(vec3(1.07,1.01,.92),air87.w>1.5?vec3(.69,.91,.73):vec3(.93,.85,.81),smoothstep(-.45,.33,border));
    else col*=1.-.25*smoothstep(126.7,130.,p.z+.34*sin(p.x*1.8));
    if(season16==3.)col=mix(col,vec3(.84,.9,.95),.52*smoothstep(.0,1.,border));
   }
 }
 gl_FragColor=vec4((tint+warmth+lampLight(p))*mix(col*light,vec3(.817,.919,.948),fog),opacity);
}`;
const mats=[0,1,2,3,4,5,6,7,8,9,10,11,12,13].map((n)=>{
 // Material kind is immutable. Compile out unrelated branches on common surfaces.
 const specialize=source=>[0,1,4,8].includes(n)?source.replace('uniform float kind;', 'const float kind='+(n===4?1:n)+'.0;'):source;
 const m=new B.ShaderMaterial('Orchard light '+n,scene,{vertexSource:specialize(vertex),fragmentSource:specialize(fragment)},{defines:n===4?['#define TREE_FADE']:[],needAlphaBlending:n===4,attributes:['position','normal','color',...(n===4?['treeOpacity']:[])],samplers:['lanternMap'],uniforms:['reflect451','season16','paws87','actor87','air87','wake87','clearView85','marketLight','nightLight','world','viewProjection','eye','kind','breeze','light','tint']});
 m.backFaceCulling=false;m.transparencyMode=n===4?2:0;
 // Only blend the closest surface. Otherwise overlapping leaves stack to opaque.
 m.needDepthPrePass=n===4;m.forceDepthWrite=true;m.setFloat('kind',n===4?1:n);return m;
});
const clear41=new B.Vector4();
scene.onBeforeRenderObservable.add(()=>{
 const breeze=performance.now()*.0016;
 if(player){
  const h=player.position;
  clear41.set(h.x,h.y+1,h.z,playing&&!indoors&&screen==='play'&&!fitting81&&player.isEnabled()?1:0)
 }
 for(const m of mats){
  m.setVector3('eye',camera.position);if(player)m.setVector4('clearView85',clear41);
  m.setFloat('marketLight',farm?.region?1:0);m.setFloat('breeze',breeze)
 }
});
async function get(key){
 const start=performance.now();
 if(!files[key])await script(key);
 const src='data:;base64,'+files[key]; delete files[key];
 const res=await B.SceneLoader.ImportMeshAsync('', '',src,scene,null,'.glb');
 let root=res.meshes[0];root.name=key+' root';
 const meshes=res.meshes.filter(m=>m.getTotalVertices()>0);
 const style=/Grass|Poppy|Marigold|Turnip/.test(key)?8:/Tree/.test(key)?4:/Boxwood|Turnip/.test(key)?1:key==="Cottage"?5:/Fence|Beds/.test(key)?2:key=='Vale'?3:0;
 for(const m of meshes){m.hasVertexAlpha=false;m.material=mats[style];m.isPickable=false;m.receiveShadows=false}
 const clips=res.animationGroups;
 clips.forEach(a=>a.stop());
 if(clips.length)clips[0].start(true);
 lib[key]={root,meshes,clips};
 stage.push({key,ms:Math.round(performance.now()-start),tri:meshes.reduce((s,m)=>s+m.getTotalIndices()/3,0),clips:clips.map(a=>a.name)});
 return lib[key]
}
async function batch(names,after){
 for(let i=0;i<names.length;i+=3){
  await Promise.all(names.slice(i,i+3).map(async k=>{await get(k);if(after)after(k)}));
  if(i+3<names.length)await new Promise(r=>requestAnimationFrame(r));
 }
}
function setPose(mesh,[x,y,z,yaw,scale]){
 mesh.position.set(x,y,z);mesh.rotationQuaternion=null;mesh.rotation.y=yaw;mesh.scaling.setAll(scale)
}
function niceError(e){console.error(e);if(!window.done)failure(e)}
window.addEventListener('unhandledrejection',e=>niceError(e.reason));
