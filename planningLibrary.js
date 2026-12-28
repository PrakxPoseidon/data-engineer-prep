terms.Agentic=/\b(agentic(?: ai)?|ai agents?|genie code|cortex code|coco|genai|generative ai|llmops|llms?|rag|graphrag|hybrid search|retrieval augmented generation|embeddings?|transformers?|vector (?:databases?|search|stores?)|mcp|fine[- ]tuning|knowledge graphs?|context engineering|semantic search|inference optimization|machine learning)\b/gi
const planLabel=t=>t==='Agentic'?'Agentic AI':label(t)
let studyIndex
function planningLibrary(){
 if(studyIndex)return studyIndex
 let index=new Map()
 function add(id,t,title,group,question,answer,desc=''){
 index.set(id,{id,t,a:[title],group,qa:[question,answer],body:(question+' '+desc).toLowerCase()})
 }
 for(let l of lessons)add(l.id,l.t,l.a[0],sectionOf(l.id).title,...viva(l),l.a[1])
 for(let x of fieldIndex)add(x.r,x.t,x.title,x.area||units[x.r].group,x.story+' '+x.code+' '+x.question,x.answer+' — '+x.why)
 for(let x of aiList){
 let s=aiBooks[x.i].sections[x.j]
 add(x.r,'Agentic',x.title,x.group,s.question||'Explain '+s.title+' and give one practical use in a governed data workflow.',s.answer||s.body.replace(/[#*]/g,'').trim().slice(0,560)+'…',s.body.slice(0,1200))
 }
 for(let [t,book,names,url] of [['Snowflake',sfBookData,sfNames,sfURL],['Databricks',dbBookData,dbNames,dbURL]])
 book.forEach((b,i)=>b.sections.forEach(([title,body,q,a],j)=>add(url(i,j),t,title,names[i],q,a,body.slice(0,800))))
 sqlTasks.forEach(([title,q,why,sql],i)=>add('sql/'+i,'SQL',title,sqlModules[Math.floor(i/3)][0],q,sql+' — '+why))
 sfLessons.forEach((s,i)=>add('sf/'+i,'Snowflake',s[0],sfTopic(i),s[11],s[12],s[1]))
 studyIndex=index
 return index
}
const studyItem=id=>planningLibrary().get(id)
function jdWords(jd){
 return [...new Set(jd.toLowerCase().match(/[a-z0-9]{3,}/g)||[])].filter(w=>!('for and with data experience years strong have work required skills knowledge must engineering engineer the this using from tools role building development design team our are need such will'.split(' ').includes(w)))
}
function rankStudy(t,jd){
 let words=jdWords(jd),mentions=matches(jd).find(x=>x.t===t).found
 const routeHints=[[/genie code/i,'ai/9/'],[/coco|cortex code/i,'ai/10/'],[/graph\s*rag|knowledge graph/i,'ai/4/'],[/\brag\b|hybrid search/i,'ai/3/'],[/mcp|context engineering/i,'ai/5/'],[/llmops|observability/i,'ai/6/'],[/fine.tun|inference/i,'ai/7/'],[/vector|semantic search/i,'ai/2/'],[/window function/i,'sql/2[789]$'],[/auto loader/i,'brick/1/'],[/unity catalog/i,'brick/4/'],[/snowpipe/i,'snow/4/']]
 const scored=[...planningLibrary().values()].filter(l=>l.t===t).map(l=>{
 let name=l.a[0].toLowerCase(),group=l.group.toLowerCase(),meta=pageMeta(l.id)
 let score=(meta.done?-15:0)+(state.reviews[l.id]?.due<=day()?10:0)+(focusRules[l.id]?.test(jd)?26:0)
 for(let [rx,prefix] of routeHints)if(rx.test(jd)&&new RegExp('^'+prefix).test(l.id))score+=40
 for(let w of words)if(w!==t.toLowerCase())score+=name.includes(w)?9:group.includes(w)?4:l.body.includes(w)?1:0
 for(let w of mentions)if(w!==t.toLowerCase())score+=name.includes(w)?18:group.includes(w)?8:0
 return {l,score}
 }).sort((a,b)=>b.score-a.score)
 return scored.map(x=>x.l)
}
function studyTime(m){
 m=Math.ceil(m)
 return m>=60?Math.floor(m/60)+'h'+(m%60?' '+m%60+'m':''):m+'m'
}
function taskTopic([k,id]){
 if(k==='case')return studyItem(cases[id][0]).t
 if(k==='lab')return id<4?'SQL':'Python'
 if(k==='incident')return simTools[drills[id].t]
 if(k==='mock'||k==='rehearse')return id
 return studyItem(id).t
}
function duration(p,[k,id]){
 if(!p.full)return 20
 if(p.adapt&&k==='recall')return 5
 if(p.adapt&&k==='learn'&&p.adapt.logged[id])return p.adapt.logged[id]
 if(k==='rehearse')return 6*p.chosen.length
 if(k==='incident'||k==='case')return 10
 if(k==='lab'||k==='mock'||k==='learn'&&id.startsWith('sql/'))return 25
 return k==='learn'?p.pace:10
}
function splitTime(p,tasks){
 let out={}
 for(let task of tasks){
 if(task[0]==='rehearse'){for(let t of p.chosen)out[t]=(out[t]||0)+6;continue}
 let t=taskTopic(task)
 out[t]=(out[t]||0)+duration(p,task)
 }
 return out
}
function chooseSchedule(name,jd,count,pace,chosen,preview=false){
 let order=matches(jd).filter(x=>chosen.includes(x.t)).map(x=>x.t)
 let p={id:Date.now().toString(36),name,jd,start:day(),full:true,pace,chosen:order,days:Array.from({length:count},()=>[]),done:[]}
 const scores=simScores()
 let queues=order.map(t=>{
 let reads=rankStudy(t,jd).map(l=>['learn',l.id])
 let practice=[...problems.map((_,i)=>['lab',i]),...cases.map((_,i)=>['case',i]),...drills.map((_,i)=>['incident',i]).sort((a,b)=>(scores[a[1]]||0)-(scores[b[1]]||0))].filter(task=>taskTopic(task)===t)
 if(topics.includes(t))practice.push(['mock',t])
 let tasks=[],i=0
 reads.forEach((task,j)=>{
 tasks.push(task)
 while(i<practice.length&&i+1<=(j+1)*practice.length/reads.length)tasks.push(practice[i++])
 })
 return {t,tasks,used:0,total:tasks.reduce((s,x)=>s+duration(p,x),0)}
 })
 let exam=['rehearse',order[0]],total=queues.reduce((s,q)=>s+q.total,0)+duration(p,exam)
 let ordered=queues.flatMap(q=>q.tasks.map(task=>{
 let cost=duration(p,task)
 q.used+=cost
 return {task,cost,at:(q.used-cost/2)/q.total}
 })).sort((a,b)=>a.at-b.at)
 let spent=0
 for(let {task,cost} of ordered){
 let d=Math.min(count-1,Math.floor((spent+cost/2)*count/total))
 p.days[d].push(task);spent+=cost
 }
 for(let tasks of p.days)tasks.sort((a,b)=>order.indexOf(taskTopic(a))-order.indexOf(taskTopic(b)))
 p.days[count-1].push(exam)
 p.mins=Math.ceil(total/count)
 return p
}
function workload(p){
 let tasks=p.days.flat(),n=tasks.filter(x=>x[0]==='learn').length,alloc=splitTime(p,tasks),total=Object.values(alloc).reduce((a,b)=>a+b,0)
 let peak=Math.max(...p.days.map(day=>day.reduce((s,x)=>s+duration(p,x),0)))
 return '<section class="loadCard"><small>FULL COVERAGE · '+p.days.length+' DAYS</small><h2>'+studyTime(total/p.days.length)+' per day on average</h2><p>'+studyTime(total)+' total · '+n+' lessons · '+(tasks.length-n)+' practice tasks · Busiest day '+studyTime(peak)+'</p>'+
 p.chosen.map(t=>'<div class="loadRow"><strong>'+planLabel(t)+'</strong><span>'+studyTime(alloc[t])+' total</span><b>≈ '+studyTime(alloc[t]/p.days.length)+'/day</b><i style="width:'+100*alloc[t]/total+'%"></i></div>').join('')+
 (peak>=480?'<p role="status"><strong>'+(peak>=1440?'This schedule cannot fit into a normal day.':'This is a heavy schedule.')+'</strong> At 8 study hours a day, the full workload needs at least '+Math.ceil(total/480)+' days. Extend your timeline or select fewer topics.</p>':'')+
 (p.adapt?adaptiveSummary(p):'')+'<details><summary>How the time is calculated</summary><p>Allow '+p.pace+' min per lesson, 25 per SQL exercise, coding lab or topic mock, 10 per incident or troubleshooting case and 6 per topic in the final interview. Estimates exclude breaks. Daily averages round up. Whole tasks stay together, so daily totals vary. Days without tasks are free for review.</p></details></section>'
}
function dayLoad(p,tasks){
 let alloc=splitTime(p,tasks)
 return tasks.length?studyTime(Object.values(alloc).reduce((a,b)=>a+b,0))+' · '+Object.entries(alloc).map(([t,m])=>planLabel(t)+' '+studyTime(m)).join(' · '):'Free for review'
}
function planStatus(p){
 let pending=[],completed=new Set(p.done),overdue=0
 p.days.forEach((tasks,d)=>tasks.forEach((task,i)=>{
 if(!completed.has(d+'-'+i)){pending.push(task);if(day(d,localDate(p.start))<day())overdue++}
 }))
 let n=p.days.flat().filter(([k])=>k==='learn').length
 let [r,title]=pending.length?taskData(pending[0],p):['oral/'+p.id+'/0','Rehearse interview answers']
 return '<div class="box upNext"><small>'+(pending.length?'NEXT STUDY BLOCK':'SCHEDULE COMPLETE')+'</small><h2>'+esc(title)+'</h2><p>'+n+' readings · '+(p.days.flat().length-n)+' practice blocks · '+studyTime(pending.reduce((s,x)=>s+duration(p,x),0))+' left</p>'+(overdue?'<p>'+overdue+' unfinished blocks from earlier days. Make a revised copy to plan the remaining days.</p>':'')+btn(r,'Open task','play','btn primary')+'</div>'
}
function setDeadline(f){
 const n=(Date.parse(f.elements.deadline.value)-Date.parse(day()))/86400000
 f.elements.count.value=Number.isInteger(n)?n:''
 planDate(f)
}
