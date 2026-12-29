const sfFigures=[
 [
  0,
  "https://payodatechnologyinc.medium.com/snowflake-cloud-data-platform-architecture-storage-layers-fca0903e9e00",
  "Snowflake documentation via Payoda Technology Inc",
  "Follow a request through cloud services, independent compute and shared storage.",
  "medium0.webp"
 ],
 [
  1,
  "https://medium.com/snowflake-explained/snowflake-cache-layers-explained-how-snowflakes-caching-layers-improves-the-performance-95d4692dacc4",
  "Venkatesh Kondam",
  "Distinguish a reused result from local warehouse data. The graphic’s “remote cache” label refers to remote storage here.",
  "medium1.webp"
 ],
 [
  4,
  "https://medium.com/snowflake/designing-right-time-data-ingestion-pipelines-in-snowflake-03bee3c818df",
  "Maja Ferle",
  "Follow Estuary’s streaming route into Snowflake. This connector is one option.",
  "medium2.webp"
 ],
 [
  4,
  "https://medium.com/snowflake/designing-right-time-data-ingestion-pipelines-in-snowflake-03bee3c818df",
  "Maja Ferle",
  "Compare the file route through an internal stage with the streaming route.",
  "medium3.webp"
 ],
 [
  5,
  "https://medium.com/snowflake/snowflake-achieving-lightning-fast-end-to-end-data-pipeline-86193e00ceb9",
  "Umesh Patel",
  "Find the point where a newly ingested row becomes a task input. Timings in the diagram are illustrative.",
  "medium4.webp"
 ],
 [
  2,
  "https://medium.com/snowflake/introducing-the-query-profile-fdc29c98f2b4",
  "Ember Crooks",
  "Locate the query in Snowsight before inspecting its execution profile.",
  "medium5.webp"
 ],
 [
  3,
  "https://medium.com/snowflake/snowflake-data-protection-features-part-i-1156f42eb64a",
  "Pooja Kelgaonkar",
  "Trace the recovery window for a permanent table. Actual retention depends on configuration and edition.",
  "medium6.webp"
 ],
 [
  6,
  "https://medium.com/snowflake/snowflake-flatten-json-with-outer-switch-1ffa2e2406f8",
  "Sachin Mittal",
  "Look for the parent row preserved when an array expands to no elements.",
  "medium7.webp"
 ],
 [
  7,
  "https://medium.com/snowflake/introducing-snowflake-role-based-access-control-76f90fbd100b",
  "John Ryan",
  "Trace permissions from a user through a role to objects.",
  "medium8.webp"
 ],
 [
  8,
  "https://medium.com/%40laura.m.mitchell/cutting-snowflake-costs-using-admin-dashboards-cost-tools-snowsight-e249bd810999",
  "Laura Mitchell",
  "A visual guide to the cost tools discussed in the linked article.",
  "medium9.webp"
 ],
 [
  9,
  "https://medium.com/%40DataSense-community/no-more-context-switching-developing-dbt-inside-snowsight-49385b7e1186",
  "DataSense",
  "Find the model files in the workspace and distinguish the editor from the deployed project.",
  "medium10.png"
 ],
 [
  10,
  "https://medium.com/snowflake/demystifying-data-sharing-in-snowflake-e8c1155a6d79",
  "Cristian Scutaru",
  "Think of a share as access to selected pieces of a larger dataset.",
  "medium11.webp"
 ],
 [
  11,
  "https://medium.com/snowflake/operationalizing-snowpark-python-part-one-892fcb3abba1",
  "Caleb Baechtold",
  "Compare the client API, UDFs and stored procedures. Where does each piece of code run?",
  "medium12.jpg"
 ],
 [
  12,
  "https://medium.com/snowflake/when-to-use-iceberg-tables-in-snowflake-c087240759cb",
  "Dremio via Mike Taveirne",
  "Follow the catalog pointer through metadata, manifests and data files.",
  "medium13.png"
 ],
 [
  13,
  "https://medium.com/snowflake/choosing-between-snowflake-cortex-search-analyst-and-agent-a-practical-architecture-guide-843afd44612d",
  "Jimish Kadakia",
  "Choose a tool for a structured metric, a document lookup or a multi-step request.",
  "medium14.webp"
 ]
]
const sfNames=[...new Set(sfLessons.map((_,i)=>sfTopic(i)))]
const sfPages=sfBookData.map(({sections})=>sections.map(s=>s.join(' ').toLowerCase()))
const sfKey=(i,j)=>i+'/'+j
const sfURL=(i,j)=>'snow/'+sfKey(i,j)
const sfIndexFor=i=>sfNames.indexOf(sfTopic(i))
const sfPageDone=(i,j)=>state.snowRead.includes(sfKey(i,j))
const sfReadCount=i=>sfBookData[i].sections.filter((_,j)=>sfPageDone(i,j)).length
const sfTotal=sfBookData.reduce((n,t)=>n+t.sections.length,0)
const sfFirst=i=>Math.max(0,sfBookData[i].sections.findIndex((_,j)=>!sfPageDone(i,j)))
const sfResume=i=>state.snowLast?.startsWith(i+'/')&&!sfPageDone(i,+state.snowLast.split('/')[1])?+state.snowLast.split('/')[1]:sfFirst(i)
function sfStart(){
 let i=state.snowLast?+state.snowLast.split('/')[0]:0
 if(sfReadCount(i)===sfBookData[i].sections.length)i=Math.max(0,sfBookData.findIndex((t,k)=>sfReadCount(k)<t.sections.length))
 return sfURL(i,sfResume(i))
}
function sfBooks(q,tier){
 const cards=sfBookData.map(({sections,n},i)=>{
 const name=sfNames[i],ids=sfLessons.map((_,k)=>k).filter(k=>sfTopic(k)===name),p=sfPriority(ids[0]),done=sfReadCount(i)
 if(tier===4?done===sections.length:tier&&p!==tier)return ''
 let matches=q?sfPages[i].flatMap((s,j)=>s.includes(q)?[j]:[]):[]
 if(q&&!matches.length&&!ids.some(k=>sfMatches(k,q)))return ''
 let j=matches.length?matches[0]:sfResume(i)
 return '<article class="sfCard"><a href="#'+sfURL(i,j)+'"><small>P'+p+' &nbsp; / &nbsp; '+Math.ceil(n/200)+' min read</small><h2>'+esc(name)+'</h2><p>'+esc(matches.length?sections[j][0]:sfIntros[i])+'</p><progress aria-label="Reading progress" max="'+sections.length+'" value="'+done+'"></progress><div class="spread"><span>'+done+' of '+sections.length+' sections</span><strong>'+(q?'Read match':done===sections.length?'Revisit':done?'Continue':'Start')+' →</strong></div></a>'+(matches.length>1?'<details><summary>'+matches.length+' matching sections</summary>'+matches.map(k=>btn(sfURL(i,k),esc(sections[k][0]),'','accent')).join('')+'</details>':'')+'</article>'
 }).join('')
 return '<div class="sfGrid">'+(cards||'<p>No chapters match. Try a shorter search or change the priority.</p>')+'</div>'
}
const sfIntros=[
'How does a query find yesterday’s receipts in years of data?',
'Separate queueing, cold starts and cached results before resizing.',
'Use execution evidence to locate the expensive part of a query.',
'Recover a bad change and understand which data survives.',
'Choose a loading route, inspect rejects and make retries safe.',
'Follow one changed order through the pipeline to a fresh report.',
'Work through joins, ties, nested data and repeatable updates.',
'Trace effective permissions and protect sensitive rows and columns.',
'Reconcile a credit spike and prove whether a change saves money.',
'Fix conflicting sales totals and release tested transformations.',
'Deliver governed data to a partner and identify who pays.',
'Decide where Python runs and which operations move data.',
'Follow a table snapshot from its catalog to the actual files.',
'Match a business question to SQL, retrieval or an AI function.'
]
function sfBookSearch(q){return q?sfPages.flatMap((s,i)=>s.map((text,j)=>text.includes(q)?btn(sfURL(i,j),'Snowflake · '+esc(sfBookData[i].sections[j][0]),'book-open','accent'):'')).filter(Boolean).slice(0,5).join(''):''}
function sfArticle(s){
 return s.split(/\x60{3}/).map((v,i)=>i%2?'<pre><code>'+esc(v.replace(/^[a-zA-Z0-9_-]*\r?\n/,'').trimEnd())+'</code></pre>':v.trim().split(/\r?\n\s*\n/).filter(Boolean).map(p=>'<p>'+esc(p).replace(/\x60([^\x60\n]+)\x60/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replaceAll('\n','<br>')+'</p>').join('')).join('')
}
function sfArt(i){return sfFigures.filter(f=>f[0]===i).map(([,url,author,caption,file])=>'<figure><a href="'+file+'" target="_blank" rel="noopener"><img src="'+file+'" alt="'+esc(caption).replaceAll('"','&quot;')+'"></a><figcaption>'+esc(caption)+'<br><a class="accent" href="'+url+'" target="_blank" rel="noreferrer">'+esc(author)+' · Medium ↗</a></figcaption></figure>').join('')}
function sfRead(i,j){
 const {sections,n}=sfBookData[i],name=sfNames[i],key=sfKey(i,j)
 const [title,body,q,a]=sections[j],done=sfPageDone(i,j),next=j+1<sections.length?sfURL(i,j+1):i<13?sfURL(i+1,0):'Snowflake'
 state.snowLast=key;save()
 const ids=sfLessons.map((_,k)=>k).filter(k=>sfTopic(k)===name)
 let paras=sfArticle(body),cut=paras.indexOf('</p>')+4
 const visual=j===0?sfArt(i):''
 return '<section class="sq sf sfFull"><div class="spread wrap">'+btn('Snowflake','← All Snowflake topics','','accent')+'<select aria-label="Switch topic" onchange="location.hash=this.value">'+sfNames.map((s,k)=>'<option value="'+sfURL(k,sfResume(k))+'" '+(i===k?'selected':'')+'>'+esc(s)+'</option>').join('')+'</select></div><div class="sfLayout"><nav class="sfContents"><small>TOPIC '+(i+1)+' OF 14</small><h2>'+esc(name)+'</h2><span>'+Math.ceil(n/200)+' min read</span><progress max="'+sections.length+'" value="'+sfReadCount(i)+'" aria-label="Sections read"></progress><details open><summary>Contents</summary>'+sections.map(([h],k)=>'<a '+(j===k?'aria-current="page"':'')+' href="#'+sfURL(i,k)+'"><b>'+(sfPageDone(i,k)?'✓':k+1)+'</b>'+esc(h)+'</a>').join('')+'</details></nav><div class="sfText"><div class="sfJump"><strong>'+esc(name)+'</strong><select aria-label="Select section" onchange="location.hash=this.value">'+sections.map(([h],k)=>'<option value="'+sfURL(i,k)+'" '+(j===k?'selected':'')+'>'+(sfPageDone(i,k)?'✓ ':'')+(k+1)+' · '+esc(h)+'</option>').join('')+'</select></div><small>SECTION '+(j+1)+' OF '+sections.length+' &nbsp; / &nbsp; '+(done?'✓ READ':'P'+sfPriority(ids[0]))+'</small><h1>'+esc(title)+'</h1>'+paras.slice(0,cut)+visual+paras.slice(cut)+
 (i===8&&j===1?sfCalculator():'')+
 '<div class="sfTest"><small>INTERVIEW PRACTICE</small><h2>'+esc(q)+'</h2><textarea aria-label="Your practice answer" maxlength="3000" placeholder="Explain it in your own words. Saved with your progress." oninput="state.snowNotes[\''+key+'\']=this.value;save()">'+esc(state.snowNotes[key]||'')+'</textarea><details><summary>Compare your reasoning</summary>'+sfArticle(a)+'</details></div>'+
 '<div class="spread wrap">'+(j?btn(sfURL(i,j-1),'← Previous','','accent'):'')+'<button class="btn" onclick="sfToggle('+i+','+j+')">'+(done?'Mark unread':'Mark read')+'</button><button class="btn primary" onclick="sfAdvance('+i+','+j+',\''+next+'\')">'+(done?'':'Complete & ')+(j+1===sections.length?(i===13?'finish':'next topic →'):'continue →')+'</button></div>'+
 '<details><summary>More figures, short lessons and references</summary>'+(j?sfArt(i):'')+ids.map(k=>'<h3>'+btn('sf/'+k,esc(sfLessons[k][0])+' →','','accent')+'</h3><div class="sfLinks">'+sfLinks(k)+'</div>').join('')+'</details></div></div></section>'
}
function sfSetRead(i,j,yes){
 let k=sfKey(i,j)
 if(yes&&!sfPageDone(i,j)){state.snowRead.push(k);record('snow/'+k)}
 else if(!yes){state.snowRead=state.snowRead.filter(v=>v!==k);save()}
}
function sfToggle(i,j){sfSetRead(i,j,!sfPageDone(i,j));render(false)}
function sfAdvance(i,j,next){sfSetRead(i,j,true);location.hash=next}
function sfCalculator(){return '<div class="sfTest"><h2>Test the minimum charge</h2><p>Assume one cluster at four credits per hour. Each job runs for 12 seconds. Compare independent starts with one continuous run and a 60 second cooldown.</p><label>Number of jobs <input aria-label="Number of jobs" type="range" min="1" max="40" value="10" oninput="document.getElementById(\'calcResult\').textContent=sfCalc(+this.value)"></label><p id="calcResult" aria-live="polite">'+sfCalc(10)+'</p></div>'}
function sfCalc(n){return n+' jobs · Separate starts use '+(n*60/900).toFixed(3)+' credits. One batch uses '+((n*12+60)/900).toFixed(3)+' credits.'}
