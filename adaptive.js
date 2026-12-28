const screens={
 SQL:['A left join has three matching rows on the right for one left row. How many rows come out for that left row?','One','Three',1,'Every matching pair produces a row.'],
 Python:['What does list(g) return after a generator g is exhausted?','An empty list','The original items',0,'An exhausted generator has no remaining items.'],
 Snowflake:['What helps Snowflake skip irrelevant micro-partitions during a filtered scan?','Stored column metadata','A larger result set',0,'Ranges in metadata can rule out partitions.'],
 Databricks:['Where does a Delta table record a committed change to its data files?','Notebook history','The transaction log',1,'Readers use the log to identify a consistent snapshot.'],
 PySpark:['A single join key dominates one shuffle partition. What would you investigate first?','Data skew','Driver log retention',0,'Compare task input sizes to find an uneven distribution.'],
 dbt:['Which function declares a dependency on another dbt model?','source()','ref()',1,'ref resolves model dependencies. source refers to declared external inputs.'],
 Airflow:['A task retries after writing its output. Which design avoids double counting?','Append every retry','Upsert by a stable key',1,'An idempotent write can be replayed safely.'],
 Kafka:['Where does Kafka preserve record order?','Within one partition','Across all partitions of a topic',0,'Each partition has its own ordered log.'],
 Modelling:['A fact table has one row per order line. What counts orders reliably when each order has a unique ID?','Count rows','Count distinct order IDs',1,'One order can span several lines.'],
 Architecture:['What makes replay safe after an interrupted load?','Stable event IDs and deduplication','More parallel writers alone',0,'Repeated events need a stable identity.'],
 Agentic:['The correct passage never appears in retrieved context. What should you inspect first?','Response formatting','Retrieval recall',1,'Check whether the relevant source makes the candidate set.']
}
const intervals=[1,3,7,14]
const dateIndex=p=>Math.round((Date.parse(day())-Date.parse(p.start))/86400000)
function capacity(p,i){
 let d=localDate(day(i,localDate(p.start))).getDay()
 return Math.round(60*(d===0||d===6?p.adapt.weekend:p.adapt.week))
}
function scheduleOptions(p){
 let a=p?.adapt
 return '<fieldset class="avail"><legend>Study availability</legend><div class="pair"><label>Weekday hours<input name="week" type="number" min="0" max="24" step="0.25" required value="'+(a?.week??3)+'"></label><label>Weekend hours<input name="weekend" type="number" min="0" max="24" step="0.25" required value="'+(a?.weekend??5)+'"></label></div><p>Use 0 for days off. Hours guide the split. Every selected lesson stays in your plan, even if you need more time.</p></fieldset>'
}
function skillForm(p){
 return '<section class="skillScan"><h3>Quick skills check</h3><p>Optional · One question per selected topic. Missed skills move up the schedule.</p>'+paths.map(t=>{
 let [q,a,b]=screens[t]
 return '<div class="probe" data-skill="'+t+'" '+(p?.chosen.includes(t)?'':'hidden')+'><label>'+planLabel(t)+' · '+q+'<select name="probe'+t+'"><option value="">Skip for now</option><option value="0">'+a+'</option><option value="1">'+b+'</option></select></label><small></small></div>'
 }).join('')+'<div id="gaps">'+gapList(p?.jd||'',p?.chosen||[],[])+'</div></section>'
}
function gapList(jd,chosen,weak){
 let excluded=matches(jd).filter(x=>x.found.length&&!chosen.includes(x.t)).map(x=>planLabel(x.t))
 let extra=['Terraform','Kubernetes','Docker','Flink','Hadoop','Scala','Java','Tableau','Power BI','BigQuery','Redshift','Azure Data Factory','AWS Glue','AWS','GCP','Azure','Fivetran','Kinesis','Dagster','Looker','Trino','Iceberg','Great Expectations','Git','Linux'].filter(w=>new RegExp('\\b'+w+'\\b','i').test(jd))
 if(!jd.trim()&&!weak.length)return ''
 return '<div class="gapBox"><strong>Skill gaps</strong>'+(weak.length?'<p>Review first · '+weak.map(planLabel).join(', ')+'</p>':'')+(jd.trim()?'<p>Matched but unselected · '+(excluded.join(', ')||'None')+'</p><p>Without a dedicated track · '+(extra.join(', ')||'None detected')+'</p><small>Keyword scan only. Check the job description for other requirements.</small>':'')+'</div>'
}
function preferences(f,chosen){
 let weak=[],strong=[]
 for(let t of paths){
 let control=f.elements['probe'+t],row=control.closest('.probe'),v=control.value
 row.hidden=!chosen.includes(t)
 if(row.hidden)continue
 let ok=+v===screens[t][3]
 row.querySelector('small').textContent=v===''?'':(ok?'Correct. ':'Review this. ')+screens[t][4]
 if(v!=='')(ok?strong:weak).push(t)
 }
 $('#gaps').innerHTML=gapList(f.elements.jd.value,chosen,weak)
 return {week:+f.elements.week.value,weekend:+f.elements.weekend.value,weak,strong,logged:{},last:day()}
}
function fitPlan(p,a){
 p.adapt=a
 let first=p.chosen.filter(t=>a.weak.includes(t))
 p.chosen=[...first,...p.chosen.filter(t=>!first.includes(t))]
 balancePlan(p)
 return p
}
function balancePlan(p){
 let a=p.adapt,start=Math.max(0,dateIndex(p)),end=p.days.length
 if(start>=end)return
 let done=new Set(p.done),fixed=p.days.map(()=>[]),open=[],anchor={},completedReviews=new Set(),missed=0,exam
 p.days.forEach((tasks,d)=>tasks.forEach((task,i)=>{
  let [kind,id]=task
  if(done.has(d+'-'+i)){
   fixed[d].push(task)
   if(kind==='learn')anchor[taskTopic(task)]??={id,d}
   if(kind==='recall')completedReviews.add(taskTopic(task)+'-'+task[2])
  }else if(kind==='rehearse')exam=task
  else if(kind!=='recall'){open.push(task);if(d<start)missed++}
 }))
 let minutes=t=>duration(p,t),sum=xs=>xs.reduce((total,t)=>total+minutes(t),0)
 let days=fixed.map(xs=>xs.slice()),slots=days.map((_,i)=>i>=start&&capacity(p,i)>0?i:-1).filter(i=>i>=0)
 if(!slots.length){a.blocked=true;return}
 a.blocked=false;delete a.moved
 let last=slots.at(-1),rank=t=>p.chosen.indexOf(taskTopic(t))
 let queues=p.chosen.map(t=>open.filter(x=>taskTopic(x)===t))
 let ordered=queues.flatMap((queue,i)=>{
 let size=sum(queue),elapsed=0
 return queue.map(task=>{
 let len=minutes(task),fraction=(elapsed+len/2)/size
 elapsed+=len
 return {task,priority:a.weak.includes(p.chosen[i])?fraction**1.4:fraction}
 })
 }).sort((x,y)=>x.priority-y.priority)
 let available=slots.map(i=>Math.max(0,capacity(p,i)-sum(fixed[i])-(i===last&&exam?minutes(exam):0)))
 if(!available.some(Boolean))available=slots.map(i=>capacity(p,i))
 let total=sum(open),cap=available.reduce((x,y)=>x+y,0),j=0,bound=available[0],spent=0
 for(let {task} of ordered){
 let cost=minutes(task)
 while(j<slots.length-1&&(spent+cost/2)*cap>=bound*total)bound+=available[++j]
 let d=slots[j]
 days[d].push(task);spent+=cost
 if(task[0]==='learn')anchor[taskTopic(task)]??={id:task[1],d}
 }
 for(let t of p.chosen){
 let first=anchor[t]
 if(!first)continue
 let used=new Set(fixed.flatMap((ts,i)=>ts.some(x=>x[0]==='recall'&&taskTopic(x)===t)?[i]:[]))
 for(let offset of intervals){
 if(completedReviews.has(t+'-'+offset))continue
 let d=slots.find(i=>i>=first.d+offset&&!used.has(i))
 if(d===undefined)continue
 used.add(d)
 days[d].push(['recall',first.id,offset])
 }
 }
 p.done=[]
 days.forEach((tasks,i)=>{
 fixed[i].forEach((_,j)=>p.done.push(i+'-'+j))
 days[i]=[...fixed[i],...tasks.slice(fixed[i].length).sort((x,y)=>rank(x)-rank(y))]
 })
 if(exam)days[last].push(exam)
 p.days=days
 a.last=day()
 if(missed)a.moved=missed
 p.mins=Math.ceil(sum(days.flat())/end)
}
function refreshSchedule(p){
 if(p.adapt&&p.adapt.last!==day()&&dateIndex(p)<p.days.length){
 let done=new Set(p.done)
 if(p.days.some((tasks,i)=>i<dateIndex(p)&&tasks.some((_,j)=>!done.has(i+"-"+j))))balancePlan(p)
 p.adapt.last=day();save()
 }
}
function adaptiveSummary(p){
 let a=p.adapt,idx=dateIndex(p),total=0,avail=0,over=0,done=new Set(p.done)
 let bars=p.days.map((tasks,i)=>{
 if(i<idx)return ''
 let m=tasks.reduce((s,x,j)=>s+(done.has(i+'-'+j)?0:duration(p,x)),0),cap=Math.max(0,capacity(p,i)-tasks.reduce((s,x,j)=>s+(done.has(i+'-'+j)?duration(p,x):0),0))
 total+=m;avail+=cap
 if(m>cap)over++
 let title=pretty(day(i,localDate(p.start)))+' · '+studyTime(m)+' remaining of '+studyTime(cap)
 return '<i title="'+title+'" class="'+(m>cap?'excess':'')+'" style="height:'+Math.max(4,Math.min(100,m/Math.max(cap,1)*85))+'%"></i>'
 }).join('')
 return '<div class="adaptSummary"><strong>'+a.week+'h weekdays · '+a.weekend+'h weekends</strong>'+(idx>=p.days.length?'<p>Study window closed.</p>':!total?'<p>All scheduled tasks are complete.</p>':!avail?'<p role="alert">No study time left in your budget. Increase your hours or extend your deadline.</p>':'<div class="paceBars" aria-hidden="true">'+bars+'</div><p>'+studyTime(total)+' left · '+studyTime(avail)+' available'+(over?' · '+over+' days over target':' · Within daily targets')+'</p>'+(over?'<p class="overrun">'+(total>avail?'Add at least '+studyTime(total-avail)+' across your remaining study days.':'Some whole tasks or scheduled reviews exceed a daily target.')+' Orange bars show days over target.</p>':''))+
 '<p>One key lesson per topic returns after 1, 3, 7 and 14 days when time allows. Each review takes 5 minutes. Days off move reviews forward.</p></div>'
}
function logPace(form){
 let p=planBy(location.hash.split('/')[1]),id=form.elements.lesson.value,m=+form.elements.elapsed.value
 if(!p||!studyItem(id)||!Number.isInteger(m)||m<1||m>1440)return
 p.adapt.logged[id]=m
 let times=Object.values(p.adapt.logged).sort((x,y)=>x-y),n=times.length
 if(n>=3)p.pace=Math.round((times[Math.floor((n-1)/2)]+times[Math.floor(n/2)])/2)
 if(n>=3)balancePlan(p)
 save();render(false)
}
function pacePanel(p){
 let a=p.adapt,done=new Set(p.done)
 let rows=p.days.flatMap((tasks,i)=>tasks.filter(([k,id],j)=>k==='learn'&&!id.startsWith('sql/')&&done.has(i+'-'+j)))
 let n=Object.keys(a.logged).length
 return '<details class="box pacePanel"><summary>Reading pace · '+p.pace+' min per lesson · '+n+' timed</summary><p>Enter the minutes you actually spent on a checked lesson. After three distinct entries, the median updates your estimates and rebalances remaining work. SQL exercises have a separate estimate.</p>'+(rows.length?'<form onsubmit="event.preventDefault();logPace(this)"><label>Completed lesson<select name="lesson">'+rows.map(([,id])=>'<option value="'+esc(id)+'">'+esc(studyItem(id).a[0])+(a.logged[id]?' · '+a.logged[id]+'m':'')+'</option>').join('')+'</select></label><label>Actual minutes<input type="number" name="elapsed" min="1" max="1440" required></label><button class="btn">Save time</button></form>':'<p>Check off a reading task to log its time here.</p>')+'</details>'
}
function focusPanel(p,left){
 let a=p.adapt,marks=oralMarks(p),ids=oralSet(p),weak=ids.filter(id=>marks[id]<2)
 let focus=[...new Set([...weak,...p.chosen.map(t=>ids.find(id=>studyItem(id).t===t))])].filter(Boolean)
 return '<section class="box"><strong>'+Math.max(0,left)+' days remaining</strong> · '+studyTime(p.days.flat().reduce((s,t)=>s+duration(p,t),0))+' planned'+(a.moved?'<p>'+a.moved+' missed tasks redistributed at the last catch-up. Completed work stays checked.</p>':'')+
 '<p>Unfinished work automatically moves forward when you reopen this plan on a new day.</p>'+gapList(p.jd,p.chosen,a.weak)+
 '<details class="finish" '+(left<=2&&left>=0?'open':'')+'><summary>Final 48 hours · Revision</summary><p>Two days out · Explain the weak answers first. Then trace one example per topic without notes.</p>'+focus.map(id=>'<p>'+btn(id,(weak.includes(id)?'Retry · ':'Review · ')+esc(studyItem(id).a[0]),'','plain')+'</p>').join('')+'<p>Last day · Rehearse your answers aloud and walk through one production failure, recovery and verification.</p>'+btn('oral/'+p.id+'/'+Math.max(0,ids.indexOf(weak[0])),'Start oral revision','play','btn primary')+'</details></section>'+pacePanel(p)
}
function validateAdapt(p,valid){
 let a=p.adapt
 if(!p.full||!a||!valid(a.last)||![a.week,a.weekend].every(x=>Number.isFinite(x)&&x>=0&&x<=24&&Number.isInteger(x*4))||!(a.week+a.weekend)||![a.weak,a.strong].every(xs=>Array.isArray(xs)&&xs.every(t=>p.chosen.includes(t)))||!a.logged||typeof a.logged!=='object'||Array.isArray(a.logged)||!Object.entries(a.logged).every(([id,n])=>studyItem(id)&&Number.isInteger(n)&&n>0&&n<=1440)||a.moved!==undefined&&!Number.isInteger(a.moved))throw Error()
}

