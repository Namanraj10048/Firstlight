let skyLight;
async function meadow(){
 await script('meadow');
 const tex=await new Promise((resolve,reject)=>{const t=new B.Texture(window.meadow,scene,false,false,B.Texture.TRILINEAR_SAMPLINGMODE,()=>resolve(t),(_,e)=>reject(e))});delete window.meadow;
 const ground=B.MeshBuilder.CreateGround('Meadow',{width:148,height:148},scene);
 terrain=new B.ShaderMaterial('Field light',scene,{
 vertexSource:`precision highp float;attribute vec3 position;uniform mat4 worldViewProjection;varying vec3 p;void main(){p=position;gl_Position=worldViewProjection*vec4(position,1.);}`,
 fragmentSource:`precision highp float;
 ${lanternShader}
 varying vec3 p;uniform sampler2D field;uniform vec3 eye;uniform vec3 hero; uniform float season16;uniform vec3 homes31;uniform vec4 season87;uniform vec4 paws87;uniform float contact451;uniform float shadowWeight; uniform float light;uniform vec3 tint;
 // Broad colour washes and fine broken strokes in world space.
 float grain451(vec2 v){
  vec3 h=fract(vec3(v.xyx)*vec3(.1031,.103,.0973));
  h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);
 }
 float paint451(vec2 v){
  vec2 a=floor(v),b=fract(v);b=b*b*(3.-2.*b);
  return mix(mix(grain451(a),grain451(a+vec2(1.,0.)),b.x),
    mix(grain451(a+vec2(0.,1.)),grain451(a+1.),b.x),b.y);
 }
 float shadow(vec2 p,vec2 center,vec2 size){vec2 a=(p-center)/size;return exp(-dot(a,a));}
 float footprint(vec2 p,vec2 point,float w){
 vec2 s=p-point;
 vec2 q=vec2(.85*s.x-.53*s.y,.53*s.x+.85*s.y);
 return .40*shadow(q,vec2(.65,.0)*w,vec2(.82,.272)*w)+.64*shadow(q,vec2(0.),vec2(.34,.24)*w);
 }
 void main(){
 vec2 u=p.xz;
 vec3 g=texture2D(field,u/60.+.5).rgb;
 g=mix(g,vec3(.548,.698,.307),smoothstep(24.,30.,max(abs(u.x),abs(u.y))));
 float ao=footprint(u,hero.xz,1.)+footprint(u,vec2(1.36,-.68),.93)+footprint(u,vec2(2.414,1.81),.44)
 +.54*shadow(u,vec2(5.324,-2.32),vec2(.94,.708))+.33*shadow(u,vec2(5.82,-2.81),vec2(.9,.788));
 vec2 d=u-vec2(5.324,-2.32);
 vec2 feet=abs(vec2(dot(d,vec2(.669,.743)),dot(d,vec2(-.743,.669)))-vec2(0.,-.055))-vec2(.285,.51);
 ao+=.61*exp(-dot(feet,feet)*27.);
 vec2 plan=u*.5;
 float lane=length(vec2(max(0.,abs(plan.x-.3)-10.4),plan.y-5.12+.14*sin(u.x*1.3)));
 float plaza=length((plan-vec2(9.92,4.74))*vec2(.87,1.));
 float path=min(lane-.75,plaza-2.8)+.051*sin(u.x*8.+sin(u.y*19.));
 float bend=length(vec2(max(0.,abs(plan.x-15.)-4.1),plan.y-5.32+.13*sin(2.*u.x)));
 path=min(path,length(vec2(u.x-1.+.25*sin(u.y),max(0.,abs(u.y-19.)-8.5)))-.91);
 path=min(path,length(vec2(max(0.,abs(u.x-5.)-12.),u.y-27.42))-.76);
 path=min(path,bend-.87+.04*sin(9.*u.x));
 float trail31=length(vec2(u.x-18.+.22*sin(u.y*1.3),max(0.,abs(u.y-16.)-4.15)))-.77;
 path=min(path,trail31);
 float fleck31=sin(u.x*12.+sin(u.y*17.))*cos(u.y*13.+sin(u.x*23.));
 float wash451=paint451(u*1.18),brush451=paint451(u*vec2(7.,11.)+wash451);
 path+=.25*(wash451-.5)+.16*(brush451-.5)+.085*fleck31+.038*sin(u.y*34.+cos(u.x*42.));
 g=mix(g,texture2D(field,vec2(.5+sin(u.x*2.+u.y*.5)*.008,.53+fract(.21*u.x+.17*u.y)*.085)).rgb*.42+vec3(.49,.398,.245)+.023*sin(u.x*6.+sin(u.y*3.)+sin(u.x*11.))+.024*fract(sin(dot(floor(u*65.),vec2(12.99,78.23)))*4545.),1.-smoothstep(-.25,.35,path));
 ao+=footprint(u,vec2(-5.44,-1.74),1.)+.6*shadow(u,vec2(20.,6.08),vec2(1.9,1.17));
 float canopy=shadow(u,vec2(-9.72,-3.048),vec2(2.23,1.73))+shadow(u,vec2(10.3,-4.22),vec2(2.,1.86));
 g*=1.-.56*shadowWeight*canopy*(.74+.26*sin(u.x*12.+sin(14.*u.y))*cos(8.*u.y));
 float time=season87.x;
 vec2 shadowDir=season87.yz;
 ao+=.62*shadow(u,paws87.xy,vec2(.33,.38))+.62*shadow(u,paws87.zw,vec2(.33,.38));
 vec2 sunAxis=normalize(shadowDir);
 vec2 v=u-hero.xz;
 vec2 q=vec2(dot(v,sunAxis),dot(v,vec2(-sunAxis.y,sunAxis.x)));
 float reach=length(shadowDir);
 float cast451=.78*shadow(q,vec2(.59*reach,0.),vec2(.56*reach,.21));
 cast451+=.61*shadow(q,vec2(1.13*reach,0.),vec2(.21,.19));
 float breeze=.5+.5*sin(u.x*.45+u.y*.24+time*.31+sin(u.y*.37-time*.15));
 float dapple=sin(u.x*6.+sin(u.y*5.+time))+sin(u.y*7.3+time*.7);
 float rim451=smoothstep(-.03,.065,g.g-g.r);
 float soft451=rim451*(1.-rim451)*4.;
 float moss451=smoothstep(.37,.68,.62*wash451+.38*brush451);
 float wear451=shadow(u,vec2(-4.14,-8.48),vec2(.99,1.6))+shadow(u,vec2(1.,10.),vec2(1.07,1.8));
 g=mix(g,mix(vec3(.82,.632,.36),vec3(.48,.688,.161),moss451),soft451*.54);
 g=mix(g,vec3(.82,.634,.39),.39*wear451);
 vec2 flecks451=u*vec2(21.,29.)+wash451;
 float grit451=grain451(floor(flecks451));
 float stones451=smoothstep(.877,.996,grit451)*(1.-smoothstep(.14,.42,length(fract(flecks451)-.5)));
 g*=1.+.16*(wash451-.5)+.105*(brush451-.5);
 g+=vec3(.078,.061,.036)*stones451*(1.-rim451)*(1.-smoothstep(4.,13.,distance(eye.xz,u)));
 g+=vec3(-.065,.028,-.046)*moss451*rim451;
 // A worn pair of wheel tracks separated by a ragged grassy crown.
 float centre53=u.x+.14*sin(1.4*u.y)+.084*(wash451-.5);
 float main53=1.-smoothstep(1.91,3.02,abs(centre53));
 main53*=smoothstep(-1.7,1.44,u.y)*(1.-smoothstep(7.8,10.1,u.y));
 float wagon53=abs(abs(centre53)-1.04);
 float lane53=abs(abs(u.y-10.26+.18*sin(.89*u.x))-.62);
 float tracks53=mix(lane53,wagon53,main53);
 float route53=max(main53,(1.-smoothstep(1.23,1.87,abs(u.y-10.26)))*(1.-smoothstep(17.,19.,abs(u.x))));
 float earth53=smoothstep(-.03,.08,g.r-g.g);
 float gap53=smoothstep(.39,.89,wagon53+.35*(wash451-.5)+.19*(brush451-.5));
 vec3 earthTone53=mix(vec3(.83,.856,.888),vec3(1.01,.992,.947),wash451);
 g*=mix(vec3(1.),earthTone53,earth53);
 g*=1.-.105*(1.-smoothstep(.024,.23,tracks53))*route53*earth53;
 g=mix(g,vec3(.494,.638,.185)*(.72+.41*moss451),gap53*main53*(.25+.57*moss451));
 vec2 bed53=abs(vec2(abs(u.x)-6.15,u.y-4.68))-vec2(2.31,3.24);
 float edge53=max(bed53.x,bed53.y);
 float bank53=1.-smoothstep(-.14,.55,edge53+.16*(brush451-.5));
 g=mix(g,g*vec3(.66,.56,.6),bank53);
 ao+=.68*(1.-smoothstep(-.05,.23,edge53));
 float wild31=smoothstep(.0,.35,path)*smoothstep(.01,.23,g.g-g.r+.05);
 g*=mix(vec3(1.,.96,.88),vec3(.82,.97,.77),wild31);
 g*=.975+.036*fleck31+.034*sin(u.x*3.2+cos(3.*u.y))*sin(u.y*2.8+.81*u.x);
 ao+=homes31.x*.90*shadow(u,vec2(18.3,21.),vec2(1.78,1.55))
    +homes31.y*.83*shadow(u,vec2(14.3,24.),vec2(1.78,1.55))
    +homes31.z*.76*shadow(u,vec2(10.3,19.),vec2(1.33,1.14));
 ao+=.6*shadow(u,vec2(3.25,13.48),vec2(5.1,1.12));
 g*=vec3(.99,1.034,.97)*(.95+.07*breeze+.044*dapple*canopy);
 g=mix(g,g*vec3(.74,.81,.87)+vec3(.038,.054,.072)*breeze,season87.w);
 float edge14=1.-smoothstep(.08,.48,abs(path));
 float grain14=sin(u.x*18.+sin(u.y*12.))*cos(u.y*21.+sin(u.x*7.));
 g+=vec3(.048,.038,.009)*grain14*edge14;
 float bank14=sin(u.x*.46+time*.096+sin(u.y*.56))+cos(u.y*.82+time*.13);
 g*=1.-.052*smoothstep(.72,1.94,bank14);
 if(season87.w>.1){
   float pool14=sin(u.x*3.7+sin(u.y*4.))+cos(u.y*5.2+sin(u.x*2.));
   float wet14=smoothstep(.87,1.38,pool14+.11*grain14)*(1.-smoothstep(-.2,.16,path));
   float sky14=pow(1.-abs(normalize(eye-p).y),2.);
   vec2 drop53=u*1.87;
   float t53=fract(time*1.32+grain451(floor(drop53)));
   float ring14=(1.-smoothstep(.014,.055,abs(length(fract(drop53)-.5)-.45*t53)))*(1.-t53)*3.;
   g=mix(g,vec3(.44,.61,.68)+.18*sky14+.034*ring14,wet14*.57*season87.w);
 }
 if(season16==1.)g*=vec3(1.1,1.02,.87);
 if(season16==2.)g=mix(g,g*vec3(1.43,.96,.71),smoothstep(-.16,.36,path));
 if(season16==3.){
  float snow=smoothstep(-.19,.14,path+.075*grain14);
  g=mix(g*vec3(.9,.89,.98),vec3(.87,.931,.988)+.025*dapple+.025*grain14,.22+.74*snow);
 }
 g*=1.-.38*shadowWeight*shadow(u,hero.xz+shadowDir*.32,vec2(.37,.28));
 g*=1.-.28*contact451*shadow(u,hero.xz,vec2(.28,.19));
 g*=1.-.34*shadowWeight*shadow(u,vec2(1.65,-.9),vec2(.48,.26));
 g*=light-min(max(contact451,shadowWeight),contact451*ao+shadowWeight*cast451)*vec3(.703,.615,.35);
 g*=field454(p)*mix(vec3(1.025,1.,.97),vec3(.91,.963,1.055),season87.w);
 vec3 glow=vec3(.51,.33,.13)*(1.-tint.r)*shadow(u,vec2(20.,6.98),vec2(2.4,1.97));
 gl_FragColor=vec4((tint+glow+lampLight(p))*mix(g,mist454(normalize(p-eye),season87.w),1.-exp(-(.03+.013*season87.w)*max(0.,length(p-eye)-9.))),1.);
 }`},{attributes:['position'],uniforms:['sun454','nightLight','worldViewProjection','eye','hero','homes31','season16','season87','paws87','contact451','shadowWeight','light','tint'],samplers:['field','lanternMap','crowns454']});
 terrain.backFaceCulling=false;terrain.setTexture('field',tex);ground.material=terrain;
 const sky=B.MeshBuilder.CreateSphere('Spring sky',{diameter:198,segments:10},scene);
 const skyMat=new B.ShaderMaterial('Blue hour',scene,{
 vertexSource:`precision highp float;attribute vec3 position;uniform mat4 worldViewProjection;varying vec3 d;void main(){d=position;gl_Position=worldViewProjection*vec4(position,1.);}`,
 fragmentSource:`precision highp float;varying vec3 d;uniform vec3 tint;uniform float shower16;uniform float gold;uniform vec4 air87;
 float cloudHash(vec2 p){return fract(sin(dot(p,vec2(17.13,63.79)))*43758.54);}
 float clouds(vec2 p){
  vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(cloudHash(a),cloudHash(a+vec2(1.,0.)),f.x),mix(cloudHash(a+vec2(0.,1.)),cloudHash(a+1.),f.x),f.y);
 }
 void main(){vec3 n=normalize(d);
 vec3 c=mix(vec3(.79,.946,.98),vec3(.09,.63,.97),smoothstep(-.09,.411,n.y));
 c+=vec3(.24,.156,.04)*pow(max(dot(n,normalize(vec3(cos(air87.y),max(.1,sin(air87.y)),-.46))),0.),8.);
 c=mix(c*tint*tint,vec3(1.,.58,.32),gold*.83*(1.-smoothstep(.0,.4,n.y)));
 float night=1.-smoothstep(.48,.88,tint.r);
 vec3 solar=normalize(vec3(cos(air87.y),sin(air87.y),-.46));
 float r=distance(n,solar);
 c=mix(c,vec3(.035,.068,.19)+vec3(.14,.16,.21)*(1.-smoothstep(.0,.38,n.y)),night);
 vec2 star=n.xz/max(.15,n.y+.28)*122.;
 float seed=cloudHash(floor(star));
 c+=night*step(.989,seed)*(1.-smoothstep(.015,.16,length(fract(star)-.5)))*(.68+.31*sin(air87.x*2.+seed*1435.));
 c+=vec3(1.,.76,.42)*(exp(-r*10.)*.67+1.-smoothstep(.036,.04,r));
 float moon=distance(n,-solar);
 c+=vec3(.84,.88,1.)*night*(.25*exp(-moon*9.)+1.-smoothstep(.029,.032,moon));
 vec2 uv=n.xz/(max(.08,n.y)+.17)*1.6+vec2(air87.x*.016,0.);
 float v=.61*clouds(uv)+.26*clouds(uv*2.37)+.13*clouds(uv*5.1);
 float amount=smoothstep(.475,.625,v+.044*clouds(uv*9.1)+.18*air87.z)*smoothstep(.008,.17,n.y);
 vec3 wool=mix(vec3(.84,.88,.95),vec3(1.,.99,.91),smoothstep(.55,.74,v))*tint;
 c=mix(c,wool*(1.-.64*night)*(.94+.085*smoothstep(.45,.8,v)),amount*.88);
 float rim14=4.*amount*(1.-amount);
 c+=vec3(.062,.047,.017)*rim14*(1.-night);
 c+=vec3(1.,.63,.28)*rim14*exp(-r*2.6)*.49*(1.-night);
 c+=vec3(.3,.134,.044)*gold*exp(-abs(n.y)*6.);
 c=mix(c,vec3(.56,.63,.7)*tint,air87.z*.47);
 if(shower16>.5){
  float arc16=length(vec2(n.x,n.y+.16))-.65;
  c+=vec3(.13,.11,.15)*(.5+.5*cos(arc16*76.+vec3(0.,2.,4.)))*(1.-smoothstep(.008,.067,abs(arc16)))*smoothstep(.02,.12,n.y);
 }
 gl_FragColor=vec4(c,1.);}`},{attributes:['position'],uniforms:['worldViewProjection','tint','gold','shower16','air87']});
 skyLight=skyMat;
 skyMat.backFaceCulling=false;sky.material=skyMat;
}
function instances(key,list){
 let m=lib[key].meshes[0];
 m.setEnabled(list.length!==0);if(!list.length)return;
 const data=new Float32Array(list.length*16);
 list.forEach(([x,y,z,yaw,k],i)=>B.Matrix.Compose(new V(k,k,k),B.Quaternion.RotationYawPitchRoll(yaw,0,0),new V(x,y,z)).copyToArray(data,i*16));
 m.thinInstanceSetBuffer('matrix',data,16,true);m.thinInstanceRefreshBoundingInfo()
}
// Build a small local-space occupancy grid once from the actual bark and
// foliage. A trunk passing beside the player should not dim the whole crown.
const treeStates=new Map(),treeBuffers=new Map();
let treeGrid,cache='',treeTime=0;
function makeTreeGrid(type){
 const mesh=lib.OrchardTree.meshes[0],v=Float32Array.from(mesh.getVerticesData('position')),idx=mesh.getIndices();
 for(let i=0;i<v.length;i+=3){
  const [sx,sy,sz]=treeScale452(type,v[i+1]);const a=clamp((v[i+1]-1.38)*.48,0,1),t=a*a*(3-2*a);
  v[i]=v[i]*sx+t*[-.17,.19,.065][type];v[i+2]*=sz;
  v[i+1]=v[i+1]*sy+t*v[i+2]*[.12,-.05,-.16][type]
 }
 const grid=new Uint8Array(48*48*56);
 for(let i=0;i<idx.length;i+=3){
  const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3;
  const x=v[a],y=v[a+1],z=v[a+2];
  const dx=v[b]-x,dy=v[b+1]-y,dz=v[b+2]-z;
  const ex=v[c]-x,ey=v[c+1]-y,ez=v[c+2]-z;
  const n=Math.max(1,Math.ceil(10*Math.max(Math.hypot(dx,dy,dz),Math.hypot(ex,ey,ez))));
  for(let j=0;j<=n;j++)for(let k=0;k<=n-j;k++){
   const u=j/n,w=k/n;
   grid[gridCell(x+dx*u+ex*w,y+dy*u+ey*w,z+dz*u+ez*w)]=1
  }
 }
 return grid
}
function gridCell(x,y,z){
 const a=Math.floor(x*8)+24,b=Math.floor(y*8)+3,c=Math.floor(z*8)+24;
 return a<0||a>=48||c<0||c>=48||b<0||b>=56?-1:a+48*(c+48*b)
}
function blocksPlayer(t,eye,hero){
 const [x,y,z,angle,k]=t,dx=hero.x-eye.x,dz=hero.z-eye.z;
 const f=clamp(((x-eye.x)*dx+(z-eye.z)*dz)/Math.max(.001,dx*dx+dz*dz),0,1);
 if(Math.hypot(x-eye.x-f*dx,z-eye.z-f*dz)>3*k+.45)return false;
 const grid452=treeGrid[treeType452(x,z)];
 const cos=Math.cos(angle)/k,sin=Math.sin(angle)/k;
 const steps=Math.ceil((Math.hypot(dx,dz,eye.y)+2)*13/k);
 const inv=1/Math.max(.01,Math.hypot(dx,dz));
 let mask=0,count=0;
 for(let i=0;i<=steps;i++){
  const u=i/steps,rx=eye.x+u*dx-x,rz=eye.z+u*dz-z;
  for(let col=0;col<5;col++){
   const side=(col-2)*(.23+.095/inv);
   const X=rx+side*u*dz*inv,Z=rz-side*u*dx*inv;
   const localX=X*cos-Z*sin,localZ=X*sin+Z*cos;
   if(Math.abs(localX)>3||Math.abs(localZ)>3)continue;
   const low=(eye.y*(1-u)+.14*u-y)/k,high=low+1.66*u/k;
   for(let row=0;row<5;row++){
    const bit=1<<(col*5+row);if(mask&bit)continue;
    const h=(eye.y+(1+hero.y-eye.y+(row-2)*(.23+.075/inv))*u-y)/k;
    if(grid452[gridCell(localX,h,localZ)]){mask|=bit;count++;if((count>=8&&(mask&14336))||(mask&12288)===12288&&count>=5)return true}
   }
  }
 }
 return false
}
// Cache the transforms and staging arrays. Replace the GPU bindings only
// when the visible list changes. Updating a matrix buffer still in use by
// the driver caused irregular frame delivery on Intel HD 520.
const matrices51=new Map();
function treeBatch(name,list,refresh){
 const mesh=lib[name].meshes[0];
 if(refresh){
  mesh.setEnabled(list.length!==0);
  if(!list.length){mesh.thinInstanceCount=0;return false}
  const capacity=planting.OrchardTree.length+planting.DistantTree.length;
  let data=matrices51.get(name);
  if(!data||data.length<list.length*16){
   data=new Float32Array(capacity*16);
   matrices51.set(name,data);
   treeBuffers.set(name,new Float32Array(capacity))
  }
  for(let i=0;i<list.length;i++){
   const t=list[i],state=treeStates.get(t);
   if(!state.transform){
    const [x,y,z,yaw,k]=t;
    state.transform=B.Matrix.Compose(new V(k,k,k),B.Quaternion.RotationYawPitchRoll(yaw,0,0),new V(x,y,z))
   }
   state.transform.copyToArray(data,i*16)
  }
  mesh.thinInstanceSetBuffer('matrix',data.subarray(0,list.length*16),16,true);
  mesh.thinInstanceRefreshBoundingInfo();
  mesh.thinInstanceSetBuffer('treeOpacity',treeBuffers.get(name).subarray(0,list.length),1,false)
 }
 if(!list.length)return false;
 const values=treeBuffers.get(name);
 let dirty=refresh,fading=false;
 for(let i=0;i<list.length;i++){
  const alpha=Math.fround(treeStates.get(list[i]).alpha);
  if(alpha!==1)fading=true;
  if(values[i]!==alpha){values[i]=alpha;dirty=true}
 }
 if(dirty)mesh.thinInstanceBufferUpdated('treeOpacity');
 return fading
}
function trees(force){
 const near=[],far=[],p=camera.position,now=performance.now();
 if(!treeGrid)treeGrid=[0,1,2].map(makeTreeGrid);
 const dt=Math.min(.075,(now-treeTime)/1000);treeTime=now;
 const cut=[7,12,21][level];
 const forward=camera.getForwardRay().direction;
 const edge=Math.cos(Math.atan(Math.tan(camera.fov*.5)*engine.getAspectRatio(camera))+.22);
 let key='';
 for(const t of [...planting.OrchardTree,...planting.DistantTree]){
  const d=Math.hypot(t[0]-p.x,t[2]-p.z);
  let state=treeStates.get(t);
  if(!state){state={alpha:1,last:-1000};treeStates.set(t,state)}
  if(force)state.transform=null;
  // Keep the entire nearby canopy. Cull only distant crowns outside a padded horizontal frustum.
  const axial=(t[0]-p.x)*forward.x+(t[2]-p.z)*forward.z;
  if(d>10&&Math.abs(forward.y)<.68&&axial+5*t[4]<edge*d*.81){
   state.alpha=1;state.last=-1000;key+='-';continue
  }
  if(playing&&player&&blocksPlayer(t,p,player.position))state.last=now;
  // Hold briefly between adjacent leaves. All surfaces share one opacity.
  const target=playing&&now-state.last<150?.18:1;
  state.alpha+=(target-state.alpha)*(1-Math.exp(-dt*(target<state.alpha?18:6)));
  if(Math.abs(state.alpha-target)<.002)state.alpha=target;
  const side=d<cut?'N':'F';
  (side==='N'?near:far).push(t);key+=side
 }
 const refresh=force||cache!==key;
 const fadeNear=treeBatch('OrchardTree',near,refresh);
 const fadeFar=treeBatch('DistantTree',far,refresh);
 // With alpha exactly one, depth writes already resolve the closest leaf.
 // Restore the prepass before either batch begins a whole-tree fade.
 mats[4].needDepthPrePass=fadeNear||fadeFar;
 cache=key;lastLOD=[near.length,far.length]
}
let foliageLevel=-1;
function quality(){
 level=prefs.grass451;
 size451();layer451();
 if(!lib.Grass||!lib.OrchardTree||!lib.Poppy||!lib.Marigold||!lib.DistantTree||!lib.Boxwood)return;
 terrain.setFloat('shadowWeight',[0,.31,.5,.72][prefs.shadows]);
 terrain.setFloat('contact451',[0,.28,.5,.69][prefs.ao451]);
 for(const m of mats)m.setFloat('reflect451',[0,.5,1,1.32][prefs.reflect451]);
 terrain.setFloat('light',prefs.light/100);
 for(const m of mats)m.setFloat('light',prefs.light/100);
 // Display sliders and resizing do not change the foliage instance lists.
 if(foliageLevel===level)return;
 foliageLevel=level;
 for(const k of ['Marigold','Grass','Boxwood','Poppy']){
  const frac=k=='Boxwood'?[.68,1,1][level]:[.32,.78,1][level];
  instances(k,planting[k].filter((_,i)=>i*73%101<frac*101))
 }
 trees(true)
}
function attach(k){
 let l=planting[k];if(l.length===1)setPose(lib[k].root,l[0]);else instances(k,l);
 if(k==='Beds')lib.Beds.root.scaling.set(mapScale,1,mapScale);
 loadProgress(8+Math.floor(84*Object.keys(lib).length/17));
}
let standing9;
function walk(m){
 if(mode===m)return;
 const clips=lib.Newcomer.clips;
 if(!mode)standing9=clips.flatMap(c=>c.targetedAnimations.flatMap(({target:t,animation})=>{
  const k=animation.targetProperty;
  return t[k]?.clone?[[t,k,t[k].clone()]]:[]
 }));
 transition87(clips[mode]);clips[mode].stop();
 // Detach from the clip's cached key values before blending back to rest.
 for(const [t,k,v] of standing9||[])t[k]=v.clone();
 mode=m;clips[m].start(true);clips[m].speedRatio=m?1.3125:1;
 if(!m)blend87=null
}
