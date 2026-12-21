// Accumulate active milliseconds only. All calendar boundaries share this timeline.
const calendarConfig=Object.freeze({dayMs:900000,seasonDays:28,startHour:8,seasons:['Spring','Summer','Autumn','Winter']});
class FarmClock {
 constructor(options=calendarConfig){
  const {dayMs,seasonDays,startHour,seasons}=options;
  if(!Number.isSafeInteger(dayMs)||dayMs<1||!Number.isSafeInteger(seasonDays)||seasonDays<1||
     seasons.length!==4||!Number.isFinite(startHour)||startHour<0||startHour>=24)throw RangeError('Invalid calendar');
  this.offset16=0;this.rate16=1;this.cfg=options;this.elapsed=dayMs*startHour/24;this.listeners=new Set();
  this.last=null
 }
 get yearDays(){return this.cfg.seasonDays*this.cfg.seasons.length}
 read(elapsed=this.elapsed){
  const {dayMs,seasonDays,seasons}=this.cfg;
  const n=Math.floor(elapsed/dayMs),fraction=(elapsed%dayMs)/dayMs;
  const civil=n+this.offset16,season=Math.floor(civil/seasonDays)%seasons.length;
  return {year:Math.floor(civil/this.yearDays)+1,season:seasons[season],index:season,day:civil%seasonDays+1,
          dayNumber:n,minute:Math.floor(fraction*1440+1e-9),fraction}
 }
 advance(ms){
  if(!Number.isFinite(ms)||ms<0||ms>this.cfg.dayMs*365)throw RangeError('Invalid interval');
  const end=this.elapsed+ms,day=this.cfg.dayMs;
  for(let boundary=(Math.floor(this.elapsed/day)+1)*day;boundary<=end;boundary+=day){
   this.elapsed=boundary;
   for(const listener of this.listeners)listener(this.read())
  }
  this.elapsed=end
 }
 // Used by the future rest service. Does not start a second timer.
 skipHours(hours){
  this.advance(this.cfg.dayMs*hours/24)
 }
 sample(now,active){
  if(!Number.isFinite(now))throw RangeError('Invalid tick');
  if(this.last!==null&&now>=this.last)this.advance((now-this.last)*this.rate16);
  this.last=active?now:null
 }
}
if(typeof module!=='undefined')module.exports={FarmClock,calendarConfig};
