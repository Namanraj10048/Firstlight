// Append-only discovery ids. Specimens are drawings, so donating never consumes story fish.
const fish28=[
 ['Pond perch','748e40',32,'Look for the dark bands under the dorsal fin.'],
 ['Copper carp','d97736',78,'A copper flash among the reeds.'],
 ['Brook trout','38967d',53,'Small red freckles run along its flank.'],
 ['Violet dace','846cac',26,'Shoals turn like a single violet ribbon.'],
 ['Moon tench','467049',64,'A bronze back hides it in the weeds.'],
 ['Sun roach','e79d28',38,'Its red fins catch the light first.'],
 ['Silver bream','648897',48,'A bright flank reflects the pier lights.'],
 ['Coral wrasse','ee6659',29,'A nimble visitor to the rocky pools.'],
 ['Blue mackerel','256996',58,'Fast shoals leave ripples beyond the bay.'],
 ['Amber snapper','c35427',71,'Its amber fins glow over the sand.'],
 ['Jade grouper','247766',96,'It shelters beneath ledges at the reef.'],
 ['Midnight bass','485388',84,'A silver line marks its dark scales.']
];
const lures28=['Reed fly','Copper spoon','Pearl jig'];
const trails29=[
 ['Letters from home','Marigold Farm',0,[
 [7,25,'A seat waits east of the noticeboard.','The bench hides a scrap smelling of apples.'],
 [10,19,'Look beneath the orchard tree, south of the bench.','A feather points to the east end of the lane.'],
 [18,21,'Search the ground by the barn.','The brass key was tied to the last post.']],'Brass barn key'],
 ['The sun dial','Whispering Woods',2,[
 [-3,103,'Find the oak with an empty heart.','Its rings sketch a curtain of water.'],
 [-18,117,'Follow the sound of Veil Falls.','A wet stone carries the drawing of a dial.'],
 [0,116,'Search where the ruined stones tell time.','A golden dial lies in a bed of moss.']],'Sun dial'],
 ['The lighthouse log','Azure Coast',3,[
 [-9,113,'Start where the morning catch changes hands.','A faded receipt mentions a café across the lane.'],
 [9,113,'Find Coral’s kitchen.','The cook’s map ends where the fishing pier meets the sea.'],
 [0,136,'Look along the fishing pier.','A blue shard still bends the light.']],'Beacon lens']
];
function defaults30(){
 const f={...defaults59(),rig28:0,active29:0,display30:0,prizes30:0};
 fish28.forEach((_,i)=>{f['best28_'+i]=0;f['caught28_'+i]=0});
 trails29.forEach((_,i)=>f['step29_'+i]=0);
 return f
}
function found30(f,i){return i<12?!!f['best28_'+i]:f['step29_'+(i-12)]===3}
function valid30(f){
 return valid59(f)&&f.rig28<6&&f.active29<=3&&f.display30<32768&&f.prizes30<8&&
 fish28.every((a,i)=>f['best28_'+i]<=a[2]&&!!f['best28_'+i]===!!f['caught28_'+i])&&
 trails29.every((_,i)=>f['step29_'+i]<=3&&(f.active29!==i+1||f['step29_'+i]<3))&&
 Array.from({length:15},(_,i)=>!(f.display30&(1<<i))||found30(f,i)).every(Boolean)
}
function rig28(i){return lures28[i%3]+' · '+(i%6<3?'Shallow':'Deep')}
function landed28(coast){
 const i=farm.rig28+(coast?6:0),[name,,max]=fish28[i],k='best28_'+i;
 const size=Math.round(max*(.42+.58*Math.random())),best=size>farm[k];
 farm['caught28_'+i]++;farm[k]=Math.max(size,farm[k]);
 return name+' · '+size+' cm'+(best?' · Record!':'')
}
function discoveries30(){
 const count=fish28.filter((_,i)=>found30(farm,i)).length;
 book82('Field journal',count+'/12 fish · '+trails29.filter((_,i)=>found30(farm,12+i)).length+'/3 relics\nCurrent tackle · '+rig28(farm.rig28)+'\nMuseum · Between Pip and Elias, west of the noticeboard.',[
 ['Change tackle',tackle28,'tackle28'],['Lantern Pond',()=>album28(0),'pond28'],['Azure Coast',()=>album28(6),'coast28'],
 ['Treasure trails',paths29,'paths29'],['Museum & rewards',museum30,'museum30'],['Rowan’s field press',journal59,'press59']
 ],farmBook)
}
function tackle28(){
 book82('Tackle box','Pick a reusable lure and depth. Cast at the pond bank, Fishing Bay or the pier. Wait for the bite, then hook and reel.',Array.from({length:6},(_,i)=>[(farm.rig28===i?'✓ ':'')+rig28(i),()=>{farm.rig28=i;commit20(discoveries30)},'rig28_'+i]),discoveries30,true)
}
function album28(base){
 book82(base?'Azure Coast':'Lantern Pond','Choose a sketch to see its record or equip its tackle. Market fish do not count.',fish28.slice(base,base+6).map(([n],j)=>{
 const i=base+j,best=farm['best28_'+i];
 return [(best?n+' · '+best+' cm':'Unknown · '+rig28(i)),()=>card28(i),'card28_'+i]
 }),discoveries30)
}
function card28(i){
 const [n,c,,note]=fish28[i],known=found30(farm,i);
 book82(known?n:'Unrecorded fish',(i<6?'Lantern Pond':'Azure Coast')+' · '+rig28(i)+'\n'+(known?note+'\n'+farm['caught28_'+i]+' landed · Best '+farm['best28_'+i]+' cm':'Land this fish to reveal its sketch.'),[
 ['Equip this tackle',()=>{farm.rig28=i%6;commit20(discoveries30)},'equip28'],
 ...(known?[['View exhibit',museum30,'exhibit28']]:[])
 ],()=>album28(i<6?0:6));
 const pic=document.createElement('div'),color=known?'#'+c:'#65817a',h=[.96,1.15,.72,.68,1,.85][i%6];
 pic.innerHTML='<svg viewBox="0 0 300 112" width="100%" style="max-height:135px" aria-hidden="true"><rect width="300" height="112" rx="19" fill="#cce7dc"/><g transform="translate(0 56) scale(1 '+h+')"><path fill="'+color+'" d="M105 0 Q54 -26 42 -25 L56 1 42 27 Q75 19 105 0M122 -20 Q136 -52 181 -27 L191 -17M129 20 L157 42 172 21"/><ellipse cx="161" rx="'+(75+i%3*6)+'" ry="29" fill="'+color+'"/><path fill="#fff3cc" opacity=".65" d="M90 6 Q173 31 232 5 Q175 51 90 6"/>'+Array.from({length:5},(_,j)=>'<path d="M'+(118+j*15)+' -19 q-7 10 0 '+(12+(j+i)%3*6)+'" stroke="#173c45" stroke-width="5" opacity=".34" fill="none"/>').join('')+'<circle cx="207" cy="-6" r="9" fill="white"/><circle cx="210" cy="-6" r="5" fill="#183439"/></g></svg>';
 by('counter').querySelector('p').before(pic)
}
function paths29(){
 book82('Treasure trails','Follow three clues on each route. Switch trails without losing your place. Open this journal near the landmark to search.',trails29.map(([title,place],i)=>[title+' · '+farm['step29_'+i]+'/3 · '+place,()=>trail29(i),'trail29_'+i]),discoveries30)
}
function range29(i){
 const [,place,region,steps]=trails29[i],p=steps[farm['step29_'+i]];
 if(!p||indoors||farm.region!==region)return Infinity;
 return Math.hypot(player.position.x-p[0],player.position.z-p[1])
}
function trail29(i,text=''){
 const [title,place,,steps,relic]=trails29[i],key='step29_'+i,j=farm[key],active=farm.active29===i+1,d=range29(i),again=()=>trail29(i);
 if(j===3)return book82(relic,text+'\nRecovered on '+title+'. Take it to the museum.',[['Museum',museum30,'relic29']],paths29);
 const choices=active?[[d<=4?'Search here':'Search within 4 m',d<=4?()=>{
 if(range29(i)>4||farm[key]!==j)return again();
 farm[key]++;if(farm[key]===3){farm.active29=0;farm.coins+=30}
 commit20(()=>trail29(i,steps[j][3]+(j===2?' +30 coins.':'')+'\n'))
 } :null,'search29'],['Stop tracking',()=>{farm.active29=0;commit20(paths29)},'stop29']]:[['Track this route',()=>{farm.active29=i+1;commit20(again)},'track29']];
 if(j<3&&isFinite(d))choices.push(['Show exact location',()=>book82(title,steps[j][2]+'\n'+bearing59(steps[j][0],steps[j][1]),[],again),'hint59']);
 book82(title,text+place+' · Clue '+(j+1)+'/3\n'+steps[j][2]+'\n'+(isFinite(d)?Math.ceil(d)+' m away':'Travel to '+place),choices,paths29)
}
const nearMuseum30=()=>!indoors&&!farm.region&&Math.hypot(player.position.x+3,player.position.z-29.4)<2.85;
function museum30(){
 const at=nearMuseum30(),rows=[],n=Array.from({length:15},(_,i)=>i).filter(i=>farm.display30&(1<<i)).length;
 const pending=Array.from({length:15},(_,i)=>i).filter(i=>found30(farm,i)&&!(farm.display30&(1<<i)));
 if(pending.length)rows.push([at?'Exhibit '+pending.length+' discoveries':'Visit the museum to exhibit',at?()=>{for(const i of pending)farm.display30|=1<<i;commit20(museum30)}:null,'donate30']);
 for(const [j,target] of [3,8,15].entries()){
 const claimed=farm.prizes30&(1<<j),value=[35,90,200][j];
 rows.push([(claimed?'✓ ':'')+['Scout','Naturalist','Curator'][j]+' · '+target+' exhibits · '+value+' coins',at&&n>=target&&!claimed?()=>{if(!nearMuseum30()||farm.prizes30&(1<<j))return;farm.prizes30|=1<<j;farm.coins+=value;commit20(museum30)}:null,'award30_'+j])
 }
 rows.push(['Rowan’s field press',journal59,'press59']);
 rows.push(['Exhibit register',()=>book82('Exhibit register',Array.from({length:15},(_,i)=>(farm.display30&(1<<i)?'✓ ':found30(farm,i)?'Pending · ':'')+(found30(farm,i)?i<12?fish28[i][0]:trails29[i-12][4]:i<12?(i<6?'Pond':'Coast')+' · '+rig28(i):trails29[i-12][0])).join('\n'),[],museum30),'register30']);
 book82('Lantern Row Museum',n+'/15 displayed · '+pending.length+' pending\n'+(at?'Exhibit sketches and relics here. Your fish remain available for cooking.':'Find the teal pavilion between Pip and Elias on Lantern Row. Claim rewards there.'),rows,discoveries30)
}
let hall30,stamp30='',tracker29;
function draw30(){
 if(!playing)return;
 const stamp=farm.display30+'-'+farm.prizes30+'-'+farm.gallery59;
 if(stamp!==stamp30){
 stamp30=stamp;hall30?.dispose();
 const w=workshop(),{box,disc,ball,oak,cream,pine,gold,timber,edge}=w;
 box(0,.01,0,4.55,.21,1.55,timber);box(0,.22,0,4.44,.1,1.53,edge);
 for(const x of [-2.04,2.04]){
  box(x,.31,0,.17,2.42,.19,oak);box(x,.3,0,.27,.42,.29,pine);
  ball(x,2.45,-.25,.27,.41,.25,gold);w.flowers(x,.32,-.47)
 }
 box(0,.32,.27,3.78,2.16,.2,'153e42');
 for(let j=0;j<3;j++){
  box(0,.45+j*.63,-.015,3.86,.09,.62,edge);
  for(let l=0;l<5;l++){
   const i=j*5+l,x=(l-2)*.72,y=.54+j*.63;
   box(x,y,0,.61,.06,.32,pine);
   if(!(farm.display30&(1<<i))){ball(x,y+.18,0,.08,.08,.08,edge);continue}
   if(i<12){
    const c=fish28[i][1];ball(x,y+.1,0,.43,.21+.024*(i%3),.17,c);ball(x+.23,y+.08,0,.12,.29,.09,c);
    ball(x,y+.27,0,.16,.11,.06,c);ball(x-.03,y+.12,-.055,.27,.059,.057,cream);
    for(let k=0;k<3;k++)ball(x+k*.042,y+.23,-.08,.018,.069,.017,i%2?gold:pine);
    ball(x-.13,y+.23,-.067,.062,.065,.032,cream);ball(x-.14,y+.245,-.084,.031,.035,.02,timber)
   }else if(i===12){disc(x,y+.06,0,.055,.31,.055,gold);ball(x,y+.29,0,.19,.17,.1,gold);box(x+.055,y+.08,0,.13,.05,.06,gold)}
   else{ball(x,y+.05,0,.39,.39,.15,gold);ball(x,y+.09,-.052,.31,.31,.11,i===13?'e58236':'49d7e8');ball(x-.05,y+.24,-.107,.086,.085,.02,cream)}
  }
 }
 for(let j=0;j<5;j++)box(0,2.57+j*.12,0,4.88-.32*j,.145,1.93-.31*j,j%2?'22665d':pine);
 box(0,2.49,0,4.82,.1,1.9,gold);
 for(let j=0;j<3;j++)if(farm.prizes30&(1<<j))ball((j-1)*.5,3.16,0,.26,.32,.27,gold);
 gallery59(w);hall30=w.finish('Lantern Row Museum');hall30.position.set(-3,0,29.4)
 }
 hall30.setEnabled(!indoors&&!farm.region);
 if(!tracker29){
 tracker29=document.createElement('button');tracker29.id='tracker29';document.body.append(tracker29);
 tracker29.onclick=()=>{if(screen==='play'&&distance59(farm.region-1)<=3.35&&farm.region&&!farm.active29)return print59(farm.region-1);if(screen==='play'&&farm.active29)trail29(farm.active29-1)}
 }
 const i=farm.active29-1;
 const rub=i<0&&farm.region>0&&!(farm.prints59&1<<(farm.region-1))&&distance59(farm.region-1)<=3.35;
 tracker29.hidden=!rub&&i<0||screen!=='play'||!by('bubble').hidden||indoors||activityNow83!=null;
 if(tracker29.hidden)return;
 if(rub){if(tracker29.textContent!=='✿ Field press')tracker29.textContent='✿ Field press';return}
 const d=range29(i),label=d<=4?'✦ Search here':isFinite(d)?'✦ Clue · '+Math.ceil(d)+' m':'✦ '+trails29[i][1];
 if(tracker29.textContent!==label)tracker29.textContent=label
}
