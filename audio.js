// J.S. Bach, BWV 846, mm. 1–11. Adapted from Kroll's 1866 edition.
// Render the public-domain arpeggios as soft plucked keyboard tones.
function prelude(ctx){
 const bars=[[60,64,67,72,76],[60,62,69,74,77],[59,62,67,74,77],[60,64,67,72,76],
 [60,64,69,76,81],[60,62,66,69,74],[59,62,67,74,79],[59,60,64,67,72],
 [57,60,64,67,72],[50,57,62,66,72],[55,59,62,67,71]];
 const rate=24000,step=.235,b=ctx.createBuffer(1,rate*68,rate),out=b.getChannelData(0);
 bars.forEach((chord,j)=>{
  for(let i=0;i<16;i++){
   const k=[0,1,2,3,4,2,3,4][i%8],f=440*2**((chord[k]-69)/12),offset=Math.round((16*j+i)*step*rate);
   for(let t=0;t<rate*2.8;t++){
    const s=t/rate,p=2*Math.PI*f*s;
    out[offset+t]+=.15*Math.min(1,85*s)*Math.exp(-s*(k<2?2.2:3.3))*(Math.sin(p)+.25*Math.sin(2.001*p)+.08*Math.sin(3*p))
   }
  }
 });
 return b
}
const sound={
 init(){
  if(this.ctx){this.ctx.resume().catch(()=>{});return}
  try{
   const c=this.ctx=new AudioContext();
   for(const key of ['music','ambience','sfx']){
    const gain=this[key]=c.createGain();
    gain.gain.value=0;gain.connect(c.destination)
   }
   const noise=this.noise=c.createBuffer(1,24000*7,24000),data=noise.getChannelData(0);
   let last=0;
   for(let i=0;i<data.length;i++){
    last=.945*last+.055*(Math.random()*2-1);
    data[i]=last*(.6+.23*Math.sin(i/26738)+.09*Math.sin(i/4456));
   }
   for(const key of ['ambience','music']){
    const source=c.createBufferSource();source.buffer=key==='music'?prelude(c):noise;
    source.loop=true;source.connect(this[key]);source.start()
   }
   this.mix()
  }catch{by('save').textContent='Audio unavailable'}
 },
 mix(){
  by('mute').setAttribute('aria-pressed',String(prefs.muted));
  if(!this.ctx)return;
  for(const k of ['ambience','music','sfx'])
   this[k]?.gain.setTargetAtTime(prefs.muted?0:prefs[k]/100*(k==='music' ? .5 : 1),this.ctx.currentTime,.035)
 },
 step(strength=1){
  if(!this.noise||!this.sfx)return;
  const c=this.ctx,n=c.createBufferSource(),g=c.createGain(),now=c.currentTime;
  n.buffer=this.noise;n.playbackRate.value=.63+Math.random()*.26;
  g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(strength*2,now+.013);g.gain.exponentialRampToValueAtTime(.0001,now+.195);
  n.connect(g).connect(this.sfx);n.start(now,Math.random()*6);n.stop(now+.2)
 }
}
