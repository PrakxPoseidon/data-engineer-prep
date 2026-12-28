const practiceLines=`Python
5,1|A teammate passes an empty list into a helper and the caller gets back three extra records. Write down the object names before the function runs. Assignment adds another name. Mutation changes the object those names point to. Rebinding a local name to a new list leaves the caller's original list alone. Try both operations and inspect the caller after each. This distinction explains why copying a container sometimes fixes a defect and sometimes leaves its nested values exposed.
2,3|A booking system records a free seat as zero and a seat awaiting confirmation as missing. The fallback fee looks harmless until a complimentary passenger gets charged. Decide whether the distinction is between present and absent, between null and a value, or between positive and nonpositive. These are three different questions. Make one test for an absent key, one for an explicit null and one for zero. The output should make the policy visible to a reviewer.
3,16|An operations team says to keep urgent tickets or open tickets assigned to London. Ask whether the location restriction applies to urgent tickets too. Choose a single urgent ticket from Paris to expose the difference between the two interpretations. Agree on its expected result first. Parenthesize the conditions to show the chosen meaning even when Python would arrive at the same result without parentheses. Save the Paris ticket as a regression test.
3,10|A monitoring job divides failed orders by total orders. During a holiday the denominator is zero. A guard can protect the arithmetic only when it runs before the risky expression. If you calculate the ratio in a variable first, the exception occurs before Python reaches the guard. Decide whether the empty day should produce a missing ratio or a separate operational warning. Reporting it as a perfect day can hide a broken input feed.
14,13|A file API charges per page. For a positive page size, divmod gives the number of complete pages and the remaining rows. Add a request only when the remainder is positive. Trace empty input, a single record and an exact multiple. Be careful when an API returns a continuation token instead of a reliable total. In that case follow its termination rule. An estimated count is useful for capacity planning but unsafe as the only stopping condition.
3,14|An export delivers consecutive slices of a list. Sketch five rows with positions zero through four. The first slice starts at zero and ends before two. The next starts at two. Sharing this endpoint avoids both a gap and a duplicate. The final slice can stop beyond the length because slicing clips the endpoint. Compare the combined identifiers with the input in order. Equal counts alone cannot detect replacing one record with another.
10,3|A validator is meant to stop at the first corrupted row. Put a bad record between two good ones. When the loop breaks, the last good record never reaches the validator. This makes sense for a safety gate that rejects an entire file. It fails a different requirement to salvage every usable record. For that job, collect the rejection and continue. Choose the behavior before deciding which loop syntax looks shorter.
4,0|A payment provider adds the prefix ID_ to every identifier. One valid identifier begins with the letter D. A cleanup function that strips individual characters can silently alter it. Test an identifier with the prefix, one without it and one with the prefix repeated twice. Decide whether repeated decoration is expected or a malformed input. Keep the original alongside the cleaned key until a collision check shows that distinct customers still map to distinct identities.
8,10|A multilingual order export arrives in chunks. A chunk boundary falls inside an accented character. Decoding every piece independently may raise an error even though the complete file is valid. Let a text stream or incremental decoder keep incomplete bytes between reads. Compare the decoded value with the original using a fixture that includes accents and emoji. Replacing invalid bytes silently is risky for customer identifiers because different damaged strings may collapse into the same value.
1,7|A support dashboard displays the latest failures. The word latest describes an ordering rule. A slice only knows positions. Decide whether the source is ordered by receipt time, business time or a sequence number. Sorting ascending and taking the last records preserves ascending order inside the result. If the newest must appear first, change the ordering deliberately. Test an empty delivery and a delivery smaller than the requested display size.
3,4|A sales export should retain positive orders and normalize their product codes. Translate the comprehension into an ordinary loop and identify the filter and the expression that constructs the output. A rejected record should never reach an expensive transformation. If staff need a reason for each rejection, a loop with named branches is often easier to maintain. Use the same tiny input for both versions and compare the resulting order as well as the values.
8,1|A partner adds a column to a positional feed. Unpacking can still succeed even when a new column has changed the meaning of the middle fields. Validate the header or schema version before assigning names. Starred assignment allocates a list for the captured values. If the partner sends only the two boundary fields, this list is empty. Decide whether an empty middle is legal and test it alongside an input with a missing checksum.
1,6|An invoice number is unique only within a seller. Concatenating the two fields without a separator makes seller one and invoice twenty three indistinguishable from seller twelve and invoice three. A tuple retains the field boundaries. Both components must support hashing when used in a dictionary or set. Normalize each component according to its own business rule. Preserve leading zeros when the seller treats them as part of the invoice number.
2,7|A dictionary built from an audit feed shows fewer entries than the file contains. Compare the number of rows with the number of distinct keys. Multiple values for the same key replace one another during ordinary assignment. A repeated key can mean a legitimate update or an upstream defect. Before selecting the winner, compare versions and distinguish an identical replay from two conflicting records with the same version.
6,2|A warehouse expects a scan from every loading bay. Counting observed events tells you which bays sent records. To find silent bays, start from the expected list instead. For each expected bay retrieve its count and compare that number with the delivery schedule. A missing observation can mean no work or a failed scanner. Keep the heartbeat signal separate from the event count so an operator knows which problem to investigate.
6,7|A batch processor flushes a subtotal whenever the customer changes. A customer returning later in the file creates a second subtotal. If the input is already ordered by the grouping key, this strategy can process one group at a time. Otherwise ask whether sorting is affordable or whether a running map fits in memory. With itertools.groupby, consume each group before advancing the outer iterator because they share the underlying source.
4,16|A helper receives three adjacent integer arguments. A developer swaps the last two and every type check still passes. Make policy settings keyword only and reserve positional arguments for values whose meaning is obvious at the call site. During migration, search for wrappers that forward positional values. Test one valid keyword call and one rejected ambiguous call. A clear error at the boundary is easier to investigate than a wrong output hours later.
5,17|A scheduler builds callbacks for three partitions and launches them after the loop. At creation each function captures access to a variable. At execution the loop has already advanced. Trace the two times separately. Binding the current integer as a default works for this case. For mutable configuration, that still captures a reference to an object whose contents may change. Prefer passing a stable partition identifier as an explicit worker argument.
10,0|A supplier sends fractional boxes into an integer quantity field. Converting through float and then int would silently discard part of the value. Ask whether partial boxes are valid. If they are, change the contract and the downstream unit together. Otherwise quarantine the value with the file and record identity. Keep conversion separate from the database write so a connection failure cannot be misreported as a malformed quantity.
8,15|A process writes an export and then raises an exception. Closing the handle releases the resource, but a consumer may already be able to read the incomplete file. Write into a location that consumers ignore, validate the count and then publish using a mechanism supported by the storage system. A database connection context can have different transaction behavior from a file context. Check what the specific driver commits or rolls back on exit.
13,14|A diagnostic logger previews an iterator before the writer reads it. The first invoice is missing in production only when debug logging is enabled. Compare the rows that pass the preview with those handed to the writer. A single iterator carries a moving position. If the preview consumes a record, explicitly return it to the stream or log while yielding. Avoid converting an entire file into a list merely to inspect one row.
1,6|A nightly job checks each customer against a list of blocked accounts. Time the construction of a lookup separately from the repeated searches. For a single small request, building an index may cost more than the work it saves. For many searches against a stable reference, the setup is spread across all probes. Measure memory as well as elapsed time. A membership index discards duplicate counts, so preserve them elsewhere when duplicates matter.
7,3|A price monitor asks how many products meet a threshold. Once values are sorted, a boundary search separates the values below the threshold from the rest. Moving the boundary past equal values changes an inclusive question into a strict one. Try an empty list, a threshold below every price and several identical prices. If the input changes constantly, factor the cost of maintaining order into the choice between a scan and an index.
13,11|An analyst asks for the highest spend across any two consecutive payments. Consecutive depends on the order of events. Choose a stable ordering and keep the window inside one customer. With every new payment add its amount and remove the expired amount. A window containing two payments is different from a window covering two minutes. The latter can contain any number of payments and needs timestamps to decide when entries expire.
PySpark
2,0|A driver crashes while workers still have spare memory. Look at the operation that returns data to the client. Counting a distributed table returns a small value. Collecting the same table can move every row into one process. Start with the smallest result that answers the business question. If the consumer truly needs every row, write partitioned output and pass its location. Increasing executor memory alone cannot protect a driver receiving an oversized result.
8,11|A stage contains more tasks than the cluster can run at once. Estimate the best possible duration by drawing one column per available slot and placing a task in each column. This assumes equal duration and no competing workloads. Put one unusually long task in the last wave and recompute the completion time. More slots help when there is queued parallel work. A single indivisible task at the end requires a different intervention.
2,10|A developer times a preview and predicts the duration of an entire export. Compare the number of input partitions read for each operation. A preview can stop as soon as enough rows arrive. A complete write needs to finish all required partitions. A second attempt may also benefit from earlier caching. Record the action, amount of input and cache state together so another engineer can reproduce the comparison.
2,1|A performance test records only the time needed to define a filter. Add an action whose result actually depends on the expression being tested. Counting rows can let an optimizer discard a calculated column that never affects the count. Summing that column forces a different question. Compare the physical plans to establish which operations survived optimization before drawing conclusions about expression speed.
2,7|A query reads a directory, selects three fields and applies a date condition. Follow the names through analysis to confirm the intended columns were resolved. In the optimized representation, look for simplified expressions and operations moved nearer the source. In the physical plan, locate the actual scan. A missing optimization is easiest to investigate with a minimal query that changes only one expression at a time.
7,1|A dashboard needs two output columns but also filters on a third. Predict which fields the reader needs before checking the scan. A field can be essential to a predicate even when it never reaches the final output. Compare bytes read with the older query over identical files. Compression and metadata affect actual savings, so dividing the number of selected columns by the total columns gives only a rough intuition.
1,7|Imagine two row groups. One contains amounts from ten to forty. The other spans ten to a thousand. For a request above one hundred, the first group can be rejected from trustworthy range statistics. The second still needs examination. Data layout determines how informative those ranges are. Compare a file ordered by the commonly filtered field with one containing a random mixture before predicting the benefit of pushdown.
1,2|A payroll team converts each salary using a constant rate. An executor can calculate each output from a single input row. Now replace that rate with the average salary for the whole department. A task can no longer determine the result from its own row alone. This change in the dependency is why two expressions that look similarly short in Python can have very different execution plans.
4,8|A customer appears in three source partitions. Each task can calculate a local subtotal but none can determine the final balance independently. The partial results must meet somewhere. Trace the destination of a single key across the exchange. Then compare that with a filter, where each partition can decide independently which rows to keep. This is a practical way to recognize when data movement is necessary.
4,11|A store wants one daily total per item. If almost every row has a different item, partial aggregation may shrink the data very little. If a small product range repeats in each partition, the reduction can be substantial. Inspect the row counts immediately before and after the partial aggregate. Check byte sizes too. A smaller number of large nested records can still create expensive network transfers.
2,8|In the Spark UI locate a stage with shuffle write and the stage that reads its output. Ask which parent data the second stage needs before it can finish. A failed fetch can force earlier work to run again. Separate the original execution from retries when estimating normal cost. A plan diagram shows logical dependencies while the stage timeline tells you what actually ran during this attempt.
8,11|Estimate the typical partition using total shuffle bytes and a candidate partition count. Then examine the largest partition. An acceptable average can hide one partition that cannot be processed without heavy spill. Increasing the count may improve ordinary partitions while leaving a heavily repeated key concentrated. Compare the maximum, median and number of tiny tasks after the trial before making the setting permanent.
8,4|A customer with many purchases always reaches the same hash bucket for a particular exchange. This property allows a grouped calculation to see matching keys together. It also concentrates work. If the calculation is additive, introduce a temporary secondary bucket, calculate partial totals, then merge by the original key. For distinct customers, prove that the partial populations do not overlap before adding counts.
6,8|An export has a sorted range of dates per output partition. Inside a partition, the records still arrive in arbitrary order. Ask whether the receiver needs a globally ordered stream, individually sorted files or merely efficient date filtering. Each requirement suggests a different plan. When verifying file order, inspect adjacent records within each file and compare the boundary keys of successive files separately.
7,8|A writer stores files under a folder for each region. A task can encounter several regions, and several tasks can encounter the same region. Count distinct pairs of writer and destination to estimate file creation in a simple run. Compare that prediction with the object inventory. Additional rolling limits can create extra files. Directory organization and the number of output files are related but separate decisions.
9,5|A lookup seems small enough to copy, yet each worker runs short of memory. Measure the projected lookup after filtering, including the representation used for joining. Remove unused descriptive columns and verify uniqueness before forcing a strategy. A smaller lookup can reduce replication cost, but duplicate keys can still expand the result. Check row counts independently from the physical plan.
5,9|Two large tables share a customer key. Picture each side redistributed by that key, then sorted within the receiving partitions. A merge can walk through corresponding runs of equal keys. If one side contains three matches and the other four for a single key, that key alone can produce twelve pairs. Better join execution cannot correct the underlying many to many relationship.
5,3|Marketing asks for customers with at least one purchase. Returning all matching purchase rows changes the unit of analysis from customer to transaction. A semi join answers the existence question directly. The corresponding anti join finds customers who have no match. Test a customer with three purchases, one with none and a duplicate customer in the left input. The last case exposes whether the source itself satisfies the promised grain.
3,5|Two missing account numbers are both unknown. Treating them as equal is a choice about the business meaning of missingness. With four unknown rows on one side and three on the other, a null safe match can produce twelve combinations. For customer identity that is usually misleading. For comparing two versions of the same already identified row, matching absent attributes can be entirely appropriate.
6,4|A running total jumps twice as far as expected when two payments share a timestamp. Draw a rectangle around the rows visible to the current calculation. A value based frame can include all peers at the current ordering value. A position based frame sees rows through the current position. Add a reliable secondary ordering field for a stable sequence when the business requires one intermediate balance per payment.
10,2|A cached table is used in two reports. Measure the preparation separately from the first and later reads. Repeat the test under realistic memory pressure. If partitions disappear between uses, part of the work may be recomputed. Keep only the columns both reports need when practical. The best place to persist is usually after expensive shared work and before their transformations diverge.
10,14|A lost partition must be rebuilt from a changing source. If the input files were replaced after the original read, recomputation might fail or observe a different version. Prefer an immutable input manifest or a consistent snapshot when reproducibility matters. Keep deterministic transformations on the replay path. Sending external notifications inside the computation is risky because a repeated task may send them again.
10,12|A long chain of transformations becomes expensive to plan. A reliable DataFrame checkpoint creates a new starting point for later work. Compare that with a streaming checkpoint, which helps a running query remember its progress and state across restarts. They solve different problems. Before choosing either, identify exactly what must survive a process failure and how much recomputation is acceptable.
1,14|A Python helper standardizes product names. Before replacing it with a native expression, prepare inputs containing nulls, accented letters, punctuation and empty strings. Compare outputs for those cases first. Then measure a query that actually consumes the standardized name. A row count might allow unused calculations to disappear. Verify the operator in the final plan so the benchmark measures the intended change.
11,8|The initial shuffle partition count is high, yet the completed query runs far fewer reduce tasks. Spark has information after the shuffle that it lacked during planning. Adjacent small partitions can sometimes be read together to reduce task overhead. Compare the completed adaptive plan with the initial one. A lower task count is useful only if elapsed time and memory behavior also improve.
11,2|Start an incident report with the action that was slow. Find its longest stage and compare individual tasks inside that stage. A long tail with high input bytes suggests uneven work. Similar inputs with repeated retries suggest another cause. Look at executor failures and where those tasks ran. Capture the metrics before restarting the cluster so the next person can test your hypothesis.
11,4|A large aggregation uses temporary disk even though the final report has only a hundred rows. Intermediate grouping structures can be much larger than the final output. Inspect how many distinct keys each task sees, how wide the rows are and whether several large tasks share one executor. Compare spill with task time. Small amounts of spill can be acceptable if the job still meets its service target.
12,13|A fraud dashboard should show a provisional count immediately. Finance expects a final count after late arrivals settle. Draw the first version of a window and then add a late transaction. Decide whether the consumer can replace a previous value or only append new rows. The sink must understand the chosen output semantics or it may add two versions of the same running total.
12,11|A source generates records continuously. The job finishes each batch but the difference between arrival time and processing time keeps growing. Compare records per second over the same interval, including time spent waiting for the sink. A backlog can grow even when every batch succeeds. Test recovery under sustained production input instead of measuring how quickly the system drains a stopped source.
13,14|A database accepts all records and then the streaming process crashes before the acknowledgement becomes durable. When processing resumes the writer may receive the same batch. Keep the destination change and its processed marker in one transaction when possible. A marker written first can suppress missing data. A marker written last in a separate transaction can allow a repeated write. Test both interruption points.
Modelling
0,8|Draw separate boxes for the basket, its contents and the payment attempts. Label each arrow with the largest number of matches it permits. To verify the drawing, add another payment attempt without changing the basket. The merchandise total should stay constant. If it changes, you have found a dependency the report should never have introduced.
6,1|A support analyst needs to trace a warehouse record back to the merchant export. Preserve the source system, local identity and effective period alongside the analytical key. A successful lookup today should still be explainable after a merger or a change of source software.
1,2|A partner changes a text field to a number. The pipeline still loads because the new value can be converted back to text. Check a fixture containing a meaningful initial zero. A schema that accepts the value does not prove that the original information survived.
10,1|A payment might arrive tomorrow. Save the time the order first became eligible for investigation and recalculate its status when evidence arrives. This makes it possible to distinguish an outstanding exception from a case that has already been resolved.
2,7|Write a question for every repeated attribute. Does this describe the seller as of today, the seller when the sale occurred or the exact text printed on the invoice? Each answer can justify a different storage location and update policy.
8,2|Ask a merchant to name one combination that should never be sold. Try reconstructing the offerings from the proposed tables. If that forbidden combination appears, the decomposition lost a constraint. Preserve the actual combination as an explicit fact.
3,9|Choose a shipment that crosses a fiscal boundary. Run the report once by purchase date and once by delivery date. Reconcile both to the same underlying lines. Changes between months are expected but missing or multiplied merchandise needs explanation.
0,1|Track the number of parents without children before reshaping. Test an empty array, a missing field and an array containing one null element. A flattened representation can obscure those distinctions unless you retain a parent record or an explicit status.
5,7|An event can arrive late with a newer source version than the one currently displayed. Keep an ingestion timestamp for operations and a business sequence for applying changes. Comparing the two lets you measure delay without treating delivery order as business truth.
4,9|Before accepting an aggregate table, ask which new questions it can still answer. A regional total without product identifiers cannot support a later breakdown by item. Keep detailed facts and document which dimensions and measures the faster summary supports.
11,5|An auditor selects one transfer and asks for the evidence behind every movement. Start with the payout identity and trace back to the individual postings. Compare the sum with the bank confirmation and keep failed attempts distinct from settled movements.
Airflow
2,11|A queue delay begins immediately after several departments move their pipelines to the same hour. Check when tasks first become eligible, when the executor receives them and when a worker starts. Compare these timestamps with pool availability and the worker subscriptions. Changing the Python function cannot shorten time spent waiting before its first instruction.
8,14|A delivery normally takes ninety minutes to appear. Repeated polling every few seconds across hundreds of files creates needless work. Select a check interval using the actual freshness agreement. An event driven wait still needs timeout and failure handling. Rehearse what the on call engineer should see when a supplier never publishes the final object.
9,15|A finance report should fail whenever reconciliation fails. Construct one run where the input fails, another where reconciliation fails and a third where a branch is deliberately skipped. Check the final run status and the publication behavior in each case. Cleanup should release temporary resources even when the business output is rejected.
5,11|Estimate recovery time using the capacity actually reserved for repair. The daily schedule still needs workers and database connections. Rebuilding historical dates can also trigger downstream reports. Give those reports their own capacity budget and verify that a repair run cannot accidentally replace today's output with an old partition.
3,12|A local integration test passes because the writer and reader share a disk. Repeat it in isolated environments using the actual service identity. Verify both access to the stored object and access to the manifest. An identifier can cross a task boundary successfully while the underlying object remains unreadable.
dbt
4,0|A nightly table is inexpensive until analysts require hourly freshness. Recalculate the daily number of builds and include the cost of queries serving the final table. Compare that total against measured view usage. Establish a freshness budget first so an apparently cheaper option does not silently violate delivery expectations.
10,3|Think about the moment dbt needs to know the graph. If a dependency appears only inside a branch that runs later, the parser may never see it. Keep references visible during discovery. Inspect the resolved model names and SQL for each target environment before interpreting a runtime error as a missing warehouse table.
7,6|A business rule can accidentally accept a row simply because its condition evaluates to unknown. Build a tiny example with a valid value, an invalid value and a missing value. Decide the expected outcome for each before writing the test. Compare actual failing keys rather than relying only on the number of failures.
11,13|A destination range can make a merge faster and change its meaning at the same time. Reproduce a correction exactly outside the proposed boundary. Run the old and new versions against identical starting tables. Compare the full key set, including historical duplicates that a check on the recent partition would miss.
12,9|An account vanishes during an upstream outage. Closing every absent customer would create thousands of fictitious changes. Verify that the feed represents a complete inventory and that the extraction finished successfully. Where a source publishes explicit deletion records, preserve their effective timestamps and test repeated delivery.
Kafka
7,14|Separate the write durability decision from the controller election. One concerns which replicas have the partition data. The other concerns agreement about cluster metadata. During an incident inspect the affected topic and partition first, then check the broader cluster if several unrelated partitions show simultaneous leadership problems.
6,9|Compare the saved consumer position with the actual earliest available position in each partition. Keep a record of the exact missing interval before changing an offset. If an archive is available, reconcile the repaired keys with the live destination and verify the handoff point. A dashboard can show no lag even after missing data has been skipped.
1,3|A producer sends the same number of records per second after a partition expansion, yet its average batch size drops. Divide the arrival rate across the new destinations and inspect how long each batch waits. Key skew can make some partitions fill immediately while others send mostly empty batches. Check latency by destination before changing the delay.
5,11|A worker is still writing records when ownership changes. Decide which records were durably completed and which are merely in flight. Commit only progress that the next reader can safely rely on. A replacement worker may retry a record whose response was lost, so the destination must tolerate that overlap.
12,8|A payment processor publishes two output records as part of a single business operation. Ask what a reader sees while the transaction is open, after a commit and after an abort. Test each state with the intended consumer configuration. A separate external call still needs its own evidence of success before the business operation is considered complete.
`
const moduleLines=`Python
Values and decisions|0 f1 f2 f3 f4 f7 f8 2
Collections and loops|1 f0 f5 f6 f9 f10 f11 3
Grouping and search|f12 f13 6 f14 f15 7 f21 f22
Functions and testing|4 f16 5 f17 f18 16
Files and data quality|8 f19 9 10 11 12
Streaming and delivery|13 f20 f23 14 15 17
PySpark
Execution and planning|0 f0 f1 2 f2 f3 f4
Scans and expressions|1 3 7 f5 f6 f7 f23
Stages and shuffles|4 f8 f9 f10 f11 f12
Distribution and joins|8 f13 f14 5 9 f15 f16 f17
Windows and state|f18 6 f19 10 f20 f21 f22
Tuning and streaming|11 f24 f25 f26 12 f27 13 f28 f29 14
Modelling
Grain and identity|0 f0 1 f1 f2 6
Relationships and design|2 f3 f4 f5 3 f6
Facts and history|4 5 7 8 f7 f8
Reporting and reconciliation|9 10 f9 11 f10
Airflow
DAGs and workers|0 1 2 f0 3 f4
Time and recovery|4 5 f3 6 7
Dependencies and capacity|8 f1 9 f2 10 11
Production operations|12 13 14 15
Kafka
Topics and producers|0 1 f2 2 3
Consumers and recovery|4 5 f3 6 f1
Reliability and performance|7 f0 8 9 10 11
Transactions and infrastructure|12 f4 13 14 15
dbt
Models and dependencies|0 1 2 3 4 f0
Validation and freshness|5 6 7 f2 8 9
Templating and history|10 f1 11 f3 12 f4
Deployments|13 14 15
`
const pairing=`Python:10 6 9 10 16 4 1 6 10 2 15 0 7 14 15 14 10 14
PySpark:3 4 10 5 6 9 4 8 11 11 2 8 13 12 3
Modelling:4 6 3 9 5 7 10 9 0 3 7 8
Airflow:1 9 11 10 5 7 7 15 14 15 11 2 3 4 2 13
Kafka:3 7 5 11 10 8 9 14 5 6 11 4 5 6 7 4
dbt:3 9 5 4 10 6 7 8 6 1 4 6 11 11 8 3`
const curricula={},units={},caseLinks={},casePairs={}
let courseName
for(let line of practiceLines.trim().split('\n')){
 if(!line.includes('|')){courseName=line;caseLinks[line]=[];continue}
 let [keys,why]=line.split('|')
 caseLinks[courseName].push({keys:keys.split(',').map(Number),why})
}
for(let line of pairing.trim().split('\n')){
 let [name,val]=line.split(':');casePairs[name]=val.split(' ').map(Number)
}
for(let line of moduleLines.trim().split('\n')){
 if(!line.includes('|')){courseName=line;curricula[line]={list:[],groups:[]};continue}
 let [group,keys]=line.split('|'),t=courseName,book=curricula[t],items=[]
 for(let key of keys.split(' ')){
 let field=key.startsWith('f'),n=Number(key.replace('f','')),r=field?'field/'+t+'/'+n:t+'/'+n
 let item={r,n,t,field,group,pos:book.list.length+1}
 units[r]=item;book.list.push(item);items.push(item)
 }
 book.groups.push({group,items})
}
const uName=u=>u.field?fieldBooks[u.t][u.n].title:get(u.r).a[0]
const uDone=(u,s=state)=>u.field?s.fieldDone.includes(u.r):s.done.includes(u.r)
function moduleMeta(u,s){
 let a=curricula[u.t].list
 return {r:u.r,t:u.t,pos:u.pos,total:a.length,context:u.group,title:uName(u),done:uDone(u,s),next:a[u.pos]?.r}
}
function unitParts(u){
 const blocks=[]
 const add=(kind,text)=>blocks.push([kind,text])
 const p=text=>add('p',text),head=text=>add('h2',text)
 function example(n,mode){
 let l=get(u.t+'/'+n),a=l.a,[story,flow,steps,task,solution,check]=stories[u.t][n],[q,ans]=viva(l)
 if(mode)head((mode===1?'Worked example · ':'Related application · ')+a[0])
 p(story);p(a[1]);if(!mode)moreStudy(u).forEach(p)
 if(verifiedPython(u))add('trace',u.n);else add('flow',flow)
 for(let x of steps)p(x)
 add('pre',a[2]);if(verifiedPython(u))add('observed',u.n);p(a[3])
 if(mode!==2){
 head('Try it yourself');p(task)
 if(!mode)add('draft',l.id)
 add('solution',solution);p(check)
 }
 add('h3',q);p(ans)
 add('h3',a[4]);p(a[5])
 add('ref',a[6])
 }
 if(u.field){
 let x=fieldBooks[u.t][u.n],link=caseLinks[u.t][u.n]
 p(x.story);add('pre',x.code);add('guess',x.question)
 head('Reason through the result');p(x.why);p(link.why);if(moduleTips[u.r])p(moduleTips[u.r])
 example(link.keys[0],1);example(link.keys[1],2)
 }else{
 if(verifiedPython(u))add('tested',u.n)
  example(u.n,0)
  if(verifiedPython(u)){
   let x=pyCases[u.n], [a,b,c,d]=x.paragraphs
   head(x.title);p(a);head('Walk through the edge case');p(b)
   add('h3','Senior interview · '+x.senior);p(c)
   add('h3','Architecture interview · '+x.architect);p(d)
  }else example(casePairs[u.t][u.n],2)
 }
 return blocks
}
function unitWords(u){
 let texts=unitParts(u).filter(([k])=>k==='p').map(x=>x[1])
 return [...new Set(texts)].join(' ').match(/[A-Za-z]+(?:['-][A-Za-z]+)*/g).length
}
const extraStudy=`Python
Try the strings 0042, 4.0 and a blank. Only the first converts directly to an integer. For an identifier that successful conversion may still be wrong. For a quantity, decide whether a decimal representation is legal before accepting it. Preserve the raw value in a rejection record so support can distinguish missing data from a format change.
A list keeps arrival order and repeated events. A tuple can represent a single fixed pair such as supplier and invoice. A set can answer whether a particular pair has been seen. Use all three together when the pipeline must report how many messages arrived, how many invoices they describe and which messages were repeated.
Compare a direct lookup with get and a membership check. A missing required field should produce a clear validation failure. An optional field can take a default. A present field with an explicit null may carry a separate instruction from the sender.
Work through five orders by hand. For each record write its identifier and exactly one outcome beside it. The accepted records and rejected records should account for the whole input. A continue placed before the audit entry is enough to break this useful invariant.
A reusable function needs a stated input and output. Specify whether a missing name should become an empty string or remain missing. Run the function twice on its own result. When cleaning is supposed to be repeatable, the second pass should leave the value alone.
A default parameter is evaluated when Python defines the function. Make the default None and allocate the working list during the call. If the caller supplies an empty list intentionally, check for None explicitly so you keep that original object.
A report counting visits by customer can retain one running integer per customer. A report listing every visit must retain or store the individual records. Decide which question you are answering before choosing a container. For large inputs the difference can determine whether the job fits in memory.
Give two customers the same score and reverse their arrival order. If your winner changes, your comparison still depends on the input sequence. Add a trusted secondary field and repeat the experiment. Sometimes the correct business rule is to keep both winners, which requires different logic from taking the first sorted record.
Use a real parser on a sample that contains a comma inside a name, an empty final field and a quoted newline. A line count can exceed the record count. Compare parsed keys against a small expected list and test the supplier's actual delimiter and quote convention.
An order and its items have different levels of detail. Keep the order identifier on every child and retain a separate parent table for empty baskets. Compare the total number of extracted items with the sum of source array lengths.
Make rejections useful to someone outside engineering. Include the source version, record location, failing field and a plain description of the broken rule. A stable rejection identity prevents a retry from inflating the daily error count.
Agree on when a calculation becomes a payable amount. Three items priced at a fraction of a cent can produce different totals when rounded separately or together. Construct Decimal values from the original strings and use the agreed rounding mode at the agreed boundary. Include the currency code alongside the amount. A test using only whole units is too easy to pass because it never exercises the rounding rule.
Choose an event near local midnight and record the UTC instant beside it. Convert back using the business timezone before taking the date. The local date and the UTC date can differ. A daily report should use one documented calendar and test both edges of its reporting interval.
A generator yields one value and suspends until the caller asks for another. That benefit disappears when the next operation builds a list containing the whole delivery. Inspect the consumer as well as the producer. Limit the number of batches waiting for a slow destination and release completed batches promptly.
A batch can fail after the server commits it. Assign a stable identity to the work before sending it, then reconcile that identity on retry. Test a file with exactly one full batch and one with a single extra record to expose a missed final flush.
Bind data values as parameters supported by your database driver. Keep the SQL statement separate from those values and let the driver handle quoting. Use one transaction for changes that must succeed together. Check a failure midway through the transaction and inspect what remains visible afterwards.
Write the expected output by hand before calling the transformation. A test that computes its expected value using the production function repeats the same mistake. Choose a boundary, a missing value and a legitimate repeated event. Verify that the original input also remains unchanged when callers rely on it.
A worker limit controls simultaneous requests. A rate limit controls how many begin in a period. Fast responses can let a small pool exceed an API quota. Measure both active requests and requests per second, and share any global allowance across all workers.
PySpark
Start with a tiny explicit schema containing a text account code, a numeric amount and a nullable status. Keep a row with a leading zero and another with a missing status. Print the schema and compare each result with the source values. A column inferred as numeric can lose a meaningful zero before any cleaning rule runs. A successful preview only proves that Spark could return the requested rows. It cannot certify the remaining files. Write a small validation that checks required columns and counts malformed rows before publishing the full dataset. Compare the input count with accepted and rejected counts so failed conversions cannot disappear silently.
Write a small truth table for an ordinary order, a cancelled order and an order whose status is missing. A filter keeps only expressions that evaluate to true. Comparing a missing status with a string yields an unknown result. If unknown orders need review, keep them in a separate output or include an explicit null branch. Next decide how the amount should be calculated. Multiplying by a missing quantity produces another missing value. Replacing it with zero can turn an incomplete order into an apparently valid free purchase. Annotate the reason before filling missing values. Inspect the physical plan after selecting the output columns. A filter may need fields that do not appear in the final report. Check that the scan includes those dependencies and returns the expected three test outcomes.
Separate the time spent defining a query from the time spent obtaining its result. The driver builds a plan for transformations. An action creates a demand for the result, which can require multiple jobs. The executors process their partitions and return the necessary output. A small count can be safe to return while collecting every record can exceed driver memory. When benchmarking a derived column, choose an action that uses the column. A simple count may let the optimizer skip the calculation entirely.
For amounts of eighty and null, averaging the known observations gives eighty. Filling the missing observation with zero gives forty. Both calculations are easy to express, but only one may match the business definition. Report the number of known observations next to the aggregate. Inspect blanks and invalid strings separately before converting them to numeric values. If you later fill missing amounts, keep an indicator so the team can measure how often that substitution occurred.
A single customer can appear in every input partition. Each partition can produce a partial subtotal. The exchange brings those subtotals together so the final aggregation can add them. Compare this with collecting a list of every purchase, which may retain most of the original payload. When summarizing averages, carry a sum and a count instead of averaging partition averages. One partition with one expensive purchase should not have the same weight as a partition with a thousand ordinary purchases. Test your transformation on two uneven groups and calculate the overall answer by hand. Check the number of resulting keys against the number of distinct customers.
A missing match can mean an invalid source key, a dimension that has not arrived yet or a mismatch in key formatting. Start with an anti join to isolate the unmatched population. Compare sample values and types from both inputs. Count duplicates in the lookup before joining. Two dimension matches for one transaction can inflate revenue even when no customer is missing. Preserve the original identifiers so corrected reference data can repair the historical records later.
Choose between awarding exactly one prize, awarding everyone tied for first place and rewarding the top two distinct scores. Row number assigns distinct positions and needs a deterministic tie breaker. Rank leaves gaps after ties. Dense rank keeps consecutive score levels. With scores of ninety, ninety and eighty, the third player has rank three but dense rank two. Adding player identity to the ranking expression would break a tie that the business may want to preserve. Use the identity for presentation ordering separately if necessary. Test two cities together so you can verify that the ranking resets at the city boundary. Remember that arranging rows within a window does not guarantee the final display order of the entire result.
Columnar storage helps a reader skip unwanted columns. Directory partitions can also help it skip whole sets of files. Check these effects separately in the scan details. Too many small directories can increase listing and scheduling overhead. Choose a partition key that matches common filters and has reasonable data volume per value.
A narrow reduction in partition count can avoid a shuffle while concentrating work on fewer tasks. Measure the largest task and the resulting file distribution before accepting that trade.
Before copying a lookup to every executor, project only the fields you need and check the size of the decoded relation. A compressed file size can underestimate memory demand.
A cached result has an initial cost. The first action computes the partitions and stores what it can. Later actions may reuse them if the blocks remain available. Compare two consumers of the same intermediate result with and without persistence. Keep the selected input constant and include the initial cost in both measurements. Release the cache when reuse ends so unrelated work can reclaim the space.
Check the final adaptive plan after execution. A hot key can remain concentrated even after raising the number of hash buckets. Inspect the distribution before choosing a remedy.
A watermark is driven by observed event times. A quiet source might leave the boundary unchanged even as the clock on the wall advances. Test a later event to move the boundary and observe the effect on retained state.
A repeated event after state eviction can be accepted again. When permanent uniqueness matters, enforce it at a durable destination as well. Include an event outside the expected delay allowance in the recovery test.
Use a deliberately tiny dataset with a missing key, a repeated row and a tie. Compare both directions of the difference while preserving duplicates and aligning columns in the same order. Sorting is appropriate when a stable order is part of the contract. Otherwise compare row multiplicities and verify column types independently. Include a case where the totals match but the individual identities differ.
Airflow
Think of a DAG definition as a description the scheduler can inspect many times. Put the external operation inside the task so parsing the file does not repeatedly contact a supplier. Check the graph before enabling the schedule.
Draw the longest chain of dependent work. Tasks outside that chain can finish earlier without reducing the total time. Improving a task on the longest chain helps only until another path becomes the limiting factor.
Compare the time a task became eligible with the time it began running. A worker cannot execute a task that was never submitted. Look at the scheduler and routing before investigating the user code.
Return a small manifest containing the storage location, delivery date and expected row count. The next task can fetch and verify the data independently. Test with a different worker to expose accidental reliance on local storage.
A Friday data interval may run on Saturday and be repaired on Tuesday. Only Friday should determine the output partition. Test an event exactly at midnight to verify that two adjacent intervals never claim the same record.
List the missing business dates before starting a repair. A complete cumulative snapshot may need just one rebuild. Separate daily outputs can require independent runs and recalculation of downstream rolling windows.
A timeout can leave a remote operation running. Inspect the destination for a completed request before issuing another. Use a stable request identifier when the external service supports one.
Stage new records under a run specific location and publish the validated version as a single logical change. Check that repeating publication leaves the same business keys and totals.
A supplier may create the destination object before the upload finishes. Wait for a separate completion signal and validate the expected size before treating the file as ready.
A skipped branch can be intentional. Exercise both alternatives and inject one genuine failure. The final task should accept the expected skip while preventing publication after a failure.
A mapped task list can legitimately be empty. Compare it with the expected delivery manifest before deciding that there is no work to do. Missing metadata can otherwise look like an empty business day.
Reserve a share of capacity for the normal schedule before launching repairs. Estimate how many tasks can run at once from their individual slot weights and the available pool capacity.
Verify access with the identity used by the deployed task. An administrator running the same query interactively may see different rows. Keep connection secrets out of rendered arguments and exception messages.
An upstream change can represent a historical correction. Compare the effective business dates of the inputs before combining them. Save the source versions alongside the new output for later investigation.
A deferred task can free a worker while it waits. Check whether the triggerer is healthy and whether the awaited event actually happened. Then verify the task can resume on a worker.
Start from the consumer's actual table and work backwards. Compare the published date and count with the version the run claims to have delivered. Alert on a mismatch even when the task exited successfully.
Kafka
Draw separate lines for the business event, the broker record and the consumer side effect. A payment may generate more than one broker record after a retry. A consumer can also process the same record again after a restart. Keeping the business identifier alongside the partition and offset makes those cases distinguishable.
Sending a message through a client can place it in a local buffer before the broker has acknowledged it. Check the delivery result and include a stable business identity in your records. During a graceful shutdown give the producer a chance to finish outstanding sends. If the outcome is uncertain, reconcile the destination before repeating an external business action.
An offset belongs to a particular partition. Two records at offset ten in different partitions are unrelated positions. Record the topic, partition and offset together when investigating an unexpected delivery. The consumer's current position may move as it fetches records while its committed position still describes an earlier point of recovery. Compare those two values with the actual destination before deciding what to replay.
An application can break ordering after reading a perfectly ordered partition. If worker threads finish in different sequences, an old update can overwrite a newer one. Check a per entity version at the destination or serialize work for each key. Test by deliberately delaying the earlier update.
A reporting service needs a complete copy of the events even when the billing service already consumes them. Give the two services independent groups. Scale each group according to the partitions available and its processing rate. Adding more ordinary consumers than partitions leaves some members idle. Examine which partitions carry most of the traffic before increasing membership.
A commit names where the next reader should resume. If processing finishes out of order, track the earliest unfinished record. A completed later record cannot make an earlier gap safe to skip. Store a durable destination key for completed writes and test a failure immediately before committing. After restart, the repeated delivery should leave the business result unchanged.
Before requesting a replay, capture the current positions and the available range on each partition. An isolated consumer group and a separate output make it easier to compare repaired data with the original. Stop the repair at a recorded boundary and reconcile the handoff to the normal live consumer.
A successful acknowledgement describes broker acceptance under the selected policy. It cannot show whether a downstream database has already been updated. Monitor the health of the replicas and the destination separately. During an outage, record which partitions are affected and whether enough replicas remain available for the required durability policy.
Broker protection against a repeated send cannot determine that two separate application calls represent one purchase. Preserve a business event ID that survives process restarts. Use that ID at the destination to recognize repeated delivery. A second legitimate purchase by the same customer should have a different event ID even when its amount is identical.
A consumer rebuilding a current view needs to apply updates in order and handle deletion markers. Older values can remain visible until cleaning runs. If the rebuild takes too long it can miss a deletion that has already expired. Compare the reconstructed keys with a trusted inventory before releasing the result to customers.
Compare incoming and completed records over the same time interval. Dividing the backlog by the total consumption rate ignores the events still arriving. Use the excess processing capacity for the estimate. If arrivals equal or exceed completions, the backlog will never drain under those conditions. Inspect each partition because one overloaded partition can dominate recovery.
A consumer calling a slow external API may spend too long between polls. Measure the worst batch duration before increasing timeouts. Smaller batches can shorten the interval but may increase request overhead. During reassignment track the writes still in flight and avoid committing progress beyond work known to be durable.
Identify the boundary of the atomic change. Kafka can include consumed offsets and produced records in a transaction. A courier or email service remains outside that boundary. Use a stable request identity and a delivery ledger to reconcile an uncertain external outcome before repeating a shipment or notification.
A connector can remain running while one task fails. Map the missing source table to the responsible task and inspect its last successful progress. Check the destination schema and any rejected records. Resume only after identifying how a repeated batch will be handled and how the team will reconcile missing records.
Controllers coordinate cluster metadata. Brokers serve data partitions. When a single topic is unavailable, check its leaders and replicas before assuming the entire control plane has failed. When many unrelated leadership changes stall together, investigate the metadata quorum. Preserve the timeline so the recovery team can distinguish the first failure from symptoms that followed it.
A delivery lock can expire while a slow worker is still processing. A second worker may then receive the record. Use a durable job identity and check the previous outcome before repeating a side effect. Acknowledge success only after the intended result is durable. Track repeated deliveries to find jobs that consistently take longer than expected.
dbt
Start by selecting one order that the business understands. Follow its raw values through the compiled query and into the final warehouse relation. Compare the resulting amount with a hand calculation. A successful build proves that the statement ran, but a single known order can expose a hidden currency conversion or an incorrect filter.
Inspect the resolved source database and schema under the deployment target. A developer and a scheduled job can run identical project code against different relations. Record the expected location for each environment and verify a known business date before releasing the model.
Keep raw identifiers available until the cleaned keys have passed a collision check. A transformation that strips leading zeros can merge distinct accounts. Test the smallest pair of inputs capable of exposing the error. Apply the cleanup once near the source so downstream consumers use the same rule.
A reference establishes a dependency and resolves the relation name for the target. A hard coded warehouse name can hide that dependency and quietly read an old development table. Inspect the compiled SQL and the graph together. For a fresh environment verify that required parents exist or are part of the selected build before launching the child.
Compare how often a model is read with how frequently it must change. A persisted table can reduce repeated computation while introducing a delay between updates. A view can avoid a separate build but shifts work to each reader. Measure actual warehouse usage for the expected refresh and query schedule.
A small region mapping belongs under review because changing one row can reassign historical revenue. Preserve meaningful leading zeros and declare types when inference could alter the key. After loading, compare the distinct keys and verify that every required source code resolves to a single reference row.
Uniqueness and presence are separate promises. A test for repeated nonempty values may pass even when an identifier is missing. Check both conditions at the declared business grain. For a composite identity choose a fixture where one component repeats but the complete pair remains unique.
Begin with one valid row, one invalid row and one row containing a missing value. Predict which records the query should return. A comparison with null can exclude the case you most want to investigate. Handle missingness explicitly or test it separately for a clearer operational alert.
A tiny fixture should isolate the rule being tested. Include a sale, a partial refund and an unrelated customer. Write the expected net amounts by hand. An error in customer grouping can preserve total revenue while assigning the refund to the wrong person. Compare the individual output keys as well as the sum.
One recent row can make an incomplete feed look current. Compare the expected partition list and the delivery count with the observed source. When historical corrections are common, distinguish the time the business event happened from the time it reached the warehouse.
A macro is easiest to debug by reading the SQL it produces for a specific model. Inspect the quoting, null handling and aggregation level in the compiled result. Test a boundary input before changing a helper shared by many models. A small expression change can affect every downstream consumer.
Separate the rule that selects changes from the key that matches the destination. A historical correction can be selected successfully and still insert a second copy when the destination scan excludes the original row.
A snapshot records versions that it actually observes. A customer can move twice between two runs. If both changes matter, obtain a source change history and reconcile it with the observed versions.
Reprocess a known event window and compare the results with a complete calculation over the same records. Include a correction arriving after the usual batch closes. Check downstream windows that depend on the corrected interval.
A data type can stay unchanged while its meaning changes. A numeric charge expressed in cents can pass a structural check designed for dollars. Include a test for an order with a known expected amount and communicate any unit change to downstream users.
Compare the proposed change against the intended deployed manifest. A stale baseline can hide affected models. Build selected descendants in an isolated schema and verify references to unchanged parents. Keep the resulting artifacts with the release so an unexpected difference can be traced to the exact comparison.`
const extraByCourse={}
for(let row of extraStudy.trim().split('\n')){
 if(curricula[row]){courseName=row;extraByCourse[row]=[]}
 else extraByCourse[courseName].push(row)
}
function moreStudy(u){
 if(u.field)return []
 if(u.t==='Modelling'){
 let f=fieldBooks.Modelling[[0,1,4,6,9,8,2,8,5,6,3,10][u.n]]
 return [f.story,f.why,caseLinks.Modelling[fieldBooks.Modelling.indexOf(f)].why]
 }
 return [extraByCourse[u.t][u.n],moduleTips[u.r]].filter(Boolean)
}
const moduleTips=Object.fromEntries(`Python/0|For imported account identifiers, test the complete round trip through export and reimport. Both the character count and the actual characters must survive unchanged.
Python/3|Check the same input with a rejected record at the beginning and at the end. Both positions should produce the same rejection reason.
Python/11|Try splitting a single invoice across two tax rates. Confirm whether the accounting policy rounds the tax on each line or once within each rate category. A cent of difference now has a traceable explanation.
Python/12|Test both occurrences of a repeated local hour during a seasonal clock change. A timestamp with no offset may require additional source information to distinguish them.
Python/13|Place a counter at the reader and pause the writer after its first batch. The number already read reveals how far the producer runs ahead.
PySpark/2|Look at executor input metrics alongside driver logs. A driver waiting for a stage can appear idle even while the cluster is busy processing partitions.
PySpark/1|Try a negative quantity as well. A return may need a separate calculation instead of being discarded by the same filter that removes cancelled orders.
PySpark/3|Record the denominator used by the report. A change in the percentage of missing observations can move a daily average even if every known amount stays exactly the same.
PySpark/7|A useful experiment reads one day and then a whole month. Compare both the number of selected files and the amount of data actually scanned.
PySpark/4|Repeat the example with a null grouping key. Missing keys can collect into one large group and create a performance problem alongside a reporting error.
PySpark/6|If the consumer requires repeatable display order, sort the final output explicitly after calculating the window and selecting the eligible winners.
PySpark/10|Measure retained partitions after another large query runs. Eviction can change the cost of reuse substantially compared with an isolated notebook demonstration.
PySpark/14|Add an empty input with an explicit schema. This catches transformations that depend on seeing a first record before they can construct a valid output.
field/PySpark/3|Test an expression that divides two columns and inspect the plan before running it. The driver can describe a perfectly valid expression even when particular input rows will cause an execution error.
field/PySpark/6|Compare two groups with identical minimum and maximum values but different distributions inside. Range metadata alone cannot tell the reader how many qualifying records each contains.
field/PySpark/7|If each row needs a lookup from another table, inspect how that lookup reaches each task. Broadcasting a small reference can avoid moving the large input even though an extra dependency exists.
field/PySpark/23|For a fair comparison keep the input partitions, cluster size and output action identical. Alternate run order to reduce warm cache bias and record several measurements instead of choosing the fastest isolated observation.
field/PySpark/13|If several records have identical sort keys, add a stable tie breaker when the receiving process requires exactly reproducible positions within the export.
field/PySpark/19|Insert a third payment with the same timestamp and compare both frame definitions again. The size of the peer group should change only the behavior you intended.
Kafka/1|Verify the reported partition and offset on a known event before asking the consumer team to investigate a missing message.
Kafka/2|Choose a single partition and write down the last durable record and the next expected position. Then restart the reader and compare its first delivery with that prediction. This catches an easy off by one mistake.
Kafka/4|When a member leaves the group, ownership can move. Verify the reassigned partitions have started progressing before treating the replacement process as healthy.
Kafka/5|Draw the failure between the database response and the commit request. That specific boundary explains why an application can see duplicates even though it has never deliberately retried a successful database write.
Kafka/7|Check the minimum replica setting on the actual topic. A topic override can make the effective durability policy different from the broker default.
Kafka/8|Include two purchases of the same amount within one second in your test. A deduplication key based on time and value alone could incorrectly remove a legitimate sale.
Kafka/10|Use the oldest outstanding event timestamp alongside record lag. The same number of pending records can represent seconds on one topic and hours on another.
Kafka/11|Compare assignment changes with application deployments and external service latency. A burst of rebalances during an otherwise quiet period often points toward processing delays or connection problems.
Kafka/13|Look at rejected records as well as successful writes. A task that skips every malformed event can stay alive while the destination remains incomplete.
Kafka/14|Check which component actually reported the error. An application timeout alone provides little evidence about the availability of the metadata quorum.
Kafka/15|Keep the duration of individual jobs alongside the redelivery count. A small group of long jobs can account for a large share of duplicates.
dbt/0|Follow an order with both a charge and a refund. Agree on whether the report shows gross purchases or the amount remaining after returns.
dbt/1|Keep the logical name stable across environments. A change to the physical location can then be reviewed independently from downstream business logic.
dbt/2|Retain a sample of rejected rows with the original field names. This makes a supplier format change easier to diagnose after the staging aliases have been applied.
dbt/3|Rename a parent model in an isolated branch and inspect the dependent nodes. A working graph should make broken references visible before the release reaches the shared environment. Also check any downstream applications outside the project graph.
dbt/5|If historical reports should preserve the old region, keep effective dates or a historical mapping. Rebuilding every old order against the latest mapping would silently restate earlier results.
dbt/6|Count the actual affected records before assigning severity. One repeated key with thousands of rows has a different impact from several keys repeated just once.
dbt/7|Store a few representative failures in a controlled location so the model owner can reproduce the problem without exposing unnecessary customer information.
dbt/8|Add a customer with no purchases to the fixture if the report must show zero activity. This catches inner joins that silently remove inactive accounts.
dbt/9|Test a complete outage as well as a partial delivery. A check based on the most recent timestamp can respond differently to each failure.
dbt/10|Review the compiled expression for a missing input as well as a valid one. A shared macro that substitutes zero can change the meaning of downstream averages.
dbt/15|Include a deliberately incompatible downstream fixture in a test branch. If that change produces a green pipeline, inspect node selection and test configuration before trusting the release gate.`.split('\n').map(x=>x.split('|')))
function unitLinks(items,r){
 return items.map(u=>'<a href="#'+u.r+'" '+(u.r===r?'aria-current="page"':'')+'><b>'+(uDone(u)?'✓':u.pos)+'</b><span>'+esc(uName(u))+'</span></a>').join('')
}
function moduleHub(t){
 let {list,groups}=curricula[t],first=list.find(x=>!uDone(x))||list[0],done=list.filter(x=>uDone(x)).length
 return '<section class="sq sf">'+back+'<h1 class="row">'+logo(t,true)+label(t)+'</h1><p>'+esc(config[t][3])+'</p><div class="box"><div class="spread wrap"><strong>'+done+' of '+list.length+' sections completed</strong><a class="btn primary" href="#'+first.r+'">'+(done?'Continue':'Start')+' · '+esc(uName(first))+' →</a></div><progress style="width:100%" max="'+list.length+'" value="'+done+'"></progress></div><div class="unitShelf">'+groups.map(({group,items},k)=>'<section class="box"><small>MODULE '+(k+1)+' · '+items.filter(x=>uDone(x)).length+' / '+items.length+'</small><h2>'+group+'</h2>'+unitLinks(items)+'</section>').join('')+'</div><details><summary>Additional chapter introductions</summary>'+chapterList(t)+'</details></section>'
}
function renderBlock([k,v]){
 if(k==='tested')return pyStart(v)
 if(k==='observed')return '<details class="box"><summary>Predict the result, then check '+(v===16?'the test status':'the output')+'</summary><pre>'+esc(pythonOutput[v])+'</pre></details>'
 if(k==='trace')return pyTrace(v)
 if(k==='ref')return '<a class="accent" href="'+esc(v)+'" target="_blank" rel="noopener">Technical reference ↗</a>'
 if(k==='flow')return '<div class="unitFlow">'+v.map((s,i)=>'<span><b>'+(i+1)+'</b> '+esc(s)+'</span>').join('')+'</div>'
 if(k==='solution')return '<details class="box"><summary>Compare with the solution</summary>'+solutionHtml(v)+'</details>'
 if(k==='draft')return '<textarea aria-label="Draft your solution" placeholder="Write your approach here" maxlength="5000" oninput="saveAttempt(this.value)">'+esc(state.attempts[v]||'')+'</textarea>'
 if(k==='guess')return '<form class="sfTest" onsubmit="event.preventDefault();moduleGuess(this)"><label><strong>'+esc(v)+'</strong><input required maxlength="100" placeholder="Your answer"></label><button class="btn primary">Check answer</button><div role="status"></div></form>'
 return '<'+k+'>'+esc(v)+'</'+k+'>'
}
function moduleGuess(form){
 let x=fieldIndex.find(x=>x.r===wsRoute()),a=form.querySelector('input').value.trim().toLowerCase()
 if(/^\d{1,3}(,\d{3})+$/.test(a))a=a.replaceAll(',','')
 form.querySelector('[role=status]').textContent=a===x.answer.toLowerCase()?'Correct. Read through the explanation below.':'Try again or reveal the answer below.'
}
function unitMark(r,advance){
 let u=units[r],m=moduleMeta(u,state)
 if(!m.done){
 if(u.field){state.fieldDone.push(r);record(r)}
 else{state.done.push(r);state.reviews[r]??={level:0,due:day(1)};record('learn/'+r)}
 }else if(!advance){
 let arr=u.field?state.fieldDone:state.done;arr.splice(arr.indexOf(r),1)
 }
 save();if(advance)location.hash=m.next||u.t;else render(false)
}
function unitNote(v){
 state.unitNotes??={}
 if(v.trim())state.unitNotes[wsRoute()]=v
 else delete state.unitNotes[wsRoute()]
 save()
}
function moduleReader(r){
 let u=units[r],m=moduleMeta(u,state),{list,groups}=curricula[u.t],prev=list[u.pos-2],html=unitParts(u).filter((block,i,all)=>!verifiedPython(u)||block[0]!=='p'||!all.slice(Math.max(0,i-4),i).some(x=>x[0]==='trace')).map(renderBlock).join('')
 let related=u.t+'/'+(u.field?caseLinks[u.t][u.n].keys[1]:casePairs[u.t][u.n])
 let split=html.indexOf('<h2>Related application')
 if(split>=0)html=html.slice(0,split)+'<details class="box" '+(state.done.includes(related)?'':'open')+'><summary>Review example · '+esc(get(related).a[0])+(state.done.includes(related)?' · already read':'')+'</summary>'+html.slice(split)+'</details>'
 if(u.field){
  let start=html.indexOf('<h2>Worked example')
  if(start>=0){
   let source=u.t+'/'+caseLinks[u.t][u.n].keys[0],end=html.lastIndexOf('<details class="box" ',html.indexOf('<summary>Review example'))
   if(end<start)end=html.length
   html=html.slice(0,start)+'<details class="box"><summary>Review the prerequisite · '+esc(get(source).a[0])+'</summary>'+html.slice(start,end)+'</details>'+html.slice(end)
  }
 }
 if(!u.field){state.last=r;save()}
 let topic=get(u.field?u.t+'/'+caseLinks[u.t][u.n].keys[0]:r);html=html.replace('</p>','</p><details class="box"><summary>See the architecture</summary>'+(u.t==='Modelling'?modelMap(topic):systemDiagram(topic))+'</details>')
 if(u.field)html=html.replace('</form>','</form><details class="box"><summary>Reveal answer</summary><strong>'+esc(fieldBooks[u.t][u.n].answer)+'</strong></details>')
 return '<section class="sq sf sfFull unitRead"><div class="spread wrap">'+btn(u.t,'← '+label(u.t),'','accent')+returnToPlan()+'<select aria-label="Jump to section" onchange="location.hash=this.value">'+list.map(x=>'<option value="'+x.r+'" '+(r===x.r?'selected':'')+'>'+x.pos+' · '+esc(uName(x))+'</option>').join('')+'</select></div><div class="sfLayout"><nav class="sfContents"><small>'+label(u.t)+'</small><progress value="'+list.filter(x=>uDone(x)).length+'" max="'+list.length+'"></progress>'+groups.map(({group,items})=>'<details '+(group===u.group?'open':'')+'><summary>'+group+'</summary>'+unitLinks(items,r)+'</details>').join('')+'</nav><article class="sfText read"><div class="spread"><small>SECTION '+u.pos+' / '+list.length+' · '+u.group+'</small>'+(u.field?'':flag(r))+'</div><h1>'+esc(m.title)+'</h1>'+html+
 (u.field?'<label>My notes<textarea maxlength="3000" oninput="unitNote(this.value)">'+esc(state.unitNotes?.[r]||'')+'</textarea></label>':note(get(r)))+
 '<div class="spread wrap">'+(prev?btn(prev.r,'← Previous','','accent'):'')+'<button class="btn" onclick="unitMark(\''+r+'\',false)">'+(m.done?'Mark unread':'Mark read')+'</button><button class="btn primary" onclick="unitMark(\''+r+'\',true)">'+(m.done?'':'Complete &amp; ')+(m.next?'continue →':'finish')+'</button></div></article></div></section>'
}
