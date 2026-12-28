const sqlGroups=[...coreSQL,...relSQL,...specialSQL,windowsSQL]
const sqlModules=[
['Query structure','query_structure','sql/select','The store sold three units on one receipt. Why does the dashboard show two sales? Trace each line from the till to the report.','Receipt lines','Choose a grain','Sales report'],
['Data types','data_types','language/types','A feed turns customer 007 into 7. The support team sees two accounts merged and finance sees missing paise. Decide what each field means before converting it.','Raw feed','Validate types','Clean records'],
['Filtering','filtering','functions/comparison','Marketing wants to send an offer today. A missing ID on the block list makes the whole audience disappear. Work out which conditions really hold.','Orders','Apply rules','Eligible buyers'],
['Aggregation','aggregating','functions/aggregate','Your busiest shop has the most transactions. Does it have the most repeat customers too? Decide what to count before comparing the shops.','Transactions','Group by shop','Shop metrics'],
['NULL values','null_values','functions/conditional','A weather station reports zero, then goes offline. A second station sends −1 when it fails. Averages change depending on which numbers you trust.','Sensor log','Decode gaps','Health report'],
['Joins','joins','sql/select','Finance sees a ₹100 order twice. The customer paid in two parts. Trace the matching rows before anyone issues a refund.','Orders + payments','Match keys','Reconciliation'],
['Strings','string_functions','functions/string','Your first shipment fails because the warehouse expects a padded code. While fixing it, you discover that two customer emails differ only by spaces.','Raw text','Normalise','Stable labels'],
['Dates & time','dates','functions/datetime','A late sale appears in March for the local team and February for the global team. Which month should finance close it in?','UTC event','Business clock','Reporting period'],
['Complex data','complex_data','functions/json','The checkout app sends a JSON basket. One basket is empty and another has three items. Unpacking the items can erase one order and triple another.','JSON basket','Extract items','Basket totals'],
['Window functions','window_functions','functions/window','An old update arrives after an order was deleted. The order shows up in the live dashboard again. You need to decide which change wins.','Change log','Rank versions','Current orders']]
const sqlLevels=['Beginner','Intermediate','Advanced']
const sqlPart=i=>sqlGroups[Math.floor(i/3)].slice(i%3*5,i%3*5+5)
const sqlStats=()=>state.sqlRead.length+'/30 lessons read · '+state.sqlPassed.length+'/30 labs passed'
const sqlLink=(i,j)=>'sql/'+i+(j==null?'':'/'+j)
const sqlNext=()=>sqlTasks.findIndex((_,i)=>!state.sqlRead.includes(i)||!state.sqlPassed.includes(i))
function sqlPromo(){return '<a class="sqPromo" href="#SQL">'+logo('SQL',true)+'<span><strong>SQL interview course</strong><small>150 concepts · '+sqlStats()+'</small></span>'+I('arrow-right')+'</a>'}
function sqlSearch(q){return q?sqlTasks.flatMap(([title],i)=>sqlPart(i).map(([name,,code],j)=>[name,code,title,sqlModules[Math.floor(i/3)][0]].join(' ').toLowerCase().includes(q)?btn(sqlLink(i,j),'SQL · '+esc(name),'book-open','accent'):'')).filter(Boolean).slice(0,10).join(''):''}
function sqFlow(m){return '<div class="sqFlow">'+m.slice(4).map(x=>'<b>'+esc(x)+'</b>').join('<span>→</span>')+'</div>'}
function sqlHub(){
let n=sqlNext()
return back+'<section class="sq"><div class="sqHero"><small>SQL &nbsp; / &nbsp; INTERVIEW COURSE</small><h1>Think in rows</h1><p>Follow the data through 10 real-world problems. Predict what each query returns, then test your own solution on two datasets.</p><div class="row wrap">'+btn(sqlLink(Math.max(n,0)),n<0?'Study again':n?'Continue course':'Start course','play')+btn('sql/29/lab','Try the final challenge →','','sqGhost')+'</div><div class="sqMeter">'+sqlTasks.map((_,i)=>'<i class="'+(state.sqlPassed.includes(i)?'passed':state.sqlRead.includes(i)?'readOnly':'')+'"></i>').join('')+'</div>'+sqlStats()+'</div><div class="sqFilter"><input type="search" id="sqFind" oninput="filterSQL()" aria-label="Search SQL" placeholder="Find a concept or function, e.g. lag, decimal, NULL"><select aria-label="Difficulty" id="sqLevel" onchange="filterSQL()"><option value="">All levels</option>'+sqlLevels.map((l,i)=>'<option value="'+i+'">'+l+'</option>').join('')+'</select></div><div id="sqModules">'+sqList('','')+'</div><h2>More practice in PostgreSQL</h2><p>These two chapters keep your original notes and section progress.</p><div class="unitGrid">'+chapterList('SQL')+'</div></section>'
}
function filterSQL(){$('#sqModules').innerHTML=sqList($('#sqFind').value.trim().toLowerCase(),$('#sqLevel').value)}
function sqList(q,l){return sqlModules.map((m,t)=>{
let rows=sqlLevels.map((level,k)=>{
let i=3*t+k,title=sqlTasks[i][0],all=[m[0],title].join(' ').toLowerCase().includes(q)
if(l!==''&&+l!==k)return ''
let cs=sqlPart(i).map((c,j)=>all||c.join(' ').toLowerCase().includes(q)?'<a href="#'+sqlLink(i,j)+'">'+esc(c[0])+'</a>':'').join('')
return cs?'<div class="sqRow"><a href="#sql/'+i+'"><small>'+level+'</small><strong>'+esc(title)+'</strong><span>'+(state.sqlPassed.includes(i)?'✓ Lab passed':state.sqlRead.includes(i)?'✓ Read':'15 min')+' →</span></a><details '+(q?'open':'')+'><summary>'+(q?'Matching concepts':'5 concepts')+'</summary>'+cs+'</details></div>':''
}).join('')
return rows?'<article class="box"><small>MODULE '+String(t+1).padStart(2,'0')+'</small><h2>'+m[0]+'</h2><p>'+m[3]+'</p>'+rows+'</article>':''
}).join('')||'<p>No matches. Try a shorter keyword or choose all levels.</p>'}
function sqlLesson(i,focus){
const t=Math.floor(i/3),m=sqlModules[t],task=sqlTasks[i],cs=sqlPart(i),level=sqlLevels[i%3]
if(focus)requestAnimationFrame(()=>document.getElementById('sq'+focus)?.scrollIntoView({block:'start'}))
return '<section class="sq sqLesson"><div class="spread wrap">'+btn('SQL','← SQL course','','accent')+'<select aria-label="Jump to lesson" onchange="location.hash=this.value">'+sqlTasks.map(([title],k)=>'<option value="sql/'+k+'" '+(k===i?'selected':'')+'>'+(k+1)+' · '+esc(title)+'</option>').join('')+'</select></div><div class="sqLead"><small>'+m[0]+' &nbsp; / &nbsp; '+level+' &nbsp; / &nbsp; Lesson '+(i+1)+' of 30</small><h1>'+esc(task[0])+'</h1><p>'+m[3]+'</p>'+sqFlow(m)+'<p><b>Your assignment</b> &nbsp;'+esc(task[1])+'</p><div class="spread wrap">'+btn(sqlLink(i)+'/lab','Go straight to the lab ↓','','btn primary')+'<span>~15 min with practice</span></div></div><div class="sqToc"><small>Five concepts · Trino SQL</small>'+cs.map(([name],j)=>btn(sqlLink(i,j),(j+1)+'. '+esc(name),'','accent')).join('')+'</div>'+
cs.map(([name,why,code,result,trap],j)=>'<article id="sq'+j+'" class="box"><small>CONCEPT 0'+(j+1)+' / 05</small><h2>'+esc(name)+'</h2><p>'+esc(why)+'</p><pre><code>'+esc(code)+'</code></pre><details><summary>Predict the output, then reveal it</summary><p>'+esc(result)+'</p><div class="sqTrap"><strong>Production pitfall</strong><br>'+esc(trap)+'</div></details></article>').join('')+
'<div class="spread wrap"><button class="btn" onclick="sqMark('+i+',this)" '+(state.sqlRead.includes(i)?'disabled':'')+'>'+(state.sqlRead.includes(i)?'✓ Lesson read':'Mark lesson as read')+'</button><a class="accent" target="_blank" rel="noreferrer" href="https://datadriven.io/learn/'+m[1]+'_'+level.toLowerCase()+'">DataDriven outline ↗</a><a class="accent" target="_blank" rel="noreferrer" href="https://trino.io/docs/current/'+m[2]+'.html">Trino docs ↗</a></div>'+
sqLab(i)+'<div class="spread wrap">'+(i?btn(sqlLink(i-1),'← Previous','','accent'):'')+btn('SQL','Course map','','accent')+(i<29?btn(sqlLink(i+1),'Next lesson →'):'')+'</div></section>'
}
function sqMark(i,b){if(!state.sqlRead.includes(i))state.sqlRead.push(i);record('sql/'+i);b.textContent='✓ Lesson read';b.disabled=true}
function sqTable({columns,values}){
return '<div class="sqTable"><table><thead><tr>'+columns.map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+values.map(r=>'<tr>'+r.map(v=>'<td>'+(v==null?'<i>NULL</i>':esc(String(v)))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'+(!values.length?'0 rows':'')
}
function sqData(t,n){return fixtures[t].map(([name,cols,...sets])=>'<b>'+name+'</b>'+sqTable({columns:cols.split(','),values:sets[n]})).join('')}
function sqLab(i){
let [title,prompt,hint,solution,why]=sqlTasks[i],t=Math.floor(i/3)
return '<article class="box" id="sqlab"><small>SQLite lab · '+(state.sqlPassed.includes(i)?'✓ Passed':'2 test datasets')+'</small><h2>'+esc(title)+'</h2><p>'+esc(prompt)+'</p>'+sqData(t,0)+'<label for="sqCode"><b>Your query</b></label><p>Use SQLite here. Functions can differ from the Trino examples. Your draft stays in this browser.</p><textarea spellcheck="false" maxlength="12000" id="sqCode" oninput="state.sqlDrafts['+i+']=this.value;save()">'+esc(state.sqlDrafts[i]??'SELECT * FROM '+fixtures[t][0][0])+'</textarea><div class="row wrap"><button class="btn" onclick="sqRun('+i+',false)">Run sample</button><button class="btn primary" onclick="sqRun('+i+',true)">Check both datasets</button><a href="https://sqlite.org/lang.html" rel="noreferrer" target="_blank" class="accent">SQLite docs ↗</a></div><div id="sqOutput" role="status"></div><details><summary>Need a hint?</summary><p>'+esc(hint)+'</p></details><details><summary>Show solution and interview reasoning</summary><pre>'+esc(solution)+'</pre><p>'+esc(why)+'</p></details></article>'
}
let sqActive
function sqRun(i,check){
const out=$('#sqOutput'),code=$('#sqCode').value
sqActive?.terminate()
out.textContent='Running locally…'
let worker
try{worker=sqActive=new Worker('sqlWorker.js')}catch{out.textContent='Open the hosted site to run SQL.';return}
let timer=setTimeout(()=>finish({error:'Query timed out. Try fewer rows.'}),10000)
function finish({actual,expected,version,passed,error}){
clearTimeout(timer);worker.terminate()
if(error){out.textContent=error;return}if(!out.isConnected||$('#sqCode').value!==code){out.textContent='Query changed. Please run again.';return}
if(check)evidence('sql/'+i,!!passed);if(passed&&out.isConnected){if(!state.sqlPassed.includes(i))state.sqlPassed.push(i);record('sqlpass/'+i);$('#sqlab small').textContent='SQLite lab · ✓ Passed'}
out.innerHTML=(passed?'<strong>✓ Both datasets passed</strong><p>'+esc(sqlTasks[i][4])+'</p>':expected?version?'<b>The sample passed. Try this second input.</b><br>'+sqData(Math.floor(i/3),1):'<b>Check the sample result.</b>':'')+'<h3>Your rows</h3>'+sqTable(actual)+(expected?'<h3>Expected rows</h3>'+sqTable(expected)+'Compare values, column order and row order. Column names can differ.':'')
}
worker.onmessage=e=>finish(e.data)
worker.onerror=()=>finish({error:'The SQL engine could not load. Refresh and try again.'})
worker.postMessage([i,code,check])
}
