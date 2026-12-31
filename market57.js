// Market quotes and one-time village projects.
function defaults57(){return {paidFish4:0,paidFish5:0,paidFish6:0,panels57:0,banners57:0}}
const boughtFish57=f=>f.paidFish4+f.paidFish5+f.paidFish6;
function valid57(f){return boughtFish57(f)<=f.fish10&&f.panels57<16&&f.banners57<16}
function fishPrice57(){
 const normal=farm.route11===2?6:4;
 if(farm.fish10>boughtFish57(farm))return normal;
 return Math.min(normal,farm.paidFish4?4:farm.paidFish5?5:6)
}
// Use shop fish for meals first. Sell catches first, then the cheapest shop fish.
function takeFish57(q,sale=false){
 if(farm.fish10<q)return false;
 for(let i=0;i<q;i++){
  if(!sale||farm.fish10===boughtFish57(farm)){
   for(const n of [4,5,6])if(farm['paidFish'+n]){farm['paidFish'+n]--;break}
  }
  farm.fish10--
 }
 return true
}
const groups57=['farm staples','pasture goods','handmade goods'];
function demand57(i,offset=0){
 const day=day69()+offset,date=clock.read(clock.elapsed+offset*calendarConfig.dayMs);
 const group=i<6?0:i<10?1:2,featured=(date.index+day)%3;
 const daily=((day*7+i*3)%5)*10,bonus=group===featured?20:0,rep=Math.min(15,Math.floor(farm.sales21/4)*3);
 return {daily,bonus,rep,group,featured,date,rate:100+daily+bonus+rep}
}
function marketNote57(j){
 const x=demand57(j),next=demand57(j,1),diff=next.rate-x.rate;
 return x.date.season+' · '+groups57[x.group]+' · '+x.rate+'% of base\nToday +'+x.daily+'% · featured +'+x.bonus+'% · reputation +'+x.rep+'%\nTomorrow '+next.rate+'% ('+(diff>0?'+':'')+diff+' points at current reputation).'
}
function ledger57(){
 let pending=0,ready=0;
 const rows=[];
 for(let i=0;i<farm.level21;i++){
  const id=farm['item21_'+i],q=farm['quote21_'+i];if(!id)continue;
  const [key,name]=stock21[id-1],left=dueIn('end21_'+i);
  if(left)pending+=q;else ready+=q;
  rows.push([name+' · 1 reserved · '+farm[key]+' free\n'+q+' coins · '+(left?left+' min':'Collect'),()=>buyer21(i),'order57_'+i])
 }
 const featured=demand57(0).featured;
 rows.push(['Compare all goods',()=>book82('Today and tomorrow','Standard quotes for one item at current reputation. Premium takes 180 min. Today’s featured goods are '+groups57[featured]+'.',
  stock21.map(([k,n,b],j)=>{
   const free=Array.from({length:farm.level21},(_,i)=>i).find(i=>!farm['item21_'+i]);
   const value=t=>Math.round(b*(demand57(j,t).rate+20)/100);
   return [n+' · '+value(0)+' → '+value(1)+' coins · '+farm[k]+' free',free!==undefined&&farm[k]?()=>offer21(free,j):null,'compare57_'+j]
  }),ledger57),'compare57']);
 if(farm.finished)rows.push(['The four seasons · Village projects',projects57,'projects57']);
 book82('Shop ledger',farm.coins+' coins on hand · '+ready+' to collect · '+pending+' pending\n'+farm.earned21+' collected from '+farm.sales21+' sales. Locked orders keep their price. Queues use free stock only when a batch starts.',rows,shop21)
}
const projectsList57=[
 ['Hearth gallery','panels57',1200,'Rowan frames a landscape above your cottage clock.'],
 ['Lantern Row','banners57',2400,'Pip hangs a stitched pennant above the village bench.']
];
function projects57(){
 if(!farm.finished)return;
 const rows=[];let count=0;
 for(const [name,key,cost,description] of projectsList57)calendarConfig.seasons.forEach((season,i)=>{
  const bit=1<<i,owned=farm[key]&bit;
  if(owned)count++;
  rows.push([name+' · '+season+' · '+(owned?'Installed':cost+' coins'),()=>book82(season+' · '+name,description+'\n'+(owned?'Installed permanently.':farm.coins<cost?'Save '+(cost-farm.coins)+' more coins.':farm.coins+' → '+(farm.coins-cost)+' coins. One payment, no upkeep.'),[
   ...(owned||farm.coins<cost?[]:[['Commission · '+cost+' coins',()=>{
    if(!farm.finished||farm[key]&bit||farm.coins<cost)return projects57();
    farm[key]|=bit;farm.coins-=cost;commit20(projects57)
   },'commission57']]),
   ...(key==='banners57'&&owned?[route82(townBase+5)]:[])
  ],projects57),'project57_'+key+i])
 });
 book82('The four seasons',count+' / 8 installed · '+farm.coins+' coins\nOptional keepsakes of the Gathering. Choose any season. Each piece changes the scenery and has no effect on earnings.',rows,shop21)
}
const decor57=[];
function draw57(){
 for(const [i,[,key]] of projectsList57.entries()){
  const mask=farm[key],old=decor57[i];
  if(mask!==(old?.mask||0)){
   old?.mesh?.dispose();decor57[i]={mask};
   if(mask){
    const w=workshop(),colors=['ec928b','57a568','d07d35','84beda'];
    if(i)for(const x of [5.99,8.01]){
     w.disc(x,0,25.38,.095,2.43,.095,w.timber);
     w.ball(x,2.4,25.38,.16,.16,.16,w.gold)
    }
    if(i)w.beam(5.99,2.34,25.38,8.01,2.34,25.38,.055,w.oak);
    for(let j=0;j<4;j++)if(mask&1<<j){
     const c=colors[j];
     if(i){
      const x=6.28+j*.48;
      w.solid(x,1.78,25.38,.38,.56,.054,c,[[0,.045],[.3,1],[1,1]]);
      for(const z of [25.345,25.415]){w.ball(x,2.04,z,.16,.16,.021,w.cream);w.ball(x,2.07,z,.09,.09,.025,w.gold)}
      w.box(x,2.27,25.38,.4,.04,.074,w.gold)
     }else{
      const x=(j-1.5)*.54;
      w.box(x,2.63,-2.62,.52,.66,.088,w.timber);
      w.box(x,2.67,-2.563,.46,.58,.03,w.edge);
      w.box(x,2.7,-2.54,.4,.52,.024,'83c3d1');
      w.ball(x+.1,3.04,-2.52,.112,.112,.026,w.cream);
      w.box(x,2.70,-2.514,.4,.142,.026,j===3?w.cream:w.pine);
      w.box(x-.045,2.77,-2.49,.035,.24,.035,w.timber);
      for(const a of [-1,0,1])w.ball(x-.046+a*.063,2.9+.045*(1-Math.abs(a)),-2.479,.142,.164,.05,c)
     }
    }
    const m=decor57[i].mesh=w.finish(i?'Season pennants':'Seasons above the hearth');if(!i)m.layerMask=0x10000000
   }
  }
  decor57[i]?.mesh?.setEnabled(i?!indoors&&!farm.region:indoors&&!farm.home&&!farm.shop&&!farm.shed85&&!room37)
 }
}
