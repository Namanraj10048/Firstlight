// M45.5. Keep each actor's original pivots, expression tracks and skin colours.
// Bisect selected edges once per mesh, sharing new vertices between both faces.
// Priority goes to long curved spans. Preserve the cuts between hard surfaces.
function refine455(m,factor=2,weights=null){
 const v=m.getVerticesData('position'),n=m.getVerticesData('normal'),c=m.getVerticesData('color'),ix=m.getIndices();
 // Exact M45.5 topology. Store edges in a flat table and keep insertion
 // order for tied scores, including the last partially selected ring.
 const count=v.length/3,cap=ix.length;
 const a=new Uint32Array(cap),b=new Uint32Array(cap),ids=new Uint32Array(cap);
 const score=new Float64Array(cap),uses=new Uint32Array(cap);
 const mask=(1<<Math.ceil(Math.log2(cap*1.5)))-1,slots=new Uint32Array(mask+1);
 let edges=0;
 for(let j=0;j<cap;j++){
  let x=ix[j],y=ix[j%3===2?j-2:j+1];
  if(y<x){const t=x;x=y;y=t}
  let slot=(Math.imul(x,73856093)^Math.imul(y,19349663))&mask;
  while(slots[slot]&&(a[slots[slot]-1]!==x||b[slots[slot]-1]!==y))slot=(slot+1)&mask;
  if(!slots[slot]){
   const k=edges++;slots[slot]=k+1;a[k]=x;b[k]=y;
   const u=3*x,w=3*y;
   const dot=n[u]*n[w]+n[u+1]*n[w+1]+n[u+2]*n[w+2];
   const length=(v[u]-v[w])**2+(v[u+1]-v[w+1])**2+(v[u+2]-v[w+2])**2;
   score[k]=length*(.045+Math.max(0,1-dot))*(dot<.28?.01:1)
  }
  ids[j]=slots[slot]-1;uses[ids[j]]++
 }
 // Stable descending radix sort of the nonnegative Float64 edge weights.
 // Reuse the retired hash table for scratch and then midpoint indices.
 let order=new Uint32Array(edges),tmp=slots;
 for(let i=0;i<edges;i++)order[i]=i;
 const bytes=new Uint8Array(score.buffer),bins=new Uint32Array(256);
 const little=new Uint8Array(new Uint16Array([1]).buffer)[0];
 for(let pass=0;pass<8;pass++){
  const shift=little?pass:7-pass;
  bins.fill(0);
  for(let j=0;j<edges;j++)bins[bytes[(j<<3)+shift]]++;
  for(let j=255,s=0;j>=0;j--){const len=bins[j];bins[j]=s;s+=len}
  for(let j=0;j<edges;j++){
   const id=order[j];tmp[bins[bytes[(id<<3)+shift]]++]=id
  }
  const swap=order;order=tmp;tmp=swap
 }
 let growth=0,k=0;
 while(k<edges&&growth<ix.length/3*(factor-1))growth+=uses[order[k++]];
 const size=count+k,mid=slots;mid.fill(0,0,edges);
 const p=new Float32Array(size*3),norm=new Float32Array(size*3),col=new Float32Array(size*4);
 p.set(v);norm.set(n);col.set(c);
 for(let j=0;j<k;j++){
  const id=order[j],x=a[id],y=b[id],u=x*3,w=y*3,t=count+j;
  mid[id]=t;
  let dot=0,da=0,db=0;
  for(let i=0;i<3;i++){
   const d=v[w+i]-v[u+i];
   dot+=n[u+i]*n[w+i];da+=d*n[u+i];db+=d*n[w+i]
  }
  const scale=dot>.35&&da*db<0?.117:0,inv=1/Math.sqrt(Math.max(.001,2+2*dot));
  for(let i=0;i<3;i++){
   p[t*3+i]=(v[u+i]+v[w+i])*.5+scale*(db*n[w+i]-da*n[u+i]);
   norm[t*3+i]=dot<-.99?n[u+i]:(n[u+i]+n[w+i])*inv
  }
  for(let i=0;i<4;i++)col[t*4+i]=(c[x*4+i]+c[y*4+i])*.5;
  if(weights)weights[t]=(weights[x]+weights[y])*.5
 }
 const faces=new Uint32Array(ix.length+3*growth);
 let cursor=0;
 function tri(i,j,l){faces[cursor++]=i;faces[cursor++]=j;faces[cursor++]=l}
 function cut(i,j,l,d,e){tri(i,d,l);tri(d,j,e);tri(d,e,l)}
 for(let j=0;j<ix.length;j+=3){
  const x=ix[j],y=ix[j+1],z=ix[j+2],d=mid[ids[j]],e=mid[ids[j+1]],f=mid[ids[j+2]];
  if(d&&e&&f){tri(x,d,f);tri(d,y,e);tri(f,e,z);tri(d,e,f)}
  else if(d&&e)cut(x,y,z,d,e);
  else if(e&&f)cut(y,z,x,e,f);
  else if(f&&d)cut(z,x,y,f,d);
  else if(d){tri(x,d,z);tri(d,y,z)}
  else if(e){tri(y,e,x);tri(e,z,x)}
  else if(f){tri(z,f,y);tri(f,x,y)}
  else tri(x,y,z)
 }
 const hair=/Curls|Beard|Silver hair|head|Poll|Woolly|Chestnut/.test(m.name);
 const cloth=/Dress|Rosehip|Linen|Sleeves|Chest|apron|Shawl|trousers|Boots/.test(m.name);
 if(hair||cloth)for(let i=0;i<size;i++){
  const x=p[3*i],y=p[3*i+1],z=p[3*i+2],up=norm[3*i+1];
  const strand=Math.sin(x*142+z*84+4*Math.sin(y*14+x*9));
  const f=hair?1+.065*strand+.085*up:1+.039*Math.cos(y*249)+.054*Math.sin(x*63+z*57+3*Math.sin(y*9));
  for(let q=0;q<3;q++)col[4*i+q]*=f
 }
 m.makeGeometryUnique();
 m.setVerticesData('position',p);m.setVerticesData('normal',norm);m.setVerticesData('color',col);
 m.setIndices(faces);m.refreshBoundingInfo()
}
function character455(root){
 for(const m of [root,...root.getChildMeshes()])if(m.getTotalIndices?.()&&m.isVisible)refine455(m)
}
// Raised embroidery, brooches and hems live on the same parent as their garment.
function sprig455(w,x,y,z,k,petal='fff1b2'){
 for(let j=0;j<7;j++){
  const a=j*Math.PI*2/7;
  w.form([[-.13,0,0,.11,.09],[.26,0,0,.25,.15],[.63,0,0,.28,.12],[.84,0,0,.13,.09],[.86,0,0,.035,.04]],petal,false,.88,8,q=>{
   const [u,v,d]=q;
   q[0]=x+k*(Math.cos(a)*u+Math.sin(a)*v);
   q[1]=y+k*(Math.cos(a)*v-Math.sin(a)*u);
   q[2]=z+k*(d+.15*v*v)
  })
 }
 w.form([[z-.13*k,x,y,.19*k,.19*k],[z+.13*k,x,y,.33*k,.33*k],[z+.23*k,x,y,.22*k,.22*k]],'e69221',true,.96,12)
}
function trim455(m,draw){
 const w=workshop();draw(w);
 const deco=w.finish('Needlework');
 deco.parent=m;deco.layerMask=m.layerMask;deco.material=m.material;deco.isPickable=false;
 return deco
}
function cast455(){
 for(const name of ['Pip','Martha','Buttercup','Clover']){
  const root=lib[name].root;
  character455(root);
  if(name==='Pip'||name==='Martha')for(const m of root.getChildMeshes())m.material=mats[13]
 }
 trim455(lib.Clover.meshes.find(m=>m.name==='Breast'),w=>{
  for(const s of [-1,1])for(let j=0;j<3;j++){
   const x=s*(.174+j*.014);
   w.form([[-.28+j*.039,x*.77,.254-j*.039,.004,.007],[-.179,x,.206-.046*j,.044,.039],[-.061,x,.15-.046*j,.049,.051],[.029,x*.82,.11-.036*j,.029,.029]],['dfac6c','f3d497','fff4cd'][j],true,.93,10)
  }
 });
 trim455(lib.Buttercup.meshes.find(m=>m.name==='Poll'),w=>{
  for(let j=-2;j<=2;j++){
   const x=.046*j;
   w.form([[.242+.028*j,x-.023,.536,.003,.005],[.295,x+.001,.52,.021,.026],[.351,x+.009,.469,.03,.041],[.418,x,.381,.026,.038],[.447,x*.73,.328,.013,.02]],j%2?'f4cf91':'fff0bf',false,.86,12)
  }
 });
 trim455(lib.Pip.meshes.find(m=>m.name==='Head'),w=>{
  sprig455(w,.146,.453,.207,.061);
  for(let i=-12;i<=12;i++){
   const a=.115*i,x=.319*Math.sin(a),z=.304*Math.cos(a);
   w.beam(x,.39,z,x+.018*Math.cos(a),.392,z-.018*Math.sin(a),.004,'a46427')
  }
 });
 trim455(lib.Martha.meshes.find(m=>m.name==='Rosehip shawl'),w=>{
  for(const s of [-1,1]){
   for(let i=0;i<5;i++){
    const a=.36+i*.171;
    const x=.329*Math.sin(a),z=.251*Math.cos(a);
    w.beam(s*x,.773+.041*i/5,z,s*(x+.017),.799+.041*i/5,z-.005,.011,'ffd488')
   }
  }
 });
 trim455(lib.Martha.meshes.find(m=>m.name==='Silver hair_primitive0'),w=>{
  sprig455(w,-.2,.112,.142,.063,'ef8973');
  sprig455(w,-.236,.064,.118,.039)
 });
}
function dog455(d){
 const m=d.head;
 trim455(m,w=>{
  for(const s of [-1,1]){
   for(let j=0;j<3;j++){
    const x=s*(.165+.023*j),y=-.018-j*.028;
    w.form([[y-.081,x+.042*s,.072,.004,.009],[y-.043,x+.018*s,.076,.025,.041],[y,x-.012*s,.07,.03,.05],[y+.031,x-.024*s,.066,.014,.031]],d.name==='Evee'?'111725':'57260d',false,.84,10)
   }
   w.form([[.366,.037*s,-.035,.012,.007],[.374,.037*s,-.034,.01,.006],[.376,.036*s,-.034,.005,.003]],'010102',true,.8,8)
  }
 })
}
// Hips, shoulder, jowl, ankles and ears have separate profile stations.
// Long profiles run tail to nose. Keep all feet on the original contact plane.
function pasture455(i){
 const w=workshop(),{form,ball}=w,c=herd18[i][8],duck=i===1,bun=i===2,neck=i===3;
 const y=neck?1.14:duck?.5:bun?.46:.74,cream='fff2cc',ink='2a1720',gold='ffb431';
 const scallop=(p,a,j,u,v)=>{
  const crimp=Math.sin(13*a+.29*j)*Math.cos(j*1.73);
  if(neck){p[0]+=.014*u*crimp;p[1]+=.015*v*crimp}
  return 1+.078*crimp+.07*v
 };
 const back=[];
 for(let j=0;j<=18;j++){
  const t=j/18,f=Math.sin(t*Math.PI)**.51;
  back.push([-.423+.81*t,0,.423+.044*Math.cos(4*t)+.045*t,.006+.293*f*(1+.09*Math.cos(5*t)),.008+f*(bun?.273:duck?.209:.258)])
 }
 form(back,duck?'a88159':c,true,.91,32,scallop);
 if(neck||!i)form([[.37,0,.205,.198,.17],[.512,0,.221,.228,.212],[.655,0,.244,.188,.184],[y-.085,0,.291,.152,.175],[y+.04,0,.33,.141,.134]],c,false,.87,24,(p,a,j,u,v)=>{p[0]+=.012*u*Math.sin(a*12+j);return 1+.081*Math.cos(a*12+j)});
 form([[y-.19,0,.412,.054,.086],[y-.154,0,.391,.153,.167],[y-.091,0,.374,.209,.198],[y+.009,0,.358,.233,.214],[y+.082,0,.336,.216,.21],[y+.153,0,.316,.189,.187],[y+.213,0,.314,.117,.127],[y+.227,0,.301,.03,.037]],c,false,.92,28);
 if(duck){
  form([[.475,0,y-.07,.064,.045],[.563,0,y-.07,.114,.055],[.661,0,y-.085,.139,.034],[.722,0,y-.096,.098,.02],[.739,0,y-.094,.048,.009]],gold,true,.73,18);
  form([[.514,0,y-.114,.056,.014],[.652,0,y-.121,.118,.018],[.713,0,y-.115,.086,.013]],'c46c23',true,.89,14)
 }else{
  form([[.435,0,y-.079,.097,.074],[.545,0,y-.075,.15,.108],[.607,0,y-.072,.133,.085],[.655,0,y-.057,.092,.062],[.664,0,y-.052,.048,.036]],cream,true,.87,20);
  form([[y-.073,0,.667,.009,.006],[y-.048,0,.658,.041,.019],[y-.028,0,.655,.048,.019],[y-.02,0,.652,.029,.011]],bun?'c36667':ink,false,.78,14)
 }
 for(const s of [-1,1]){
  ball(s*.124,y+.005,.527,.077,.105,.06,ink);
  ball(s*.12,y+.061,.555,.024,.029,.016,'fffbea');
  if(duck){
   for(let j=0;j<4;j++){
    const r=s*(.225+.017*j),h=.516-.048*j;
    form([[-.41+.041*j,r*.66,h+.056,.004,.008],[-.21,r,h,.046,.058],[0,r,h-.015,.061,.065],[.174,r*.83,h-.013,.036,.038]],['704733','8c5439','297072','efe2ba'][j],true,.9,14)
   }
  }else{
   const len=bun?.443:neck?.212:.152,spread=bun?.096:neck?.077:.174;
   for(const inner of [false,true]){
    const rows=[];
    for(let j=0;j<=8;j++){
     const t=inner?.16+.7*j/8:j/8,f=.009+Math.sin(Math.PI*j/8)**.71*(inner?.036:.066);
     rows.push([y+.115+t*len,s*(.121+spread*t),.304+.053*Math.sin(3*t)+(inner?.041:0),f,inner?.016:.048])
    }
    form(rows,inner?'e49386':c,false,.88,14)
   }
   if(!i)form([[y+.14,s*.086,.303,.041,.041],[y+.223,s*.088,.287,.046,.048],[y+.315,s*.115,.235,.026,.024],[y+.397,s*.126,.172,.006,.004]],'835432',false,.9,16);
   w.beam(0,y-.074,.662,.032*s,y-.095,.651,.007,'864939')
  }
  for(const z of duck?[0]:[-.209,.21]){
   const x=s*.15;
   form([[0,x,z+.031,.064,.079],[.038,x,z+.034,.077,duck?.135:.094],[.08,x,z,.061,.061],[.137,x,z-.012,.047,.053,c],[.232,x,z,.06,.068,c],[.315,x,z,.087,.093,c],[.438,x,z,.093,.1,c]],duck?gold:bun?cream:ink,false,.79,16)
  }
 }
 if(neck||bun||!i){
  for(let j=-2;j<=2;j++){
   const x=.056*j,h=y+.156-.009*j*j;
   form([[h-.041,x-.026,.512,.004,.009],[h,x,.477,.046,.058],[h+.066,x,.42,.061,.088],[h+.095,x-.016,.364,.041,.055],[h+.087,x-.026,.303,.016,.023]],neck?'fff1d1':c,false,.88,14)
  }
 }
 form([[-.523,0,.569,.016,.016],[-.477,0,.519,.073,.068],[-.406,0,.473,.096,.109],[-.344,0,.427,.061,.073]],cream,true,.9,16);
 if(!duck&&!bun){
  w.disc(0,y-.208,.299,.39,.054,.395,'b34936');
  ball(0,y-.26,.507,.068,.081,.055,gold)
 }
 const m=w.finish('Pasture · '+herd18[i][0]);
 refine455(m,2*[7100,4880,6916,10092][i]/(m.getTotalIndices()/3));
 return m
}
function woods455(a,i,fur){
 const owl=i===3;
 a.form([[-.322,0,.019,.049,.062],[-.22,0,.061,.174,.163],[-.05,0,.061,.225,.222],[.136,0,.09,.208,.213],[.239,0,.24,.124,.112]],fur,true,.85,20);
 a.form([[.192,0,.241,.061,.077],[.236,0,.245,.187,.179],[.321,0,.222,.228,.215],[.427,0,.208,.204,.192],[.516,0,.198,.137,.126],[.555,0,.188,.045,.058]],fur,false,.92,22);
 if(!owl)a.form([[-.19,0,.156,.057,.069],[-.34,0,.183,.094,.117],[-.441,0,.247,.116,.143],[-.461,0,i?.433:.325,.085,.113,i===2?'fff0d2':fur],[-.423,0,i?.652:.361,.017,.044,i===2?'fff0d2':fur]],i?fur:'fff6df',true,.91,18);
 a.form([[.36,0,.203,.128,.135],[.421,0,.2,.139,.1],[.493,0,.205,.072,.04]],'ffebc4',true,.91,16);
 a.ball(0,.199,.481,.07,.047,.037,owl?'e99326':'271b1a');
 for(const s of [-1,1]){
  const x=s*.133;
  a.form([[.407,x,.21,.059,.044],[.51,x*1.17,.217,.067,.053],[i?.61:.738,x*1.36,.219,.035,.034],[i?.643:.797,x*1.43,.198,.005,.012]],fur,false,.83,14);
  if(owl)a.ball(.114*s,.23,.416,.197,.196,.087,'ffda65');
  a.ball(.112*s,.258,.422,owl?.091:.063,owl?.1:.072,.058,'231728');
  a.ball(.104*s,.299,.446,.017,.017,.014,'fff9de');
  for(const j of [-1,1])a.form([[-.31,x,j*.17+.034,.054,.089],[-.259,x,j*.17+.02,.069,.09],[-.179,x,j*.17,.045,.047],[.08,x,j*.17,.076,.084]],fur,false,.86,14)
 }
}

