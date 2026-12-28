window.sfops=[
[
"Choose what to store and what to expose",
"A courier sends a daily delivery file. Your team needs ten minutes of scratch space, two days to retry failed jobs and several years of financial history. A partner needs to see only its own deliveries. Putting every copy in a permanent table makes recovery easy but expensive.",
["Session scratch","Shared retry table","Protected report"],
[
["Start with the cost of losing a row","A permanent table is the default. Keep the authoritative payment ledger here. Snowflake stores compressed data and bills for retained history as well as current data. Rewriting a large table daily can keep many old versions alive, even if the current row count stays flat."],
["Use temporary storage for one session","A normal temporary table belongs to the session that created it. A separate task or connection cannot read it. It costs storage while it exists. Give it a distinct name because a temporary table can hide a permanent table with the same name inside that session."],
["Share a rebuildable intermediate result","A transient table survives disconnects and other roles can access it with grants. Temporary and transient tables have at most one day of Time Travel and no Fail-safe. Choose transient only when you can reproduce the data from a trusted source."],
["Put a boundary around the report","An ordinary view saves a query and evaluates it when read. A secure view restricts access to its definition and limits optimizations that could expose hidden values. These protections can slow queries. Write an explicit filter and restrict base table access as well."]
],
`CREATE TRANSIENT TABLE retry_delivery (
  partner_id INTEGER, delivery_id INTEGER, fee NUMBER(12,2)
);
INSERT INTO retry_delivery VALUES (7,101,40),(8,102,60);
CREATE SECURE VIEW partner_7 AS
  SELECT delivery_id, fee FROM retry_delivery WHERE partner_id = 7;
SELECT * FROM partner_7;`,
"Only delivery 101 and fee 40 appear. The predicate chooses partner 7. SECURE adds privacy protections. Grant the partner access to the view and required containers, keeping the backing table private.",
"A shared login with access to every partner view can still see every partner. Test with the actual consumer role.",
"Two jobs open different sessions and need the same rebuildable intermediate table tomorrow. Which choice fits?",
["A session temporary table","A transient table with grants","An ordinary view over session scratch"],1,
"Transient data survives the first connection closing. Its short recovery window is acceptable only because you can rebuild it.",
"How would you reduce storage without weakening recovery?",
"Classify each copy by rebuild time and business impact. Keep original transactions permanent, make replayable working data transient and keep scratch tables local. Measure retained history after large rewrites before forecasting savings.",
[17,22,18,21]
],
[
"Recover an accidental delete without losing new orders",
"At 10:02 a cleanup job deleted every pending order. Sales continued until 10:30, when support called. Replacing the entire table with its 10:01 version would fix one incident and create another.",
["Find statement","Clone old state","Reconcile keys"],
[
["Locate the last good state","Find the offending query ID in Query History. Time Travel lets you read earlier data during the effective retention window. BEFORE (STATEMENT => ...) targets the moment before that statement. A timestamp can also work, but record its time zone and check concurrent changes."],
["Check the recovery window","Standard Edition allows up to one day of Time Travel for permanent tables. Enterprise and higher can allow up to 90 days. Inspect the actual table setting. Increasing retention after history has already expired cannot recreate the lost versions."],
["Clone before repairing","A zero-copy clone initially references existing storage. Changes on either side create independent versions, which can increase storage. A clone can also keep older partitions alive. Check permissions separately and restrict the recovery table to responders."],
["Know the last resort","After Time Travel ends, permanent table data has a seven-day Fail-safe period. Snowflake may be able to recover it on a best-effort basis. You cannot query this history yourself. UNDROP can help with an eligible dropped table during Time Travel, whereas a row deletion needs a different repair."]
],
`CREATE TABLE orders_review CLONE orders
  BEFORE (STATEMENT => '<delete-query-id>');

SELECT h.order_id, h.amount
FROM orders_review h
WHERE h.status = 'pending'
  AND NOT EXISTS (
    SELECT 1 FROM orders c WHERE c.order_id = h.order_id
  );`,
"Replace the placeholder with the actual delete ID. If the snapshot contains pending keys 11 and 12 and the current table contains 12 and 13, only 11 needs investigation. Key 13 remains untouched.",
"A missing key could have been legitimately cancelled later. Check downstream events before inserting any proposed repairs.",
"Which action preserves post-incident writes while you investigate?",
["Replace the live table immediately","Query Fail-safe directly","Clone the historical state separately"],2,
"The historical clone gives you stable evidence while the live table keeps receiving orders.",
"How do you know recovery succeeded?",
"Reconcile the candidate keys with the incident log and later valid changes. Apply approved repairs once, confirm uniqueness, compare daily totals and verify dependent reports before removing the recovery copy.",
[19,20,16]
],
[
"Plan a load that can finish before breakfast",
"Every night 80 stores send a combined 12 GB of compressed sales files. A dashboard must be ready by 06:00. Yesterday one store sent a huge file and the others sent thousands of fragments. The warehouse spent much of the night waiting.",
["Source contract","File layout","Load window"],
[
["Choose the delivery model","Use a scheduled bulk COPY when files arrive together and a deadline matters more than immediate visibility. Snowpipe handles arriving files continuously. Snowpipe Streaming accepts rows. Start with the maximum delay the business can tolerate and the format the source can actually deliver."],
["Agree on a contract","Define column order, text encoding, delimiters, quoting, timestamp zones, decimal precision and the difference between blank and missing. Agree how a producer signals that a batch is complete. A manifest listing expected files and counts makes a missing store visible."],
["Prepare parallel work","For bulk loading, start around 100–250 MB compressed per file and test with representative records. Many tiny objects increase setup work. One giant compressed file may limit parallel loading. Split on complete record boundaries so a quoted newline cannot break a sale in half."],
["Plan a retry boundary","Organize files under date and batch prefixes. Use unique, immutable names and keep originals until counts and totals reconcile. Separate late corrections from the initial delivery. Estimate throughput using the full path from source arrival to report publication."]
],
`WITH plan AS (
  SELECT 12000 AS compressed_mb, 200 AS target_mb,
         30 AS available_minutes
)
SELECT CEIL(compressed_mb / target_mb) AS file_count,
       compressed_mb / (available_minutes * 60) AS mb_per_second
FROM plan;`,
"Using decimal MB, plan for roughly 60 files and 6.67 MB per second for a 30-minute transfer and load window. If validation consumes ten minutes of that window, the remaining work needs 10 MB per second.",
"A file-count estimate cannot predict runtime. Benchmark the slowest store, compression method, network and warehouse together.",
"The manifest expects 80 stores. Only 79 appear, but every file loaded successfully. What happened?",
["Technical success with an incomplete business batch","A confirmed duplicate","A successful full delivery"],0,
"COPY can report success for every received file without knowing that a producer never delivered one.",
"How would you choose a warehouse size?",
"Replay a representative batch at several sizes under comparable conditions. Compare elapsed time, credits and failure rates. Choose the smallest configuration that meets the deadline with room for late files.",
[29,26,30,31]
],
[
"Stage a file and inspect it before loading",
"A supplier emails a sample CSV. Next week the full feed will arrive in Amazon S3. The third column contains addresses like “Pune, India”. You want one parsing rule that handles both locations and catches a shifted column early.",
["Local file or S3","Stage + file format","Preview fields"],
[
["Choose an internal stage","A stage identifies where files wait. The user stage @~ is convenient for private experiments. A table stage such as @%orders belongs to one table. A named internal stage can serve multiple tables and authorized users. Create one when another team must inspect the same files."],
["Move local files deliberately","Use PUT in a supporting client such as Snowflake CLI to upload a local file to an internal stage. LIST shows staged objects. Neither command inserts rows into a table. Verify filenames, prefixes and compression before loading."],
["Point to S3 instead of copying twice","An external stage stores a reference to a bucket path. A storage integration delegates access through a configured cloud identity. Its allowed locations and the AWS role permissions must cover the prefix. A bulk S3 load can read that stage directly with COPY INTO a table."],
["Save the parsing rule","CREATE FILE FORMAT captures how to interpret bytes. Specify CSV quoting, header treatment and null conventions. Header skipping applies to each file. Reuse a named format across stages when suppliers follow the same contract and version it when that contract changes."]
],
`CREATE FILE FORMAT supplier_csv TYPE = CSV
  SKIP_HEADER = 1 FIELD_OPTIONALLY_ENCLOSED_BY = '"';
CREATE STAGE supplier_stage
  URL = 's3://example-bucket/sales/'
  STORAGE_INTEGRATION = supplier_int
  FILE_FORMAT = (FORMAT_NAME = supplier_csv);
LIST @supplier_stage;
SELECT $1, $2, $3 FROM @supplier_stage LIMIT 5;`,
"Use a configured integration and authorized bucket. For a data line 7,Asha,\"Pune, India\" the third field contains the entire address. A named internal alternative uses CREATE STAGE without URL or STORAGE_INTEGRATION.",
"A successful LIST proves discovery. Read a sample too, since the cloud role can have list access but lack permission to read or decrypt an object.",
"Where should you fix an address being split at a quoted comma?",
["Warehouse size","File format quoting","Table retention"],1,
"The parser decides where a field ends before the table receives any values.",
"How would you move from a laptop sample to a production S3 feed?",
"Keep the tested format and change the location to a narrowly scoped external stage. Preview representative files and verify counts and data types before scheduling the bulk copy.",
[25,34,24,40,38]
],
[
"Load, reconcile and export a daily batch",
"The warehouse receives three sales files. One contains a malformed amount. Finance wants a clean export, operations wants to retry only the bad delivery, and nobody wants yesterday’s revenue counted twice.",
["Stage to table","Validate batch","Table to stage"],
[
["Read the direction of COPY","COPY INTO a table loads staged files using warehouse compute. COPY INTO a location unloads table or query results into files. Think about the destination first. A successful export does not prove the input batch was complete."],
["Separate parsing from transformation","A simple load can use VALIDATION_MODE = RETURN_ERRORS to inspect errors without inserting rows. A COPY using a transforming SELECT cannot use that mode. For complex rules, land raw text first and validate with separate SQL so rejected values remain available for investigation."],
["Make the failure policy explicit","ABORT_STATEMENT stops a failing bulk load. CONTINUE can accept valid records while rejecting bad ones. Record each file’s status, parsed rows, loaded rows and errors. Compare them with the producer manifest and decide when the batch is safe to publish."],
["Manage repeat deliveries","Snowflake keeps file load metadata for a limited period. An ordinary retry can skip previously loaded files, but renamed files and forced reloads can repeat business events. Track batch IDs and stable transaction keys. Use a new export path for each approved run."]
],
`COPY INTO sales_raw (sale_id, amount, source_file)
FROM (
  SELECT $1::NUMBER, $2::NUMBER(12,2), METADATA$FILENAME
  FROM @supplier_stage/batch_42/
)
ON_ERROR = ABORT_STATEMENT;

-- Run separately after reconciliation
COPY INTO @exports/run_42/
FROM (SELECT sale_id, amount FROM sales_raw
      WHERE source_file LIKE '%batch_42/%')
FILE_FORMAT = (TYPE = PARQUET);`,
"Assume a configured input stage, a named output stage and an existing target table. The first command casts fields and records lineage. After correcting the bad file, validate totals before exporting the approved rows. The export may produce several files.",
"A filename filter is illustrative. In production, match an exact batch manifest to prevent similarly named paths from leaking into the export.",
"Which check can you use with a transforming COPY?",
["Add RETURN_ERRORS to that same command","Assume invalid values become zero","Validate a separate raw load first"],2,
"A separate validation step works around the restriction and preserves the original data.",
"How would you retry safely?",
"Identify committed files and rejected records, replay only missing work, deduplicate on the business key and compare counts and sums to the original manifest before publishing a fresh output path.",
[27,37,35,28,36]
],
[
"Choose Snowpipe or Snowpipe Streaming",
"A retailer receives scanned receipts in S3 files and payment updates directly from an application. The receipt dashboard can wait for a file. The payment team wants events visible quickly and already has a replayable event log.",
["File or event","Pipe or channel","Landing table"],
[
["Understand a file pipe","CREATE PIPE saves a COPY definition for a target table and staged files. Snowpipe uses Snowflake-managed compute to load arriving files in small batches. A pipe has its own file history. Use separate paths for historical backfills and live delivery to avoid processing the same input twice."],
["Wire up cloud notifications","For a typical S3 setup, enable AUTO_INGEST and inspect SHOW PIPES for the notification channel. Configure matching object creation events on the bucket. The notification identifies a file. The stage and storage integration still need access to read its contents."],
["Follow a row through Streaming","Snowpipe Streaming lets a client send rows without first building staged files. In the high-performance architecture, a PIPE defines the ingestion path and named channels track write progress. Mapping each source partition to its own channel keeps ordering and recovery boundaries clear."],
["Plan for a disconnected producer","Record a source position as an offset token. After a restart, check the latest committed position for that channel and replay from the next source record. Coordinate this with source checkpoints. Ordering inside one channel gives no global ordering across channels."]
],
`CREATE PIPE receipts_pipe AUTO_INGEST = TRUE AS
  COPY INTO receipts FROM @supplier_stage/live/
  FILE_FORMAT = (FORMAT_NAME = supplier_csv);
SHOW PIPES LIKE 'RECEIPTS_PIPE';
SELECT SYSTEM$PIPE_STATUS('RECEIPTS_PIPE');`,
"This is the file path. Assume a matching receipts table and an existing S3 stage. After configuring bucket notifications, upload a new uniquely named test file. Check status, load history and the target record. Configure any older backlog separately.",
"Creating a pipe cannot configure the producer’s cloud permissions. If no rows arrive, check the exact path, event delivery, file access and parsing in that order.",
"The application already emits ordered rows per partition and cannot wait to create files. What fits?",
["Streaming with a channel per partition","A nightly bulk copy","A weekly unload"],0,
"Streaming can accept rows directly and track committed progress separately for each partition.",
"How do you handle duplicates after a retry?",
"For files, control paths and retain a batch ledger. For streaming, resume from committed offsets. In either case, use event IDs to detect a producer sending the same business event twice.",
[32,23,39,33]
],
[
"Turn table changes into a dependable task graph",
"An order table receives a new sale and a correction to an earlier sale. The dashboard needs both changes. Two teams want to process the feed independently, and finance wants the summary to refresh only after the changes are safely recorded.",
["Table changes","Capture task","Summary task"],
[
["Read a stream as a position","A standard stream tracks changes between an offset and the current table version. By default it begins at creation, so existing rows need a separate initial load if required. An update to an existing row can appear as a DELETE and INSERT pair with METADATA$ISUPDATE set to true."],
["Consume the change set deliberately","A plain SELECT inspects changes without moving the offset. A committed DML statement consuming the stream advances it. A rollback leaves the work available. Filtering a consuming statement can discard other changes from that interval. Give independent consumers separate streams."],
["Schedule the root task","A task runs SQL using a chosen warehouse or serverless compute. SYSTEM$STREAM_HAS_DATA can avoid unnecessary work, but it can return true for an empty change set. Make empty runs harmless and monitor stream staleness before old source versions expire."],
["Connect dependent tasks","A task graph uses AFTER to order child work. Keep the graph in one schema under a common owner and enable children before the root. A child failure does not roll back a completed parent. Persist the captured batch so an independent retry has something to read."]
],
`CREATE STREAM order_delta ON TABLE orders;
CREATE TASK capture_orders WAREHOUSE = etl_wh
  SCHEDULE = '5 MINUTE'
  WHEN SYSTEM$STREAM_HAS_DATA('ORDER_DELTA')
AS INSERT INTO order_log (id, amount, action_type)
   SELECT id, amount, METADATA$ACTION FROM order_delta;
CREATE TASK refresh_totals WAREHOUSE = etl_wh
  AFTER capture_orders AS CALL rebuild_totals();
ALTER TASK refresh_totals RESUME;
ALTER TASK capture_orders RESUME;`,
"Assume the table, log, warehouse, privileges and summary procedure exist. A correction from 40 to 55 on an existing row can give a delete of 40 and an insert of 55. The net revenue change is 15.",
"A standard stream reports net changes between offsets. Keep an immutable source event log if you need every intermediate edit.",
"The capture task commits, then the summary fails. Where should a retry read those changes?",
["The original stream offset automatically","The persisted order log","A newly created stream"],1,
"The committed parent advanced the offset. The log retains its output for the child.",
"How would you make the graph safe to retry?",
"Attach stable batch IDs to captured rows, update summaries once per batch and mark completion with the summary write. Monitor task history and alert on a growing backlog.",
[43,46,44,47,41]
]
]
