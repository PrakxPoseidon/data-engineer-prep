const label=t=>t==='Modelling'?'Data Modelling':t
const groups=[
 ['Languages',['SQL','Python']],
 ['Data design',['Modelling','Architecture']],
 ['Data platforms',['Snowflake','Databricks']],
 ['Transformation & orchestration',['dbt','Airflow']],
 ['Processing & streaming',['PySpark','Kafka']]
]
const terms={
 SQL:/\b(sql|postgres(?:ql)?|mysql|t-sql|joins?|CTEs?|window functions?|query optimi[sz]ation|relational databases?)\b/gi,
 Python:/\b(python\d*|pandas|numpy|generators?|pytest|asyncio|csv parsing)\b/gi,
 Snowflake:/\b(snowflake|cortex code|coco|snowpipe|snowpark|virtual warehouses?|dynamic tables?|streams and tasks)\b/gi,
 dbt:/\b(dbt|data build tool|jinja|incremental models?|model contracts?)\b/gi,
 Airflow:/\b(airflow|dags?|xcom|orchestrat\w*|mwaa|cloud composer|backfills?)\b/gi,
 Databricks:/\b(databricks|genie code|delta lake|delta tables?|unity catalog|lakeflow|medallion|auto loader|liquid clustering)\b/gi,
 PySpark:/\b(pyspark|spark|spark sql|dataframes?|data skew|adaptive query execution|parquet)\b/gi,
 Kafka:/\b(kafka|confluent|consumer groups?|kraft|kafka connect|event streaming|message brokers?)\b/gi,
 Modelling:/\b(data model(?:s|l?ing)?|dimensional model\w*|star schema|snowflake schema|data warehous\w*|scd\w*|slowly changing dimensions?|normal[izs]+ation|facts? and dimensions?|kimball|fact tables?|dimension tables?)\b/gi,
 Architecture:/\b(architect\w*|system design|data design|etl|elt|data pipelines?|batch processing|real[ -]time|streaming|scalab\w*|data lake\w*|observability|lineage|cdc|change data capture|data quality|distributed systems?|disaster recovery|data platform|aws|azure|gcp)\b/gi
}
const focusRules={
 'SQL/5':/\bjoin(s|ing)?\b/i,'SQL/10':/window|rank/i,'SQL/11':/dedup|duplicates/i,'SQL/16':/query (performance|tuning|optimi)|explain/i,'SQL/8':/\bctes?\b/i,
 'Python/13':/generator|large file/i,'Python/9':/json|api/i,'Python/16':/pytest|unit test/i,
 'dbt/11':/incremental/i,'dbt/12':/snapshot|scd/i,'dbt/14':/contract/i,'dbt/15':/ci.cd|slim ci/i,
 'Airflow/0':/\bdags?\b/i,'Airflow/5':/backfill/i,'Airflow/7':/idempot/i,'Airflow/3':/xcom/i,
 'Snowflake/4':/snowpipe/i,'Snowflake/7':/streams and tasks/i,'Snowflake/9':/dynamic tables/i,'Snowflake/10':/pruning|micro.partition/i,
 'Databricks/2':/unity catalog/i,'Databricks/0':/medallion/i,'Databricks/1':/delta lake/i,'Databricks/10':/auto cdc|scd/i,
 'PySpark/11':/skew|adaptive query|aqe/i,'PySpark/12':/structured streaming|watermark/i,'PySpark/9':/broadcast/i,
 'Kafka/4':/consumer group/i,'Kafka/12':/exactly.once/i,'Kafka/10':/consumer lag/i,'Kafka/13':/kafka connect/i,
 'Modelling/7':/scd|slowly changing/i,'Modelling/3':/star schema|dimensional/i,'Modelling/0':/grain/i,
 'Architecture/5':/\bcdc\b|change data capture/i,'Architecture/1':/batch|backfill/i,'Architecture/2':/stream|real.time/i,'Architecture/9':/observability|lineage|data quality/i,'Architecture/10':/disaster recovery|rto|rpo/i,'Architecture/11':/system design|end.to.end/i
}
function matches(jd){
 return paths.map(t=>{
 const source=t==='Snowflake'?jd.replace(/snowflake schema/gi,''):jd
 let found=[...new Set((source.match(terms[t])||[]).map(s=>s.toLowerCase()))]
 let required=false,section=false
 for(let line of source.split(/[\n.;]|(?=\b(?:preferred|optional|nice[- ]to[- ]have|bonus|must[- ]have|required skills)\b)/i)){
 let optional=/\b(preferred|optional|nice[- ]to[- ]have|bonus|not required)\b/i.test(line)
 let must=!optional&&/\b(must|required|essential|mandatory|strong|expert|requirements)\b/i.test(line)
 if(optional||must||/responsibilities|about us/i.test(line))section=must
 if(section&&line.match(terms[t]))required=true
 }
 return {t,found,required,weight:Math.min(5,found.length)+(required?8:0)+(t==="Agentic"&&/genie code|cortex code|\bcoco\b/i.test(source)?2:0)}
 }).sort((a,b)=>b.weight-a.weight)
}
const createPlan=(...a)=>chooseSchedule(...a),rankLessons=(...a)=>rankStudy(...a)
const planBy=id=>state.plans.find(p=>p.id===id)
function planSummary(p){
 let n=p.days.flat().length,complete=p.done.length
 return '<div class="meta"><div class="spread"><span>'+complete+' of '+n+' tasks</span><strong>'+Math.round(complete*100/n)+'%</strong></div><div class="track"><i style="width:'+100*complete/n+'%"></i></div></div>'
}
function planBanner(){
 let p=state.plans[0]
 return '<a class="planBanner" href="#planner'+(p?'/'+p.id:'')+'"><span class="symbol">'+I('route')+'</span><span><strong>'+esc(p?p.name:'Have an interview coming up?')+'</strong><small>'+(p?'Revisit your study plan · Interview '+pretty(day(p.days.length,localDate(p.start))):'Turn a job description and your timeline into a daily study plan.')+'</small></span><span class="btn">'+(p?'View plan':'Build a plan')+'</span></a>'
}
function planForm(copy){
 const p=planBy(copy),remaining=p?Math.max(1,Math.round((Date.parse(day(p.days.length,localDate(p.start)))-Date.parse(day()))/86400000)):14
 return '<div class="read planner"><section class="sqHero"><small>INTERVIEW PREP</small><h1>Interview planner</h1><p>Choose your topics and deadline. Get a daily time estimate for every lesson and practice task, including completed material. A job description helps prioritise the order. Plans include the job description. Remove private information before saving.</p></section>'+(state.plans.length?'<h2>Saved plans</h2>'+state.plans.map(x=>'<a class="box savedplan" href="#planner/'+x.id+'"><strong>'+esc(x.name)+'</strong><span class="muted">'+x.days.length+' days · Interview '+day(x.days.length,localDate(x.start))+'</span>'+planSummary(x)+'</a>').join(''):'')+'<form class="box" oninput="budget(this)" onchange="budget(this)" onsubmit="buildPlan(event)"><h2>'+(p?'Create a revised plan':'New study plan')+'</h2><label>Role or company<input name="role" value="'+esc(p?.name||'').replaceAll('"','&quot;')+'" maxlength="80" placeholder="Data engineer · Example company"></label><div class="pair"><label>Days until interview<input type="number" name="count" min="1" max="365" required value="'+remaining+'" oninput="planDate(this.form)"></label><label>Minutes per lesson<input type="number" name="pace" required min="1" value="'+(p?.pace||20)+'"></label></div><label>Interview date<input type="date" name="deadline" required min="'+day(1)+'" max="'+day(365)+'" value="'+day(remaining)+'" onchange="setDeadline(this.form)"></label><p id="estimate">Study from today through '+day((remaining)-1)+'. Interview on '+day(remaining)+'.</p>'+scheduleOptions(p)+'<label>Job description (optional)<textarea id="jd" name="jd" maxlength="25000" placeholder="Paste the responsibilities, required tools and skills here…" oninput="matchView()">'+esc(p?.jd||'')+'</textarea></label><p>Keyword matching highlights topics in this library. Review your selection for skills it missed. Remove private information before pasting.</p><div id="matching">'+matchHTML(p?.jd||'',p?.chosen)+'</div>'+skillForm(p)+'<div id="budget" aria-live="polite">'+(p?workload(fitPlan(chooseSchedule('',p.jd,remaining,p.pace||20,p.chosen,true),{week:p.adapt?.week??3,weekend:p.adapt?.weekend??5,weak:[],strong:[],logged:{},last:day()})):'')+'</div><p id="planError" role="alert"></p><button class="btn primary">Generate and save plan</button></form></div>'
}
function planDate(f){let n=+f.elements.count.value;if(Number.isInteger(n)&&n>0&&n<=365)f.elements.deadline.value=day(n);$('#estimate').textContent=Number.isInteger(n)&&n>0&&n<=365?'Study from today through '+day(n-1)+'. Interview on '+day(n)+'.':'Enter 1 to 365 days.'}
function matchHTML(jd,chosen){
 let items=matches(jd),has=items.some(x=>x.found.length)
 return '<strong>Topics to include</strong><p>'+(has?'Matched skills are checked automatically. Change any selection.':jd.trim()?'No direct match. Choose topics manually.':'Choose topics or paste the job description above.')+'</p><div class="topicChecks">'+items.map(({t,found,required})=>'<label><input type="checkbox" name="topic" onchange="this.dataset.manual=1" value="'+t+'" '+((chosen?chosen.includes(t):found.length)?'checked':'')+'>'+logo(t)+'<span>'+planLabel(t)+'<small>'+(required?'Required · ':'')+esc(found.slice(0,3).join(', '))+'</small></span></label>').join('')+'</div>'
}
function matchView(){
 let box=$('#matching'),overrides=new Map([...box.querySelectorAll('[data-manual]')].map(el=>[el.value,el.checked]))
 box.innerHTML=matchHTML($('#jd').value)
 for(let el of box.querySelectorAll('input'))if(overrides.has(el.value)){el.checked=overrides.get(el.value);el.dataset.manual=1}
}
function budget(form){
 let n=+form.elements.count.value,pace=+form.elements.pace.value,chosen=Array.from(form.querySelectorAll('input[name=topic]:checked'),el=>el.value)
 $('#planError').textContent=''
 let a=preferences(form,chosen)
 $('#budget').innerHTML=chosen.length&&Number.isInteger(n)&&n>=1&&n<=365&&Number.isSafeInteger(pace)&&pace>0?workload(fitPlan(chooseSchedule('',form.elements.jd.value,n,pace,chosen,true),a)):''
}
function buildPlan(e){
 e.preventDefault()
 let f=new FormData(e.target),jd=f.get('jd').trim(),n=+f.get('count'),mins=+f.get('pace'),chosen=f.getAll('topic')
 if(!Number.isInteger(n)||n<1||n>365||!Number.isSafeInteger(mins)||mins<1)return;if(!chosen.length){$('#planError').textContent='Choose at least one topic.';return}
 let p=createPlan(f.get('role').trim()||'Interview · '+pretty(day(n)),jd,n,mins,chosen)
 fitPlan(p,preferences(e.target,chosen));if(p.adapt.blocked){$('#planError').textContent='Add study hours on at least one day before your interview.';return}
 p.questions=oralSet(p);state.plans.unshift(p);save();location.hash='planner/'+p.id
}
function taskData([type,id],p){
 if(type==='rehearse')return ['oral/'+p.id+'/0','Role-specific mock interview','Answer your scheduled questions aloud. Score each response and revisit weak areas.']
 if(type==='mock')return ['mock/'+id,'Mock interview · '+planLabel(id),'Answer five questions aloud. Review mistakes and prepare a one-minute project story.']
 if(type==='lab')return ['lab/'+id,'Code · '+problems[id][0],'Pass both tests. Explain an edge case.']
 if(type==='case')return ['case/'+id,'Troubleshoot · '+cases[id][1],'Pick a solution and explain why the others fail.']
 if(type==='incident'){let d=drills[id];return ['incidents/'+d.t+'/'+id,simTools[d.t]+' · '+d.signal,'Choose a response and explain how to verify recovery.']}
 let l=studyItem(id)
 return [id,planLabel(l.t)+' · '+l.a[0],type==='learn'?'Read the story, trace the diagram and solve the challenge.':type==='recall'?'Recall the solution before opening the lesson. Check your answer.':'Draw the flow from memory. Explain where it can fail and how to test it.']
}
function planPage(id){
 let p=planBy(id)
 if(!p)return planForm()
 refreshSchedule(p)
 let start=localDate(p.start),total=p.days.length,interview=day(total,start),left=Math.round((Date.parse(interview)-Date.parse(day()))/86400000)
 let covered=new Set(p.days.flat().filter(([k])=>k==='learn').map(([,id])=>studyItem(id).t))
 let review=matches(p.jd).filter(x=>p.chosen.includes(x.t))
 let pending=p.days.findIndex((tasks,d)=>tasks.some((_,i)=>!p.done.includes(d+'-'+i)))
 return '<div class="read planner">'+btn('planner','All interview plans','route','crumb')+'<h1>'+esc(p.name)+'</h1><p>'+interview+' · '+(left>0?left+' day'+(left===1?'':'s')+' to go':left===0?'Interview today':'Past interview')+'</p>'+(p.adapt?focusPanel(p,left):'')+(p.full?workload(p):'<p>Earlier plan · '+p.mins+' minutes per day. Make a revised copy for full coverage.</p>')+'<div class="box">'+planSummary(p)+'</div>'+planStatus(p)+readiness(p)+'<div class="box"><details><summary>Job description and priorities</summary><p>'+esc(p.jd)+'</p>'+review.map(x=>'<p><strong>'+planLabel(x.t)+'</strong> · '+esc(x.found.join(', ')||'Added manually')+'</p>').join('')+'<p>Priority uses required skills, matched terms, section titles, reading history and due reviews. Missed incidents come first in simulator practice.</p></details></div>'+(covered.size<review.length?'<p>Your time covers '+covered.size+' of '+review.length+' topics. Remaining topics for extra study: '+review.filter(x=>!covered.has(x.t)).map(x=>planLabel(x.t)).join(', ')+'.</p>':'')+'<div class="spread section wrap"><h2>Daily schedule</h2>'+btn('revise/'+p.id,'Make a revised copy','','btn')+'</div><p>Tick it here when you finish. These checkboxes track this interview separately from lesson completion.</p>'+p.days.map((tasks,d)=>{
 let date=day(d,start),done=tasks.filter((_,i)=>p.done.includes(d+'-'+i)).length
 return '<details class="box planDay" '+(d===pending||date===day()?'open':'')+'><summary>Day '+(d+1)+' · '+pretty(date)+(date===day()?' · Today':'')+' <span>'+done+'/'+tasks.length+'</span>'+(p.full?'<small class="daySplit">'+dayLoad(p,tasks)+(p.adapt?' · '+(capacity(p,d)?studyTime(capacity(p,d))+' available':'Day off'):'')+'</small>':'')+'</summary>'+tasks.map((task,i)=>{
 let [link,title,desc]=taskData(task,p),key=d+'-'+i
 if(task[0]==='recall'&&p.adapt)title='Spaced review · +'+task[2]+'d · '+title
 return '<div class="planTask"><input type="checkbox" aria-label="Complete day '+(d+1)+' task '+(i+1)+'" value="'+key+'" onchange="markTask(this)" '+(p.done.includes(key)?'checked':'')+'><div>'+btn(link,esc(title),'','plain')+'<small>'+studyTime(duration(p,task))+' · '+desc+'</small></div></div>'
 }).join('')+'</details>'
 }).join('')+'<button class="btn" onclick="removePlan()">Delete this plan</button></div>'
}
function markTask(input){
 let p=planBy(location.hash.split('/')[1])
 p.done=p.done.filter(x=>x!==input.value)
 if(input.checked){p.done.push(input.value);record('plan/'+p.id+'/'+input.value)}else save()
 let details=input.closest('details');details.querySelector('summary span').textContent=details.querySelectorAll('input:checked').length+'/'+details.querySelectorAll('input').length
 $('.planner .meta').outerHTML=planSummary(p);$('.upNext').outerHTML=planStatus(p)
 if(p.adapt){$('.pacePanel').outerHTML=pacePanel(p);$('.adaptSummary').outerHTML=adaptiveSummary(p)}
}
function removePlan(){if(confirm('Delete this saved plan and its job description? Lesson history will stay.')){state.plans=state.plans.filter(p=>p.id!==location.hash.split('/')[1]);save();location.hash='planner'}}
function validatePlans(plans,valid){
 if(!Array.isArray(plans))throw Error()
 return plans.map(p=>{
 if(typeof p.id!=='string'||!/^[a-z0-9]{5,20}$/.test(p.id)||typeof p.jd!=='string'||p.jd.length>25000||typeof p.name!=='string'||p.name.length>80||!valid(p.start)||(p.full===true?(!Number.isSafeInteger(p.pace)||p.pace<1||!Number.isSafeInteger(p.mins)||p.mins<1):p.full!==undefined||![20,40,60,80,100,120].includes(p.mins))||!Array.isArray(p.chosen)||!p.chosen.length||new Set(p.chosen).size!==p.chosen.length||!p.chosen.every(t=>paths.includes(t))||!Array.isArray(p.days)||!p.days.length||p.days.length>365)throw Error()
 if(p.questions&&(!Array.isArray(p.questions)||p.questions.length!==p.chosen.length*3||new Set(p.questions).size!==p.questions.length||!p.chosen.every(t=>p.questions.filter(id=>studyItem(id)?.t===t).length===3)))throw Error()
 if(p.adapt!==undefined)validateAdapt(p,valid)
 let keys=[]
 p.days.forEach((tasks,d)=>{
 if(!Array.isArray(tasks)||(p.full?tasks.length>1000:tasks.length!==p.mins/20))throw Error()
 tasks.forEach((task,i)=>{
 if(!Array.isArray(task)||(p.adapt&&task[0]==='recall'?task.length!==3||!intervals.includes(task[2]):task.length!==2))throw Error()
 let [type,id]=task
 if(!(['learn','recall','explain'].includes(type)&&studyItem(id)||type==='incident'&&Number.isInteger(id)&&!!drills[id]||type==='rehearse'&&p.chosen.includes(id)||type==='mock'&&topics.includes(id)||Number.isInteger(id)&&id>=0&&(type==='lab'&&id<problems.length||type==='case'&&id<cases.length)))throw Error()
 keys.push(d+'-'+i)
 })})
 if(!Array.isArray(p.done)||new Set(p.done).size!==p.done.length||!p.done.every(k=>keys.includes(k)))throw Error()
 return p
 })
}

