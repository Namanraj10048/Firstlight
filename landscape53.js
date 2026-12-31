// M53. Original procedural field details, batched with the scenery they belong to.
// Each branch pad has a scalloped edge, a darker underside and tips that catch the sun.
function foliage53(w,x,y,z,r,h,id,col,sprays=32){
 const a=id*2.401,dx=.13*r*Math.sin(a),dz=.16*r*Math.cos(a);
 w.form([[0,.19],[.16,.79],[.44,1],[.71,.91],[.90,.59],[1,.09]].map(([t,b])=>
  [y+t*h,x+dx*t,z+dz*t,r*b,r*b*(.89+.09*Math.sin(id))]),col,false,.96,16,(p,b,j,u,v)=>{
   const wave=.122*Math.cos(5*b+a)+.071*Math.sin(7*b+j*.41-a);
   p[0]+=r*wave*u;p[2]+=r*wave*v;p[1]+=h*(.073*Math.sin(4*b-j*.43+a)+.33*wave);
   return .42+j*.139+.72*wave
  });
 for(let i=0;i<sprays;i++){
  const f=(i+.5)/sprays,b=a+2.4*i,t=Math.acos(1-2*f),rad=r*.92*Math.sin(t);
  const X=x+dx*f+rad*Math.sin(b),Z=z+dz*f+rad*.91*Math.cos(b),Y=y+h*f;
  const color=f>.78?'8cbc42':i%3?col:'639734';
  w.blade(X,Y,Z,b+.42*Math.sin(i),r*(.24+.16*f),h*(f*.36-.12),r*.092,color);
  if(i%2===0)w.blade(X,Y,Z,b-.59,r*.269,h*(f*.29-.07),r*.068,col)
 }
}
function broadleaf53(w,x,z,k,id){
 const b=id*2.399,dx=.14*k*Math.sin(b);
 w.form([[0,0,.46],[.18,0,.33],[.75,.04,.237],[1.68,.09,.211],[2.4,.21,.142],[3.56,.34,.02]].map(([v,o,r])=>[v*k,x+o*dx,z+o*k*.31,r*k,r*k*.88]),'784229',false,.86,13,
  (p,a,j,u,v)=>.81+.139*Math.sin(a*5+j*.33)+.11*Math.cos(a*3));
 for(let i=0;i<7;i++){
  const a=b+2.4*i,s=Math.sin(a),c=Math.cos(a),X=x+1.09*k*s,Z=z+1.09*k*c,Y=k*(2.24+.51*Math.cos(i*3+b));
  w.form([[1.18*k,x,z,.14*k,.13*k],[1.85*k,x+s*.49*k,z+c*.49*k,.104*k,.095*k],[Y+.56*k,X,Z,.035*k,.03*k]],'693724',false,.83,7);
  foliage53(w,X,Y,Z,1.07*k,1.68*k,b+i,i%2?'498532':'709d2c',30)
 }
 foliage53(w,x,2.95*k,z,1.53*k,1.74*k,id,'87af3a',45)
}
// Curved, layered fronds, with a notched edge. Part of each fellable trunk.
function pine53(w,i){
 w.form([[0,0,0,.51,.5],[.26,0,0,.45,.42],[1,.03,0,.36,.34],[2.26,.076,0,.305,.26],[4.2,.05,.13,.192,.178],[7.1,0,0,.05,.05]],'693721',false,.86,17,
  (p,a,j)=>.88+.21*Math.sin(a*7+j*.35));
 for(let j=0;j<6;j++){
  const r=(2.07-.254*j)*(.91+.045*(i%4)),y=1.76+j*.908;
  const col=['164836','20583b','276a44','357c4b','519148','77a84a'][j];
  w.form([[0,.14],[.15,.88],[.26,.91],[.48,.63],[.71,.32],[1,.02]].map(([f,b])=>[y+2.47*f,.06*Math.sin(i+j),.06,b*r,b*r]),col,false,.97,26,(p,a,l,u,v)=>{
   const s=Math.cos(11*a+2.4*j+i),f=.12*s+.084*Math.cos(5*a+i);
   p[0]+=u*f*r;p[2]+=v*f*r;p[1]+=.18*s+.14*Math.cos(3*a+i-j);
   return .58+l*.116+f*1.02
  });
  for(let b=0;b<13;b++){
   const a=b*.483+j*2.4+i,dx=Math.sin(a),dz=Math.cos(a),Y=y+.95+.2*Math.sin(b*7+j);
   for(let q=-2;q<=2;q++){
    const l=r*(.71-.064*Math.abs(q));
    w.blade(.43*r*dx,Y,.43*r*dz,a+q*.24,l,-.61-.16*Math.cos(q)+.16*Math.sin(a*5),r*.11,q%2?col:['215b37','2e6943','39854a','508f46','699f4a','8cb742'][j])
   }
  }
 }
}
// A half sun and three rays, repeated on the gates and trestles.
function sunrise53(w,x,y,z,k){
 const line=(a,b,c,d,r,tone)=>w.beam(x+a*k,y+b*k,z,x+c*k,y+d*k,z,r*k,tone);
 for(let i=0;i<8;i++){
  const a=i*Math.PI/8,b=a+Math.PI/8;
  line(.29*Math.cos(a),.29*Math.sin(a),.29*Math.cos(b),.29*Math.sin(b),.061,'ffbf39')
 }
 for(const a of [.74,1.57,2.4])line(.394*Math.cos(a),.394*Math.sin(a),.54*Math.cos(a),.54*Math.sin(a),.048,'ffe89a');
 line(-.58,0,.58,0,.064,'ffdf8c')
}
function boundaries53(){
 const crest=workshop(),w=workshop();
 // Woven crests sit on the end rails and leave the paths clear.
 for(const s of [-1,1])for(const d of [-1,1]){
  const x=s*6.15,z=4.68+d*3.24;
  crest.solid(x,.249,z,.392,.278,.062,'185147',[[0,.71],[.16,1],[.84,1],[1,.71]]);
  sunrise53(crest,x,.316,z+d*.04,.297)
 }
 crest.finish('Sunrise seals').isPickable=false;
 // Short drifts of meadow grass grow towards each rut, never through a bed.
 let seed=5301;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<356;i++){
  const s=i%2?1:-1,t=rand(),b=rand();
  let z=.61+t*7.79,x=s*(2.22+.26*Math.sin(z*3.31)+.81*b);
  if(i%5===0){x=s*(3.39+rand()*5.61);z=8.15+.62*b+.094*Math.sin(x*4)}
  if(i%7===0){x=.22*Math.sin(z*3.7)+s*.12*b;if(z<1.81||z>7.68)continue}
  const h=(i%7===0?.049:.106)+(.45+.42*Math.cos(x*2.6+z*2.3))*.24*b;
  for(let j=0;j<7;j++){
   const a=2.4*j+rand(),X=x+.079*Math.sin(a),Z=z+.079*Math.cos(a);
   w.blade(X,-.008,Z,a,.05+.087*rand(),h*(.59+rand()*.68),.019+.018*rand(),['518e21','80b926','a1c72b','689f24'][j%4])
  }
 }
 const m=w.finish('Wheel track clumps');m.isPickable=false;m.material=mats[8]
}
