const key=account.enabled?'dataprep-cloud-unused':'dataprep1'
function defaults(){return {fieldDone:[],recentPages:[],bookPins:[],readSize:100,brickNotes:{},brickRead:[],snowNotes:{},snowRead:[],sfRead:[],sfPassed:[],sfNotes:{},sqlRead:[],sqlPassed:[],sqlDrafts:{},plans:[],attempts:{},done:[],saved:[],view:'grid',days:{},reviews:{},solved:[],wins:[],notes:{},drafts:{},rounds:[]}}
let memoryOnly=false
function loadState(){
 try{return Object.assign(defaults(),JSON.parse(localStorage.getItem(key)||'{}'))}catch{memoryOnly=true;return defaults()}
}
const state=account.enabled?defaults():loadState()
function save(){
 if(account.enabled){account.queue();warn();return}
 try{localStorage.setItem(key,JSON.stringify(state));memoryOnly=false}catch{memoryOnly=true}
 warn()
}
function warn(){document.getElementById('warning').hidden=!memoryOnly}
const day=(offset=0,base=new Date())=>{
 let d=new Date(base);d.setDate(d.getDate()+offset)
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}
const localDate=s=>new Date(s+'T12:00:00'),pretty=s=>localDate(s).toLocaleDateString('en-GB',{day:'numeric',month:'short'})
const today=()=>state.days[day()]||[]
const record=(event)=>{
 let actions=state.days[day()]??=[]
 if(!actions.includes(event))actions.push(event)
 save()
}
function streak(){
 let i=today().length?0:-1,count=0
 while(state.days[day(i--)]?.length)count++
 return count
}
function best(){
 let last='',n=0,max=0
 for(let d of Object.keys(state.days).sort()){n=last&&day(1,localDate(last))===d?n+1:1;last=d;max=Math.max(n,max)}
 return max
}
function checkIn(){record('check');render(false)}
const dailyIndex=()=>Math.floor(Date.parse(day())/86400000)%cases.length
function week(){
 let monday=(new Date().getDay()+6)%7
 return '<div class="week">'+Array.from({length:7},(_,i)=>{
 let d=day(i-monday),active=state.days[d]?.length
 return '<span class="'+(i===monday?'now ':'')+(active?'checked':'')+'" title="'+pretty(d)+(active?' · Checked in':'')+'">'+['M','T','W','T','F','S','S'][i]+'<b>'+(active?I('check'):Number(d.slice(8)))+'</b></span>'
 }).join('')+'</div>'
}
function checkPanel(){
 return '<div class="daily"><div class="spread"><strong class="row">'+I('calendar-check')+'Daily check-in</strong><span class="fire">'+I('flame')+streak()+' day'+(streak()===1?'':'s')+'</span></div>'+week()+(today().length?'<div class="checkedin">'+I('circle-check')+'Checked in today</div>':'<button class="btn primary" onclick="checkIn()">'+I('check')+'Check in today</button>')+'</div>'
}
const due=()=>lessons.filter(l=>state.reviews[l.id]?.due<=day()).sort((a,b)=>state.reviews[a.id].due.localeCompare(state.reviews[b.id].due))
function focusLesson(){
 const l=get(state.last)
 return (l&&!state.done.includes(l.id)?l:null)||(l&&of(l.t).find(x=>!state.done.includes(x.id)))||lessons.find(x=>!state.done.includes(x.id))||lessons[0]
}
function dashboard(){
 let l=focusLesson(),idx=dailyIndex(),events=today(),tasks=[
 [state.last?l.id:chapterURL(sectionOf(l.id)),'Study a section',label(l.t)+' · '+l.a[0],'book-open','learn/'],
 ['case/'+idx,'Daily challenge',cases[idx][1],'target','case/'+idx],
 ['review','Review a card',due().length?due().length+' due for review':'Try an interview question','brain','review/']]
 let finished=tasks.filter(t=>events.some(e=>e.startsWith(t[4]))).length
 return '<div class="welcome"><div class="hero">'+artwork()+'<h1>Data Engineering<br><span>Interview Prep</span></h1><p>'+state.done.length+' of '+lessons.length+' sections complete</p>'+btn(state.last?l.id:'SQL',state.last?'Continue learning':'Start learning','play')+'</div>'+checkPanel()+'</div><div class="section spread"><h2>Today’s plan</h2><a class="accent" href="#progress">'+finished+' of 3 done '+I('chart-no-axes-combined')+'</a></div><div class="tasks">'+tasks.map(([id,title,caption,icon,match])=>{
 let done=events.some(e=>e.startsWith(match))
 return '<a class="task '+(done?'yes':'')+'" href="#'+id+'"><span class="symbol">'+I(done?'circle-check':icon)+'</span><span><strong>'+title+'</strong><small>'+esc(done&&match==='learn/'?'Section completed':caption)+'</small></span></a>'
 }).join('')+'</div>'
}
function scenario(i){
 const [id,title,prompt,...answers]=cases[i],l=get(id),order=[0,1,2].sort(()=>Math.random()-.5)
 return '<article class="read">'+btn('review','Practice & review','brain','crumb')+'<div class="spread"><p>'+l.t+' · '+(i===dailyIndex()?'Daily challenge':'Scenario '+(i+1))+'</p>'+flag(id)+'</div><h1>'+title+'</h1><p>'+prompt+'</p><div id="choices">'+order.map((v,n)=>'<button class="choice" value="'+v+'" onclick="choose('+i+',this)"><b>'+String.fromCharCode(65+n)+'</b>'+answers[2*v]+'</button>').join('')+'</div><div id="feedback" aria-live="polite"></div></article>'
}
function choose(i,button){
 let a=cases[i],v=+button.value,correct=!v
 document.querySelectorAll('.choice').forEach(b=>{b.disabled=true;if(b.value==='0')b.classList.add('right');else if(b===button)b.classList.add('wrong')})
 evidence('case/'+i,correct);if(correct&&!state.wins.includes(i))state.wins.push(i)
 if(!correct)state.reviews[a[0]]={level:0,due:day()}
 record('case/'+i)
 $('#feedback').innerHTML='<div class="box"><h3>'+(correct?'Correct':'Let’s look closer')+'</h3><p>'+a[4+2*v]+'</p>'+(correct?'':'<strong>'+a[3]+'</strong><p>'+a[4]+'</p><p>Added the related lesson to your review queue.</p>')+btn(a[0],get(a[0]).a[0],'book-open','accent')+'</div><div class="spread wrap">'+btn('home','Today’s plan','','btn')+btn('case/'+((i+1)%cases.length),'Next challenge')+'</div>'
}
function schedule(id,known){evidence('review/'+id,known);
 let level=known?Math.min(4,(state.reviews[id]?.level||0)+1):0
 state.reviews[id]={level,due:day([1,1,3,7,14][level])}
 record('review/'+id)
}
function reviewHub(){
 let queue=due()
 return '<article class="read"><h1>Practice & review</h1><div class="box"><h2>'+queue.length+(queue.length===1?' card':' cards')+' due today</h2><p>Try to answer from memory. Correct cards return after 1, 3, 7 and then 14 days. Missed cards come back tomorrow.</p><div class="row wrap">'+(queue.length?btn('cards/due','Review due cards','brain'):'')+'<select aria-label="Flashcard topic" id="subject"><option value="All">All topics</option>'+topics.map(t=>'<option value="'+t+'">'+label(t)+'</option>').join('')+'</select><button class="btn '+(queue.length?'':'primary')+'" onclick="location.hash=\'cards/\'+document.getElementById(\'subject\').value">Practice cards</button></div></div><div class="section spread"><h2>On the job</h2><span>'+state.wins.length+' / '+cases.length+' solved</span></div>'+cases.map(([id,title],i)=>'<div class="box lesson">'+(state.wins.includes(i)?I('circle-check'):logo(get(id).t))+btn('case/'+i,title+(i===dailyIndex()?' · Today':''),'','plain')+'</div>').join('')+resources()+'</article>'
}
function resources(){return '<h2 class="section">Further reading</h2><p>Try a related exercise after you read. Some Medium articles may require membership.</p>'+reading.map(([name,url,target])=>'<div class="box spread wrap"><a href="'+url+'" target="_blank" rel="noopener">'+name+'</a>'+btn(typeof target==='number'?'case/'+target:target,'Practice','','btn')+'</div>').join('')}
let deck=[],position=0
function startCards(t){
 const arr=t==='due'?due():t==='All'?lessons:of(t)
 deck=t==='due'?arr.slice(0,10):arr.slice().sort(()=>Math.random()-.5).slice(0,5)
 position=0;return card()
}
function card(){
 let l=deck[position]
 return '<article class="read">'+btn('review','Practice & review','brain','crumb')+(l?'<p>'+l.t+' · Card '+(position+1)+' of '+deck.length+'</p><div class="box"><h2>'+esc(l.a[4])+'</h2><details><summary>See example</summary><pre>'+esc(l.a[2])+'</pre></details><br><button class="btn primary" onclick="this.hidden=true;document.getElementById(\'answer\').hidden=false">Reveal answer</button><div hidden id="answer"><p>'+esc(l.a[5])+'</p><div class="row wrap"><button class="btn" onclick="rate(false)">Review tomorrow</button><button class="btn primary" onclick="rate(true)">I knew it</button></div></div></div>'+btn(l.id,'Read lesson','book-open','accent'):'<h1>'+(position?position+(position===1?' card reviewed':' cards reviewed'):'All caught up')+'</h1><p>We’ll bring the cards back when they’re due.</p>'+btn('progress','My progress'))+'</article>'
}
function rate(ok){schedule(deck[position++].id,ok);$('main').innerHTML=card();scrollTo(0,0)}
function note(l){return '<label for="note"><strong>My notes</strong></label><textarea id="note" maxlength="3000" placeholder="Explain this in your own words. Notes save on this browser." oninput="storeNote(this.value)">'+esc(state.notes[l.id]||'')+'</textarea>'}
function storeNote(v){let id=location.hash.slice(1);if(v.trim())state.notes[id]=v;else delete state.notes[id];save()}
function progressPage(){
 let notes=lessons.filter(l=>state.notes[l.id]),stats=[[state.done.length+' / '+lessons.length,'Sections'],[state.solved.length+' / '+problems.length,'Lab problems'],[state.wins.length+' / '+cases.length,'Scenarios'],[due().length,'Cards due']]
 return '<h1>My progress</h1>'+btn('readiness','Interview readiness','','btn')+' '+btn('notebook','My notebook','','btn')+heatCalendar()+'<p>Check your account for sync status. Download a backup to keep an extra copy.</p>'+sqlPromo()+sfPromo()+dbPromo()+'<div class="metrics">'+stats.map(([n,t])=>'<div class="box"><strong>'+n+'</strong>'+t+'</div>').join('')+'</div><div class="welcome">'+checkPanel()+'<div class="box activity"><div class="spread"><h3>Last 28 days</h3><span class="muted">Best streak · '+best()+(best()===1?' day':' days')+'</span></div><div class="heat">'+Array.from({length:28},(_,i)=>{let d=day(i-27),n=state.days[d]?.length||0;return '<button onclick="showDay(this.value)" value="'+d+'" class="level'+Math.min(n,3)+'" title="'+pretty(d)+' · '+(n?'Checked in':'No check-in')+'">'+Number(d.slice(8))+'</button>'}).join('')+'</div><small>'+Object.keys(state.days).length+(Object.keys(state.days).length===1?' check-in':' check-ins')+' · Select a date for details.</small><div aria-live="polite" id="dayinfo"></div></div></div><p>Check in once per local day. Completing a lesson, trying a challenge, reviewing a card or passing a lab also checks you in.</p><h2>Learning paths</h2><div class="tracks">'+topics.map(t=>'<a class="box" href="#'+t+'"><span class="row">'+logo(t)+label(t)+'</span>'+progress(t)+'</a>').join('')+'</div><div class="spread section"><h2>Mock interviews</h2>'+btn('mock','New round','','btn')+'</div>'+(state.rounds.length?state.rounds.slice(-8).reverse().map(r=>'<div class="box spread">'+esc(r.date)+' · '+esc(r.topic)+'<strong>'+r.score+' / 5</strong></div>').join(''):'<p>Finish a five-question round to see your self-assessment here.</p>')+(notes.length?'<h2>My notes</h2>'+rows(notes,true):'')+'<div class="box" id="backup"><h2>Progress backup</h2><p>Download a JSON file with your history, interview plans, job descriptions, answers, bookmarks, notes and code drafts. Keep it private. Restoring a backup replaces the progress on this browser.</p><div class="row wrap"><button class="btn primary" onclick="backup()">Download backup</button><label class="btn">Restore backup<input type="file" accept=".json" hidden onchange="restore(this)"></label></div><p id="restoreStatus" role="status"></p></div>'
}
function backup(){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify({format:'DataPrep-v1',state:studySnapshot()},null,2)],{type:'application/json'}));a.download='DataPrep-'+day()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function validate(input){
 if(input.format!=='DataPrep-v1')throw Error()
 let v=input.state,s=defaults(),valid=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&day(0,localDate(d))===d
 for(let k of ['done','saved','wins','solved']){
 if(!Array.isArray(v[k])||!v[k].every(x=>k==='done'||k==='saved'?!!get(x):Number.isInteger(x)&&x>=0&&x<(k==='wins'?cases.length:problems.length)))throw Error()
 s[k]=[...new Set(v[k])]
 }
 for(let [d,a] of Object.entries(v.days)){if(!valid(d)||!Array.isArray(a)||!a.length||!a.every(x=>typeof x==='string'))throw Error();s.days[d]=[...new Set(a)]}
 for(let [id,r] of Object.entries(v.reviews)){if(!get(id)||!valid(r.due)||![0,1,2,3,4].includes(r.level))throw Error();s.reviews[id]={due:r.due,level:r.level}}
 for(let k of ['notes','drafts'])for(let [id,a] of Object.entries(v[k])){if(!(k==='notes'?get(id):/^\d+$/.test(id)&&problems[id])||typeof a!=='string')throw Error();s[k][id]=a}
 if(!Array.isArray(v.rounds)||!v.rounds.every(r=>valid(r.date)&&Number.isInteger(r.score)&&r.score>=0&&r.score<=5&&['All',...topics].includes(r.topic)))throw Error()
 const validBrick=k=>typeof k==='string'&&/^[0-9]{1,2}[/][0-9]{1,2}$/.test(k)&&!!dbBookData[k.split('/')[0]]?.sections[k.split('/')[1]]
 s.brickRead=[...new Set((v.brickRead??[]).filter(validBrick))]
 if(validBrick(v.brickLast))s.brickLast=v.brickLast
 for(let [k,q] of Object.entries(v.brickNotes??{}))if(validBrick(k)&&typeof q==='string')s.brickNotes[k]=q.slice(0,3000)
 const validSnow=k=>typeof k==='string'&&/^[0-9]{1,2}[/][0-9]{1,2}$/.test(k)&&!!sfBookData[k.split('/')[0]]?.sections[k.split('/')[1]]
 s.snowRead=[...new Set((v.snowRead??[]).filter(validSnow))]
 if(validSnow(v.snowLast))s.snowLast=v.snowLast
 for(let [k,q] of Object.entries(v.snowNotes??{}))if(validSnow(k)&&typeof q==='string')s.snowNotes[k]=q.slice(0,3000)
 for(const k of ['sfRead','sfPassed'])s[k]=[...new Set((v[k]??[]).filter(i=>Number.isInteger(i)&&sfLessons[i]))]
 for(const [i,q] of Object.entries(v.sfNotes??{}))if(/^[0-9]{1,2}$/.test(i)&&sfLessons[i]&&typeof q==='string')s.sfNotes[i]=q.slice(0,6000)
 for(const k of ['sqlRead','sqlPassed'])s[k]=[...new Set((v[k]??[]).filter(i=>Number.isInteger(i)&&sqlTasks[i]))]
 for(const [i,q] of Object.entries(v.sqlDrafts??{}))if(/^[0-9]{1,2}$/.test(i)&&sqlTasks[i]&&typeof q==='string')s.sqlDrafts[i]=q.slice(0,12000)
 s.plans=validatePlans(v.plans??[],valid);for(let [id,answer] of Object.entries(v.attempts??{})){if(!get(id)||typeof answer!=='string'||answer.length>5000)throw Error();s.attempts[id]=answer}
restoreWorkspace(v,s);restoreEvidence(v,s,valid);restoreSenior(v,s);restoreNotebook(v,s,valid);s.rounds=v.rounds;s.last=get(v.last)?.id;s.dark=!!v.dark;s.view=v.view==='list'?'list':'grid'
 return s
}
async function restore(input){
 let file=input.files[0];if(!file)return
 try{if(file.size>20000000)throw Error();let s=validate(JSON.parse(await file.text()))
 if(confirm('Replace current progress, including synced account data when signed in, with this backup of '+s.done.length+' completed lessons?')){if(account.enabled)return account.restoreCloud(s);localStorage.setItem(key,JSON.stringify(s));location.reload()}
 }catch{$('#restoreStatus').textContent='Could not restore this backup. Check the file and available browser storage. Your current progress is unchanged.'}finally{input.value=''}
}
let viewedDay=day()
function rollover(){if(viewedDay!==day()){viewedDay=day();if(['','#home','#progress','#review'].includes(location.hash))render(false)}}
window.addEventListener('focus',rollover);setInterval(rollover,30000)

