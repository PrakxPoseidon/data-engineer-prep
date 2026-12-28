buildDesign('Architecture',`
Start a system design interview
https://learn.microsoft.com/en-us/azure/well-architected/reliability/metrics
In a mock interview, Mira starts drawing Kafka boxes for a small bakery. The interviewer stops her. “I only need yesterday’s sales by breakfast.” She has ten minutes left to redesign it.
Start with the decision the data supports. Ask about size, delay, correctness, cost and what happens when a job fails. These answers give you a way to judge every design choice.
Bakery tills~Ask how many locations send data and when they close. Ten shops send one file each after 10 pm.|Landing area~Keep the original files with shop and date. Count expected deliveries before starting the report.|Nightly job~Validate totals and build the report. Leave enough time to retry before 7 am.|Owner’s report~Show the last complete business date and flag a missing shop. Agree who receives an alert.
10 shops × 2,000 receipts × 1 KB ≈ 20 MB per day / Deadline 07:00 · expected files 10 / Alert 05:30 if incomplete
A scheduled job can process a modest daily input. A streaming system would add operational work without improving this particular decision.
The owner now wants to stop selling a cake online when the last slice sells. Does the overnight report still work?
Keep the report. Give checkout a separate inventory service with an atomic stock update. Events can refresh the storefront quickly, but checkout must verify the last slice before promising it.
Simulate two buyers placing orders for the last slice at the same time. Only one should succeed.
Which question do you ask first?
Ask who uses the result, what they do with it and how late it can be. Then establish peak load and failure expectations.

Batch processing and safe backfills
big
A storm knocks out three stores on a Saturday. Their weekend sales files arrive on Monday. Jo needs accurate Saturday totals without changing Monday’s sales.
A batch processes a bounded set of records. A backfill reruns an earlier period. Keep a clear business date and make a rerun replace or merge the intended data safely.
Source files~Keep both sale date and arrival time. Monday arrival does not mean Monday revenue.|Raw storage~Keep the original files and a list of expected inputs for each business day.|Staging table~Rebuild Saturday in a separate table using all Saturday files. Check counts, keys and totals.|Publish Saturday~Replace the Saturday slice as one safe operation if supported. Refresh weekly totals too.
run_date = Saturday / read sales where business_date = run_date / validate expected stores and unique receipts / publish the complete day
Rerunning the same complete inputs should produce the same Saturday total. A blind append would count the original stores twice.
Only the three late files are available. Would you replace the entire Saturday partition?
No. Merge the late receipts using stable keys or replace only the affected store-day slices if the files are complete for those stores. Preserve unaffected stores.
Compare totals for all unaffected stores before and after. Replay the late files again and check for zero further change.
What is the difference between a retry and a backfill?
A retry repeats a failed attempt. A backfill deliberately processes a historical range. Both need safe repeat behaviour.

Streaming and event time
big
During a cricket final a fan’s phone loses signal for eight minutes. Her vote reaches the server after the scoreboard has moved on. Sam has to decide which minute should receive it.
Event time is when something happened. Processing time is when the system handles it. A window groups events into time ranges. A watermark estimates how far event time has advanced for a stream.
Phone vote~Save the vote ID and event time. Verify the timestamp and voting rules before accepting the event.|Event stream~Buffer the records so a busy scoreboard can catch up. A retry may send the same ID twice.|Windowed count~Remove duplicate IDs within the retained history. Group votes by event minute and keep recent windows open.|Live score~Show provisional counts and define a final correction policy for records that arrive too late.
Vote cast 20:01:42 / Received 20:09:42 / Event window [20:01, 20:02)
The vote belongs to 20:01 if that window is still accepting updates. An arrival-time chart places it in 20:09. Each measures a different thing.
A payments team wants a dashboard within 30 seconds but final totals must include offline payments from last night. How would you satisfy both?
Publish a provisional live count. Reconcile against the complete payment ledger on a schedule. Write corrections by payment ID and display the time through which results are final.
Send the same payment twice, then send a late payment after the state expires. Final revenue should include each valid payment once.
What does increasing lateness tolerance cost?
More windows and recent keys may stay in memory or storage longer. Measure state size, delay and correction volume together.

ETL, ELT and warehouse boundaries
big
A clinic sends appointment records to Anu. Analysts need waiting times, but the file also contains patient names. The quickest raw upload would expose names to too many people.
Extract, transform and load are the three actions. ETL changes data before loading the target. ELT loads into a controlled area and transforms there. Decide where each field is allowed to travel.
Clinic export~List which fields the report actually requires. Waiting time needs two timestamps and a safe visit identifier.|Restricted processing~Remove names and free text before entering the analytics zone. Limit access to the original source.|Warehouse staging~Load the approved fields. Standardise time zones and isolate end times earlier than starts.|Reporting model~Group by clinic and hour. Apply the agreed privacy rules for small groups and restrict access.
Arrival 09:08 / Consultation 09:23 / Wait = 15 minutes / Report fields = clinic, hour, visit count, average wait
Removing identifiers before loading is an ETL step. Calculating summaries in the warehouse is an ELT step. Both can belong in one design.
A new analyst wants to debug an unusual wait time. How could you help without sharing the original appointment file?
Publish approved diagnostic fields such as time zone, source batch and a restricted lookup token. Let an authorised source owner investigate identifiable records through the approved process.
Inspect exports, exception messages and logs as well as the final table for fields that should stay restricted.
Why choose ELT for an analytics team?
It can reuse warehouse compute and makes transformations easy to rerun from approved source data. Account for storage, access controls and query cost.

Lake, warehouse and lakehouse
https://docs.databricks.com/aws/en/lakehouse/medallion
A bike company receives GPS files, repair photos and invoices. Ben’s manager wants one dashboard for repair cost per kilometre. Putting photos into a sales table is making queries painfully awkward.
A data lake stores files in many formats. A warehouse provides managed tables and analytical queries. A lakehouse adds table management to lake storage. Choose the simplest combination that supports your readers.
Raw inputs~Store large photos as files with controlled access. Capture the original GPS and invoice batches so you can replay them.|Clean records~Standardise distances, validate bike IDs and remove duplicate invoices. Keep file references for photos.|Business tables~Aggregate kilometres and costs separately by bike and month before joining them.|Dashboard~Divide totals using the same period. Show a missing result when distance is zero instead of inventing a rate.
Raw files → validated trips and repairs / Trips by bike and month + costs by bike and month / 600 in repairs ÷ 3,000 km = 0.20 per km
Raw, cleaned and business-ready layers are often called bronze, silver and gold. Each layer should solve a clear problem for the next user.
A team already uses a warehouse and receives one small CSV daily. Should they add a lakehouse?
First identify a concrete gap such as unsupported data formats or expensive reprocessing. A staged CSV, clean table and reporting view in the current system may meet every requirement.
Compare load time, cost, recovery steps and what a second engineer would have to maintain.
Does a lakehouse automatically guarantee accurate data?
Table transactions help with reliable writes. They cannot decide whether a distance was recorded in miles or kilometres. You still need business checks.

Change data capture and deletes
https://docs.aws.amazon.com/dms/latest/userguide/CHAP_Task.CDC.html
A concert sells out. Then ten people cancel. The ticket database shows ten openings but the reporting copy still says zero. Neha’s nightly import only looked for new rows.
Change data capture, or CDC, sends inserts, updates and deletes from a source to another system. A snapshot supplies the starting state. A change position tells you how far the reader has progressed.
Initial snapshot~Coordinate a consistent starting copy and log position using the source connector’s supported procedure.|Change log~Capture the key, operation and source order. Preserve deletion records even when there is no new row image.|Apply changes~Update each ticket only if the incoming change is newer. Keep enough version history to handle replays.|Reconcile~Compare active reservations with the source and alert if the reader falls behind log retention.
Ticket T7 · 100 INSERT booked / Ticket T7 · 104 DELETE / Ticket T7 · 100 INSERT replayed
T7 should stay cancelled. Remembering version 104 after deletion prevents an old insert from bringing it back.
The reader was offline longer than the source keeps its logs. Can it just resume from the oldest remaining record?
There may be a gap. Pause publication, rebuild a consistent snapshot and restart from a known boundary. Compare the copy against the source before switching readers.
Test a row that was deleted during the gap. A count of new inserts alone cannot prove the copy is right.
Why can an updated_at column miss changes?
Hard deletes leave no row to query. Tied timestamps, clock precision and late commits also require a deliberate overlap and deduplication strategy.

Queues, fan-out and backpressure
queue
A flash sale sends 6,000 orders in one minute. A packing service can process only 60 orders per second. Asha watches a line form in the system before it forms in the warehouse.
A queue holds work while consumers catch up. Backpressure means slowing or limiting incoming work when the next step cannot keep up. Separate subscriptions let independent services receive the same event.
Checkout~Accept an order only after it is safely recorded. Use a stable order ID for retries.|Order queue~100 orders arrive per second. The packing service handles 60, so the queue grows by 40 per second.|Packing workers~Share the work among workers. Confirm a message only after saving the result safely.|Operations view~Track the age of the oldest order. Add workers only if the downstream printer and database can keep up.
Arrival 100/s − service 60/s = backlog growth 40/s / After 60 seconds = 2,400 waiting / With no new arrivals = 40 seconds to drain
A queue absorbs the burst. It cannot solve a permanent capacity gap. If new orders continue at 60 per second, the old backlog stays the same size.
Both the packing team and the email team need every order. Should they read from one competing work queue?
Publish an order event to two subscriptions. Give each team its own queue and retry policy. Workers inside each team can share its work.
Pause the email service. Packing should continue, and email should later consume its own backlog without repacking orders.
What failure does a dead-letter queue address?
It isolates messages that repeatedly fail so other work can proceed. Assign an owner to inspect, fix and safely replay them.

Partitioning, sharding and hot keys
https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding
One creator goes viral and suddenly half of all likes belong to one account. Farah has twelve servers, but one is overloaded and eleven have time to spare.
Partitioning splits records into groups. Sharding places groups across separate stores. Choose a key that balances traffic while keeping the reads you care about affordable.
Like events~Measure traffic per creator, including peak values. Average load hides a celebrity account.|Routing key~Hashing the creator ID keeps one creator together. A hot creator still lands on one shard.|Split hot creators~For busy counters add a stable bucket based on the event ID. Spread writes across several buckets.|Read totals~Sum the creator’s buckets when reading or maintain a summary. Allow for the extra reads and ordering trade-off.
creator 77 → 12,000 likes/s / 8 balanced buckets → about 1,500 likes/s each / total likes = sum of eight counters
This is a sizing estimate. Check actual distribution and whether buckets land on different machines. A hash does not guarantee even traffic.
Would you split one bank account’s balance updates into independent counters the same way?
First establish required ordering and transaction guarantees. Independent updates could let two withdrawals spend the same money. Keep the authoritative balance behind a consistent transaction boundary.
Test two concurrent withdrawals against a balance that can cover only one. Verify the ledger and final balance agree.
How is date partitioning different from sharding?
A date partition can reduce how much a query reads inside one table. Sharding explicitly spreads data across separate stores and adds routing and operational work.

Retries and effectively-once results
retry
A payment reaches the bank, but the network drops before the app sees a reply. Ravi presses retry. The same payment must not leave his account twice.
A timeout means the caller does not know the outcome. An idempotent operation gives the same business result on a repeat. A stable request ID lets a service recognise the same intent.
Client request~Create a unique key for this payment intent. Reuse it for retries of the same amount and recipient.|Payment service~Reserve the key safely and verify the request contents. Reject key reuse for a different payment.|Bank call~Use the bank’s supported idempotency or status lookup. If the result is unknown, reconcile before issuing another charge.|Response~Save the final result durably. A later duplicate can receive the saved receipt.
Request P91 for 50 → bank commits → reply lost / Retry P91 for 50 → return saved result / New request P92 for 50 → a separate intent
Amount alone cannot identify duplicates. A real customer might make two valid payments of the same amount.
A report loader receives an HTTP 429 response and another request gets a permanent validation error. Which should it retry?
Respect the server’s retry delay for rate limits. Use bounded backoff with some randomness when needed. Route invalid rows for correction rather than repeatedly sending the same bad input.
Simulate a temporary failure followed by success and a permanent invalid row. Check the retry limit and the final number of written records.
Does exactly-once processing in a stream guarantee one external email?
Only if the external effect participates in a compatible guarantee. Otherwise use a durable sending record and a provider that can deduplicate the request, or reconcile ambiguous sends.

Observability and data lineage
https://learn.microsoft.com/en-us/azure/well-architected/operational-excellence/observability
All the jobs are green, but a weekly revenue chart suddenly falls by 40%. Tara discovers that the mobile app started sending totals in a new field. The parser quietly filled the old field with zeros.
Observability means collecting signals that help you understand system behaviour. Data lineage shows where a value came from and which downstream reports use it. Combine both to find the first bad step.
Source contract~Check expected fields, types, units and arrival times. Preserve a batch ID so you can trace a failure.|Parsing metrics~Track missing values and the share of zero amounts by client version. Whole-table averages may hide one bad app.|Model checks~Reconcile daily money totals against the payment source. Block publication when the difference is unexplained.|Dashboard lineage~Identify affected reports, display the last verified data and notify the owner. Reload corrected dates after validation.
Mobile file v4 → payment parser → daily sales → executive report / File count normal · zero prices jump from 1% to 41% / First unusual step = parser output
The job status reports whether code finished. The quality check reveals whether its output is usable.
Your daily table has the normal number of rows, but one region is missing. How can that happen?
Duplicates from a second region may have replaced the missing rows. Compare the expected region list, distinct keys, counts and totals by region. Trace the missing region back to its delivery.
Remove one region from a sample and duplicate another to preserve row count. The region check should fail.
What makes an alert useful?
Include impact, affected dates and datasets, the responsible team, a link to evidence and a safe first action.

Disaster recovery and replay
https://learn.microsoft.com/en-us/azure/well-architected/reliability/metrics
At 9 am a storage outage takes down a dispatch dashboard. Leena promises it will return in an hour. Her manager asks a different question. “How many orders might we lose?”
The recovery time objective, RTO, is how long you aim to take to restore the service. The recovery point objective, RPO, is how much recent data loss you can tolerate, measured in time.
Set targets~Agree with users on an RTO of 60 minutes and an RPO of 5 minutes. Record which service these apply to.|Protect data~Maintain recoverable copies and retained changes. Monitor how far the latest recoverable state trails production.|Restore and replay~Restore into an isolated environment. Reapply later changes in order and prevent repeated writes.|Verify service~Check orders and permissions before switching users over. Include verification in the recovery clock.
Incident 09:00 / Latest recoverable point 08:57 / Verified service restored 09:48
The recovery point gap is 3 minutes and restoration took 48 minutes. This drill meets both targets. The gap describes possible exposure, not a proven count of lost orders.
A team takes one backup every night and has no change log. Can it meet a 15-minute recovery point target all day?
No. Just before the next backup the gap can approach a day. Add more frequent recoverable points or continuous log capture and test restoration with a simulated failure.
Pick a random failure time. Measure the latest independently restorable record and the time until users can safely query again.
Why test a restore when the backup job is green?
A backup can exist but be unreadable, incomplete or too slow to restore. A drill measures the complete recovery path.

Design an end-to-end delivery platform
big
A delivery company wants a live map, a daily finance report and a way to explain missing orders. Kabir has a whiteboard and 25 minutes. Where should he start?
Separate the jobs people need done. A live map needs recent locations. Finance needs complete, traceable payments. They can share ingestion while using different storage and checks for each result.
Operational sources~Orders have stable IDs and payment versions. Courier devices send time-stamped location events. Limit who can read individual locations.|Ingestion~Capture order changes and buffer location events. Keep replayable inputs under an agreed retention policy and track reader lag.|Two processing paths~Update the map only with newer positions. Separately deduplicate payment changes and calculate daily totals in the warehouse.|Serve and monitor~Show map freshness, reconcile revenue to the ledger and define how to repair a missing hour without sending notifications twice.
20,000 couriers × 1 update every 10 seconds = 2,000 events/s / 2,000 × 500 bytes ≈ 1 MB/s before overhead / Live position target < 30 s · finance deadline 07:00
A constant 1 MB/s is about 86.4 GB per day before compression, replicas and metadata. Ask about peak traffic and actual active hours before choosing capacity.
Traffic triples during rain and one city goes offline for half an hour. Walk through the recovery.
Budget for 6,000 events per second plus replay traffic. Let devices buffer if supported. Display last update times and mark stale positions. Rate-limit replay and use event time to prevent old points replacing newer ones. Reconcile missed payments separately.
Inject an older location after a fresh one. The map must keep the fresh point. Replay an order twice and verify finance counts it once.
How would you close the interview?
Restate the latency and correctness goals, describe one failure drill, explain the costliest choice and say what you would simplify if traffic were ten times lower.
`)
