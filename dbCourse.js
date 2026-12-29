const dbSources=[[1,0,"Data lakehouse","https://docs.databricks.com/aws/en/lakehouse"],[1,0,"Delta Lake","https://docs.databricks.com/aws/en/delta"],[1,0,"Table types","https://docs.databricks.com/aws/en/tables/types"],[1,0,"Liquid clustering","https://docs.databricks.com/aws/en/tables/clustering"],[1,0,"Change data feed","https://docs.databricks.com/aws/en/tables/features/change-data-feed"],[1,1,"Auto Loader","https://docs.databricks.com/aws/en/ingestion/cloud-object-storage/auto-loader"],[1,1,"Ingest from cloud storage (COPY INTO)","https://docs.databricks.com/aws/en/ingestion/cloud-object-storage"],[1,2,"CDC and SCD Type 1/2","https://docs.databricks.com/aws/en/data-engineering/what-is-cdc"],[1,2,"Structured Streaming concepts","https://docs.databricks.com/aws/en/structured-streaming/concepts"],[1,2,"Lakeflow pipelines","https://docs.databricks.com/aws/en/ldp"],[1,2,"Lakeflow Jobs","https://docs.databricks.com/aws/en/jobs"],[1,3,"Optimizations","https://docs.databricks.com/aws/en/optimizations"],[1,3,"Compute resources","https://docs.databricks.com/aws/en/compute"],[1,3,"Photon","https://docs.databricks.com/aws/en/compute/photon"],[1,4,"Unity Catalog","https://docs.databricks.com/aws/en/data-governance/unity-catalog"],[1,4,"Access control","https://docs.databricks.com/aws/en/data-governance/unity-catalog/access-control"],[2,4,"Row filters and column masks","https://docs.databricks.com/aws/en/data-governance/unity-catalog/filters-and-masks"],[2,4,"Lineage","https://docs.databricks.com/aws/en/data-governance/unity-catalog/data-lineage"],[2,5,"CI/CD","https://docs.databricks.com/aws/en/dev-tools/ci-cd"],[2,5,"Declarative Automation Bundles","https://docs.databricks.com/aws/en/dev-tools/bundles"],[2,5,"Cost management","https://docs.databricks.com/aws/en/admin/usage"],[2,5,"System tables","https://docs.databricks.com/aws/en/admin/system-tables"],[2,5,"Data engineering best practices","https://docs.databricks.com/aws/en/data-engineering/best-practices"],[2,6,"SQL warehouses","https://docs.databricks.com/aws/en/compute/sql-warehouse"],[2,6,"dbt integration","https://docs.databricks.com/aws/en/partners/prep/dbt"],[3,7,"Secure data sharing","https://docs.databricks.com/aws/en/data-sharing"]]
const dbFigures=[[0,0,"https://medium.com/capital-one-tech/delta-lake-transaction-logs-explained-6b5f036e64e2","Capital One Tech","Locate the numbered commits and checkpoints inside the Delta log.","dbpic0.webp"],[1,0,"https://medium.com/%40shubhodaya.hampiholi/streaming-data-ingestion-with-databricks-auto-loader-8216d4ad3b67","Shubhodaya Hampiholi","Follow an incoming file through Auto Loader into a Delta table. This example uses Azure storage.","dbpic1.webp"],[2,0,"https://medium.com/towards-data-engineering/databricks-lakeflow-declarative-pipelines-real-time-change-data-capture-with-auto-cdc-6a36fb8e9136","The Brick Learning","Trace source changes through ingestion and apply them to a target. Older material labels the pipeline Delta Live Tables.","dbpic2.webp"],[2,1,"https://medium.com/towards-data-engineering/databricks-lakeflow-declarative-pipelines-real-time-change-data-capture-with-auto-cdc-6a36fb8e9136","The Brick Learning","Predict the final state of user 101 after this ordered insert, update and delete.","dbpic12.png"],[3,0,"https://medium.com/%40harun.raseed093/what-is-photon-in-databricks-7ae2e0485a53","Databricks via Harun Raseed Basheer","Distinguish work coordinated on the driver from tasks running on executors.","dbpic3.webp"],[4,0,"https://medium.com/%40ps.dhoni/databricks-unity-catalog-64aa217f04f1","Pan Singh Dhoni","Locate the governance boundary between a user and a data asset.","dbpic4.webp"],[4,1,"https://medium.com/%40ps.dhoni/databricks-unity-catalog-64aa217f04f1","Pan Singh Dhoni","Compare account identities with access to individual workspaces.","dbpic8.webp"],[5,0,"https://medium.com/databricks-platform-sme/integrating-databricks-asset-bundles-into-a-ci-cd-pipeline-on-azure-7b181b26d9ae","Alfeu Duran","Follow the release path from a Git change to separate Databricks environments in Azure.","dbpic11.png"],[6,0,"https://medium.com/henkel-data-and-analytics/event-based-orchestration-using-dbt-and-dagster-with-databricks-95e6e69d1c8e","Henkel Data & Analytics","Locate dbt in this event-driven workflow. A separate orchestrator coordinates the steps.","dbpic6.webp"],[6,5,"https://medium.com/henkel-data-and-analytics/event-based-orchestration-using-dbt-and-dagster-with-databricks-95e6e69d1c8e","Henkel Data & Analytics","Find the model directory and configuration files before choosing a dbt target.","dbpic10.png"],[7,0,"https://medium.com/google-cloud/databricks-to-bigquery-via-delta-sharing-part-1-full-load-981e364b8bb0","Arjit Shukla","Follow the two routes between a provider and recipients. This diagram uses the Delta Sharing name.","dbpic9.webp"]]
const dbNames=['Lakehouse and Delta','Ingestion','Pipelines','Performance','Governance','Operations','SQL','Sharing']
const dbIntros=['Trace a late payment through the Delta log, table design, clustering and change data feed.','Find a missing shipment and choose between COPY INTO and Auto Loader.','Reconstruct an order with CDC, history, Structured Streaming and Lakeflow.','Read a plan, identify a bottleneck and test compute and Photon choices.','Trace Unity Catalog permissions, then investigate masks, row filters and lineage.','Deploy with bundles, measure costs using system tables and plan recovery.','Investigate a slow dashboard and build reliable reporting models with dbt.','Share a parcel dataset with a partner and prove what they can access.']
const dbPriority=(i,j)=>i<4?1:i===4&&j<6?1:i===7?3:2
const dbPromo=()=>'<a class="sqPromo" href="#Databricks">'+logo('Databricks',true)+'<span><strong>Databricks interview course</strong><small>'+state.brickRead.length+' of '+dbTotal+' sections read · 8 chapters</small></span>'+I('arrow-right')+'</a>'
function dbBooks(q,tier){
 const cards=dbBookData.map(({sections,n},i)=>{
 let ids=sections.map((_,j)=>j).filter(j=>!tier||(tier===4?!dbPageDone(i,j):dbPriority(i,j)===tier))
 const match=dbNames[i].toLowerCase().includes(q)||dbSources.some(([p,k,title])=>k===i&&(!tier||tier===4||tier===p)&&title.toLowerCase().includes(q))
 const matches=q?ids.filter(j=>dbPages[i][j].includes(q)):[]
 if(q&&matches.length)ids=matches
 else if(q&&!match)return ''
 if(!ids.length)return ''
 const j=q?ids[0]:ids.includes(dbResume(i))?dbResume(i):ids.find(k=>!dbPageDone(i,k))??ids[0]
 const p=i===4&&(!tier||tier===4)?'1 + P2':dbPriority(i,j)
 return '<article class="sfCard"><a href="#'+dbURL(i,j)+'"><small>P'+p+' · '+Math.ceil(n/200)+' min read</small><h2>'+dbNames[i]+'</h2><p>'+esc(q?sections[j][0]:i===4&&tier===2?'Investigate row filters, column masks and downstream lineage.':dbIntros[i])+'</p><progress aria-label="Reading progress" max="'+sections.length+'" value="'+dbReadCount(i)+'"></progress><div class="spread"><span>'+dbReadCount(i)+' of '+sections.length+' sections</span><strong>'+(q?'Read match':dbReadCount(i)===sections.length?'Revisit':dbReadCount(i)?'Continue':'Start')+' →</strong></div></a><details><summary>Browse sections</summary>'+ids.map(k=>btn(dbURL(i,k),(dbPageDone(i,k)?'✓ ':'')+(k+1)+'. '+esc(sections[k][0]),'','accent')).join('')+'</details></article>'
 }).join('')
 return '<div class="sfGrid">'+(cards||'<p>No chapters match. Try a shorter search or change the priority.</p>')+'</div>'
}
function dbFilter(){$('#dbList').innerHTML=dbBooks($('#dbQuery').value.trim().toLowerCase(),+$('#dbTier').value)}
function dbHub(){
 return back+'<section class="sq sf db"><div class="sfHero"><div><small>DATABRICKS &nbsp; / &nbsp; INTERVIEW COURSE</small><h1>Inside the lakehouse</h1><p>Trace a late payment, recover a missing file and diagnose a slow dashboard. Each section ends with an interview question and a worked answer.</p><div class="row wrap">'+btn(dbStart(),state.brickLast?'Continue reading':'Start reading','play')+btn('dbdocs','26 references →','','sfRef')+'</div></div><svg viewBox="0 0 390 260" aria-hidden="true">'+[0,1,2].map((k)=>'<g transform="translate(20 '+(112-k*48)+')"><path fill="'+['#e68153','#c9d9df','#ffcf68'][k]+'" d="M15 65 160 0 305 65 160 130Z"/><path fill="#512727" opacity=".76" d="M15 65 160 130 305 65V82L160 148 15 82Z"/><text x="160" y="113" fill="#37232c" font-size="15" font-weight="700" text-anchor="middle">'+['Bronze','Silver','Gold'][k]+'</text></g>').join('')+'</svg></div><div class="sfStats"><b>'+state.brickRead.length+' of '+dbTotal+' sections read</b><span>8 chapters · 3 priorities</span></div><div class="sqFilter"><input type="search" aria-label="Search Databricks" id="dbQuery" placeholder="Find a topic, function or interview question" oninput="dbFilter()"><select aria-label="Priority" id="dbTier" onchange="dbFilter()"><option value="0">All priorities</option><option value="1">P1 · Foundations</option><option value="2">P2 · Production</option><option value="3">P3 · Sharing</option><option value="4">Unfinished</option></select></div><div id="dbList">'+dbBooks('',0)+'</div><h2 class="section">Earlier Databricks chapters</h2><div class="unitGrid">'+chapterList('Databricks')+'</div></section>'
}
function dbLinks(i){return '<div class="sfLinks">'+dbSources.filter(r=>r[1]===i).map(([p,,title,url])=>'<a class="accent" href="'+url+'" target="_blank" rel="noreferrer">P'+p+' · '+esc(title)+' ↗</a>').join('')+'</div>'}
const dbDestinations=[0,2,4,8,9,4,3,2,5,8,9,2,8,7,0,3,6,9,1,2,7,6,0,0,5,0]
function dbReferenceMap(i){
return dbSources.map(([p,k,t,url],idx)=>i===k?'<div class="spread wrap dbDoc">'+btn(dbURL(k,dbDestinations[idx]),'P'+p+' · '+esc(t),'book-open','accent')+'<a href="'+url+'" target="_blank" rel="noreferrer" aria-label="Official documentation for '+esc(t)+'">Docs ↗</a></div>':'').join('')
}
function dbDocs(){return '<section class="sq sf db">'+btn('Databricks','← All Databricks topics','','accent')+'<h1>Databricks references</h1><p>Official documentation by priority. Examples may depend on your cloud and runtime.</p>'+dbNames.map((n,i)=>'<article class="box section">'+btn(dbURL(i,0),n+' →','','accent')+dbReferenceMap(i)+'</article>').join('')+'</section>'}
function dbArt(i,j){return dbFigures.filter(f=>f[0]===i&&f[1]===j).map(([,,url,author,caption,file])=>'<figure><a href="'+file+'" target="_blank" rel="noopener"><img src="'+file+'" alt="'+esc(caption)+'"></a><figcaption>'+esc(caption)+'<br><a class="accent" href="'+url+'" target="_blank" rel="noreferrer">'+esc(author)+' · Medium ↗</a></figcaption></figure>').join('')}