function showDay(d){
 let entries=state.days[d]||[]
 let labels=entries.map(e=>{
 const [kind,...rest]=e.split('/'),id=rest.join('/')
 if(kind==='brick')return 'Databricks · '+(dbBookData[rest[0]]?.sections[rest[1]]?.[0]||'Chapter');if(kind==='snow')return 'Snowflake · '+(sfBookData[rest[0]]?.sections[rest[1]]?.[0]||'Chapter');if(kind==='sfread'||kind==='sfpass')return (kind==='sfread'?'Snowflake read · ':'Snowflake passed · ')+(sfLessons[id]?.[0]||'Lesson');if(kind==='sql'||kind==='sqlpass')return (kind==='sql'?'SQL read · ':'SQL passed · ')+(sqlTasks[id]?.[0]||'Lesson');if(kind==='plan')return 'Interview plan · Task completed';if(kind==='meditation')return 'Daily meditation · 10 minutes';if(kind==='check')return 'Manual check-in'
 if(kind==='learn'||kind==='review')return (kind==='learn'?'Completed':'Reviewed')+' · '+(get(id)?.a[0]||'Lesson')
 if(kind==='lab')return 'Passed · '+(problems[id]?.[0]||'Lab')
 if(kind==='case')return 'Attempted · '+(cases[id]?.[1]||'Challenge')
 return 'Study session'
 })
 $('#dayinfo').innerHTML='<strong>'+pretty(d)+'</strong><br>'+(labels.length?labels.map(esc).join('<br>'):'No activity recorded.')
}
window.addEventListener('storage',e=>{
 if(account.enabled||e.key!==key||!e.newValue)return
 Object.assign(state,loadState())
 if(['','#home','#review','#progress','#saved'].includes(location.hash))render(false)
})