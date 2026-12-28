window.storiesWarehouse = {
  "Snowflake": [
    [
      "Riya has a refund call in five minutes. The customer paid 800 for order 42, but yesterday’s training database also has an order 42 for just 8. Which receipt should she open?",
      [
        "Support ticket 42",
        "SHOP database",
        "RAW schema",
        "ORDERS row 42"
      ],
      [
        "The ticket gives Riya a key. A key identifies a record inside the right collection, so 42 alone cannot tell her which database to use.",
        "SHOP contains the live store data. Starting the name here keeps a worksheet opened in TRAINING from silently reading practice orders.",
        "RAW holds the original deliveries. A reporting schema might combine a whole day into one row and lose individual order IDs.",
        "Inside ORDERS she filters by order_id. A single match worth 800 agrees with the receipt. Two matches would need investigation before issuing money."
      ],
      "The finance team sees 96 orders in a report. The raw table has 100. Find IDs that never reached the report.",
      "Compare like-for-like tables at one row per order for the same delivery. List missing keys before assuming four orders vanished.\n\nSELECT order_id FROM shop.raw.orders\nEXCEPT\nSELECT order_id FROM shop.mart.orders;",
      "Insert one test order only in raw. It should appear once in the difference and disappear when the reporting load catches up."
    ],
    [
      "At 9 am, Dev starts importing a million orders. His manager opens a dashboard at the same time and watches a loading wheel through the first slide of a sales meeting.",
      [
        "1 million rows",
        "Shared order table",
        "Two warehouses",
        "Live report"
      ],
      [
        "The import needs computing power to parse files and write rows. A long queue can form when reports share that same capacity.",
        "The order table stays in one place. Separate groups of computers can work with the same committed data without copying it twice.",
        "Dev sends imports to load_wh and dashboard requests to report_wh. A warehouse choice controls which group handles a query.",
        "Reports can read the last committed rows while a load runs. Isolation helps with waiting for compute, but it cannot make an unfinished import visible."
      ],
      "The dashboard still runs on load_wh after Dev changes his worksheet. Find out why.",
      "The worksheet and the dashboard use separate connections. Check the warehouse from the dashboard’s own connection and update its connection settings or initialization SQL.\n\nSELECT CURRENT_WAREHOUSE(), CURRENT_ROLE();",
      "Run a new dashboard query and locate it in query history. Its warehouse should be REPORT_WH and the import should still show LOAD_WH."
    ],
    [
      "Maya finds an empty practice warehouse running all weekend. Her interns use it for one ten-minute exercise each morning. She wants to stop the wasted hours before the next lab.",
      [
        "Morning exercise",
        "Last query ends",
        "120 idle seconds",
        "Compute pauses"
      ],
      [
        "The first exercise needs compute, so auto-resume starts the paused warehouse. A startup can add a short wait.",
        "After the last query finishes, the warehouse is still running. An unnoticed dashboard refreshing every minute could keep it awake.",
        "AUTO_SUSPEND is measured in seconds. A value of 120 leaves time for a student to correct a typo and try again.",
        "After about two idle minutes the warehouse can suspend. Stored tables remain available, and the next exercise can restart compute."
      ],
      "A lab runs a query every 90 seconds for an hour. Would a 60-second pause save money?",
      "Compare matched practice sessions with 60 and 120 seconds. Record starts, credits and response times. A 60-second setting may trigger repeated starts, each with a minimum charge. Choose the cheaper setting that still meets the lab’s wait-time goal.",
      "Check warehouse event history for actual stops and starts. Compare compute credits over complete sessions with the same number of exercises."
    ],
    [
      "Nisha receives a courier file before lunch. It has a header and 500 orders, but someone typed eight instead of 8 in the amount column. Finance needs all 500 before closing the books.",
      [
        "Courier CSV",
        "Incoming stage",
        "COPY checks types",
        "500 rows loaded"
      ],
      [
        "Counting lines gives 501 because the first line holds names. Nisha records an expected data count of 500.",
        "The stage points to the delivered file. Listing the exact path catches a second file accidentally left in yesterday’s folder.",
        "COPY skips the header and converts each amount to a number. With ABORT_STATEMENT, the invalid word stops this load.",
        "After the courier supplies a corrected file, Nisha loads it once and checks both the row count and the total against the delivery slip."
      ],
      "Find all bad rows in a new file before writing to the target.",
      "Use COPY validation against the same table layout and CSV settings as the load. Fix the reported rows at the source or isolate them for review.\n\nCOPY INTO raw_orders FROM @incoming/orders/today.csv\nFILE_FORMAT=(TYPE=CSV SKIP_HEADER=1)\nVALIDATION_MODE='RETURN_ALL_ERRORS';",
      "Try a file with two invalid amounts. The output should identify both bad records and the target row count should remain unchanged."
    ],
    [
      "Kabir gets a call from a warehouse picker at 10:12. The 10:05 order file is visible in cloud storage, yet the packing screen still shows zero orders. The team ships every 15 minutes.",
      [
        "10:05 CSV",
        "Storage notification",
        "Snowpipe load",
        "Packing queue"
      ],
      [
        "The file must arrive under the exact path the pipe watches. A file in orders_test can look right in a search but miss the orders prefix.",
        "A storage event tells the pipe about the file. Saving a file and delivering its notification are separate steps that can fail independently.",
        "Snowpipe runs the pipe’s COPY logic with managed compute. A format error can reject a file even after its event arrives.",
        "Kabir checks the loaded order IDs before refreshing the packing screen. A dashboard may also have its own refresh delay."
      ],
      "The stage has twelve files, but the table reflects eleven. How do you locate the missing delivery?",
      "Compare the twelve filenames with COPY_HISTORY for the target and relevant time range. Inspect errors for the missing file and check the pipe’s state and pending files.\n\nSELECT SYSTEM$PIPE_STATUS('ORDERS_PIPE');\n\nRepair the notification or file issue before replaying only the missing delivery.",
      "Reconcile each of the twelve filenames to its expected row count. Check that replay did not create repeated order IDs."
    ],
    [
      "Zoya sells a breakfast box for 180. Order 42 has tea and milk in one JSON receipt. After an analyst lists the items, the daily sales chart jumps to 360.",
      [
        "JSON receipt",
        "Array of 2 items",
        "Two item rows",
        "One sale of 180"
      ],
      [
        "The receipt has one order ID and one total. Those values belong to the whole box.",
        "The items field contains two values inside square brackets. An array can contain zero, one or many items.",
        "FLATTEN emits one row per item. Joining each item back to its receipt repeats the order ID and the 180 total twice.",
        "Count products on the expanded rows. Sum money from the original receipts, where order 42 contributes 180 exactly once."
      ],
      "A gift card order has an empty items array. Keep the order visible while counting its products.",
      "Use OUTER so an empty array keeps a row. Count the array index, which is absent on the empty placeholder. Assume one receipt per order.\n\nSELECT doc:id::INT AS id, COUNT(f.index) AS items\nFROM receipts, LATERAL FLATTEN(input => doc:items, outer => TRUE) f\nGROUP BY doc:id::INT;",
      "Use one receipt with two items and another with []. Expect both order IDs with counts 2 and 0. COUNT(*) would give the empty order a misleading 1."
    ],
    [
      "Vikram’s payment gateway sends two updates for order 42 in one delivery. The 10:00 message says pending and the 10:02 message says paid. Dispatch will hold the parcel if the older message wins.",
      [
        "Two payment events",
        "Rank within ID 42",
        "Keep 10:02 event",
        "Update to paid"
      ],
      [
        "Both events match the same order, so a direct merge has two competing values for one row.",
        "Group the ranking by order ID. Put the newest event first and use a trusted sequence number to settle equal timestamps.",
        "Keep rank one. The update set now contains a single decision for 42, even if the file listed pending last.",
        "MERGE finds 42 and sets the status to paid. A previously unseen ID would take the insert path."
      ],
      "An older pending file arrives after the paid update has already been saved. Prevent the status from moving backward.",
      "Store event_at and event_seq on the target too. After reducing the source to one row per ID, guard the matched update with a comparison against the saved version.\n\nWHEN MATCHED AND (s.event_at > t.event_at OR\n (s.event_at = t.event_at AND s.event_seq > t.event_seq))\nTHEN UPDATE SET status=s.status, event_at=s.event_at, event_seq=s.event_seq",
      "Apply paid at 10:02, pending at 10:00 and then paid again at 10:02. The final row should still be paid with one stored order."
    ],
    [
      "Leena’s shipping job and loyalty job both follow order changes. Shipping picks up 20 new orders at noon. Five minutes later the loyalty job sees zero, and 20 shoppers are missing points.",
      [
        "20 new orders",
        "Shared stream",
        "Shipping commits",
        "Loyalty sees 0"
      ],
      [
        "The table now contains 20 inserts after the stream’s saved position. Both teams expect those changes.",
        "An ordinary SELECT lets each team inspect the outstanding changes. The stream has only one saved position for both teams.",
        "Shipping uses the stream in a write that commits. That advances the shared position even if the loyalty job has never run.",
        "The loyalty job reads from the new position. Its empty result means no further changes are visible there, even though points are still owed."
      ],
      "Set up independent processing for tomorrow and repair today’s missing points.",
      "Create two streams before the next delivery. Give each job its own stream. Recover the missed twenty from the confirmed shipping list, joining to the points ledger so already credited orders are excluded.\n\nCREATE STREAM ship_changes ON TABLE orders;\nCREATE STREAM rewards_changes ON TABLE orders;",
      "Insert one test order after both streams exist. Commit the shipping write and confirm the rewards stream still exposes that new order until its own write commits."
    ],
    [
      "Adi creates a five-minute audit job at 2 pm and waits. At 2:20 the audit table is still empty, although order 71 changed twice. His team needs an explanation before the evening handover.",
      [
        "Order 71 changes",
        "Five-minute check",
        "Stream consumed",
        "Audit rows"
      ],
      [
        "A standard stream exposes the net row changes since its position. Two edits to the same row can collapse into one pair of old and new values.",
        "A new task starts suspended. After it is resumed, the schedule lets Snowflake check whether the stream may have data.",
        "A successful insert reads the stream changes and commits them to the audit table. An error can leave the changes waiting for another attempt.",
        "The audit table can show the old row as DELETE and the latest one as INSERT. This alone cannot prove every intermediate status."
      ],
      "The service desk needs every status transition, including two changes inside one minute. How should the pipeline change?",
      "Write an immutable event for each transition at the source with an event ID, order ID, event time and new status. Track inserts on that event table, then merge into an audit ledger by event ID to make retries safe.",
      "Move one order from pending to paid to shipped between two task runs. Confirm all three source events appear in order and remain three after a replay."
    ],
    [
      "Pooja’s café sold a 200 breakfast and a 300 lunch. The manager wants the screen to show 500 within about 15 minutes, but the team keeps asking which minute the refresh starts.",
      [
        "200 + 300 sales",
        "Daily SUM query",
        "Managed refresh",
        "500 on screen"
      ],
      [
        "Each order arrives with an order date and amount. Both need the same business date to count toward today.",
        "GROUP BY reduces the two orders to one daily total. A dynamic table stores that result for repeated reads.",
        "Target lag guides Snowflake’s refresh planning. It describes a freshness goal and leaves the exact start times to Snowflake.",
        "After a refresh includes both sales, the table shows 500. A separate screen cache could still display an earlier result."
      ],
      "The manager sees sales that are 45 minutes old. How do you find the delay?",
      "Compare the latest source load, the dynamic table’s last successful refresh and the screen’s last query. In refresh history, look for failed or slow runs and check refresh mode and warehouse resources. If the table is current, shorten the screen’s cache interval.",
      "Record when a test order lands, when its total changes in the dynamic table and when it appears on screen. Identify which interval consumes most of the 15-minute goal."
    ],
    [
      "Anu’s shop keeps four years of orders. Her May promotion report reads almost every storage unit just to total one month. The campaign team wants to run it hourly.",
      [
        "Four years of orders",
        "May date range",
        "Skip old partitions",
        "May total"
      ],
      [
        "Snowflake divides stored rows into micro-partitions and tracks details such as the date range in each one.",
        "The report asks for dates on or after May 1 and before June 1. This includes the final evening of May even when the field contains a time.",
        "A partition ending in April cannot qualify. A partition containing dates across several years might have to be scanned.",
        "Only matching rows contribute to the total. Compare partitions scanned with partitions available to see how much work was avoided."
      ],
      "Someone filtered on the month number alone. The report includes May from all four years. Fix the calculation and assess the scan.",
      "Use explicit boundaries on the date column so the year is included and the storage engine can compare the range with partition metadata.\n\nSELECT SUM(amount) FROM orders\nWHERE order_date >= DATE '2026-05-01'\n  AND order_date < DATE '2026-06-01';",
      "Include May 2025, May 31 2026 and June 1 2026 in a small test. Only May 31 should count. Then check the scan in Query Profile on full data."
    ],
    [
      "Sam times a sales query before a team demo. The first attempt takes 14 seconds and the second takes less than one. He almost announces a huge speedup, then remembers he changed nothing.",
      [
        "14-second query",
        "Saved result",
        "Same SQL again",
        "Fast response"
      ],
      [
        "The first calculation reads eligible order rows and adds their amounts. Snowflake can save the resulting total.",
        "This saved answer is separate from the data a warehouse keeps locally to speed up later reads.",
        "If the repeated query, input data and access meet reuse conditions, Snowflake can return the saved answer directly.",
        "The faster response tells Sam how a repeat request behaved. It offers little evidence about the cost of calculating a fresh answer."
      ],
      "Compare two versions of a join without rewarding the version that happens to run second.",
      "Turn off result reuse in the test session. Alternate A, B, B, A on the same warehouse and data several times. Inspect local cache use, bytes scanned, queue time and the middle execution time for each version. Restore the setting afterward.\n\nALTER SESSION SET USE_CACHED_RESULT = FALSE;",
      "First compare outputs in both directions and check row counts for duplicates. Repeat with the order reversed. A meaningful improvement should survive the reversal."
    ],
    [
      "Ishan’s 9 am dashboard feels slow to 100 branch managers. At 8 am the same chart opens in two seconds for one manager. Buying a bigger warehouse is on the agenda today.",
      [
        "100 dashboard opens",
        "Queue builds",
        "Extra clusters",
        "Shorter waits"
      ],
      [
        "Many people need results at the same time. Start by checking how long requests wait before they actually execute.",
        "A query that waits 40 seconds and executes in two has a different problem from a query that computes for 42 seconds.",
        "On supported editions, a multi-cluster warehouse can start additional clusters for concurrent queries. A maximum limits the number available.",
        "If queuing was the cause, more users can start work together. Measure the bill as well as the time saved."
      ],
      "A nightly aggregation runs alone and spends 25 minutes spilling data to remote storage. Should it get more clusters?",
      "Check for a join producing unexpected duplicates and remove unused columns before sorting or grouping. If the data still exceeds available memory, trial a larger warehouse for this job. Compare the same inputs at both sizes.",
      "Look for a drop in remote spill bytes and total execution time with equal totals. Multiply time by the applicable credit rate to compare cost per run."
    ],
    [
      "At 3:10 pm Neha finds that a script set 80 orders to zero at 3 pm. Six new orders arrived afterward. Restoring the whole old table could erase those six valid sales.",
      [
        "Before 3 pm",
        "Historical clone",
        "Compare 80 IDs",
        "Repair amounts"
      ],
      [
        "Find the bad query in history and confirm the table still retains the earlier version. A timestamp or statement ID identifies the point to inspect.",
        "A clone from before the mistake gives Neha an independent table for investigation. Initially it can share the old storage blocks.",
        "Join the clone to the live table on order ID and restrict the list to known affected rows. Review later intentional changes separately.",
        "Update only approved amounts. Leave new IDs and unrelated columns alone, then compare totals with the original records."
      ],
      "The team knows the bad SQL statement ID but cannot agree on the time zone. How can it inspect the right version?",
      "Use BEFORE with that query ID while history is available. Work in an approved recovery schema and replace the placeholder with the real ID.\n\nCREATE TABLE recovery.orders_before CLONE shop.raw.orders\nBEFORE (STATEMENT => '<query-id>');",
      "Check one affected order and one unaffected order in the clone. After the repair, confirm the six new orders still exist and their amounts did not change."
    ],
    [
      "Farah wants a summer intern to see daily sales by city. The orders table also stores 12,000 delivery addresses. A quick grant on the whole table would expose more than the assignment needs.",
      [
        "Raw order rows",
        "City totals view",
        "Reader role",
        "Intern dashboard"
      ],
      [
        "Only city, date and amount are required to answer the intern’s question. Street addresses stay in the restricted source.",
        "An approved view can group by city and day. Review whether very small groups could reveal an individual sale.",
        "The role needs permission to use the warehouse, database and schema plus SELECT on the approved view. Keep raw table permissions separate.",
        "The intern uses the reporting role and gets a compact table of daily totals. Other inherited roles can still grant extra access, so review those too."
      ],
      "A reader can query the view in a worksheet but the reporting tool receives an access error. Is the grant broken?",
      "Compare the identity and active role in each connection. The reporting tool may use a service account or a different default warehouse. Grant the minimum missing access to the intended role and set the connection to use it.\n\nSELECT CURRENT_USER(), CURRENT_ROLE(), CURRENT_WAREHOUSE();",
      "Under the intended reporting identity, query the approved view successfully. Verify a direct raw-table query is denied without printing any customer rows."
    ],
    [
      "Arjun’s Spark job reports 1,000 orders. Snowflake sees 980 in the same Iceberg table, and a teammate counting files gets 1,040. The returns team needs one number it can trust.",
      [
        "Data files",
        "Iceberg snapshot",
        "Catalog lookup",
        "Consistent count"
      ],
      [
        "Old and new files may coexist after a rewrite. Reading every file in a folder can count rows that the current table no longer uses.",
        "An Iceberg snapshot describes a table version. Its metadata tells a reader which files and deletions belong to that version.",
        "A catalog points readers to table metadata. A reader using an earlier snapshot might still be missing the newest 20 orders.",
        "Compare both engines against the same committed version and filters. The count should agree before anyone treats it as a returns baseline."
      ],
      "Two engines now agree on 1,000 rows, yet the revenue totals differ. What should you compare?",
      "Check currency units, decimal types, time zones, access policies and the exact date filter. Group both outputs by order date and currency, then compare IDs and amounts in the first mismatching group. Use the same snapshot throughout.",
      "Add one order near UTC midnight and one amount with fractional currency. Check that both engines put them in the same day and produce identical totals to the smallest currency unit."
    ]
  ],
  "dbt": [
    [
      "Tara prints the afternoon packing list and finds a 900 order still waiting for payment. The team almost ships it alongside a paid 600 order. She wants a list that only includes orders ready for packing.",
      [
        "Two raw orders",
        "paid_orders.sql",
        "Filter by status",
        "One paid order"
      ],
      [
        "The shop’s loader already put both orders into raw.orders. A new model can read those rows without changing the original delivery.",
        "Tara writes a SELECT in a named SQL file. The file name gives the model its usual name in dbt.",
        "The WHERE clause keeps rows whose payment status equals paid. The 900 pending order drops out of this result.",
        "Running the model creates a warehouse object for the packing team. Its single row shows the paid order worth 600."
      ],
      "The packing team also needs the customer ID and only wants orders still awaiting shipment.",
      "Add customer_id to the selected fields and check shipping status separately from payment status. Agree on the exact stored value for an unshipped parcel.\n\nselect order_id, customer_id, amount\nfrom raw.orders\nwhere status = 'paid' and shipping_status = 'waiting'",
      "Create three cases in development. Only paid and waiting should appear. Paid and shipped, and pending and waiting, should both stay out."
    ],
    [
      "Imran’s loader team moves orders from raw to landing on Friday. Fourteen reports still mention raw.orders. He wants the next move to require one small change.",
      [
        "Loader table",
        "Source named shop",
        "source() calls",
        "14 linked models"
      ],
      [
        "The loader owns the physical table and decides where deliveries land. dbt needs a reliable way to locate that existing input.",
        "The source declaration gives it a stable project name, shop, and records that its actual schema is now landing.",
        "Models use {{ source('shop', 'orders') }}. During compilation dbt resolves the warehouse name and records the dependency.",
        "All fourteen converted models now use the shared location. Any remaining fixed references still point at the old schema."
      ],
      "The loader also renames orders to orders_v2. Can consumers keep the old dbt source name?",
      "Set the table’s identifier in the source YAML. Keep the logical name unchanged and confirm the new table still contains the expected fields.\n\nsources:\n  - name: shop\n    schema: landing\n    tables:\n      - name: orders\n        identifier: orders_v2",
      "Compile a consuming model. Its SQL should reference landing.orders_v2. Compare the same delivery’s row count and order IDs with the previous feed."
    ],
    [
      "Sana’s Friday report says 40 orders were paid. The cashier counted 46. Six records arrived with extra spaces or capital letters, and every report writer has a different fix.",
      [
        "46 payment rows",
        "Trim spaces",
        "Lowercase status",
        "46 paid matches"
      ],
      [
        "The strings paid, PAID and a padded paid represent the same business status. A direct text comparison can miss some of them.",
        "TRIM removes the ordinary spaces around the label. It does not correct spelling mistakes inside it.",
        "LOWER converts the letters to one case. Apply these changes in staging so every report uses the same rule.",
        "The staging model keeps each order ID and normalizes its label. Counting paid rows now agrees with the cashier’s 46."
      ],
      "An upstream change sends empty labels and the new word settled. How should staging handle them?",
      "Convert empty strings to null. Ask the payments owner whether settled means paid before mapping it. Keep the original value available while investigating.\n\nselect order_id, status as raw_status,\n       nullif(lower(trim(status)), '') as status\nfrom {{ source('shop', 'orders') }}",
      "Test spaces alone, PAID and settled. Expect null, paid and settled respectively. A permitted-values check should flag the unexpected label for review."
    ],
    [
      "Rahul is calculating loyalty rewards for customer 7. She has two paid orders worth 200 and 300 plus a pending order worth 50. A bonus starts at 525, so one wrong filter changes the winner.",
      [
        "stg_orders",
        "Keep paid rows",
        "Group customer 7",
        "Sales of 500"
      ],
      [
        "The ref call points at the cleaned order model. The customer ID still appears once for each purchase.",
        "The paid condition removes the pending 50 before any addition takes place.",
        "GROUP BY puts the two rows for customer 7 together. SUM adds 200 and 300, giving 500.",
        "The result has one row per customer with paid purchases. Customer 7 falls below the 525 bonus threshold."
      ],
      "Marketing needs every registered customer on the list, even those with no paid orders.",
      "Start from the customers model and join the already grouped sales model. Replace missing totals with zero. Confirm each model has one row per customer.\n\nselect c.customer_id, coalesce(s.sales, 0) as sales\nfrom {{ ref('stg_customers') }} c\nleft join {{ ref('customer_sales') }} s\n  on c.customer_id = s.customer_id",
      "Use one buyer, one customer with only a pending order and one with no orders. Expect three rows with totals 500, 0 and 0."
    ],
    [
      "At Leela’s shop, 30 branch managers open the same expensive sales report every morning. The warehouse keeps recalculating yesterday’s totals even though the figures only change once overnight.",
      [
        "Overnight load",
        "Aggregate sales",
        "Save table once",
        "30 quick reads"
      ],
      [
        "Yesterday’s orders finish loading at 2 am. The team can wait until the source is checked before building the report.",
        "The customer aggregation reads many orders and produces a much smaller result. Computing it repeatedly adds up.",
        "A table stores that result after the build. Schedule its refresh after the overnight source checks pass.",
        "The managers query the saved rows. A correction at 9 am needs another build before the figures change."
      ],
      "Support wants the newest order status within minutes, and one tiny cleanup step is used by only that query. What would you choose?",
      "Try a view for the current-status model so reads use available source data. Mark the single-use cleanup model ephemeral if you do not need to query it separately. dbt will include that step in the consuming SQL.\n\n{{ config(materialized='view') }}",
      "Change a test order from pending to paid in the underlying source. Query the view again and verify the new status appears. Check the query duration at the expected load."
    ],
    [
      "Asha sees the code RTO on 37 delivery records. New support staff keep asking what it means. Her team needs one reviewed label, Return to origin, in every weekly report.",
      [
        "Status CSV",
        "dbt seed",
        "Join on code",
        "37 clear labels"
      ],
      [
        "The team creates a small file with columns status and label. One line reads RTO,Return to origin.",
        "dbt seed loads the file into a warehouse lookup table. A change to the wording can go through the same review as a model change.",
        "A left join on status attaches the description to every matching delivery. Duplicate codes in the lookup would multiply deliveries.",
        "All 37 records display the same wording. Unrecognized codes remain visible for the team to investigate."
      ],
      "A new delivery status appears before the CSV is updated. Keep those orders visible and find the missing code.",
      "Use a left join and select unmatched codes for review. Add the approved description to the CSV and run dbt seed again.\n\nselect distinct d.status\nfrom {{ ref('deliveries') }} d\nleft join {{ ref('status_labels') }} l on d.status=l.status\nwhere l.status is null",
      "Introduce a new code X1 on two deliveries. The review query should return X1 once. After adding its label, the review should be empty and the delivery count unchanged."
    ],
    [
      "Omar is about to send discount vouchers to five buyers. The export has IDs 10, 11, 11, 12 and a blank. One person could receive two vouchers and another may receive nothing.",
      [
        "Five export rows",
        "Check missing IDs",
        "Check repeated IDs",
        "Hold voucher send"
      ],
      [
        "Five rows alone cannot prove there are five distinct recipients. Omar first confirms this export should have one row per buyer.",
        "The not_null test finds the blank if it was loaded as SQL NULL. Empty text needs separate cleanup.",
        "The unique test catches ID 11 because it appears twice. It does not explain why that buyer was duplicated.",
        "Omar stops the send and traces the duplicate to a join. Fixing the join and missing ID is safer than dropping arbitrary rows."
      ],
      "A buyer can receive one voucher per campaign. Repeated buyer IDs across campaigns are valid. How do you test that rule?",
      "Write a singular test grouping by both fields. Keep separate missing-value checks for each key.\n\nselect campaign_id, buyer_id, count(*) as copies\nfrom {{ ref('vouchers') }}\ngroup by campaign_id, buyer_id\nhaving count(*) > 1",
      "Buyer 11 in campaigns A and B should pass. Add a second row for buyer 11 in A. Only the pair A and 11 should fail."
    ],
    [
      "Meera spots a paid order worth -20 in the sales export. Refunds already have their own table, so the daily report could subtract that money twice. She wants tomorrow’s build to catch the mistake.",
      [
        "Paid sales",
        "Find amount < 0",
        "Order worth -20",
        "Fail the check"
      ],
      [
        "The business rule applies to paid sales. A legitimate refund kept in a separate table follows a different rule.",
        "A SQL test asks for records that break the rule. Filtering to paid and amount below zero leaves the bad sale.",
        "Returning the ID and amount shows the team which source record needs investigation. A negative sign could have come from a faulty conversion.",
        "With default settings that row makes the test fail. Once the underlying error is corrected the query should return no rows."
      ],
      "Some paid orders now have a missing amount, and the negative check still passes. How can you catch both faults while allowing free samples?",
      "A comparison with NULL does not return true. Add an explicit missing-value condition. Keep zero valid for free samples.\n\nselect order_id, amount\nfrom {{ ref('stg_orders') }}\nwhere status='paid'\n  and (amount is null or amount < 0)",
      "Use paid amounts NULL, -20, 0 and 90 plus a pending order with NULL. Only the first two paid orders should be returned."
    ],
    [
      "A new teammate asks Diya to simplify a revenue query. Removing one line would quietly add a pending 50 to customer 7’s paid 200. Diya wants the mistake caught before the change reaches finance.",
      [
        "Two sample orders",
        "Run model logic",
        "Compare with 200",
        "Catch extra 50"
      ],
      [
        "Diya supplies two tiny rows for the model’s stg_orders input. Both share one customer ID so a missing filter is obvious.",
        "dbt evaluates the real model SQL against the sample input. No live customer records are needed in the example.",
        "The expected output contains one row for customer 7 with sales of 200. This is the business result Diya knows by hand.",
        "Without the filter the model returns 250. A failing comparison points straight to the extra pending order."
      ],
      "Someone changes SUM to SUM(DISTINCT amount) to remove duplicates. Why can the first unit test miss this?",
      "One paid order cannot reveal that two legitimate orders at the same price would collapse. Add two paid rows of 200 for customer 7 and give them separate order IDs if the model uses IDs. Keep the pending 50. Change expected sales to 400.",
      "The correct SUM returns 400. SUM(DISTINCT amount) returns 200 and must fail. Removing the payment filter should also fail with 450."
    ],
    [
      "At noon Jay sees a green sales dashboard and a very unhappy store manager. The newest delivery landed at 7 am. The dashboard refreshed ten minutes ago using five-hour-old orders.",
      [
        "7 am delivery",
        "Latest loaded_at",
        "Age of 5 hours",
        "Freshness error"
      ],
      [
        "The delivery timestamp records when the warehouse received each row. The order’s purchase time answers a different question.",
        "The freshness check looks up the most recent load timestamp in the source. A model rebuild cannot make that timestamp newer.",
        "At noon, the latest load is five hours old. That exceeds both the two-hour warning level and four-hour error level.",
        "The source check reports an error. Jay can alert the loader team and postpone publishing until the missing deliveries arrive."
      ],
      "At 12:05 one row arrives from a batch that should contain 800. Freshness looks fine. How do you detect the missing 799?",
      "Record the expected row count by delivery ID in a separate delivery log. Left join expected deliveries to actual rows and compare counts. Count a non-null row identifier so an entirely missing delivery counts as zero. Run the comparison after the delivery deadline.",
      "Try batches containing 0, 1 and 800 rows against an expectation of 800. The first two should fail for volume even if the single row has a recent timestamp."
    ],
    [
      "Chen sees a product listed for 1,599 dollars on a report. The actual price is 15.99 dollars. Three models each handle cents differently, and tomorrow’s catalog includes 800 products.",
      [
        "1599 cents",
        "Macro call",
        "SQL division",
        "15.99 dollars"
      ],
      [
        "The warehouse field stores whole cents. Confirm the unit before doing any arithmetic because some source fields already store dollars.",
        "The model passes the column name to a macro. Jinja uses that name when it creates SQL for the warehouse.",
        "The generated expression divides by 100.0 and rounds to two places. The database applies that expression to each product.",
        "The three models can now share the same conversion. Calling it twice on the same field would move the decimal point again."
      ],
      "A second payment provider stores thousandths of a dollar. Adapt the macro without breaking the cents models.",
      "Add a parameter with a default of 100. Pass 1000 explicitly for the second provider. Use reviewed constants and decide where rounding belongs before calculating totals.\n\n{% macro to_dollars(col, divisor=100) %}\n  round({{ col }} / {{ divisor }}, 2)\n{% endmacro %}",
      "Compile both calls and check their divisors. In a decimal-capable warehouse, 1599 divided by 100 and 15990 divided by 1000 should both give 15.99."
    ],
    [
      "Payment corrections arrive late at Nitin’s shop. On Friday the newest saved update is at noon, but a Thursday correction for order 81 just arrived. A strict newer-than-Friday filter would leave an unpaid parcel on hold.",
      [
        "Friday high point",
        "Look back 2 days",
        "Find order 81",
        "Merge correction"
      ],
      [
        "The model reads the largest saved updated_at timestamp. Friday noon is the latest point it has processed by that measure.",
        "Subtracting two days moves the starting point to Wednesday noon. Recent records are deliberately read again.",
        "Thursday’s corrected order now falls inside the window. A reliable source should provide one current version per ID before merging.",
        "The existing order 81 is updated. A genuinely new ID is inserted. A correction dated Tuesday could still slip past this window."
      ],
      "The warehouse now receives corrections ten days late. A full rebuild is expensive. How can you include them?",
      "Track a reliable arrival timestamp or ingestion sequence separately from business event time. Find IDs in newly arrived batches, then choose the newest valid business version for those IDs. Merge one winner per ID and save progress only after success.",
      "Deliver an old event today for an unchanged order and an even older event for an already corrected order. The first should be applied if newer than its saved version. The second must not undo the newer correction."
    ],
    [
      "Priya moved from Pune to Delhi in June. When Anil refreshes the customer table, her April order suddenly counts toward Delhi. The regional sales bonus now goes to the wrong team.",
      [
        "Pune in April",
        "June move",
        "Two history rows",
        "April stays Pune"
      ],
      [
        "The first snapshot captures the customer ID, city and the start of that version. The snapshot must already cover April to answer the question.",
        "A reliable update timestamp tells the next snapshot run that Priya’s customer record changed in June.",
        "The old Pune row gets an end time. A Delhi row starts at that boundary and remains current until another move.",
        "Match the order time to the period when each address applied. April falls in the Pune period even though the newest record says Delhi."
      ],
      "An order placed exactly at the move time matches both addresses. Fix the join so it belongs to one city.",
      "Include the start time and exclude the end time. In this example a null end means the current version.\n\nselect o.order_id, h.city\nfrom {{ ref('orders') }} o\njoin {{ ref('customer_history') }} h\n  on o.customer_id=h.customer_id\n and o.ordered_at >= h.dbt_valid_from\n and (o.ordered_at < h.dbt_valid_to or h.dbt_valid_to is null)",
      "Check three orders placed just before, exactly at and just after the move. Expect Pune, Delhi and Delhi, with one result row for each order."
    ],
    [
      "Luis has to reload a week of click events after a tracking fix. The giant query fails on Saturday’s malformed data and he loses hours of work. He wants a retry that leaves the other days alone.",
      [
        "7 days of clicks",
        "Daily boundaries",
        "Saturday fails",
        "Retry Saturday"
      ],
      [
        "Each click carries event_at. That clock places a click into the day when it happened, even if it was delivered later.",
        "A daily microbatch model breaks the week into seven date ranges. Setting event_time on upstream models helps dbt limit their reads too.",
        "The Saturday batch hits a bad record. Separate successful batches can keep their work, subject to the adapter and how the run was configured.",
        "Luis repairs the malformed data and runs just Saturday’s range. The end boundary should be Sunday midnight to avoid pulling in another day."
      ],
      "A tracking outage sends June 6 clicks after the normal lookback has passed. Reprocess that day on a supported microbatch model.",
      "Choose event-time boundaries in the model’s time zone. Restrict the run to the affected model and rebuild dependent totals afterward.\n\ndbt run --select clicks --event-time-start '2026-06-06' --event-time-end '2026-06-07'",
      "Compare June 6 counts and distinct click IDs to the corrected source. Confirm the last minute of June 5 and the first minute of June 7 remain unchanged."
    ],
    [
      "A developer renames sales to total_sales while cleaning up code. Rohan’s finance workbook still asks for sales and serves 46 stores. He wants the build to flag this before anyone opens the workbook.",
      [
        "Model SQL changes",
        "Expected columns",
        "Name mismatch",
        "Block the build"
      ],
      [
        "The calculation may still return the right amount. A workbook also relies on the exact output column names.",
        "The contract lists customer_id and sales with their expected types. It gives dbt a clear shape to check on a supported materialization.",
        "The query emits total_sales where the contract expects sales. That difference is enough to fail the check.",
        "Rohan can restore the original alias or plan a controlled migration. Separate data tests still need to verify the amounts."
      ],
      "Finance wants a numeric sales field but the website team needs a formatted currency label. How can both teams keep working?",
      "Leave the contracted numeric model unchanged. Create a separate presentation model referencing it and expose sales_label there, or format the number in the website. Avoid placing a currency symbol into the shared numeric column.",
      "Run the contracted model and confirm SUM(sales) still works. Check the website with a decimal amount, a zero and a negative adjustment to verify presentation."
    ],
    [
      "Kim changes one staging model in a project with 900 models. Building everything for every review takes an hour. Her change feeds a customer report and a rewards table, so testing only the edited file feels risky.",
      [
        "Production manifest",
        "Compare new code",
        "Select descendants",
        "Isolated CI build"
      ],
      [
        "The last successful production manifest records model definitions and links. Kim keeps that file outside the folder her new run overwrites.",
        "The state selector compares the current project with that saved description to identify relevant code changes.",
        "The plus sign after state:modified includes dependent models. A renamed staging field can break rewards several steps away.",
        "CI writes to a separate schema. Deferral can read established unselected parents from the saved environment when appropriate."
      ],
      "The CI job unexpectedly selects almost every model. How would you investigate before paying for the build?",
      "List the selection first. Compare the changed set with its descendants. Check whether the baseline is correct or a widely used macro or shared configuration changed.\n\ndbt ls --select state:modified --state ./prod_state\ndbt ls --select state:modified+ --state ./prod_state",
      "Test with a change to one isolated final report and then to a common staging model. Expect a small first set and a broader second set that includes known consumers."
    ]
  ],
  "Airflow": [
    [
      "It’s Anika’s first morning on the data team. Before trusting Airflow with the 8 am packing list, she wants one harmless task to print a message exactly once when she clicks Run.",
      [
        "Python DAG file",
        "Airflow reads it",
        "Manual trigger",
        "Greeting in log"
      ],
      [
        "Anika defines a DAG called shop_demo and gives it no automatic schedule. A DAG describes a plan for work.",
        "Airflow reads the file and registers the task when it sees greet() inside the DAG. The function body waits for execution.",
        "A manual trigger creates one run with its own identity. Airflow decides when a worker can start the task.",
        "The worker prints the greeting in the task log. Triggering again creates a separate run, so the team can compare attempts."
      ],
      "The message appears repeatedly in parser logs before anyone clicks Run. What went wrong?",
      "Move the print inside a decorated function. Call that task inside the DAG context so Airflow registers it. Keep file downloads and other side effects out of top-level code.\n\nwith DAG('hello_shop', schedule=None):\n    @task\n    def hello():\n        print('Ready for packing')\n    hello()",
      "Wait through normal DAG discovery. The business message should appear only in the task log after a manual run. Confirm the graph contains one task."
    ],
    [
      "Noor’s report must reach the stores before 9 am. Loading takes six minutes, checking rows takes four, checking money takes five and publishing takes two. Starting at 8:45 makes a fully sequential run too slow.",
      [
        "Load 6 min",
        "Two checks start",
        "Wait for both",
        "Publish 2 min"
      ],
      [
        "The six-minute load must finish first because both checks read its output. That takes Noor to 8:51.",
        "The two checks can run together on separate available slots. They inspect the same completed data and do not modify one another’s inputs.",
        "The row check finishes at 8:55. The money check takes until 8:56, so that later finish determines when publishing becomes eligible.",
        "Two more minutes gives an ideal finish of 8:58. This leaves only two minutes for queue and startup delays."
      ],
      "The row check now edits records before the money check reads them. Can the tasks still run together?",
      "Move the editing work into a separate clean task before the two read-only checks. Make both checks read the same saved version of the cleaned data.\n\nload >> clean >> [check_rows, check_total]\n[check_rows, check_total] >> publish",
      "Make clean fail in a test run. Neither check should start. On a successful run, confirm both checks use the same delivery ID and publish waits for both."
    ],
    [
      "Sunil sees seven tasks marked queued for 20 minutes. The previous load has finished and the workers on his dashboard look idle. The dispatch team is waiting for its labels.",
      [
        "Ready tasks",
        "Executor routes",
        "Worker listens",
        "Labels generated"
      ],
      [
        "The scheduler found the dependencies satisfied. Sunil checks task states to separate ready work from tasks still waiting for an earlier step.",
        "With a queue-based executor, tasks may be sent to a named queue. These seven were assigned to shipping.",
        "Workers can be healthy while listening only to the default queue. Sunil compares worker subscriptions with the intended task queue.",
        "Once an authorized worker listens to shipping, eligible tasks can start. A fresh task log confirms whether execution really began."
      ],
      "A task stays scheduled instead of queued while every upstream task is green. Where do you look?",
      "Check pool capacity, active task limits and scheduler health before restarting workers. A shared pool may be full even if one worker is idle. Look at the task’s required slots and compare them with the pool’s total and available slots.",
      "In a test pool with one slot, run two independent tasks that each need it. Only one should occupy the slot at a time. Observe the second advance after the first releases it."
    ],
    [
      "Aditi’s import counts 320 orders on one worker. The checking task runs on another machine and cannot find the first worker’s temporary file. She only needs the number to decide whether to continue.",
      [
        "Worker counts 320",
        "Task returns 320",
        "XCom handoff",
        "Check passes"
      ],
      [
        "The counting task opens the prepared input and computes a small integer. It can keep the actual order data in shared storage.",
        "Returning 320 from a TaskFlow function lets Airflow record a small result for that task instance.",
        "Passing the first task’s output into the second creates a dependency and a reference to the saved value. It works across workers.",
        "The check receives 320 during execution. If a later run returns zero, the same check can stop publication for that run."
      ],
      "The next task needs both a file location and the number of records. How can you avoid transferring the entire CSV through Airflow?",
      "Write the CSV to a unique shared location for this delivery. Return a small dictionary containing the path and count. Have the next task verify the file at that path.\n\nreturn {'path': 's3://shop/orders/batch-72.csv', 'rows': 320}",
      "Run the reader on another worker. It should locate the shared file and count 320 data records. A file with 319 rows should fail validation."
    ],
    [
      "At 12:07 am on May 5, Mira’s daily task finally starts. A filter based on today would pick seven minutes of orders and miss all of May 4. The shop reports in UTC.",
      [
        "May 4 starts",
        "May 5 midnight",
        "Worker at 00:07",
        "May 4 report"
      ],
      [
        "The data-interval timetable starts this window at midnight on May 4. The start is included in the report.",
        "The next midnight closes that day. An order exactly at May 5 midnight belongs to the next window.",
        "The seven-minute worker delay changes the actual start time of the task. It leaves the scheduled data window fixed.",
        "Use the run’s start and end boundaries to read May 4. The same boundaries also work if the job is retried hours later."
      ],
      "The store now wants reports based on midnight in India while the database stores UTC timestamps. Which records belong to May 4?",
      "Use the Asia/Kolkata business time zone to construct local midnight boundaries, then convert both to UTC. For May 4, 2026, the UTC range starts May 3 at 18:30 and ends May 4 at 18:30. Include the first instant and exclude the last.",
      "Test UTC records at May 3 18:29, May 3 18:30, May 4 18:29 and May 4 18:30. Exactly the two middle records should count."
    ],
    [
      "A tax rule was wrong for May 1 through May 3. Joel has already fixed the calculation, but the warehouse can handle only two daily rebuilds alongside live orders. He wants to preview the job first.",
      [
        "Three affected days",
        "Dry-run preview",
        "Two active runs",
        "Rechecked totals"
      ],
      [
        "Joel identifies the affected business dates and confirms how the DAG maps each scheduled run to a data interval.",
        "The dry run previews candidate dates. He also checks existing successful runs because reprocessing completed dates needs the appropriate backfill setting.",
        "A backfill limit of two active runs keeps the recovery work bounded. Individual tasks may still need a pool to protect the warehouse.",
        "Each run recomputes its own day. Joel reconciles daily taxes against corrected invoices before refreshing the monthly report."
      ],
      "A DAG was paused for 40 days. The shop only needs yesterday’s report and two missing historical dates. How do you avoid an accidental 40-day rebuild?",
      "Review existing queued runs and the timetable. Set catchup=False for future scheduling and handle any already queued work separately. For a completed-day timetable, confirm the newest interval is correct, then preview and launch targeted backfills for the two missing days.",
      "Inspect run intervals before releasing them. Verify the two historical dates and the intended recent day are present, with no unrelated dates or duplicate writes."
    ],
    [
      "Jules calls the courier API at 9 am and receives a temporary service error. The provider expects a fix within eight minutes. The company’s packing deadline is 9:20.",
      [
        "9:00 first failure",
        "9:05 retry",
        "9:10 retry",
        "Labels received"
      ],
      [
        "A temporary service error can clear on its own. Jules sets two retries, which allows three attempts including the original.",
        "If the first attempt fails immediately, a five-minute retry delay makes the next attempt eligible around 9:05. A queue could add time.",
        "Another quick failure allows a final attempt around 9:10. If requests hang instead, the timeouts can consume much more of the deadline.",
        "A successful response ends the retries. Jules checks label IDs before publishing because a timed-out call may already have created a label."
      ],
      "A task allows three ten-minute attempts and two five-minute waits. Will a 20-minute deadline always be safe?",
      "The attempts could consume 30 minutes and the waits another 10, before scheduling delays. For a tighter plan, try three four-minute attempts and two two-minute waits. That budgets 16 minutes for attempts and waits. Add API request timeouts and alert if the whole workflow runs late.",
      "Simulate fast errors and a stalled request in a test environment. Record elapsed time from the first start through final failure, including waiting for workers. Verify the alert fires before dispatch closes."
    ],
    [
      "After loading 400 orders, Leo’s worker stops before reporting success. The database has already saved the rows. When Airflow retries, an ordinary insert could turn the day’s order count into 800.",
      [
        "400 incoming orders",
        "Database commits",
        "Worker retries",
        "Still 400 orders"
      ],
      [
        "Each incoming row has a stable order ID. Leo verifies that the batch has one row per ID and that both attempts read the same input.",
        "The first write commits all 400 rows. A worker failure afterward means the database and task state can disagree.",
        "On retry, MERGE matches each saved ID and sets its amount to the same incoming value. No new ID is available to insert.",
        "The final count remains 400 and the amount sum agrees with the original batch. This is the practical meaning of an idempotent write."
      ],
      "The next step sends one confirmation email for each order. Why is a safe database merge still insufficient?",
      "Record an email request with a stable key such as order ID plus confirmation type in the same transaction as the order update. Let a separate sender process pending requests. Use the same idempotency key with a provider that supports it, and reconcile uncertain deliveries before retrying.",
      "In a sandbox, interrupt the sender after the provider accepts an email but before local confirmation. Retry with the same key. Verify one accepted message per order and a reconciled local record."
    ],
    [
      "At 6:01 am Fatima’s delivery folder already contains orders.csv. The file shows 300 rows, but the supplier promised 2,000 and is still uploading. An early start would hide 1,700 purchases.",
      [
        "Upload begins",
        "Wait for ready flag",
        "Validate 2,000 rows",
        "Start processing"
      ],
      [
        "A visible file name alone may not prove the producer finished the whole delivery. Fatima agrees on a completion signal with the supplier.",
        "The supplier writes a ready marker after all expected files are available. A rescheduling sensor can release its worker between checks.",
        "The marker points to a delivery with 2,000 expected rows. Fatima compares the actual count and delivery ID before passing the data on.",
        "Only the verified batch proceeds. A timeout alerts the team if the supplier misses the agreed delivery window."
      ],
      "Yesterday’s ready.flag still exists, so today’s sensor succeeds immediately. How can you stop this?",
      "Use a path that includes the intended business date and batch identifier. Build it from the scheduled interval or delivery metadata. Check that the marker describes the same files the loader will read.\n\norders/2026-05-04/batch-07/ready.flag",
      "Leave only the previous day’s flag in test storage. The sensor should keep waiting. Add today’s matching marker and confirm it checks today’s row count before loading."
    ],
    [
      "Holidays cause a strange problem for Kiran. The store correctly reports zero orders, the empty-day task succeeds, and the end-of-day summary still says skipped. Management expects a message every day.",
      [
        "0 orders reported",
        "Choose empty path",
        "Skip regular load",
        "Publish summary"
      ],
      [
        "A confirmed empty delivery is valid. Kiran verifies the file arrived so a missing delivery cannot be mistaken for a quiet holiday.",
        "The branch returns the record_empty task ID for zero orders. A positive count would select the load path.",
        "Airflow skips the unused load task. A default all-success rule on the summary would reject that skipped parent.",
        "The summary uses none_failed_min_one_success. One successful path plus a skipped path is enough, while any failed path still blocks it."
      ],
      "An unavailable row count comes through as None. Prevent it from being treated as a holiday.",
      "Check for missing or invalid counts before choosing the branch. Use an explicit failure for invalid input. Keep the existing summary rule so failures remain visible.\n\nif n is None or n < 0:\n    raise ValueError('Invalid row count')\nreturn 'load' if n > 0 else 'record_empty'",
      "Run with 0, 5, None and -1. Expect the empty path, the load path and two failures. Only the first two runs should publish a successful summary."
    ],
    [
      "Every morning Jia gets a different set of files from regional stores. Today north.csv and south.csv arrive. Tomorrow there may be twenty, and she wants a separate error log for each without editing the workflow.",
      [
        "Discover 2 files",
        "Expand at runtime",
        "North and south",
        "Separate task logs"
      ],
      [
        "The discovery task reads the completed delivery and returns two file names. Airflow learns the actual list during the run.",
        "Calling expand on the file argument asks Airflow to create one task instance for each item in the list.",
        "North and south can run independently when resources are free. Neither depends on the other file succeeding first.",
        "Each mapped instance gets its own log. Recording the path in that log makes a failed index easy to trace to a real delivery."
      ],
      "Discovery accidentally lists north.csv twice. How do you prevent duplicate loads and keep mapping predictable?",
      "Normalize complete object paths and versions first. If identical paths mean the same immutable file, return sorted(set(paths)) from discovery. Keep a ledger keyed by object identity as protection across retries and separate DAG runs.",
      "Feed north.csv, south.csv and north.csv into discovery. Expect two mapped instances. Also test two regions with the same base filename in different folders. Both distinct paths must survive."
    ],
    [
      "Pavel’s shop API allows four simultaneous requests. Five regional tasks start together every morning, and the last region gets an error. A second workflow uses the same account.",
      [
        "5 region requests",
        "4 shared slots",
        "One task waits",
        "All regions served"
      ],
      [
        "Each task makes one request at a time. Both workflows share the provider account, so both must respect the same overall limit.",
        "Pavel creates one pool with four slots. All tasks calling the provider use that pool, each requesting one slot.",
        "If four requests are active, the remaining eligible task waits for capacity. Another workflow may already be using some of those slots.",
        "As tasks finish, slots become available and more regions can start. This controls parallel work across the participating tasks."
      ],
      "A new task sends two requests at once inside a single task instance. How should the pool account for it?",
      "Assign the heavier task two slots and keep the single-request tasks at one. Verify the code cannot launch more than two concurrent requests internally. If the provider also limits requests per minute, apply a separate rate limiter.\n\n@task(pool='shop_api', pool_slots=2)\ndef fetch_pair():\n    return read_two_regions()",
      "Run one paired task and three individual tasks with a test API. The observed number of simultaneous calls should never exceed four, even across both workflows."
    ],
    [
      "Nora’s courier provider rotates its API password at 4 pm. Twelve workflows use the same account. She wants dispatch to continue without editing twelve Python files or exposing the new password in logs.",
      [
        "Connection ID",
        "Secrets backend",
        "Worker lookup",
        "Courier request"
      ],
      [
        "All twelve workflows refer to the approved connection name. The DAG source contains only that identifier.",
        "The administrator updates the value in the configured secrets backend. Confirm that the worker environment can access the intended entry.",
        "A task retrieves the connection at runtime. Reading just its host validates a setting, while an authenticated request also tests the credential.",
        "Nora runs one harmless service check before resuming the wider workload. She records the outcome and status code without logging credentials."
      ],
      "The UI connection looks correct but one worker still fails after rotation. How can you troubleshoot safely?",
      "Check which secrets backend and environment overrides the worker actually uses. Compare connection IDs, worker permissions, host and cache behavior. Refresh the stale deployment through the approved process. Never print the connection URI or raw environment.",
      "Run an authenticated read-only check from each worker environment. Confirm all reach the expected host, return success and leave no password or token in logs."
    ],
    [
      "Sanjay schedules a sales report for 7 am, but the cleaned orders sometimes arrive at 7:12. Yesterday the report missed 300 orders. He wants it to start when the data is ready.",
      [
        "300 orders saved",
        "Producer succeeds",
        "Asset event",
        "Report starts"
      ],
      [
        "The producer saves and validates the day’s 300 orders in shared storage. It must finish that work before declaring success.",
        "The successful task lists the orders asset as an outlet. Airflow uses that declaration to record an update.",
        "The event identifies the data resource. The order rows themselves remain in storage for the consumer to read.",
        "The consumer’s schedule uses the same asset. A late delivery can therefore start the report after arrival instead of using the old 7 am cutoff."
      ],
      "An orders update for Monday and a payments update for Sunday both arrive. How do you prevent a mismatched report?",
      "Schedule on both assets, then compare the business dates or partition identifiers from the delivery records before joining. Read the exact matching partitions. Hold publication and alert the owner when the dates differ, then rerun after the matching payment delivery arrives.",
      "Send Monday orders and Sunday payments in a test run. No Monday report should appear. Supply Monday payments and verify the saved report uses only Monday inputs."
    ],
    [
      "Yara launches 60 exports that each take 40 minutes on an external service. Her Airflow workers spend most of the morning waiting while a two-minute refund job sits in line.",
      [
        "60 export jobs",
        "Defer the wait",
        "Triggerer watches",
        "Workers resume"
      ],
      [
        "The export service performs the long computation. Airflow needs a job identifier and a reliable way to learn when each export completes.",
        "A provider operator that supports deferral can pause its task and release the worker slot. Other jobs can then use that capacity.",
        "The triggerer monitors completion events using the saved job details. Its health matters even when workers have plenty of free space.",
        "When an export is ready, Airflow schedules the task to resume. The worker retrieves or verifies the result before marking success."
      ],
      "Every external export is complete but 60 Airflow tasks remain deferred. What would you inspect first?",
      "Check the triggerer heartbeat, backlog and logs. Confirm the triggerer can reach the export endpoint and retrieve the right connection. Compare a known completed job ID against the event condition. Recover the waiting process before considering any new export requests.",
      "Complete one small test export and watch it move from deferred to resumed to success. Verify the original provider job ID stayed the same and no duplicate export was created."
    ],
    [
      "Marcos wakes up to a green workflow and an empty revenue dashboard. The store took 230 orders yesterday. A cleanup task deleted temporary files successfully even though the load had failed.",
      [
        "Load fails",
        "Report blocked",
        "Cleanup succeeds",
        "Run shows failure"
      ],
      [
        "Marcos opens the individual task logs and finds a failed load. The expected source count of 230 is evidence the empty result needs attention.",
        "The publishing path depends on a successful load and a sales check. It should remain blocked when either fails.",
        "Cleanup uses all_done so it can remove temporary files even after a failure. As the only final task it could hide the broken path.",
        "Keep the publishing task as a separate final task too. Its failed or upstream_failed state now keeps the whole run from looking successful."
      ],
      "The next load succeeds but writes only 229 of 230 orders. How do you catch partial success before publishing?",
      "Read the expected count from the approved delivery record. Compare it with the written count and the distinct order IDs for this delivery. Raise an error on any mismatch, keep the prior report available and investigate missing IDs.\n\nif loaded != expected or unique_ids != expected:\n    raise ValueError('Order reconciliation failed')",
      "Test 229 rows, then 230 rows containing one duplicate, then 230 valid unique orders. The first two must block publication even when cleanup succeeds. Only the third should publish."
    ]
  ]
};
