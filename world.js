let skyLight;
async function meadow(){
 await script('meadow');
 const tex=await new Promise((resolve,reject)=>{const t=new B.Texture(window.meadow,scene,false,false,B.Texture.TRILINEAR_SAMPLINGMODE,()=>resolve(t),(_,e)=>reject(e))});delete window.meadow;
 const ground=B.MeshBuilder.CreateGround('Meadow',{width:90,height:90},scene);
 terrain=new B.ShaderMaterial('Field light',scene,{
 vertexSource:`precision highp float;attribute vec3 position;uniform mat4 worldViewProjection;varying vec3 p;void main(){p=position;gl_Position=worldViewProjection*vec4(position,1.);}`,
 fragmentSource:`precision highp float;
 varying vec3 p;uniform sampler2D field;uniform vec3 eye;uniform vec3 hero; uniform float shadowWeight; uniform float light;uniform vec3 tint;
 float shadow(vec2 p,vec2 center,vec2 size){vec2 a=(p-center)/size;return exp(-dot(a,a));}
 float footprint(vec2 p,vec2 point,float w){
 vec2 s=p-point;
 vec2 q=vec2(.85*s.x-.53*s.y,.53*s.x+.85*s.y);
 return .40*shadow(q,vec2(.65,.0)*w,vec2(.82,.272)*w)+.64*shadow(q,vec2(0.),vec2(.34,.24)*w);
 }
 void main(){
 vec2 u=p.xz;
 vec3 g=texture2D(field,u/30.+.5).rgb;
 g=mix(g,vec3(.548,.698,.307),smoothstep(12.,15.,max(abs(u.x),abs(u.y))));
 float ao=footprint(u,hero.xz,1.)+footprint(u,vec2(.68,-.34),.93)+footprint(u,vec2(1.207,.905),.44)
 +.54*shadow(u,vec2(2.662,-1.16),vec2(.94,.708))+.33*shadow(u,vec2(3.16,-1.65),vec2(.9,.788));
 vec2 d=u-vec2(2.662,-1.16);
 vec2 feet=abs(vec2(dot(d,vec2(.669,.743)),dot(d,vec2(-.743,.669)))-vec2(0.,-.055))-vec2(.285,.51);
 ao+=.61*exp(-dot(feet,feet)*27.);
 float canopy=shadow(u,vec2(-3.78,-2.),vec2(2.23,1.73))+shadow(u,vec2(5.,-2.9),vec2(2.,1.86));
 g*=1.-.28*canopy*(.74+.26*sin(u.x*12.+sin(14.*u.y))*cos(8.*u.y));
 g*=vec3(.99,1.034,.97);
 g*=1.-.21*shadow(u,hero.xz+vec2(.37,-.28),vec2(.47,.29));
 g*=1.-.17*shadow(u,vec2(.97,-.56),vec2(.48,.26));
 g*=light-shadowWeight*min(1.,ao)*vec3(.703,.615,.35);
 gl_FragColor=vec4(tint*mix(g,vec3(.837,.919,.898),1.-exp(-.05*max(0.,length(p-eye)-8.))),1.);
 }`},{attributes:['position'],uniforms:['worldViewProjection','eye','hero','shadowWeight','light','tint'],samplers:['field']});
 terrain.backFaceCulling=false;terrain.setTexture('field',tex);ground.material=terrain;
 const sky=B.MeshBuilder.CreateSphere('Spring sky',{diameter:198,segments:10},scene);
 const skyMat=new B.ShaderMaterial('Blue hour',scene,{
 vertexSource:`precision highp float;attribute vec3 position;uniform mat4 worldViewProjection;varying vec3 d;void main(){d=position;gl_Position=worldViewProjection*vec4(position,1.);}`,
 fragmentSource:`precision highp float;varying vec3 d;uniform vec3 tint;uniform float gold;
 void main(){vec3 n=normalize(d);
 vec3 c=mix(vec3(.998,.942,.742),vec3(.248,.694,.949),smoothstep(-.09,.411,n.y));
 c+=vec3(.24,.156,.04)*pow(max(dot(n,normalize(vec3(-.58,.44,-1.))),0.),8.);
 c=mix(c*tint*tint,vec3(1.,.58,.32),gold*.83*(1.-smoothstep(.0,.4,n.y)));
 gl_FragColor=vec4(c,1.);}`},{attributes:['position'],uniforms:['worldViewProjection','tint','gold']});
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
let cache='';
// Intersect a padded camera-to-subject segment with each vertical tree band.
// Include both endpoints, even when the camera is just inside a crown.
const hiddenTrees=new Set();
function inSightline(t,eye,x,z,height,width){
 const [tx,ty,tz,,scale]=t,dx=x-eye.x,dz=z-eye.z;
 const u=((tx-eye.x)*dx+(tz-eye.z)*dz)/Math.max(.0001,dx*dx+dz*dz);
 const margin=hiddenTrees.has(t)?.24:.06;
 function overlaps(bottom,top,radius){
  let lo=0,hi=1;
  const floor=ty+bottom*scale-margin,roof=ty+top*scale+margin;
  if(eye.y<floor)lo=(floor-eye.y)/Math.max(.0001,height-eye.y);
  else if(height<floor)hi=(eye.y-floor)/(eye.y-height);
  if(eye.y>roof)lo=Math.max(lo,(eye.y-roof)/eye.y);
  if(lo>hi)return false;
  const f=clamp(u,lo,hi);
  return Math.hypot(eye.x+dx*f-tx,eye.z+dz*f-tz)<radius*scale+width*hi+margin;
 }
 return overlaps(0,1.5,.69)||overlaps(1.49,5.5,2.45)
}
function trees(force){
 const near=[],far=[],p=camera.position;
 const cut=[9,12,16][level];
 let key='';
 for(const t of [...planting.OrchardTree,...planting.DistantTree]){
  let d=Math.hypot(t[0]-p.x,t[2]-p.z);
  const focus=playing&&player?player.position:null;
  const occluded=inSightline(t,p,focus?focus.x:look[0],focus?focus.z:look[2],1.86,.44);
  if(occluded)hiddenTrees.add(t);else hiddenTrees.delete(t);
  let side=occluded?'X':d<cut?'N':d<32?'F':'X';
  if(side==='N')near.push(t);else if(side==='F')far.push(t);
  key+=side;
 }
 if(force||cache!==key){
  instances('OrchardTree',near);instances('DistantTree',far);
  cache=key;lastLOD=[near.length,far.length]
 }
}
function quality(){
 level=prefs.quality;
 const scale=Math.min(prefs.resolution/100,Math.sqrt([1400000,2100000,2800000][level]/(innerWidth*innerHeight)));
 engine.setHardwareScalingLevel(1/scale);engine.resize();
 if(!lib.Grass||!lib.OrchardTree||!lib.Poppy||!lib.Marigold||!lib.DistantTree||!lib.Boxwood)return;
 terrain.setFloat('shadowWeight',prefs.shadows*.5);
 terrain.setFloat('light',prefs.light/100);
 for(const m of mats)m.setFloat('light',prefs.light/100);
 for(const k of ['Marigold','Grass','Boxwood','Poppy']){
  const frac=k=='Boxwood'?[.8,1,1][level]:[.46,.78,1][level];
  instances(k,planting[k].filter((_,i)=>i*73%101<frac*101))
 }
 trees(true)
}
function attach(k){
 let l=planting[k];if(l.length===1)setPose(lib[k].root,l[0]);else instances(k,l);
 document.querySelector('progress').value=Object.keys(lib).length;
 by('status').textContent='Preparing Marigold Farm  ·  '+Object.keys(lib).length+' / '+Object.keys(planting).length;
}
function walk(m){
 if(mode===m)return;
 const a=lib.Newcomer;
 a.clips[mode].stop();
 for(const obj of a.clips[mode].targetedAnimations){
  if(obj.animation.targetProperty==='rotationQuaternion'&&obj.target.rotationQuaternion)obj.target.rotationQuaternion.set(0,0,0,1);
  if(obj.animation.targetProperty==='scaling')obj.target.scaling.setAll(1)
 }
 mode=m;a.clips[m].start(true);if(m)a.clips[m].speedRatio=1.05;
}
