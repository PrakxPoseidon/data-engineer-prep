const checks=[
['SQL','A customer with no purchases vanishes after a left join. Where should an order status condition go to keep that customer?','In the join condition','In the final WHERE on order status',0,'The final filter discards the null-extended row.','SQL/5'],
['Python','A retry appends records to the previous batch. Which default can retain a list across calls?','None with a new list inside the function','A list created in the function signature',1,'The default expression runs when the function is defined.','Python/5'],
['Snowflake','A query scans almost every micro-partition for one day. What evidence is most useful first?','The number of dashboards','Partitions scanned versus total and the date predicate',1,'Check pruning and the filter before increasing compute.','Snowflake/10'],
['Databricks','Two changes to the same key arrive out of order. What should determine which change wins?','A trusted source sequence with a tie rule','The order files reach storage',0,'Delivery order can differ from business order.','Databricks/10'],
['PySpark','A huge fact table joins a tiny dimension that fits on each executor. What could reduce movement of the fact table?','Repartition both inputs to one partition','Broadcast the dimension',1,'A broadcast join can avoid shuffling the large side. Verify the actual plan.','PySpark/9'],
['dbt','An incremental model misses corrections to old orders. Which boundary deserves inspection?','The source change timestamp and merge key','The naming scheme for staging folders',0,'Creation time alone can exclude later corrections.','dbt/11'],
['Airflow','A backfill uses the current clock and rewrites today repeatedly. What should determine the input slice?','The task start time','The scheduled data interval',1,'Each historical run should target its own interval.','Airflow/5'],
['Kafka','A worker commits a consumer offset before a database write. It crashes before writing. What can happen?','The record may be skipped on restart','The database automatically rolls back the offset',0,'A separate database and offset commit do not share a transaction.','Kafka/12'],
['Modelling','A customer moves. Last year’s report must keep the original region. Which join works?','Join to the current region','Match the event time to the applicable historical version',1,'Use non-overlapping effective intervals for each key.','Modelling/7'],
['Architecture','How do you detect a source that sends no events at all?','An independent freshness deadline or heartbeat','Only check the values on received events',0,'A validation rule over received rows cannot detect an empty feed by itself.','Architecture/9'],
['Agentic','An assistant quotes private content outside the user’s role. Where should access be enforced?','Only in the response prompt','During retrieval and at the underlying resource',1,'Filter before exposing context to the model. Recheck the caller on each action.','ai/3/7'],
['Architecture','A region can lose at most five minutes of writes. Which recovery result directly tests this goal?','Time until the status page is green','Gap between the latest durable source write and restored data',1,'Recovery point measures data loss. Recovery time measures elapsed restoration time.','Architecture/10'],
['Architecture','Events are replayed after restoring the sink. What prevents duplicate effects?','Stable event identities and idempotent writes','A larger consumer pool',0,'Every repeated event must produce the same business effect.','Architecture/5'],
['Architecture','An hourly report is correct but a fraud response must arrive in seconds. What should change first?','Run every historical report continuously','Separate the low-latency decision path from the historical report',1,'The two consumers have different latency and cost constraints.','Architecture/2']
]
function evidence(k,ok){
 let log=state.evidence??={},old=log[k],date=day(),prior=old&&old.date!==date
 log[k]={date,ok:!!ok,delayed:prior?!!ok:old?.delayed??null,missed:!ok||!!old?.missed}
 save()
}
let checkCache
function testBank(){
 return checkCache??=checks.concat(paths.map(t=>[t,...screens[t],rankStudy(t,'')[0].id]))
}
function testPage(i){
 let bank=testBank(),row=bank[i]
 if(!row)return readinessBoard()
 let [t,q,a,b,correct,why,r]=row
 return '<article class="read">'+btn('readiness','← Interview readiness','','crumb')+'<small>'+planLabel(t)+' · Check '+(i+1)+' of '+bank.length+'</small><h1>'+esc(q)+'</h1><div class="answerSet">'+[a,b].map((x,j)=>'<button class="box" onclick="answerCheck('+i+','+j+')">'+esc(x)+'</button>').join('')+'</div><div id="verdict" role="status"></div></article>'
}
function answerCheck(i,j){
 let bank=testBank(),[t,q,a,b,c,w,r]=bank[i],ok=c===j
 evidence('q/'+i,ok);record('check/'+i)
 document.querySelectorAll('.answerSet button').forEach(b=>b.disabled=true)
 let next=bank.findIndex((x,n)=>!state.evidence['q/'+n])
 $('#verdict').innerHTML='<div class="box"><h2>'+(ok?'Correct':'Try this reasoning')+'</h2><p>'+esc(w)+'</p>'+btn(r,'Review lesson','','plain')+'</div>'+btn(next<0?'readiness':'test/'+next,next<0?'See readiness':'Next untested question')
}
function scoresForBoard(){
 let e=state.evidence||{},bank=testBank(),code=[],incident=simScores()
 for(let [k,arr,passed] of [['lab',problems,state.solved],['sql',sqlTasks,state.sqlPassed]])arr.forEach((_,i)=>{
 let x=e[k+'/'+i]
 if(x||passed.includes(i))code.push(x?x.ok:true)
 })
 let rated=design=>bank.flatMap(([t],i)=>((t==='Architecture')===design&&e['q/'+i])?[e['q/'+i].ok]:[])
 let recall=Object.entries(e).filter(([k,x])=>k.startsWith('q/')&&x.delayed!=null).map(([,x])=>x.delayed)
 let casesDone=drills.flatMap((_,i)=>[1,-1].includes(incident[i])?[incident[i]===1]:[])
 return [['Concept mastery',rated(false),'test/'+nextCheck(false),'Test concepts'],['Coding proficiency',code,'lab','Open coding lab'],['Production troubleshooting',casesDone,'incidents','Solve an incident'],['System design',rated(true).concat(seniorCases.slice(0,10).flatMap((_,i)=>e['senior/'+i]?[e['senior/'+i].ok]:[])),'test/'+nextCheck(true),'Test design'],['Knowledge retention',recall,'test/'+nextCheck(null),'Repeat a check']]
}
function nextCheck(design){
 let e=state.evidence||{}
 return testBank().map(([t],i)=>({i,x:e['q/'+i],t})).filter(o=>design===null||((o.t==='Architecture')===design)).sort((a,b)=>{
 let priority=x=>design===null?(x&&x.date<day()?0:x?1:2):!x?0:x.ok?2:1
 return priority(a.x)-priority(b.x)
 })[0].i
}
function jdEvidence(p){
 if(!p||!p.jd.trim())return '<p>Include a job description in your plan to track coverage.</p>'
 let found=matches(p.jd).filter(x=>x.found.length),bank=testBank(),scores=simScores(),e=state.evidence||{}
 if(!found.length)return '<p>No recognised track keywords in this description.</p>'
 let passed=found.filter(x=>problems.some((_,i)=>x.t===(i<4?'SQL':'Python')&&(e['lab/'+i]?.ok??state.solved.includes(i)))||x.t==='SQL'&&sqlTasks.some((_,i)=>e['sql/'+i]?.ok??state.sqlPassed.includes(i))||bank.some(([t],i)=>t===x.t&&e['q/'+i]?.ok)||drills.some((d,i)=>simTools[d.t]===x.t&&scores[i]===1)||oralSet(p).some(id=>studyItem(id).t===x.t&&oralMarks(p)[id]===2))
 return '<h2>'+Math.round(100*passed.length/found.length)+'% · JD coverage</h2><p>'+passed.length+' of '+found.length+' matched tracks have a passed check or lab, successful incident or confident oral rating. This measures exposure to matched tracks only.</p>'+found.map(x=>btn('test/'+bank.findIndex(([t])=>t===x.t),(passed.includes(x)?'✓ ':'○ ')+planLabel(x.t),'','btn')).join(' ')+gapList(p.jd,p.chosen,[])
}
function readinessBoard(planId){
 let metrics=scoresForBoard(),pct=arr=>arr.length?Math.round(100*arr.filter(Boolean).length/arr.length):null,measured=metrics.filter(x=>x[1].length),total=measured.length===5?Math.round(metrics.reduce((s,x)=>s+pct(x[1]),0)/5):null
 let p=planBy(planId)||state.plans[0],bank=testBank()
 return '<div class="read readyBoard"><section class="sqHero"><small>INTERVIEW READINESS</small><h1>'+(total===null?measured.length+' of 5 areas assessed':total+'% overall readiness')+'</h1><p>'+(total===null?'Try each area and repeat a question on a later day to unlock the overall score.':'Each area contributes equally. Use the sample sizes below to judge how much evidence you have.')+'</p></section><div class="metricGrid">'+metrics.map(([title,arr,url,cta])=>'<section class="box"><small>'+title+'</small><h2>'+(arr.length?pct(arr)+'%':'Untested')+'</h2><progress max="100" value="'+(pct(arr)||0)+'"></progress><p>'+arr.filter(Boolean).length+' successful / '+arr.length+' assessed</p>'+btn(url,cta+' →','','accent')+'</section>').join('')+'</div><details class="box"><summary>How scores work</summary><p>System design includes the first ten senior workshop checks. Each item counts once using its latest scored result. Earlier passed labs count until retested. Retention uses your first answer to a previously attempted check on a later calendar day. The overall percentage averages the five areas. Reading, check-ins and job coverage do not affect it. This is a practice score, not a prediction of hiring success.</p></details><section class="box"><h2>Job description</h2>'+(p?'<select aria-label="Choose interview" onchange="location.hash=\'readiness/\'+this.value">'+state.plans.map(x=>'<option value="'+x.id+'" '+(p.id===x.id?'selected':'')+'>'+esc(x.name)+'</option>').join('')+'</select>':btn('planner','Create a study plan'))+jdEvidence(p)+'</section><h2>Question bank</h2>'+bank.map(([t,q],i)=>{let x=state.evidence?.['q/'+i];return btn('test/'+i,'<small>'+planLabel(t)+' · '+(!x?'New':x.ok?'Passed':'Retry')+'</small><br>'+esc(q),'','box questionRow')}).join('')+'</div>'
}
function restoreEvidence(v,s,valid){
 s.evidence={}
 for(let [k,x] of Object.entries(v.evidence||{})){
 if(!/^(q|lab|sql|case|incident|senior|card|review)\/[a-zA-Z0-9/]+$/.test(k)||!valid(x.date)||typeof x.ok!=='boolean'||typeof x.missed!=='boolean'||![null,true,false].includes(x.delayed))throw Error()
 s.evidence[k]={date:x.date,ok:x.ok,missed:x.missed,delayed:x.delayed}
 }
}

