// Swept cross-sections. The centre line, breadth, depth and pigment vary independently.
// Rows are [height, lateral centre, depth centre, half width, half depth, optional colour].
// Longitudinal forms exchange height and depth. End caps share the last ring.
function form451(pos,rgb,faces,rows,colour,long=false,power=.88,count=24,shape=null){
 const base=pos.length/3,curve=v=>Math.sign(v)*Math.pow(Math.abs(v),power);
 rows.forEach(([h,x,z,w,d,shade],j)=>{
  const col=B.Color3.FromHexString('#'+(shade||colour));
  for(let i=0;i<count;i++){
   const a=i*2*Math.PI/count,u=curve(Math.cos(a)),v=curve(Math.sin(a));
   const point=[x+w*u,long?z+d*v:h,long?h:z+d*v];
   const f=(shape?.(point,a,j,u,v)??1)*(.96+.04*Math.cos(a*2+.8));
   pos.push(...point);rgb.push(col.r*f,col.g*f,col.b*f,1);
   const k=base+count*j+i,l=base+count*j+(i+1)%count;
   if(j)faces.push(k-count,k,l,l,l-count,k-count);
   if(i&&i<count-1){
    if(!j)faces.push(base,k,l);
    if(j===rows.length-1)faces.push(base+j*count,l,k)
   }
  }
 })
}
function companion451(part,brown,coat,ear,tan,toes){
 const ink='08050b',honey=brown?'b66629':'383339',cream=brown?'df9846':'fff1d1';
 const body=part('coat',0,0,0,w=>{
  // Haunch, tucked belly, shoulder blades and brisket form a single back line.
  w.form([[-.46,0,.531,.024,.036],[-.424,0,.51,.117,.137],[-.353,0,.497,.167,.178],[-.255,0,.502,.186,.193],[-.126,0,.517,.161,.157],[.015,0,.506,.158,.159],[.164,0,.505,.187,.209],[.26,0,.523,.194,.232],[.34,0,.553,.164,.209],[.41,0,.575,.103,.146],[.442,0,.582,.024,.061]],coat,true,brown?.87:1);
  w.form([[.402,0,.269,.105,.116],[.48,0,.263,.167,.151],[.588,0,.288,.184,.172],[.683,0,.314,.163,.147],[.772,0,.366,.147,.139],[.833,0,.386,.095,.104]],coat);
  for(const s of [-1,1]){
   w.form([[.35,.036*s,.375,.005,.009],[.434,.028*s,.401,.047,.032],[.536,.035*s,.444,.06,.029],[.617,.061*s,.437,.063,.037],[.66,.062*s,.41,.063,.032]],brown?tan:cream);
   for(let i=0;i<3;i++)w.form([[.4+.059*i,.178*s,.21+i*.023,.002,.003],[.492+.047*i,.142*s,.241+i*.022,.042,.069],[.632+.035*i,.101*s,.269+i*.023,.052,.059]],coat,false,.93,14)
  }
  w.form([[.629,0,.31,.178,.165],[.637,0,.309,.184,.174],[.686,0,.319,.177,.167],[.694,0,.322,.17,.159]],brown?'087468':'ce351d');
  w.form([[.546,0,.48,.005,.009],[.574,0,.483,.041,.01],[.611,0,.478,.037,.009],[.635,0,.47,.012,.009]],'ffad29');
  w.disc(0,.582,.492,.024,.021,.009,'fff3b3')
 });
 const head=part('head',0,.827,.39,w=>{
  w.form([[-.175,0,.05,.067,.069],[-.136,0,.029,.152,.139],[-.082,0,.008,.204,.179],[-.015,0,0,.223,.194],[.066,0,-.004,.217,.19],[.144,0,-.024,.192,.164],[.201,0,-.036,.137,.112],[.23,0,-.035,.059,.055],[.234,0,-.032,.004,.01]],coat,false,.84,32);
  // Bridge tapers to a soft triangular nose, with a separate jaw and curved tongue.
  w.form([[.106,0,-.054,.122,.09],[.177,0,-.064,.106,.072],[.229,0,-.067,.104,.068],[.287,0,-.074,.102,.063],[.327,0,-.069,.083,.049],[.349,0,-.067,.051,.026]],brown?'b25b22':'211f24',true,.78);
  w.form([[.304,0,-.036,.047,.021],[.333,0,-.038,.077,.044],[.366,0,-.039,.068,.042],[.382,0,-.032,.032,.019]],ink,true,.72,24,(p,a,j,u,v)=>{p[0]*=1+.28*v});
  w.form([[.16,0,-.128,.115,.045],[.229,0,-.14,.101,.045],[.306,0,-.15,.079,.028],[.329,0,-.147,.046,.014]],ear,true);
  w.form([[.241,0,-.132,.045,.01],[.3,0,-.147,.051,.014],[.329,0,-.174,.047,.014],[.342,0,-.193,.036,.011],[.345,0,-.201,.012,.005]],'f16d66',true);
  for(const s of [-1,1]){
   // Narrow whisker pads on either side of the bridge.
   w.form([[.21,s*.06,-.081,.038,.032],[.267,s*.063,-.083,.05,.042],[.317,s*.055,-.087,.043,.033],[.34,s*.04,-.075,.018,.017]],brown?'c07335':'343138',true,.91,14);
   if(brown){
    w.form([[-.215,s*.246,-.043,.013,.043],[-.186,s*.251,-.036,.045,.091],[-.112,s*.256,-.026,.062,.116],[.015,s*.239,-.013,.062,.112],[.107,s*.215,-.032,.064,.097],[.163,s*.177,-.049,.047,.069],[.17,s*.151,-.051,.027,.041]],ear,false,.93,28,(p,a,j,u,v)=>{p[0]+=s*.017*v*v;return .9+.09*Math.cos(a*5)});
   }else{
    w.form([[.045,s*.134,-.034,.099,.076],[.115,s*.149,-.056,.107,.067],[.198,s*.184,-.071,.081,.057],[.292,s*.219,-.079,.046,.034],[.362,s*.23,-.054,.014,.014],[.373,s*.226,-.05,.004,.004]],ear);
    w.form([[.121,s*.164,.001,.047,.018],[.166,s*.179,-.004,.057,.021],[.252,s*.208,-.03,.03,.014],[.327,s*.226,-.036,.004,.009]],'643839')
   }
   for(let i=0;i<2;i++)w.form([[-.124+i*.043,.233*s,-.036,.003,.004],[-.055+i*.044,.178*s,.009,.047,.091],[.037+i*.04,.132*s,.022,.049,.09]],coat,false,.91,14);
   w.form([[.087,s*.104,.151,.028,.012],[.104,s*.111,.151,.046,.017],[.122,s*.116,.131,.026,.012]],honey);
   w.ball(s*.111,-.011,.159,.091,.103,.061,ink);
   w.ball(s*.111,-.002,.174,.068,.078,.042,'39180b');
   w.ball(s*.107,.011,.182,.051,.062,.037,'070408');
   w.ball(s*.097,.044,.199,.021,.021,.011,'fffdf3');
   w.ball(s*.12,.023,.197,.009,.009,.009,'ffddab');
   for(let i=0;i<3;i++)w.ball(s*(.058+i*.014),-.091+i%2*.016,.319-.011*i,.009,.01,.013,ear)
  }
 });
 const legs=[];
 for(const s of [-1,1])for(const end of [-1,1]){
  const rear=end<0,sock=rear?brown?tan:coat:toes;
  const leg=part('paw',s*.115,.51,end*.264,w=>{
   w.form([[-.507,0,.042,.052,.082,sock],[-.489,0,.044,.061,.093,sock],[-.456,0,.031,.061,.079,sock],[-.418,0,.002,.046,.049,sock],[-.369,0,rear?-.025:-.008,.04,.044,sock],[-.321,0,rear?-.044:-.009,.043,.046],[-.245,0,rear?-.009:-.016,.052,.055],[-.179,0,rear?.037:-.017,.066,.077],[-.092,0,.008,.078,rear?.111:.074],[.004,0,-.008,.082,.096],[.069,0,-.017,.057,.067],[.108,0,-.021,.018,.021]],coat,false,.82,24,(p,a,j,u,v)=>{if(j<3&&v>0)p[2]+=.007*Math.cos(u*9)});
   for(let j=-1;j<=1;j++){
    const x=j*.031,z=.104-.012*Math.abs(j);
    w.form([[-.506,x,z,.013,.018],[-.49,x,z,.018,.034],[-.472,x,z-.008,.017,.028],[-.461,x,z-.02,.007,.01]],sock,false,.8,12)
   }
  });legs.push([leg,s*end,end])
 }
 const tail=part('tail',0,.574,-.365,w=>{
  const rings=[];
  for(let i=0;i<=22;i++){
   const t=i/22,r=(brown?.067:.052)*Math.pow(1-t,.52)*(.91+.26*Math.sin(t*5))+.003;
   rings.push([-.442*t,.07*t*t,.168*t+.139*t*t,r,r*(1.1+t*.49),brown&&i>14?tan:coat])
  }
  w.form(rings,coat,true,.91,18)
 });
 return {coatMesh:body,head,legs,tail}
}

