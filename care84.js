let sheep84,swimming84=false,stroke84=0,waterHead84;
function plates84(){
 for(const [name,x,z,i,c] of [['Barn',18,21,2,'773221'],['Greenhouse',14,24,0,'155853']]){
  const board=sign8(name,x,1.75,z-1.37,1.52,c);
  signList8.pop();board.billboardMode=B.Mesh.BILLBOARDMODE_NONE;
  board.rotation.y=Math.PI;projects.push([board,i]);board.setEnabled(bought(i))
 }
}
function joint84(node){
 const pivot=new B.TransformNode('Motion '+node.name,scene);
 pivot.parent=node.parent;pivot.setPivotPoint(node.position.clone());node.parent=pivot;return pivot
}
function crawl84(wet,dt){
 if(!wet){
  if(swimming84){player.rotation.x=player.rotation.z=0;waterHead84.rotation.setAll(0);swimming84=false;stroke84=0}
  return
 }
 if(!waterHead84)waterHead84=joint84(player.getDescendants().find(n=>n.name==='Head'));
 swimming84=true;
 const swim=pace>.01;
 stroke84=clamp(stroke84+(swim?1:-1)*dt*3,0,1);
 const s=smoothWeight(stroke84),phase=gameTime*4.55;
 player.rotation.x=1.29*s;
 player.rotation.z=.18*s*Math.sin(phase);
 player.position.y=-.81+.65*s+.036*Math.sin(phase*2);
 waterHead84.rotation.x=-.46*s;waterHead84.rotation.y=-.58*s*Math.max(0,Math.cos(phase));
 for(let i=0;i<4;i++){
  const limb=swimRig[i],a=phase+Math.PI*(i%2),side=i%2?1:-1;
  if(i<2){
   const recovery=Math.max(0,Math.sin(a));
   const sweep=Math.atan2(Math.sin(a),Math.cos(a));
   const idle=-1.22+Math.sin(a);
   limb.rotation.x=idle+s*shortArc(sweep-idle);
   limb.rotation.z=side*((1-s)*.68*Math.cos(a)+s*(.31+.48*recovery));
   limb.rotation.y=side*s*.23*recovery
  }else limb.rotation.x=.37*Math.sin(phase*3+Math.PI*(i%2))
 }
 if(swim&&Math.floor(phase/Math.PI)!==Math.floor((phase-dt*4.55)/Math.PI)){
  const y=player.rotation.y,b=.37*Math.sign(Math.cos(phase)),p=player.position;
  splash(new V(p.x+.85*Math.sin(y)+b*Math.cos(y),0,p.z+.85*Math.cos(y)-b*Math.sin(y)),'83d5dc')
 }
}
const animalJoints84=[];
function care84(index,brush,finish){
 const root=[lib.Buttercup.root,lib.Clover.root,sheep84][index],q=root.position;
 activity83(brush?'brush':'feed',q.x,q.z,finish);
 const a=activityNow83;if(!a)return;
 const w=workshop();
 if(brush){
  w.box(0,-.055,0,.13,.12,.27,'984326');
  w.box(0,.045,0,.09,.075,.16,'f7bb55');
  for(let i=-3;i<=3;i++)w.box(0,-.11,i*.034,.116,.065,.023,'f2cd7e')
 }else for(let j=-5;j<=5;j++){
  if(index===1)w.ball(.038*j,.018*Math.cos(j),.07*Math.sin(j*4),.043,.047,.048,'ffad21');
  else w.box(j*.023,.015*Math.cos(j*4),.03*Math.sin(j),.028,.046,.38+.08*Math.cos(j),j%2?'e2ad36':'9eac36')
 }
 const item=w.finish(brush?'Grooming brush':'Feed');a.props.push(item);
 const yaw=root.rotation.y,forward=new V(Math.sin(yaw),0,Math.cos(yaw)),right=new V(Math.cos(yaw),0,-Math.sin(yaw));
 const side=V.Dot(a.origin.subtract(q),right)<0?-1:1;
 const spot=(x,z)=>q.add(right.scale(x*side)).add(forward.scale(z));
 const dest=brush?spot(1.04,0):spot([.56,.26,.33][index],[1.77,1.16,1.48][index]);
 const head=index===2?null:animalJoints84[index]??=joint84(root.getDescendants().find(n=>n.name===(index?'HenHead':'Poll')));
 a.care={index,brush,root,head,item,spot,side,yaw,dest,centre:spot(0,brush?0:[1.28,.48,.93][index])};
 a.duration=brush?5.4:3.9;
 by('jobLabel83').textContent=(brush?'Brushing ':'Feeding ')+livestock[index][0]
}
function careFrame84(a,u){
 const {index:i,brush,root,head,item,spot,side,yaw,dest,centre}=a.care;
 const s=smoothWeight(Math.min(u,1-u)*5.4),wave=Math.sin(u*Math.PI*(brush?12:8)),stroke=.5+.5*wave;
 const low=i===1,span=brush?.6*(1-2*u):0;
 const target=brush?spot(1.04,span):dest;
 const contact=brush?spot(.49,span+.16*wave):centre.clone();
 contact.y=brush?1.23+.14*stroke:[.85,.085,.7][i];
 const p=player.position;
 V.LerpToRef(a.origin,target,s,p);
 const turn=Math.atan2(contact.x-p.x,contact.z-p.z);
 player.rotation.y=a.yaw+shortArc(turn-a.yaw)*s;
 const bend=(low?.38:brush?.08:.18)*s;
 player.rotation.x=bend;p.y=-.18*s*Number(low);
 petRig[3].rotation.x=petRig[4].rotation.x=-bend;
 petRig[5].rotation.x=petRig[6].rotation.x=1.75*bend;
 swimRig[1].rotation.x=-(brush?2.12+.27*wave:low?1.04+.49*wave:1.56+.13*wave)*s;
 swimRig[0].rotation.x=-(brush?.43:1.39+.11*wave)*s;
 const held=p.add(new V(.38*Math.sin(turn),.78,.38*Math.cos(turn)));
 V.LerpToRef(held,contact,s,item.position);item.rotation.y=yaw;item.rotation.z=brush?-side*.8:0;
 if(brush&&a.drag&&a.contact88){
  item.position.copyFrom(a.contact88);item.position.y+=.052;item.rotation.z=side*.22
 }
 if(low)item.position.y+=.51*Math.pow(1-u,2)*Math.abs(wave);
 item.scaling.setAll(brush?1:Math.min(1,(1-u)*3));
 // Follow the brush with the whole head. Ease the heavier cow's recovery.
 if(head){
  const dip=brush?.14+.055*stroke:low?.55+.42*stroke:.27+.16*smoothWeight(stroke);
  head.rotation.x=s*dip
 }
 else root.rotation.x=.1*s*stroke;
 if(a.beat!==Math.floor(u*5)){a.beat=Math.floor(u*5);noise83(brush?2400:1300,.25,.063)}
 const eye=brush?spot(-2.98,1.41):low?spot(2.78,1.31):spot(-3.22,1.51);
 eye.y=low?2.12:2.25;const aim=centre.clone();aim.y=low?.57:.95;
 V.LerpToRef(a.eye,eye,s,camera.position);camera.setTarget(V.Lerp(a.focus,aim,s))
}