// Small architectural pieces are batched into the building that owns them.
// No additional colliders, door targets, shadow casters or render loops.
function window455(w,x,y,z,side,paint){
 const wood='563222',trim='f4d092';
 w.box(x,y-.091,z,1.29,.095,.366,wood);
 w.box(x,y-.035,z,.996,.064,.334,trim);
 for(let j=-3;j<=3;j++){
  const a=x+.152*j;
  w.box(a,y,z+side*.04,.146,.171,.252,j%2?paint:'874128');
  for(let k=0;k<5;k++)w.blade(a,y+.123,z+side*.06,j*2+k*1.25,.193,.074+.068*Math.cos(j+k),.046,k%2?'477232':'719431');
  if(j%2===0)sprig455(w,a,y+.193+.044*Math.sin(j*2),z+side*.184,.087,j%4?'ffdb75':'fffada')
 }
 for(const h of [.013,.134])w.box(x,y+h,z+side*.173,1.12,.031,.021,wood)
}
function cottage455(){
 const w=workshop(),root=lib.Cottage.root,trim='ffe2a1';
 for(const s of [-1,1]){
  const X=s*1.736;
  window455(w,X,.893,.391,1,'b85e32');
  for(const k of [-1,1]){
   const x=X+k*.64;
   for(let j=0;j<8;j++)w.box(x,1.163+.114*j,.241,.237,.082,.061,j%2?'216054':'296d5e');
   for(const y of [1.124,2.053])w.box(x,y,.265,.264,.053,.047,'583023')
  }
  w.box(X,2.165,.195,1.694,.097,.277,'4b2b26');
  w.box(X,2.257,.213,1.77,.052,.282,'ae6640');
  for(const dx of [-.435,.435]){
   w.box(X+dx,1.131,.239,.052,1.031,.122,'f9e3b5');
   w.beam(X+dx,2.053,.204,X+dx,2.187,.385,.047,'805333')
  }
  // Narrow seams, pegs and a double fascia follow the bowed roof.
  const eave=x=>5.302-.846*x+.063*x*x;
  for(let j=0;j<10;j++){
   const a=j*.322,b=a+.337;
   w.beam(s*a,eave(a),.739,s*b,eave(b),.739,.113,['b44728','a53a22','c15c34'][j%3],.213);
   w.beam(s*a,eave(a)-.109,.77,s*b,eave(b)-.109,.77,.047,trim,.093);
   if(j%2===0)w.ball(s*b,eave(b)-.208,.732,.055,.058,.043,'e6ab57')
  }
  for(let j=0;j<9;j++){
   const x=s*(.205+.301*j),h=eave(Math.abs(x))-.231;
   w.box(x,h-.127,.417,.089,.156,.548,'663728')
  }
  for(let j=0;j<14;j++){
   const x=s*(2.656-.051*Math.sin(j*.94)),y=2.917-j*.104;
   w.beam(x,y,.239,x+.03*s,y-.119,.239,.026,'496926');
   for(let k=0;k<4;k++)w.blade(x,y,.242,.55+j+k*1.45,.132,-.132,.054,['447231','7c9b38','548733'][k%3]);
   if(j%4===1)sprig455(w,x,y,.354,.069,'f59660')
  }
  w.beam(s*.024,4.884,.218,s*.558,4.206,.218,.091,'84452e');
  w.box(s*.886,1.748,.202,.144,.066,.203,'c58748')
 }
 w.box(0,5.296,-1.952,.206,.169,5.629,'9d3823');
 for(let j=0;j<15;j++)w.box(0,5.379,.687-.379*j,.237,.087,.314,j%2?'b84726':'ce6033');
 const m=w.finish('Honeysuckle eaves');m.parent=root;m.isPickable=false
}
function home455(w,x,c,i){
 const trim='ffdfa2',wood='603622',tile=['964127','285248','285476','7e3924'][i];
 for(let j=0;j<12;j++){
  w.box(x,2.609+j*.139,33,4.915-.406*j,.161,4.32,'f8d59b')
 }
 for(const s of [-1,1]){
  for(let j=0;j<8;j++){
   const a=j*.346,b=a+.385;
   for(let k=0;k<10;k++){
    const z=30.68+k*.518;
    w.beam(x+s*a,4.347-.613*a,z,x+s*b,4.347-.613*b,z,.129,(k*5+j*2)%7<3?tile:c,.529)
   }
  }
  w.beam(x,4.372,30.331,x+s*2.828,2.631,30.331,.156,wood,.199);
  w.beam(x,4.411,30.229,x+s*2.828,2.67,30.229,.061,trim,.037);
  w.box(x+s*2.319,.045,30.684,.171,2.632,.173,wood);
  w.beam(x+s*2.28,2.089,30.553,x+s*1.825,2.603,30.553,.107,wood);
  const u=x+s*1.47;
  window455(w,u,.839,30.509,-1,tile);
  w.box(u,2.046,30.614,1.285,.093,.277,wood);
  for(const j of [-1,1]){
   w.box(u+j*.57,1.037,30.633,.182,.977,.065,c);
   for(let k=0;k<6;k++)w.box(u+j*.57,1.112+k*.148,30.591,.175,.062,.039,tile)
  }
  for(let j=0;j<5;j++)w.box(x+s*(.055+j*.104),.061,30.496,.098,1.887,.027,j%2?c:tile);
  for(const y of [.18,1.818])w.box(x+s*.403,y,30.456,.248,.055,.058,wood);
  for(let j=0;j<2;j++)w.box(x+s*(.523+j*.421),2.681,30.748,.076,1.212-.331*j,.11,wood)
 }
 w.box(x,2.545,30.659,4.923,.159,.281,wood);
 w.box(x,4.319,33,.187,.153,5.299,tile);
 w.box(x,3.003,30.759,.773,.761,.139,wood);
 w.box(x,3.081,30.674,.617,.607,.055,'3a656a');
 w.box(x,3.055,30.612,.047,.651,.05,trim);w.box(x,3.343,30.612,.647,.045,.05,trim);
 w.box(x+1.52,3.93,33,.56,.117,.607,wood);
 w.box(x+1.52,4.054,33,.619,.097,.638,tile)
}
function barn455(w){
 const x=19.758,z=20.965;
 for(let j=0;j<3;j++){
  const y=.342*(j===2?1:0),a=z+.691*(j===0?-1:j===1?0:-.5);
  w.solid(x,y,a,.672,.339,.666,j?'d18d33':'e3aa44',[[0,.907],[.14,1],[.86,1],[1,.912]]);
  for(const t of [-1,1])w.box(x,y-.003,a+.18*t,.68,.346,.028,'906530');
  for(let k=0;k<6;k++)w.box(x+.338,y+.062+.039*k,a,.012,.016,.622,k%2?'eaba57':'c1802a')
 }
 for(let j=0;j<24;j++){
  const a=j*Math.PI/12,b=a+Math.PI/12;
  const X=v=>16.971+.407*Math.cos(v),Y=v=>.42+.407*Math.sin(v);
  w.beam(X(a),Y(a),19.368,X(b),Y(b),19.368,.067,'673722',.083);
  if(j%3===1)w.beam(16.971,.42,19.368,X(a),Y(a),19.368,.032,'a96031')
 }
 w.ball(16.971,.341,19.355,.158,.158,.164,'d99441');
 for(const s of [-1,1]){
  for(const h of [.335,1.363])w.box(18+s*.424,h,19.581,.206,.056,.056,'482e24');
  w.beam(18+s*.359,2.874,19.642,18+s*.942,2.488,19.642,.079,'f4cf90')
 }
}
function stag455(d,fur){
 const {form,ball}=d;
 form([[-.71,0,1.08,.067,.081],[-.61,0,1.129,.23,.251],[-.448,0,1.118,.311,.349],[-.148,0,1.067,.293,.276],[.118,0,1.074,.269,.282],[.41,0,1.13,.288,.357],[.574,0,1.169,.238,.294],[.703,0,1.182,.119,.186]],fur,true,.93,36);
 form([[.89,0,.463,.159,.138],[1.16,0,.471,.259,.241],[1.39,0,.506,.222,.215],[1.64,0,.567,.173,.154],[1.88,0,.61,.144,.136]],fur,false,.95,24);
 form([[.418,0,1.879,.091,.108],[.569,0,1.884,.223,.209],[.699,0,1.876,.237,.218],[.812,0,1.824,.189,.17],[.94,0,1.773,.126,.111],[1.053,0,1.755,.084,.066]],fur,true,.92,26);
 ball(0,1.701,1.038,.175,.126,.094,'342831');
 for(const s of [-1,1]){
  ball(.201*s,1.838,.784,.083,.088,.071,'31232b');
  ball(.222*s,1.884,.812,.023,.024,.022,'fff4cc');
  form([[1.89,.135*s,.588,.052,.051],[1.998,.216*s,.536,.091,.084],[2.096,.321*s,.49,.067,.06],[2.21,.38*s,.464,.009,.013]],fur,false,.83,16);
  for(const e of [-1,1]){
   const x=.18*s,z=.43*e;
   form([[0,x,z+.032,.064,.074],[.079,x,z,.073,.087],[.129,x,z,.054,.06],[.161,x,z,.052,.058,fur],[.421,x,z-e*.046,.044,.059,fur],[.575,x,z-e*.083,.063,.067,fur],[.79,x,z-e*.04,.084,.101,fur],[1.066,x,z,.133,.162,fur]],'665247',false,.87,22)
  }
  const horn=[];
  for(let j=0;j<16;j++){
   const t=j/15,r=.059-.056*t*t;
   horn.push([1.956+t*.769,s*(.113+.506*Math.sin(t*1.64)),.599-.208*t*t,r,r,j<6?'aa6528':'d29038'])
  }
  form(horn,'c89248',false,.91,18);
  for(let j=0;j<3;j++){
   const [y,x,z]=horn[3+j*4];
   form([[y-.034,x,z,.038,.04],[y+.085,x+.033*s,z+.053,.033,.033],[y+.197,x+.011*s,z+.076,.018,.019],[y+.27,x-.023*s,z+.057,.003,.005]],'ebba6a',false,.91,14)
  }
 }
}
function tern455(w){
 w.form([[-.32,0,.056,.023,.014],[-.158,0,.028,.057,.046],[.029,0,.053,.095,.084],[.167,0,.098,.08,.079],[.22,0,.104,.039,.042]],'fffaed',true,.97,16);
 w.form([[.181,0,.104,.038,.032],[.268,0,.086,.002,.003]],'ce7121',true,.94,8);
 for(const s of [-1,1])w.form([[.024,0,0,.093,.029],[.164,0,.01,.136,.031],[.32,0,0,.114,.021],[.47,0,0,.075,.018,'8199ad'],[.606,0,0,.006,.006,'37425b']],'fff8eb',false,.89,17,q=>{
  const [u,v,z]=q;q[0]=s*v;q[1]=.041+z+.112*Math.sin(v*6.24);q[2]=u-.38*v*v
 })
}
