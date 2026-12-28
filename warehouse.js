window.warehouse = {
  "Snowflake": [
    [
      "Databases, schemas and tables",
      "A table holds rows. A schema groups related tables, and a database groups schemas. Imagine the shop keeps a row for each order. The full name below tells you exactly where to look.",
      "SELECT order_id, amount\nFROM shop.raw.orders\nWHERE order_id = 42;",
      "Snowflake opens the shop database, finds the raw schema and reads the orders table. A matching row might show order 42 and amount 800.",
      "Why use a three-part name in a pipeline?",
      "It points to the same object even if the session starts in a different database or schema. The running role still needs access.",
      "https://docs.snowflake.com/en/user-guide/intro-key-concepts"
    ],
    [
      "Storage and virtual warehouses",
      "Snowflake stores your tables separately from the computers that run your SQL. A virtual warehouse is a group of those computers. The shop can load files on one warehouse while analysts use another.",
      "USE WAREHOUSE report_wh;\nSELECT COUNT(*) FROM shop.raw.orders;",
      "The report warehouse runs the count if Snowflake needs to compute it. Suspending that warehouse leaves the orders in storage.",
      "Why might you give reports and file loads separate warehouses?",
      "A big load can use all the available computing power. Separate warehouses help keep reports responsive, but both may cost money while running.",
      "https://docs.snowflake.com/en/user-guide/intro-key-concepts"
    ],
    [
      "Auto-suspend and costs",
      "A warehouse can pause after a period without work. If the shop runs one report each hour, leaving its warehouse active for the whole hour may waste credits. Credits measure compute use.",
      "CREATE WAREHOUSE practice_wh\n  WAREHOUSE_SIZE = 'XSMALL'\n  INITIALLY_SUSPENDED = TRUE\n  AUTO_SUSPEND = 120\n  AUTO_RESUME = TRUE;",
      "This example creates a paused warehouse. A query that needs compute can start it. After about two idle minutes it can pause again. Starting it consumes credits.",
      "Should every warehouse pause after a few seconds?",
      "Check how often requests arrive. Frequent restarts can add delay, lose the local data cache and incur minimum billing periods.",
      "https://docs.snowflake.com/en/user-guide/warehouses-overview"
    ],
    [
      "Stages and bulk loading",
      "A stage points to files waiting to be loaded. Assume the shop placed a CSV file in the incoming stage with a header followed by order ID and amount. COPY puts those values into a table.",
      "COPY INTO raw_orders (order_id, amount)\nFROM @incoming/orders/\nFILE_FORMAT = (TYPE = CSV SKIP_HEADER = 1)\nON_ERROR = ABORT_STATEMENT;",
      "A data line of 42,800 becomes one row. The first line of each file is ignored. An invalid numeric amount stops the load if the column requires a number.",
      "How would you investigate missing rows?",
      "Compare the files in the stage with load history. Check the path, file format, rejected rows and whether files already loaded. Avoid forcing a reload until you know how to handle duplicates.",
      "https://docs.snowflake.com/en/user-guide/data-load-overview"
    ],
    [
      "Snowpipe for arriving files",
      "If the shop uploads a file every few minutes, Snowpipe can load files in small batches. A pipe holds the COPY statement. Automatic loading also needs cloud storage events configured for the stage.",
      "CREATE PIPE orders_pipe AUTO_INGEST = TRUE AS\nCOPY INTO raw_orders\nFROM @shop_external/orders/\nFILE_FORMAT = (TYPE = CSV SKIP_HEADER = 1);",
      "With notifications set up, a new file event tells Snowpipe there is work. Snowflake manages the compute. Check load history to confirm the rows arrived.",
      "When would you choose scheduled COPY instead?",
      "For one large nightly delivery, a scheduled bulk load may be simpler. For frequent arrivals, compare the delay you can accept and the cost of each option.",
      "https://docs.snowflake.com/en/user-guide/data-load-snowpipe-intro"
    ],
    [
      "JSON, VARIANT and FLATTEN",
      "A VARIANT column can store data with nested fields. Suppose one order contains an array of two products. FLATTEN turns the items into rows so you can count sales by product.",
      "WITH orders AS (\n  SELECT PARSE_JSON('{\"id\":42,\"items\":[\"tea\",\"milk\"]}') AS doc\n)\nSELECT doc:id::INT AS order_id, f.value::STRING AS item\nFROM orders, LATERAL FLATTEN(input => doc:items) f;",
      "You get two rows, 42 with tea and 42 with milk. The double colon converts a value to the type you want.",
      "Why did revenue double after you expanded the items?",
      "The order total was repeated for every item. Sum totals once per order or calculate each line from its own price and quantity.",
      "https://docs.snowflake.com/en/sql-reference/functions/flatten"
    ],
    [
      "MERGE and duplicate orders",
      "A payment update can arrive for an order you already loaded. MERGE matches on a key and decides whether to update an existing row or insert a new one. Start with one incoming row per order.",
      "MERGE INTO orders t USING updates s\nON t.order_id = s.order_id\nWHEN MATCHED THEN UPDATE SET status = s.status\nWHEN NOT MATCHED THEN INSERT (order_id, status)\nVALUES (s.order_id, s.status);",
      "If order 42 exists, its status changes. A new order 43 is inserted. Replaying the same clean batch leaves those values unchanged.",
      "What if two updates arrive for order 42?",
      "Keep one winning update per order before merging. Rank by event time and a stable tie breaker. Conflicting matches can cause an error, and duplicate new rows can both be inserted.",
      "https://docs.snowflake.com/en/sql-reference/sql/merge"
    ],
    [
      "Streams and change tracking",
      "A stream remembers a position in a table’s change history. It lets you read what changed since that position. Create a standard stream, then let the shop insert or update a few orders.",
      "CREATE STREAM order_changes ON TABLE orders;\n-- After new changes arrive\nSELECT order_id, METADATA$ACTION, METADATA$ISUPDATE\nFROM order_changes;",
      "An update to a pre-existing order can appear as a DELETE for the old version and an INSERT for the new one. Both have the update flag set.",
      "Does reading a stream with SELECT clear it?",
      "A normal SELECT leaves the position alone. A committed write that uses the stream advances it. Give independent consumers separate streams so one job cannot advance another job’s position.",
      "https://docs.snowflake.com/en/user-guide/streams-intro"
    ],
    [
      "Tasks that process changes",
      "A task runs SQL on a schedule or when a condition is met. Here the shop records the types of changes seen in the previous lesson. Assume order_audit has two matching columns.",
      "CREATE TASK log_changes\n  WAREHOUSE = load_wh\n  SCHEDULE = '5 MINUTES'\n  WHEN SYSTEM$STREAM_HAS_DATA('order_changes')\nAS INSERT INTO order_audit\nSELECT order_id, METADATA$ACTION FROM order_changes;\nALTER TASK log_changes RESUME;",
      "Resuming enables the task. At each scheduled check it can run if the stream may have changes. A successful insert consumes the stream changes.",
      "Why is my new task doing nothing?",
      "Check whether it is suspended. Then check the condition, task history, owner permissions and warehouse availability. A skipped run differs from a failed one.",
      "https://docs.snowflake.com/en/user-guide/tasks-intro"
    ],
    [
      "Dynamic tables and target lag",
      "A dynamic table stores the output of a query and Snowflake refreshes it for you. Target lag says how far the result may fall behind its source as a goal. A shop dashboard may tolerate 15 minutes.",
      "CREATE DYNAMIC TABLE sales_by_day\n  TARGET_LAG = '15 minutes'\n  WAREHOUSE = report_wh\nAS SELECT order_date, SUM(amount) AS sales\nFROM orders GROUP BY order_date;",
      "Two orders worth 200 and 300 on one day give a total of 500 after refresh. Snowflake chooses when to refresh. A slow refresh can miss the target.",
      "When would you choose streams and tasks instead?",
      "Use a dynamic table for a result you can describe with a supported query. Use tasks and streams when you need custom steps such as writing to several destinations or calling a procedure.",
      "https://docs.snowflake.com/en/user-guide/dynamic-tables-about"
    ],
    [
      "Micro-partitions and pruning",
      "Snowflake groups rows into small storage units called micro-partitions. It keeps details such as the smallest and largest date in each one. Pruning means skipping units that cannot contain a match.",
      "SELECT SUM(amount) FROM orders\nWHERE order_date >= '2026-05-01'\n  AND order_date <  '2026-06-01';",
      "A unit containing only March orders can be skipped. A unit covering January through July may need reading. Check partitions scanned in the query profile.",
      "Would you add a clustering key to every table?",
      "First check whether large, frequent queries read too many partitions. A key can group similar values but maintaining it costs compute. Compare savings against that cost.",
      "https://docs.snowflake.com/en/user-guide/tables-clustering-micropartitions"
    ],
    [
      "Result reuse and fair timing",
      "Snowflake can return a stored result when an eligible query repeats and its inputs are unchanged. This explains why a report may take seconds the first time and feel instant the second time.",
      "ALTER SESSION SET USE_CACHED_RESULT = FALSE;\nSELECT SUM(amount) FROM orders;\nALTER SESSION SET USE_CACHED_RESULT = TRUE;",
      "The middle query skips stored result reuse. Its warehouse may still have data cached locally, so it can still run faster than on a freshly started warehouse.",
      "How would you compare two query versions fairly?",
      "Use the same data and warehouse, control result reuse, repeat both tests and inspect the profiles. Compare bytes scanned and time waiting in a queue as well as total time.",
      "https://docs.snowflake.com/en/user-guide/querying-persisted-results"
    ],
    [
      "Scale up or scale out",
      "A bigger warehouse gives one cluster more resources. A multi-cluster warehouse adds clusters to handle more queries at once. Imagine 100 people opening a dashboard at 9 am.",
      "ALTER WAREHOUSE report_wh SET\n  MIN_CLUSTER_COUNT = 1\n  MAX_CLUSTER_COUNT = 3;",
      "On an eligible edition, the warehouse can use up to three clusters as demand rises. Extra running clusters consume more credits.",
      "Would three clusters make one slow query three times faster?",
      "Extra clusters mainly help waiting queries. For one slow query, inspect scans, large joins and data spilling to disk. Then test a larger warehouse if more memory or compute could help.",
      "https://docs.snowflake.com/en/user-guide/warehouses-multicluster"
    ],
    [
      "Time Travel and zero-copy clones",
      "If a load overwrote good rows ten minutes ago, inspect an older version while it is still retained. A clone gives you a separate table to check before any repair.",
      "CREATE TABLE orders_check CLONE orders\n  AT (OFFSET => -900);\nSELECT COUNT(*) FROM orders_check;",
      "The clone starts with data from 900 seconds ago, or 15 minutes. It initially shares storage with the source. Changes can require additional storage.",
      "Why avoid replacing the live table immediately?",
      "You might lose valid orders created after the mistake. Compare by order ID and repair only affected records. Check retention and keep a recovery plan before changing production.",
      "https://docs.snowflake.com/en/user-guide/data-time-travel"
    ],
    [
      "Roles and least privilege",
      "Give people only the access needed for their job. A report reader needs to use a warehouse, reach the database and schema, and read the approved sales view.",
      "GRANT USAGE ON WAREHOUSE report_wh TO ROLE reader;\nGRANT USAGE ON DATABASE shop TO ROLE reader;\nGRANT USAGE ON SCHEMA shop.mart TO ROLE reader;\nGRANT SELECT ON VIEW shop.mart.sales TO ROLE reader;",
      "A user with the reader role active can query this view. These grants give no right to edit the source orders.",
      "A user has SELECT but still gets an access error. What do you check?",
      "Check the active role, the full object name, USAGE on its parent database and schema, and access to the chosen warehouse.",
      "https://docs.snowflake.com/en/user-guide/security-access-control-overview"
    ],
    [
      "Iceberg tables and shared storage",
      "Apache Iceberg is an open table format. It uses metadata to say which files belong to a particular version of a table. The shop may need Spark and Snowflake to read the same order data.",
      "SHOW ICEBERG TABLES IN SCHEMA shop.raw;\nSELECT COUNT(*) FROM shop.raw.orders_iceberg;",
      "The first statement lists visible Iceberg tables. The second reads an existing one. Its catalog tracks the table’s metadata so readers know which files to use.",
      "Why can two engines show different counts?",
      "Check whether both use the same catalog and snapshot, when metadata was refreshed, and whether filters and permissions match. Reading every file in a storage folder can include older versions.",
      "https://docs.snowflake.com/en/user-guide/tables-iceberg"
    ]
  ],
  "dbt": [
    [
      "From raw orders to a dbt model",
      "dbt helps you turn data already in a warehouse into useful tables and views. A SQL model is a file with a SELECT query. Suppose the shop already loaded raw.orders and you want only paid orders.",
      "-- models/paid_orders.sql\nselect order_id, amount\nfrom raw.orders\nwhere status = 'paid'",
      "Run dbt run --select paid_orders in a configured project. If one order is paid and another is pending, the model shows just the paid one. Later lessons replace fixed table names with dbt references.",
      "Does dbt fetch the orders from the shop’s website?",
      "In this setup a separate job loads them. dbt runs transformations in the warehouse and can test and document the results.",
      "https://docs.getdbt.com/docs/build/models"
    ],
    [
      "Declare your sources",
      "A source tells dbt about an input table another system loads. Here the project calls it shop, even though the actual schema is raw. YAML files use spaces to show which settings belong together.",
      "# models/sources.yml\nversion: 2\nsources:\n  - name: shop\n    schema: raw\n    tables:\n      - name: orders",
      "Use {{ source('shop', 'orders') }} in a SQL model. dbt looks up the real table name and connects this input to the model in its dependency diagram.",
      "Why declare a source instead of typing raw.orders everywhere?",
      "If the input moves, you can change its location in one place. You can also attach checks and descriptions to it and see which reports depend on it.",
      "https://docs.getdbt.com/docs/build/sources"
    ],
    [
      "Clean data in a staging model",
      "A staging model makes the raw fields easier to use. For example, the shop sometimes sends the status as PAID and sometimes as paid with extra spaces. Keep one row per order if that is what the source provides.",
      "-- models/stg_orders.sql\nselect order_id, customer_id, amount, updated_at,\n       lower(trim(status)) as status\nfrom {{ source('shop', 'orders') }}",
      "TRIM removes spaces at the ends and LOWER changes letters to lowercase. Both versions now become paid. The raw input remains untouched.",
      "Where should I calculate monthly revenue?",
      "Keep reusable cleaning steps in staging. Build a separate reporting model for the business rule, such as which statuses count toward revenue and which date to use.",
      "https://docs.getdbt.com/docs/build/models"
    ],
    [
      "Connect models with ref",
      "A reference tells dbt which model must be ready first. Here the shop wants one row per customer with their total paid amount. The meaning of one row is called the grain.",
      "-- models/customer_sales.sql\nselect customer_id, sum(amount) as sales\nfrom {{ ref('stg_orders') }}\nwhere status = 'paid'\ngroup by customer_id",
      "For customer 7, two paid orders worth 200 and 300 and one pending order worth 50 give a single row with sales of 500.",
      "Does ref rebuild the parent whenever I run the child?",
      "It records the dependency and resolves the correct database name. To also build parents, select them with dbt build --select +customer_sales.",
      "https://docs.getdbt.com/reference/dbt-jinja-functions/ref"
    ],
    [
      "Choose a view, table or ephemeral model",
      "A view stores a query. A table stores the computed rows. An ephemeral model becomes part of another model’s SQL. For a busy dashboard with an expensive total, saving the rows can help.",
      "{{ config(materialized='table') }}\nselect customer_id, sum(amount) as sales\nfrom {{ ref('stg_orders') }}\nwhere status = 'paid'\ngroup by customer_id",
      "The table keeps the last successful build’s totals. If another order arrives, rebuild to include it. A view reads its underlying inputs when queried.",
      "What would you choose for a small cleaning step used once?",
      "An ephemeral model can avoid creating another database object. A view is often easier to query directly when debugging. Weigh that against how complex the final SQL becomes.",
      "https://docs.getdbt.com/docs/build/materializations"
    ],
    [
      "Load a small CSV with seeds",
      "A seed is a small CSV stored with your project. Use it for stable lookup data such as labels for order statuses. Save this example as seeds/status_labels.csv.",
      "status,label\npaid,Payment received\npending,Waiting for payment",
      "Run dbt seed --select status_labels. The warehouse gets a table you can join using {{ ref('status_labels') }}. A code review can show exactly which labels changed.",
      "Would you put customer emails or millions of orders in a seed?",
      "No. Project files may be shared and kept in version history. Use a controlled loading process for sensitive data and large, frequently changing inputs.",
      "https://docs.getdbt.com/docs/build/seeds"
    ],
    [
      "Data tests for missing and duplicate IDs",
      "The shop expects one order per ID. Add two checks because a missing ID and a repeated ID are different problems. These tests inspect the rows in the built model.",
      "# models/orders.yml\nversion: 2\nmodels:\n  - name: stg_orders\n    columns:\n      - name: order_id\n        data_tests:\n          - not_null\n          - unique",
      "Run dbt test --select stg_orders. With IDs 42, 42 and NULL, the unique test finds a repeated value and the not_null test catches the missing one.",
      "How would you check that every order belongs to a customer?",
      "Use a relationships test from customer_id to the customers model’s ID. Add not_null separately if guest orders are forbidden.",
      "https://docs.getdbt.com/docs/build/data-tests"
    ],
    [
      "Write a business rule as a test",
      "A custom SQL data test returns rows that break a rule. Suppose the shop records refunds in another table, so a negative paid sale is a mistake.",
      "-- tests/no_negative_paid_orders.sql\nselect order_id, amount\nfrom {{ ref('stg_orders') }}\nwhere status = 'paid' and amount < 0",
      "A paid order of -20 appears in the result. With default settings, any returned row fails the test. Zero rows means this rule passed.",
      "Why might this test pass while the dashboard is empty?",
      "An empty input has no negative orders. Add a separate check for expected row volume and monitor whether fresh data arrived.",
      "https://docs.getdbt.com/docs/build/data-tests"
    ],
    [
      "Unit tests with made-up orders",
      "A unit test gives your model a few sample rows and checks the exact output. Use the customer_sales query from the ref lesson. This example catches someone accidentally removing the paid filter.",
      "unit_tests:\n  - name: exclude_pending\n    model: customer_sales\n    given:\n      - input: ref('stg_orders')\n        rows:\n          - {customer_id: 7, amount: 200, status: paid}\n          - {customer_id: 7, amount: 50, status: pending}\n    expect:\n      rows:\n        - {customer_id: 7, sales: 200}",
      "With the parent relation available, run dbt test --select test_type:unit. The test expects 200. If the filter disappears, the model returns 250 and the test fails.",
      "How does this differ from a data test?",
      "A unit test checks the calculation with inputs you control. A data test checks real warehouse rows for problems such as missing IDs.",
      "https://docs.getdbt.com/docs/build/unit-tests"
    ],
    [
      "Check whether fresh orders arrived",
      "A successful model can read old data. Source freshness asks how long it has been since the newest load. Add these settings under the orders table in your source YAML. Assume loaded_at records when a row arrived.",
      "- name: orders\n  config:\n    loaded_at_field: loaded_at\n    freshness:\n      warn_after: {count: 2, period: hour}\n      error_after: {count: 4, period: hour}",
      "Run dbt source freshness. If the newest load was three hours ago, expect a warning. At five hours, expect an error. Choose limits that fit real delivery times.",
      "Can a recent load still be incomplete?",
      "Yes. One new row can make the timestamp look recent. Compare counts or totals against the source and check for missing delivery periods.",
      "https://docs.getdbt.com/reference/commands/source"
    ],
    [
      "Reuse SQL with Jinja macros",
      "Jinja fills in parts of a query before it reaches the database. A macro is a named piece of reusable code. Suppose different tables store prices in cents.",
      "-- macros/to_dollars.sql\n{% macro to_dollars(col) %}\n  round({{ col }} / 100.0, 2)\n{% endmacro %}\n\n-- In a model\nselect {{ to_dollars('price_cents') }} as price\nfrom {{ ref('stg_items') }}",
      "For 1599 cents the query gives 15.99. Use dbt compile to inspect the SQL dbt creates. The macro receives the column name and puts it inside the formula.",
      "When might a macro make work harder?",
      "If it hides a long business rule used just once, readers must jump between files. Start with clear SQL and extract a macro when the same logic repeats.",
      "https://docs.getdbt.com/docs/build/jinja-macros"
    ],
    [
      "Incremental loads and late updates",
      "An incremental model can process only a slice of the source after the first build. On Snowflake, this example rechecks two days before the latest update and merges on order ID. Assume one current source row per order.",
      "{{ config(materialized='incremental',\n          incremental_strategy='merge', unique_key='order_id') }}\nselect * from {{ ref('stg_orders') }}\n{% if is_incremental() %}\nwhere updated_at >= (\n  select dateadd(day, -2, coalesce(max(updated_at), '1900-01-01'))\n  from {{ this }}\n)\n{% endif %}",
      "The first build reads all rows. Later builds look at the target table through this. A corrected order with a recent updated_at replaces its old version.",
      "What if an update arrives a week late with an old timestamp?",
      "The two-day filter can miss it. Use a reliable arrival timestamp, widen the window or run a targeted repair. Periodically compare results with the source.",
      "https://docs.getdbt.com/docs/build/incremental-models"
    ],
    [
      "Snapshots and changing customer details",
      "A snapshot keeps older versions when a record changes. This is called slowly changing dimension type 2. Imagine a customer moved from Pune to Delhi. Old orders should still count toward Pune.",
      "snapshots:\n  - name: customer_history\n    relation: ref('stg_customers')\n    config:\n      unique_key: customer_id\n      strategy: timestamp\n      updated_at: updated_at",
      "Run dbt snapshot regularly. When it sees a newer update, dbt closes the old version and adds a new one. Use dbt_valid_from and dbt_valid_to to find the version valid on the order date.",
      "Can a daily snapshot capture two moves between runs?",
      "It can miss the first move if the source only keeps the latest value. Capture individual changes upstream when every change matters.",
      "https://docs.getdbt.com/docs/build/snapshots"
    ],
    [
      "Microbatch by event time",
      "For a very large event table, split a build into time ranges. A daily batch works on a single day of events. Configure the upstream model’s event_time too so dbt can filter it automatically on supported adapters.",
      "{{ config(materialized='incremental',\n          incremental_strategy='microbatch',\n          event_time='event_at', begin='2026-01-01',\n          batch_size='day', lookback=2) }}\nselect event_id, event_at, order_id\nfrom {{ ref('stg_events') }}",
      "dbt builds separate daily batches from the start date on the first run. The lookback allows recent earlier batches to be processed again for late events.",
      "Why use microbatch when one large query works?",
      "A failed day can be retried separately, and smaller queries can be easier to manage. For small tables, the extra queries and setup may cost more than one build.",
      "https://docs.getdbt.com/docs/build/incremental-microbatch"
    ],
    [
      "Model contracts and breaking changes",
      "A contract sets the expected column names and data types. If a dashboard reads customer_sales, dropping sales could break it. This example assumes both columns use the Snowflake numeric type.",
      "models:\n  - name: customer_sales\n    config:\n      materialized: table\n      contract: {enforced: true}\n    columns:\n      - {name: customer_id, data_type: number}\n      - {name: sales, data_type: number}",
      "A model that returns total_sales instead of sales fails the contract check. To rename safely, coordinate the change with report owners or offer a new model version.",
      "Can a contract detect if pending orders count as sales?",
      "The name and type may still match. Add a unit test for the paid filter and compare totals against a trusted report.",
      "https://docs.getdbt.com/docs/mesh/govern/model-contracts"
    ],
    [
      "Slim CI and downstream checks",
      "Continuous integration, or CI, checks changes before the team accepts them. A previous production manifest describes the last deployed project. dbt can compare it with your new code and select affected models.",
      "dbt build --select state:modified+ --defer --state ./prod_state",
      "With the previous manifest.json in prod_state, dbt selects changed resources and their downstream dependents. In a clean test schema, deferred references can use existing production parents.",
      "Why does the plus sign appear after modified?",
      "A change in stg_orders could break customer_sales. The trailing plus includes descendants. A leading plus includes ancestors. Keep CI writes in a separate schema.",
      "https://docs.getdbt.com/reference/node-selection/methods"
    ]
  ],
  "Airflow": [
    [
      "Your first Airflow DAG",
      "Airflow coordinates work. A DAG is a plan that shows which tasks run and in what order. This small Airflow 3 example uses the public SDK, the tools you import to write workflows. Later snippets assume the same imports and a DAG context.",
      "from airflow.sdk import DAG, task\n\nwith DAG('shop_demo', schedule=None) as dag:\n    @task\n    def greet():\n        print('Ready to check orders')\n\n    greet()",
      "Save the file in your DAG folder and trigger shop_demo manually. The task log shows Ready to check orders. A DAG run is one execution of the plan.",
      "Why can’t a DAG contain a loop of dependencies?",
      "If load waits for check and check waits for load, neither can start. Use a new scheduled run for recurring work or a retry for a temporary failure.",
      "https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/dags.html"
    ],
    [
      "Task order and parallel work",
      "Dependencies tell Airflow what must finish first. Suppose you already created four tasks. Once the shop file lands, you can check the number of rows and the total amount independently.",
      "load >> [check_rows, check_total]\n[check_rows, check_total] >> publish",
      "Both checks become eligible after load succeeds. They can run together if enough resources are free. By default publish waits for both to succeed.",
      "If check_total fails, must I load the file again?",
      "If the original file and table are still valid, fix the failed check or its input and rerun only affected tasks. Repeating a load without safeguards could duplicate rows.",
      "https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/tasks.html"
    ],
    [
      "Scheduler, executor and workers",
      "The scheduler checks which tasks are ready. The executor arranges where work will run. In a distributed setup, workers do that work. A task can wait even after all earlier tasks succeed.",
      "airflow config get-value core executor",
      "The command shows the configured executor. For a queued task, check whether workers can take work from its queue and whether the executor reported an error.",
      "What is the difference between scheduled, queued and running?",
      "Scheduled means Airflow found the task ready. Queued means it was sent for execution. Running means execution started. Use the state to decide whether to inspect scheduling limits or worker logs.",
      "https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/overview.html"
    ],
    [
      "TaskFlow and XCom",
      "TaskFlow links Python functions decorated with @task. A small return value can travel between tasks through Airflow’s XCom system. Here the first task returns an order count.",
      "@task\ndef count_orders():\n    return 320\n\n@task\ndef check_rows(n):\n    if n == 0:\n        raise ValueError('No orders')\n\ncheck_rows(count_orders())",
      "Airflow records the dependency when it reads the DAG. During the run, the first task returns 320 and the second passes. Try returning zero to see the failure path.",
      "How would you pass a 5 GB file between tasks?",
      "Store the file in shared storage. Pass a short path or table name through XCom. A different worker may run the next task, so a local file path can fail.",
      "https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/xcoms.html"
    ],
    [
      "Schedules and data intervals",
      "For daily sales, process the completed day. A data interval is the time range one run should read. This example explicitly asks for midnight-to-midnight windows in UTC.",
      "from airflow.sdk import CronDataIntervalTimetable\nimport pendulum\n\nwith DAG('daily_orders',\n         start_date=pendulum.datetime(2026, 1, 1, tz='UTC'),\n         schedule=CronDataIntervalTimetable('0 0 * * *', timezone='UTC'),\n         catchup=False) as dag:\n    greet()",
      "Using the greet task from the first example, a run for May 4 becomes eligible after midnight on May 5. If the worker starts late, the intended window remains May 4.",
      "Why use a window with an open end?",
      "Use order_time >= start and order_time < end. An order exactly at midnight then belongs to the next day only. Check the timetable because a trigger schedule can have a zero-length window.",
      "https://airflow.apache.org/docs/apache-airflow/stable/authoring-and-scheduling/timetable.html"
    ],
    [
      "Catchup and backfill",
      "Catchup lets the scheduler create missed runs for a time-based DAG. Backfill lets you choose a historical range yourself. Suppose an error affected the first three days of May.",
      "airflow backfill create --dag-id daily_orders \\\n  --from-date 2026-05-01 --to-date 2026-05-03 \\\n  --max-active-runs 2 --dry-run",
      "The dry run previews candidate dates without running the work. Before a real backfill, check existing run states and the chosen reprocessing behavior. The limit keeps at most two backfill runs active together.",
      "Why can a backfill accidentally repeat today’s data?",
      "If task code reads the current date, every historical run can request today. Use each run’s data interval and write only its intended output.",
      "https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/backfill.html"
    ],
    [
      "Retries and timeouts",
      "If a shop API is briefly unavailable, a retry may work. Set a delay so the service has time to recover and a timeout so a stuck request cannot run forever. Here fetch_orders is your API helper.",
      "from datetime import timedelta\n\n@task(retries=2, retry_delay=timedelta(minutes=5),\n      execution_timeout=timedelta(minutes=10))\ndef fetch():\n    return fetch_orders()",
      "A first attempt plus two retries means at most three attempts. Each attempt has its own ten-minute limit. A successful first attempt ends the task.",
      "Should you retry an invalid password or missing column?",
      "Repeated attempts rarely fix those problems. Flag the configuration or schema error for repair. Save retries for temporary faults and ensure a repeat cannot double-write orders.",
      "https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/tasks.html"
    ],
    [
      "Idempotent writes",
      "Idempotent means running the same job twice with the same input leaves the same result. Imagine a worker saves orders and stops before it can tell Airflow it succeeded. Its retry must be safe.",
      "-- Example SQL run by a load task\nMERGE INTO orders t USING daily_batch s\nON t.order_id = s.order_id\nWHEN MATCHED THEN UPDATE SET amount = s.amount\nWHEN NOT MATCHED THEN INSERT (order_id, amount)\nVALUES (s.order_id, s.amount);",
      "With one input row per ID, order 42 is inserted on the first run. On a repeat, the same row gets the same amount. The order count stays stable.",
      "Can a merge still overwrite newer values during a backfill?",
      "Yes. Compare source and target update times before overwriting, or rebuild only the affected date partition. Deduplicate the input and verify counts afterward.",
      "https://airflow.apache.org/docs/apache-airflow/stable/best-practices.html"
    ],
    [
      "Sensors and waiting for files",
      "A sensor waits for a condition, such as the arrival of a shop file. A rescheduling sensor releases its worker between checks. This snippet uses a helper that checks shared storage.",
      "@task.sensor(poke_interval=60, timeout=3600, mode='reschedule')\ndef wait_for_orders():\n    return file_exists('orders/ready.flag')\n\nwait_for_orders()",
      "Airflow checks about once a minute and stops waiting after an hour. In a daily job use a dated marker so yesterday’s marker cannot satisfy today’s check.",
      "How can you tell that the file finished uploading?",
      "Have the producer write a completion marker after upload and validation. Check for the correct date, and verify the file size or row count before publishing.",
      "https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/sensors.html"
    ],
    [
      "Branching and trigger rules",
      "Suppose the shop sends an empty file on holidays. A branch chooses whether to load rows or record an empty delivery. The unused path is skipped. Both paths lead to one summary task.",
      "@task.branch\ndef route(n):\n    return 'load' if n > 0 else 'record_empty'\n\n@task(trigger_rule='none_failed_min_one_success')\ndef summary():\n    print('Delivery checked')\n\nroute(0) >> [load, record_empty] >> summary()",
      "Assume the two existing tasks have IDs load and record_empty. Zero rows selects record_empty. If it succeeds, summary can run even though load was skipped.",
      "Why did my summary get skipped with the default rule?",
      "The default expects every parent to succeed. After a branch, one path is usually skipped. This rule accepts skips as long as at least one parent succeeds and none fails.",
      "https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/dags.html"
    ],
    [
      "Dynamic task mapping",
      "You may receive two files today and twenty tomorrow. Dynamic mapping creates a separate task instance for each file once the list becomes available during the run.",
      "@task\ndef list_files():\n    return ['north.csv', 'south.csv']\n\n@task\ndef inspect_file(path):\n    print(path)\n\ninspect_file.expand(path=list_files())",
      "The list task produces two names. Airflow creates two mapped instances with separate logs. If one fails, you can investigate that file by its map index.",
      "What if the shop sends 100,000 files?",
      "Group files into manageable batches and pass references to those batches. Check mapping limits and cap parallel work so the scheduler and storage service can keep up.",
      "https://airflow.apache.org/docs/apache-airflow/stable/authoring-and-scheduling/dynamic-task-mapping.html"
    ],
    [
      "Pools and concurrency",
      "A pool limits how many tasks can use a shared service at once. Imagine the shop API allows four requests at a time. Create a pool called shop_api with four slots and assign the relevant tasks to it.",
      "@task(pool='shop_api', pool_slots=1)\ndef read_region(region):\n    return fetch_region(region)\n\nread_region.expand(region=['N', 'S', 'E', 'W', 'Central'])",
      "Assuming each task makes one request at a time, at most four of these tasks can run together. The fifth waits for a slot. Other limits may reduce that number.",
      "Does this enforce four requests per second?",
      "A pool caps simultaneous tasks. Fast tasks can finish and free slots several times a second. Use a rate limiter for a strict requests-per-second rule.",
      "https://airflow.apache.org/docs/apache-airflow/stable/administration-and-deployment/pools.html"
    ],
    [
      "Connections and secrets",
      "A connection stores settings such as a host and credentials under a name. An administrator can keep the details in a secrets backend. Retrieve them inside a running task and keep secrets out of logs.",
      "from airflow.sdk import Connection\n\n@task\ndef verify_setup():\n    conn = Connection.get('shop_api')\n    if not conn.host:\n        raise ValueError('Missing API host')",
      "The task checks whether the saved connection includes a host without printing credentials. It does not call the shop API, so success only confirms the configuration check.",
      "Why avoid looking up credentials at the top of a DAG file?",
      "Airflow reads DAG files repeatedly. Top-level calls can slow that process and expose secrets to components that do not need them. Look up the connection only when work runs.",
      "https://airflow.apache.org/docs/apache-airflow/stable/howto/connection.html"
    ],
    [
      "Asset-aware scheduling",
      "A report can start when its input is ready. In Airflow 3 an asset is a named data resource. The producer signals an update after success, and a consumer can use that signal as its schedule.",
      "from airflow.sdk import Asset\norders = Asset('s3://shop/clean/orders')\n\n@task(outlets=[orders])\ndef publish_orders():\n    save_validated_orders()\n\n# In the producer DAG, call publish_orders().\n# In the consumer DAG, set schedule=[orders].",
      "Once the producer task saves valid orders and succeeds, Airflow can schedule the consumer. A failed or skipped task sends no successful update. Airflow relies on your code to write and verify the file.",
      "How would you wait for both orders and payments?",
      "Set schedule=[orders, payments] using two assets. For a daily report, also check both deliveries refer to the same business date before joining them.",
      "https://airflow.apache.org/docs/apache-airflow/stable/authoring-and-scheduling/asset-scheduling.html"
    ],
    [
      "Deferrable operators and triggerers",
      "An export may take 40 minutes even though starting it takes one second. A deferrable operator can hand the waiting part to the triggerer, a process that watches for events. The worker is then free for other work.",
      "# For an operator that supports deferral\nwait = ExportSensor(\n    task_id='wait_for_export',\n    deferrable=True\n)",
      "ExportSensor stands for a compatible provider sensor. Supply its required connection and job details. A triggerer watches the export and Airflow schedules the task to resume when the event arrives.",
      "Why might many tasks stay deferred?",
      "Check triggerer health and capacity, access to the external service and whether the expected event occurred. Confirm the chosen operator supports deferral.",
      "https://airflow.apache.org/docs/apache-airflow/stable/authoring-and-scheduling/deferring.html"
    ],
    [
      "Debug a green DAG with missing data",
      "A successful run can still leave a blank report. Airflow uses the final tasks, called leaves, to decide the overall run state. A cleanup task that always runs can hide an earlier failure if it is the only leaf.",
      "# Assume cleanup has trigger_rule='all_done'\nload >> check_sales >> publish\nload >> cleanup",
      "Here publish remains a separate final task. If load fails, the normal success rules block check_sales and publish. Cleanup may finish, but the unsuccessful publishing path remains visible.",
      "What would you investigate if yesterday’s dashboard is empty?",
      "Check the intended time range, task states and logs. Compare source and target counts, check the last successful load and inspect the report filter. Add a validation task that fails on an unexpected empty day.",
      "https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/dag-run.html"
    ]
  ]
};
