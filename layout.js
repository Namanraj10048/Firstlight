// Double the outdoor plan in metres. Render people, livestock, trees and buildings at native scale.
const mapScale=2;
function expandFarm(){
 // Retain the west orchard tree and its bushes at their original scale.


 for(const rows of Object.values(planting))for(const row of rows){row[0]*=mapScale;row[2]*=mapScale}
 for(const k of ['DistantTree','Boxwood'])for(const row of planting[k])if(row[2]>15.4&&row[2]<37&&row[0]<23)row[2]+=24;
 for(const rows of [planting.Boxwood,planting.DistantTree])for(const row of rows)if(row[0]<-11&&Math.abs(row[2]-10.26)<3.4)row[0]-=14;
 planting.Boxwood=planting.Boxwood.filter(([x,,z])=>Math.abs(x-deepX)>1.76||Math.abs(z-deepZ)>1.28);
 planting.Cottage[0].splice(0,3,-4.14,0,-10.32);
 for(const p of points){p[1]*=mapScale;p[2]*=mapScale}
 points[8][2]=-5.78;
 // Repeat the original panels end to end. Use the exact same centres for collision.
 planting.Fence=[];
 function line(x,z,vertical,n){
  for(let i=0;i<n;i++)planting.Fence.push([x+(vertical?0:i*1.72),0,z+(vertical?i*1.72:0),vertical?Math.PI/2:0,1.04])
 }
 line(-11.6,-6.108,false,4);line(2.55,-6.108,false,6);
 line(-11.56,-5.25,true,8);line(-11.56,13.05,true,2);line(11.56,-5.25,true,8);line(11.56,13.05,true,2);
 // Denser planting in the larger beds, with unchanged individual stalk heights.
 planting.Turnip=planting.Turnip.flatMap(([x,y,z,a,k])=>[-.225,.225].flatMap(dx=>[-.23,.23].map(dz=>[x+dx,y,z+dz,a+dx,k])));
}

function installMap(){
 expandFarm();
 barriers=planting.Fence.map(([x,,z,a])=>[x,z,a ? .41 : 1.26,a?1.26:.41]);
barriers.push(
 [deepX,deepZ,1.5,1.02],
 [23.39,3.94,.38,.38],[16.53,3.94,.38,.38], // bunting posts
 [-5.82,12,1.56,1.03],[-7.3,-5.78,1.03,.51],
 [9.38,8.06,.35,.35],[-3.86,8.38,.36,.36],[3.86,8.38,.36,.36],
 [20,5.25,2.75,2.08],[20,15.36,1.2,.58],[21.58,15.78,1.05,.66],
 [25.7,9.44,.4,.39],[25.7,11.84,.4,.39]
);
bodies=[...collisions,...planting.OrchardTree.map(([x,,z,,k])=>[x,z,.68*k+.29])];
restore()
}
let bodies,barriers;
function onFarm(x,z,stage){
 if(z>15.3&&(x<14.86||z>16.85))return greenGround(x,z);
 if(x< -11.14)return x>=-20.48&&Math.abs(z-10.26)<1.38;
 if(x>25.24){
  if(stage<10||x>38.9||Math.abs(z-10.64)>(x<32.85 ? .8 : 1.94))return false;
  return stage>=11||Math.hypot(x-38.2,z-10.64)>.53
 }
 if(x>11.14){
  if(x<14.86)return z>=8.78&&z<=11.82||x>=11.98&&z>11.82;
  if(z<4.06||z>16.85)return false;
  if(stage>=1&&stage<5&&Math.abs(x-15.88)<.72&&Math.abs(z-15.14)<.64)return false
 }else{
  if(x< -11.14||z>15.3||z< -8.96)return false;
  if(Math.abs(x)>3.51&&Math.abs(x)<8.8&&z>1.11&&z<8.25)return false
 }
 for(const [cx,cz,w,h] of barriers)if(Math.abs(x-cx)<w&&Math.abs(z-cz)<h)return false;
 const guests=atFestival(stage);
 if(guests&&marketBlock(x,z))return false;
 for(let i=0;i<bodies.length;i++){
  if(guests&&(i===0||i===3))continue;
  const [cx,cz,r]=bodies[i];
  if(Math.hypot(x-cx,z-cz)<r)return false
 }
 return true
}
// Resolve newly blocked legacy positions to the closest accessible neighbourhood.
function migratePosition(s){
 if(s.indoors||!Array.isArray(s.position)||s.position.length!==3||!s.position.every(Number.isFinite))return;
 const [ox,oz,yaw]=s.position,x=ox*mapScale,z=oz*mapScale,n=s.farm?.stage||0;
 if(Math.abs(x)>40||Math.abs(z)>17){s.position=null;return}
 for(let ring=0;ring<=24;ring++)for(let i=0;i<24;i++){
  const a=i*Math.PI/12,u=x+ring*.15*Math.cos(a),v=z+ring*.15*Math.sin(a);
  if(onFarm(u,v,n)){s.position=[u,v,yaw];return}
 }
 s.position=[0,8.96,yaw]
}


// Reuse the local dimensions of each prop group at its expanded map anchor.
function placedWorkshop(){
 const base=workshop(),w={...base};
 let offsetX=0,offsetZ=0;
 w.anchor=(x,z)=>{offsetX=x;offsetZ=z};
 for(const k of ['box','solid','ball','disc','flowers','pot']){
  w[k]=(x,y,z,...args)=>base[k](x+offsetX,y,z+offsetZ,...args)
 }
 return w
}
