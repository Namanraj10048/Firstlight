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
 [27.21,11.84],[29.82,9.44],[32.43,11.84],[35.04,9.44],[37.65,11.84],[-12,8.7],[-14.7,11.83],[-17.1,8.7],[-20,11.82]
];
let flameMat,illumination=-1;
function buildLights(){
 const pole=workshop(),glass=workshop();
 const lightmap=new B.DynamicTexture('Path lantern falloff',{width:768,height:512},scene,false,B.Texture.BILINEAR_SAMPLINGMODE);
 lightmap.wrapU=lightmap.wrapV=B.Texture.CLAMP_ADDRESSMODE;
 const c=lightmap.getContext();c.fillStyle='#000';c.fillRect(0,0,768,512);
 c.globalCompositeOperation='lighter';
 for(const [x,z] of lampSites){
  const h=x>25?1.36:z>=11.6&&z<16?.59:1.18;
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
  const u=(x+16)*12,v=(z+16)*12;
  const g=c.createRadialGradient(u,v,0,u,v,52);
  for(const [at,k] of [[0,1],[.23,.72],[.5,.31],[.77,.065],[1,0]])g.addColorStop(at,'rgba(255,255,255,'+k+')');
  c.fillStyle=g;c.fillRect(u-60,v-60,120,120)
 }
 lightmap.update(false);
 pole.finish('Lane lanterns');
 const windows=glass.finish('Honey glass');
 flameMat=new B.StandardMaterial('Dusk flame',scene);flameMat.disableLighting=true;
 windows.material=flameMat;
 for(const mat of [terrain,...mats])mat.setTexture('lanternMap',lightmap);
 updateLights()
}
function updateLights(){
 if(!flameMat)return;
 const hour=clock.read().fraction*24;
 const darkness=playing&&!indoors?clamp((Math.abs(hour-12)-4.9)/1.55,0,1):0;
 if(darkness===illumination||Math.abs(darkness-illumination)<.001&&darkness>0&&darkness<1)return;
 illumination=darkness;
 flameMat.emissiveColor.set(.88+.12*darkness,.69+.17*darkness,.4+.09*darkness);
 for(const mat of [terrain,...mats])mat.setFloat('nightLight',darkness)
}
const lanternShader=`
uniform sampler2D lanternMap;
uniform float nightLight;
vec3 lampLight(vec3 worldPos){
 if(nightLight<.001)return vec3(0.);
 if(worldPos.z>80.){
  vec2 d=vec2(abs(worldPos.x)-3.65,worldPos.z-90.-8.*clamp(floor((worldPos.z-86.)/8.),0.,3.));
  float falloff=max(0.,1.-dot(d,d)*.054);
  return vec3(.84,.47,.16)*falloff*falloff*nightLight*(1.-smoothstep(1.6,3.,worldPos.y));
 }
 vec2 uv=(worldPos.xz+16.)*vec2(1./64.,1./42.666667);
 float pool=texture2D(lanternMap,uv).r;
 float height=1.-smoothstep(1.7,4.7,worldPos.y);
 return vec3(.64,.347,.085)*nightLight*height*pool;
}`;
