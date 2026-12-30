// Additive pose layers never change the world position or stored pose.
let rig15,land15=0,wasAir15=false,lean15=0,idle15=0,lastYaw15=0;
function fit15(){
 const nodes=player.getDescendants(),find=name=>nodes.find(n=>n.name===name);
 const head=joint84(find('Head')),hat=joint84(find('Harvest hat'));
 hat.setPivotPoint(new V(0,1.04,0));
 const knees=['KneeL','KneeR'].map(n=>joint84(find(n)));
 // A rolled blanket, leather flap, brass sun clasp and hand-stitched edging.
 const w=workshop();
 w.solid(0,.614,-.198,.38,.34,.216,'713822',[[0,.73],[.09,.96],[.24,1],[.86,1],[1,.77]]);
 w.solid(0,.643,-.222,.368,.29,.205,'b96132',.18);
 w.solid(0,.782,-.282,.374,.128,.117,'d57938',.2);
 for(const s of [-1,1]){
  w.ball(s*.129,.774,-.108,.054,.265,.253,'713a25');
  w.ball(s*.122,.65,-.314,.051,.246,.05,'633327');
  w.ball(s*.122,.714,-.344,.054,.059,.015,'ffd15c');
  for(let j=0;j<5;j++)w.ball(s*(.038+j*.025),.779+.008*j,-.327+.002*j*j,.015,.012,.012,'ffe2a0')
 }
 w.ball(0,.801,-.348,.078,.078,.018,'ffce63');
 for(let i=0;i<8;i++)w.ball(.054*Math.sin(i*.785),.834+.054*Math.cos(i*.785),-.349,.013,.013,.012,'ffe290');
 for(let i=-12;i<=12;i++)w.ball(i*.014,.906,-.216,.093,.124,.123,Math.abs(i)===8?'643624':'25877c');
 const bag=w.finish('Sunrise field pack');bag.parent=player;bag.layerMask=0x7fffffff;bag.setPivotPoint(new V(0,1,-.14));bag.isPickable=false;
 const flower=workshop();
 for(let i=0;i<8;i++)flower.ball(.266,.155*Math.sin(i*.785)*.29+1.56,.106+.046*Math.cos(i*.785),.035,.048,.048,'ffca43');
 flower.ball(.285,1.56,.106,.038,.061,.061,'88462c');
 const pin=flower.finish('Marigold hat pin');pin.parent=hat;pin.layerMask=0x7fffffff;pin.isPickable=false;
 return {head,hat,knees,bag,pin}
}
function life15(dt){
 if(!playing||!player)return;
 if(!rig15)rig15=fit15();
 animals33();
 const {head,hat,knees,bag,pin}=rig15;
 const onFoot=screen==='play'&&!ride&&!inWater()&&!outing;
 const talking=!by('bubble').hidden;
 const moving=onFoot&&mode&&!talking;
 const airborne=onFoot&&jumping>0;
 if(wasAir15&&!airborne&&onFoot){land15=.29;sound.step(.28)}
 wasAir15=airborne;
 land15=Math.max(0,land15-dt);
 const squash=onFoot?Math.sin(Math.PI*(1-land15/.29)**.62):0;
 const tuck=airborne?Math.sin(Math.PI*jumping/.74):0;
 const t=gameTime;
 const twist=shortArc(player.rotation.y-lastYaw15);
 lastYaw15=player.rotation.y;
 lean15+=((moving?clamp(twist/Math.max(dt,.01),-5,5)*.019:0)-lean15)*(1-Math.exp(-10*dt));
 idle15=onFoot&&!moving&&!talking&&!airborne?idle15+dt:0;
 const glance=smoothWeight(clamp((idle15-2)/1.4,0,1));
 const listen=talking&&speakers.has(speakerId);
 const nod=listen?.084*Math.sin(t*4.5)-.064:0;
 const weight33=(reduced.matches||ui34.quiet)?.18:1;
 const speed33=moving?clamp(pace/(mode===2?worldRules.run:worldRules.walk),0,1.12):0;
 stride52(dt);
 const bob=weight33*speed33*(mode===2?.033:.021)*Math.sin(stride33*2);
 const listen33=listen&&!(reduced.matches||ui34.quiet)?Math.max(0,Math.sin(t*1.8))**6:0;
 const turn=weight33*glance*.21*Math.sin(t*.94);
 const tilt=onFoot?weight33*nod+.072*listen33+bob+.132*squash+.043*tuck+.038*glance*Math.sin(t*1.42):0;
 head.rotation.set(tilt,turn,onFoot?lean15+weight33*.041*glance*Math.sin(t*.83):0);
 hat.rotation.copyFrom(head.rotation);hat.rotation.x+=squash*.051;
 pin.setEnabled(!(farm.equipped&2));
 bag.setEnabled(!ride&&!inWater()&&screen!=='petting');
 bag.rotation.x=onFoot?-.032+1.65*bob-.124*tuck-.16*squash:0;
 bag.rotation.z=onFoot?-lean15+.04*Math.sin(stride33*.5)*speed33:0;
 bag.position.z=-.024;bag.position.y=onFoot?.014*Math.sin(t*2.1)+bob*.52:0;
 rig15.baseY52=bag.position.y;
 for(let j=0;j<2;j++){
  knees[j].rotation.x=(j?.46:.76)*tuck+.42*squash;
  if(onFoot&&swimRig){
   swimRig[j].rotation.z+=(j?1:-1)*(.37*tuck+.13*squash);
   swimRig[j+2].rotation.x-=.22*squash
  }
 }
 act52(dt);
 if(moving)lib.Newcomer.clips[mode].speedRatio=1.3125*clamp(speed33,.22,1.12);
}

let stride33=0,herd33;
function animals33(){
 if(indoors||farm.region)return;
 if(!herd33){
  const part=(k,name)=>joint84(lib[k].root.getDescendants().find(n=>n.name===name));
  // Transform complete heads so eyes, muzzle and ears stay together during care.
  herd33=[part('Buttercup','Poll'),part('Buttercup','Tail'),part('Buttercup','Ear1'),part('Buttercup','Ear-1'),part('Clover','HenHead')]
 }
 const [head,tail,l,r,hen]=herd33,t=gameTime;
 const amount=(reduced.matches||ui34.quiet)?0:activityNow83?.care?.4:1;
 const d=player.position.subtract(lib.Buttercup.root.position);
 const gaze=shortArc(Math.atan2(d.x,d.z)-lib.Buttercup.root.rotation.y);
 const attention=1-smoothWeight((d.length()-1.1)/3.1);
 head.rotation.y=amount*(.056*Math.sin(t*.97)+attention*clamp(gaze,-.34,.34));
 const graze=smoothWeight((Math.cos(t*.62)-.36)/.53)*(1-attention);
 head.rotation.x=amount*(.063*Math.sin(t*1.41)-.068*attention+graze*(.54+.041*Math.sin(t*6.3)));
 tail.rotation.z=amount*.39*Math.sin(t*3.9)*(.55+.45*Math.cos(t*1.73));
 l.rotation.x=amount*.31*Math.max(0,Math.sin(t*3.31))**14;
 r.rotation.x=-amount*.29*Math.max(0,Math.sin(t*3.31-.7))**14;
 const peck=Math.max(0,Math.sin(t*5.7))**7;
 hen.rotation.set(.46*amount*peck,.21*amount*Math.sin(t*2.43),.095*amount*(1-peck)*Math.sin(t*3.2))
}
