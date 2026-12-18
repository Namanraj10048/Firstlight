const arrival=[
 ['pip','Meet Pip','Look for a straw hat beside the cow. If you miss Pip, check the letter at the blue door.'],
 ['letter','Read the cottage letter','Follow the stones through the fence to the blue door.'],
 ['garden','Check the kitchen garden','Return to either rope fence along the main path.'],
 ['home','Explore Marigold Farm','Your first morning is in the journal. Visit Clover and Buttercup, or look around at your own pace.']
];
let step=0;
function task(){
 by('task').textContent=arrival[step][1]+'   ·   J';
 by('entries').innerHTML=arrival.map(([id,name,note],i)=>i>step?'':'<p class="'+(i===step?'current':'')+'">'+(i<step?'✓ ':'')+name+(i===step?'<small>'+note+'</small>':'')+'</p>').join('');
}
function progressStory(i){
 if(step===0&&i===0){step=1;return 'Welcome to Marigold Farm! Elias left a letter by the blue door. I promised him you’d find it before Clover did.'}
 if(i===3&&step<=1){step=2;return '“The latch is fixed. See what’s ripe in the garden. Every table at the Firstlight Gathering starts with a small offering.” — Elias'}
 if(i===4&&step===2){step=3;return 'The first berries are turning red. A little basket of them might be just the thing to share at the Gathering.'}
 if(i===4)return 'Sweetcorn and berries grow along both sides of the path.'
}
function journal(){
 if(screen==='journal'){openMenu('play');return}
 if(screen==='play'){closeTalk();openMenu('journal')}
}
by('task').onclick=by('closeBook').onclick=journal;
