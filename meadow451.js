// M45.1 · Independent display and scenery controls. Only options are persisted.
let factor451=1,next451=0,frames451=0,start451=0,rate451=0,mode451='',pass451=null;
function preset451(i){
 prefs.custom451=i===3;
 if(i===3)return;
 Object.assign(prefs,{quality:i,grass451:i,shadows:i+1,ao451:i+1,reflect451:i+1,aa451:i===2?3:0,bloom451:i===2,light:[95,100,103][i]})
}
function resetScale451(){factor451=1;next451=start451=0}
function summary451(){
 const el=by('summary451');
 if(el)el.textContent=canvas.width+' × '+canvas.height+' · '+(prefs.adaptive451?'Adaptive · ':'')+'1080p max';
 const meter=by('meter451');
 meter.hidden=!prefs.counter451;
 if(!meter.hidden)meter.textContent=rate451+' FPS · '+canvas.width+' × '+canvas.height
}
function size451(){
 const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;
 const native=h*(devicePixelRatio||1);
 const base=[[540,h,1080][prefs.quality],540,720,900,1080,native][prefs.size451];
 const scale=Math.min(1080/h,1920/w,base/h*prefs.resolution/100)*factor451;
 engine.setHardwareScalingLevel(1/scale);
 engine.setSize(Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale)));
 summary451()
}
function frame451(t){
 const cap=[0,30,45,60][prefs.fps451];
 if(mode451!==screen){next451=start451=0;mode451=screen}
 if(cap&&t<next451-1)return false;
 if(cap)next451=Math.max(next451+1000/cap,t+1);
 if(!start451){start451=t;frames451=0}
 frames451++;
 const dt=t-start451;
 if(dt>1200){
  const rate=(frames451-1)*1000/dt;
  rate451=Math.round(rate);frames451=1;start451=t;
  if(prefs.adaptive451&&screen==='play'&&dt<1800){
   const target=Math.min(cap||60,[30,45,60][prefs.target451]);
   const f=clamp(factor451+(rate<target*.89?-.08:rate>=target*.98?.03:0),.5,1);
   if(f!==factor451){factor451=f;size451()}
  }
  summary451()
 }
 return true
}
// Retain standard hardware AA. Optional edge smoothing and a bright-pass halo share one pass.
B.Effect.ShadersStore.meadow451PixelShader=`
precision highp float;
varying vec2 vUV;
uniform sampler2D textureSampler;
uniform vec2 texel451;
uniform vec2 strength451;
vec3 sampleAt(vec2 d){return texture2D(textureSampler,vUV+texel451*d).rgb;}
vec3 bright451(vec2 d){vec3 c=sampleAt(d);return c*smoothstep(.76,.99,dot(c,vec3(.33,.52,.15)));}
void main(){
 vec3 c=sampleAt(vec2(0.));
 if(strength451.x>0.){
  vec3 a=sampleAt(vec2(.86,0.)),b=sampleAt(vec2(-.86,0.)),d=sampleAt(vec2(0.,.86)),e=sampleAt(vec2(0.,-.86));
  vec3 axis=abs(a-b)-abs(d-e);
  vec3 smoothColor=mix(a+b,d+e,smoothstep(-.08,.08,dot(axis,vec3(.333))))*.5;
  c=mix(c,smoothColor,strength451.x*smoothstep(.1,.5,length(a-b)+length(d-e)));
 }
 if(strength451.y>0.){
  vec3 halo=bright451(vec2(-3.,2.))+bright451(vec2(2.,3.))+bright451(vec2(3.,-2.))+bright451(vec2(-2.,-3.));
  c+=halo*.054*(1.-c);
 }
 gl_FragColor=vec4(c,1.);
}`;
function layer451(){
 if(!prefs.aa451&&!prefs.bloom451){if(pass451)pass451.dispose(camera);pass451=null;return}
 if(pass451)return;
 pass451=new B.PostProcess('Sunlit edges','meadow451',['texel451','strength451'],null,1,camera,B.Texture.BILINEAR_SAMPLINGMODE,engine);
 pass451.samples=Math.min(4,engine.getCaps().maxMSAASamples||1);
 pass451.onApply=e=>{
  e.setFloat2('texel451',1/canvas.width,1/canvas.height);
  e.setFloat2('strength451',prefs.aa451*.13,+prefs.bloom451)
 }
}

