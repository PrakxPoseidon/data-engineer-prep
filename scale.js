window.scale = {
  "Databricks": [
    [
      "Bronze, silver and gold tables",
      "A lakehouse lets you query files in cloud storage as tables. Keep original orders in bronze. Clean wrong amounts and remove duplicates in silver. Put totals for dashboards in gold.",
      "CREATE OR REPLACE TABLE shop.gold.daily_sales AS\nSELECT order_date, sum(amount) AS sales\nFROM shop.silver.orders\nGROUP BY order_date;",
      "Two clean orders worth 40 and 60 on Monday produce one Monday row worth 100. The original rows stay available.",
      "Why keep the raw orders?",
      "If the cleaning rules were wrong, I can fix them and run the job again using the original input.",
      "https://docs.databricks.com/aws/en/lakehouse/medallion"
    ],
    [
      "Delta Lake and safe writes",
      "A Delta table stores data files and a log of changes. The log tracks which files belong to each version. A reader sees one complete version even while a writer changes many files.",
      "CREATE TABLE orders (id BIGINT, amount DECIMAL(12,2))\nUSING DELTA;\nINSERT INTO orders VALUES (7, 40), (8, 60);",
      "A reader sees either the table before this insert or both new rows together. The insert is one transaction.",
      "What does ACID mean here?",
      "Atomicity means all or nothing. Consistency protects table rules. Isolation keeps partial writes hidden. Durability keeps committed data after a restart.",
      "https://docs.databricks.com/aws/en/delta/"
    ],
    [
      "Unity Catalog permissions",
      "Unity Catalog manages access to tables. In shop.gold.daily_sales, shop is the catalog, gold is the schema and daily_sales is the table. Give analysts access only to the data they need.",
      "GRANT USE CATALOG ON CATALOG shop TO analysts;\nGRANT USE SCHEMA ON SCHEMA shop.gold TO analysts;\nGRANT SELECT ON TABLE shop.gold.daily_sales TO analysts;",
      "The group can read the sales totals on supported compute. These grants give no permission to edit them.",
      "A user has SELECT but still gets an access error. What do you check?",
      "I check the active identity, access to the parent catalog and schema, and permission to use the compute running the query.",
      "https://docs.databricks.com/aws/en/data-governance/unity-catalog/access-control/privileges-reference"
    ],
    [
      "Choose compute for each task",
      "Compute means the machines doing the work. A notebook is a place to write and test code. A SQL warehouse can run dashboard queries. A job can start its own compute for a daily load.",
      "SELECT order_date, sales\nFROM shop.gold.daily_sales\nORDER BY order_date DESC LIMIT 7;",
      "A dashboard can run this on a SQL warehouse to show the seven most recent dates with sales.",
      "Why separate a dashboard from a large backfill?",
      "Rebuilding months of data can use all available resources. Separate compute lets me size and schedule the rebuild without slowing dashboard users.",
      "https://docs.databricks.com/aws/en/compute/"
    ],
    [
      "Load new files with Auto Loader",
      "A store sends JSON files each hour. Auto Loader finds new files. A checkpoint saves the progress of the stream so the job can restart. This example assumes a Unity Catalog volume called landing.",
      "base = \"/Volumes/shop/raw/landing\"\nfiles = (spark.readStream.format(\"cloudFiles\")\n    .option(\"cloudFiles.format\", \"json\")\n    .option(\"cloudFiles.schemaLocation\", base + \"/schema\")\n    .load(base + \"/incoming\"))\n(files.writeStream\n    .option(\"checkpointLocation\", base + \"/progress\")\n    .trigger(availableNow=True)\n    .toTable(\"shop.bronze.orders\"))",
      "The job processes available files and stops. The next run uses the same checkpoint and picks up new files.",
      "Will this remove duplicate orders sent in two files?",
      "No. File tracking handles files. I still check order IDs and event versions in silver.",
      "https://docs.databricks.com/aws/en/ingestion/cloud-object-storage/auto-loader/"
    ],
    [
      "Handle changing columns",
      "A schema lists column names and types. If a supplier adds coupon_code overnight, decide whether to accept it immediately or save it for review.",
      "# Add these options to the Auto Loader reader\n.option(\"cloudFiles.schemaEvolutionMode\", \"rescue\") \\\n.option(\"rescuedDataColumn\", \"_rescued_data\")",
      "In rescue mode a new field goes into _rescued_data. The existing columns stay the same. Monitor that column so new data gets reviewed.",
      "Why might an automatic schema change be risky?",
      "A spelling mistake could create a new column while reports still read the old one. I check new fields before changing the published table.",
      "https://docs.databricks.com/aws/en/ingestion/cloud-object-storage/auto-loader/schema"
    ],
    [
      "Update or insert with MERGE",
      "An upsert edits an existing row or inserts a missing one. Suppose updates contains one latest change per ID. Keep a version number so an older retry cannot undo a newer price.",
      "MERGE INTO prices AS t\nUSING updates AS s ON t.id = s.id\nWHEN MATCHED AND s.ver > t.ver THEN\n  UPDATE SET price = s.price, ver = s.ver\nWHEN NOT MATCHED THEN\n  INSERT (id, price, ver) VALUES (s.id, s.price, s.ver);",
      "If ID 7 has version 2, version 3 replaces it. Repeating version 3 makes no change. A new ID is inserted.",
      "What if two incoming rows update the same target row?",
      "The update can be ambiguous and fail. I rank source rows by version and a stable tie breaker, then keep one per ID before merging.",
      "https://docs.databricks.com/aws/en/delta/merge"
    ],
    [
      "Table history and time travel",
      "Every successful Delta change has a version. If a dashboard total drops after a load, compare the current table with an earlier version before changing anything.",
      "DESCRIBE HISTORY orders;\nSELECT sum(amount) FROM orders VERSION AS OF 5;\nSELECT sum(amount) FROM orders;",
      "If version 5 shows 100 and the latest shows 60, inspect later writes for a missing 40. Version 5 must still be available.",
      "Can time travel replace backups?",
      "Old logs and files can expire. VACUUM can remove old data files needed by earlier versions. Keep separate backups for longer recovery needs.",
      "https://docs.databricks.com/aws/en/delta/history"
    ],
    [
      "Read only changed rows",
      "A change data feed tells downstream jobs which rows changed. For example, a search index can update a few product prices without reading the whole catalog.",
      "ALTER TABLE prices SET TBLPROPERTIES\n  (delta.enableChangeDataFeed = true);\n-- After later writes, assuming feed enabled by version 8\nSELECT id, price, _change_type, _commit_version\nFROM table_changes('prices', 8);",
      "An update can show the old value as update_preimage and the new one as update_postimage. Inserts and deletes have their own labels.",
      "How do you keep a copy in sync?",
      "I apply inserts, new versions and deletes in version order. I save progress after a successful write and plan a fresh snapshot if history expires.",
      "https://docs.databricks.com/aws/en/delta/delta-change-data-feed"
    ],
    [
      "Check quality in Lakeflow pipelines",
      "An expectation is a rule for incoming rows. In a Lakeflow Spark Declarative Pipeline, you can count bad rows, drop them or fail the update.",
      "CREATE OR REFRESH STREAMING TABLE clean_orders (\n  CONSTRAINT has_id EXPECT (id IS NOT NULL)\n  ON VIOLATION DROP ROW\n) AS SELECT * FROM STREAM(shop.bronze.orders);",
      "If 3 of 100 rows lack IDs, 97 enter clean_orders. The original rows remain in bronze for investigation.",
      "When would you stop the whole load?",
      "If missing payment IDs make the day's settlement unreliable, I would fail the check and alert the owner before publishing totals.",
      "https://docs.databricks.com/aws/en/ldp/expectations"
    ],
    [
      "AUTO CDC and customer history",
      "Change data capture (CDC) records edits as events. Slowly changing dimension type 1 keeps the latest value. Type 2 saves each version so you can answer questions about the past.",
      "CREATE OR REFRESH STREAMING TABLE customer_history;\nCREATE FLOW customer_edits AS AUTO CDC INTO customer_history\nFROM STREAM(customer_events)\nKEYS (customer_id)\nSEQUENCE BY change_number\nSTORED AS SCD TYPE 2;",
      "In a supported Lakeflow pipeline, a move from Pune at change 4 to Delhi at change 9 closes the Pune record at 9 and starts the Delhi record at 9.",
      "Why use a source change number?",
      "Events can arrive out of order. A unique sequence per customer tells the pipeline which change came first at the source.",
      "https://docs.databricks.com/aws/en/ldp/cdc"
    ],
    [
      "Run tasks with Lakeflow Jobs",
      "A job coordinates tasks. Define which tasks need earlier results, then schedule the job. Independent tasks can run together.",
      "Example job plan\n  load_orders         load_customers\n  check_orders        check_customers\n  build_sales depends on both checks\n  publish depends on build_sales",
      "If the customer check fails, the sales task waits for a successful repair under the default success rule.",
      "How do you retry safely?",
      "I record the affected date and source versions, fix the failed task and repair the run. I replace the affected output or merge by key so a retry cannot add the same sale twice.",
      "https://docs.databricks.com/aws/en/jobs/"
    ],
    [
      "Liquid clustering and data skipping",
      "If reports often filter by store, grouping similar stores in files may let a query skip many files. Automatic liquid clustering can choose columns from the query workload on supported managed tables.",
      "CREATE TABLE store_sales (\n  store_id INT, day DATE, amount DECIMAL(12,2)\n) USING DELTA CLUSTER BY AUTO;",
      "With predictive optimization enabled, Databricks can change the keys over time. A small table may need no key at all.",
      "How would you check whether clustering helped?",
      "I compare files and bytes read for the same filters, query time and maintenance cost. I control for cached results.",
      "https://docs.databricks.com/aws/en/tables/automatic-liquid-clustering"
    ],
    [
      "Small files and maintenance costs",
      "Thousands of tiny files add work each time a query opens them. Predictive optimization can schedule maintenance for eligible Unity Catalog managed tables.",
      "ALTER SCHEMA shop.gold ENABLE PREDICTIVE OPTIMIZATION;",
      "With the required permissions and workspace support, Databricks can run OPTIMIZE to reorganize files, ANALYZE to collect statistics and VACUUM to remove expired files.",
      "Why check retention first?",
      "A long-running reader or recovery process may still need old files. I agree on the recovery window and check the longest job before allowing old files to expire.",
      "https://docs.databricks.com/aws/en/optimizations/predictive-optimization"
    ]
  ],
  "PySpark": [
    [
      "Create a DataFrame",
      "A DataFrame is a table Spark can split across machines. Start with a Spark session named spark. The examples below use three orders and the short name F for Spark functions.",
      "from pyspark.sql import functions as F\norders = spark.createDataFrame(\n    [(1, \"A\", 40), (2, \"A\", 60), (3, \"B\", 20)],\n    \"id long, shop string, amount long\")\norders.show()",
      "The three columns hold an order ID, shop and amount. Shop A has two orders. Shop B has one.",
      "Why give Spark a schema?",
      "It sets the expected column names and types up front. This avoids guessing types from input records.",
      "https://spark.apache.org/docs/latest/api/python/getting_started/quickstart_df.html"
    ],
    [
      "Filter rows and add columns",
      "A filter keeps matching rows. A column expression calculates a result for every row. Here the shop gives a discount of 5 on orders worth at least 40.",
      "paid = (orders.filter(F.col(\"amount\") >= 40)\n    .withColumn(\"net\", F.col(\"amount\") - 5)\n    .select(\"id\", \"net\"))\npaid.orderBy(\"id\").show()",
      "Order 1 shows 35 and order 2 shows 55. Order 3 drops out because its amount is only 20.",
      "Does withColumn edit the original orders?",
      "It returns a new DataFrame. I can still use the original amounts for a separate report.",
      "https://spark.apache.org/docs/latest/api/python/getting_started/quickstart_df.html"
    ],
    [
      "Lazy evaluation and the driver",
      "The driver plans work. Executors run tasks on parts of the data. Spark can wait to read rows until you ask for an answer. This is called lazy evaluation.",
      "large = orders.filter(\"amount >= 40\")\nlarge.explain()\nprint(large.count())",
      "The filter describes work. Explain prints a plan. Count asks Spark to compute the result, which is 2.",
      "Why avoid collect on a large table?",
      "It brings every row into driver memory and can crash the driver. I aggregate in Spark or preview a few rows with show.",
      "https://spark.apache.org/docs/latest/api/python/getting_started/quickstart_df.html"
    ],
    [
      "Handle missing values",
      "Null indicates a missing value. An unknown payment might be waiting for a response from the bank. Replacing it with zero could change the average.",
      "df = spark.createDataFrame([(40,), (None,)], \"amount long\")\ndf.select(F.count(\"*\"), F.count(\"amount\"),\n          F.avg(\"amount\")).show()",
      "There are 2 rows, 1 known amount and an average of 40. Filling the missing amount with zero would give 20.",
      "How do you select missing amounts?",
      "I use F.col('amount').isNull() in a filter. Ordinary equality with a null returns an unknown result.",
      "https://spark.apache.org/docs/latest/api/python/getting_started/quickstart_df.html"
    ],
    [
      "Group rows and total sales",
      "Use groupBy to create one result per group. Spark can add partial totals on each machine, then combine the partial totals for each shop.",
      "(orders.groupBy(\"shop\")\n    .agg(F.sum(\"amount\").alias(\"sales\"),\n         F.count(\"*\").alias(\"n\"))\n    .orderBy(\"shop\").show())",
      "A has 100 from 2 orders. B has 20 from 1 order.",
      "What is a shuffle?",
      "Spark moves data between partitions so records or partial totals with the same key can meet. This can use network, disk and memory.",
      "https://spark.apache.org/docs/latest/api/python/getting_started/quickstart_df.html"
    ],
    [
      "Find missing matches with joins",
      "A left join keeps every order and adds matching shop details. A left anti join returns only orders with no match. This is handy for checking missing reference data.",
      "shops = spark.createDataFrame([(\"A\", \"Pune\")], [\"shop\", \"city\"])\norders.join(shops, \"shop\", \"left\").show()\norders.join(shops, \"shop\", \"left_anti\").show()",
      "The left join leaves city empty for order 3. The anti join returns only order 3.",
      "Why might a left join double sales?",
      "If A appears twice in shops, both records match each A order. I check how many rows each key has before joining.",
      "https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.DataFrame.join.html"
    ],
    [
      "Rank orders with a window",
      "A window compares related rows while keeping each row. To find a shop's biggest order, sort each shop by amount. Use the smallest order ID to break ties.",
      "from pyspark.sql import Window\nw = Window.partitionBy(\"shop\").orderBy(F.desc(\"amount\"), \"id\")\nranked = orders.withColumn(\"rn\", F.row_number().over(w))\nranked.filter(\"rn = 1\").show()",
      "A keeps order 2 worth 60. B keeps order 3 worth 20.",
      "What if the business wants all joint winners?",
      "I use rank over amount descending alone and keep rank 1. Adding the unique ID to that sort would break the tie.",
      "https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.Window.html"
    ],
    [
      "Write and read Parquet",
      "Parquet stores values by column. A query that needs only amounts can avoid reading other columns. A folder per shop can help a query skip whole folders.",
      "# Use a new, shared output path\norders.write.partitionBy(\"shop\").parquet(\"sales_demo\")\n(spark.read.parquet(\"sales_demo\")\n    .filter(\"shop = 'A'\").select(\"amount\").show())",
      "Spark can skip the shop B folder and return 40 and 60 from A.",
      "Would you partition folders by order ID?",
      "Millions of unique IDs could create millions of tiny folders and files. I prefer a common filter with a manageable number of values, often a date.",
      "https://spark.apache.org/docs/latest/sql-data-sources-parquet.html"
    ],
    [
      "Repartition and coalesce",
      "A Spark partition is a piece of work. Repartition moves records to distribute them again. Coalesce can reduce the partition count by combining existing pieces.",
      "by_shop = orders.repartition(8, \"shop\")\nsmaller = by_shop.coalesce(2)\nsmaller.explain()",
      "The same shop goes to the same partition after the shuffle. With just two shop keys, most of the eight partitions can be empty.",
      "Why avoid coalesce(1) on big output?",
      "One task must handle the final output. It can become the slowest step and may run out of memory.",
      "https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.DataFrame.repartition.html"
    ],
    [
      "Broadcast a small lookup table",
      "For a large orders table and a tiny shop directory, Spark can send the directory to each executor. Workers can then match orders locally.",
      "shops = spark.createDataFrame([(\"A\", \"Pune\")], [\"shop\", \"city\"])\njoined = orders.join(F.broadcast(shops), \"shop\", \"left\")\njoined.explain(\"formatted\")",
      "Look for BroadcastHashJoin in this equality join. Each executor needs space for the lookup table.",
      "When would you avoid a broadcast hint?",
      "When the expanded lookup might exceed available memory. I check its size after filtering and compare plans before forcing a join.",
      "https://spark.apache.org/docs/latest/sql-performance-tuning"
    ],
    [
      "Cache work you reuse",
      "Caching lets multiple actions reuse a computed result. Imagine a costly cleaning step feeding both a row count and a sales report.",
      "clean = orders.filter(\"amount >= 0\").cache()\nprint(clean.count())\nclean.groupBy(\"shop\").sum(\"amount\").show()\nclean.unpersist()",
      "Count computes and stores the clean rows. The next action can reuse them. Unpersist frees the cached data.",
      "Should you cache every intermediate table?",
      "No. Storing a table costs resources. I look for expensive work repeated across actions and measure whether reuse saves time.",
      "https://spark.apache.org/docs/latest/sql-performance-tuning"
    ],
    [
      "Spot skew and use AQE",
      "Skew means some tasks receive much more work than others. If most orders share one shop key, a join task may run long after the others finish. Adaptive Query Execution (AQE) can adjust the plan using actual sizes.",
      "print(spark.conf.get(\"spark.sql.adaptive.enabled\"))\nprint(spark.conf.get(\"spark.sql.adaptive.skewJoin.enabled\"))\norders.groupBy(\"shop\").count().orderBy(F.desc(\"count\")).show(5)",
      "The two settings show whether adaptive planning and skew join handling are enabled. The counts reveal common keys. Check task times and shuffle sizes in the Spark UI too.",
      "What can AQE change?",
      "It can combine small shuffle partitions, change a join strategy or split large partitions in eligible skewed joins. I still check for bad keys and accidental many-to-many matches.",
      "https://spark.apache.org/docs/latest/sql-performance-tuning"
    ],
    [
      "Streaming windows and late data",
      "A stream keeps receiving rows. Event time is when the purchase happened. A watermark uses observed event times to decide when Spark can forget older window totals.",
      "# events is a streaming DataFrame with a timestamp column\ntotals = (events.withWatermark(\"event_time\", \"10 minutes\")\n    .groupBy(F.window(\"event_time\", \"5 minutes\"))\n    .sum(\"amount\"))",
      "With the latest event at 10.20, the watermark can advance to about 10.10. Spark can finish earlier windows. A writeStream query must start to run this plan.",
      "Does a ten-minute watermark drop every event eleven minutes late?",
      "No. Data within the delay is protected from being dropped for lateness. Older data may still be processed depending on when the watermark advances.",
      "https://spark.apache.org/docs/latest/streaming/apis-on-dataframes-and-datasets.html"
    ],
    [
      "Remove duplicate events within a watermark",
      "A phone may retry the same payment with a slightly different timestamp. Keep the payment ID as the key and allow enough time for both copies to arrive.",
      "unique = (events.withWatermark(\"event_time\", \"30 minutes\")\n    .dropDuplicatesWithinWatermark([\"payment_id\"]))",
      "Two copies of payment 7 with event times five minutes apart become one if they arrive within the allowed window. Spark can eventually discard old keys.",
      "Can this protect a payment ledger forever?",
      "No. A much later retry may pass after state expires. I also enforce payment IDs in the final store and keep a durable checkpoint for restart.",
      "https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.DataFrame.dropDuplicatesWithinWatermark.html"
    ],
    [
      "Test results with small DataFrames",
      "Write the expected answer by hand for a few rows. A tiny test makes it easier to catch the wrong grouping column or a filter that drops a valid row.",
      "from pyspark.testing.utils import assertDataFrameEqual\nactual = orders.groupBy(\"shop\").agg(F.sum(\"amount\").alias(\"sales\"))\nexpected = spark.createDataFrame(\n    [(\"B\", 20), (\"A\", 100)], \"shop string, sales long\")\nassertDataFrameEqual(actual, expected)",
      "This passes even if A comes first because the default comparison ignores row order. Change 100 to 99 to see a failure.",
      "Which cases would you add before release?",
      "I test empty input, null amounts, repeated IDs and boundary values. I also check the schema and compare sorted rows when order matters.",
      "https://spark.apache.org/docs/latest/api/python/getting_started/testing_pyspark.html"
    ]
  ],
  "Kafka": [
    [
      "Events, producers and consumers",
      "An event says something happened. The checkout app is a producer. It writes order events to a named stream called a topic. Kafka servers, called brokers, store them. Consumers such as a shipping app read them.",
      "Topic     orders\nKey       42\nValue     {\"order_id\":42,\"status\":\"paid\",\"amount\":60}",
      "Shipping can prepare order 42. A separate reporting app can count the same sale.",
      "Does reading the event remove it?",
      "No. Kafka keeps the event according to the topic's storage rules. Other applications can read it independently.",
      "https://kafka.apache.org/43/getting-started/introduction/"
    ],
    [
      "Create a topic and send a record",
      "On a running local Kafka broker, create a practice topic. A partition is one ordered part of the topic. This example uses a single broker for learning.",
      "bin/kafka-topics.sh --bootstrap-server localhost:9092 \\\n  --create --topic orders --partitions 3 --replication-factor 1\nbin/kafka-console-producer.sh --bootstrap-server localhost:9092 \\\n  --topic orders\n{\"order_id\":42,\"status\":\"paid\"}",
      "Run the commands from the Kafka directory in a Unix shell. Type the JSON into the producer and press Enter to send it.",
      "Why avoid a replication factor of one in production?",
      "There is only one copy. Losing the broker's disk could lose the event.",
      "https://kafka.apache.org/43/getting-started/quickstart/"
    ],
    [
      "Read events and inspect offsets",
      "An offset is a position within one partition. You need the topic, partition and offset together to locate a record.",
      "bin/kafka-console-consumer.sh --bootstrap-server localhost:9092 \\\n  --topic orders --from-beginning \\\n  --property print.partition=true --property print.offset=true",
      "A fresh console consumer reads retained records and waits for more. Two partitions may each have a record at offset 0.",
      "Does offset 10 always come after offset 9?",
      "Within one partition it does. Across partitions those numbers cannot tell me which event came first.",
      "https://kafka.apache.org/43/getting-started/quickstart/"
    ],
    [
      "Keys and order guarantees",
      "To keep each order's changes together, use the order ID as the message key. With stable key routing and a fixed partition count, the same key goes to the same partition.",
      "Example partition log\nP0   offset 8   key 42   paid\nP0   offset 9   key 42   shipped\nP1   offset 3   key 81   paid",
      "A consumer reading P0 in order sees payment before shipping. It cannot infer when order 81 was paid from these offsets.",
      "What can go wrong when you add partitions?",
      "Hash routing can move future events for a key to another partition. I plan a migration if strict per-key order matters.",
      "https://kafka.apache.org/43/design/design/"
    ],
    [
      "Consumer groups and parallel work",
      "Members of a standard consumer group split partitions among themselves. Two separate groups can each read the entire topic.",
      "orders has three partitions\nshipping group    worker A reads P0 and P1\n                  worker B reads P2\nreports group     worker C reads P0, P1 and P2",
      "Reports gets all orders. Shipping divides the same orders between A and B.",
      "What if shipping has four consumers?",
      "Only three can own partitions at once for this topic. A fourth waits unless the group has other partitions to read.",
      "https://kafka.apache.org/43/getting-started/introduction/"
    ],
    [
      "Commit offsets and retry safely",
      "A committed offset tells a group where to continue. A worker that finished offset 18 should save 19 as the next position. Commit after storing the result to avoid skipping an unfinished write.",
      "enable.auto.commit=false\n\nExample sequence for one partition\n  Read offset 18\n  Save payment using its unique payment ID\n  Commit next offset 19",
      "A crash after saving but before committing can cause another read of 18. The unique payment ID lets the database ignore a second copy.",
      "Why avoid committing before saving?",
      "A crash after that commit could skip the payment on restart. I prefer a repeatable write and commit only after success.",
      "https://kafka.apache.org/43/configuration/consumer-configs/"
    ],
    [
      "Replay and reset policy",
      "The auto.offset.reset setting applies if a group has no usable saved offset. A new reporting group might need all available history. A monitoring app might need only future events.",
      "group.id=sales-rebuild-v2\nauto.offset.reset=earliest",
      "A fresh group starts at the earliest available record in each partition. Expired records cannot be recovered from Kafka this way.",
      "Why did earliest fail to replay an existing group?",
      "The group already had valid committed offsets. I can replay with an isolated new group and a separate output to avoid corrupting live totals.",
      "https://kafka.apache.org/43/configuration/consumer-configs/"
    ],
    [
      "Replication and acknowledgements",
      "Replicas are copies of a partition. A leader handles writes. Followers copy them. The in-sync replicas, or ISR, are the copies Kafka considers caught up.",
      "Topic settings\n  replication.factor=3\n  min.insync.replicas=2\nProducer setting\n  acks=all",
      "When all three are in sync, all three acknowledge the write. With only one in sync, Kafka rejects this write because the minimum is two.",
      "Does acks=all always require three copies?",
      "It waits for the current in-sync replicas. With two in sync and a minimum of two, a write can succeed.",
      "https://kafka.apache.org/43/design/design/"
    ],
    [
      "Idempotent producer retries",
      "If a broker saves an event but the reply gets lost, the producer may retry. Idempotence lets Kafka recognize a repeat of that send and avoid adding it twice.",
      "enable.idempotence=true\nacks=all\nretries=10\nmax.in.flight.requests.per.connection=5",
      "These Java producer settings allow retries while meeting idempotence requirements. The delivery timeout can still end a send earlier.",
      "What if checkout calls send twice for the same payment?",
      "Those are separate sends. I include a stable business ID and check that ID when writing payments.",
      "https://kafka.apache.org/43/configuration/producer-configs/"
    ],
    [
      "Retention and log compaction",
      "Delete retention removes old segments of a log. Compaction keeps the latest value per key over time. Use a customer ID key when building a table of current addresses.",
      "cleanup.policy=compact\n\nExample records\n  12   Pune\n  23   Jaipur\n  12   Delhi",
      "After compaction the older Pune value may disappear. Delhi is the latest value for key 12. Cleaning runs in the background.",
      "How do you represent a deleted customer?",
      "Send a record with that key and a null value, called a tombstone. Consumers must see the deletion before the marker expires.",
      "https://kafka.apache.org/43/design/design/"
    ],
    [
      "Diagnose growing consumer lag",
      "Lag measures how far a group is behind. Compare the log end offset with the group's committed position for each partition.",
      "bin/kafka-consumer-groups.sh --bootstrap-server localhost:9092 \\\n  --describe --group shipping",
      "For a log end of 1,000 and a committed position of 730, lag is 270 offsets. Offsets can have gaps, so this is an estimate of work.",
      "What if lag rises on only one partition?",
      "I check for a very common key, a slow worker or a record that keeps failing. Adding consumers alone cannot split that partition in a standard group.",
      "https://kafka.apache.org/43/operations/basic-kafka-operations/"
    ],
    [
      "Rebalancing and the consumer protocol",
      "When a member joins or leaves, work can move between members. This is a rebalance. The newer consumer protocol lets the broker coordinate incremental changes to assignments.",
      "# Supported Java consumer with compatible brokers\ngroup.id=shipping\ngroup.protocol=consumer",
      "The broker controls heartbeat and session timing with this protocol. The classic client heartbeat settings do not apply.",
      "A worker gets removed during a slow batch. What do you inspect?",
      "I compare time between poll calls with max.poll.interval.ms. I check slow writes and reduce max.poll.records if each batch takes too long.",
      "https://kafka.apache.org/43/operations/consumer-rebalance-protocol/"
    ],
    [
      "Exactly-once processing with transactions",
      "A Kafka transaction can commit output events and input offsets together. This helps when an app reads orders and writes paid orders to another Kafka topic.",
      "Producer setting\n  transactional.id=paid-orders-worker-1\nDownstream consumer setting\n  isolation.level=read_committed\n\nApplication sequence\n  Begin transaction\n  Send output and add input offsets to transaction\n  Commit transaction",
      "If the transaction aborts, readers using read_committed skip that output and the input positions do not advance. Each active producer needs its own transactional ID.",
      "Does this also make an email send exactly once?",
      "No. External actions need their own protection. I would record a unique notification ID and use a provider that supports safe retries.",
      "https://kafka.apache.org/43/design/design/"
    ],
    [
      "Kafka Connect sources and sinks",
      "Kafka Connect runs reusable connectors that move records between Kafka and other systems. A source connector brings events into Kafka. A sink connector writes records out.",
      "Example flow\n  Orders database\n  Source connector\n  Kafka topic named orders\n  Sink connector\n  Analytics storage",
      "The source reads changes and publishes events. The sink writes those events to storage. Both need appropriate connector plugins and permissions.",
      "How would you investigate missing records in storage?",
      "I verify the events reached the topic, then check sink task status, offsets, conversion errors, rejected records and storage permissions.",
      "https://kafka.apache.org/43/kafka-connect/overview/"
    ],
    [
      "KRaft controllers and brokers",
      "Kafka 4.x uses KRaft to manage cluster metadata such as topic definitions and partition leaders. Controllers agree on metadata changes. Brokers store the records.",
      "# Example role settings on separate machines\n# Controller machine\nprocess.roles=controller\n# Broker machine in a separate configuration file\nprocess.roles=broker",
      "Three independent controller voters can keep a majority if one fails. Broker replication separately protects the order events.",
      "Why separate controllers and brokers in a busy cluster?",
      "A large data workload can compete for machine resources. Separate roles let me protect controller availability and scale brokers independently.",
      "https://kafka.apache.org/43/operations/kraft/"
    ],
    [
      "Share groups for queue workloads",
      "A share group lets workers take individual records from the same partition. This suits independent jobs such as resizing product photos when the order of completion does not matter.",
      "Example share group\n  Partition 0 contains photo A and photo B\n  Worker 1 acquires A\n  Worker 2 acquires B\n  Worker 2 acknowledges B first",
      "Workers can finish out of order. If an acquisition lock expires before success, another worker may receive that record.",
      "Would you choose this for ordered account changes?",
      "I would use a standard group with account IDs as keys and process each partition in order. Share groups fit independent work where repeats are safe.",
      "https://kafka.apache.org/43/design/design/"
    ]
  ]
};
