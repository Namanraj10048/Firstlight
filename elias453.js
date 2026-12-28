// Elias uses the original Firstlight face, expression, accessories and skeleton.
// Refine the existing smooth surfaces using their authored tangent planes.
// The town uses the unmodified shared mesh and original vertex order for its own gestures.
let villagePattern453;
function artisan453(root,part){
 const nodes=root.getDescendants();
 villagePattern453=root.clone('Village pattern',null,false);
 villagePattern453.getDescendants().forEach((m,i)=>m.name=nodes[i].name);
 villagePattern453.setEnabled(false);
 const arm=part('Folded arms');

 for(const mesh of root.getChildMeshes()){
  const label=mesh.name;
  mesh.material=mats[13];
  if(mesh===arm)continue;
  if(!/^(Elias|Eye |Curls|Beard|Linen|Sleeves|Work trousers|Turned cuffs|Boots|Leather apron)/.test(label))continue;
  const pos=Array.from(mesh.getVerticesData('position')),norm=Array.from(mesh.getVerticesData('normal')),col=Array.from(mesh.getVerticesData('color'));
  let indices=mesh.getIndices();
  const passes=/^(Eye |Curls|Beard|Elias|Sleeves)/.test(label)?2:1;
  for(let pass=0;pass<passes;pass++){
   const edges=new Map(),next=new Uint32Array(indices.length*4);
   function midpoint(a,b){
    const key=a<b?a*65536+b:b*65536+a;
    if(edges.has(key))return edges.get(key);
    const id=pos.length/3,i=a*3,j=b*3;
    const dx=pos[j]-pos[i],dy=pos[j+1]-pos[i+1],dz=pos[j+2]-pos[i+2];
    const da=dx*norm[i]+dy*norm[i+1]+dz*norm[i+2],db=dx*norm[j]+dy*norm[j+1]+dz*norm[j+2];
    // Preserve the hard cuts of the carpenter's collar and pocket seams.
    const dot=norm[i]*norm[j]+norm[i+1]*norm[j+1]+norm[i+2]*norm[j+2];
    const curve=dot>.32&&da*db<0?.123:0;
    const length=Math.sqrt(Math.max(.00001,2+2*dot));
    for(let k=0;k<3;k++){
     pos.push((pos[i+k]+pos[j+k])*.5+curve*(db*norm[j+k]-da*norm[i+k]));
     norm.push(dot<-.99?norm[i+k]:(norm[i+k]+norm[j+k])/length)
    }
    for(let k=0;k<4;k++)col.push((col[a*4+k]+col[b*4+k])*.5);
    edges.set(key,id);return id
   }
   for(let i=0;i<indices.length;i+=3){
    const a=indices[i],b=indices[i+1],c=indices[i+2],d=midpoint(a,b),e=midpoint(b,c),f=midpoint(c,a);
    next.set([a,d,f,d,b,e,f,e,c,d,e,f],i*4)
   }
   indices=next
  }
  // A soft flush across the cheekbones, warm iris detail and light along each curl.
  for(let i=0,j=0;i<pos.length;i+=3,j+=4){
   const x=pos[i],y=pos[i+1],z=pos[i+2];
   if(label==='Elias_primitive0'&&z>.06&&col[j]>.17){
    const cheek=Math.exp(-((Math.abs(x)-.127)**2+(y-.165)**2)*612);
    col[j]*=1.1+.24*cheek;col[j+1]*=1.055-.13*cheek;col[j+2]+=.013*cheek
   }else if(/^(Curls|Beard)/.test(label)){
    const lock=.5+.5*norm[i+1],grain=.5+.5*Math.sin(128*x+17*Math.sin(y*8)+z*32);
    col[j]+=lock*(.016+.006*grain);col[j+1]+=.008*lock;col[j+2]+=.005*lock
   }else if(label.startsWith('Eye ')&&col[j]>col[j+1]*1.65&&col[j]>.019){
    col[j]*=1.26;col[j+1]*=1.14
   }
  }
  mesh.makeGeometryUnique();
  mesh.setVerticesData('position',Float32Array.from(pos));mesh.setVerticesData('normal',Float32Array.from(norm));
  mesh.setVerticesData('color',Float32Array.from(col));mesh.setIndices(indices);mesh.refreshBoundingInfo();
 }
 for(const m of root.getChildMeshes())if(m!==arm&&m.getTotalIndices())refine455(m);
 return sculpt453(arm)
}
// Each arm is swept continuously from inside the cuff through the wrist
// to the knuckles. The section axes follow the bend of the elbow.
// Stations in mm: centre, thickness, half-height, warmth and hinge influence.
function sculpt453(mesh,variant=false){
 const pos=[],colors=[],faces=[],weights=[],normals=[];
 const skin455=variant?B.Color3.FromHexString('#'+variant).asArray():[.237,.07,.024];
 for(const side of [1,-1]){
  const top=side===1;
  function sweep(rows,n,power=1,skin=skin455){
   const path=[],steps=variant?2:4;
   if(variant)n=Math.round(n*.75);
   for(let j=0;j<rows.length-1;j++){
    const a=rows[Math.max(0,j-1)],b=rows[j],c=rows[j+1],d=rows[Math.min(j+2,rows.length-1)];
    for(let k=0;k<steps;k++){
     const t=k/steps;
     path.push(b.map((v,i)=>v+.5*t*(c[i]-a[i]+t*(2*a[i]-5*v+4*c[i]-d[i]+t*(3*(v-c[i])+d[i]-a[i])))))
    }
   }
   path.push(rows.at(-1));
   const base=pos.length/3,curve=f=>Math.sign(f)*Math.abs(f)**power;
   path.forEach(([x,y,z,w,r,tone,weight=1],j)=>{
    const a=path[Math.max(0,j-1)],b=path[Math.min(path.length-1,j+1)];
    const tangent=new V(side*(b[0]-a[0]),b[1]-a[1],b[2]-a[2]).normalize();
    const axis=V.Cross(tangent,new V(0,1,0)).normalize(),up=V.Cross(axis,tangent);
    for(let i=0;i<n;i++){
     const angle=i*2*Math.PI/n,u=curve(Math.cos(angle)),v=curve(Math.sin(angle));
     const p=new V(side*x,y,z).add(axis.scale(w*u)).add(up.scale(r*v));
     pos.push(p.x*.001,p.y*.001,p.z*.001);
     weights.push(top?clamp(weight,0,1):0);
     const light=tone*(.95+.075*v+.035*u*side);
     colors.push(skin[0]*light,skin[1]*light,skin[2]*light,1);
     const l=base+j*n+i,m=base+j*n+(i+1)%n;
     if(j)faces.push(l-n,l,m,m,m-n,l-n);
     if(i&&i<n-1){
      if(!j)faces.push(base,l,m);
      if(j===path.length-1)faces.push(base+j*n,m,l)
     }
    }
   })
  }
  // Rounded outer elbow, fuller flexor near the elbow and a slender wrist.
  const arm=top?[
   [-333,1040,54,73,73,.67,0],[-338,994,84,80,76,.76,0],[-341,956,117,78,74,.92,.02],
   [-334,932,153,74,73,.99,.14],[-315,918,190,72,69,1,.32],[-281,918,228,71,73,1.01,.64],
   [-223,937,278,75,82,1.03,.91],[-157,960,310,70,80,1.05,1],[-79,989,326,62,68,1.04,1],
   [8,1016,327,52,55,1,1],[76,1034,293,44,47,1,1],[121,1041,258,41,43,.94,1]
  ]:[
   [-333,1036,66,75,75,.68],[-343,980,95,80,75,.79],[-343,927,120,76,72,.94],
   [-324,899,153,70,68,1],[-280,886,188,71,76,.98],[-219,885,219,76,85,.99],
   [-147,892,236,70,78,.94],[-72,915,241,60,65,.84],[10,949,237,52,55,.78],
   [79,986,228,44,47,.84],[121,1010,220,41,43,.91]
  ];
  const h=top?1043:1032,z=top?222:207;
  sweep([...arm,[149,h-3,z+13,39,48,.99,1],[185,h,z,38,60,1.03,1],[215,h+1,z-9,34,63,1.04,1],
    [233,h,z-14,29,59,.98,1],[245,h,z-19,19,51,.86,1],[250,h,z-22,10,39,.86,1]],36,.92);
  // Fingers wrap around the opposite upper arm, each with a different reach.
  for(let i=0;i<4;i++){
   const y=h+46-i*30,a=top?z:z+8,L=[80,91,84,65][i],r=[16,17,16,14][i];
   const finger=(t,dy,dz,w,tint)=>[218+L*t,y+dy,a+dz,r*w*1.12,r*w,tint];
   sweep([finger(-.08,0,-9,1.03,.94),finger(.23,0,-10,1.07,1.1),finger(.53,-1,-17,.96,1.05),
    finger(.68,-3,-21,.91,.96),finger(.88,-6,-29,.91,1.07),finger(1,-9,-36,.8,1.1),
    finger(1.084,-11,-43,.51,1),finger(1.11,-12,-46,.14,.94)],18,.88);
   sweep([finger(.81,-6,-13,.23,.9),finger(.89,-7,-13,.48,1),finger(1,-10,-18,.45,1),
    finger(1.05,-11,-22,.18,.96)].map(([x,y,z,w,r,t])=>[x,y,z,w*.34,r,t]),12,.83,skin455.map(f=>f*1.12+.044))
  }
  sweep([[144,h+19,z+9,19,19,.9],[166,h+38,z+4,25,26,1],[190,h+55,z-8,22,22,1.04],
   [212,h+68,z-23,18,19,1.02],[231,h+74,z-37,16,17,1.09],[241,h+75,z-45,10,11,1],[244,h+75,z-48,3,3,.93]],22,.94)
 }
 for(let i=0;i<faces.length;i+=3){const a=faces[i];faces[i]=faces[i+1];faces[i+1]=a}
 B.VertexData.ComputeNormals(pos,faces,normals);
 mesh.makeGeometryUnique();
 mesh.setVerticesData('position',Float32Array.from(pos));mesh.setVerticesData('normal',Float32Array.from(normals));
 mesh.setVerticesData('color',Float32Array.from(colors));mesh.setIndices(faces);mesh.refreshBoundingInfo();
 if(!variant)refine455(mesh,2,weights);
 const lift=bend(mesh,[-.32,.925,.182],i=>weights[i]);
 return (w,beat)=>lift(0,-.51*w,w*(.19+.22*beat))
}
