window.relSQL = [
  [
    [
      "Name the result before grouping",
      "A chain asks for daily takings by shop. The input records each receipt. The result should have one row per shop and trading day. Each column in GROUP BY becomes part of that address. Rows with the same address contribute to one total.",
      "WITH sales(shop, day_no, amount) AS (\n  VALUES ('A',1,40), ('A',1,60), ('A',2,15), ('B',1,20)\n)\nSELECT shop, day_no, sum(amount) AS takings\nFROM sales\nGROUP BY shop, day_no\nORDER BY shop, day_no",
      "Shop A has 100 on day 1 and 15 on day 2. Shop B has 20 on day 1. Four receipts became three groups.",
      "Add the receipt ID to the grouping and each receipt becomes its own group. Remove the day and A becomes one row worth 115. Both queries run. Only one answers the original question."
    ],
    [
      "Count activity, values or people",
      "An app recorded four visits. One visitor returned and one browsed anonymously. Before reporting a user count, decide what the system actually observed. COUNT(*) counts records, COUNT(column) counts known entries and DISTINCT within COUNT collapses repeated known values.",
      "WITH visits(user_id) AS (\n  VALUES (11), (11), (29), (NULL)\n)\nSELECT count(*) AS visits,\n       count(user_id) AS signed_in_visits,\n       count(DISTINCT user_id) AS known_users\nFROM visits",
      "The output is 4 visits, 3 visits with an ID and 2 different known IDs. The anonymous visit could belong to anyone.",
      "Replacing every missing ID with one artificial ID invents a single extra customer. Report anonymous traffic separately instead of claiming a precise total user count."
    ],
    [
      "Weight the average correctly",
      "Two delivery zones report average fees. One handled three orders and one handled a single order. Giving both zones equal weight answers a question about typical zones. A question about the typical order requires each order to have equal weight.",
      "WITH fees(zone, amount) AS (\n  VALUES ('A',10), ('A',20), ('A',30), ('B',80)\n)\nSELECT sum(amount) AS revenue,\n       avg(amount) AS per_order,\n       sum(amount) * 1.0 / count(amount) AS check_avg\nFROM fees",
      "Revenue is 140 across four orders, giving 35 per order. Averaging the zone means of 20 and 80 would give 50.",
      "When building a daily summary for future rollups, store both the sum and the count of known fees. Round the final displayed average after combining the days."
    ],
    [
      "Find the range and the row behind it",
      "A support lead wants the shortest and longest wait, plus the ticket responsible for the longest delay. MIN and MAX return values from a column. To retrieve a related field from a winning row, Trino also offers max_by.",
      "WITH tickets(ticket, minutes) AS (\n  VALUES ('T9',3), ('T2',42), ('T7',12)\n)\nSELECT min(minutes) AS shortest,\n       max(minutes) AS longest,\n       max_by(ticket, minutes) AS slow_ticket\nFROM tickets",
      "The waits range from 3 to 42 minutes. T2 supplies the maximum. Taking MAX(ticket) separately would choose T9 by text order.",
      "If two tickets tie, max_by alone does not express a tie rule. To report one reproducible winner, order by minutes descending and ticket ID ascending, then take one row."
    ],
    [
      "Decide when to discard rows",
      "A sales bonus applies only to shops with at least 100 in settled revenue. A pending charge should never contribute. WHERE decides which receipts enter the calculation. HAVING decides which completed totals survive.",
      "WITH sales(shop, paid, amount) AS (\n  VALUES ('A',true,60), ('A',true,45),\n         ('B',true,40), ('B',false,90)\n)\nSELECT shop, sum(amount) AS settled\nFROM sales\nWHERE paid\nGROUP BY shop\nHAVING sum(amount) >= 100",
      "Shop A contributes 60 and 45, reaching 105. Shop B loses its pending 90 before grouping and reaches only 40. The output is A with 105.",
      "Moving a condition such as amount >= 100 into WHERE loses both of A’s smaller payments. To inspect a missing shop, temporarily remove HAVING and check the intermediate totals."
    ],
    [
      "Compare a receipt with its group",
      "A fraud analyst wants to flag a payment above its account’s usual amount. A plain aggregate collapses each account to one row and loses the payment details. A window aggregate attaches the account number you calculated to each payment, preserving the input rows.",
      "WITH charges(acct, amount) AS (\n  VALUES ('A',20), ('A',80), ('B',40)\n)\nSELECT acct, amount,\n       avg(amount) OVER (PARTITION BY acct) AS usual\nFROM charges\nORDER BY acct, amount",
      "The results are A 20 50, A 80 50 and B 40 40. Payment 80 stands above its account mean.",
      "This baseline includes the payment being examined. For live decisions use only prior records, with a stable ordering, or a future payment can influence an earlier decision."
    ],
    [
      "Estimate how many groups will exist",
      "Cardinality here means how many distinct groups the engine must track. Ten million events grouped by country might form 80 groups. Add user ID and the same input may need millions of groups. Estimate this before promising an inexpensive dashboard.",
      "WITH events(region, user_id) AS (\n  VALUES ('N',1), ('N',1), ('N',2), ('S',1)\n)\nSELECT count(DISTINCT region) AS regions,\n       count(DISTINCT user_id) AS users,\n       count(DISTINCT ROW(region,user_id)) AS pairs\nFROM events",
      "There are 2 regions, 2 users and 3 observed pairs. The pair S and 2 never occurs.",
      "Multiplying independent counts gives an upper bound here. Real dimensions are often related. Inspect actual combinations and the largest groups before allocating resources."
    ],
    [
      "Estimate unique visitors at scale",
      "With billions of visits, tracking every unique ID can cost too much memory. Trino’s approx_distinct uses HyperLogLog, a compact statistical summary of hashed values. Repeated copies of the same ID do not keep increasing its estimate.",
      "WITH visits(uid) AS (\n  VALUES (41), (41), (52), (63), (63)\n)\nSELECT count(DISTINCT uid) AS exact_users,\n       approx_distinct(uid) AS estimated_users\nFROM visits",
      "The exact result is 3. Expect an estimate close to 3. This tiny example illustrates the interface, not the accuracy on your full workload.",
      "Trino documents about 2.3% standard error by default. An individual estimate can miss by more. For weekly visitors, merge daily approx_set sketches and read cardinality. Summing daily counts double counts repeat visitors."
    ],
    [
      "Sort after the totals exist",
      "A dashboard has room for two shops. Sales wants the two largest totals and expects the same shops every time the data is unchanged. Group first, sort the totals and provide a second key that resolves ties.",
      "WITH sales(shop, amount) AS (\n  VALUES ('A',20), ('A',50), ('B',70), ('C',90)\n)\nSELECT shop, sum(amount) AS revenue\nFROM sales\nGROUP BY shop\nORDER BY revenue DESC, shop ASC\nLIMIT 2",
      "C leads with 90. A and B both sell 70. Shop name puts A first, so the second row is A with 70.",
      "If everyone sharing second place deserves a bonus, LIMIT 2 is the wrong rule. Rank the grouped results by revenue alone and keep the qualifying ranks, then sort names for display."
    ],
    [
      "Measure the slow tail of a service",
      "An average can hide a small group of very slow requests. The 95th percentile estimates a threshold at or below which roughly 95% of observations fall. Trino can estimate multiple percentiles together using a constant array of fractions.",
      "WITH requests(ms) AS (\n  VALUES (10), (10), (10), (10), (10),\n         (10), (10), (10), (10), (900)\n)\nSELECT approx_percentile(\n         CAST(ms AS bigint), ARRAY[0.50, 0.95]\n       ) AS latency_ms\nFROM requests",
      "Nine requests take 10 ms. The median should be around 10 and the high percentile should expose the 900 ms tail. With ten observations, one request shifts an entire tenth of the sample.",
      "Do not average daily p95 numbers for a monthly report. Recompute over the requests or merge compatible distribution summaries."
    ],
    [
      "Pack a delivery history into one row",
      "A support page wants one row per parcel with the sequence of scans attached. array_agg collects values without losing repeats. Order inside the call defines the list a reader will see.",
      "WITH scans(parcel, seq, step) AS (\n  VALUES (8,3,'sent'), (8,1,'packed'), (8,2,'packed')\n)\nSELECT parcel, array_agg(step ORDER BY seq) AS history\nFROM scans\nGROUP BY parcel",
      "Parcel 8 gets [packed, packed, sent]. Two packing scans might reveal a retry. Using DISTINCT would erase that evidence.",
      "One parcel with millions of events can create an enormous result value. If the page only shows the last ten, first rank the records per parcel, keep ten and then assemble them in the intended order."
    ],
    [
      "Turn attribute rows into a lookup",
      "A device reports settings as key and value rows. To answer a request for one device, combine those rows with map_agg. A map lets a reader retrieve a setting by name without depending on the order in which settings arrived.",
      "WITH settings(device, k, v) AS (\n  VALUES (7,'mode','eco'), (7,'unit','C')\n)\nSELECT device, map_agg(k,v) AS options,\n       element_at(map_agg(k,v),'mode') AS mode_name\nFROM settings\nGROUP BY device",
      "Device 7 has two entries. Looking up mode returns eco. A missing key queried with element_at would give NULL.",
      "Reject missing keys and settle duplicate names before collecting. If a setting changed twice, rank by change time and a unique sequence, then keep one version per device and key."
    ],
    [
      "Order inside the aggregate",
      "An audit asks for a timeline that excludes debug messages but still reports the total number of raw events. FILTER applies a condition to one aggregate only. ORDER BY inside that aggregate controls the values within the result.",
      "WITH logs(tick, seq, msg) AS (\n  VALUES (2,3,'done'), (1,2,'debug'), (1,1,'start')\n)\nSELECT count(*) AS raw_events,\n       array_agg(msg ORDER BY tick, seq)\n         FILTER (WHERE msg <> 'debug') AS timeline\nFROM logs",
      "The raw count is 3 and the timeline is [start, done]. A WHERE filter would have reduced the raw count to 2 as well.",
      "An outer ORDER BY sorts finished result rows. It cannot establish the internal order in an array. Include a stable sequence when timestamps tie."
    ],
    [
      "Count a condition explicitly",
      "A quality dashboard needs both the number of bad readings and the number still missing. Trino’s count_if increments only when its condition evaluates to true. Unknown values can be counted separately with an explicit missing-value test.",
      "WITH readings(temp) AS (\n  VALUES (2), (7), (11), (NULL)\n)\nSELECT count(*) AS received,\n       count_if(temp > 5) AS too_hot,\n       count_if(temp IS NULL) AS missing\nFROM readings",
      "Four readings arrived. Two exceeded 5 and one was missing. The missing reading contributes to neither side of a known temperature comparison.",
      "The high-temperature rate is 2/3 among measured rows or 2/4 across all arrivals. State the denominator. COUNT(temp > 5) would count false results as well as true ones."
    ],
    [
      "Compute several measures in one pass",
      "A finance report should show gross sales and net sales together. Refunds arrive as positive amounts with a type code. A CASE expression inside SUM determines what each record contributes to each measure.",
      "WITH ledger(kind, amount) AS (\n  VALUES ('sale',90), ('refund',20), ('fee',3)\n)\nSELECT sum(CASE WHEN kind='sale' THEN amount ELSE 0 END) AS gross,\n       sum(CASE WHEN kind='sale' THEN amount\n                WHEN kind='refund' THEN -amount\n                ELSE 0 END) AS net\nFROM ledger",
      "Gross sales are 90. Net sales are 70. The fee is outside both definitions.",
      "Check the upstream sign convention before negating refunds. If refunds already arrive negative, another minus would turn a refund into revenue. Track unrecognised event types separately."
    ]
  ],
  [
    [
      "Three ways a field can look empty",
      "A shop sends no coupon for some orders, an empty coupon field for others and the literal code 0 for a promotion. Trino distinguishes a missing value, a zero-length string and a string containing a digit. Inspect the raw input before deciding which states should be combined.",
      "WITH orders(id, code) AS (\n  VALUES (1,NULL), (2,''), (3,'0')\n)\nSELECT id, code IS NULL AS missing,\n       length(code) AS characters\nFROM orders ORDER BY id",
      "Order 1 is missing and its length is NULL. Order 2 is present with length 0. Order 3 is present with length 1.",
      "Blank fields can contain spaces. Inspect trimmed and original lengths before treating them as empty. A numeric zero can also mean a legitimate free order."
    ],
    [
      "Reason about an unknown answer",
      "A driver needs an active account and a verified licence. If the account is inactive, verification cannot change the final answer. If the account is active and verification is missing, the answer remains unknown. SQL boolean expressions have three possible states.",
      "WITH checks(active, verified) AS (\n  VALUES (false,NULL), (true,NULL)\n)\nSELECT active, active AND verified AS both_ok,\n       active OR verified AS either_ok,\n       NOT verified AS rejected\nFROM checks ORDER BY active",
      "For inactive, the results are false, NULL and NULL. For active, they are NULL, true and NULL.",
      "WHERE keeps only true rows. Negating an unknown does not create a confirmed rejection. Build separate queues for verified, rejected and still unreviewed records."
    ],
    [
      "Test for absence directly",
      "A parcel is open when it has a dispatch time and no delivery time. Equality compares two known values. Comparing a value to NULL with the equals sign evaluates to unknown, even when the field is itself NULL. Use a presence test for this rule.",
      "WITH parcels(id, sent, arrived) AS (\n  VALUES (1,10,NULL), (2,11,14), (3,NULL,NULL)\n)\nSELECT id FROM parcels\nWHERE sent IS NOT NULL AND arrived IS NULL",
      "Only parcel 1 qualifies. Parcel 2 arrived. Parcel 3 has not even been sent.",
      "If both fields sometimes disappear because the feed is late, a missing timestamp alone cannot prove operational status. Check the freshness of the source before escalating a delivery issue."
    ],
    [
      "Track completeness alongside volume",
      "A partner delivers exactly the expected number of accounts, yet the email campaign reaches fewer people. Compare the number of rows with the number of populated values. Subtracting the second count from the first gives the number of missing fields.",
      "WITH accounts(email) AS (\n  VALUES ('a@example.org'), (NULL), (''), (NULL)\n)\nSELECT count(*) AS accounts,\n       count(email) AS present,\n       count(*) - count(email) AS missing\nFROM accounts",
      "The three counts are 4, 2 and 2. The empty string is present to SQL even though the campaign cannot send to it.",
      "Completeness is different from validity. Test blank strings, bad formats and duplicate contact addresses separately. A non-null count alone cannot prove that the account is reachable."
    ],
    [
      "Measure only the known observations",
      "Two stores each submit a daily report. Store A knows two transaction amounts. Store B has a row but no amount. SUM and AVG skip missing numeric inputs. When nothing usable remains, these aggregates return NULL.",
      "WITH sales(shop, amount) AS (\n  VALUES ('A',10), ('A',NULL), ('A',30), ('B',NULL)\n)\nSELECT shop, sum(amount), avg(amount), count(amount)\nFROM sales GROUP BY shop ORDER BY shop",
      "A reports sum 40, average 20 and count 2. B reports NULL, NULL and 0. B did submit a row.",
      "A store with no input rows at all will not form a group. To detect missing deliveries, start with a complete store list and join the submitted aggregates to it."
    ],
    [
      "Decode fake missing values",
      "An older sensor cannot send a missing temperature, so its vendor sends -999. That ordinary number will affect every average unless you translate the vendor convention first. Keep the original code for investigation.",
      "WITH sensor(raw_temp) AS (\n  VALUES (20), (-999), (24)\n)\nSELECT avg(raw_temp) AS raw_mean,\n       avg(CASE WHEN raw_temp = -999 THEN NULL\n                ELSE raw_temp END) AS clean_mean\nFROM sensor",
      "The raw mean is about −318.33. After removing the sentinel from the calculation, the mean is 22 across two actual readings.",
      "Apply the rule only to sources and fields where the vendor documents it. Another feed may use the same number for a real measurement or a different failure category."
    ],
    [
      "When two missing keys meet",
      "A customer feed and a payment feed both contain an unknown reference. With ordinary equality the missing references do not match. An inner join drops unmatched rows. A left join retains the left record and supplies missing right-side fields.",
      "WITH customers(cid, ref) AS (VALUES (1,9), (2,NULL)),\n     payments(pid, ref) AS (VALUES (10,9), (11,NULL))\nSELECT c.cid, p.pid\nFROM customers c LEFT JOIN payments p ON c.ref=p.ref\nORDER BY c.cid",
      "Customer 1 matches payment 10. Customer 2 gets NULL for pid. An inner join would return just the first pair.",
      "IS NOT DISTINCT FROM would match two missing keys. That can pair every unidentified customer with every unidentified payment. Only use null-safe equality when the business meaning truly permits it."
    ],
    [
      "Pick the first available value",
      "A dispatch label should prefer a delivery phone, fall back to an account phone and otherwise request manual contact. COALESCE checks its arguments in written order and returns the first non-null result. The available choices need compatible types.",
      "WITH orders(id, delivery, account_phone) AS (\n  VALUES (1,'101','202'), (2,NULL,'303'), (3,NULL,NULL)\n)\nSELECT id, coalesce(delivery,account_phone,'review') AS contact\nFROM orders ORDER BY id",
      "The selected contacts are 101, 303 and review. If all arguments were missing, the expression would return NULL.",
      "An empty string wins over a valid later phone. Normalize blank fields before choosing the fallback. Keep the source of the chosen number for support investigations."
    ],
    [
      "Protect a ratio using NULLIF",
      "A marketing campaign had no visitors. A conversion rate with a zero denominator has no meaningful value. NULLIF returns NULL when its arguments are equal and otherwise returns the first argument. Use it to protect the division.",
      "WITH campaigns(id, buyers, visits) AS (\n  VALUES (1,2,8), (2,0,0), (3,0,6)\n)\nSELECT id, 100.0 * buyers / nullif(visits,0) AS pct\nFROM campaigns ORDER BY id",
      "The results are 25%, NULL and 0%. Campaign 3 had a chance to convert visitors. Campaign 2 had no traffic.",
      "Replacing all missing rates with zero silently changes averages. To combine campaigns, sum compatible buyer counts and visit counts before dividing."
    ],
    [
      "Clean first, then fall back",
      "A parcel system receives names with spaces and blank labels. TRIM removes surrounding spaces, NULLIF converts an empty result to missing, and COALESCE chooses the first usable label. Applying the steps in this order gives a consistent display.",
      "WITH parcels(id, nickname, full_name) AS (\n  VALUES (1,'  ',' Asha '), (2,NULL,''), (3,' Jo ','Joe')\n)\nSELECT id, coalesce(nullif(trim(nickname),''),\n                    nullif(trim(full_name),''),\n                    'Guest') AS label\nFROM parcels ORDER BY id",
      "The labels are Asha, Guest and Jo. The padded blank no longer blocks Asha from being selected.",
      "Guest is useful for display but dangerous as a join key. All missing names would collapse into one artificial identity. Preserve the original customer ID."
    ],
    [
      "Carry forward the last known reading",
      "A sensor reports only when its value changes. For each snapshot, you want the latest known value up to that point. Trino’s last_value can skip missing values. An explicit frame prevents a future reading from leaking into the past.",
      "WITH readings(tick, x) AS (\n  VALUES (1,NULL), (2,8), (3,NULL), (4,5)\n)\nSELECT tick, last_value(x) IGNORE NULLS OVER (\n  ORDER BY tick ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\n) AS known\nFROM readings ORDER BY tick",
      "The four outputs are NULL, 8, 8 and 5. No past value exists at tick 1. Tick 3 inherits 8.",
      "Partition by sensor in a multi-device feed. Add a maximum allowed age when an old reading should expire. A disconnected device can otherwise appear healthy indefinitely."
    ],
    [
      "Understand missing rows in a union",
      "Two files each report one unknown region. UNION removes duplicate output rows. For that purpose, two missing values in the same column position can count as duplicates. UNION ALL keeps all incoming rows.",
      "WITH a(region) AS (VALUES ('N'), (NULL)),\n     b(region) AS (VALUES ('S'), (NULL)),\n     merged AS (SELECT region FROM a UNION SELECT region FROM b),\n     stacked AS (SELECT region FROM a UNION ALL SELECT region FROM b)\nSELECT (SELECT count(*) FROM merged) AS unique_rows,\n       (SELECT count(*) FROM stacked) AS all_rows",
      "The merged result has N, S and one NULL, giving 3. The stacked result has 4 rows.",
      "Adding a different file name to each input changes the comparison. The two NULL rows would then have different file names and both would survive UNION."
    ],
    [
      "Count unique values with a missing bucket",
      "An analyst lists distinct regions and sees three rows. A second analyst counts distinct regions and reports two. The apparent disagreement comes from whether the missing category participates in the final count.",
      "WITH orders(region) AS (\n  VALUES ('East'), ('East'), ('West'), (NULL), (NULL)\n)\nSELECT count(DISTINCT region) AS known_regions,\n       (SELECT count(*) FROM\n         (SELECT DISTINCT region FROM orders) AS d) AS buckets\nFROM orders",
      "The distinct list contains East, West and one NULL. Counting its rows gives 3. COUNT(DISTINCT region) skips missing inputs and gives 2.",
      "If a report needs an unknown bucket, keep a separate missing indicator or count the distinct rows explicitly. A replacement label can collide with a real region name."
    ],
    [
      "Follow a missing value through arithmetic",
      "Finance calculates order margin as revenue minus cost. A missing cost makes the entire margin expression missing. SUM then skips that expression. This can hide an incomplete order even when the query returns a perfectly ordinary number.",
      "WITH orders(revenue,cost) AS (\n  VALUES (100,70), (50,NULL)\n)\nSELECT sum(revenue-cost) AS known_margin,\n       sum(revenue)-sum(cost) AS separate_totals,\n       count(revenue-cost) AS measured\nFROM orders",
      "The first margin is 30. Separate sums give 150 minus 70, or 80. Only one order had both inputs.",
      "These expressions stop being interchangeable when inputs are missing. Agree whether to exclude incomplete records, estimate the cost or stop publication. Report how many records were measured."
    ],
    [
      "Find the hidden unknown in NOT IN",
      "A blocklist has a known ID and a missing ID. For another customer, NOT IN must establish that the customer differs from every element. It cannot prove a difference from an unknown value. The result is unknown and WHERE drops the row.",
      "WITH buyers(id) AS (VALUES (1), (2)),\n     blocked(id) AS (VALUES (2), (NULL))\nSELECT b.id,\n       b.id NOT IN (SELECT id FROM blocked) AS passes\nFROM buyers b ORDER BY b.id",
      "Buyer 1 gets NULL and buyer 2 gets false. Filtering directly on passes would return nobody.",
      "Use a correlated NOT EXISTS with equality when you mean no matching ID. Decide separately whether to reject missing buyer IDs and whether a malformed blocklist should halt processing."
    ]
  ],
  [
    [
      "Draw the matching pairs first",
      "An order has two items and two coupons. The warehouse stores those lists separately. A join pairs every eligible left row with every eligible right row. Trace the pairs before putting a SUM above them.",
      "WITH items(ord, item) AS (\n  VALUES (8,'book'), (8,'pen')\n), coupons(ord, code) AS (\n  VALUES (8,'A'), (8,'B')\n)\nSELECT i.item, c.code\nFROM items i JOIN coupons c ON i.ord=c.ord\nORDER BY i.item, c.code",
      "Book pairs with A and B. Pen also pairs with A and B. Two input rows on each side produce four output rows.",
      "Sharing an order does not prove a coupon applied to each item. Request an item-to-coupon link for that question. To compare order totals, aggregate each list by order before joining."
    ],
    [
      "Agree on identity before converting types",
      "Your payments system sends text keys, while the account table stores integers. Trino does not silently convert text into numbers for equality. Choose a common representation after confirming that leading zeros have no business meaning.",
      "WITH payments(ref) AS (\n  VALUES ('007'), ('7'), ('bad')\n), accounts(id) AS (VALUES (7))\nSELECT p.ref, a.id\nFROM payments p LEFT JOIN accounts a\n  ON try_cast(p.ref AS integer)=a.id\nORDER BY p.ref",
      "Both 007 and 7 match account 7. The malformed key becomes NULL and remains visible without a match.",
      "If 007 and 7 refer to different customers, this conversion falsely merges them. Count failed conversions separately and standardise the key upstream to avoid casting every row on each read."
    ],
    [
      "Check the parent before trusting the link",
      "A customer ID should uniquely identify a customer. An order may hold that customer ID as a foreign key. In data lake exports the intended relationship might be documented without being enforced. Validate both uniqueness and missing links.",
      "WITH customers(id) AS (VALUES (1), (1), (2)),\n     orders(ord, cid) AS (VALUES (10,1), (11,3))\nSELECT o.ord, count(c.id) AS matches\nFROM orders o LEFT JOIN customers c ON c.id=o.cid\nGROUP BY o.ord ORDER BY o.ord",
      "Order 10 finds two parent records. Order 11 finds zero. Both break the expectation of one match per order.",
      "The check assumes order IDs are unique too. Test them first. If anonymous purchases are valid, define an exception for optional missing foreign keys."
    ],
    [
      "Predict join size from frequency",
      "A shared key with many occurrences on both sides can dominate a large job. For an inner equality join, multiply the frequencies for each matching non-null key and sum the products. This tells you the output size before you materialise it.",
      "WITH a(k) AS (VALUES (1),(1),(2)),\n     b(k) AS (VALUES (1),(1),(1),(2)),\n     x AS (SELECT k,count(*) AS n FROM a GROUP BY k),\n     y AS (SELECT k,count(*) AS n FROM b GROUP BY k)\nSELECT sum(x.n*y.n) AS expected_pairs\nFROM x JOIN y ON x.k=y.k",
      "Key 1 contributes six pairs. Key 2 contributes one. The expected result contains seven rows.",
      "Inspect the largest products individually. A key such as unknown may produce billions of combinations and overload one worker even if most keys are unique."
    ],
    [
      "Use an inner join for confirmed matches",
      "A payout should cover only orders with recorded delivery. An INNER JOIN keeps matching pairs. It drops orders without a delivery record and delivery records without an order. Use qualified aliases so the reader knows which system supplied each field.",
      "WITH orders(id, fee) AS (VALUES (1,30),(2,40)),\n     delivered(order_id, rider) AS (VALUES (2,'Ali'),(3,'Jo'))\nSELECT o.id, d.rider, o.fee\nFROM orders o INNER JOIN delivered d\n  ON o.id=d.order_id",
      "Only order 2 qualifies. Ali earns 40. Order 1 and the delivery for order 3 disappear from this payout list.",
      "Multiple delivery scans can multiply payouts. Use EXISTS when only confirmation is needed, or select one authorised delivery event before attaching its rider."
    ],
    [
      "Keep the complete list on the left",
      "A planning report must show every warehouse, including those without shipments. Put the list of expected warehouses on the left. A LEFT JOIN returns each matching pair and supplies one row with missing right-side fields when no match exists.",
      "WITH sites(id) AS (VALUES (1),(2)),\n     shipments(ship_id, site) AS (VALUES (31,1),(32,1))\nSELECT s.id, count(h.ship_id) AS shipped\nFROM sites s LEFT JOIN shipments h ON s.id=h.site\nGROUP BY s.id ORDER BY s.id",
      "Site 1 has two shipments and site 2 has zero. The placeholder row for site 2 has a missing ship_id.",
      "COUNT(*) counts that placeholder as one. Count a right-side field guaranteed to be present for every actual shipment. Check for duplicate site IDs before grouping."
    ],
    [
      "List the records that never arrived",
      "Three shops should submit a close-of-day file. You want a short list of missing shops. Join the expected list to the deliveries and keep only unmatched rows. This is an anti-join expressed using a left join.",
      "WITH expected(shop) AS (VALUES (1),(2),(3)),\n     files(shop, note) AS (VALUES (1,'ok'),(2,NULL))\nSELECT e.shop\nFROM expected e LEFT JOIN files f ON f.shop=e.shop\nWHERE f.shop IS NULL",
      "Shop 3 has no matching file. Shop 2 did send a file. Its optional note is missing but its join key is present.",
      "Testing f.note IS NULL would wrongly include shop 2. Test a field guaranteed to exist on a match, or use NOT EXISTS. Include the delivery date in a real daily comparison."
    ],
    [
      "Put a condition on the correct side",
      "Marketing wants every customer and the number of paid orders. A condition in ON determines which orders qualify as matches. A condition in WHERE examines the rows returned by the join, including any missing fields added by it.",
      "WITH users(id) AS (VALUES (1),(2),(3)),\n     orders(uid, paid) AS (VALUES (1,true),(2,false))\nSELECT u.id, count(o.uid) AS paid_orders\nFROM users u LEFT JOIN orders o\n  ON u.id=o.uid AND o.paid\nGROUP BY u.id ORDER BY u.id",
      "The counts are 1, 0 and 0. Moving o.paid to WHERE leaves only customer 1.",
      "Adding OR o.uid IS NULL in WHERE still loses customer 2. That customer matched a real unpaid row, so the original join never supplied a missing placeholder."
    ],
    [
      "Reconcile both sides of a transfer",
      "A bank export and an internal ledger disagree. RIGHT JOIN preserves the right input, like a left join with inputs exchanged. FULL OUTER JOIN keeps unmatched records from both, which is useful for reconciliation.",
      "WITH bank(id) AS (VALUES (1),(2)),\n     ledger(id) AS (VALUES (2),(3))\nSELECT coalesce(b.id,l.id) AS txn,\n       b.id IS NULL AS missing_bank,\n       l.id IS NULL AS missing_ledger\nFROM bank b FULL OUTER JOIN ledger l ON b.id=l.id\nORDER BY txn",
      "Transaction 1 lacks a ledger match. Transaction 2 appears on both sides. Transaction 3 lacks a bank match.",
      "Verify that IDs are unique and present before using these flags. A matching ID alone does not establish agreement on amount, currency or settlement date."
    ],
    [
      "Join several facts without inflating revenue",
      "A customer places two orders and opens three support cases. Joining both raw lists to the same customer produces six rows. First make each input contain one row per customer, then combine the summaries.",
      "WITH users(id) AS (VALUES (1)),\n     orders(uid,amt) AS (VALUES (1,30),(1,70)),\n     cases(uid) AS (VALUES (1),(1),(1)),\n     o AS (SELECT uid,sum(amt) AS total FROM orders GROUP BY uid),\n     c AS (SELECT uid,count(*) AS n FROM cases GROUP BY uid)\nSELECT u.id,o.total,c.n\nFROM users u LEFT JOIN o ON u.id=o.uid\nLEFT JOIN c ON u.id=c.uid",
      "Customer 1 has sales of 100 and three cases. Summing the raw joined sales would have reported 300.",
      "SUM(DISTINCT amt) can hide legitimate equal-value purchases. Check the result against independent totals from each source."
    ],
    [
      "Choose what travels across workers",
      "A very large sales table needs a small region lookup. A broadcast plan sends the filtered lookup to each participating worker. Then each worker matches its local sales without redistributing the large side. A partitioned plan splits work by join key instead.",
      "WITH sales(region, amount) AS (VALUES (1,90),(2,50)),\n     regions(id, name) AS (VALUES (1,'North'),(2,'South'))\nSELECT r.name, s.amount\nFROM sales s JOIN regions r ON s.region=r.id\nORDER BY r.name",
      "The result is North 90 and South 50 under either strategy. Use EXPLAIN on the real query to inspect distribution. This small example does not force a broadcast.",
      "The build side must fit in memory on each participating node after filtering, including hash-table overhead. Check statistics and project only necessary columns."
    ],
    [
      "Match a value to a range",
      "Shipping charges depend on a parcel’s weight. A range join tests the weight against two band boundaries. BETWEEN includes both endpoints. That works for whole grams when the next band starts exactly one gram above the previous end.",
      "WITH parcels(grams) AS (VALUES (499),(500),(501)),\n     rates(lo,hi,fee) AS (VALUES (0,500,5),(501,1000,8))\nSELECT p.grams,r.fee\nFROM parcels p LEFT JOIN rates r\n  ON p.grams BETWEEN r.lo AND r.hi\nORDER BY p.grams",
      "499 and 500 cost 5. Weight 501 costs 8. With overlapping bands, one parcel could receive two prices.",
      "For fractional measurements or time intervals, use inclusive starts and exclusive ends with touching boundaries. Check that every parcel receives exactly one price, including at boundaries."
    ],
    [
      "Read a table as two different roles",
      "An employee record stores a manager ID. The manager is another employee. A self-join gives the same input two roles using different aliases. Start at the employee and look up the matching manager’s employee ID.",
      "WITH staff(id, person, manager_id) AS (\n  VALUES (1,'Ria',NULL), (2,'Dev',1), (3,'Sam',2)\n)\nSELECT e.person, m.person AS manager\nFROM staff e LEFT JOIN staff m\n  ON e.manager_id=m.id\nORDER BY e.id",
      "Ria has no manager, Dev reports to Ria and Sam reports to Dev. The left join keeps the top role visible.",
      "An absent manager result can also mean a broken reference. Distinguish a missing manager_id from a populated manager_id with no matching employee. One self-join follows only one level."
    ],
    [
      "Walk a hierarchy one level at a time",
      "A supervisor wants everyone below them, including indirect reports. A recursive CTE starts with an anchor row. Its recursive step uses the current set of people to find their children. A level number makes the traversal visible.",
      "WITH RECURSIVE staff(id,boss) AS (\n  VALUES (1,NULL),(2,1),(3,2),(4,1)\n), tree(id,depth) AS (\n  SELECT 1,0\n  UNION ALL\n  SELECT s.id,t.depth+1\n  FROM tree t JOIN staff s ON s.boss=t.id\n  WHERE t.depth<5\n)\nSELECT * FROM tree ORDER BY depth,id",
      "The root is 1. Employees 2 and 4 are one level below it, and 3 is two levels below.",
      "Trino marks recursion experimental. Check its depth limit. A cap prevents unbounded traversal but can truncate a valid hierarchy. Detect cycles separately and test for omitted descendants."
    ],
    [
      "Generate every expected combination",
      "A data quality check needs one row for every shop on every trading day. Missing sales cannot produce their own rows. A CROSS JOIN creates the full grid first, allowing a later left join to reveal missing combinations.",
      "WITH stores(shop) AS (VALUES ('A'),('B')),\n     calendar(d) AS (VALUES (1),(2),(3))\nSELECT s.shop,c.d\nFROM stores s CROSS JOIN calendar c\nORDER BY s.shop,c.d",
      "The grid contains A for days 1, 2 and 3, then B for all three days. Two shops times three days gives six rows.",
      "Check the multiplication before execution. A million customers across 365 days creates 365 million pairs. Limit dates and eligibility first, and distinguish a closed shop from missing data."
    ]
  ]
]
