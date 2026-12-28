const syllabi=(`SQL|0,1,2,3,4,5,6,7,8|From a table to a trustworthy answer
A courier counts twelve paid deliveries. Finance counts ten. Both queries run successfully. Before touching SQL, ask whether each row means an order, an item or a payment attempt.
A table holds records in rows and fields in columns. Choose the type by meaning. Text keeps the leading zero in postcode 0123. An integer counts boxes. DECIMAL(8,2) allows six digits before the point and two after it. CAST converts values. Invalid input may stop the conversion. Keep rejected rows for inspection. A local timestamp needs its time zone before you compare events across cities.
Think in logical order. FROM and JOIN form the rows. WHERE keeps true conditions. GROUP BY makes groups. HAVING filters groups. SELECT calculates the outputs. ORDER BY sorts and LIMIT trims them. The database may use a faster equivalent physical plan. Put parentheses around mixed AND and OR conditions because AND binds first. A missing value can turn a comparison into unknown. WHERE drops it. Use IS NULL to find missing values.
A left join preserves orders without payments. Filtering payment status in WHERE can remove them again. Put the status condition inside the join if you need every order. Count a non-null payment key to see matches.
Amount|50,0,NULL,50|What does COUNT(amount) return?|3|4|2|COUNT(*) sees all four rows. COUNT(amount) includes zero and skips the missing value. COUNT(DISTINCT amount) sees two known values.

SQL|9,10,11,12,13,14,15,16,17|History, windows and safe updates
One parcel goes from booked to delayed to delivered. Support needs the latest status. Analysts want the complete journey. Keep each event and derive the current state.
GROUP BY collapses rows. A window calculation keeps the original rows. PARTITION BY starts again for each parcel. ORDER BY inside the window defines the sequence. Break timestamp ties with a stable event sequence. Use ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW for a running total one row at a time.
To compare loads, INTERSECT finds shared rows. EXCEPT finds rows on the left only. Their default removes duplicates. ALL preserves multiplicity where supported. A correlated EXISTS checks for a related row without multiplying the outer result. UNNEST expands an array into rows. Check whether empty arrays remove their parent.
A key protects row identity. A transaction groups changes. A repeatable write protects against retries. An index can speed a selective lookup but adds work to each write. Inspect rows scanned versus rows returned in the plan. A full scan can be the right choice when most rows are needed.
Score|100,100,80|What is the RANK of 80 in descending order?|3|2|1|Two players share first place. RANK skips second place. DENSE_RANK gives 80 second place.

Python|0,1,2,3,4,5,6,7,8|Python from the first line to a clean file
The text 0042 looks like a number. Convert it and you lose two characters. That is fine for a box count, dangerous for a customer ID.
A name refers to a value. The statement x = 3 binds a name. The expression x == 3 asks a question. Use is None to detect a missing value. Zero, an empty string and an empty list also act as false in a condition. Python checks and and or from left to right. Test that a divisor is nonzero before dividing.
Indentation groups statements. An if, elif, else chain takes the first matching branch. A for loop takes one item at a time. range(3) gives 0, 1 and 2. continue skips the rest of one pass. break ends the loop. Use while when you have a clear stopping condition. A function accepts inputs and returns a result.
Lists keep order and repeats. A set helps test membership. A dictionary associates keys with values. Assigning a list to another name does not copy it. Both names see later changes. When code fails, read the last traceback line first, then find the failing line in your file.
Reading|0,None,4,7|How many values pass if reading is not None?|3|2|4|Zero stays. A plain if reading would keep only 4 and 7.

Python|9,10,11,12,13,14,15,16,17|Build a reliable Python data job
A small sample works perfectly. A full day fails halfway through. Split the job into reading, validation and writing so you can isolate failures.
Import a module to reuse code. Open files with a with block so the file closes even when a conversion fails. A function using yield produces values on demand. Calling list on a generator consumes it and brings everything into memory. A class is useful when state and behaviour belong together, such as a reader with a page number and a next_page method.
Catch specific exceptions. A malformed number can go to a rejection file with a row identifier. A missing input file should normally fail the batch. Avoid hiding both behind a broad exception. Count received, accepted, rejected and written rows.
For an API follow pagination until the server has no next page. Limit retries. Save a checkpoint after the destination write. Make writes repeatable in case that checkpoint fails. Threads can overlap waiting for responses, but they cannot remove a service rate limit.
Batch size|100,100,37|With a limit of 100 how many writes save 237 valid rows?|3|2|237|Flush the final partial batch. Two writes lose 37 rows. One per row adds unnecessary round trips.

Modelling|0,1,2,3,4,5|Design tables that do not double count
A receipt has two items and two payment methods. Joining both lists by receipt ID gives four rows. Each item now appears twice. The join is legal but the report is wrong.
An entity is a thing you track. Cardinality tells you how many records can be associated. One order can have many lines. Each line belongs to one order. A guest purchase may have no registered customer. This is optionality. A receipt number that restarts in each shop needs a composite key such as shop and receipt number.
First normal form gives each field one value at the chosen grain. Separate repeating groups. In second normal form a non-key attribute must not depend on just part of a candidate key. For an enrolment keyed by student and course, the student name belongs with the student. Third normal form also removes inappropriate indirect dependencies. A department label depends on department ID, so store its definition in one place.
A transactional database is designed for safe individual updates. A warehouse serves analytical reads across many events. A star schema places events in the centre and descriptions around them. Simpler reads can justify repeating some descriptions. Agree on who owns updates.
Line price|30,70|Each line matches two payments. What does SUM(price) now give?|200|100|50|The join repeats each price twice. Aggregate each side to receipt level first. DISTINCT on price would lose valid items priced alike.

Modelling|6,7,8,9,10,11|History, nested records and shared metrics
A retailer adds a second sales channel. Its customer IDs overlap with the first, products change category, and returns arrive weeks later. Which version of the truth does each report need?
Distinguish business identity from a version of its description. Effective time means when a fact was true. Ingestion time means when you learned it. In event sourcing, an ordered history of changes lets you rebuild state. A snapshot shortens replay if you retain subsequent changes.
A nested record groups fields. An array represents a list. A map holds flexible key-value pairs. Split items into tables when shared or changed separately. Flattening independent lists creates every pair. Fourth normal form addresses independent multivalued facts. BCNF asks that each nontrivial determinant identify a row. Fifth normal form concerns reconstructing records from smaller relationships without inventing combinations.
Data Vault uses hubs for identities, links for relationships and satellites for descriptive history. A wide reporting table trades repeated storage for simple reads. A semantic layer defines measures consistently. Pre-aggregate common dashboard totals but keep counts behind percentages so later rollups still work.
Validity|January to April exclusive,April to July exclusive|Which version owns an order at the start of April?|Second|First|Both|Include the start and exclude the end. Test each boundary and check for missing intervals.

Architecture|0,1,2,3,4,5|Choose the right pipeline
A supermarket needs an overnight sales report and stock warnings within one minute. Design backwards from those two deadlines.
Identify source, movement, transformation and consumer. Sometimes a view is enough. Add components to solve named problems like replay, isolation from heavy scans or independent consumers. Check whether a managed connector handles deletes and schema changes before building one yourself.
Throughput measures work per second. Latency measures delay. Micro-batches group events briefly to reduce overhead. A stateless filter needs only the current record. A running balance requires state and recovery. Lambda designs combine a fast path with batch correction. Kappa designs reuse stream processing for replay. Both need enough retained history and a way to prevent repeated side effects.
Row storage keeps one record together. Column storage skips unused fields in analytical queries. Partition pruning skips entire areas of data. Predicate pushdown lets a reader reject irrelevant records earlier. Compression saves storage and transfer at a CPU cost. Measure bytes read and freshness at the consumer.
Minutes|3 ingest,4 clean,5 publish|What is the minimum delay for these sequential steps?|12|5|7|Add sequential times. For independent parallel branches use the longest branch plus shared steps. Waiting adds extra delay.

Architecture|6,7,8,9,10,11|Survive spikes, retries and outages
The order service works but confirmations slow down. Users retry. Soon the system sees more retries than purchases. Explain how your design survives this minute.
Estimate peak events per second, average size, copies and retention. Allow for replicas, temporary files and compression. A queue buys time during a burst. It cannot fix a permanent capacity shortage. Limit concurrency to what the destination can handle.
Separate temporary failures from permanent errors. Retry a network failure with increasing delays and a little randomness. Route malformed events for repair. A timeout after writing has an unknown outcome. Look up the request before sending it again.
Define a goal the user can observe. A successful pipeline may publish old numbers. Monitor newest valid event time, missing keys, queue age and totals against an independent source. A recovery plan names who pauses publication, how to replay and what proves the result correct.
Per second|120 arrivals,80 processed|Starting empty, how many records wait after 30 seconds?|1200|2400|3600|The gap is 40 per second. Capacity of 120 would stop further growth but would not clear the backlog.

Snowflake|0,1,2,3,4,5,6,7|Inside Snowflake and the first load
Dashboards slow down each time new files arrive. Before paying for more capacity, separate where data lives from where queries run.
Persistent storage holds table data. A virtual warehouse supplies compute for queries and loads. Cloud services coordinate authentication, metadata and optimisation. Separate warehouses can access the same data while isolating compute. Suspending one leaves tables intact.
Databases contain schemas and schemas contain objects. Use fully qualified names to avoid writing to the wrong environment. A stage points to files. A file format describes how to interpret fields. Preview rows and investigate conversion failures.
COPY INTO fits deliberate batches. Snowpipe can ingest arriving files. File identity differs from business identity. A payment in two differently named files is still one payment. Keep the raw record, parse typed fields and resolve repeated IDs before a merge. A stream tracks changes for a consumer rather than acting as a permanent archive.
Payment ID|42,43,42|How many distinct IDs belong in the target?|2|3|1|File-level tracking cannot find this duplicate. Select the correct version of payment 42 before writing.

Snowflake|8,9,10,11,12,13,14,15|Fresh results at a controlled cost
At 9 am only the first dashboard is slow. At noon everyone waits. At midnight a transformation misses its deadline. Diagnose three different symptoms.
Separate queue time, compilation, execution and data transfer. Resuming compute has a startup cost. A busy queue suggests concurrency pressure. A long single query may scan too much data, spill to disk or multiply rows. More compute does not repair a wrong join.
Snowflake keeps statistics for small storage units called micro-partitions. A date outside the stored range may let the query skip an entire partition. Check the query profile. Reusing a previous result differs from reading cached data on a running warehouse. Control both when benchmarking.
Tasks run explicit steps. A dynamic table expresses a target delay and a query for the desired result. Check actual delay and cost. Confirm that the role has the required access. Practise recovery on a separate copy.
Partitions|100 total,8 scanned|What percentage of partitions did the query skip?|92%|8%|100%|Skipping 92 partitions does not imply a 92% speedup. Sorting and joins can still dominate.

dbt|0,1,2,3,4,5,6,7|Build a transformation people can trust
Analytics and finance both publish paid revenue, but only one removes test accounts. A shared transformation gives both teams one definition to inspect.
dbt takes SQL models and builds objects in your data platform. It generally starts after ingestion. Declare raw inputs as sources. Use source() to reference them. Use ref() for a model built in the project. These references let dbt discover dependencies before running queries.
Staging models standardise source fields. Intermediate models handle reusable business logic. A mart answers a question for a consumer. Choose one grain per model. A view computes when read. A table stores the built result. An ephemeral model becomes a common table expression in downstream SQL. Reusing a costly expression in many queries can make a stored table cheaper.
A data test returns failing records. Check uniqueness and missing keys separately. A relationships test checks that a referenced parent exists but does not prove that each parent occurs only once. A composite key needs a test across the combination.
Order ID|7,7,9,NULL|Which single test finds both issues reliably?|Neither alone|Unique only|Not null only|Test uniqueness for the repeated 7 and not_null for the missing key. Preserve failing samples for investigation.

dbt|8,9,10,11,12,13,14,15|Compile, test and release a model
Your model works on a full build but silently loses late orders after deployment. Inspect what dbt compiled and which rows the incremental branch reads.
Jinja renders text before the warehouse executes SQL. A loop can emit several column expressions. A macro packages repeated logic. Check compiled SQL for quoting, missing commas and the correct target relation. Parsing discovers dependencies. Database-dependent Jinja needs to account for phases where queries cannot run.
During a first build there may be no target to inspect. Guard incremental filters with is_incremental(). The current relation is available as this. Re-read a small overlap when delayed changes are common and merge on a stable key. A timestamp watermark alone will miss some deletes. Compare a sample rebuild to the incremental result.
Unit tests use small controlled inputs. Data tests inspect built output. Contracts enforce shape, while versions allow old and new readers to coexist. Before retiring a column, identify its consumers, migrate them, and clean up obsolete tables deliberately.
Arrival time|10:01,10:02,10:02|A later row also has 10:02. Does a strict greater-than filter keep it?|No|Yes|Only if sorted|A boundary tie fails the filter. Re-read the boundary and merge by key, or use a trustworthy ordered cursor.

Airflow|0,1,2,3,4,5,6,7|From a DAG file to a running pipeline
It is 7 am. A report has no rows and the expected run is missing. First ask if Airflow found the workflow, created the run and started its tasks. Those are separate events.
A DAG describes tasks and dependencies with no cycles. A parser repeatedly imports the Python file to discover the graph. Code at module level can run each time. Keep network calls inside tasks. A missing provider, slow import or syntax error can stop discovery. Test importing with the same dependencies used by the service.
The scheduler identifies eligible task instances. An executor arranges execution. A worker runs the task. A task definition is reusable, while a task instance belongs to a run. Check whether it is scheduled, queued, running, waiting for retry or finished. Inspect the log for the relevant attempt.
A logical date identifies the run’s data context. Check the timetable for the actual interval. A local clock schedule can span 23 or 25 hours near a daylight-saving change. A fixed duration behaves differently. Use interval boundaries for reads and make reprocessing safe.
Event time|00:00,09:30,Next day 00:00|How many events belong to today using a start-inclusive, end-exclusive day?|2|3|1|The next midnight belongs to the following day. Consecutive intervals should never count a boundary twice.

Airflow|8,9,10,11,12,13,14,15|Operate workflows through failure
A partner sends hundreds of files on some days and none on others. One missing delivery should not tie up every worker or make a broken report appear healthy.
Use a sensor when a task must wait for an external condition. A deferrable operator hands the wait to a triggerer when supported. Dynamic task mapping creates instances from runtime data. Generated DAGs instead describe multiple workflows at parse time. Task groups help people read a large graph without adding a separate execution engine.
Branching can mark unchosen paths as skipped. The default all-success rule may skip their join too. Choose a rule that fits the business requirement. Distinguish an expected skip from a failure. A cleanup task running after failure must not hide the failed business outcome.
Bound concurrent external calls using pools. Set timeouts for hung work, backoff for temporary errors and an alert for a missed deadline. A callback can notify a person but cannot undo partial output. Track the data interval, run identifier and deployed code version when investigating.
Upstream state|Success,Skipped|Which join rule permits one success with no failures?|none_failed_min_one_success|all_success|all_failed|The skipped branch blocks all_success. The first rule needs at least one successful parent and no failed parent.

Databricks|0,1,2,3,4,5,6|Build a lakehouse from raw files
An app adds a new field during a holiday sale. The business cannot afford to stop ingestion or publish the new field blindly. Separate collecting data from approving it for reports.
Object storage holds files. A Delta table uses a transaction log to describe which files belong to each committed version. Readers use a consistent snapshot. A file visible in storage may not belong to the current table. Read through the table interface.
Bronze keeps source evidence. Silver standardises keys, units and timestamps. Gold provides business measures at a stated grain. Keep the original payload when parsing may need correction. Give each consumer access to the smallest useful layer. Unity Catalog organises governed objects under catalogs and schemas.
A streaming checkpoint remembers processing progress. A merge key describes business identity. Both are needed when separate upstream files can repeat one order. Control permitted schema changes and review unexpected fields before promoting them.
Event ID|A,B,A,C|How many purchases remain if IDs uniquely identify purchases?|3|4|2|Two copies of A represent one event. A new checkpoint alone cannot identify that business duplicate.

Databricks|7,8,9,10,11,12,13|Track changes and maintain healthy tables
A sales correction arrives after month end. You need to explain yesterday’s dashboard, repair today’s result and avoid rerunning years of data.
History lists commits. Time travel reads a prior snapshot when the necessary files and metadata remain available. A change feed presents row-level changes from versions where tracking is available. A consumer must know whether it wants a full snapshot or only changes. Never add a new snapshot to an old total as if it were a delta.
Keep the ordering field for changes. A stale update should not silently replace a later deletion. For history tracking decide whether to overwrite a value or preserve versions. Use pipeline expectations to flag, drop or reject invalid rows according to a documented rule.
Tiny files add discovery and scheduling overhead. Compaction reorganises them. Clustering helps selective reads when query filters match the layout. Removing obsolete files affects recovery and slow readers. Agree on retention before cleanup.
Balance snapshot|100 yesterday,120 today|How much did the balance increase?|20|220|120|Subtract comparable snapshots. Adding two complete balances counts the earlier state twice.

PySpark|0,1,2,3,4,5,6|How Spark actually runs your code
A laptop cannot hold the whole click history. Spark divides the work. Your first design choice is which work can happen independently and which requires records to meet.
The driver runs your program and plans work. Executors run tasks and hold intermediate data. A partition is one slice of a dataset. A task normally processes one partition of a stage. A core can run a task when the resource configuration permits. More partitions create more opportunities for parallelism but also scheduling overhead.
A DataFrame describes named columns and a computation. Selecting or filtering usually builds a lazy plan. An action such as count asks for a result. Spark may run more than one job for an action. A job is divided into stages at boundaries such as shuffles. Within a stage several narrow transformations can run together. The DAG scheduler coordinates stages. The task scheduler assigns work to available slots.
The Catalyst optimiser can simplify expressions, avoid unused columns and move filters closer to the source. Use explain to inspect the physical plan. A Python function that hides a simple expression can reduce optimisation opportunities. collect sends the full result to the driver. Prefer a small sample or a distributed write.
Tasks per stage|12 tasks,4 available slots|With equal task durations and no retries, how many waves are needed?|3|4|12|Four tasks can run at once. Twelve tasks need three waves. One very slow partition can extend the last wave.

PySpark|7,8,9,10,11,12,13,14|Understand shuffles and tune slow jobs
A job reads in two minutes but spends forty minutes joining. Inspect the data moving between workers before adding machines.
A narrow transformation can use one parent partition at a time. A wide one often needs a shuffle. Writers divide records by destination, store intermediate blocks and may spill to disk. Readers fetch their blocks to process matching keys together. Hash partitioning puts equal keys together. Range partitioning groups nearby values. Neither guarantees equal load when one key dominates.
Read the stage metrics. Compare maximum task time with the median, inspect shuffle read and write bytes and check spill. Reduce columns and rows early. Partial aggregation can reduce traffic before moving keys. Broadcast a small lookup only if a copy fits comfortably on each executor.
Another action may recompute earlier work. Cache reused results and release them when finished. Reliable checkpointing writes state to durable storage to shorten lineage. A local checkpoint trades recovery for speed. Retried or speculative tasks can repeat external calls, so avoid unprotected side effects inside transformations.
Task durations in seconds|4,4,4,52|All four start together. When can the stage finish at the earliest?|52 seconds|16 seconds|64 seconds|The last task determines completion. Check its input and spill metrics for skew rather than assuming every executor is slow.

Kafka|0,1,2,3,4,5,6,7|Read a distributed event log
A purchase triggers packing and email. The mail service is offline. The order should stay available to both systems even after packing finishes.
A topic is split into partitions. Each partition is an ordered log. A record has a value and can carry a key, headers and timestamp. An offset is a position within one partition. Reading does not erase the record. Independent groups keep separate positions. Members of one standard consumer group divide assigned partitions among themselves.
Brokers store replicas. A partition leader handles writes. Followers copy the log. In-sync replicas are keeping up under the configured rules. With acknowledgements set to all, writes wait for the current in-sync replicas and the minimum in-sync setting controls when writes can proceed. Replication factor alone does not describe write safety.
A consumer poll returns records. Commit the next position only after the corresponding results are safe. An offset is not a business identifier. Lag measures how far behind a reader is, but it does not tell you the age of the oldest unpaid order.
Offsets processed|15,16,17|After safely writing these consecutive records, what next offset should you commit?|18|17|15|The stored position is where to resume. Committing 17 asks to read the last processed record again.

Kafka|8,9,10,11,12,13,14,15|Durability, retries and replay
A broker fails just as a producer sends a payment. The producer did not receive confirmation. Retrying blindly could cause a repeated external payment.
Producer batching groups messages to reduce requests. A small linger can improve batching at a latency cost. Compression changes network and CPU use. A full buffer can block sending. Monitor acknowledgement times and errors as well as throughput. Changing partition count can remap keys. Check ordering requirements before expanding.
Idempotent production addresses certain duplicate sends caused by retries. A Kafka transaction can coordinate output records and consumed offsets. A database or external email service still needs a safe repeat strategy. A transactional identifier helps fence an old producer when a replacement takes over.
Retention removes eligible log segments over time or size. Compaction works in the background to keep the latest value per key. A null value with a key can represent a tombstone. Do not expect compaction to remove duplicate history immediately. Offset gaps are normal. Replicas in one cluster are different from a separate disaster recovery copy.
In-sync replicas|A,B|With acks=all and minimum in-sync replicas of 2, can writes proceed after B leaves the in-sync set?|No|Yes|Only with a key|Only one in-sync replica remains. The configured minimum blocks the write. Retry after recovery and monitor availability.`).split(/\r?\n\r?\n/).map(block=>{
 const lines=block.trim().split(/\r?\n/)
 const [t,nums,title]=lines.shift().split('|'),[field,values,prompt,correct,x,y,why]=lines.pop().split('|')
 const ids=nums.split(',').map(n=>t+'/'+n)
 return {t,title,ids,lines,field,values:values.split(','),prompt,correct,choices:[correct,x,y],why}
})
const references=["https://www.postgresql.org/docs/current/queries.html","https://docs.python.org/3/tutorial/controlflow.html","https://spark.apache.org/docs/latest/cluster-overview.html","https://spark.apache.org/docs/latest/rdd-programming-guide.html","https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/dags.html","https://docs.getdbt.com/docs/build/materializations","https://kafka.apache.org/41/design/design/","https://docs.snowflake.com/en/user-guide/intro-key-concepts","https://docs.databricks.com/aws/en/delta/","https://learn.microsoft.com/en-us/azure/architecture/data-guide/big-data/"]
const docs={SQL:0,Python:1,PySpark:2,Airflow:4,dbt:5,Kafka:6,Snowflake:7,Databricks:8,Architecture:9}
const chaptersOf=t=>syllabi.filter(c=>c.t===t)
const sectionOf=id=>syllabi.find(c=>c.ids.includes(id))
const chapterURL=c=>'chapter/'+c.t+'/'+chaptersOf(c.t).indexOf(c)
const chapterDone=c=>c.ids.filter(id=>state.done.includes(id)).length
function chapterLength(c){
 const words=[...(projects[c.ids[0]]||[]),...c.lines,c.prompt,c.why,...c.ids.flatMap(id=>{
 const l=get(id);return [...l.a.slice(0,6),...stories[l.t][l.n].slice(0,5).flat().map(s=>s.split(/\n\n/)[0]),...(!["SQL","Python"].includes(l.t)?[stories[l.t][l.n][5]]:[])]
 })].join(' ').trim().split(/\s+/).length
 return Math.round(words/170)
}
function chapterList(t){
 return chaptersOf(t).map((c,i)=>{
 const n=chapterDone(c),link=chapterURL(c)
 return '<article class="unit"><div class="unitTitle"><div class="row">'+logo(t,true)+'<div><small>'+label(t)+' · '+(i?'Applied':'Foundations')+'</small><a href="#'+link+'">'+esc(c.title)+'</a></div></div>'+btn(link,'Open','','btn')+'</div><p>'+esc(c.lines[0])+'</p><div class="spread"><small class="row">'+I('clock')+'~'+chapterLength(c)+' min read</small><small>'+n+' / '+c.ids.length+' sections</small></div><div class="track"><i style="width:'+100*n/c.ids.length+'%"></i></div><details><summary>View syllabus</summary>'+contents(c)+'</details></article>'
 }).join('')
}
function contents(c){
 return '<div class="contents">'+btn(chapterURL(c),'Concepts and quick check','book-open','accent')+c.ids.map(id=>btn(id,esc(get(id).a[0]),state.done.includes(id)?'circle-check':'file-text','plain')).join('')+'</div>'
}
function chapterNav(c,id){
 const pos=c.ids.indexOf(id)
 return '<div class="bookNav"><div class="spread wrap">'+btn(c.t,c.t==='SQL'?'SQL · 150 concepts':label(c.t),'layers','accent')+'<small>Chapter '+(chaptersOf(c.t).indexOf(c)+1)+' of 2 · ~'+chapterLength(c)+' min read</small></div><div class="row"><select aria-label="Jump to section" onchange="location.hash=this.value"><option value="'+chapterURL(c)+'">Introduction · '+esc(c.title)+'</option>'+c.ids.map((s,i)=>'<option value="'+s+'" '+(pos===i?'selected':'')+'>'+(state.done.includes(s)?'✓ ':'')+(i+1)+'. '+esc(get(s).a[0])+'</option>').join('')+'</select>'+btn(chapterURL(c),'Overview','','btn')+'</div></div>'
}
function chapterReader(c){
 const ref=references[docs[c.t]]||get(c.ids[0]).a[6]
 let answers=c.choices.slice()
 for(let i=2;i>0;i--){let j=Math.floor(Math.random()*(i+1));[answers[i],answers[j]]=[answers[j],answers[i]]}
 return '<article class="read reader">'+chapterNav(c)+'<h1>'+esc(c.title)+'</h1><div class="chapterLead">'+esc(c.lines[0])+'</div><h2>Build the idea</h2>'+c.lines.slice(1).map(s=>'<p>'+esc(s)+'</p>').join('')+'<section class="box experiment"><h2>Predict the result</h2><div class="probe"><table><thead><tr><th>'+esc(c.field)+'</th></tr></thead><tbody>'+c.values.map(s=>'<tr><td>'+esc(s)+'</td></tr>').join('')+'</tbody></table><div><h3>'+esc(c.prompt)+'</h3><div class="row wrap">'+answers.map(a=>'<button class="btn" onclick="predict(this)">'+esc(a)+'</button>').join('')+'</div><div role="status" id="verdict"></div></div></div></section>'+caseReading(c)+'<div class="spread wrap">'+btn(c.ids[0],'Start first section','play')+'<a class="accent" target="_blank" rel="noopener" href="'+ref+'">Technical reference</a></div><h2>In this chapter</h2>'+contents(c)+'</article>'
}
function predict(button){
 let c=syllabi.find(c=>chapterURL(c)===location.hash.slice(1)),ok=button.textContent===c.correct
 button.closest('.experiment').querySelectorAll('button').forEach(b=>{b.classList.toggle('good',b.textContent===c.correct);b.classList.toggle('miss',!ok&&b===button)})
 $('#verdict').innerHTML='<strong>'+(ok?'Correct.':'The answer is '+esc(c.correct)+'.')+'</strong> '+esc(c.why)
}
let selectedTopic='All'
function library(){
 return '<div class="spread section wrap"><h2>Learning library</h2>'+btn('coverage','Coverage guide','map','accent')+'</div><div class="subjects">'+['All',...topics].map(t=>'<button class="'+(selectedTopic===t?'current':'')+'" value="'+t+'" onclick="selectedTopic=this.value;document.getElementById(\'library\').innerHTML=library()">'+(t==='All'?'All topics':label(t))+'</button>').join('')+'</div>'+groups.map(([group,ts])=>{
 const shown=ts.filter(t=>selectedTopic==='All'||selectedTopic===t)
 return shown.length?'<h3 class="groupName">'+group+'</h3>'+(shown.includes('SQL')?sqlPromo():'')+(shown.includes('Snowflake')?sfPromo():'')+(shown.includes('Databricks')?dbPromo():'')+'<div class="unitGrid">'+shown.map(chapterList).join('')+'</div>':''
 }).join('')
}
function coverage(){
 const further={SQL:'Recursive queries, locking and advanced indexing',Python:'Packaging, async I/O and advanced object design',Modelling:'Formal dependency proofs and production Data Vault builds',Architecture:'Vendor-specific networks and multi-region failover drills',Snowflake:'Cross-account sharing, policies and Snowpark',Databricks:'Workspace administration and deployment bundles',dbt:'Custom materializations and advanced adapter macros',Airflow:'Custom timetables, provider development and cluster setup',PySpark:'Catalyst rule development and shuffle storage internals',Kafka:'Cross-cluster mirroring, replica placement and broker administration'}
 return '<article class="read">'+back+'<h1>Coverage guide</h1><p>20 chapters contain 153 practical sections. Reading times assume about 170 words per minute. Running code, checking solutions and practising take extra time.</p><p>The public <a class="accent" href="https://datadriven.io/learn" target="_blank" rel="noopener">DataDriven syllabus</a> informed this review. Some lesson outlines were unavailable. Use this guide to see exactly what is included and what still needs separate study.</p>'+topics.map(t=>'<details class="box"><summary>'+label(t)+' · '+of(t).length+' sections</summary>'+chaptersOf(t).map(c=>'<h3>'+esc(c.title)+'</h3>'+contents(c)).join('')+'<p><b>Further study</b><br>'+further[t]+'</p></details>').join('')+'</article>'
}
function flowQuiz(l){
 let choices=stories[l.t][l.n][1].map((s,i)=>[s,i])
 let rotated=choices.splice(1+l.n%3).concat(choices)
 return '<details class="box sequence"><summary>Can you rebuild the flow?</summary><p>Select the four steps in order. Use the explanation to check your reasoning.</p><div class="row wrap">'+rotated.map(([s,i])=>'<button class="btn" value="'+i+'" onclick="orderStep(this)">'+esc(s)+'</button>').join('')+'</div><p role="status">Start with the first step.</p></details>'
}
function orderStep(b){
 const root=b.closest('.sequence'),n=root.querySelectorAll('button:disabled').length,status=root.querySelector('[role=status]')
 if(+b.value!==n){status.textContent='That comes later. Look for step '+(n+1)+'.';return}
 b.disabled=true;b.classList.add('good');b.textContent=(n+1)+'. '+b.textContent
 const l=get(location.hash.slice(1))
 status.textContent=(n===3?'Complete! ':'Correct. ')+stories[l.t][l.n][2][n]
}
