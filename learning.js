const courseHeaders={
 Python:['Write reliable data jobs','From a messy order file to a tested, restartable Python pipeline.','generators, files or lists'],
 PySpark:['Think in partitions','Read a Spark plan, trace the shuffle and recover a streaming job.','skew, joins or partitions'],
 Modelling:['Model a marketplace','Start with one order. Design facts, history and financial reporting around it.','grain, SCD or keys'],
 Airflow:['Orchestrate a delivery','Trace each run from scheduling to recovery and learn what to do when a green DAG delivers bad data.','sensors, XCom or retries'],
 Kafka:['Follow an event','Track a payment through partitions, replicas, consumers and replay.','offsets, groups or lag'],
 dbt:['Ship trusted models','Turn raw orders into tested transformations and manage their release.','macros, tests or snapshots'],
 Agentic:['Build an AI data platform','Learn how models use evidence, connect tools and handle failure. Finish with a payment investigation and two platform masterclasses.','vectors, MCP, Genie or CoCo']
}
const aiList=[],aiIndex=Object.create(null)
aiBooks.forEach((b,i)=>{
 b.items=b.sections.map((s,j)=>{
 let r='ai/'+(i+1)+'/'+(j+1),u={r,i,j,t:'Agentic',title:s.title,pos:aiList.length+1,group:b.title}
 aiIndex[r]=u;aiList.push(u);return u
 })
})
function aiMeta(u,s){
 let b=aiBooks[u.i]
 return {...u,pos:u.j+1,total:b.items.length,context:b.title,done:!!s.aiDone?.includes(u.r),next:aiList[u.pos]?.r}
}
function aiMark(r,advance){
 let a=state.aiDone??=[],m=aiMeta(aiIndex[r],state)
 if(!m.done){a.push(r);record(r)}
 else if(!advance)a.splice(a.indexOf(r),1)
 save()
 if(advance)location.hash=m.next||'Agentic'
 else render(false)
}
function aiLookup(q){
 if(!q)return ''
 return aiList.filter(u=>(u.group+' '+u.title+' '+aiBooks[u.i].sections[u.j].body).toLowerCase().includes(q)).slice(0,5).map(u=>btn(u.r,'AI · '+esc(u.title),'','plain')).join('')
}
function coursesFor(t){
 return t==='Agentic'?{list:aiList,groups:aiBooks.map(b=>({group:b.title,items:b.items}))}:curricula[t]
}
const courseDone=u=>u.t==='Agentic'?state.aiDone?.includes(u.r)||false:uDone(u)
const courseNameOf=u=>u.t==='Agentic'?u.title:uName(u)
function courseHome(t){
 const {list,groups}=coursesFor(t),[title,desc,sample]=courseHeaders[t],count=list.filter(courseDone).length,
 next=list.find(u=>!courseDone(u))||list[0],ai=t==='Agentic'
 return back+'<section class="sq sf courseHome"><div class="sqHero"><small>'+displayName(t)+' &nbsp; / &nbsp; '+(ai?'8 LEVELS + 2 MASTERCLASSES':groups.length+' MODULES')+'</small><h1>'+title+'</h1><p>'+desc+'</p><div class="row wrap">'+btn(next.r,count===list.length?'Study again':count?'Continue course':'Start course','play')+(ai?btn('ai/9/1','Genie Code →','','sqGhost')+btn('ai/10/1','Snowflake CoCo →','','sqGhost'):btn(list.at(-1).r,'Final section →','','sqGhost'))+'</div><div class="sqMeter">'+list.map(u=>'<i class="'+(courseDone(u)?'passed':'')+'"></i>').join('')+'</div><span>'+count+' of '+list.length+' sections completed · '+Math.round(count*100/list.length)+'%</span></div><div class="sqFilter"><input id="courseQuery" type="search" placeholder="Search '+sample+'" aria-label="Find a section" oninput="changeCourse()"><select id="courseState" aria-label="Filter sections" onchange="changeCourse()"><option value="">All sections</option><option value="new">Unread</option><option value="read">Completed</option><option value="saved">Bookmarked</option></select></div><div id="courseMatches">'+courseMatches(t,'','')+'</div>'+(ai?'':'<details class="box"><summary>Chapter introductions and revision</summary>'+chapterList(t)+'</details>')+'</section>'
}
function changeCourse(){
 $('#courseMatches').innerHTML=courseMatches(wsRoute(),$('#courseQuery').value.trim().toLowerCase(),$('#courseState').value)
}
function courseMatches(t,q,status){
 const ai=t==='Agentic'
 return coursesFor(t).groups.map(({group,items},i)=>{
 let matches=items.filter(u=>{
 if(status==='new'&&courseDone(u)||status==='read'&&!courseDone(u)||status==='saved'&&!state.saved.includes(u.r)&&!state.bookPins.includes(u.r))return false
 return !q||(group+' '+courseNameOf(u)+' '+(ai?aiBooks[i].sections[u.j].body:u.field?fieldBooks[t][u.n].story:get(u.r).a[1])).toLowerCase().includes(q)
 })
 if(!matches.length)return ''
 let target=matches.find(u=>!courseDone(u))||matches[0],done=items.filter(courseDone).length
 return '<article class="sfCard courseCard"><a href="#'+target.r+'"><div class="spread"><small>'+(ai?i<8?'LEVEL '+(i+1):'PLATFORM MASTERCLASS':'MODULE '+String(i+1).padStart(2,'0'))+'</small><small>'+done+' / '+items.length+' read</small></div><h2>'+esc(group)+'</h2><progress max="'+items.length+'" value="'+done+'" aria-label="Section progress"></progress></a><div class="moduleRows">'+matches.map(u=>'<div class="sqRow"><a href="#'+u.r+'"><small>SECTION '+(ai?u.j+1:u.pos)+'</small><strong>'+esc(courseNameOf(u))+'</strong><span>'+(courseDone(u)?'✓ Read':state.bookPins.includes(u.r)||state.saved.includes(u.r)?'Saved':'')+' →</span></a></div>').join('')+'</div></article>'
 }).join('')||'<p class="box">No matching sections. Try another term or show all sections.</p>'
}
const pathways=[
'Examples|Tokens|Attention|Embeddings',
'Query|Vector index|Candidates|Ranked evidence',
'Question|Hybrid retrieval|Rerank|Cited answer',
'Source records|Entities|Relationships|Graph evidence',
'User intent|Context|Tool call|Validated result',
'Test case|Trace|Evaluate|Release gate',
'Reviewed labels|Adapt weights|Benchmark|Serve',
'Payment events|Trusted metrics|Agent tools|Incident review',
'Unity Catalog|Genie Code|Lakeflow|Validation',
'Business rules|CoCo|SQL and dbt|Reconciliation']
function aiMarkup(text){
 let inline=v=>esc(v).replace(/\*\*([^*\n]+)\*\*/g,'<strong>$1</strong>').replace(/\x60([^\x60\n]+)\x60/g,'<code>$1</code>')
 return text.split(/\x60{3}/).map((part,i)=>i%2?'<pre>'+esc(part.replace(/^[\w+-]*\r?\n/,'').trimEnd())+'</pre>':part.split(/\n\s*\n/).map(x=>{
 x=x.trim()
 if(!x||x==='---')return ''
 if(/^#{1,6} /.test(x))return '<h2>'+inline(x.replace(/^#+ /,''))+'</h2>'
 if(x.startsWith('|')&&x.includes('\n|'))return '<div class="aiTable"><table>'+x.split('\n').filter(s=>!/^\|[ |:-]+$/.test(s)).map((s,k)=>'<tr>'+s.replace(/^\||\|$/g,'').split('|').map(v=>k?'<td>'+inline(v.trim())+'</td>':'<th>'+inline(v.trim())+'</th>').join('')+'</tr>').join('')+'</table></div>'
 return '<p>'+inline(x).replaceAll('\n','<br>')+'</p>'
 }).join('')).join('')
}
function aiReader(r){
 const u=aiIndex[r],m=aiMeta(u,state),b=aiBooks[u.i],s=b.sections[u.j],prev=aiList[u.pos-2]
 let links=b.items.map(x=>'<a href="#'+x.r+'" '+(x===u?'aria-current="page"':'')+'><b>'+(courseDone(x)?'✓':x.j+1)+'</b>'+esc(x.title)+'</a>').join('')
 return '<section class="sq sf sfFull unitRead"><div class="spread wrap">'+btn('Agentic','← Agentic AI','','accent')+'<select aria-label="Jump to section" onchange="location.hash=this.value">'+aiBooks.map(book=>'<optgroup label="'+esc(book.title).replaceAll('"','&quot;')+'">'+book.items.map(x=>'<option value="'+x.r+'" '+(x===u?'selected':'')+'>'+(x.j+1)+' · '+esc(x.title)+'</option>').join('')+'</optgroup>').join('')+'</select></div><div class="sfLayout"><nav class="sfContents"><small>'+(u.i<8?'LEVEL '+(u.i+1):'MASTERCLASS')+'</small><h2>'+esc(b.title)+'</h2><progress value="'+b.items.filter(courseDone).length+'" max="'+b.items.length+'"></progress><details open><summary>Contents</summary>'+links+'</details></nav><article class="sfText read"><small>'+esc(b.title)+' · '+m.pos+' / '+m.total+'</small><h1>'+esc(s.title)+'</h1>'+
 (!u.j?'<div class="unitFlow">'+pathways[u.i].split('|').map((v,j)=>'<span><b>'+(j+1)+'</b> '+v+'</span>').join('')+'</div>':'')+
 (u.i===8?'<div class="genieNotice">Supplied masterclass · Product features can vary by workspace. <a class="accent" href="genie-masterclass.txt" download>Original text ↓</a></div>':'')+
 aiMarkup(s.body)+(s.code?'<pre>'+esc(s.code)+'</pre>':'')+
 (s.question?'<div class="sfTest"><small>INTERVIEW PRACTICE</small><h2>'+esc(s.question)+'</h2><details><summary>Check your explanation</summary><p>'+esc(s.answer)+'</p></details></div>':'')+
 '<details class="box"><summary>References and further reading</summary>'+b.sources.map(a=>'<p><a class="accent" target="_blank" rel="noopener noreferrer" href="'+esc(a.url)+'">'+esc(a.title)+' ↗</a></p>').join('')+'</details><label>My notes<textarea maxlength="3000" oninput="unitNote(this.value)" placeholder="Save your explanation on this browser">'+esc(state.unitNotes?.[r]||'')+'</textarea></label><div class="spread wrap">'+(prev?btn(prev.r,'← Previous','','accent'):'')+'<button class="btn" onclick="aiMark(\''+r+'\',false)">'+(m.done?'Mark unread':'Mark read')+'</button><button class="btn primary" onclick="aiMark(\''+r+'\',true)">'+(m.done?'':'Complete &amp; ')+(m.next?'continue →':'finish')+'</button></div></article></div></section>'
}
function platformCourse(i){return '<a class="box platformCourse" href="#ai/'+i+'/1">'+I('brain')+' Learn '+(i===9?'Databricks Genie Code':'Snowflake CoCo')+' →</a>'}
function copyStudyCode(button){
 let txt=button.parentElement.querySelector('pre').innerText
 navigator.clipboard.writeText(txt).then(()=>{button.textContent='Copied'}).catch(()=>{button.textContent='Select the code below to copy'})
}
function enhanceStudy(){
 document.querySelectorAll?.('.unitRead pre').forEach(pre=>{
 if(pre.parentElement.classList.contains('copyStudy'))return
 let wrap=document.createElement('div')
 wrap.className='copyStudy'
 pre.before(wrap)
 wrap.innerHTML='<button type="button" onclick="copyStudyCode(this)">Copy code</button>'
 wrap.append(pre)
 })
}
