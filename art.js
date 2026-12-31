/* Firstlight. Shared linear vertex-colour shader, compatible with Babylon instancing. */
const B=BABYLON,V=B.Vector3,canvas=document.querySelector('canvas'),by=id=>document.getElementById(id);
const started=performance.now(),engine=new B.Engine(canvas,true,{preserveDrawingBuffer:false,stencil:false,alpha:false,antialias:true},false);
const scene=new B.Scene(engine);scene.useRightHandedSystem=true;
// Camera drags use the canvas handlers in controls.js and proximity tests.
// No hover action in this world needs Babylon to pick a triangle on every move.
scene.skipPointerMovePicking=true;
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
 #ifdef TREE_FADE
 bind452.x+=canopy452*(tree452<.5?-.17:tree452<1.5?.19:.065);
 bind452.y+=canopy452*bind452.z*(tree452<.5?.12:tree452<1.5?-.05:-.16);
 #endif
 vec4 wp=finalWorld*vec4(bind452,1.);p=wp.xyz;
 #ifdef TREE_FADE
 if(position.y>1.45){
   float crown=smoothstep(1.45,4.9,position.y);
   float gust=sin(breeze*.91+p.z*.41+sin(p.x*.7))+.22*sin(breeze*2.8+p.y*2.3)+.155*sin(breeze*3.36+p.x*4.7+p.z*6.2);
   wp.xz+=vec2(.083,.031)*crown*gust*actor87.w;p=wp.xyz;
 }