const dbPages=dbBookData.map(({sections})=>sections.map(s=>s.join(' ').toLowerCase()))
const dbKey=(i,j)=>i+'/'+j
const dbURL=(i,j)=>'brick/'+dbKey(i,j)
const dbPageDone=(i,j)=>state.brickRead.includes(dbKey(i,j))
const dbReadCount=i=>dbBookData[i].sections.filter((_,j)=>dbPageDone(i,j)).length
const dbTotal=dbBookData.reduce((n,t)=>n+t.sections.length,0)
const dbFirst=i=>Math.max(0,dbBookData[i].sections.findIndex((_,j)=>!dbPageDone(i,j)))
function dbResume(i){
 const last=state.brickLast
 if(last?.startsWith(i+'/')){
 const start=+last.split('/')[1]
 let next=dbBookData[i].sections.findIndex((_,j)=>j>=start&&!dbPageDone(i,j))
 if(next!==-1)return next
 }
 return dbFirst(i)
}
function dbStart(){
 let i=state.brickLast?+state.brickLast.split('/')[0]:0
 if(dbReadCount(i)===dbBookData[i].sections.length)i=Math.max(0,dbBookData.findIndex((t,k)=>dbReadCount(k)<t.sections.length))
 return dbURL(i,dbResume(i))
}
function dbBookSearch(q){return q?dbPages.flatMap((s,i)=>s.map((text,j)=>text.includes(q)?btn(dbURL(i,j),'Databricks · '+esc(dbBookData[i].sections[j][0]),'book-open','accent'):'')).filter(Boolean).slice(0,5).join(''):''}
function dbRead(i,j){
 const {sections,n}=dbBookData[i],name=dbNames[i],key=dbKey(i,j)
 const [title,body,q,a]=sections[j],done=dbPageDone(i,j),next=j+1<sections.length?dbURL(i,j+1):i<7?dbURL(i+1,0):'Databricks'
 state.brickLast=key;save()
 let paras=sfArticle(body),cut=paras.indexOf('</p>')+4
 const visual=dbArt(i,j)
 return '<section class="sq sf db sfFull"><div class="spread wrap">'+btn('Databricks','← All Databricks topics','','accent')+'<select aria-label="Switch topic" onchange="location.hash=this.value">'+dbNames.map((s,k)=>'<option value="'+dbURL(k,dbResume(k))+'" '+(i===k?'selected':'')+'>'+esc(s)+'</option>').join('')+'</select></div><div class="sfLayout"><nav class="sfContents"><small>TOPIC '+(i+1)+' OF 8</small><h2>'+esc(name)+'</h2><span>'+Math.ceil(n/200)+' min read</span><progress max="'+sections.length+'" value="'+dbReadCount(i)+'" aria-label="Sections read"></progress><details open><summary>Contents</summary>'+sections.map(([h],k)=>'<a '+(j===k?'aria-current="page"':'')+' href="#'+dbURL(i,k)+'"><b>'+(dbPageDone(i,k)?'✓':k+1)+'</b>'+esc(h)+'</a>').join('')+'</details></nav><div class="sfText"><div class="sfJump"><strong>'+esc(name)+'</strong><select aria-label="Select section" onchange="location.hash=this.value">'+sections.map(([h],k)=>'<option value="'+dbURL(i,k)+'" '+(j===k?'selected':'')+'>'+(dbPageDone(i,k)?'✓ ':'')+(k+1)+' · '+esc(h)+'</option>').join('')+'</select></div><small>SECTION '+(j+1)+' OF '+sections.length+' &nbsp; / &nbsp; '+(done?'✓ READ':'P'+dbPriority(i,j))+'</small><h1>'+esc(title)+'</h1>'+paras.slice(0,cut)+visual+paras.slice(cut)+
 (i===6&&j===3?dbTiming():'')+
 '<div class="sfTest"><small>INTERVIEW PRACTICE</small><h2>'+esc(q)+'</h2><textarea aria-label="Your practice answer" maxlength="3000" placeholder="Explain it in your own words. Saved with your progress." oninput="state.brickNotes[\''+key+'\']=this.value;save()">'+esc(state.brickNotes[key]||'')+'</textarea><details><summary>Compare your reasoning</summary>'+sfArticle(a)+'</details></div>'+
 '<div class="spread wrap">'+(j?btn(dbURL(i,j-1),'← Previous','','accent'):'')+'<button class="btn" onclick="dbToggle('+i+','+j+')">'+(done?'Mark unread':'Mark read')+'</button><button class="btn primary" onclick="dbAdvance('+i+','+j+',\''+next+'\')">'+(done?'':'Complete & ')+(j+1===sections.length?(i===7?'finish':'next topic →'):'continue →')+'</button></div>'+
 '<details><summary>Official Databricks references</summary>'+dbLinks(i)+'</details></div></div></section>'
}
function dbSetRead(i,j,yes){
 let k=dbKey(i,j)
 if(yes&&!dbPageDone(i,j)){state.brickRead.push(k);record('brick/'+k)}
 else if(!yes){state.brickRead=state.brickRead.filter(v=>v!==k);save()}
}
function dbToggle(i,j){dbSetRead(i,j,!dbPageDone(i,j));render(false)}
function dbAdvance(i,j,next){dbSetRead(i,j,true);location.hash=next}

function dbTiming(){
 return '<div class="sfTest"><small>TRY THE TIMING EXAMPLE</small><h2>Where would you save time?</h2><p>Assume four sequential stages. Compilation stays at four seconds. Move a slider to test a change.</p>'+['Queue','Execution','Client'].map((k,i)=>'<label>'+k+' <output id="out'+k+'">'+[24,12,18][i]+' s</output><input type="range" min="0" max="45" aria-label="'+k+' seconds" id="time'+k+'" value="'+[24,12,18][i]+'" oninput="dbRecalc()"></label>').join('')+'<p role="status" id="dbElapsed">58 seconds total · Original timing</p></div>'
}
function dbRecalc(){
 let total=4
 for(let n of ['Queue','Execution','Client']){
 let v=+$('#time'+n).value
 $('#out'+n).textContent=v+' s'
 total+=v
 }
 $('#dbElapsed').textContent=total+' seconds total · '+(total===58?'Same total':Math.abs(58-total)+' seconds '+(total<58?'faster':'slower'))
}
