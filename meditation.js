/* A private, per-calendar-day practice. Count only visible, unpaused time.
   Each tab advances its own baseline. Merge by maximum, never by addition. */
const dailyPractice=(()=>{
 const meditationEnabled=false
 if(!meditationEnabled)return {required:()=>false}
 const duration=600000, prefix='dataprep-meditation-v1:'
 let stamp='',elapsed=0,last=null,paused=false,locked=false,lastWrite=0,canSave=true
 const root=document.getElementById('dailyPractice')
 if(!root)return {required:()=>false}
 const item=id=>document.getElementById('med-'+id)
 function storageKey(){return prefix+(account.enabled?account.userId+':':'')+stamp}
 function read(){
   if(account.enabled&&state.days[stamp]?.includes('meditation'))return duration
   try{
     const value=Number(localStorage.getItem(storageKey()))
     return Number.isFinite(value)&&value>=0&&value<=duration?value:0
   }catch{canSave=false;return 0}
 }
 function persist(){
   elapsed=Math.max(elapsed,read())
   try{localStorage.setItem(storageKey(),String(elapsed));canSave=true}catch{canSave=false}
   lastWrite=elapsed
 }
 function lock(on){
   locked=on
   if(on)document.querySelector('dialog[open]')?.close()
   for(const id of ['aside','#page','#shade','dialog']){
     const el=document.querySelector(id);if(el)el.inert=on
   }
   root.hidden=!on
   document.documentElement.classList.toggle('meditating',on)
   if(on)item('title').focus({preventScroll:true})
 }
 function paint(){
   const seconds=Math.ceil((duration-elapsed)/1000)
   const text=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
   if(item('time').textContent!==text)item('time').textContent=text
   const t=elapsed%10000
   item('cue').textContent=paused?'Paused':t<4000?'Breathe in':'Breathe out'
   const stage=t<4000?t/4000:1-(t-4000)/6000
   root.style.setProperty('--breath',String(.72+.28*(1-Math.cos(stage*Math.PI))/2))
   item('arc').setAttribute('stroke-dashoffset',String(100-100*elapsed/duration))
   item('pause').textContent=paused?'Resume':'Pause'
   item('guide').textContent=paused?'Resume when you’re ready. Your place is saved for this session.':[
    'Settle into a comfortable position. Let your shoulders soften.',
    'Follow the circle if it feels comfortable, or breathe at your own pace.',
    'Notice the feeling of your feet on the floor.',
    'Let sounds come and go without trying to name them.',
    'When your mind wanders, gently return to your breath.',
    'Relax your jaw. Let the next breath come naturally.',
    'Notice the small movements of your chest as you breathe.',
    'Let thoughts about the interview pass without following them.',
    'Bring your attention back to the room around you.',
    'Choose one thing to learn today. Your study page will open shortly.'
   ][Math.min(9,Math.floor(elapsed/60000))]
   item('storage').hidden=canSave
 }
 function tick(flush=false){
   if(!account.ready)return
   const now=performance.now(),today=day()
   if(today!==stamp){
     stamp=today;paused=false;elapsed=read();lastWrite=elapsed;last=null
     if(elapsed<duration){
       lock(true)
       item('date').textContent=localDate(stamp).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})
     }
   }
   if(!locked)return
   if(account.enabled&&state.days[stamp]?.includes("meditation"))elapsed=duration
   if(last!==null)elapsed=Math.min(duration,elapsed+Math.max(0,Math.min(1500,now-last)))
   last=paused||document.hidden?null:now
   if(flush||elapsed-lastWrite>=1000||elapsed>=duration)persist()
   if(elapsed>=duration){
     last=null;lock(false)
     if(typeof render==='function'){
       record('meditation')
       if(!document.querySelector('main').hasChildNodes()||location.hash!==startHash||['','#home','#progress'].includes(location.hash))render()
     }
     return
   }
   paint()
 }
 let startHash=location.hash
 function update(){
   if(day()!==stamp)startHash=location.hash
   tick()
 }
 item('pause').onclick=()=>{
   tick(true);if(!locked)return
   paused=!paused;last=null;tick()
 }
 document.addEventListener('keydown',e=>{
   if(locked&&(e.key==='Escape'||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'))){e.preventDefault();e.stopImmediatePropagation()}
 },true)
 document.addEventListener('visibilitychange',()=>{tick(true)})
 window.addEventListener('pagehide',()=>{tick(true);last=null})
 window.addEventListener('pageshow',()=>{last=null;update()})
 window.addEventListener('storage',e=>{
   if(locked&&e.key===storageKey()){
     tick()
     if(locked){elapsed=Math.max(elapsed,read());lastWrite=elapsed;tick()}
   }
 })
 tick()
 setInterval(()=>{if(locked&&!document.hidden)update()},100)
 setInterval(()=>{if(!document.hidden&&stamp!==day())update()},1000)
 return {required:()=>{if(stamp!==day())update();return locked}}
})()
