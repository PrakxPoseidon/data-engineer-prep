const sfCore=[
['Keep a dashboard fresh with dynamic tables',
'At 09:00 the orders team changes a payment from pending to paid. At 09:06 the sales dashboard is still blank. An analyst says the job runs every five minutes. You find a five-minute target lag. Are those the same promise?',
['Order updates','Refresh query','Store totals'],[
['Describe the result','A dynamic table stores the result of a SELECT. You tell Snowflake which rows should be there. Snowflake follows the source dependencies and schedules refreshes. Here we assume orders already holds one current row per order. If it holds every update, choose the latest version first.'],
['Read the clock','Target lag describes how far the output should trail its upstream sources. Snowflake aims to meet it. Start times can vary and a long refresh can miss the target. Compare the latest successful data timestamp with source changes before blaming the dashboard.'],
['Follow the chain','With TARGET_LAG = DOWNSTREAM an intermediate table can follow the needs of consuming dynamic tables. Without a scheduled downstream consumer it has no periodic demand of its own. Give the final reporting table a time target.'],
['Choose how to refresh','A full refresh recalculates the result. Incremental refresh processes changes and the portions of the query they affect. AUTO lets Snowflake choose at creation. Inspect the selected mode and refresh history. A small change that touches many groups can still be expensive.']
],`CREATE DYNAMIC TABLE paid_by_store
  TARGET_LAG = '5 minutes'
  WAREHOUSE = transform_wh
  REFRESH_MODE = AUTO
AS SELECT store_id, SUM(amount) AS revenue
   FROM orders
   WHERE status = 'paid'
   GROUP BY store_id;`,
'Store A has one paid order worth 60 and one pending order worth 40. The first result is 60. When the second order becomes paid, the next successful refresh covering that change shows 100. If there are no paid rows for B, there is no B row.',
'A refresh that takes eight minutes cannot reliably meet a five-minute freshness goal. A shorter target alone can increase cost without fixing the slow query.',
'What should you inspect first when a five-minute target is missed?',['The client font settings','Refresh history, duration and upstream freshness','Whether every query starts exactly on the hour'],1,'Find where the delay entered the chain. If the source is current and refreshes succeed, compare the dashboard cache timestamp too.',
'When would you choose streams and tasks instead?','I would use a dynamic table for a result expressible as a supported query. For an explicit MERGE, ordered procedural steps or a side effect like sending a notification, I would review a task graph with a stream. I would test recovery after a missed run in either design.',[42,45]],
['Stop a join from doubling sales','Finance sees ₹400 for a ₹100 order. A developer joined two payments to two shipment records, then added the order amount. Rebuild the report so each order contributes exactly once.',
['Two detail feeds','Group by order','One order row'],[
['Name the grain','Grain means what one row stands for. Orders has one row per order. Payments has one per payment attempt. A shipment table might contain one row per parcel. Draw those three boxes before deciding which key belongs in each join.'],
['Count matching pairs','A JOIN produces matching pairs. Order 7 has payments 60 and 40 and two shipments. Each payment matches both shipments. That makes four pairs, so the same order total appears four times. DISTINCT on amount could erase two legitimate equal payments.'],
['Reduce before joining','GROUP BY order_id turns each detail feed into one row per order. WITH gives each calculation a name so you can run and inspect it separately. A CTE is a query building block. It does not guarantee that Snowflake saves an intermediate table.'],
['Protect missing rows','Start from orders and LEFT JOIN the summaries to retain orders with no matches. Put a payment status test inside the payment CTE. A WHERE condition on the right after the outer join may remove unpaid orders.']
],`WITH paid AS (
  SELECT order_id, SUM(amount) AS received
  FROM payments WHERE status = 'ok'
  GROUP BY order_id
), sent AS (
  SELECT order_id, COUNT(*) AS parcels
  FROM shipments GROUP BY order_id
)
SELECT o.order_id, o.total,
       COALESCE(p.received, 0) AS received,
       COALESCE(s.parcels, 0) AS parcels
FROM orders o
LEFT JOIN paid p ON o.order_id = p.order_id
LEFT JOIN sent s ON o.order_id = s.order_id;`,
'For order 7 you should see one row with total 100, received 100 and parcels 2. An unpaid order with no shipment gets two zeros. This assumes successful payment amounts are known and missing matches mean zero.',
'If orders itself has duplicate IDs, these joins will still duplicate the result. Test the parent key independently.',
'What is the raw pair count for three payments and four parcels on the same order?',['7','4','12'],2,'Each of the three payment rows matches all four parcels. Aggregate both sides to remove this multiplication.',
'How would you prove that your fix worked?','I would check uniqueness in each summary, compare result row count with the order count, reconcile total revenue with the source, then test an unpaid order, a split payment and two equal payment amounts.',[59,57,56]],
['Rank tied results and compare neighbours','Two sellers both earned 90. The awards team wants the top two distinct revenue levels. Operations needs exactly two names for a call. The same leaderboard must answer both questions.',
['Seller totals','Window rules','Selected ranks'],[
['Preserve the detail','A window calculation looks at related rows and returns a value on each input row. PARTITION BY region restarts the calculation per region. ORDER BY revenue DESC puts the largest sale first. It does not guarantee final display order.'],
['Read the gaps','For 100, 90, 90 and 70, RANK gives 1, 2, 2, 4. DENSE_RANK gives 1, 2, 2, 3. Both reward ties. The difference is whether the two second-place results consume two positions before the next rank.'],
['Choose a winner','ROW_NUMBER always assigns separate positions. Add seller_id as a stable tie breaker for the call list. Adding that same field to the award ranking would split tied sellers. QUALIFY filters after the window values are computed.'],
['Look beside the row','LAG reads a preceding row and LEAD reads a following one in the window order. At an edge the default is NULL. With descending revenue the previous seller may have higher revenue. For month-over-month growth, order by time instead and check for missing months.']
],`SELECT seller_id, revenue,
  RANK() OVER (ORDER BY revenue DESC) AS place_no,
  DENSE_RANK() OVER (ORDER BY revenue DESC) AS tier,
  ROW_NUMBER() OVER (ORDER BY revenue DESC, seller_id) AS pos,
  LAG(revenue) OVER (ORDER BY revenue DESC, seller_id) AS prior_amt,
  LEAD(revenue) OVER (ORDER BY revenue DESC, seller_id) AS next_amt
FROM VALUES ('A',100),('B',90),('C',90),('D',70)
  AS sellers(seller_id,revenue)
QUALIFY tier <= 2 ORDER BY pos;`,
'A, B and C receive awards. C still sees 70 as next_amt because the window was calculated before QUALIFY removed D. Change the filter to pos <= 2 to call only A and B.',
'If the source contains multiple days for each seller, sum the period first. Otherwise individual days can take multiple awards.',
'Which expression returns exactly two sellers when there are at least two rows and revenue ties?',['ROW_NUMBER with a unique tie breaker and a cutoff of 2','DENSE_RANK up to 2','RANK up to 2'],0,'A unique position gives a fixed row count. Both ranking functions can include extra ties.',
'How do you handle a missing sales month in a LAG calculation?','I create a calendar at monthly grain and join each seller to the expected months. I distinguish an unavailable feed from a true zero before calculating changes.',[54,53,49,51,52,58]],
['Read a JSON basket without losing orders','Your checkout service puts the whole basket into one JSON value. The dashboard shows only one of two orders after a new item report launches. One order contained no products.',
['VARIANT payload','Expand items','Reconcile quantities'],[
['Find the shape','VARIANT can hold an object, an array or a scalar. Inspect a few actual payloads before typing a path. The colon starts a path from the column and a dot moves deeper. JSON key case matters, even when unquoted SQL column names are case insensitive.'],
['Change the grain','LATERAL lets FLATTEN read the current parent row. For an array it produces a row per element. INDEX gives its zero-based position and VALUE contains the element. Carry the parent ID along so you can put the pieces back together.'],
['Keep an empty parent','An empty array normally produces no rows. OUTER => TRUE produces a placeholder when expansion yields zero rows. A missing path can also produce an empty expansion. Inspect the original value before treating every empty result as an empty basket.'],
['Convert deliberately','Cast scalar text to a number before adding it. TRY_TO_NUMBER lets invalid text become SQL NULL. Keep a separate count of rejected quantities before publishing a total. Otherwise SUM can quietly skip an item.']
],`WITH baskets AS (
  SELECT column1 AS id, PARSE_JSON(column2) AS payload
  FROM VALUES (7,'{"items":[{"qty":2},{"qty":3}]}'),
              (8,'{"items":[]}')
)
SELECT b.id, COUNT(f.index) AS item_lines,
       SUM(TRY_TO_NUMBER(f.value:qty::STRING)) AS units
FROM baskets b,
LATERAL FLATTEN(INPUT => b.payload:items, OUTER => TRUE) f
GROUP BY b.id ORDER BY b.id;`,
'Order 7 yields two item lines and five units. Order 8 yields zero lines and NULL units. There is no numeric value to sum. In this example the original array is known to be empty, so the business could choose to display zero.',
'COUNT(*) includes the placeholder. Counting the array index avoids that extra item.',
'What does COUNT(*) return for order 8 after this expansion?',['0','1','2'],1,'The placeholder keeps the parent visible and counts as one output row.',
'How would you diagnose a sudden fall in units?','I would compare parent counts, array lengths and invalid quantity counts by source version. If the key changed from qty to Qty, valid-looking rows could all produce NULL.',[48,50]],
['Make a MERGE safe to replay','Order 42 is already at version 8. A network retry sends versions 6 and 9 twice. The target should end at 9 and stay there when the entire batch runs again.',
['Incoming changes','Pick one version','Merge by key'],[
['Separate identity from freshness','The order ID tells us which entity to update. A source version tells us which state is newer. An arrival timestamp can be misleading after a retry. Agree with the producer on a stable ordering rule before choosing the latest record.'],
['Choose one source row','A target row matched by conflicting source updates can produce a nondeterministic merge error. Even an empty target can receive multiple copies of a new key. Use ROW_NUMBER and QUALIFY inside USING to keep one winner per order.'],
['Guard existing state','Match by order ID. Check the version in WHEN MATCHED so an older change cannot overwrite current state. A version test inside ON could classify an older record as a new order and insert it again.'],
['Test a replay','Idempotent means applying the same input again leaves the same business state. Compare the key count, version and amount before and after replay. Track rejected rows separately. The example assumes unique target keys and non-null source versions.']
],`MERGE INTO current_orders t
USING (
  SELECT order_id, version_no, amount
  FROM order_changes
  QUALIFY ROW_NUMBER() OVER (
    PARTITION BY order_id
    ORDER BY version_no DESC, event_id DESC
  ) = 1
) s ON t.order_id = s.order_id
WHEN MATCHED AND s.version_no > t.version_no THEN
  UPDATE SET version_no = s.version_no, amount = s.amount
WHEN NOT MATCHED THEN
  INSERT (order_id, version_no, amount)
  VALUES (s.order_id, s.version_no, s.amount);`,
'Version 9 wins the batch. Since 9 is greater than 8, the row updates once. On replay 9 is equal to 9 so no update fires. A new order would insert once. Here event_id is a stable agreed tie breaker.',
'If two messages disagree on the same version and no trustworthy ordering exists, quarantine the conflict. Picking an arbitrary winner hides a source defect.',
'The target is at version 10 and only version 7 arrives. What changes?',['A second order is inserted','The row goes back to 7','The target stays at 10'],2,'The ID matches and the version guard fails. Neither branch writes a row.',
'How would you handle deletes that can arrive late?','I would keep the winning version and a deleted flag. Consumers filter deleted orders after ranking. A physical delete without a stored version could let an older update recreate an order.',[55]]
]
