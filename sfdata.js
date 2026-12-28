window.sfdata = [
  [
    "How Snowflake finds one day of sales",
    "At opening time, a manager wants yesterday’s revenue. Your sales table holds five years of receipts. The nightly load is still running. Explain how the report can share the same data, use its own compute and skip most of the table.",
    [
      "Cloud services plan",
      "Warehouse reads",
      "Daily revenue"
    ],
    [
      [
        "Follow the request",
        "A database contains schemas. A schema holds named objects such as tables and views. In SHOP.CORE.SALES, each part points to one level. Cloud services check the session’s permissions, resolve names and optimise the query using metadata."
      ],
      [
        "Separate compute from storage",
        "Snowflake keeps managed table data in cloud storage. A virtual warehouse supplies workers to execute the query. Separate reporting and loading warehouses can read the same committed data while using their own CPU and memory. Suspending either leaves the table intact."
      ],
      [
        "Look inside a standard table",
        "Snowflake automatically groups rows into compressed micro-partitions, storing values by column within each one. Each normally represents 50 to 500 MB before compression. Reading just the sale date and amount avoids fetching wide fields such as receipt descriptions."
      ],
      [
        "Eliminate impossible matches",
        "Snowflake records metadata such as minimum and maximum values per column. Imagine three partitions covering 1–3 June, 4–6 June and 2–5 June. For 5 June, the first can be skipped. The other two might contain matches. This elimination is called pruning."
      ]
    ],
    "SELECT SUM(amount) AS revenue\nFROM shop.core.sales\nWHERE sale_date = DATE '2026-06-05';",
    "Assume one row per receipt and a DATE column. Two matching receipts worth ₹80 and ₹120 give ₹200. A ₹900 receipt from 4 June may share a partition but still fails the row filter. Try predicting which partitions remain for 3 June.",
    "A partition covering 2–5 June might contain only the two endpoints. A range shows what is possible. Counting matching rows still requires the data or an eligible saved result.",
    "Which partitions could hold a sale on 3 June?",
    [
      "Only 1–3 June",
      "Both 1–3 and 2–5 June",
      "All three"
    ],
    1,
    "The upper endpoint is inclusive. A partition starting on 4 June cannot match.",
    "Why might a one-day report still scan almost everything?",
    "If every batch mixes years of sales, many partition ranges overlap the requested day. I would compare partitions scanned with total partitions in Query Profile, then investigate load order and clustering.",
    [
      3,
      4,
      2
    ]
  ],
  [
    "When a clustering key earns its cost",
    "Returns arrive months after the sale. Every load now mixes old and new dates. A one-day report reads nearly the whole table, even though only a few thousand rows survive. Finance wants evidence before paying for extra maintenance.",
    [
      "Mixed dates",
      "Recluster by day",
      "Skip unrelated ranges"
    ],
    [
      [
        "Measure natural clustering",
        "Rows loaded in date order often share narrow date ranges already. Late data can widen or overlap those ranges. Compare the same date filter over several weeks. If pruning stays strong, natural clustering may be sufficient."
      ],
      [
        "Choose a useful key",
        "A clustering key names columns or expressions whose similar values Snowflake should keep close together. Choose a frequent, selective filter on a large table. A Boolean has few groups. A precise timestamp can have millions. A day expression often suits daily reports."
      ],
      [
        "Read depth as evidence",
        "Clustering depth describes how many micro-partitions overlap along a chosen key. Lower depth is generally helpful. Inspect the depth histogram as well as the average. A small set of heavily overlapping partitions can explain slow reports on the most recent days."
      ],
      [
        "Budget for ongoing work",
        "Automatic Clustering reorganises affected data in the background as needed. Snowflake supports explicit keys. Where Optima Clustering is available, CLUSTER BY AUTO can let Snowflake choose. Verify the table’s clustering mode and pricing. Rewrites may also increase retained historical storage."
      ]
    ],
    "SELECT SYSTEM$CLUSTERING_INFORMATION(\n  'SHOP.CORE.SALES', '(SALE_DATE)'\n) AS layout_report;",
    "This inspects the candidate date key without changing the table. Find average_depth and partition_depth_histogram in the returned JSON. Suppose a pilot reduces a report from 900 partitions scanned to 90. That is 90% fewer partitions. Measure credits separately because other work can dominate runtime.",
    "Changing a key on a large existing table can trigger significant work. Measure repeat query savings against ongoing maintenance and storage, including late updates.",
    "Which candidate best fits a large table repeatedly filtered to one business day?",
    [
      "The day column",
      "A random receipt ID",
      "A paid flag present on 99% of rows"
    ],
    0,
    "Day matches the repeated predicate and groups related rows. Confirm with real query profiles before adopting it.",
    "Would you cluster a small table queried weekly?",
    "I would first measure its contribution to cost. A small scan may already be cheap. I would test clustering when repeated expensive queries can repay the maintenance.",
    [
      1,
      0
    ]
  ],
  [
    "Size a warehouse for the workload",
    "The store’s 9 a.m. dashboard takes 40 seconds when 200 people sign in together. At noon the same report finishes in two seconds. An engineer suggests doubling warehouse size. First determine where those extra 38 seconds went.",
    [
      "Queued requests",
      "Compute clusters",
      "Completed reports"
    ],
    [
      [
        "Identify the compute",
        "A virtual warehouse is a named pool of compute resources. A running cluster executes queries and can run several at once. A session chooses a warehouse. Separating scheduled transformations from interactive reports prevents the two workloads competing for the same workers."
      ],
      [
        "Scale up for demanding work",
        "Warehouse size controls the resources in each cluster. A larger size may help a large join that spills intermediate data to disk. Small queries can gain very little. Test the same inputs and include credits consumed in your comparison."
      ],
      [
        "Scale out for concurrency",
        "A multi-cluster warehouse on Enterprise Edition or higher can start extra clusters for concurrent demand. In Auto-scale mode, set a minimum and a higher maximum. Standard policy favours responsiveness. Economy tolerates more waiting to use clusters efficiently. A single query runs on one cluster."
      ],
      [
        "Account for idle time",
        "Auto-resume starts suspended compute when needed. Auto-suspend stops it after inactivity. Standard warehouse compute has a 60-second minimum each time it starts, followed by per-second billing. Repeated short bursts can cost more than expected. Watch actual metering and queue times."
      ]
    ],
    "SELECT query_id, warehouse_name,\n       queued_overload_time / 1000 AS busy_s,\n       queued_provisioning_time / 1000 AS startup_s,\n       execution_time / 1000 AS run_s\nFROM snowflake.account_usage.query_history\nWHERE warehouse_name = 'BI_WH'\n  AND start_time >= DATEADD(day, -1, CURRENT_TIMESTAMP())\nORDER BY busy_s DESC\nLIMIT 10;",
    "With access to Account Usage, inspect delayed historical records. A row with 38 seconds of overload and two seconds of execution suggests contention. Another with 38 seconds provisioning points to startup. These fields explain different parts of elapsed time.",
    "Starting more clusters during every burst adds cost. Check whether a scheduled export dominates the same time slot and could run elsewhere.",
    "Which change directly addresses many short queries waiting on busy compute?",
    [
      "Increase result retention",
      "Cluster the table by user",
      "Test more concurrent clusters"
    ],
    2,
    "Extra clusters can serve additional queries. Compare the change in queue time against the added credits.",
    "How would you defend a resize?",
    "I would record peak and typical latency, queue time, spilling and credits per completed workload. Then I would change one setting and replay comparable demand.",
    [
      9,
      7,
      10,
      5
    ]
  ],
  [
    "Explain a fast rerun without guessing",
    "A dashboard loads in eight seconds, then returns instantly. A developer credits the new warehouse size. The next morning the report is slow again. Design a test that separates reuse of a final answer from reuse of data during a scan.",
    [
      "Check saved result",
      "Scan if needed",
      "Return total"
    ],
    [
      [
        "Reuse a completed answer",
        "Snowflake persists query results. An eligible identical request can reuse the previous answer and skip execution. The query text, underlying data, permissions and relevant settings matter. Even changing an alias can prevent reuse. Functions that require fresh values can also prevent it."
      ],
      [
        "Understand the lifetime",
        "Results normally persist for 24 hours. Each eligible reuse can restart that period, up to 31 days from original execution. A table update can make the old result unsuitable for a fresh request much sooner."
      ],
      [
        "Reuse scanned data",
        "A running warehouse can keep previously read table data on local disk. A different report that scans overlapping data may benefit while still doing its own calculations. Suspension clears that warehouse cache. A separate reporting warehouse has its own cache."
      ],
      [
        "Tune the idle interval",
        "Look for repeated scans close together. Keeping compute available between dashboard refreshes may save time. For a nightly job with hours of idle time, the credits spent waiting can outweigh any benefit. Compare user latency and metered credits over a full day."
      ]
    ],
    "-- Use a dedicated test session with default settings.\nALTER SESSION SET USE_CACHED_RESULT = FALSE;\nSELECT SUM(amount) FROM shop.core.sales;\nSELECT SUM(amount) FROM shop.core.sales;\nALTER SESSION UNSET USE_CACHED_RESULT;",
    "Both SELECT statements must compute the total. In Query Profile, inspect the scan’s percentage read from cache. If 75% of an 8 GB scan came from local disk, that is 6 GB. The calculation still runs even with a high cache percentage.",
    "Turning off persisted result reuse leaves local disk caching active. The first run can already find warm data from another query on that warehouse.",
    "After a warehouse suspends, which reuse can still be possible?",
    [
      "Its local disk cache",
      "An eligible persisted result",
      "Every earlier answer forever"
    ],
    1,
    "A persisted result has a separate lifetime. A suspended warehouse loses its local cache.",
    "How would you benchmark new SQL fairly?",
    "I would hold the warehouse, input snapshot and concurrency steady, disable result reuse, alternate versions across several runs and record cache percentage alongside scan volume and runtime.",
    [
      6,
      8
    ]
  ],
  [
    "Trace a slow report from history to operator",
    "The weekly report usually finishes before the sales meeting. Today it took four minutes. Last week someone added a product lookup. Find out whether the lookup caused the slowdown before changing the pipeline.",
    [
      "Query History",
      "Query Profile",
      "Verify the fix"
    ],
    [
      [
        "Find comparable executions",
        "In Snowsight Query History, narrow the period, warehouse, user and statement. Save fast and slow query IDs. Compare warehouse size, dates selected and data volume. A month-end report and a quiet weekday may run identical SQL on very different inputs."
      ],
      [
        "Break down elapsed time",
        "Inspect compilation, provisioning, overload queue, blocking and execution time. If most time elapsed before execution, a scan rewrite may barely help. If execution dominates, open Query Profile and inspect expensive operations."
      ],
      [
        "Read the data flow",
        "Follow table scans into joins and aggregations. Look at bytes and partitions scanned, rows entering and leaving joins, and bytes spilled to local or remote storage. A join producing far more rows than its inputs deserves a check of key uniqueness."
      ],
      [
        "Check the distribution",
        "Averages can conceal the worst requests. Group similar queries by parameterized hash and warehouse size. The 95th percentile shows a duration near the slow end. Check sample size and compare equivalent time windows before and after a change."
      ]
    ],
    "SELECT query_parameterized_hash, warehouse_size,\n       COUNT(*) AS runs,\n       MEDIAN(total_elapsed_time)/1000 AS median_s,\n       PERCENTILE_CONT(0.95) WITHIN GROUP\n         (ORDER BY total_elapsed_time)/1000 AS p95_s\nFROM snowflake.account_usage.query_history\nWHERE start_time >= DATEADD(day,-7,CURRENT_TIMESTAMP())\n  AND execution_status = 'SUCCESS'\n  AND query_type = 'SELECT'\n  AND warehouse_name = 'BI_WH'\nGROUP BY 1,2\nHAVING COUNT(*) >= 20\nORDER BY p95_s DESC\nLIMIT 10;",
    "Use a role with access to Account Usage. A group with 100 runs, median 8 seconds and p95 of 180 seconds merits investigation. Open individual slow executions to find the cause. Recent history can arrive with a delay.",
    "An average can improve after failed queries disappear from the sample. This query includes successful runs only. Track errors and timeouts separately.",
    "A million receipt lines become six million rows after joining product history. What comes first?",
    [
      "Check for multiple versions per product",
      "Add clusters immediately",
      "Switch every column to text"
    ],
    0,
    "A receipt may match all historical product versions. Verify effective dates and the expected number of rows per receipt line.",
    "How would you prove the fix worked?",
    "I would compare distinct line IDs, row counts and revenue against a trusted sample, then compare execution time, scan volume and spill across similar runs.",
    [
      11,
      12
    ]
  ],
  [
    "Choose between search, acceleration and precomputation",
    "The support team looks up one receipt by ID. Finance recalculates the same daily totals. An auditor occasionally scans years of records for unusual transactions. All three reports feel slow, but each spends time on a different kind of work.",
    [
      "Identify expensive work",
      "Test one feature",
      "Compare cost and time"
    ],
    [
      [
        "Search optimization service",
        "For a highly selective lookup on a large table, Snowflake can maintain a search access path that identifies candidate micro-partitions. A scattered receipt ID is a good test. Configure only useful columns and search methods. Initial construction, storage and ongoing updates cost money."
      ],
      [
        "Query Acceleration Service",
        "QAS can offload eligible portions of large queries to serverless compute. A broad scan with a selective filter may qualify. Eligibility depends on the actual plan. Check the estimator, warehouse settings and extra credits. A query waiting on a lock gains little from more scan capacity."
      ],
      [
        "Materialized views",
        "A materialized view stores the output of a supported query over one base table. Repeated daily aggregates can read a smaller result. Snowflake maintains the view as data changes and may rewrite compatible queries to use it. Storage and refresh work add cost."
      ],
      [
        "Make the comparison fair",
        "These three features require Enterprise Edition or higher. Start with a correct query and a measured baseline. Keep source volume and warehouse size comparable. Measure maintenance during normal writes as well as query performance during reads."
      ]
    ],
    "-- Supply a query ID from the last 14 days.\nSELECT SYSTEM$ESTIMATE_QUERY_ACCELERATION(\n  '<query_id>'\n) AS estimate;",
    "Use the auditor’s query ID. Inspect the status and any estimated times. Suppose an eligible 120-second report is estimated at 45 seconds. That suggests a potential 75-second saving. Confirm with measured executions and inspect acceleration usage before promising that result.",
    "A query can be eligible for acceleration and still miss a latency target. The estimate covers potential benefits under assumed conditions. Actual resources and the remaining operators matter.",
    "Which feature can reuse stored daily totals across repeated reports?",
    [
      "Search optimization",
      "QAS",
      "A materialized view"
    ],
    2,
    "A supported aggregate can be stored once and maintained as the base table changes. Check whether actual queries use it.",
    "When would you reject a materialized view?",
    "If the source changes constantly and the summary is rarely read, refresh and storage costs can outweigh read savings. I would also check whether the definition uses unsupported joins or window functions.",
    [
      13,
      14,
      15
    ]
  ]
]
