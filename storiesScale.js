window.storiesScale = {
  "Databricks": [
    [
      "At 8 a.m., Meera sees ₹1,200 on the breakfast sales board. The café took only ₹700. Yesterday the card reader sent the same ₹500 receipt twice, and the manager needs the right number before paying staff.",
      [
        "Card reader",
        "3 raw receipts",
        "2 unique payments",
        "₹700 on the board"
      ],
      [
        "The reader sends P1 for ₹500, a second copy of P1, then P2 for ₹200. The receipt ID stays the same on a retry.",
        "Bronze saves all three rows with the file name and arrival time. Meera can now show exactly what came in.",
        "Silver keeps one row per receipt ID. A second customer spending ₹500 would have a different ID and must still count.",
        "Gold adds ₹500 and ₹200 for that café and day. The breakfast board reads this small result."
      ],
      "The café opens another branch. Both tills issue receipt number 17 on the same day. How can you stop silver from dropping a real sale?",
      "Ask how long a till keeps its numbering unique. If numbering restarts each day per till, identify a sale by branch, till, business date and receipt number. Rank retries within those four columns by source revision and keep the latest. Add branch to the gold grouping.",
      "Load receipt 17 for ₹80 in branch A twice and receipt 17 for ₹90 in branch B once. Silver should hold two sales. Gold should show ₹80 and ₹90, or ₹170 together."
    ],
    [
      "Asha publishes seat prices for 200 bus routes just before summer bookings open. Her job crashes after writing 130 routes to storage. The booking desk needs to know whether passengers can see a mix of new and old fares.",
      [
        "200 fare updates",
        "130 files written",
        "No log commit",
        "Old fares visible"
      ],
      [
        "Asha plans one Delta write to replace the fare table. All 200 fares belong to a single release.",
        "The job creates files in storage. Seeing a new file in a folder does not prove a passenger can query its rows.",
        "The failure happens before the entry that makes the new files part of a table version. Delta readers still use the previous list of files.",
        "Customers keep seeing the last complete release. Asha reruns the full write and checks the committed version before announcing the sale."
      ],
      "A ticket job inserts one sale into a Delta table. The client loses its connection right after sending the write. Is it safe to run the same INSERT again?",
      "A connection error can happen after the commit. Look for the sale ID and inspect table history. For repeatable loads, give each sale a stable ID and use a single writer that inserts missing IDs only.\n\nMERGE INTO tickets t USING incoming s ON t.sale_id = s.sale_id\nWHEN NOT MATCHED THEN INSERT *;\n\nHere both tables have matching columns and incoming has one row per ID.",
      "Submit sale S9 twice through the same writer. SELECT count(*) FROM tickets WHERE sale_id = 'S9' should return 1."
    ],
    [
      "Ravi joins a grocery chain on the morning of its biggest sale. His manager shares a dashboard, but the chart returns an access error. He needs store totals without seeing the phone numbers in the raw orders.",
      [
        "Ravi signs in",
        "shop catalog",
        "gold schema",
        "Daily totals"
      ],
      [
        "Ravi checks which account and group the dashboard uses. A shared dashboard can run queries under a different identity.",
        "The group needs USE CATALOG on shop to reach objects inside it. This permission alone does not reveal sales rows.",
        "USE SCHEMA on shop.gold lets the group reach the reporting area. There is no need to open the raw schema.",
        "SELECT on shop.gold.daily_sales allows the totals query when the account can also use its SQL warehouse."
      ],
      "A contractor needs product names and prices for a week. The same table also holds secret supplier costs. How do you limit what the contractor sees?",
      "Have the data owner create a view with just the allowed columns. Give the contractor group access to the parent catalog and schema and SELECT on the view. Check other group memberships for broader inherited access. Set a reminder to revoke access at the end of the week.\n\nCREATE VIEW shop.gold.public_prices AS\nSELECT product_name, price FROM shop.internal.products;",
      "As a test member, read the view successfully. A direct query for supplier_cost from shop.internal.products must be denied."
    ],
    [
      "Every Friday, Noor rebuilds 90 days of parcel history while dispatchers watch a live map. Last week the map took 48 seconds to refresh. Dispatchers need it back under five seconds before the evening rush.",
      [
        "90 days of parcels",
        "Separate job compute",
        "Published totals",
        "Map SQL warehouse"
      ],
      [
        "Noor compares query history with the rebuild schedule. The map slows down when both jobs compete for the same machines.",
        "She moves the long rebuild to its own job compute. A test run measures both elapsed time and cost.",
        "The rebuild checks row counts and publishes a complete summary. Dispatchers can still read the last good summary while work runs.",
        "A SQL warehouse serves the map from the summary. Noor measures busy-hour refresh time again, using the same map filters."
      ],
      "Your SQL warehouse runs overnight for a report used only at 9 a.m. How would you cut waste while keeping the morning report fast?",
      "Check the query history for scheduled work or tools that keep the warehouse awake. Set an idle auto-stop time that fits the usage pattern. Measure startup time and schedule the real report early enough to finish by 9. Compare billed usage before and after.",
      "For five weekdays, record the first successful report time, idle hours and daily cost. Confirm all five reports finish by 9 a.m. and idle hours fall."
    ],
    [
      "A warehouse sends Leena one carton file every hour. At lunch she finds 24 files waiting because the night job stopped. She wants the backlog loaded once without first listing a year of files by hand.",
      [
        "Incoming JSON files",
        "Auto Loader",
        "Saved checkpoint",
        "Bronze cartons"
      ],
      [
        "Each delivery has a new file name. Leena keeps metadata folders outside the incoming folder so they cannot be mistaken for deliveries.",
        "The cloudFiles reader discovers the available JSON files. AvailableNow lets the job work through the backlog in one or more batches and stop.",
        "A dedicated checkpoint records the stream’s progress. Reusing the same location lets the next scheduled run continue from that point.",
        "The Delta table receives carton records. A new file containing yesterday’s carton ID is still new to the reader, so silver checks IDs too."
      ],
      "Your team starts a second stream for returned cartons. Can it use the checkpoint for dispatched cartons to save space?",
      "Give the second stream its own input folder, schema state and checkpoint. The checkpoint belongs to one query and remembers its source progress. Keep both checkpoints in durable storage outside folders subject to automatic deletion.\n\nreturns_root = \"/Volumes/shop/raw/returns\"\ncheckpoint = returns_root + \"/progress\"\nschema_path = returns_root + \"/schema\"",
      "Add two dispatch files and one returns file. Run both jobs twice. Each table should contain only its own records, and the second run should add zero rows."
    ],
    [
      "At midnight, a delivery partner adds gate_code to every parcel record. Zoya needs the morning delivery count even if the new field has not been reviewed. The operations team also needs a list of affected files.",
      [
        "New gate_code field",
        "Known fields parsed",
        "Rescued JSON",
        "Review queue"
      ],
      [
        "The old schema expects parcel_id and postcode. The new file also contains gate_code, which may include leading zeros.",
        "In rescue mode, Auto Loader continues parsing the expected fields using the existing schema.",
        "The added value lands in _rescued_data. Zoya keeps the input file name as a separate column so she can trace each exception.",
        "A query counts rescued rows by file. The team reviews gate_code as text, approves the change and backfills from stored data."
      ],
      "The field weight_kg changes from a number to the text “3 kg” in one file. A report quietly shows lighter parcels. How could you catch this?",
      "Keep the original payload. Count rows where the required numeric field is missing or the rescued column contains data. Separate affected records before computing an average. After confirming units, parse the text and retain unrecognized formats for review.\n\nSELECT file_name, count(*) AS suspect\nFROM parcels WHERE weight_kg IS NULL OR _rescued_data IS NOT NULL\nGROUP BY file_name;",
      "Load one numeric 3, one “3 kg” and one “unknown”. The clean average after repair should be 3 kg across two rows, with one unresolved record."
    ],
    [
      "At a sneaker shop, Dev sees shoe 18 jump back from ₹900 to ₹1,100 during a sale. The sale feed delivered revision 7 before revision 6. The checkout price must stay at the latest approved value.",
      [
        "Price revisions",
        "Latest per shoe",
        "Match shoe ID",
        "Keep revision 7"
      ],
      [
        "The incoming batch contains shoe 18 at ₹1,100 in revision 6 and ₹900 in revision 7. Arrival time gives the wrong order.",
        "Dev ranks rows within each shoe ID by source revision, highest first. Only one incoming row should update a target row.",
        "MERGE finds the existing shoe. It changes the price only if the incoming revision is higher. Missing shoes are inserted.",
        "Replaying revision 6 or 7 now leaves the price at ₹900. A real change in revision 8 can still update the shoe."
      ],
      "How would you handle two rows that claim revision 8 for the same shoe but disagree on price?",
      "Check for conflicts before ranking. Do not let file arrival order decide a customer price. Hold the whole affected shoe back until the source explains the conflict. Process clean shoes separately.\n\nSELECT shoe_id, revision FROM feed\nGROUP BY shoe_id, revision\nHAVING count(DISTINCT price) > 1;\n\nValidate missing prices separately because count ignores nulls.",
      "Supply revision 8 with ₹800 and ₹850 for shoe 18 and a valid update for shoe 19. The first stays at ₹900 and generates an alert. The second updates."
    ],
    [
      "After an afternoon deployment, Isha sees only 620 of yesterday’s 800 lunch orders. A manager wants to restore the whole table. Isha first needs to find the missing IDs without erasing 30 new orders from today.",
      [
        "Current orders",
        "History log",
        "Older snapshot",
        "180 missing IDs"
      ],
      [
        "Isha filters both versions to yesterday’s business date. Comparing all dates together would mix the missing orders with today’s new ones.",
        "DESCRIBE HISTORY identifies a write at 2 p.m. and the version just before it. She records both versions for review.",
        "A query using VERSION AS OF reads the earlier snapshot while its log and files still exist. It does not change the live table.",
        "A left anti join on order ID returns the 180 rows present only in the earlier snapshot. Isha checks whether any were intentionally removed before repairing them."
      ],
      "An update doubled the amounts of 12 existing orders. An anti join finds no missing IDs. How can you identify the changed values?",
      "Join on a stable ID and compare the old and new amounts. Use null-safe equality so that a change to or from a missing amount is visible. Confirm the version number in history first.\n\nWITH old AS (SELECT * FROM orders VERSION AS OF 12)\nSELECT o.id, o.amount AS before, n.amount AS after\nFROM old o JOIN orders n ON o.id = n.id\nWHERE NOT (o.amount <=> n.amount);",
      "Change order 7 from 50 to 100 and order 8 from 20 to NULL. Both IDs must appear. A new order without an older row should stay out of this comparison."
    ],
    [
      "Each night, Ben copies 4 million bookstore prices to a search service. Yesterday only 30 books changed. He wants the search result for a ₹250 book to show its new ₹200 price within minutes.",
      [
        "Price edit",
        "Delta change feed",
        "Choose new values",
        "Search index"
      ],
      [
        "Book B5 changes from ₹250 to ₹200. Its book ID stays stable, which gives the search service a reliable key.",
        "With a change feed enabled, the update can produce two rows in the same commit. One shows the previous price and one shows the new price.",
        "Ben sends the update_postimage for B5. Inserts create entries and deletes remove them. Sending the old image too could put ₹250 back.",
        "The service stores ₹200 under B5. Ben records the completed commit version only after the service confirms the write."
      ],
      "A holiday outage lasts longer than the change feed retention window. The last saved version is gone. How do you rebuild a correct index?",
      "Choose an available table version V and build a fresh index from its snapshot. Capture later changes from V + 1 before those expire. Apply changes in order, including deletions, until caught up. Compare the new index against the table at a common version before switching readers.",
      "While the rebuild runs, add B6, change B5 and delete B4. At the comparison version, B6 must exist, B5 must show its latest price and B4 must be absent."
    ],
    [
      "Priya’s payroll feed has 1,000 entries, including two without an employee ID. Paying the wrong person would be costly. She needs the audit team to see the rejected records before payroll is released.",
      [
        "1,000 pay rows",
        "Check employee ID",
        "2 bad records",
        "Hold payroll"
      ],
      [
        "Bronze retains every source row and a batch ID. This gives the team all the input needed to investigate a failed run.",
        "Priya checks that employee IDs are present. A separate lookup should also confirm that each ID belongs to an employee.",
        "An independent review query finds the two missing IDs in bronze. The payroll pipeline uses a fail rule so this batch cannot silently lose two salaries.",
        "The release task waits for a successful update. After the source corrects the two rows, Priya reruns the affected batch and reconciles total pay."
      ],
      "For website clicks, a few missing page names are acceptable. How can you keep the useful rows and still measure data quality?",
      "Create a streaming table in a Lakeflow pipeline and add a drop rule. Track its violation count in the pipeline metrics. Keep the raw click records for investigation.\n\nCREATE OR REFRESH STREAMING TABLE named_clicks (\n  CONSTRAINT has_page EXPECT (page IS NOT NULL AND trim(page) <> '')\n  ON VIOLATION DROP ROW\n) AS SELECT * FROM STREAM(raw_clicks);",
      "Load 100 clicks with two null pages and one page containing only spaces. Expect 97 clean rows and three failed checks."
    ],
    [
      "Arun moved from Kochi to Chennai in June. In July, analyst Sara sees his April purchases credited to Chennai. She needs the city he lived in when each sale happened.",
      [
        "Customer edits",
        "Order by change time",
        "City history",
        "Sale-time city"
      ],
      [
        "The source sends Kochi effective March 1 and Chennai effective June 1 for customer 9. Both changes may arrive on the same night.",
        "Sara uses the business effective timestamp as the sequence value, after checking that each change has a unique position for that customer.",
        "AUTO CDC with type 2 history creates two validity periods. The first ends exactly when the second begins.",
        "An April sale falls in the Kochi period. A July sale falls in the Chennai period. A current-address lookup alone would give Chennai twice."
      ],
      "An order arrives exactly at midnight on June 1, when the customer moves. How should a query avoid matching both cities?",
      "Make the start inclusive and the end exclusive. In this example the history boundaries and order time are timestamps in the same time zone. A null end marks the open period.\n\nSELECT o.id, h.city FROM orders o JOIN customer_history h\nON o.customer_id = h.customer_id\nAND o.sale_time >= h.__START_AT\nAND (o.sale_time < h.__END_AT OR h.__END_AT IS NULL);",
      "Use one sale just before midnight and another exactly at midnight. Each ID should appear once. The first city is Kochi and the second is Chennai."
    ],
    [
      "At 6 a.m., Mia learns that the customer file is late while all 12 sales files are ready. The finance team opens its report at 7. She wants to finish every safe step while waiting for the missing input.",
      [
        "Sales and customers",
        "Independent checks",
        "Join after success",
        "Finance report"
      ],
      [
        "Mia gives the two loads separate tasks and the same business date. The sales load runs as soon as its files arrive.",
        "Each load has its own validation task. The customer check verifies the expected delivery date so yesterday’s file cannot pass.",
        "The report depends on both successful checks. If customers fail, Mia can repair the affected tasks without repeating the completed sales load.",
        "After totals match the input, the job publishes the report and records the date. Finance can see whether the numbers are fresh."
      ],
      "A backfill for last Tuesday starts while today’s run is active. Both currently write to a table called temp_sales. What might go wrong?",
      "One run can replace the other run’s intermediate rows. Pass a business date and run ID to each task. Isolate staging data by run ID and publish only the intended date. Prevent overlapping writers for the same date or coordinate their commits.",
      "Launch two runs with 12 rows for Tuesday and 20 for today. Check 12 and 20 in the final date groups. Rerun Tuesday and confirm today remains at 20."
    ],
    [
      "Luca’s store manager waits 35 seconds for a report about one branch. The table holds sales for 800 branches. Query history shows that even this narrow report reads almost every file.",
      [
        "Store filter",
        "File statistics",
        "Skip other stores",
        "Fewer bytes read"
      ],
      [
        "The query asks for store 17. In a randomly mixed file, the smallest store number might be 1 and the largest 800. That range cannot rule out 17.",
        "Delta tracks statistics for eligible columns in each file. Better grouping can produce a file containing stores 50 through 60.",
        "When the query asks for 17, Spark can skip a file whose range starts at 50. Automatic clustering can choose useful keys based on repeated queries.",
        "Luca checks the actual files and bytes read after maintenance. A table may remain unchanged if the predicted gain is too small."
      ],
      "After a switch to automatic clustering, yesterday’s query looks faster. How can you tell whether caching caused the change?",
      "Run a representative set of filters using comparable compute and equivalent data. Exclude result-cache hits and record files scanned, bytes read and execution time. Repeat for several stores and compare against an unclustered copy. Include maintenance cost in the decision.",
      "If both layouts read 8 GB but one run returns from the cache, the test is inconclusive. If repeated uncached scans fall from 8 GB to 600 MB, investigate the measured savings across the full workload."
    ],
    [
      "Every minute, Pablo’s app writes a tiny file of bicycle rentals. After one week, over 10,000 files hold just a few gigabytes. The dashboard spends more time opening files than adding rental fees.",
      [
        "Minute batches",
        "10,080 small files",
        "File compaction",
        "Cheaper scans"
      ],
      [
        "One file each minute means 60 per hour and 1,440 per day. Even small files take time to discover and open.",
        "After seven days there are 10,080 files if no maintenance runs. Pablo checks file counts and sizes before changing compute.",
        "OPTIMIZE can pack small files into larger ones without changing the logical rows. Predictive optimization can schedule this on eligible managed tables.",
        "Pablo compares scan time, files read and maintenance charges. He also considers writing larger batches if the dashboard can tolerate a delay."
      ],
      "A colleague suggests running VACUUM immediately after every write to make the current table scan fewer files. What would you change?",
      "Inspect the active file layout first. Use compaction for many small active files. VACUUM removes old unreferenced files after a retention period. Pick that period with recovery, streaming delays and long readers in mind. Avoid shortening it just to improve a dashboard.",
      "Compare DESCRIBE DETAIL rentals before and after compaction. Look for fewer active files, the same row count and the same total fees. Check that required historical queries still work."
    ]
  ],
  "PySpark": [
    [
      "A courier hands Neha a list of three parcels. One postcode begins with 0, which disappeared in yesterday’s spreadsheet. Neha needs to preserve the full address before labels print.",
      [
        "3 parcel records",
        "Choose column types",
        "Spark DataFrame",
        "Print labels"
      ],
      [
        "Each parcel has an ID, postcode and weight in grams. The first postcode is 02108.",
        "Neha uses a string for the postcode because every character matters. Weight is a whole number that can be added.",
        "Spark builds the table using the declared column names and types. An explicit schema helps catch a weight sent as incompatible text.",
        "Neha checks the postcode and column types before sending the rows to the printer. The first label still says 02108."
      ],
      "Build a two-row table of station codes and passenger counts. Preserve code 007 and calculate the total number of passengers.",
      "Use text for station codes and a long integer for counts. Run this in a Spark session named spark.\n\nstations = spark.createDataFrame(\n    [(\"007\", 35), (\"012\", 45)],\n    \"station string, passengers long\")\nstations.printSchema()\nstations.show()\nstations.groupBy().sum(\"passengers\").show()",
      "Look for 007 and 012 with their zeros intact. The computed total should be 80."
    ],
    [
      "A cinema gives ₹30 off tickets costing at least ₹200. Salim tests tickets worth ₹199, ₹200 and ₹260. Missing the exact boundary would upset customers at the counter.",
      [
        "3 ticket prices",
        "Keep price ≥ 200",
        "Subtract ₹30",
        "₹170 and ₹230"
      ],
      [
        "Salim starts with original prices so finance can still check the discount.",
        "The condition includes equality. The ₹199 ticket leaves this list of eligible tickets, and ₹200 stays.",
        "A new column subtracts ₹30 from each eligible price. The old price stays available for comparison.",
        "The two discounted values are ₹170 and ₹230. This filtered table is useful for reporting redemptions."
      ],
      "The cashier needs all tickets on screen, including those without the discount. How can you retain every row?",
      "Keep the input table and calculate the discount with a condition. Validate missing prices separately.\n\nfrom pyspark.sql import functions as F\nprice = F.col(\"price\")\nresult = tickets.withColumn(\n    \"pay\", F.when(price >= 200, price - 30).otherwise(price))\nresult.orderBy(\"price\").show()",
      "Run the original three prices. The payable amounts should be ₹199, ₹170 and ₹230 in original price order."
    ],
    [
      "Jules filters a month of train logs in less than a second. He thinks the work is done until a preview takes 40 seconds. He needs to explain the difference before his team promises instant reports.",
      [
        "Train logs",
        "Build a filter plan",
        "Request a result",
        "Workers read rows"
      ],
      [
        "The logs live in shared storage. The driver builds the instructions and assigns work to executors.",
        "Creating a filtered DataFrame mainly describes the calculation. Spark can combine this filter with other steps before reading rows.",
        "A call such as count asks for a real answer. Spark chooses a plan and starts tasks as needed.",
        "Workers scan relevant input and return partial counts. Only the final number needs to reach the driver."
      ],
      "A notebook crashes while listing every late train with collect(). The analyst only wants the five worst delays. What should change?",
      "Sort and limit the result in Spark before bringing rows into the notebook. Include a stable tie breaker. Ranking may still require scanning the source.\n\nfrom pyspark.sql import functions as F\n(late.select(\"train_id\", \"delay_min\")\n    .orderBy(F.desc(\"delay_min\"), \"train_id\")\n    .limit(5).show())",
      "Use six delays of 2, 6, 11, 17, 19 and 30 minutes. The display should begin at 30 and end at 6, with five records."
    ],
    [
      "A hospital tracks time from arrival to the first checkup. Tina finds waits of 10 minutes, 20 minutes and one empty field. Treating the empty record as zero would make the service look faster.",
      [
        "3 patient visits",
        "2 recorded waits",
        "30 known minutes",
        "15 min average"
      ],
      [
        "The last patient is still waiting. Their final wait is unknown, while a real zero would mean immediate service.",
        "Counting the wait column gives two recorded values. Counting all rows gives three visits.",
        "Spark adds the known values to get 30. The missing value contributes neither time nor a completed visit to the average.",
        "Tina reports 15 minutes across two completed waits and one open visit. Filling with zero would have reported 10 minutes."
      ],
      "Live temperature sensors can report a real zero. Show the average and the number of missing samples together.",
      "Count all samples and subtract the number with a recorded temperature. Keep the mean empty when every value is missing.\n\nfrom pyspark.sql import functions as F\nsamples.agg(\n    F.avg(\"temp\").alias(\"mean_temp\"),\n    (F.count(\"*\") - F.count(\"temp\")).alias(\"missing\")\n).show()",
      "For 0, 10 and null, the average should be 5 with one missing sample. For two nulls, expect a null average and two missing samples."
    ],
    [
      "Two book stalls compete for a weekend prize. Maya sees three sales at the station stall and one at the park. The prize goes to the highest revenue, so a simple row count could pick the wrong winner.",
      [
        "4 book sales",
        "Group by stall",
        "Add each group",
        "Park wins ₹350"
      ],
      [
        "The station sells books for ₹50, ₹100 and ₹150. The park sells a set for ₹350.",
        "Maya groups by stall ID. A stall name could be spelled differently across receipts.",
        "Spark can add partial amounts on each worker and move matching keys together. The station total reaches ₹300.",
        "The park wins with ₹350 from one sale. Showing the count as a second measure explains why the result surprised the team."
      ],
      "The contest restarts each day. Produce one row per stall per date and order winners first within each date.",
      "Include both fields in the grouping. Break equal revenue ties by stall ID for a stable display.\n\nfrom pyspark.sql import functions as F\n(sales.groupBy(\"day\", \"stall_id\")\n    .agg(F.sum(\"amount\").alias(\"revenue\"))\n    .orderBy(\"day\", F.desc(\"revenue\"), \"stall_id\").show())",
      "Give stall A sales of 50 and 20 on Saturday and 100 on Sunday. Expect two A rows worth 70 and 100. Total revenue across groups must equal the input total."
    ],
    [
      "A school bus app shows a blank route for pupil 53. Amrita has 500 pupil records and a directory of 12 routes. The driver needs a list of everyone missing a valid route before 3 p.m.",
      [
        "500 pupils",
        "12 route IDs",
        "Left anti join",
        "Unmatched pupils"
      ],
      [
        "Pupil 53 has route R13. The directory contains R1 through R12.",
        "Amrita checks that both route columns use the same format. A trailing space could cause a false missing match.",
        "A left anti join keeps each pupil whose route ID has no equal value in the directory. A missing ID also stays for investigation.",
        "Pupil 53 appears in the exception list. The school can correct the assignment before printing the route sheets."
      ],
      "The bus roster has 504 rows after a left join even though there are 500 pupils. How do you locate the cause?",
      "Count rows per route on the directory side. A key with two rows repeats each matching pupil. Resolve conflicting routes using the current effective date or the full route key, such as school plus route.\n\nroutes.groupBy(\"route_id\").count().filter(\"count > 1\").show()",
      "Duplicate a route assigned to four pupils. Reproduce 504 rows, correct the directory, then confirm 500 rows and 500 distinct pupil IDs."
    ],
    [
      "Rohan must award one game voucher per city to the player with the highest score. Two players in Pune both scored 90. The rules say the lower player ID wins a tie.",
      [
        "Player scores",
        "Group by city",
        "Score then ID",
        "1 winner per city"
      ],
      [
        "Pune has player 8 with 90 and player 3 with 90. Delhi has player 2 with 75.",
        "A window partitions the rows by city. Delhi therefore has its own competition even though 75 is below 90.",
        "Inside Pune, descending score places both 90s first. Ascending player ID then puts player 3 before player 8.",
        "Row number 1 selects players 3 and 2. The original rows can still be shown with their positions."
      ],
      "The organizer changes the prize to include everyone in the top two distinct score levels per city. How does your code change?",
      "Use dense_rank with score as the only ranking field so tied scores share a place. Keep levels 1 and 2.\n\nfrom pyspark.sql import Window, functions as F\nw = Window.partitionBy(\"city\").orderBy(F.desc(\"score\"))\n(players.withColumn(\"place\", F.dense_rank().over(w))\n    .filter(\"place <= 2\").show())",
      "For scores 90, 90, 85 and 70, the places are 1, 1, 2 and 3. Three people receive a prize."
    ],
    [
      "Each weather station sends 40 readings per row, but Anil needs only rainfall for Monday. His old CSV job reads a week of wide files. He wants to stop paying to read values the chart never displays.",
      [
        "Weather rows",
        "Folders by date",
        "Rainfall column",
        "Monday total"
      ],
      [
        "Each row carries a date, station ID and readings such as wind, heat and rainfall. The chart asks for one day.",
        "Writing Parquet with date folders lets Spark ignore other dates when the filter matches the partition column.",
        "Parquet keeps columns separately inside each file. The reader can skip unrelated measurements such as wind.",
        "Spark adds the Monday rainfall values. Anil checks the physical plan and the number of bytes read to verify the change."
      ],
      "A daily job reads one region and only needs parcel weight. How would you check whether Spark skips extra folders and columns?",
      "Read the root of a Parquet dataset partitioned by region. Filter the folder key directly and select only the required measurement.\n\nq = (spark.read.parquet(\"parcel_daily\")\n    .filter(\"region = 'west'\").select(\"weight\"))\nq.explain(\"formatted\")\nq.groupBy().sum(\"weight\").show()",
      "Inspect PartitionFilters for west and ReadSchema for weight. Put a heavy parcel in east and verify that it changes neither the west total nor the selected folders."
    ],
    [
      "After filtering a month of traffic logs, Laila is left with 200 small Spark partitions and just 80 MB of data. Her next step writes a folder full of tiny files. The team wants a few useful files instead.",
      [
        "200 partitions",
        "80 MB remain",
        "Coalesce to 4",
        "Larger output files"
      ],
      [
        "The original scan needed many tasks, but most rows disappear after a rare-error filter.",
        "Laila checks the remaining sizes. They are spread fairly evenly, so a full reshuffle may waste work.",
        "Coalesce lets four tasks take groups of existing partitions. With an even split each handles roughly 20 MB before compression.",
        "She checks actual file sizes after writing. Empty partitions, folder keys and writer settings can change the final file count."
      ],
      "One remaining partition holds 75 MB while all others together hold only 5 MB. How would you spread the writing work?",
      "Use repartition to shuffle rows across tasks when the imbalance matters. Do not use a single constant as the partition key. Measure the extra shuffle cost against the improvement.\n\nbalanced = errors.repartition(4)\nbalanced.write.parquet(\"errors_balanced_trial\")",
      "Compare task durations and file sizes for both approaches. All 80 MB of logical data should be represented, with the same row count and fewer extreme task times if the shuffle helped."
    ],
    [
      "Nikhil needs to add country names to 70 million airport scans. His lookup contains only 240 codes. Sending millions of scans across machines just to match those codes would delay the arrival board.",
      [
        "70 million scans",
        "240 country codes",
        "Local code lookup",
        "Named countries"
      ],
      [
        "Each large scan row has a country code. The large table already sits across many worker machines.",
        "Nikhil selects just the code and country name, confirms one row per code and checks the small table’s size.",
        "A broadcast sends a copy of the lookup to workers. Each worker can find the name for its own rows without moving the large table for this join.",
        "A left join keeps scans with unknown codes. Nikhil counts missing names and checks that the output still has 70 million rows."
      ],
      "Another team adds large map polygons to the country lookup. A forced broadcast now runs out of memory. How would you fix it?",
      "Select the few fields you actually use before joining. Remove the hint while checking the plan. If the reduced table still cannot fit safely on each executor, let Spark use a distributed join.\n\nlookup = countries.select(\"code\", \"name\")\nq = scans.join(lookup, \"code\", \"left\")\nq.explain(\"formatted\")",
      "Inspect the scan schema for the absence of polygon data. Compare peak executor memory and check that a code missing from the lookup survives with a null country name."
    ],
    [
      "Fatima cleans a million call records twice every morning. The first report counts calls and the second reports minutes by city. Both spend six minutes parsing the same raw strings.",
      [
        "Raw call strings",
        "Clean once",
        "Store clean rows",
        "2 reports reuse data"
      ],
      [
        "Both reports need the same valid calls, city and duration. Fatima removes unused text fields before storing anything.",
        "The cleaning plan parses duration and drops malformed input. Calling cache marks the result for reuse.",
        "The first full count computes the clean rows and fills the cache where resources allow. A later action can reuse stored pieces.",
        "The city report totals minutes from those rows. Fatima calls unpersist when both reports finish, freeing space for other work."
      ],
      "A notebook calls cache, immediately calls unpersist, then runs two actions. Why is the second action still slow?",
      "The rows were never materialized while caching was enabled. Keep the cache through both actions and release it afterward, even if an action fails.\n\nclean = prepared.cache()\ntry:\n    print(clean.count())\n    clean.groupBy(\"city\").sum(\"minutes\").show()\nfinally:\n    clean.unpersist()",
      "Look for an in-memory scan in the second action’s plan and check storage usage during the job. Compare total time for both reports against the uncached run."
    ],
    [
      "During a festival, 80% of delivery orders come from one city. Jia watches 99 join tasks finish while one runs for another 20 minutes. Renting more machines has barely helped.",
      [
        "Orders by city",
        "1 very busy key",
        "Inspect task sizes",
        "Split skewed work"
      ],
      [
        "The city key Pune repeats across most of the order rows. A city-based shuffle can send those rows to the same place.",
        "One task reads far more shuffle data than the others. Jia compares the largest task with the median to verify the uneven split.",
        "She checks the executed join plan and whether adaptive execution is enabled. A slow task with normal input size may instead point to a machine problem.",
        "For an eligible skewed join, AQE can split large work into smaller tasks. A tiny city lookup might also be safe to broadcast. Jia compares both measured plans."
      ],
      "The busiest join key turns out to be the text UNKNOWN. It represents customers whose ID has yet to arrive. Should you join all of them to one another?",
      "Check what UNKNOWN means on both sides. If those IDs have no real match, route them to a separate review output and join only valid IDs. This prevents a huge false match between unrelated people.\n\nvalid = events.filter(\"customer_id IS NOT NULL AND customer_id <> 'UNKNOWN'\")\nreview = events.filter(\"customer_id IS NULL OR customer_id = 'UNKNOWN'\")",
      "Use 100 unknown events and 10 unknown customer rows. The review table should have 100 events. No 1,000-row cross-match should enter the customer report."
    ],
    [
      "A stadium kiosk sells popcorn at 8.03 p.m. but loses Wi-Fi until 8.09. Ken’s five-minute sales chart has already moved on. He wants the sale counted in the correct five-minute period.",
      [
        "Sale at 20:03",
        "Arrives at 20:09",
        "20:00–20:05 window",
        "Updated total"
      ],
      [
        "The kiosk records the purchase time on the receipt. The upload time only says when the system received it.",
        "If the latest observed event is 20:09, a ten-minute watermark can be around 19:59. Spark can still retain totals for the sale’s window.",
        "Grouping by purchase time places the sale in the interval starting at 20:00 and ending just before 20:05.",
        "A ₹50 sale changes a running total from ₹400 to ₹450. In append mode Spark waits until the watermark passes the window before emitting the final total."
      ],
      "An evening stream goes quiet after 22:02. The last five-minute window still has no final row an hour later. What happened?",
      "The watermark depends on incoming event times. Waiting for the wall clock alone may leave the last window open. If people need a live estimate, expose an updating result through a compatible sink and label it provisional. Use a scheduled reconciliation against saved events for a final close.",
      "Start with events at 22:01 and 22:02. Then send a later event at 22:20 and let pending batches finish. With a ten-minute delay, check that the 22:00–22:05 window becomes eligible for final output."
    ],
    [
      "During a tunnel ride, Tara taps Pay once. Her phone sends two copies of payment P8, three minutes apart. The live revenue board should show one ₹90 fare while keeping memory use under control.",
      [
        "2 copies of P8",
        "Track event time",
        "Remember payment ID",
        "1 fare of ₹90"
      ],
      [
        "The two copies have different event timestamps but the same stable payment ID. Using both as a unique key would keep both copies.",
        "A 30-minute watermark allows enough time for the usual three-minute spread. Tara chooses the delay from observed retries.",
        "Spark remembers seen payment IDs for a limited period. The second P8 is recognized while its state is still present.",
        "The board adds ₹90 once. Older keys can eventually leave memory, so a separate durable payment record protects the financial total."
      ],
      "Two different merchants both number their first payment 1. How do you keep both real payments while removing each merchant’s retries?",
      "Use a key that represents the payment across the whole service. Validate that both parts are present, then use both fields for deduplication.\n\nunique = (events.filter(\"merchant IS NOT NULL AND payment_id IS NOT NULL\")\n    .withWatermark(\"event_time\", \"30 minutes\")\n    .dropDuplicatesWithinWatermark([\"merchant\", \"payment_id\"]))",
      "Send A/1 twice and B/1 twice with timestamps within four minutes and no late arrivals. Expect two records. Replay much later to verify the final store also protects against stale repeats."
    ],
    [
      "Dana changes a discount rule before a midnight release. The new code says price greater than ₹500, but the banner says ₹500 and above. A tiny test can catch this before thousands of orders arrive.",
      [
        "₹499, ₹500, ₹501",
        "Apply discount",
        "Expected payments",
        "Check boundary"
      ],
      [
        "Dana includes a value just below the threshold, one exactly at it and one above. These three rows isolate the important behavior.",
        "The buggy rule subtracts ₹50 only for ₹501. The ₹500 row incorrectly stays at ₹500.",
        "Dana writes the correct outputs by hand as ₹499, ₹450 and ₹451. Copying the production calculation into the expected answer could repeat the bug.",
        "The comparison points to the ₹500 case. She changes the rule to include equality and reruns the test before release."
      ],
      "A change to a shop summary accidentally drops shops with zero sales. Create a test that would catch this even if the output order changes.",
      "Keep a zero-valued shop in the input. Compare the complete output DataFrame to a hand-written expected result. This example assumes summarize is the function being tested.\n\nfrom pyspark.testing.utils import assertDataFrameEqual\nschema = \"shop string, sales long\"\nsource = spark.createDataFrame([(\"A\", 4), (\"B\", 0), (\"A\", 3)], schema)\nexpected = spark.createDataFrame([(\"B\", 0), (\"A\", 7)], schema)\nassertDataFrameEqual(summarize(source), expected)",
      "Return rows A and B in either order and the test should pass. Temporarily remove B or add a duplicate A and confirm the comparison fails."
    ]
  ],
  "Kafka": [
    [
      "When Dina buys seat C7, the ticket app needs to send a receipt and update the cinema’s occupancy board. The receipt service is offline for maintenance. The team still needs to sell the seat and count it correctly.",
      [
        "Seat C7 sold",
        "Ticket producer",
        "Sales topic",
        "2 independent apps"
      ],
      [
        "The booking system confirms sale S91 for seat C7. It creates an event containing the show, seat and sale ID.",
        "The producer sends the event to a Kafka topic. The sale ID helps downstream services recognize a repeat.",
        "Brokers retain the record according to the topic settings. The booking team plans enough retention to cover a receipt service outage.",
        "The board reads the event immediately. A separate receipt group can resume from its saved position later, while the event is still available."
      ],
      "The app writes the sale to its database, then crashes before publishing the event. How can you avoid silently losing that notification?",
      "Use an outbox table. In one database transaction, save the sale and a pending event with a unique event ID. A separate publisher retries pending events and marks them sent after confirmation. A retry can publish a duplicate, so consumers also track which event IDs they have handled.",
      "Stop the publisher after the database commit. Restart it and confirm S91 reaches both services. Repeat the same event and verify that only one receipt is issued."
    ],
    [
      "Imran starts a local Kafka lab for a parcel company. He has one broker and one test parcel, BOX7. A production example asks for three copies, so his first attempt to create a topic fails.",
      [
        "1 local broker",
        "Create parcels topic",
        "Send BOX7",
        "Read test event"
      ],
      [
        "Replicas of one partition need separate brokers. A single broker can host several partitions but only one replica of each.",
        "Imran chooses one replica for his disposable local topic. A single broker failure could lose the only copy.",
        "He starts the console producer and enters a one-line JSON event for BOX7. Each input line becomes a record with the default console settings.",
        "A fresh console consumer reads the topic from the beginning. Seeing BOX7 confirms the full local path works."
      ],
      "Create a separate practice topic for returned parcels with two partitions on the same local broker. How do you verify its setup?",
      "Run these commands from the Kafka directory on a Unix shell with a local broker already running.\n\nbin/kafka-topics.sh --bootstrap-server localhost:9092 \\\n  --create --topic returns_lab --partitions 2 --replication-factor 1\nbin/kafka-topics.sh --bootstrap-server localhost:9092 \\\n  --describe --topic returns_lab",
      "Check for partition IDs 0 and 1. Each must have a leader and one replica. Two partitions on that one broker still leave no spare copy."
    ],
    [
      "Asha receives a support message saying “Please inspect offset 15.” The orders topic has six partitions. She needs the exact payment event before issuing a refund.",
      [
        "Support ticket",
        "Topic and partition",
        "Offset 15",
        "Verify payment ID"
      ],
      [
        "Offset 15 could exist in all six partitions. Asha asks for the topic and partition from the failed worker’s log.",
        "The log shows orders, partition 4. She uses a diagnostic reader so the shipping group keeps its saved position.",
        "Starting at offset 15 reads that record if it still exists. Compaction can leave gaps, so Asha checks the returned offset.",
        "She compares the payment ID in the record with the ticket. An offset identifies a log location, while the payment ID identifies the business action."
      ],
      "Inspect one retained record starting at offset 27 in partition 2 of a local topic called parcels. How do you show its exact location?",
      "Use a direct partition read. Print both the partition and offset, and stop after one message.\n\nbin/kafka-console-consumer.sh --bootstrap-server localhost:9092 \\\n  --topic parcels --partition 2 --offset 27 --max-messages 1 \\\n  --property print.partition=true --property print.offset=true",
      "Verify partition 2 and offset 27 in the output. If the first available record is 28, do not treat it as the missing event. Investigate retention and compaction."
    ],
    [
      "Kavya gets a “delivered” notification before “out for delivery” for parcel B3. The sender used a fresh random key for every update. Two workers processed the updates at different speeds.",
      [
        "Parcel B3 updates",
        "Use B3 as key",
        "One partition",
        "Ordered status feed"
      ],
      [
        "The source generates version 4 for out for delivery and version 5 for delivered. It must publish in the intended sequence or carry versions for validation.",
        "A stable parcel ID gives the partitioner consistent input. Random event IDs could send related messages to different partitions.",
        "With unchanged partition count and routing, the two B3 messages share a partition. Kafka preserves their log order there.",
        "The worker applies updates in order for B3. A version check also stops a late version 4 from undoing version 5."
      ],
      "Your topic grows from four partitions to eight. Older updates for a parcel remain in one partition and new updates may land elsewhere. How would you protect the current status?",
      "Attach a strictly increasing source version per parcel. For a current-state view, update the stored status only when the incoming version is newer. If every transition must be processed in order, plan a cutover that drains the old route before enabling the new one.",
      "Process version 12 first and version 11 second for the same parcel. The final status must remain at version 12. Test another parcel independently to catch accidental global version checks."
    ],
    [
      "Jay starts a new fraud detector on the same topic as the billing service. Suddenly billing misses half the orders. Both applications accidentally use the group name checkout.",
      [
        "4 order partitions",
        "2 apps share a group",
        "Split group IDs",
        "Both read all orders"
      ],
      [
        "The checkout topic has four partitions. Each application needs a complete copy of the order stream.",
        "With one shared standard group, Kafka can assign two partitions to billing and two to fraud. Each app then sees only part of the business.",
        "Jay configures separate group IDs for billing and fraud. He chooses starting offsets deliberately so missing history can be recovered safely.",
        "Each group now owns all four partitions across its own workers. Billing reconciles earlier gaps using stable order IDs to avoid double charges."
      ],
      "The reporting group has six consumers and nine partitions. How many consumers could you add before extra workers must sit idle?",
      "For a single topic in a healthy standard group, each partition can have one active owner. Nine partitions allow up to nine active consumers. Add at most three more for simultaneous partition ownership. Check whether the bottleneck is actually the database before scaling.",
      "Inspect the assignments with nine consumers. Each should own one partition under an even assignment. Add a tenth and verify one member has no partitions."
    ],
    [
      "At 10 a.m., Eli’s rewards worker credits 100 points and immediately loses power. After restarting, it reads the same purchase again. The points balance must stay at 100.",
      [
        "Purchase at offset 51",
        "Save points once",
        "Power failure",
        "Replay safely"
      ],
      [
        "The group’s next saved offset is 51. Eli reads purchase P19 from that position.",
        "One database transaction records P19 as processed and adds 100 points only if the ID is new. A unique constraint blocks duplicate IDs.",
        "Power fails after the database commit and before Kafka records the next position. The saved position is still 51.",
        "The restarted worker sees P19 again. Its database check prevents another credit, then it commits next offset 52."
      ],
      "A worker processes offsets 20, 21 and 22 concurrently. Records 20 and 22 succeed, but 21 fails. What is the highest safe next offset to commit?",
      "Commit 21 for this partition because only the work through 20 is complete without a gap. Retry 21. Track the success of 22 or make its output safe to repeat. When all three are confirmed, advance to 23. Keep separate progress for every partition.",
      "Restart after saving 21. The failed record must return. Verify that the already successful effect for 22 appears once and that the final committed position is 23."
    ],
    [
      "An airline finds a currency conversion bug in the last 48 hours of reports. Sia fixes the code but restarting the existing group with earliest brings back no old events. Management needs corrected totals by noon.",
      [
        "48 hours to rebuild",
        "Inspect saved offset",
        "New replay group",
        "Compare corrected data"
      ],
      [
        "The topic retains seven days of records. Sia first confirms the affected interval still exists in every partition.",
        "The current group has valid offsets at the end. The reset setting does not override valid saved positions.",
        "A new group with earliest can read retained history. Sia filters the affected interval and writes to a separate table to protect the existing report.",
        "She compares ticket counts and currency totals at a fixed cutoff. After checking both, she replaces only the affected report dates."
      ],
      "A refund report needs six months of history but the topic retains only seven days. Can a fresh group recover everything?",
      "Use an archive or a trusted database snapshot for the older period. Record a boundary between that source and retained Kafka data. Allow overlap if necessary and remove duplicate refund IDs before publishing. If no historical source exists, disclose the missing period.",
      "Choose a refund present in both the archive and stream and count it once. Compare daily totals across the boundary and confirm no day is silently missing."
    ],
    [
      "Nora operates a ticket sale with three Kafka brokers. One broker goes down for repairs and another starts falling behind. The team has promised to protect every confirmed ticket event.",
      [
        "3 replicas",
        "2 remain in sync",
        "Only 1 in sync",
        "Reject risky writes"
      ],
      [
        "A partition has three copies on distinct brokers. The producer requests acks=all and the topic requires at least two in-sync replicas.",
        "When one broker is offline and two replicas remain in sync, a write can succeed after both acknowledge it.",
        "If the second follower falls outside the in-sync set, only the leader remains. A successful write would now depend on one copy.",
        "Kafka rejects writes under the configured rule. Nora keeps failed sales pending and alerts the team to restore replication before confirming them."
      ],
      "A developer proposes setting acks=1 to keep the application available during a follower outage. What trade-off would that make?",
      "With leader-only acknowledgement, the producer can receive success before a follower copies the event. If the leader fails then, a newly elected leader may lack that record. For confirmed payments, preserve the stronger acknowledgement rule and use a durable pending queue with safe retries.",
      "In a disposable test cluster, reduce the in-sync count below two with the strict policy active. Verify that a send cannot report success and that the app labels it pending until a retry succeeds."
    ],
    [
      "Leo’s payment producer sends fare F44. The broker stores it, but a network drop hides the reply. Leo wants the client to retry without adding a second copy of the same send.",
      [
        "Send F44",
        "Reply lost",
        "Retry same send",
        "One stored record"
      ],
      [
        "The producer assigns sequence information to outgoing records per partition. Kafka uses this information when idempotence is enabled.",
        "The broker has already appended F44. A missing reply leaves the client unsure whether the request succeeded.",
        "The producer library retries the same batch with its sequence information while its configured retry and timeout limits allow.",
        "Kafka recognizes the repeat and avoids a second append. A new application call to send would be a separate request."
      ],
      "The checkout page lets customers double-click Pay. The app calls send twice with different request IDs for the same purchase. Will producer idempotence catch that?",
      "Give the purchase a stable payment-attempt ID before starting the request. Store it with a unique constraint and reuse it on retries for that same attempt. Ensure the payment provider also supports that key. Kafka can still receive separate sends, so the final payment handler must recognize the stable ID.",
      "Submit two parallel requests for the same attempt and one for a genuinely new attempt. Verify exactly two accepted attempts and no second charge for the double-click."
    ],
    [
      "A bike rental app updates each bicycle’s location every minute. Reva wants a service that can restart and find the latest location of all 8,000 bikes. The route-history team also needs last month’s trips.",
      [
        "Bike 8 moves",
        "Key by bicycle",
        "Compact old values",
        "Latest locations"
      ],
      [
        "Bike 8 reports Park, then Market, then Station. All three records use the same bicycle ID.",
        "A stable key lets the cleaner identify older values for that bike. A random observation ID would make every update look independent.",
        "Compaction can eventually remove Park and Market. Readers may still see older records before cleanup runs, so they apply updates in order.",
        "The location service ends with Station. Reva keeps a separate history stream or archive for route analysis because previous points may disappear."
      ],
      "A bike is permanently retired. How do you remove it from the current location view and protect a reader that has been offline for weeks?",
      "Publish the bike ID with a null value to the compacted topic. The reader deletes that key from its local store. If a reader has been offline beyond the deletion marker’s retention period, rebuild its state from a clean snapshot or empty store to avoid stale keys.",
      "Start with bike 8 and bike 9. Send a deletion for 8 and confirm that an active reader and a fresh rebuild both end with only bike 9."
    ],
    [
      "At lunchtime, Sara sees restaurant notifications arrive 12 minutes late. Three partitions are current, but partition 2 is 9,000 offsets behind. She has to decide whether adding workers would help.",
      [
        "Group lag report",
        "P2 behind by 9,000",
        "Check hot restaurant",
        "Fix slow writes"
      ],
      [
        "Sara compares log end and committed offsets per partition over several minutes. The growing gap is concentrated in P2.",
        "P2 ends at 29,000 while its group position is 20,000. The difference measures offset distance. Event timestamps reveal actual customer delay.",
        "One popular restaurant dominates P2. Its worker spends most of its time waiting for individual notification database writes.",
        "Sara tries bounded batches with safe retries. An extra standard consumer cannot take half of P2, so she first measures whether batching improves the existing worker."
      ],
      "There are 12,000 queued records. New orders arrive at 300 per second and the consumer processes 500 per second. When will it catch up?",
      "Subtract the ongoing arrivals from processing capacity. The queue shrinks by 500 − 300 = 200 records per second. With steady rates and no gaps, 12,000 ÷ 200 gives 60 seconds. If arrivals reach 500 per second, the existing backlog will no longer shrink.",
      "After 15 seconds expect about 9,000 records left. After 30 seconds expect 6,000. If lag rises instead, recheck actual throughput and commit frequency."
    ],
    [
      "A shipping worker reads 500 addresses at once. Each address check takes one second, and Omar sees the worker lose its assignments halfway through the batch. Another worker starts repeating the same checks.",
      [
        "500 addresses",
        "500 seconds of work",
        "Poll deadline missed",
        "Smaller batches"
      ],
      [
        "Processing 500 records in sequence takes roughly 500 seconds before the next poll, excluding network delays.",
        "The configured max.poll.interval.ms is 300,000 milliseconds, or 300 seconds. Background heartbeats alone cannot fix an application that stops polling too long.",
        "The group can reassign partitions after the worker exceeds its allowed interval. Uncommitted records may appear again on the new owner.",
        "Omar tests a maximum of 100 records per poll, which takes around 100 seconds. He measures slow batches and keeps writes safe to repeat."
      ],
      "You switch a supported Java client to group.protocol=consumer. An engineer wants to change heartbeat.interval.ms to solve repeated group changes. Where should you look first?",
      "With the consumer protocol the broker controls heartbeat and session timing. Check broker group settings and the actual reason members are leaving. Compare the longest interval between polls with max.poll.interval.ms. Look for slow downstream calls or crashes before changing timeouts.",
      "Induce a slow batch in a test group. Capture time between polls and rebalance count. After reducing batch size, verify the worker keeps its partitions through several slow requests."
    ],
    [
      "A fare service reads bus trips and publishes billed trips to a second Kafka topic. Yun sees a process crash after producing three fares but before recording progress. Replaying those trips must not create three extra visible fares.",
      [
        "3 input trips",
        "Begin transaction",
        "Output plus offsets",
        "Commit together"
      ],
      [
        "Yun reads three trip events and remembers the next input position for every partition involved. Automatic offset commits are disabled.",
        "A transactional producer starts a transaction and sends three output records. Each active producer instance has its own stable transactional ID.",
        "The producer adds the consumed group’s next offsets to the same transaction using the consumer’s group metadata.",
        "On commit, read_committed consumers can see the fares and the group progress advances. If aborted, the output stays hidden from those readers and the input can be retried."
      ],
      "The same app must also issue a bank charge. Can you put the bank API call inside the Kafka transaction and promise one charge?",
      "Publish a charge request with a stable trip ID as part of the Kafka transaction. A separate payment worker reads committed requests, uses the bank’s idempotency feature and records the bank reference. If a reply is lost, reconcile by that key before creating another attempt.",
      "Simulate a bank success followed by a lost reply. Restart the payment worker and confirm a single bank charge and a single recorded reference for the trip."
    ],
    [
      "At 9 a.m., Mateo sees 2,000 new invoices in the shop database but only 1,970 in analytics storage. He needs to locate the missing 30 before the finance meeting.",
      [
        "2,000 database IDs",
        "Source connector",
        "Invoices topic",
        "1,970 sink rows"
      ],
      [
        "Mateo fixes a comparison time and collects the expected invoice IDs. Raw row counts can mislead if invoices are later updated.",
        "The source connector publishes changes from the database. He checks its task status, progress and errors at the chosen cutoff.",
        "All 2,000 invoice IDs appear in the topic. That narrows the investigation to the sink path or its destination.",
        "The sink rejected 30 rows with invalid dates. Mateo fixes the conversion, replays the affected IDs safely and checks the destination again."
      ],
      "A connector reports RUNNING, yet one destination partition stays stale. How would you inspect the individual tasks?",
      "On a local Kafka Connect installation, inspect the status endpoint. Replace invoices-sink with the actual connector name. Check each task’s state, worker and error trace. If tasks are healthy, compare partition progress with destination writes.\n\ncurl http://localhost:8083/connectors/invoices-sink/status",
      "Find the task responsible for the stalled work. After repair, verify that its progress advances and that a known invoice from that partition reaches the destination once."
    ],
    [
      "An online store has three controller voters and six data brokers. During maintenance, Noor plans to restart two controllers together. Her teammate asks whether the six brokers can vote in their place.",
      [
        "3 controller voters",
        "1 offline leaves 2",
        "2 offline leave 1",
        "Majority lost"
      ],
      [
        "The three dedicated controllers manage cluster metadata, including who leads each partition. The six broker-only machines store and serve records.",
        "A three-voter group needs two votes for a majority. Restarting one healthy controller leaves two voters available.",
        "Taking down another controller before the first catches up leaves just one voter. Broker-only nodes do not become replacement voters.",
        "The cluster cannot commit new metadata changes without a majority. Noor schedules one restart at a time and checks recovery before continuing."
      ],
      "A team expects two controller failures at once. How many controller voters are needed to keep a majority, and does that also protect every message?",
      "Use five voters spread across independent failure zones. A majority of five is three, so two can fail while three continue. Protect message data separately with partition replication, placement across failure zones, appropriate minimum in-sync replicas and producer acknowledgements.",
      "Write down the surviving voters after losing each pair of failure zones. Check that at least three remain for every failure pattern you promised to cover. Inspect partition replica placement separately."
    ],
    [
      "A photo app receives a tiny avatar and a huge wedding photo on one partition. Vik wants the avatar ready immediately while another worker resizes the large image. The jobs are independent and either can finish first.",
      [
        "2 image tasks",
        "Acquire separately",
        "Avatar finishes first",
        "Acknowledge each"
      ],
      [
        "Both records are waiting in one Kafka partition. Each names a different photo and requested output size.",
        "With a supported share group, separate workers can acquire individual records from the same partition for a limited time.",
        "The avatar worker finishes in one second while the larger image takes thirty. Finishing out of order is fine because the two images are independent.",
        "Each worker acknowledges its own successful record after saving the output. If an acquisition expires before completion, another worker may receive the same task."
      ],
      "A worker saves a resized image but crashes before acknowledging it. How can a second worker avoid creating a duplicate file?",
      "Build a deterministic output key from photo ID, source version, dimensions and processing version. Use a storage operation that creates the final object only if missing. If the key exists, verify it is a complete valid result for that input before acknowledging the retry.",
      "Deliver the same photo version and size to two workers. Expect one valid final object. Then request a different size and verify it creates a separate object."
    ]
  ]
};
