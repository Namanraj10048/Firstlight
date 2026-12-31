// Shot coordinates are in the expanded outdoor map. The locked river trail
// keeps its own reveal after Rowan lends the gate key in Chapter IV.
const vistas={
 farm:[[8,12,17],[-.8,.4,1],[1,8.8,14],[-1,.6,-1]],
 door:[[-.8,2.85,-3],[-4.16,1.23,-10.1],[-2.8,2.36,-4.37],[-4.15,1.1,-10]],
 beds:[[.3,4.9,10.8],[.3,.37,4],[2.2,4.13,8],[-.7,.37,3.8]],
 lane:[[2,2.32,10.31],[17,.85,10.53],[8,1.78,10.71],[21,1.1,10.36]],
 market:[[13.7,6.26,10.6],[20,.85,10.45],[16,5.21,13.28],[20,1.12,9.24]],
 gate:[[19.3,2.74,11.7],[25.63,1.23,10.6],[21.5,2.1,10.5],[25.63,1.32,10.6]],
 field:[[-1.4,3,14.2],[-5.9,.43,12],[-2.6,2.4,14.65],[-5.9,.5,12]],
 bench:[[17.5,1.86,11.9],[20,1,15.5],[18.6,1.49,12.52],[20,1.03,15.5]],
 supper:[[14.8,4.2,8.86],[20,1.24,11.8],[16.2,3.48,8.24],[20,1.06,11.75]]
};
// Portraits use the actual actors and their authored idle animation.
const prologue=[
 ['The valley','Marigold Farm','Two markets lie on either side of the farm. Beyond them wait the Whispering Woods and Azure Coast.','farm'],
 ['Home','The blue door','Someone has fixed the latch. A letter waits on the step.','door'],
 ['The kitchen garden','Among the rows','Berries on one side, sweetcorn on the other. One bed is still empty.','beds'],
 ['Your neighbour','Elias','He can coax a seed out of almost anything. Ask him about the empty bed.',[5,1.37,.68,2.7]],
 ['Keeper of the notices','Pip','Pip knows where your welcome letter went. Look for the straw hat by the cow.',[0,1.06,-.55,2.41]],
 ['The pasture','Buttercup','She knows the rustle of a corn husk from across the yard.',[1,1.13,-.61,3.84]],
 ['The wool shed','Woolly','A soft fleece for a cold morning. Look for your sheep beside Buttercup.',[26,.76,-.92,2.36]],
 ['The garden patrol','Clover','The only hen in the valley with a taste for paper notices.',[2,.43,-.8,1.75]],
 ['The way east','Market Lane','Follow the lamps. They lead from your garden to the square.','lane'],
 ['The village square','East Market','Farmers bring the first pick of each harvest here.','market'],
 ['The merchant','Martha','Look under the striped awning for seeds, fair prices and village news.',[6,1.27,.05,2.88]],
 ['The carpenter','Rowan','The maker of the blue gate. You’ll meet when the village needs a builder.',[10,1.29,3.2,2.61]],
 ['At the edge of the square','The east gate','Beyond it lies an old path. For now, the gate is locked.','gate'],
 ['Your companions  /  1','Pompy','Soft brown ears, warm paws and a nose for the way home.',[24,.66,-.48,1.65]],
 ['Your companions  /  2','Evee','White toes, ears pricked. Always ready to follow you down a new path.',[25,.7,.53,1.75]],
 ['The newcomer','You','Two dogs at your heels. A key under a pot. The rest is yours to write.',[-1,1.04,Math.PI,2.7]]
];
const roman=['','I','II','III','IV','V','VI'];
const pages=[null,
 ['door','Find the straw hat by the pasture. Before dusk, give this place a sign that you live here.'],
 ['field','Elias has saved three packets of seed. What will your first harvest put on the table?'],
 ['lane','Two notices have gone up. One asks for a fair price, the other for a light in the dark.'],
 ['bench','The arch has split. A carpenter in a red cap holds the key to an old willow trail.'],
 ['gate','A single joint has to carry the whole arch. Will you trust a careful knot or a dozen hands?'],
 ['supper','Four neighbours are waiting in the square. Bring a flame from home and choose who it will shine for.']
];
function recap(c){
 return ['', '', 'Your '+ribbonName()+' ribbon marks the door. You and Pip lit the first lanterns.',
  farm.gift==='root'?'Your first harvest went into the village soup.':'Your first sale paid for bread to share.',
  farm.deal==='share'?'You kept the roots affordable and called the meeting.':'You secured a standing order and called the meeting.',
  'The gate is open. Your willow bends without breaking.',
  farm.route==='braid'?'Your willow braid held. The last arch stands.':'On your call, the whole village raised the arch.'][c]
}
function chapterProgress(){
 const c=chapter(),done=farm.stops-4*(c-1);
 const themes=['','Settling in','The soup pot','Calling the village','The willow trail','Dressing the gate','The procession'];
 return '<div class="bookProgress">'+(farm.finished?'All six chapters complete':themes[c]+' · '+done+' of 4 complete')+'</div>'
}
let reel=0,filmTime=0,filmLast=0,portrait=null;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const inCinema=()=>screen==='opening'||screen==='chapter';
function sceneText(kicker,title,body){
 by('sceneKicker').textContent=kicker;by('sceneName').textContent=title;by('sceneBody').textContent=body;
 filmTime=0;filmLast=performance.now()
}
function clearPortrait(){
 if(portrait){portrait.root.rotation.y=portrait.yaw;portrait=null}
}
function startOpening(){
 openMenu('opening');by('hud').hidden=true;by('cinema').hidden=false;by('cinema').className='opening';
 by('filmControls').hidden=false;by('pageControls').hidden=true;by('recap').hidden=true;
 placeDogs();speakers.get(10).root.setEnabled(true);setReel(0)
}
function setReel(i){
 clearPortrait();reel=i;
 if(i>=prologue.length)return chapterPage();
 const [kicker,title,body,shot]=prologue[i];
 sceneText(kicker,title,body);by('reelNo').textContent=String(i+1).padStart(2,'0')+' / '+prologue.length;
 if(Array.isArray(shot)){
  const [id,,a]=shot;
  const root=id===26?scene.getMeshByName('Woolly'):id===-1?player:id>=24?companions[id-24].root:speakers.get(id)?.root||lib[points[id][0]].root;
  portrait={root,yaw:root.rotation.y};
  root.rotation.y=a
 }
}
function chapterPage(){
 clearPortrait();refreshVillage();speakerId=-1;
 openMenu('chapter');by('hud').hidden=true;by('cinema').hidden=false;by('cinema').className='chapter';
 by('filmControls').hidden=true;by('pageControls').hidden=false;
 const c=chapter();
 by('recap').hidden=c===1;
 by('recapName').textContent=c===1?'':'✓  '+chapters[c-1]+' complete';
 by('recapText').textContent=recap(c);
 sceneText('Guided chapter '+roman[c]+'   /   VI',chapters[c],chapterReason58(c)+' '+lessons8[c]);
 by('pageDots').innerHTML=roman.slice(1).map((n,i)=>'<span class="'+(i<c?'lit':'')+'">'+(i+1===c?'◆':'◇')+'</span>').join('');
 by('beginPage').textContent='Begin chapter '+roman[c];
 by('sceneCopy').style.opacity='1';
 by('cinema').scrollTop=0
}
function enterChapter(){
 if(screen!=='chapter')return;
 by('cinema').hidden=true;farm.opened=chapter();
 look=goal.slice();lastShot=transition=null;shotKey='';
 startedAt=performance.now();openMenu('play');prompt();task();save();
 if(!(reduced.matches||ui34.quiet))by('filmFade').animate([{opacity:1},{opacity:0}],{duration:540})
}
by('nextReel').onclick=()=>setReel(reel+1);
by('skipReel').onclick=chapterPage;by('beginPage').onclick=enterChapter;
window.addEventListener('keydown',e=>{
 if(!inCinema()||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.code==='Tab')return;
 e.stopImmediatePropagation();
 if(!['Space','Enter','Escape','KeyE','ArrowRight'].includes(e.code))return;
 e.preventDefault();if(e.repeat)return;
 if(screen==='chapter')enterChapter();
 else if(e.code==='Escape'||e.target===by('skipReel')&&['Space','Enter'].includes(e.code))chapterPage();
 else setReel(reel+1)
},true);
function filmCamera(now){
 if(!suspended)filmTime+=clamp((now-filmLast)/1000,0,.25);
 filmLast=now;
 const intro=screen==='opening',length=4.65;
 if(intro&&filmTime>=length){setReel(reel+1);return filmCamera(now)}
 const shot=intro?prologue[reel][3]:pages[chapter()][0];
 const t=(reduced.matches||ui34.quiet)?.55:intro?smoothWeight(filmTime/length):smoothWeight(filmTime/10);
 if(Array.isArray(shot)){
  const [,y,a,d]=shot,{x,z}=portrait.root.position;
  const angle=a+.37*(t-.5),r=d*(1.06-.13*t)*clamp(.69*innerHeight/innerWidth,1,1.32);
  camera.position.set(x+r*Math.sin(angle),y+.14*r,z+r*Math.cos(angle));
  camera.setTarget(new V(x,y-.067*r,z))
 }else{
  const [a,b,c,d]=vistas[shot].map(v=>new V(...v));
  V.LerpToRef(a,c,t,camera.position);camera.setTarget(V.Lerp(b,d,t))
 }
 if(intro){
  const fade=smoothWeight(Math.min(filmTime,length-filmTime)/.52);
  by('sceneCopy').style.opacity=fade;by('cinema').style.setProperty('--fade',1-fade);
  by('filmBar').style.transform='scaleX('+((reel+filmTime/length)/prologue.length)+')'
 }
}

