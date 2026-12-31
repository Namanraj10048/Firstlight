function loadProgress(percent){
 document.querySelector('#boot progress').value=percent;
 by('status').textContent=percent+'%'
}
// World-space light map. The same lamp centres feed both geometry and lighting.
const lampSites=[
 [-5.68,-8.89],[-1.88,-6.1],[-1.04,-3.22],[2.72,-2.06],
 [-3.97,1.58],[3.97,3.12],[-3.97,5.71],[3.97,7.22],
 [-3.06,11.63],[.68,12.29],[5.04,12.08],[8.48,8.10],
 [11.56,12.23],[14.84,8.35],[16.95,12.95],[18.53,7.12],
 [21.61,7.12],[22.97,12.94],[17.69,15.32],[25.7,9.44],
 [27.21,11.84],[29.82,9.44],[32.43,11.84],[35.04,9.44],[37.65,11.84],[-7.4,8.6],[-10.65,11.8],[2.34,16.14],[-.25,20.1],[2.4,23.41],
 [-6.25,26.4],[-2.58,28.38],[1.65,28.57],[5.42,26.35],[9.28,28.54],[13.1,26.25],[16.54,28.36],[19.26,18.41],[-12,8.7],[-14.7,11.83],[-17.1,8.7],[-20,11.82]
];
let flameMat,illumination=-1;
function buildLights(){
 const pole=workshop(),glass=workshop();
 const lightmap=new B.DynamicTexture('Path lantern falloff',{width:768,height:512},scene,false,B.Texture.BILINEAR_SAMPLINGMODE);
 lightmap.wrapU=lightmap.wrapV=B.Texture.CLAMP_ADDRESSMODE;
 const c=lightmap.getContext();c.fillStyle='#000';c.fillRect(0,0,768,512);
 c.globalCompositeOperation='lighter';
 for(const [x,z] of lampSites){
  const h=lampHeight454(x,z);
  const bronze='563827',brass='c5873c',roof='295451';
  pole.disc(x,0,z,.235,.155,.235,bronze);
  pole.solid(x,.125,z,.149,h-.125,.149,'72452b',[[0,1],[.17,.97],[.22,.79],[.85,.76],[.92,1],[1,.97]],true);
  for(const y of [.25,h-.14])pole.disc(x,y,z,.179,.047,.179,brass);
  pole.box(x,h-.035,z,.343,.079,.343,bronze);
  glass.box(x,h+.04,z,.245,.343,.245,'fff3ac');
  for(const i of [-1,1])for(const j of [-1,1])
   pole.box(x+.126*i,h+.036,z+.126*j,.022,.362,.022,bronze);
  pole.solid(x,h+.385,z,.425,.174,.425,roof,[[0,1],[.19,1],[.38,.69],[1,.19]]);
  pole.ball(x,h+.529,z,.099,.115,.099,brass);
  sunrise53(pole,x,h+.11,z+.135,.177);
  const u=(x+25)*10,v=(z+16)*10;
  const g=c.createRadialGradient(u,v,0,u,v,55);
  for(const [at,k] of [[0,1],[.23,.72],[.5,.31],[.77,.065],[1,0]])g.addColorStop(at,'rgba(255,255,255,'+k+')');
  c.fillStyle=g;c.fillRect(u-60,v-60,120,120)
 }
 lightmap.update(false);
 pole.finish('Lane lanterns');
 const windows=glass.finish('Honey glass');
 flameMat=new B.StandardMaterial('Dusk flame',scene);flameMat.disableLighting=true;
 windows.material=flameMat;
 for(const mat of [terrain,...mats])mat.setTexture('lanternMap',lightmap);
 canopyLight454();lampGlass454();
 updateLights()
}
function updateLights(){
 if(!flameMat)return;
 const hour=clock.read().fraction*24;
 const darkness=playing&&!indoors?clamp((Math.abs(hour-12)-4.9)/1.55,0,1):0;
 const halo=darkness>0&&prefs.bloom451&&!farm.region;
 halos454.setEnabled(halo);
 if(halo)halos454.material.setFloat('amount',darkness);
 if(darkness===illumination||Math.abs(darkness-illumination)<.001&&darkness>0&&darkness<1)return;
 illumination=darkness;
 flameMat.emissiveColor.set(.88+.12*darkness,.69+.17*darkness,.4+.09*darkness);
 for(const mat of [terrain,...mats])mat.setFloat('nightLight',darkness)
}
const lanternShader=`
uniform vec4 sun454;
uniform sampler2D crowns454;
vec3 field454(vec3 p){
 if(sun454.z<=0.)return vec3(1.);
 vec2 uv=(p.xz+32.+vec2(sun454.y,-.46)*max(.0,2.33-p.y*.67))*.0125;
 float mask=texture2D(crowns454,uv).r;
 if(sun454.z>.65){
  vec2 off=vec2(.0017,.0011);
  mask=.44*mask+.28*(texture2D(crowns454,uv+off).r+texture2D(crowns454,uv-off).r);
 }
 vec2 w=p.xz+sun454.x*vec2(.14,-.07);
 float cloud=smoothstep(.47,1.83,sin(w.x*.247+sin(w.y*.38))+cos(w.y*.34));
 float dapple=sin(10.*w.x+cos(7.*w.y))+sin(12.*w.y+.86*sin(w.x*9.));
 float shade=mask*(.55+.12*dapple)*(1.-smoothstep(1.5,4.3,p.y))+.17*cloud;
 return 1.-vec3(1.,.74,.42)*shade*sun454.z;
}
vec3 mist454(vec3 ray,float rain){
 float glow=pow(max(0.,dot(ray,normalize(vec3(sun454.y,.25,-.46)))),5.);
 return mix(vec3(.766,.902,.979)+vec3(.2,.069,.0)*glow,vec3(.67,.777,.838),rain*.83);
}
uniform sampler2D lanternMap;
uniform float nightLight;
vec3 lampLight(vec3 worldPos){
 if(nightLight<.001)return vec3(0.);
 if(worldPos.z>80.){
  vec2 d=vec2(abs(worldPos.x)-3.65,worldPos.z-90.-8.*clamp(floor((worldPos.z-86.)/8.),0.,3.));
  float falloff=max(0.,1.-dot(d,d)*.054);
  return vec3(.84,.47,.16)*falloff*falloff*nightLight*(1.-smoothstep(1.6,3.,worldPos.y));
 }
 vec2 uv=(worldPos.xz+vec2(25.,16.))*vec2(10./768.,10./512.);
 float pool=texture2D(lanternMap,uv).r;pool=pool*(1.33-.44*pool);
 float height=1.-smoothstep(1.7,4.7,worldPos.y);
 return vec3(.64,.347,.085)*nightLight*height*pool;
}`;

