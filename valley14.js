// One recyclable sprite batch for drifting seed fluff and dusk fireflies.
let motes14,zone14='';
function air14(){
 const month16=clock.read().index,f=clock.read().fraction,night=f<.225||f>.76;
 const active=playing&&!indoors&&screen==='play'&&!rainy(weather())&&weather()!==6&&farm.region!==1&&player.position.z<140;
 if(!active){if(motes14&&zone14){motes14.stop();motes14.reset();zone14=''}return}
 if(!motes14){
  const tex=new B.DynamicTexture('Milkweed glow',64,scene,false),ctx=tex.getContext();
  const g=ctx.createRadialGradient(32,32,0,32,32,32);
  for(const [k,v] of [[0,1],[.15,.97],[.24,.52],[.52,.14],[1,0]])g.addColorStop(k,'rgba(255,255,255,'+v+')');
  ctx.fillStyle=g;ctx.fillRect(0,0,64,64);tex.hasAlpha=true;tex.update();
  const s=motes14=new B.ParticleSystem('Orchard lights',110,scene);
  s.particleTexture=tex;s.emitter=new V();s.minEmitBox=new V(-7,.24,-7);s.maxEmitBox=new V(7,2.5,7);
  s.minLifeTime=2.2;s.maxLifeTime=5.4;s.minEmitPower=.28;s.maxEmitPower=.8;s.updateSpeed=.012;
  s.addColorGradient(0,new B.Color4(1,1,.57,0));s.addColorGradient(.35,new B.Color4(1,.94,.49,.71));s.addColorGradient(1,new B.Color4(1,1,.62,0));
 }
 const s=motes14,id=[farm.region,night,prefs.quality,month16].join('/');
 if(zone14!==id){
  s.stop();s.reset();zone14=id;s.layerMask=farm.region?portMask:0x0fffffff;
  s.direction1=new V(.13,-.14,-.3);s.direction2=new V(night?.48:1.3,.45,.44);
  s.minSize=night?.048:.015;s.maxSize=night?.091:.036;s.emitRate=[4,10,17][prefs.quality]*(night?1.4:1);if(!night&&month16!==1){
   s.direction1.y=-.88;s.direction2.y=-.41;s.minEmitBox.y=1.45;s.maxEmitBox.y=4.9;
   s.minSize=.018;s.maxSize=.044;
  }else{s.minEmitBox.y=.24;s.maxEmitBox.y=2.5}
  s.start()
 }
 s.emitter.copyFrom(player.position);s.direction1.x=.32*Math.sin(time87*1.3)
}