// Shaped ribbons across each bed. Recolour on irrigation transitions only.
function banks451(){
 let seed=4501;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const ground=[],layers=[],visitors=[];
 function surface(name,p,c,indices,mat){
  const v=new B.VertexData(),m=new B.Mesh(name,scene),n=[];
  B.VertexData.ComputeNormals(p,indices,n);
  Object.assign(v,{positions:p,indices,normals:n,colors:c});
  v.applyToMesh(m);m.material=mats[mat];m.hasVertexAlpha=false;m.isPickable=false;return m
 }
 function bed(x,z,width,count,base,height,wet,dug){
  const p=[],c=[],tri=[],stride=count*8+1;
  for(let j=0;j<=18;j++)for(let i=0;i<stride;i++){
   const k=p.length/3,ridge=.5-.5*Math.cos(i*Math.PI/4);
   const bank=ridge*Math.min(1,j*.57,(18-j)*.57);
   const h=base+bank*height+rnd()*.008;
   p.push(x+width*(i/(stride-1)-.5)+.006*Math.sin(i+2*j),h,z+(j-9)*.067);
   const tone=.67+bank*.32+rnd()*.15;
   c.push(.59*tone,.315*tone,.166*tone,1);
   if(i&&j)tri.push(k-stride-1,k-stride,k,k-stride-1,k,k-1)
  }
  const m=surface('Worked earth '+x,p,c,tri,0);
  const dark=c.map((v,i)=>v*[.54,.56,.67,1][i%4]);
  let last;
  ground.push((visible,rain)=>{
   const show=visible&&dug();
   if(show!==m.isEnabled())m.setEnabled(show);
   if(!show)return;
   const water=rain||!!wet();
   if(last!==water){m.setVerticesData('color',water?dark:c);last=water}
  })
 }
 bed(-5.82,12,2.17,4,.151,.069,()=>farm.tended&&farm.readyAt,()=>true);
 bed(deepX,deepZ,2.21,4,.155,.075,()=>farm.rootWater,()=>farm.dug&&!farm.deepSoil);
 plots83.forEach((s,i)=>{
  const [,x,z]=field88(i+1);
  bed(x,z,2.31,6,.146,.059,()=>farm['wateredGrain'+s],()=>farm['plot'+s]>=2&&(i!==3||bought(7)))
 });
 // Long, tapered blades and arching sedges share the seasonal wind shader.
 for(let tier=0;tier<3;tier++){
  const p=[],c=[],tri=[],w=workshop();
  function spray(x,z,h,reed){
   const bright=.78+.39*rnd(),spread=.16+rnd()*.37;
   for(let j=0;j<7;j++){
    const a=2.4*j+rnd(),u=Math.sin(a),v=Math.cos(a),height=h*(.43+.64*rnd());
    const size=(reed?.026:.017)+rnd()*.018;
    let k=p.length/3;
    for(let i=0;i<=3;i++){
     const t=i/3,reach=.059+height*spread*t*t,side=size*(1-t*t*.94);
     for(const sign of [-1,1]){
      p.push(x+u*reach+v*side*sign,height*t-.008,z+v*reach-u*side*sign);
      const f=bright*(1+.073*sign);
      c.push((.032+t*t*(reed?.27:.39))*f,(.14+t*.63)*f,(.015+t*(reed?.154:.041))*f,1)
     }
     if(i)tri.push(k-2,k,k-1,k-1,k,k+1);
     k+=2
    }
   }
  }
  for(let i=0;i<[106,326,590][tier];i++){
   const sign=rnd()<.5?-1:1,t=rnd(),b=rnd(),j=i%10;
   let x,z;
   if(j<3){z=.5+t*7.9;x=sign*(2.78+.46*b+.16*Math.sin(4*z))}
   else if(j===3){x=-10.8+t*21.6;z=10.2+sign*(1.48+.55*b)}
   else if(j===4){x=-1.35+9.38*t;z=13.65+sign*(.93+.32*b)}
   else if(j===5){x=-4.14+sign*(1.46+b*1.38);z=-8.03+t*3.65}
   else if(j===6){x=sign*(11.14+.59*b);z=-5.76+t*13.2}
   else if(j===7){x=39.28-b*.64;z=3.25+t*14.8}
   else if(j===8){x=-5+Math.cos(6.28*t)*(3.55+b*.58);z=22.7+Math.sin(6.28*t)*(2.78+b*.5)}
   else {x=18+sign*(1.41+.68*b);z=12+t*9}
   if((Math.abs(x-1)<.98&&z>11)||(Math.abs(x+4.14)<1.3&&z<0)||(Math.abs(z-12)<.91&&Math.min(Math.abs(x+5.82),Math.abs(x+9))<1.4)||(j===7&&Math.abs(z-10.5)<1.85))continue;
   const reed=j===7||j===8;
   const h=(reed?.43:.24)+.08*Math.sin(5*x+3*z)+.16*rnd();
   spray(x,z,h,reed);
   if(tier&&i%13===0){
    const y=h+.04;
    w.blade(x,.01,z,1,.017,y,.012,'6c9734');
    for(let k=0;k<6;k++)w.blade(x,y,z,1.047*k,.068,.017,.031,['fff6cf','ffbf22','cbadff'][i%3]);
    w.solid(x,y,z,.051,.045,.051,'ffae26',[[0,1],[1,.41]])
   }
   if(i%11===0)for(let n=0;n<3;n++)for(let k=0;k<3;k++)
    w.blade(x+.09*n,.038,z+.074*n,k*2.094+n,.081,.043,.045,k?'83bb3a':'66a53b');
   if(tier===2&&i%23===0){
    for(let k=0;k<6;k++){
     w.blade(x,.025,z,k*1.047,.31,.16,.047,'588f31');
     for(let l=1;l<5;l++)for(let sign of [-1,1])w.blade(x+.06*l*Math.cos(k*1.047),.02+l*.05,z+.06*l*Math.sin(k*1.047),k*1.047+sign*.88,.079,.036,.024,'77ab31')
    }
   }
  }
  layers.push([tier,surface('Long grass '+tier,p,c,tri,8)]);
  if(tier){
   for(const [x,,z] of planting.OrchardTree.slice(0,12)){
    const a=rnd()*6.28,X=x+.79*Math.sin(a),Z=z+.79*Math.cos(a);
    w.solid(X,-.042,Z,.37,.18,.25,'898575',[[0,.94],[.47,1],[.93,.73],[1,.5]],false,a);
    w.solid(X,.109,Z,.27,.05,.195,'829532',[[0,1],[1,.56]],false,a);
    for(let j=0;j<2;j++){
     const h=.119+j*.069,u=X+.24+.112*j;
     w.solid(u,0,Z,.058,h,.056,'ffdb9c',[[0,1],[1,.69]]);
     w.solid(u,h-.037,Z,h*1.21,h*.55,h*1.27,j?'bf5032':'ed963e',[[0,.84],[.19,1],[.8,.67],[1,.27]],true)
    }
    for(let j=0;j<12;j++)w.blade(x+rnd()*3-1.5,.012,z+rnd()*3-1.5,rnd()*6,.093,.004,.034,['dc8a30','d4b134','8b9e34'][j%3])
   }
   for(let i=0;i<85;i++)w.solid((rnd()<.5?-1:1)*(1.56+rnd()*1.01),.002,.48+rnd()*7.8,.034+.06*rnd(),.012+.018*rnd(),.036+.049*rnd(),i%3?'b88e57':'d7b67a',[[0,1],[1,.53]],false,rnd()*6)
  }
  const flowers=w.finish('Wayside flowers and moss '+tier);flowers.isPickable=false;
  layers.push([tier,flowers])
 }
 for(const [x,z,col] of [[-3,4,'ffb52c'],[3,7,'83cfff'],[-6,-6,'fff7bf'],[6,14,'ff942e'],[38,7,'8cd8ff'],[-6,20,'ffe181']]){
  const wings=[-1,1].map(s=>{
   const w=workshop();
   for(const j of [0,1]){
    const u=s*(j?.045:.058),v=j?-.033:.019;
    w.solid(u,0,v,j?.075:.105,.012,j?.069:.083,'4c3642',[[0,.99],[1,1]],true);
    w.solid(u,.002,v,j?.063:.088,.013,j?.052:.071,col,[[0,.97],[1,1]],true)
   }
   const m=w.finish('Meadow butterfly');m.isPickable=false;return m
  });
  visitors.push({x,z,wings})
 }
 const fluff=workshop();
 for(let j=0;j<64;j++){
  const x=(j%2?-1:1)*(2.65+rnd()),z=rnd()*8,y=rnd()*1.2;
  fluff.blade(x,y,z,j,.024,.025,.012,'fffae6');
  fluff.blade(x,y,z,j+3,.024,.025,.012,'fffae6')
 }
 const seeds=fluff.finish('Drifting seeds');seeds.isPickable=false;
 let last=-2;
 scene.onBeforeRenderObservable.add(()=>{
  const visible=!indoors&&!farm.region,index=visible?level:-1;
  if(index!==last){layers.forEach(([tier,m])=>m.setEnabled(index>=tier));last=index}
  const rain=visible&&rainy(weather());
  ground.forEach(fn=>fn(visible,rain));
  const d=clock.read(),day=index>=1&&!rain&&d.index!==3&&!ui34.quiet&&!reduced.matches&&d.fraction>.25&&d.fraction<.78;
  const t=time87;
  const active=day&&index===2&&Math.abs(player.position.x)<8&&Math.abs(player.position.z-4)<10;
  if(seeds.isEnabled()!==active)seeds.setEnabled(active);
  if(active)seeds.position.set(.65*Math.sin(t*.57),.39+.27*Math.sin(t*.97),.43*Math.cos(t*.63));
  for(const {x,z,wings} of visitors){
   const show=day&&Math.hypot(player.position.x-x,player.position.z-z)<(index===2?13:7);
   wings.forEach((m,i)=>{
    if(m.isEnabled()!==show)m.setEnabled(show);
    if(!show)return;
    m.position.set(x+.54*Math.cos(t+x),.76+.27*Math.sin(1.78*t+z),z+.77*Math.sin(.69*t+x));
    m.rotation.set(.2,t+x,(i?1:-1)*(.52+.68*Math.sin(16*t)))
   })
  }
 })
}