// A filtered canopy mask in field coordinates. Project it with the sun, so
// the ground and low vegetation share patches of cool shade throughout the day.
function canopyLight454(){
 const map=new B.DynamicTexture('Crown silhouettes',{width:1024,height:1024},scene,true,B.Texture.TRILINEAR_SAMPLINGMODE);
 map.wrapU=map.wrapV=B.Texture.CLAMP_ADDRESSMODE;
 const ctx=map.getContext();
 ctx.fillStyle='#000';ctx.fillRect(0,0,1024,1024);
 function shade(x,z,r){
  const u=(x+32)*12.8,v=(z+32)*12.8,s=r*12.8;
  const g=ctx.createRadialGradient(u,v,0,u,v,s);
  g.addColorStop(0,'rgba(255,255,255,.89)');g.addColorStop(.6,'rgba(255,255,255,.62)');g.addColorStop(1,'rgba(255,255,255,0)');
  ctx.fillStyle=g;ctx.fillRect(u-s,v-s,s*2,s*2)
 }
 for(const [x,,z] of [...planting.OrchardTree,[37.9,0,7.9]]){
  const size=[2.35,1.56,2.04][treeType452(x,z)];
  shade(x,z,size);
  for(let j=0;j<8;j++){
   const a=j*2.4+x,r=size*(.53+.13*Math.sin(j+z));
   shade(x+r*Math.cos(a),z+r*Math.sin(a),.59*size)
  }
 }
 map.update(false);
 for(const mat of [terrain,...mats])mat.setTexture('crowns454',map)
}
// One depth-tested additive draw for all lantern halos. No extra point lights.
let halos454;
function lampGlass454(){
 const geo=new B.VertexData(),p=[],uv=[],indices=[];
 for(const [x,z] of lampSites){
  const h=lampHeight454(x,z)+.21,i=p.length/3;
  for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){p.push(x,h,z);uv.push(u,v)}
  indices.push(i,i+1,i+2,i,i+2,i+3)
 }
 geo.positions=p;geo.uvs=uv;geo.indices=indices;
 halos454=new B.Mesh('Lantern halos',scene);geo.applyToMesh(halos454);
 const mat=new B.ShaderMaterial('Honey light',scene,{
 vertexSource:`precision highp float;attribute vec3 position;attribute vec2 uv;uniform mat4 view,projection;varying vec2 q;
 void main(){vec4 v=view*vec4(position,1.);q=uv;v.xy+=uv*.81;v.z-=.23;gl_Position=projection*v;}`,
 fragmentSource:`precision highp float;varying vec2 q;uniform float amount;
 void main(){float r=dot(q,q);float a=.48*exp(-r*16.)+.16*exp(-r*4.);
 gl_FragColor=vec4(1.,.61,.19,amount*a*(1.-smoothstep(.6,1.,r)));}`
 },{attributes:['position','uv'],uniforms:['view','projection','amount'],needAlphaBlending:true});
 mat.alphaMode=B.Engine.ALPHA_ADD;mat.backFaceCulling=false;mat.disableDepthWrite=true;
 halos454.material=mat;halos454.setEnabled(false)
}
function lampHeight454(x,z){return x>25?1.36:z>=11.6&&z<16?.59:1.18}
