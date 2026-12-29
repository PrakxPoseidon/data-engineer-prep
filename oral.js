const oralData=`Python
A feed sends 007 and 7. Should both become 7?|Only for quantities. If these are product codes, conversion merges two possible identities. Preserve the raw string and validate its length before joining.
Three refunds arrive as A A B. Why did a set report two?|A set answers how many distinct labels exist. Keep a list for arrivals and a set for seen event IDs. Two refunds for A can both be valid.
A field is absent in one payload and null in another. Does get tell them apart?|With the default fallback both return None. Test membership first. An absent field may mean keep the old address while explicit null clears it.
The sequence is valid, invalid, valid. Only one row landed. Why?|A break ends the loop at the first bad row. Quarantine that record and continue. Verify two accepted plus one rejected equals three inputs.
Cleaning one customer changes another report. Where do you look?|Check whether both reports hold the same dictionary. Return a new record instead of mutating the input. Compare the original before and after the call.
Batch B starts with errors from A. What lives longer than a function call?|A default list is created when the function is defined. Use None and create the list inside. Call twice with different inputs to prove isolation.
One order appears in three status events. How many orders shipped?|Count distinct order IDs reaching shipped. Counting events answers a different question. For current status first select the latest event per order.
Two corrections share one timestamp. Can stable sorting settle the winner?|Stable sorting preserves input order for ties. File arrival can vary. Add a trusted source sequence or quarantine unresolved ties.
A quoted customer note spans two lines. Why is the line count misleading?|A physical newline can belong to a field. Pass the open file with newline handling delegated to the CSV reader. Reconcile parsed records against the manifest.
Two orders contain three items and zero items. How many rows should land?|The item table gets three rows. Keep both orders separately so the empty basket survives. Joining the order total to all items would multiply revenue.
A retry doubles the rejection dashboard. How do you prevent it?|Give each rejection a stable identity such as immutable file version plus record index. Record retry attempts separately from unique bad rows.
Three units cost 0.335 each. Why can totals differ by one cent?|Using decimal half up, rounding each to 0.34 gives 1.02. Rounding the combined 1.005 gives 1.01. Agree on the rounding boundary with finance.
Two events say 01:30 on the autumn clock change. Which happened first?|Local time alone is ambiguous. Request the offset or source sequence. At UTC minus four the instant is 05:30 UTC, an hour before UTC minus five.
A validation pass succeeds but the writer receives nothing. Why?|The validator consumed a one pass iterator. Validate and yield in one pass, or reopen an immutable source. Check input and output counts at the sink.
A writer flushes every 1000 rows. Only 2000 of 2017 arrived.|Flush the final partial batch after normal exhaustion. Test zero, exactly one batch and one extra row. Track committed counts separately from attempted writes.
The connection drops after commit. Can you assume rollback?|The server may have committed before the response vanished. Look up a stable batch key and enforce uniqueness inside the same transaction as the write.
A test passes on a laptop but fails at midnight in CI. Why?|Inject a fixed clock and timezone into the transformation. Test the instants just before and after the business day boundary.
Eight workers each call an API five times per second. Are you under a global limit of twenty?|Demand is forty per second. A concurrency cap controls active calls, not requests per second. Share a rate limiter across workers and respect retry delays.
PySpark
A numeric ID loses leading zeros after a CSV read. Where is the loss?|Schema inference interpreted a label as a number. Supply a string schema at ingestion. Casting back after parsing cannot recover unknown padding.
A filter removes cancelled orders and also drops unknown statuses. Why?|Null compared with cancelled yields unknown. A filter keeps only true. Include an explicit null branch if unknown orders belong in review.
A notebook defines ten transformations instantly. Did ten jobs run?|Transformations usually build a plan. An action requests a result. Inspect the SQL plan and stage timeline rather than counting lines of Python.
Missing prices become zero and average price halves. How?|For 80 and null the average is 80. Replacing null by zero makes it 40. Report missingness separately unless zero is the agreed meaning.
Why is averaging daily averages unreliable?|One sale at 100 and nine at 10 give daily averages of 100 and 10. Their mean is 55 but revenue divided by ten sales is 19. Shuffle partial sums and counts.
A left join takes 100 orders to 108 rows. Did Spark duplicate data?|Multiple lookup matches expand a row. Group the lookup by join key and inspect duplicates. Use a valid time range if the dimension contains history.
Two winners appear for one store. What ranking rule should change?|Rank preserves ties. For exactly one winner use row number with an explicit tie breaker. Partition by store so each store starts at one.
A date query opens every folder. What does the plan tell you?|Inspect partition filters separately from pushed data filters. A timestamp predicate may miss a separately stored date partition. Add a matching date range with timezone boundaries.
Why can reducing to one partition slow the whole export?|One final task must write all bytes. Coalescing can concentrate upstream work too. Keep parallel output unless the receiver truly requires one file.
A 40 MB compressed lookup crashes executors. Why?|Decoded rows and the hash table can be much larger. Each participating executor needs memory. Check broadcast metrics and remove a forced hint when unsafe.
The first cached count is slow. Did caching fail?|The first action computes and fills cached partitions. Measure a second reuse and check stored partitions. Release cached data when competing stages need memory.
One task reads half the shuffle. Will doubling partitions fix it?|All records for a hot key still hash together. Inspect adaptive skew handling. For additive measures split that key into buckets then merge partial totals.
The newest event is noon and the delay is ten minutes. Is 11:45 guaranteed to drop?|It is beyond the nominal lateness allowance. Actual eviction depends on watermark progress and the operation. Route historical corrections through a reconciliation path.
A duplicate returns after state eviction. Can the stream remember it?|Bounded deduplication forgets old keys. Use a durable sink key for permanent uniqueness and test a replay outside the retention horizon.
Identical DataFrames fail a list comparison. Why?|Distributed output order is undefined without sorting. Compare both directions with duplicate preserving differences after aligning column order. Test schema separately.
Airflow
A DAG sends an email every time its file is parsed. Why?|Top level Python runs during parsing. Move delivery into a task so retries, logs and scheduling govern the side effect.
Extract takes four minutes, validate takes six and publish takes two. Can parallelism save time?|If validate consumes extract and publish needs validation, the critical path is twelve minutes. Parallelize independent sources first.
A task is queued for twenty minutes with no task logs. Where do you start?|Check executor submission, routing and available workers. A queued task may never have started user code. Compare queue age across workers.
Why does a returned DataFrame slow the scheduler database?|TaskFlow can persist return values through XCom. Write the frame to durable storage and pass the URI, schema version and row count.
The Monday daily report starts Tuesday. Is it late?|A daily data interval normally runs after closing. Check interval start and end before changing the schedule. Query the half open Monday window.
A seven day outage ends. Should every missed day rerun?|Inventory missing partitions first. A cumulative snapshot may need just one rebuild. For independent daily outputs throttle a targeted backfill.
A task allows two retries and runs ten minutes per attempt. Is thirty minutes a safe deadline?|Three attempts alone consume thirty minutes. Add retry delays and queue time. Set a separate end to end freshness alert.
The same run appends 200 records twice. What should remain after a retry?|Exactly 200 logical records. Stage by run, validate keys and replace the intended partition atomically where supported.
A sensor sees a filename before upload finishes. What is safer?|Wait for an immutable completion manifest written after upload. Check expected size and checksum before opening data.
Only one branch runs and the final join disappears. Why?|The default requires all parents to succeed. Use none_failed_min_one_success when skipped alternatives are expected. Test a genuinely failed branch too.
An empty file list produces no mapped tasks. Is delivery complete?|An empty map can be skipped. Distinguish an approved empty delivery from a missing manifest with an independent validation task.
A pool has ten slots and each upload consumes three. How many run?|Three concurrent uploads use nine slots. The fourth must wait even with idle workers. Size slot weights against the external quota.
A token appears in rendered task arguments. What comes first?|Contain log access and arrange token rotation. Retrieve credentials through an approved connection at execution time and avoid logging secrets.
Two upstream assets refresh at different times. Are their business dates aligned?|Update events indicate availability. Verify partition dates in both manifests before joining. A fresh event can describe a historical repair.
Workers are idle but deferred sensors never resume. Where is the bottleneck?|Inspect triggerer health and event delivery. Deferred waiting happens outside the worker. Verify that a completed trigger schedules resumption.
The dashboard is blank despite green tasks. What failed?|A successful process exit proves little about business output. Check the published partition and expected keys. Make completeness a required terminal gate.
Kafka
Two applications need all payment events. Should they share a group?|Use separate groups for independent views. Within one ordinary consumer group partitions are divided among members.
A send returns immediately. Is the record durable?|The send may only enqueue locally. Inspect the delivery result and acknowledgement configuration before reporting success.
Offset 41 is processed successfully. Which position should be committed?|Commit 42 as the next position if all earlier work is durable. Offsets are local to one partition.
Why did account updates change order after adding partitions?|Hash partitioning can map the same key to a new partition. Plan a cutover with sequence checks because separate logs have no shared order.
Twelve consumers read eight partitions. Why are four idle?|Ordinary group assignment gives a partition to one member at a time. At most eight can read concurrently from this topic.
Work at 21 finishes before 20. Can you commit 22?|That would skip unfinished work on restart. Advance only past a contiguous completed prefix or persist out of order progress safely.
Setting earliest did not replay yesterday. Why?|A valid committed position takes precedence. Use an isolated replay group with explicit positions and a protected output.
Three replicas, minimum two in sync, only one healthy. Should all acknowledgements succeed?|Writes requiring all in sync replicas fail below the minimum. Restore replication and inspect failed deliveries before resending.
One purchase appears twice despite producer idempotence. How?|The application may have issued two distinct sends. Producer retry protection does not identify business duplicates. Enforce purchase identity downstream.
A compacted topic still contains three values for one key. Is it broken?|Cleaning is asynchronous. Readers must apply records in log order and handle deletion markers rather than assuming one physical row per key.
Lag is 60000 and processing exceeds arrivals by 500 per second. When will it clear?|About 120 seconds if rates stay stable and lag represents records. Inspect each partition because a hot one may never catch up.
Partitions move every few minutes during a slow API call. What should you measure?|Compare time between polls with the allowed interval. Reduce batch size and preserve offset safety when separating polling from processing.
Can a Kafka transaction roll back an email?|No. It can couple Kafka outputs and consumed offsets. Use a durable outbox and an idempotent delivery provider for external actions.
A connector runs while one table stops updating. What do you inspect?|Check individual task status and offsets. A running connector can have failed tasks. Reconcile the missing table before resuming normal service.
Three controllers lose two members. What breaks?|One cannot form a majority of three. Metadata changes cannot progress reliably. Restore quorum and distinguish controller health from partition replication.
A shared work queue redelivers a job after its lock expires. What protects the customer?|Use a durable job identity and check completed work before repeating the side effect. Acknowledge only after durable success.
dbt
A model file exists but no table appears after compile. Why?|Compilation renders SQL. A materializing run executes it. Verify target schema and materialization before checking warehouse objects.
Production unexpectedly reads development orders. Where should you look?|Inspect the resolved source database and schema in compiled SQL. Test environment mapping with the deployment identity.
Two raw columns have different names for the same amount. Where should they converge?|Normalize units and names in source specific staging. Preserve raw values for audits before combining records.
A downstream model builds before its parent. Why?|A hard coded table name hides the dependency. Use ref and inspect the graph. Confirm the selected run includes missing ancestors.
Six dashboards repeat an expensive transformation. Which materialization helps?|A persisted table trades refresh cost and staleness for reuse. Compare total daily query cost against rebuilding once per required refresh.
A postal code loses its first zero after seed loading. Why?|Inferred numeric types erase formatting. Set an explicit string type and reload from the original CSV.
A unique test passes with missing IDs. Is the key safe?|Uniqueness alone does not guarantee presence. Pair it with not null and check the actual business grain.
A test returns every valid order and fails. What is backwards?|A singular test returns violations. Select invalid amounts and decide explicitly whether null is allowed.
How do you test a refund without waiting for production refunds?|Provide a tiny fixture with one sale and one refund. Specify the expected net amount and verify the model logic against it.
Freshness is green but only one order arrived. Why?|A recent maximum timestamp proves recent activity. Add expected volume and source partition checks for completeness.
A macro produces different totals after an edit. How do you find the impact?|Inspect compiled expressions in dependent models. Test rounding boundaries and nulls before publishing a shared macro change.
A correction arrives for an old sale. Why did the incremental filter miss it?|Sale date is unchanged. Filter by reliable modification time and merge by sale key. Reconcile older corrections beyond the overlap.
An address changes twice between snapshots. How many changes can you recover?|Polling sees only observed states. Recover intermediate values from an upstream change log when complete history matters.
A late row belongs to a closed batch. What should rerun?|Identify the event time bucket and dependent windows. Reprocess affected batches and compare against a bounded full calculation.
The contract passes but revenue is 100 times too high. Why?|Column types stayed numeric while cents replaced dollars. Add semantic tests and version the unit change explicitly.
CI passes using a stale parent relation. What evidence matters?|Inspect resolved references and the comparison manifest. Verify the baseline describes the intended deployed environment before trusting downstream tests.
Modelling
One order has three items and two payments. Why are there six joined rows?|Each item pairs with each payment. Aggregate both sides to order grain before joining totals or allocate payment amounts explicitly.
Two shops both send order 17. Is 17 unique?|Use shop plus local order ID as source identity. Preserve that pair even if the warehouse adds a surrogate key.
A customer moves. How many rows should you edit?|A current address belongs in one customer record. Historical shipment addresses describe past deliveries and should stay fixed.
Where does unit price at sale belong?|Store the agreed price on the sales line. A product dimension can hold current list price but cannot reconstruct past discounts.
Daily balances are 40 and 50. Is the monthly balance 90?|Balances describe states. Use the closing 50 for the period end. Sum across independent accounts at the same instant.
No transactions arrived today. Is inventory zero?|No movement can mean unchanged stock. Carry forward a verified balance or use a periodic snapshot. Distinguish missing feeds from inactivity.
Two source IDs map to one buyer. Should they share a warehouse key?|Use a governed identity mapping with provenance. Keep ambiguous matches separate until confirmed to avoid merging unrelated buyers.
A customer changes region in June. Which region gets a May sale?|For historical reporting join on sale time within the version interval. Use inclusive start and exclusive end to avoid double matches.
Two agents share a sale worth 100. How can both reports reconcile?|A bridge with weights 0.6 and 0.4 allocates 60 and 40. Validate weights sum to one per sale.
Orders and deliveries disagree on March totals. Which is correct?|One uses order date and the other delivery date. Name the date roles and use a shared calendar before comparing periods.
A fact lands before its customer. Should you drop it?|Keep the fact with a traceable unresolved reference. Repair the dimension link after arrival and check totals stayed unchanged.
A marketplace pays sellers weekly. Can order totals prove payouts?|Keep separate sale, refund, fee and payout events. Reconcile by seller and settlement window, carrying unpaid balances across periods.
`
const oral={}
let oralTopic
for(let line of oralData.trim().split('\n')){
 if(!line.includes('|')){oralTopic=line;oral[line]=[]}
 else oral[oralTopic].push(line.split('|'))
}
function viva(l){return oral[l.t]?.[l.n]||l.a.slice(4,6)}
function jobCase(l){
 if(!oral[l.t])return ''
 let [q,a]=viva(l)
 return '<section class="box"><small>INTERVIEW PRACTICE · THINK ALOUD</small><h2>'+esc(q)+'</h2><p>Give your answer before opening the walkthrough. What would you check first?</p><details><summary>Compare your reasoning</summary><p>'+esc(a)+'</p><strong>Follow-up</strong><p>'+esc(l.a[4])+'</p><details><summary>Sample answer</summary><p>'+esc(l.a[5])+'</p></details></details></section>'
}
function oralSet(p){
 if(p.questions)return p.questions
 return p.chosen.flatMap(t=>{
 let ids=[...new Set(p.days.flat().filter(([k,id])=>k==='learn'&&studyItem(id)?.t===t).map(x=>x[1]))]
 return [...new Set([...ids,...(t==="Agentic"?rankStudy(t,p.jd):of(t)).map(x=>x.id)])].slice(0,3)
 })
}
function oralMarks(p){if(account.enabled)return state.oralHistory?.[p.id]||{};if(state.oralHistory?.[p.id])return state.oralHistory[p.id];try{return JSON.parse(localStorage.getItem('oral-'+p.id))||{}}catch{return {}}}
function readiness(p){
 let ids=oralSet(p),score=oralMarks(p),ready=ids.filter(i=>score[i]===2),seen=ids.filter(i=>score[i]!=null)
 let next=ids.find(i=>score[i]==null)||ids.find(i=>score[i]<2)||ids[0]
 return '<section class="box"><h2>Interview readiness</h2><p>'+ready.length+' of '+ids.length+' confident · '+seen.length+' attempted</p><progress style="width:100%" max="'+ids.length+'" value="'+ready.length+'"></progress><p>Three oral questions per selected skill, starting with scheduled lessons. Self-rated separately from your study checklist. Included in your study progress.</p>'+p.chosen.map(t=>{
 let set=ids.filter(i=>studyItem(i).t===t),weak=set.find(i=>score[i]<2)
 return '<p><a href="#oral/'+p.id+'/'+ids.indexOf(weak||set.find(i=>score[i]==null)||set[0])+'">'+planLabel(t)+' · '+set.filter(i=>score[i]===2).length+'/3</a>'+(weak?' · '+btn(weak,'Review '+esc(studyItem(weak).a[0]),'','plain'):'')+'</p>'
 }).join('')+'<a class="btn primary" href="#oral/'+p.id+'/'+ids.indexOf(next)+'">'+(seen.length===ids.length?'Reassess':'Start or continue assessment')+'</a></section>'
}
function assess(r){
 let [,id,n]=r.split('/'),p=planBy(id)
 if(!p)return planForm()
 let ids=oralSet(p),l=studyItem(ids[+n])
 if(!l)return planPage(id)
 let [q,a]=l.qa
 return '<div class="read"><a href="#planner/'+p.id+'">← '+esc(p.name)+'</a><h1>'+planLabel(l.t)+' · '+(+n+1)+' / '+ids.length+'</h1><div class="box"><h2>'+esc(q)+'</h2><p>Take 90 seconds. Explain the cause, give an example and describe how you would verify the result.</p><textarea style="width:100%;min-height:130px" aria-label="Practice answer" placeholder="Draft your answer here. Draft clears when you leave."></textarea><details><summary>Reveal answer and rate yourself</summary><p>'+esc(a)+'</p><p>Choose confident if you could explain the reasoning and a check without hints.</p>'+['Missed','Needed help','Confident'].map((x,k)=>'<button class="btn" onclick="oralRate('+k+')">'+x+'</button>').join(' ')+'</details></div></div>'
}
function oralRate(k){
 let [,id,n]=wsRoute().split('/'),p=planBy(id),ids=oralSet(p),s=oralMarks(p)
 s[ids[+n]]=k;state.oralHistory??={};state.oralHistory[id]=s;record("oral/"+id+"/"+n)
 if(!account.enabled)try{localStorage.setItem('oral-'+id,JSON.stringify(s))}catch{return alert('Storage unavailable')}
 let next=ids.findIndex(i=>s[i]==null)
 location.hash=next<0?'planner/'+id:'oral/'+id+'/'+next
}
