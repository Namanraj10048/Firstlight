// Second garden plot. Independent of the turnip tutorial and chapter gates.
const deepX=-8.99,deepZ=12;
// Work sessions commit tool progress at impact. Only completed jobs grant produce.
function defaults86(){
 const f={effort86:0,perfect86:0,combo86:0,catch86:0};
 for(let i=0;i<18;i++)f['cut86_'+i]=0;
 for(let i=0;i<8;i++)f['bed86_'+i]=0;
 return f
}
function extension85(){return {shed85:0,turnSoil:false,deepSoil:false,beet:0,beetSeed:0,radish:0,radishSeed:0,onion:0,onionSeed:0}}
const roots={
 radish:{name:'Radishes',single:'radish',minutes:145,count:8,price:3,cost:3},
 beet:{name:'Beetroot',single:'beetroot',minutes:270,count:8,price:6,cost:5},
 onion:{name:'Onions',single:'onion',minutes:205,count:8,price:4,cost:4},
 carrot:{name:'Carrots',single:'carrot',minutes:240,count:8,price:5,cost:4},
 potato:{name:'Potatoes',single:'potato',minutes:320,count:6,price:8,cost:6}
};
const gardenDefaults=()=>({...extension85(),...defaults86(),dug:false,rootKind:'',rootDue:0,rootWater:false,carrot:0,potato:0,carrotSeed:0,potatoSeed:0});
function validGarden(f,time){
 const crop=Object.hasOwn(roots,f.rootKind)?roots[f.rootKind]:null;
 return Object.keys(roots).flatMap(k=>[k,k+'Seed']).every(k=>f[k]<=24)&&
 (!f.dug||!!f.gift)&&(!f.rootKind?!f.rootDue&&!f.rootWater:
 !!crop&&f.dug&&f.rootDue>0&&f.rootDue<=time+crop.minutes*GAME_MINUTE+1)
}
function gardenLabel(){
 if(!farm.dug||farm.deepSoil)return 'Dig the deep bed';
 const crop=roots[farm.rootKind];
 if(!crop)return 'Plant a root crop';
 return (clock.elapsed>=farm.rootDue?'Harvest ':'Tend ')+crop.name.toLowerCase()
}
function gardenInfo(){
 const crop=roots[farm.rootKind],left=Math.ceil((farm.rootDue-clock.elapsed)/GAME_MINUTE);
 const status=!farm.dug?'Dig beside the turnips with your wooden shovel.':!crop?'Ready for planting':crop.name+' · '+(left>0?left+' min'+(farm.rootWater?' · Watered':''):'Ready');
 return '\n\nDEEP BED   /   West of turnips\n'+status+'\n'+Object.entries(roots).map(([k,r])=>r.name+'  '+farm[k]+' / 24   ·   Seeds  '+farm[k+'Seed']+' / 24').join('\n')
}
function deepField(){
 const title='KITCHEN GARDEN   /   DEEP BED';
 const tell=(name,line)=>{refreshRoots();say(name,line)};
 if(!farm.gift)return say('Deep bed','Help Elias with the soup to borrow his wooden shovel and get two starter packets.');
 if(farm.deepSoil)return till85('deepSoil',deepX,deepZ);
 if(!farm.dug)return panel(title,'Break the ground','Dig before each planting. He left a packet each of carrot and potato seeds for you.',[
  ['Dig with '+toolName('shovel')+' · '+range86('shovel')+'',()=>activity83('shovel',deepX,deepZ,()=>{farm.dug=true;farm.carrotSeed++;farm.potatoSeed++;tell('Deep bed prepared','You loosen the soil below the timber rim. Plant carrots or potatoes here while your turnips grow next door.')}),'digBed']]);
 const k=farm.rootKind,r=roots[k];
 if(!r)return panel(title,'Choose a crop','One packet fills the bed. Martha sells more seeds at the east market.',Object.entries(roots).map(([id,c])=>{
  const seed=id+'Seed';
  return [c.name+' · '+Math.round(c.minutes*(1-.1*farm.shovel))+' min · '+farm[seed]+(farm[seed]===1?' packet':' packets'),farm[seed]?()=>activity83('sow',deepX,deepZ,()=>{
   farm[seed]--;farm.rootKind=id;farm.rootDue=clock.elapsed+c.minutes*(1-.1*farm.shovel)*GAME_MINUTE;farm.rootWater=false;
   tell(c.name+' planted','Expect '+c.count+' in '+Math.round(c.minutes*(1-.1*farm.shovel))+' game minutes. Water once to save a quarter of the growing time.')
  }):null,'sow'+id]
 }));
 const left=Math.ceil((farm.rootDue-clock.elapsed)/GAME_MINUTE);
 if(left>0){
  const amount=Math.min(left,Math.round(r.minutes*(1-.1*farm.shovel)/4));
  return panel(title,r.name,left+' game minutes left. Harvest yields '+r.count+'.',[
   [farm.rootWater?'Already watered':'Water · Save '+amount+' min',farm.rootWater?null:()=>activity83("water",deepX,deepZ,()=>{
    actionDust("water");farm.rootWater=true;farm.rootDue=Math.max(clock.elapsed,farm.rootDue-amount*GAME_MINUTE);
    tell(r.name,farm.rootDue<=clock.elapsed?'Ready to harvest.':'Water soaks into the soil. '+(left-amount)+' game minutes left.')
   }),'waterRoots']])
 }
 if(farm[k]+r.count>24)return say('Storage full','Sell '+(farm[k]+r.count-24)+' more at Martha’s stall. The crop will wait here.');
 return activity83('harvest',deepX,deepZ,()=>{
 specialHarvest(farm.rootWater);farm.deepSoil=true;farm[k]+=r.count;farm.rootKind='';farm.rootDue=0;farm.rootWater=false;
 const dry=farm.stage>=9&&farm[k+'Seed']<24;
 if(dry)farm[k+'Seed']++;
 tell('Harvest · '+r.name,'You store '+r.count+' '+r.name.toLowerCase()+'.'+(dry?' Your drying rack saved one packet for replanting.':''))})
}
const gardenMeshes=new Map();
function buildRoots(){
 const w=workshop();
 for(const side of [-1,1]){
  w.box(deepX,0,deepZ+side*.68,2.44,.28,.1,w.oak);
  w.box(deepX+side*1.18,0,deepZ,.1,.28,1.42,w.edge);
  for(const end of [-1,1])w.box(deepX+side*1.18,0,deepZ+end*.68,.15,.39,.15,w.timber)
 }
 w.box(deepX,.01,deepZ,2.3,.14,1.3,'69402a');
 w.box(deepX+.72,.19,deepZ-.66,.075,1.02,.07,w.oak);
 w.box(deepX+.72,1.02,deepZ-.66,1.13,.31,.08,w.pine);
 w.finish('Root garden');
 for(const kind of ['rough','soil',...Object.keys(roots)]){
  const max=roots[kind]?3:1;
  for(let phase=0;phase<max;phase++){
   const m=workshop(),size=[.32,.68,1][phase],orange=kind==='carrot',cols=kind==='potato'?3:4;
   for(let i=0;i<cols;i++)for(const side of [-1,1]){
    const x=deepX+(i-(cols-1)/2)*2.12/cols,z=deepZ+side*.297;
    if(kind==='rough')m.form([[.143,x,z,.238,.223],[.198,x,z,.224,.215],[.223,x+.023,z,.15,.162],[.251,x+.035,z,.061,.077]],'693822',false,.74,15,(p,a,k,u,v)=>{
     const f=.021*Math.sin(a*4+i*1.43+side);p[0]+=u*f;p[2]+=v*f;p[1]+=f*.62;
     return .75+.07*k+f*5
    });
    else if(kind==='soil')m.ball(x,.136,z,.12,.028,.08,'68442d');
    if(kind==='rough'){
     const X=x+.131*Math.sin(i*4+side),Z=z+.089*Math.cos(i*7+side);
     m.solid(X,.212,Z,.164,.068,.102,'968369',[[0,.94],[.65,1],[1,.57]],false,i+side);continue
    }
    if(kind==='soil')continue;
    if(phase===2){
     if(['radish','beet','onion'].includes(kind)){
      const color={radish:'ed2341',beet:'8c1239',onion:'f1ad41'}[kind];
      m.form([[.15,x,z,.061,.06],[.247,x,z,.146,.139],[.321,x,z,.168,.162],[.395,x,z,.143,.138],[.448,x,z,.092,.091,kind==='radish'?'fff4ed':color],[.474,x,z,.027,.025]],color,false,.96,25,(p,a,j,u,v)=>{const f=.011*Math.cos(8*a);p[0]+=u*f;p[2]+=v*f;return .96+f*6});
      for(let j=0;j<6;j++)m.blade(x,.43,z,j*2.4+i,.172,kind==='onion'?.426:.163,.047,'73ae32')
     }else if(orange)m.solid(x,.14,z,.25,.38,.25,'ff791e',[[0,.24],[.7,1],[.9,.86],[1,.46]],true);
     else for(const sign of [-1,1])m.solid(x+sign*.108,.192,z+.04*sign,.257,.177,.216,'d7a051',[[0,.61],[.28,.96],[.68,1],[.89,.78],[1,.39]],true,sign*.45)
    }
    const y=phase===2&&orange?.5:.22;
    for(let j=0;j<7;j++){
     const a=i+side+j*2.4,u=Math.cos(a)*size,v=Math.sin(a)*size,h=size*(orange?.33:.22)*(1+.23*Math.cos(j));
     m.blade(x,y,z,1.571-a,.214*size,h,orange?.038*size:.086*size,j%2?(orange?'89be39':'488639'):(orange?'4e9b28':'77a935'));
     if(orange)for(let l=1;l<4;l++)for(const s of [-1,1])m.blade(x+u*.047*l,y+h*l*.24+.031*size,z+v*.047*l,1.571-a+s*.78,.092*size,.062*size,.021*size,l%2?'79b035':'508932')
     if(!orange&&phase===2&&j%3===0){
      for(let t=0;t<5;t++)m.blade(x+u*.17,y+h*1.04,z+v*.17,t*1.257,.066,.029,.027,'eed8ff');
      m.ball(x+u*.17,y+h*1.21,z+v*.17,.054,.048,.054,'ffcb42')
     }
    }
   }
   const id=kind+phase,mesh=m.finish('Garden '+id);mesh.setEnabled(false);gardenMeshes.set(id,mesh)
  }
 }
}
let lastRoot='';
function refreshRoots(){
 const k=farm.rootKind,left=farm.rootDue-clock.elapsed;
 const id=!k?(farm.dug&&!farm.deepSoil?'soil0':'rough0'):k+(left<=0?2:left<roots[k].minutes*GAME_MINUTE/2?1:0);
 if(id===lastRoot||!gardenMeshes.size)return;
 gardenMeshes.get(lastRoot)?.setEnabled(false);gardenMeshes.get(id).setEnabled(true);lastRoot=id
}

