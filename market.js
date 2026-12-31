// Keep the gate clear along the east lane.
planting.Fence=planting.Fence.filter(([x,y,z])=>x!==5.78||z<3);
planting.OrchardTree.find(t=>t[0]===7.53)[2]=.1;
for(const t of planting.DistantTree)if(t[0]>7&&t[2]>7&&t[2]<11)t[2]+=5;
planting.Elias=[[-2.72,0,-.87,.78,1.06]];
planting.Martha=[[10,0,2.84,.02,1.24]];
let lanterns,records,stages=[],lastStage=-1;
function marketScene(){
 const {box,ball,disc,solid,flowers,legs,pot,finish,timber,oak,edge,dark,cream,pine,blue,red,gold,ink,anchor}=placedWorkshop();
 const awning53=workshop();
 anchor(10,2.84);
 for(const x of [8.28,11.72])for(const z of [1.99,3.71]){
  box(x,0,z,.122,2.54,.122,oak);
  box(x,.1,z,.2,.32,.2,timber);
  ball(x,2.45,z,.22,.24,.22,gold)
 }
 for(let j=-5;j<=5;j++){
  const x=10+j*.337,c=j%2?'cc4030':'fff1bd';
  // Rolled canvas with a stitched selvage, continuous from back rail to valance.
  awning53.form(Array.from({length:17},(_,k)=>[4.55+k*.148,10+x,2.39+.38*Math.sin(k*Math.PI/16),.169,.042]),c,true,.36,12,
   (p,a,k,u,v)=>{p[1]-=.038*(1-u*u);return .94+.045*Math.cos(a*4)});
  box(x,2.14,4.08,.347,.29,.094,c);
  ball(x,2.03,4.08,.34,.21,.1,c)
 }
 sunrise53(awning53,20,.28,6.87,.52);awning53.finish('Market canvas');
 box(10,.03,3.65,3.23,.68,.64,timber);
 for(let i=-7;i<=7;i++)box(10+i*.211,.11,3.976,.201,.53,.05,i%2?blue:pine);
 box(10,.65,3.68,3.36,.104,.81,edge);
 for(let s of [-1,1]){
  for(let i=0;i<3;i++)box(10+s*1.14,.79+i*.076,3.99,.86,.066,.05,oak);
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
   const x=10+s*1.14+(i-1.5)*.19,z=3.45+.184*j;
   ball(x,.9+.049*Math.sin(i),z,.218,.215,.219,s<0?red:gold);
   ball(x+.03,1.08+.049*Math.sin(i),z,.11,.055,.067,pine)
  }
  box(10+s*2.03,.04,3.4,.65,.49,.71,oak);flowers(10+s*2.03,.53,3.4)
 }
 for(const x of [9.65,10.35])pot(x,.75,3.76,x<10?pine:cream);
 for(let i=0;i<20;i++){
  const x=6.55+i*.36,y=3.92-.59*Math.sin(Math.PI*i/19);
  box(x,y,1.1,.38,.035,.035,timber);
  solid(x,y-.37,1.1,.31,.38,.042,[red,gold,blue,cream][i%4],[[0,.02],[1,1]])
 }
 for(let x of [6.53,13.39])box(x,0,1.1,.108,4,.11,timber);
 // Flank the longer approach with flowers and timber rails.
 anchor(0,0);
 for(const z of [8.36,12.24]){
  for(let i=0;i<6;i++){
   const x=11.65+i*.56;
   box(x,0,z,.105,.72,.105,oak);
   if(i<5)box(x+.28,.45,z,.63,.1,.075,edge);
   if(i===1||i===4)flowers(x,.03,z+(z<10?-.33:.33))
  }
 }
 anchor(-2.91,6);
 box(-2.91,.012,6,2.24,.135,1.27,'613b2b');
 for(let z of [5.34,6.66])box(-2.91,0,z,2.41,.245,.09,oak);
 for(let x of [-4.07,-1.75])box(x,0,6,.095,.245,1.4,edge);
 // Raised planting rows are built with the other seed beds in banks451.
 for(let x of [-4.07,-1.75])for(let z of [5.34,6.66])box(x,0,z,.14,.37,.14,timber);
 anchor(4.69,4.03);
 box(4.69,0,4.03,.115,1.55,.115,timber);
 box(4.69,1.07,4.03,1.43,.384,.12,pine);
 anchor(-2.91,6);
 box(-3.94,.21,5.38,.075,.68,.065,oak);box(-3.94,.7,5.38,.98,.31,.08,timber);
 finish('Market lane and seed bed');
 function sign(text,x,y,z,w){
  const tex=new B.DynamicTexture(text,{width:512,height:128},scene,false);tex.hasAlpha=true;
  tex.drawText(text,null,89,'bold 69px Georgia','#fff1bd','transparent',true);
  const plane=B.MeshBuilder.CreatePlane(text,{width:w,height:w/4,sideOrientation:B.Mesh.DOUBLESIDE},scene);
  plane.position.set(x,y,z);plane.rotation.y=0;
  const mat=new B.StandardMaterial(text,scene);mat.emissiveTexture=tex;mat.opacityTexture=tex;mat.disableLighting=true;mat.backFaceCulling=false;plane.material=mat
 }
 sign('East Market',9.38,1.27,8.138,1.39);sign('Deep bed',deepX+.72,1.175,deepZ-.57,1.08);sign('Turnips',-6.85,.853,11.433,.94);
 const shop=lib.Cottage.root.clone('Market house');setPose(shop,[20,0,1.03,.07,1.03]);
 const lamps=workshop();
 for(const x of [8.48,11.52]){
  lamps.disc(x,1.61,4.08,.225,.34,.225,'ffcf61');
  lamps.disc(x,1.96,4.08,.29,.06,.29,'faaf2a')
 }
 const stallLight=lamps.finish('Market lamps');
 stallLight.position.set(10,0,2.84);
 lanterns=[];
 for(const x of [-3.86,3.86]){
  const lights=workshop(),pole=workshop();
  pole.box(x,0,8.38,.096,1.41,.095,oak);pole.ball(x,1.36,8.38,.146,.16,.146,gold);
  const wood=pole.finish('Lantern post');
  lights.disc(x,1.39,8.38,.265,.34,.265,'ffcc56');lights.disc(x,1.72,8.38,.31,.064,.31,timber);
  const light=lights.finish('Welcome light');
  lanterns.push(light);
  scene.onBeforeRenderObservable.add(()=>{
   const e=camera.position,h=player.position,dx=h.x-e.x,dz=h.z-e.z;
   const u=clamp(((x-e.x)*dx+(8.38-e.z)*dz)/Math.max(.001,dx*dx+dz*dz),0,1);
   const distance=Math.hypot(e.x+u*dx-x,e.z+u*dz-8.38);
   const shade=playing&&u<.98&&e.y*(1-u)<1.86?clamp((distance-.16)/.45,.12,1):1;
   wood.visibility=light.visibility=shade
  })
 }
 const bulbs=workshop();
 for(let i=0;i<17;i++){
  const x=6.55+i*.427,y=3.92-.59*Math.sin(Math.PI*i/16);
  bulbs.ball(7.79+i*.276,2.98+.285*Math.sin(i*.59),3.61,.11,.11,.11,'ffdd57')
 }
 records=bulbs.finish('Gathering lights');records.position.set(10,0,2.84);
 for(const m of [...lanterns,records,stallLight]){
  let lamp=new B.StandardMaterial('Amber',scene);lamp.disableLighting=true;lamp.emissiveColor=new B.Color3(1,.75,.21);m.material=lamp
 }
 for(let scale of [.32,.67,1]){
  const root=new B.TransformNode('Turnip row',scene);root.position.set(-2.91,0,6);
  for(let x of [-3.68,-3.17,-2.66,-2.15])for(let z of [5.74,6.26]){
   const greens=workshop(),a=x*3.1+z;
   if(scale>.5){
    const r=.14*scale;
    greens.form([[.014,0,0,r*.35,r*.37],[.085,0,0,r*.91,r*.89],[.143,0,0,r,r],[.191,0,0,r*.86,r*.86,'cd6784'],[.216,0,0,r*.54,r*.53,'ac335a'],[.231,0,0,.027,.027,'8a3856']],'fff0ce')
   }
   for(let j=0;j<9;j++){
    const h=scale*(.178+.095*Math.sin(j*4+a));
    greens.blade(0,scale>.5?.206:.044,0,j*2.4+a,scale*.24,h,scale*.091,j%2?'50942c':'8bb733');
    greens.blade(0,scale>.5?.213:.047,0,j*2.4+a,scale*.227,h+.008,.007*scale,'b1d45d')
   }
   const plant=greens.finish('Turnip');plant.parent=root;plant.material=mats[12];plant.position.set(x,.17,z);plant.isPickable=false
  }
  root.setEnabled(false);stages.push(root)
 }
}
function showCrop(){
 refreshRoots();
 const age=farm.readyAt-clock.elapsed;
 const n=!farm.readyAt?-1:age<=0?2:age<GROW/2?1:0;
 if(n!==lastStage){stages.forEach((m,i)=>m.setEnabled(i===n));lastStage=n;task()}
 for(const lamp of lanterns)lamp.setEnabled(farm.welcome);records.setEnabled(!!farm.gift);
}
