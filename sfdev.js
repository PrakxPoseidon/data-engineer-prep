window.sfdev=[
[
"Trace a failed SELECT through the role hierarchy",
"Asha can open the warehouse and see the sales database. Her dashboard still reports insufficient privileges on ORDERS. A teammate offers to give her ACCOUNTADMIN. Find the smallest missing permission instead.",
["User session","Active roles","Object privileges"],
[
["Identify the caller","A user signs in, then a session uses a primary role and possibly secondary roles. Check the role in the failing connection. A dashboard can use a different default role from your worksheet even when both use your login."],
["Walk the object path","For this query, think of four gates. USAGE on the warehouse allows compute. USAGE on the database and schema allows you to reach the table. SELECT lets you read the rows. Seeing an object name alone proves little."],
["Follow inheritance uphill","Grant a narrow access role to a job role. The job role inherits the access role’s privileges. Reading the grant backwards is a common mistake. Account roles can combine privileges across databases. Database roles are scoped to their database and can be granted to account roles."],
["Separate owners and readers","OWNERSHIP gives control of an object. Keep that responsibility separate from dashboard access. In a managed access schema, grant decisions are centralized with the schema owner or a role with MANAGE GRANTS. Agree who approves future grants when new tables arrive."]
],
`SELECT CURRENT_USER(), CURRENT_ROLE(), CURRENT_WAREHOUSE();
SHOW GRANTS TO ROLE SALES_READER;
SHOW GRANTS OF ROLE SALES_READER;

-- Sandbox administrator with appropriate grant authority
GRANT USAGE ON WAREHOUSE BI_WH TO ROLE SALES_READER;
GRANT USAGE ON DATABASE SHOP TO ROLE SALES_READER;
GRANT USAGE ON SCHEMA SHOP.SALES TO ROLE SALES_READER;
GRANT SELECT ON TABLE SHOP.SALES.ORDERS TO ROLE SALES_READER;
GRANT ROLE SALES_READER TO ROLE BI_ANALYST;`,
"Assume these roles already exist. TO shows privileges assigned to SALES_READER. OF shows who inherits it. If BI_ANALYST is Asha’s active role, retry the original query with that role and BI_WH. Verify an unrelated payroll table remains inaccessible.",
"A future grant covers new objects. Check existing tables separately and review grants inherited through other roles before declaring access removed.",
"Which role inherits the SELECT privilege in the last statement?",["BI_ANALYST","Every role in SHOP","Only the role that issued the grant"],0,"The recipient follows TO ROLE. Inheritance moves from SALES_READER to BI_ANALYST.",
"How would you investigate a permissions failure without broadening production access?",
"Reproduce the session context, inspect direct and inherited privileges at every gate, then request only the missing grant. Test both an allowed query and a forbidden one.",[62,60]
],
[
"Show each support team only the data it needs",
"Support in Pune should see tickets from India. Most agents need the issue description but never the customer’s email address. A supervisor needs both. One shared table must support both experiences.",
["Tag sensitive fields","Filter rows","Mask values"],
[
["Describe the data with tags","A tag is a named piece of metadata. For example, attach a sensitivity tag with value CONTACT to email columns. This helps you find fields across schemas and review coverage as new datasets arrive. A label alone leaves the underlying values readable."],
["Choose column-level protection","Column-level security controls the values a query can see. Dynamic masking evaluates a policy when someone queries the column. External tokenization can move sensitive values to a separate tokenization system. Choose based on where the original data may be stored."],
["Decide which records survive","A row access policy returns a Boolean decision per row. The example assumes access to India only. A larger system can map roles to permitted regions in a controlled lookup table. Snowflake evaluates the row access policy before masking."],
["Test the visible value","A masking policy can return the original email for authorized supervisors and a replacement string for everyone else. Keep input and output types compatible. You can attach a policy directly or use tag-based masking for columns of the matching type."]
],
`-- Sandbox with an existing TICKETS table and roles
CREATE ROW ACCESS POLICY india_tickets AS (r VARCHAR)
RETURNS BOOLEAN -> r = 'IN';
ALTER TABLE tickets ADD ROW ACCESS POLICY india_tickets
  ON (country);
CREATE MASKING POLICY hide_email AS (v VARCHAR)
RETURNS VARCHAR ->
  IFF(IS_ROLE_IN_SESSION('SUPERVISOR'), v, 'hidden');
ALTER TABLE tickets MODIFY COLUMN email
  SET MASKING POLICY hide_email;`,
"For one IN ticket and one US ticket, both users see one row. An agent sees hidden. A user with SUPERVISOR active sees the original email. Both still need SELECT. Use a dedicated test table because this policy filters all readers.",
"The same column cannot appear in both policy signatures on this table. Here country drives filtering and email drives masking. Also test null country codes.",
"What happens if you apply only the CONTACT tag with no associated policy?",["Emails disappear","Values stay readable to existing readers","All rows are filtered"],1,"A tag describes a field. An enforcement policy applies the access rule.",
"How would you prove this design works?",
"Test combinations of agent, supervisor and unrelated roles against known countries. Compare visible ticket IDs first, then check email values and aggregate counts. Repeat with inherited roles enabled.",[61,63,64,65]
],
[
"Explain a credit spike before resizing anything",
"The month-end bill rose 40%. Your main warehouse ran for fewer hours. An overnight file load and a new data service launched last week. Finance wants a cause and a control that will prevent another surprise.",
["Separate charges","Measure workloads","Apply controls"],
[
["Read the bill by category","Compute, storage and billable data transfer have different drivers. Compare equivalent billing periods and contract rates. Retained historical data can raise storage charges. Moving data across regions can add transfer costs even when query counts stay flat."],
["Break down compute","Warehouses consume credits by size, active clusters and running time. Each start has a 60-second minimum, followed by per-second billing for standard warehouse operation. Serverless services have their own meters. Cloud services charges can be adjusted at the daily account level."],
["Optimize for completed work","Compare credits per completed batch with runtime and queue time. If a warehouse costs twice as much per hour but finishes in a third of the time, it can save credits. Check billing minimums, idle time and whether another job keeps it running."],
["Choose the right control","A resource monitor can notify, suspend after running queries finish, or suspend immediately and cancel work on assigned warehouses. A budget can alert on projected consumption across supported services including serverless features. Define who responds before selecting a threshold."]
],
`SELECT service_type, SUM(credits_used) AS credits
FROM snowflake.account_usage.metering_history
WHERE start_time >= DATEADD(day, -7, CURRENT_DATE())
  AND start_time < CURRENT_DATE()
GROUP BY service_type
ORDER BY credits DESC;`,
"With access to ACCOUNT_USAGE, this ranks service categories for seven complete calendar days in your session time zone. If warehouse credits fall by 20 and serverless credits rise by 60, total metered usage grows by 40 credits. Repeat with the preceding week to verify the change.",
"Metering can lag and raw credits can differ from billed credits after adjustments. A monitor threshold can also be exceeded before the suspension takes effect.",
"A serverless feature keeps spending after BI_WH is suspended. Why?",["The monitor is broken","Serverless work uses BI_WH","Warehouse monitors do not govern serverless consumption"],2,"Identify the serverless service separately and use supported budget alerts and service-specific controls.",
"How do you cut cost without hurting morning reports?",
"Protect the reporting deadline, isolate the expensive service, compare cost per run and test one change at a time. Use early warnings before any disruptive suspension.",[69,68,66,67,70]
],
[
"Turn a worksheet into a tested dbt project",
"Every Monday, two analysts paste different versions of a revenue query into Snowsight. One includes cancelled orders. Build a repeatable model, give the team one definition and make a bad result easy to detect.",
["Workspace files","Deploy project","Run and test"],
[
["Define the dependency","A dbt model is a SQL SELECT stored in a project. Use ref to refer to another model by name. dbt uses these links to construct the dependency graph. Declare raw tables as sources so an upstream change is easy to trace."],
["Prepare a development target","In a Snowflake workspace create a dbt project, check dbt_project.yml and configure the dev target in profiles.yml. Choose a development schema, role and warehouse. Confirm the role can read the source and create output objects in that schema."],
["Deploy the reviewed version","Save the SQL file under models and add data tests in a YAML file. Deploy the workspace project as a DBT PROJECT object. Execution uses deployed content. Editing a workspace file alone leaves the deployed project unchanged."],
["Run, inspect and schedule","A run builds selected models. A test checks assertions. A build can combine resources and tests in dependency order. Inspect run results and sample the output before scheduling a Snowflake task. Choose an execution role with the same required privileges."]
],
`-- models/paid_daily.sql in the project
SELECT order_day, SUM(amount) AS revenue
FROM {{ ref('stg_orders') }}
WHERE status = 'paid'
GROUP BY order_day

-- Separately in a SQL worksheet after deployment
EXECUTE DBT PROJECT sales_project
  ARGS='build --select +paid_daily --target dev';`,
"Assume stg_orders exists as a model. The leading plus includes its upstream dependencies. Two paid rows of 40 and 60 and one cancelled row of 20 on the same day should produce 100. Add unique and not_null tests on order_day and a separate reconciliation against the paid source.",
"A unique output day cannot detect duplicate input orders. Add a uniqueness test on order_id upstream if one row represents one order.",
"You changed a model in the workspace, but the scheduled object still runs old SQL. What should you inspect first?",["Deployment version","Warehouse size","Result formatting"],0,"Check the deployed project and the task’s target before debugging the SQL logic.",
"How would you release this revenue change safely?",
"Build in dev, reconcile totals including cancelled and duplicate cases, deploy the reviewed version, then verify the scheduled execution and its target schema.",[71,72]
],
[
"Give a partner live data without sending CSV files",
"A distributor needs daily stock counts. Another partner wants the same report but has no Snowflake account. Both should see only approved fields. Your team must understand who pays for each query.",
["Secure view","Share","Consumer query"],
[
["Publish a narrow contract","Start with a secure view exposing only approved columns and rows. Keep partner-specific filters explicit. A secure view protects implementation details, but the projection and predicates still decide what data leaves your boundary."],
["Understand a direct share","The provider grants access to selected objects through a share. A same-region consumer creates an imported database from it and queries shared data read-only. Storage stays with the provider. The consumer normally supplies compute. Cross-region delivery can involve replication and additional charges."],
["Create a reader account when needed","A provider can create a managed reader account for a customer without their own Snowflake account. Add that account to the share, configure its imported database, roles, users and warehouse, then test with a local reader role. The provider pays for reader warehouse use."],
["Manage the whole lifecycle","Apply warehouse auto-suspend and a resource monitor in the reader account. Monitor activity and review entitlements. When a contract ends, remove access and retire unused reader resources. Revocation stops future access but cannot retrieve exported files."]
],
`-- Provider sandbox, existing database and schema
CREATE SECURE VIEW shop.partner.stock AS
SELECT sku, available_qty
FROM shop.core.inventory
WHERE distributor_id = 42;
CREATE SHARE stock_42;
GRANT USAGE ON DATABASE shop TO SHARE stock_42;
GRANT USAGE ON SCHEMA shop.partner TO SHARE stock_42;
GRANT SELECT ON VIEW shop.partner.stock TO SHARE stock_42;
SHOW GRANTS TO SHARE stock_42;`,
"This prepares the share without adding a recipient. Check that only the intended view is exposed. After authorization, add the approved consumer account and have its administrator create the imported database. Test with a SKU belonging to another distributor.",
"Adding a second distributor to this exact share exposes distributor 42’s stock. Use separate contracts or tested account-based filters.",
"Who pays for warehouse queries inside a provider-created reader account?",["Snowflake","The provider","The distributor automatically"],1,"Reader compute is charged to the provider, so usage limits belong in the rollout plan.",
"When would you choose a reader account?",
"When the recipient lacks its own account and needs read-only access. I would agree on a usage allowance, set controls and assign responsibility for support and removal.",[73,74]
],
[
"Choose a Snowpark transformation, a UDF or a procedure",
"A pricing team needs a discount formula in many reports. The nightly pipeline must also validate orders and write an audit record. The team wants Python, but those two jobs have different execution needs.",
["Build a plan","Calculate values","Coordinate writes"],
[
["Build a Snowpark plan","Snowpark provides APIs for Python, Java and Scala. DataFrame operations such as filter and select build a plan. An action such as collect triggers evaluation and brings results to the client. Aggregate first or write results in Snowflake to avoid a large transfer."],
["Reuse a calculation","A scalar user-defined function returns one value for each input row. Call it inside a SQL expression. A table function can produce multiple rows. Prefer built-in functions for simple operations unless a named business rule improves consistency across consumers."],
["Coordinate a workflow","A stored procedure can run several statements, modify tables and return a status or result. Invoke it with CALL. Decide whether it runs with owner’s or caller’s rights. Review which objects the executing role can change, particularly for owner’s rights procedures."],
["Make failure behavior explicit","A procedure with several writes is not automatically atomic. For related DML, start and complete the transaction in the same scope, handle failures with rollback and keep DDL outside that transaction. Make retries safe by recording a stable batch identifier."]
],
`CREATE TEMPORARY FUNCTION discounted(
  price NUMBER(12,2), pct NUMBER(5,2)
) RETURNS NUMBER(12,2)
AS $$ ROUND(price * (1 - pct / 100), 2) $$;

SELECT column1 AS price, discounted(column1, 10) AS net
FROM VALUES (100), (45), (NULL);`,
"The rows map to 90, 40.50 and NULL. A missing price remains unknown. In Snowpark Python you can execute this SELECT through session.sql and call collect on this tiny result. A separate procedure could validate and persist a full batch.",
"A discount above 100 creates a negative price. Decide whether to reject that record or flag it upstream instead of silently changing the rule.",
"Which object best fits a reusable expression in SELECT?",["A task","A warehouse","A scalar UDF"],2,"A scalar UDF fits a row-level expression. A procedure fits coordinated operations.",
"How do you avoid processing a batch twice after a timeout?",
"Check the recorded batch state and design a deterministic merge. Commit the target write and completion record together. Coordinate concurrent workers so only one owns that batch.",[75,76,77,78]
],
[
"Read lake files or manage an Iceberg table?",
"A partner drops Parquet files into cloud storage. Analysts want access today. Next quarter, a second engine may update those records. Decide whether listing files is enough or whether the engines need a shared table history.",
["Cloud files","Metadata","SQL readers"],
[
["Understand an external table","An external stage points Snowflake to the file location. An external table stores file metadata and exposes file records through VALUE and optional typed virtual columns. Reads scan the external files. The external table itself is read-only."],
["Keep the file list current","New files have to become visible to the external table’s metadata. Configure supported event notifications for automatic refresh or schedule a manual refresh. Use a consistent folder layout and partition expressions so filters can exclude unnecessary files."],
["Understand an Iceberg snapshot","Apache Iceberg defines a table format. Its metadata tracks schemas, snapshots, manifests and the data files belonging to each committed state. A reader can follow one consistent snapshot while another job prepares a change. Old files may still exist in storage."],
["Agree on catalog ownership","The catalog identifies the current table metadata. Choose a Snowflake-managed or supported external catalog configuration and verify which engines can commit changes. Check storage permissions, refresh behavior and feature support before promising multi-engine writes."]
],
`-- Existing external table over Parquet files
ALTER EXTERNAL TABLE lake.raw.shipments REFRESH;
SELECT METADATA$FILENAME AS file_name,
       COUNT(*) AS rows_seen,
       COUNT(VALUE:shipment_id) AS ids_seen
FROM lake.raw.shipments
GROUP BY METADATA$FILENAME;`,
"Suppose file A has 100 records with 100 IDs and file B has 60 records with only 55 non-null SQL values at that path. The count difference points to B. Inspect missing fields, case and explicit JSON nulls before blaming ingestion.",
"Pointing an external table at an Iceberg data directory can include files excluded by the current snapshot. Use the Iceberg catalog to read committed table state.",
"Which mechanism identifies the files belonging to a committed Iceberg version?",["Snapshot metadata and manifests","The newest filename","A refreshed warehouse cache"],0,"A directory can contain historical files. The snapshot records which files participate in that version.",
"What would you choose for immutable daily drops?",
"An external table can be sufficient when queries are occasional and refresh delay is acceptable. For transactional changes across engines, evaluate Iceberg with a compatible catalog and test competing writes.",[79,80]
],
[
"Route a business question to the right Cortex tool",
"A support manager asks how many refunds occurred last month, what the refund policy says and why customers complain. One question needs an exact count, another needs documents, and the third needs interpretation of free text.",
["Identify the question","Choose evidence","Check the answer"],
[
["Use Cortex Analyst for structured metrics","Cortex Analyst turns natural-language questions into SQL using a semantic view or supported semantic model. Define what counts as a refund, which timestamp matters and how tables join. Check generated SQL against trusted examples before treating answers as reporting metrics."],
["Use Cortex Search for documents","Split policy text into useful passages and retain document IDs, effective dates and source links. A search service indexes the data and combines semantic and keyword matching. Retrieve relevant passages, check dates and cite the evidence. Retrieval alone cannot establish which version is legally current."],
["Use Cortex AI Functions for text","SQL functions can classify, summarize or generate text with models. AI_CLASSIFY maps an input to supplied labels. AI_COMPLETE can generate an explanation from retrieved material. Keep numeric totals in SQL and give the model a way to report insufficient evidence."],
["Evaluate each stage independently","For Analyst compare returned metrics against verified queries. For Search measure how often the right document appears among the first results. For classification use labeled tickets, inspect mistakes by category and estimate credits on a small sample before processing every row."]
],
`SELECT ticket_id,
       AI_CLASSIFY(body,
         ['refund', 'delivery', 'other']) AS prediction
FROM VALUES
  (1, 'Where is my parcel?'),
  (2, 'Please return my payment.')
AS tickets(ticket_id, body);`,
"With an authorized role and supported region, inspect the returned classification objects. Delivery and refund are plausible labels respectively. Compare with human judgments. A ticket mentioning a refund does not prove a refund payment occurred.",
"Cortex Search uses owner’s rights. Limit what the service indexes and who may query it. A user’s direct access to the original table is a separate permission check.",
"Which tool should answer how many completed refunds occurred last month?",["Document search","Analyst over a verified refund metric","A summary of complaints"],1,"Completed payments are structured facts. Validate the status filter, business time zone and unique refund key in SQL.",
"How would you handle an answer based on an expired policy?",
"Inspect retrieval first. Filter by effective dates, confirm the index is current and return source references. If no active document is present, withhold the claim and escalate for review.",[81,82,83]
]
]