// Firstlight's Newcomer bind mesh. Preserve the authored eye rigs, animation tracks,
// expression, scarf, buttons, tools and satchel. Rebuild the contours on those same joints.
function tailor451(){
 for(const mesh of [...lib.Newcomer.meshes,...lib.Pip.meshes,...lib.Clover.meshes,...lib.Buttercup.meshes]){
  const name=mesh.name;
  if(!['Poll','Belly','Breast','HenHead','Head','Chest','ArmL','ArmR','ThighR','ThighL','KneeR','KneeL'].includes(name))continue;
  if(lib.Pip.meshes.includes(mesh)&&name!=='Head')continue;
  const p=Array.from(mesh.getVerticesData('position')),c=Array.from(mesh.getVerticesData('color'));
  const side=name.endsWith('L')?1:-1;
  let idx=Array.from(mesh.getIndices());
  function cut(start,end){
   const kept=[];
   for(let i=0;i<idx.length;i+=3)if(idx[i]<start||idx[i]>=end)kept.push(idx[i],idx[i+1],idx[i+2]);
   idx=kept
  }
  const form=(...args)=>form451(p,c,idx,...args);
  if(name==='Poll'&&p.length===1900*3){
   // A single loose forelock above Buttercup's blaze, bound to her animated skull.
   cut(1678,1900);
   for(let k=-1;k<=1;k++){
    const x=.1*k;
    form([[.247+k*.045,x-.041,.546,.005,.009],[.303+k*.03,x+.006,.514,.047,.046],[.385,x+.015,.434,.073,.072],[.445,x*.76,.354,.078,.091],[.459,x*.61,.292,.043,.068],[.411,x*.44,.244,.018,.022]],'ffe6bb')
   }
   for(let i=0;i<=511;i++){
    const j=3*i,y=p[j+1];
    p[j]*=1-.19*clamp((.052-y)*3,0,1)
   }
   for(let i=676;i<=941;i++){
    const j=3*i;p[j]*=1+.086*Math.cos(16*(p[j+1]+.11))
   }
  }else if(name==='Belly'&&p.length===2684*3){
   for(let i=0;i<2170;i++){
    const j=i*3,z=p[j+2];
    p[j]*=1-.095*Math.exp(-((z+.23)**2)*16)+.05*Math.sin(6*z);
    p[j+1]+=.042*Math.sin(z*5.2)+.044*Math.max(0,-z)
   }
  }else if(name==='HenHead'&&p.length===479*3){
   cut(216,372);
   form([[-.043,0,.227,.008,.014],[-.02,0,.248,.031,.061],[.019,0,.246,.038,.068],[.038,0,.241,.024,.041],[.063,0,.272,.032,.077],[.087,0,.244,.029,.051],[.118,0,.235,.03,.067],[.151,0,.227,.024,.053],[.177,0,.218,.004,.008]],'c9210c',true)
  }else if(name==='Breast'&&p.length===679*3){
   cut(211,679);
   for(let i=0;i<211;i++){
    const j=i*3,z=p[j+2];p[j+1]+=.088*Math.max(0,-z*4)**2;p[j]*=1+.73*z
   }
   for(const s of [-1,1]){
    for(let k=0;k<4;k++){
     const y=.013+k*.043,x=s*(.171+k*.009);
     form([[-.248,y*.52*s+.084*s,y+.094,.001,.003],[-.147,x*.91,y+.044,.023,.039],[-.057,x,y+.011,.041,.054],[.049,x,y+.004,.044,.06],[.126,x*.9,y+.045,.021,.028],[.143,x*.82,y+.046,.004,.007]],k%2?'d5873f':'edaa55',true,.89,16)
    }
   }
   for(let k=-2;k<=2;k++){
    const x=k*.052;
    form([[.078,x,-.146,.031,.054],[.182,x,-.233,.052,.073],[.286,x*1.07,-.317,.048,.049],[.351-.026*Math.abs(k),x*1.14,-.315,.029,.036],[.369-.026*Math.abs(k),x*1.19,-.295,.003,.006]],k%2?'953b10':'c4641b')
   }
  }else if(name==='Head'&&p.length===3462*3){
   cut(1426,2698);cut(3002,3138);cut(3164,3300);
   for(let i=-4;i<=4;i++){
    const x=.05*i,z=.212-.097*(i/4)**2;
    const y=.302-.12*(i/4)**4+.027*Math.sin(i*2);
    form([[y,x-.021,z-.017,.002,.007],[y+.032,x+.01,z,.034,.027],[.361,.96*x+.023,z-.014,.058,.045],[.42,.72*x,z-.063,.073,.068]],i%2?'79280e':'69210a')
   }
   for(const s of [-1,1]){
    const braid=[];
    for(let i=0;i<=18;i++){
     const t=i/18;
     braid.push([-.019+t*.306,s*(.226-.042*t+.009*Math.sin(t*13)),.04+.018*Math.sin(t*5),.033+.026*t,.041+.039*t])
    }
    form(braid,'76250e',false,.88,24,(q,a,j)=>{const f=Math.sin(3*a+j*1.16);q[0]+=.008*f*Math.cos(a);q[2]+=.008*f*Math.sin(a);return .84+.155*f})
   }
  }else if(name==='Head'&&p.length===5182*3){
   // Replace the round hair sections with a swept fringe and fluted nape.
   cut(1813,5098);
   for(let i=0;i<1218;i++){
    const j=3*i,x=p[j],y=p[j+1],z=p[j+2];
    const jaw=clamp((.179-y)*5.4,0,1);
    p[j]*=1-.22*jaw+.046*Math.exp(-((y-.174)**2)*210);
    p[j+1]+=.019*jaw*jaw;
    p[j+2]+=.017*jaw+.009*Math.exp(-((Math.abs(x)-.133)**2+(y-.17)**2)*250)
   }
   form([[.047,0,-.117,.154,.079],[.079,0,-.116,.201,.112],[.148,0,-.108,.244,.142],[.237,0,-.086,.263,.175],[.323,0,-.031,.269,.213],[.399,0,-.008,.249,.213],[.471,0,-.013,.199,.155],[.511,0,-.024,.085,.083]],'0b0408',false,.92,64,(q,a,j,u,v)=>{
    const strand=Math.sin(14*a+q[1]*6);
    q[1]+=.021*strand*Math.max(0,1-j/4);
    q[2]+=.009*strand*v;return .89+strand*.18
   });
   for(const s of [-1,1]){
    for(let k=0;k<4;k++){
     const x=s*(.217-.015*k),z=.099-.076*k,y=.114-.022*k;
     form([[y,x+s*.035,z-.036,.003,.005],[y+.05,x+s*.024,z,.029,.042],[y+.105,x+s*.018,z+.016,.048,.06],[.311,x,z+.003,.055,.078],[.393,.79*x,z-.023,.049,.062],[.465,.61*x,z-.02,.015,.021]],k%2?'100609':'0b0408',false,.87,20,(q,a,j)=>1+.19*Math.sin(3*a+.83*j))
    }
   }
   for(let i=0;i<6;i++){
    const x=-.213+.082*i,edge=Math.abs(x)/.215,z=.242-.094*edge*edge;
    const y=.31-.071*edge**3+.022*Math.sin(4*i);
    form([[y,x-.032,z-.015,.003,.005],[y+.034,x-.004,z+.001,.037,.021],[y+.067,x+.014,z-.009,.067,.038],[.427,.78*x+.038,z-.038,.074,.058],[.474,.7*x+.038,z-.084,.05,.042]],i%2?'100609':'0c0407',false,.97,22,(q,a,j)=>1+.21*Math.sin(3*a-.42*j))
   }
  }else if(name==='Chest'&&p.length===6330){
   cut(100,460);
   for(const side of [-1,1]){
    const seam=[];
    for(let j=0;j<8;j++)seam.push([.14+j*.012,side*.121,.106-.005*Math.cos(j*.48),.002,.003]);
    form(seam,'b99252',false,.83,8)
   }
   form([[-.045,0,-.003,.139,.092],[-.021,0,0,.168,.113],[.005,0,0,.171,.115],[.028,0,0,.161,.109],[.059,0,0,.154,.106],[.097,0,0,.16,.111],[.173,0,.003,.163,.119],[.247,0,0,.177,.121],[.295,0,-.002,.183,.11],[.324,0,-.001,.161,.096],[.361,0,0,.093,.078]],'022e2c',false,.87,40,(q,a,j)=>{
    q[1]+=.008*Math.cos(3*a+.16*j);
    return 1+.056*Math.sin(9*a+.8*j)
   });
   for(const s of [-1,1]){
    const x=s*.086;
    form([[.137,x,.1,.023,.008],[.157,x,.099,.039,.012],[.218,x,.099,.041,.011],[.226,x,.1,.043,.012,'075252']], '033937',false,.67,16)
   }
  }else if(name.startsWith('Arm')&&p.length===569*3){
   // Curled fingertips around a palm-width tool shaft with separate knuckles.
   cut(0,253);cut(455,569);
   for(let i=0;i<4;i++){
    const x=.045+i*.019,base=-.34+.006*Math.abs(i-1),z=.077-.003*i;
    form([[base,side*x,z-.012,.004,.006],[base+.009,side*x,z,.01,.016],
     [base+.023,side*x,z+.006,.011,.016],[base+.038,side*x,z+.002,.011,.014],
     [base+.054,side*x,z-.013,.009,.01]],'ab421e',false,.84,12)
   }
   const arm=(rows,col)=>form(rows.map(([y,x,z,w,h,t])=>[y,x*side,z,w,h,t]),col,false,.89,24);
   arm([[-.28,.074,.044,.038,.042],[-.239,.07,.033,.042,.045],[-.19,.061,.019,.054,.051],[-.123,.045,.002,.047,.05]],'a73716');
   arm([[-.175,.058,.017,.054,.056,'966735'],[-.164,.057,.016,.069,.072],[-.132,.054,.012,.071,.073],[-.118,.052,.01,.061,.063,'ab813e'],[-.104,.05,.009,.068,.066],[-.04,.029,.002,.079,.071],[.004,.013,0,.072,.066],[.041,.006,0,.044,.049],[.055,0,0,.011,.015]],'d2b273')
  }else if(name.startsWith('Thigh')){
   idx=[];
   form([[-.267,side*.015,.002,.053,.066],[-.212,side*.015,.009,.059,.067],[-.18,side*.012,.008,.068,.066],[-.163,side*.011,.006,.066,.067],[-.075,side*.008,0,.073,.082],[-.017,0,-.008,.076,.091],[.049,0,-.008,.071,.08],[.075,0,-.006,.047,.056]],'18180c',false,.85,24,(q,a,j)=>1+.059*Math.cos(6*a+j))
  }else if(name.startsWith('Knee')){
   for(let i=0;i<p.length;i+=3){
    const f=clamp((-.21-p[i+1])*8,0,1);
    p[i]*=1+.095*f;p[i+2]+=f*Math.max(p[i+2],0)*.11
   }
   form([[-.239,0,.006,.066,.078],[-.22,0,.004,.076,.083],[-.197,0,.003,.077,.084],[-.19,0,.003,.071,.076]],'662711',false,.84);
   form([[-.191,0,.005,.067,.076],[-.179,0,.004,.072,.079],[-.164,0,.004,.071,.078],[-.157,0,.003,.063,.07]],'c78f43')
  }else continue;
  const n=[];B.VertexData.ComputeNormals(p,idx,n);
  mesh.setVerticesData('position',new Float32Array(p));
  mesh.setVerticesData('color',new Float32Array(c));
  mesh.setVerticesData('normal',new Float32Array(n));
  mesh.setIndices(idx);mesh.refreshBoundingInfo()
 }
}