#endif
 if(kind==8.||kind==12.){
   float tip=kind==12.?smoothstep(.16,1.7,position.y):smoothstep(.025,.32,position.y);
   vec2 v=p.xz-actor87.xz;
   vec2 bend=normalize(v+vec2(.001))*max(0.,.72-length(v))*.46;
   float swath=sin(p.x*.41+p.z*.87+breeze*1.28);
   bend+=vec2(.054,.018)*swath*swath*swath*actor87.w;
   float wave=sin(p.x*1.42+p.z*.57+breeze*1.7)+.43*sin(4.*p.z+breeze*2.4);
   wp.xz+=(kind==12.?.79:1.)*tip*(bend+vec2(.039,.016)*wave*actor87.w);p=wp.xyz;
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
 vec3 sun=normalize(vec3(cos(air87.y)*.86,.68+.34*sin(air87.y),.453));
 if(season16>=0.&&kind!=13.)sun=normalize(vec3(cos(air87.y),.58+.46*max(.0,sin(air87.y)),-.46));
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
     base*=mix(vec3(.47,.71,.72),vec3(1.19,1.16,.94),smoothstep(-.55,.66,N.y));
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
 if(season16>=0.&&kind!=13.){
  float sunlit=key*(1.-.8*air87.z);
  col+=base*(vec3(.112,.056,.001)*sunlit+vec3(-.028,.019,.096)*(1.-key)*sky);
  col+=vec3(.115,.067,.013)*edge*max(0.,dot(-dir,sun))*(1.-air87.z);
  col=mix(col,base*(.62+.56*sky)*vec3(.74,.88,1.04),air87.z*.29);
 }
 if(kind==12.){
  // The dark heart of the row holds the brighter husks and red fruit.
  float green53=smoothstep(.0,.13,c.g-c.r);
  float kernels53=sin(p.y*207.+p.x*15.)*sin((p.x+p.z)*169.);
  float ear53=smoothstep(.38,.62,c.g)*smoothstep(.15,.38,c.r-c.g);
  col*=.74+.34*smoothstep(.09,.55,p.y);
  col*=1.+ear53*.23*kernels53;
  col+=vec3(.088,.119,.009)*green53*sky*max(0.,dot(-dir,sun));
  col+=vec3(.077,.013,.006)*smoothstep(.32,.52,c.r-c.g);
 }
 if(kind==13.){
  float portrait=clamp(dot(dir,N),0.,1.);
  col=mix(col,base*vec3(1.23,1.17,1.12)*(.79+.21*portrait),.39);
  col+=vec3(.046,.028,.017)*pow(1.-portrait,2.)*sky;
 }
 if(kind==3.){
   if(c.r>.87)discard; // The continuous sky layer replaces the rigid strings of cloud beads.
   col=mix(col,base,.68);
   col*=.945+.056*sin(6.*p.x+sin(7.*p.z))+ .036*sin(10.*p.y);
 }else col*=mix(.70,1.,smoothstep(0.,.32,p.y));
 col=pow(max(vec3(0.),col)*(1.+.17*col)/(1.+.336*col),vec3(.4545));
 if(kind==9.){
   bool coast=air87.w>2.5;
   bool river=!coast&&p.x>32.;
   float t=actor87.w>0.?air87.x:0.;
   vec2 uv=p.xz;
   float channel=uv.x-41.-.45*sin((uv.y-3.32)*.72881);
   float bank=river?1.4-abs(channel):coast?p.z-130.:3.76*(1.-length((uv-vec2(-5.1,22.7))/vec2(4.6,3.68)));
   vec2 flow=uv-vec2(.05,river?.64:.085)*t;
   if(coast)flow+=vec2(.26*sin(uv.y*1.73+.31*t),.27*sin(uv.x*1.42+t*.23)+.18*cos(uv.x*2.5-uv.y*.81));
   float roll=sin(flow.y*4.+.84*sin(flow.x*2.2+t*.63)+t*.41);
   float chop=sin(flow.x*5.3+flow.y*2.+1.5*sin(flow.y*3.7-t*.51));
   float ripple=cos(flow.y*17.+2.1*sin(flow.x*4.6+t*.94)+roll*2.8);
   float wave=roll*.52+chop*.32+ripple*.16;
   float depth=smoothstep(-.2,river?1.51:coast?8.3:2.72,bank+.12*wave);
   vec3 shallow=coast?vec3(.29,.83,.79):vec3(.336,.77,.638);
   vec3 deep=river?vec3(.073,.473,.51):vec3(.047,.364,.55);
   col=mix(shallow,deep,depth)+.038*wave;
   float sunUp=smoothstep(-.16,.25,sin(air87.y));
   float dry=1.-air87.z*.78;
   if(reflect451>.0){
    vec3 surface=normalize(vec3(.065*chop+.038*roll,1.,.082*roll+.045*ripple));
    vec3 ray=reflect(-dir,surface);
    float fresnel=pow(1.-clamp(dot(dir,surface),0.,1.),3.);
    vec3 lightDir=normalize(vec3(cos(air87.y),sin(air87.y),-.46));
    vec3 sunMoon=mix(-lightDir,lightDir,sunUp);
    float align=max(0.,dot(ray,sunMoon));
    vec3 glow=mix(vec3(.57,.82,1.),vec3(1.,.76,.39),sunUp);
    vec3 mirror=mix(vec3(.79,.91,.96),vec3(.16,.61,.92),smoothstep(.015,.56,ray.y));
    if(reflect451>.7){
     vec2 skyUV=ray.xz/max(.18,ray.y+.18)*3.8+vec2(t*.043,0.);
     float wisps=sin(skyUV.x+sin(skyUV.y*2.1))+cos(skyUV.y+.42*sin(skyUV.x*3.));
     mirror=mix(mirror,vec3(.99,.96,.86),.63*smoothstep(.64,1.51,wisps));
     vec2 hit=uv+ray.xz*(2.6/max(.31,ray.y));
     float green=texture2D(crowns454,(hit+32.)*.0125).r;
     mirror=mix(mirror,vec3(.13,.42,.34),green*.83);
     float moonGlow=exp(-12.*(1.-align));
     mirror+=glow*.41*moonGlow;
    }
    if(coast)mirror*=vec3(.73,.9,.97);
    mirror*=mix(vec3(.21,.29,.51),vec3(1.),sunUp);
    col=mix(col,mirror,clamp((.15+.54*fresnel+.084*roll)*reflect451*dry,.0,.83));
    col+=glow*(.48*pow(align,32.)+.61*pow(align,148.))*reflect451*dry;
    col+=.32*reflect451*lampLight(vec3(uv.x,0.,uv.y)+vec3(ray.x,0.,ray.z)*2.);
   }
   float glint=smoothstep(.68,.95,.44*chop+.56*ripple)*smoothstep(.1,.8,roll);
   float curl=abs(bank-.17-.075*wave-.046*chop);
   float lace=(1.-smoothstep(.01,.067,curl))*smoothstep(-.43,.65,roll+.41*ripple);
   float caustic=1.-smoothstep(.005,.09,abs(roll+.6*chop+.16*ripple));
   col+=vec3(.45,.65,.57)*(.56*lace+.15*caustic*(1.-depth)*dry+.47*glint*dry);
   if(coast&&bank<6.){
    float run=bank+.21*sin(uv.x*2.1+t*.47)+.12*wave+.37*sin(uv.x*.49+.33*t);
    float swash=run+.65*sin(t*1.16+.41*sin(uv.x*.96));
    float edgeFoam=1.-smoothstep(.012,.135,abs(swash-.67));
    float breaker=1.-smoothstep(.028,.145,abs(sin(run*1.85+t*1.46+.19*chop)));
    float pockets=smoothstep(-.72,.54,.62*chop+.42*ripple+.51*sin(flow.x*3.2));
    float spume=.66*edgeFoam+.61*breaker*pockets+.21*(1.-smoothstep(.1,.86,swash));
    col=mix(col,vec3(.96,1.,.98),min(.91,spume)*(1.-smoothstep(2.,5.4,bank)));
   }
   float dist53=length(uv-wake87.xy);
   float rip=abs(dist53-wake87.z*1.71);
   float echo53=abs(dist53-wake87.z*1.16);
   float wet53=1.-smoothstep(.12,.89,abs(bank-.17+.085*chop));
   col=mix(col,vec3(.53,.77,.63)+wave*.085,.43*wet53);
   col+=vec3(.37,.64,.71)*(1.-smoothstep(.006,.042,echo53))*(1.-smoothstep(.1,1.33,wake87.z))*wake87.w;
   col+=vec3(.53,.77,.8)*(1.-smoothstep(.008,.066,rip))*(1.-smoothstep(.08,1.32,wake87.z))*wake87.w;
   if(sun454.w>.5){
    vec2 cell=uv*1.66+vec2(.18*sin(uv.y*3.),.13*cos(uv.x*4.));
    float seed=hash(floor(cell));
    float phase=fract(t*(.93+seed*.84)+seed*41.);
    float radius=length(fract(cell)-.5+.23*vec2(sin(seed*64.),cos(seed*23.)));
    float ring=1.-smoothstep(.007,.037,abs(radius-.26*phase));
    col+=vec3(.24,.37,.43)*ring*(1.-phase);
    col=mix(col,vec3(.42,.56,.64),.23);
   }
   col*=.73+.27*sunUp;
 }
 if(air87.w>1.5&&air87.w<2.5&&p.y<.09&&kind==0.){
  float sunfleck=sin(p.x*3.1+.32*breeze+sin(p.z*3.))+cos(p.z*5.7+sin(p.x*3.+breeze*.5));
  col*=.88+.18*smoothstep(-.54,1.6,sunfleck);
 }
 if(air87.w>.5&&kind==0.&&p.y<.16&&N.y>.6){
  vec2 dp=p.xz-actor87.xz;
  vec2 l=p.xz-paws87.xy,r=p.xz-paws87.zw;
  float coverage=exp(-dot(dp,dp)*5.1)+.88*exp(-dot(l,l)*8.)+.88*exp(-dot(r,r)*8.);
  vec2 cast53=dp+vec2(.62*cos(air87.y),-.27);
  coverage+=.73*exp(-dot(cast53,cast53)*6.)*(1.-air87.z);
  col*=1.-min(.48,coverage*.39);
  if(air87.w>2.5){
   float surf53=smoothstep(128.3,130.,p.z+.18*sin(p.x*3.+air87.x));
   col=mix(col,vec3(.43,.56,.52)+.09*sin(p.z*21.+p.x),.42*surf53);
  }
  col*=1.-.16*sun454.w;
 }
 bool market=marketLight>.5;
 float fog=1.-exp(-max(0.,length(p-eye)-(market?16.:8.))*(market?.018:.025));
 if(market)col=clamp(mix(vec3(dot(col,vec3(.21,.72,.07))),col,1.24)*1.06,0.,1.);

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
 if(kind!=3.&&kind!=9.&&kind!=13.&&p.y<4.3)col*=field454(p);
 gl_FragColor=vec4((tint+warmth+lampLight(p))*mix(col*light,mist454(-dir,air87.z),fog),opacity);
}`;
const mats=[0,1,2,3,4,5,6,7,8,9,10,11,12,13].map((n)=>{
 // Material kind is immutable. Compile out unrelated branches on common surfaces.
 const specialize=source=>[0,1,4,8,13].includes(n)?source.replace('uniform float kind;', 'const float kind='+(n===4?1:n)+'.0;'):source;
 const m=new B.ShaderMaterial('Orchard light '+n,scene,{vertexSource:specialize(vertex),fragmentSource:specialize(fragment)},{defines:n===4?['#define TREE_FADE']:[],needAlphaBlending:n===4,attributes:['position','normal','color',...(n===4?['treeOpacity']:[])],samplers:['lanternMap','crowns454'],uniforms:['sun454','reflect451','season16','paws87','actor87','air87','wake87','clearView85','marketLight','nightLight','world','viewProjection','eye','kind','breeze','light','tint']});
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
