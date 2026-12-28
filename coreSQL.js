window.coreSQL = [
  [
    [
      "Choose the meaning of one row",
      "A till logs each product line with the receipt number, line number and quantity. These are columns. One record across them is a row. The table holds all those records. The word grain describes what one row represents. State it before you count anything.",
      "WITH sales(receipt, line_no, qty) AS (\n  VALUES ('R8', 1, 2), ('R8', 2, 1)\n)\nSELECT COUNT(*) AS lines,\n       COUNT(DISTINCT receipt) AS receipts,\n       SUM(qty) AS units\nFROM sales",
      "You get 2 lines, 1 receipt and 3 units. Each number is correct for a different question.",
      "If receipt numbers restart at each store, include store ID in the receipt key. Counting distinct receipt numbers alone then undercounts sales."
    ],
    [
      "Separate the source from the output",
      "A courier needs the parcel ID and its destination. FROM chooses the source of the rows. SELECT chooses which fields to show, in what order. Choosing fewer columns is called projection. It can reduce how much data crosses the network.",
      "WITH parcels(id, city, weight_kg) AS (\n  VALUES (11, 'Pune', 2), (12, 'Pune', 5)\n)\nSELECT city, id\nFROM parcels\nORDER BY id",
      "The first output row is Pune, 11. The next is Pune, 12. Remove id from SELECT and you still get two rows, even though both now just say Pune.",
      "Projection does not remove duplicates. Before adding DISTINCT, ask whether the repeated value represents two real parcels or a data error."
    ],
    [
      "Know when a star costs you",
      "SELECT * expands to every available column. It helps you inspect a small source when you do not know the layout. In a production export, it ties the output to every future schema change. Try adding a fourth field here and watch the output grow.",
      "WITH dispatch(id, city, phone) AS (\n  VALUES (11, 'Pune', 'private')\n)\nSELECT * FROM dispatch",
      "The row includes the phone field. Replace the last line with SELECT id, city FROM dispatch to keep the courier export to two columns.",
      "Even a LIMIT of one can expose an unwanted field. Use explicit columns and access controls. On columnar storage, check the scan plan to verify unused columns were skipped."
    ],
    [
      "Give the next reader an honest name",
      "AS assigns an output label. It does not change the underlying field, unit or type. Short table aliases also help show where a field came from. Renaming an ambiguous source field at a boundary can prevent mistakes in every downstream report.",
      "WITH charges(id, amount) AS (VALUES (8, 1250))\nSELECT c.id AS order_id,\n       c.amount AS amount_paise\nFROM charges AS c",
      "The row reads order_id 8 and amount_paise 1250. The money is still in paise. Calling the same field amount_rupees without converting it would overstate the price 100 times.",
      "A select-list alias is generally unavailable to WHERE at the same query level in Trino. Name the calculation in a subquery if another clause needs it."
    ],
    [
      "Calculate at the right grain",
      "A shop offers a flat discount for a whole line. Multiply quantity by unit price first, then subtract the line discount once. Expressions in SELECT calculate a result for each input row unless you explicitly change the grain.",
      "WITH basket(qty, unit_price, line_discount) AS (\n  VALUES (3, 40, 10), (1, 60, 0)\n)\nSELECT qty, qty * unit_price - line_discount AS net\nFROM basket ORDER BY qty DESC",
      "The first line gives 110 and the second gives 60. Writing qty * (unit_price - line_discount) would charge 90 for the first line and apply the discount three times.",
      "Ask whether discounts apply per item, per line or per order. Verify the result against a receipt with quantity above one."
    ],
    [
      "Use a CTE to expose an assumption",
      "A common table expression gives a query step a name. Put it after WITH, then use it like a table inside that statement. Choose names that reveal what a row means. This makes it easier to inspect intermediate results when totals look wrong.",
      "WITH lines(order_id, amount) AS (\n  VALUES (1, 25), (1, 35), (2, 80)\n), per_order AS (\n  SELECT order_id, SUM(amount) AS total\n  FROM lines GROUP BY order_id\n)\nSELECT AVG(total) AS average_order FROM per_order",
      "The named step produces totals 60 and 80. The average order is 70. Averaging the three line amounts directly would give about 46.67.",
      "Trino can inline a CTE at each reference. Referencing it twice does not guarantee one scan or one evaluation of a random expression."
    ],
    [
      "Trace which rows survive each clause",
      "Imagine a report for cities with paid sales of at least 50. FROM supplies rows. WHERE removes unpaid rows. GROUP BY forms city groups. HAVING removes small groups. SELECT supplies output expressions, ORDER BY sorts, and LIMIT caps the displayed results.",
      "WITH sales(city, paid, amt) AS (\n  VALUES ('A', true, 30), ('A', true, 25),\n         ('B', false, 90), ('B', true, 40)\n)\nSELECT city, SUM(amt) AS total FROM sales\nWHERE paid GROUP BY city\nHAVING SUM(amt) >= 50\nORDER BY total DESC, city LIMIT 1",
      "Four inputs become three paid rows. The two city totals are 55 and 40. Only A qualifies.",
      "Logical order explains meaning. The engine may rearrange physical work when the result stays equivalent. Use EXPLAIN to inspect that choice."
    ],
    [
      "Turn a calculation into a column",
      "A derived table is a query inside FROM. Its output columns become available to the outer query. This is handy when you want to filter on a calculation without repeating its formula. The example finds parcels that took more than two days.",
      "SELECT parcel_id, elapsed FROM (\n  SELECT parcel_id, arrived - sent AS elapsed\n  FROM (VALUES (7, 2, 5), (8, 4, 6))\n    AS p(parcel_id, sent, arrived)\n) AS delivery_times\nWHERE elapsed > 2",
      "The input uses day numbers within one month. The inner query calculates 3 and 2. Only parcel 7 survives the outer condition.",
      "A derived table is not a stored snapshot. For actual timestamps use a defined unit and time zone instead of subtracting day-of-month numbers across months."
    ],
    [
      "Stack feeds without erasing real events",
      "UNION ALL stacks compatible outputs and keeps every occurrence. UNION removes duplicate output rows. The duplicate check uses the fields you select. Dropping the event ID before that check can make separate events look identical.",
      "WITH web(amount) AS (VALUES 50, 50),\n     app(amount) AS (VALUES 50, 80)\nSELECT amount FROM web\nUNION ALL\nSELECT amount FROM app\nORDER BY amount",
      "The four amounts are 50, 50, 50 and 80. Change UNION ALL to UNION and the output becomes just 50 and 80. The total would drop from 230 to 130.",
      "Ordinary set operations line up columns by position. Check the order and compatible types on both sides. Preserve stable event IDs and deduplicate with an explicit business rule."
    ],
    [
      "Make a top list repeatable",
      "LIMIT controls how many rows you see. ORDER BY determines which rows win. If the sort values tie, add a stable secondary key. Otherwise two executions can choose different winners near the cutoff, even with identical input.",
      "WITH scores(id, points) AS (\n  VALUES (9, 100), (7, 100), (4, 90)\n)\nSELECT id, points FROM scores\nORDER BY points DESC, id ASC\nLIMIT 1",
      "IDs 9 and 7 both scored 100. The smaller ID breaks the tie, so 7 wins. Change the second direction to DESC and 9 wins.",
      "If the business wants every tied winner, one row is the wrong requirement. Rank by points only and keep everyone with rank 1."
    ],
    [
      "Compare a row with its own group",
      "A correlated subquery uses a value from the surrounding query. For each order, imagine looking up the average amount for that order’s store. The link between the two store columns sets the comparison group. Both names matter.",
      "WITH sales(id, shop, amt) AS (\n  VALUES (1, 'A', 20), (2, 'A', 80), (3, 'B', 90)\n)\nSELECT s.id FROM sales s\nWHERE s.amt > (\n  SELECT AVG(t.amt) FROM sales t\n  WHERE t.shop = s.shop\n)",
      "Shop A averages 50. Only order 2 exceeds it. Shop B averages 90, so order 3 equals its own average.",
      "Trino supports only some correlated shapes. A grouped average joined back by shop is a useful rewrite. Decide how to handle a missing shop key before comparing results."
    ],
    [
      "Subtract one delivery list from another",
      "EXCEPT asks which distinct rows appear on the left but never on the right. EXCEPT ALL subtracts the number of matching copies instead. Choose between them based on whether repeated events carry meaning.",
      "WITH expected(code) AS (VALUES 'A', 'A', 'B'),\n     received(code) AS (VALUES 'A', 'C')\nSELECT code FROM expected\nEXCEPT ALL\nSELECT code FROM received\nORDER BY code",
      "One A is matched, leaving A and B. Remove ALL and the result is only B because A appears on both sides.",
      "A reconciliation in one direction misses the unexpected C. Reverse the comparison as a second test. Include the same business fields on both sides and exclude unrelated load timestamps."
    ],
    [
      "Find shared records with their counts",
      "INTERSECT shows distinct rows present in both sets. INTERSECT ALL keeps as many copies as both sides can supply. For each value take the smaller count. This helps when identical scans can occur more than once.",
      "WITH dock_a(code) AS (VALUES 'X', 'X', 'X', 'Y'),\n     dock_b(code) AS (VALUES 'X', 'X', 'Z')\nSELECT code FROM dock_a\nINTERSECT ALL\nSELECT code FROM dock_b",
      "Three X scans meet two X scans, so you get two X rows. Drop ALL and the result contains one X.",
      "An inner join on code would produce six X pairs. Intersection counts shared occurrences, while a join creates every matching pair. Pick the operation that answers the business question."
    ],
    [
      "Expand a list and keep its position",
      "An array stores several ordered values in one field. UNNEST turns those elements into rows. CROSS JOIN attaches each element to its parent. WITH ORDINALITY adds a position starting at one so you can reconstruct the original order.",
      "WITH trips(id, stops) AS (\n  VALUES (8, ARRAY['Pune', 'Goa']),\n         (9, CAST(ARRAY[] AS ARRAY(VARCHAR)))\n)\nSELECT id, stop, pos FROM trips\nCROSS JOIN UNNEST(stops) WITH ORDINALITY AS u(stop, pos)\nORDER BY id, pos",
      "Trip 8 yields Pune at 1 and Goa at 2. Trip 9 has no elements and disappears.",
      "Use LEFT JOIN UNNEST(stops) WITH ORDINALITY AS u(stop, pos) ON TRUE to keep empty trips. Count pos rather than all rows when counting stops."
    ],
    [
      "Test a formula without a table",
      "SELECT can evaluate constants on their own. Use this to test a calculation independently before scanning millions of records. A common example is the difference between an integer quotient and a fractional conversion rate.",
      "SELECT 2 / 5 AS whole_part,\n       CAST(2 AS DOUBLE) / 5 AS conversion_rate,\n       100.0 * 2 / NULLIF(5, 0) AS percent_paid",
      "The first expression gives 0 because both inputs are integers. The second gives 0.4. The last gives 40 percent. NULLIF turns a zero denominator into a missing value.",
      "Casting the result after integer division is too late. Cast an operand first. Test zero, missing and negative inputs as well as the happy path."
    ]
  ],
  [
    [
      "Decide what a value represents",
      "An upstream file contains a field named code. It looks numeric, but the source distinguishes 007 from 7. A type determines which operations make sense and which values can still be distinguished. If arithmetic has no business meaning, test whether the field is an identifier.",
      "WITH labels(code) AS (VALUES '007', '7')\nSELECT COUNT(DISTINCT code) AS original_ids,\n       COUNT(DISTINCT CAST(code AS INTEGER)) AS numeric_ids\nFROM labels",
      "The character strings give two unique IDs. Both convert to the number 7, so the numeric count is one.",
      "Before migrating join keys, compare distinct counts and list raw values that collapse to the same converted key. Otherwise a conversion can silently create false matches."
    ],
    [
      "Give counters room to grow",
      "INTEGER is a signed 32-bit type in Trino. Its largest value is 2,147,483,647. BIGINT is signed 64-bit. A counter can fit perfectly today and still overflow when you add tomorrow’s records. Decide based on peak growth over the life of the data.",
      "SELECT CAST(2147483647 AS BIGINT) + 1 AS next_id,\n       TRY_CAST('2147483648' AS INTEGER) AS narrow_id",
      "The wide calculation gives 2,147,483,648. The narrow conversion returns NULL because the same value is outside the INTEGER range.",
      "A wide target column cannot save an expression that fails before insertion. Widen an input before multiplying or adding. Monitor unexpected NULL results when using tolerant conversion."
    ],
    [
      "Sort numeric strings deliberately",
      "VARCHAR stores text. Text ordering compares characters in sequence. Numeric ordering compares quantities. A store that exports stock levels as strings might report the wrong largest inventory even though every value appears to contain digits.",
      "WITH stock(raw_qty) AS (VALUES '100', '9', '20')\nSELECT MAX(raw_qty) AS text_max,\n       MAX(CAST(raw_qty AS INTEGER)) AS numeric_max\nFROM stock",
      "The text maximum is '9' because its first digit sorts after 1 and 2. The numeric maximum is 100. All three inputs are valid integer text.",
      "If the field is an identifier, keep the original format. If it represents quantity, validate and convert once when loading. Do not repeat expensive parsing in every report."
    ],
    [
      "Model a decision with a boolean",
      "Use BOOLEAN when the source represents a yes-or-no fact. A comparison creates a boolean expression that can be selected for inspection or applied in a filter. Store the meaning in the name so colleagues know what true authorises.",
      "WITH orders(id, paid, cancelled) AS (\n  VALUES (1, true, false), (2, true, true),\n         (3, false, false)\n)\nSELECT id, paid AND NOT cancelled AS ready_to_ship\nFROM orders ORDER BY id",
      "Only order 1 returns true. Order 2 was paid but cancelled. Order 3 was never paid. A WHERE clause using the same expression would return only order 1.",
      "A string containing 'false' is still text. Define a mapping for upstream codes and reject unknown codes rather than treating every unrecognised value as false."
    ],
    [
      "Use CAST as an explicit contract",
      "CAST asks the engine to convert one value into a named target type. A strict conversion is helpful when a bad feed should stop publication. Test the raw text before deciding whether a conversion belongs in ingestion or in every downstream query.",
      "WITH feed(qty_text, price_text) AS (\n  VALUES ('3', '12.50')\n)\nSELECT CAST(qty_text AS INTEGER)\n       * CAST(price_text AS DECIMAL(8,2)) AS revenue\nFROM feed",
      "The string '3' becomes a quantity. The text '12.50' becomes an exact decimal. Multiplying them gives 37.50. Replace '3' with 'three' and the strict conversion fails.",
      "Cleaning commas without knowing the locale can change a decimal separator into a thousands separator. Agree on the input format before stripping characters."
    ],
    [
      "Keep an unknown flag visible",
      "A nullable BOOLEAN has three possibilities in SQL logic. An unknown cancellation status does not establish that an order is active. To see which records need investigation, calculate the decision before filtering them out.",
      "WITH checks(id, paid, cancelled) AS (\n  VALUES (1, true, false), (2, true, NULL),\n         (3, false, NULL)\n)\nSELECT id, paid AND NOT cancelled AS ready\nFROM checks ORDER BY id",
      "The results are true, NULL and false. Order 2 depends on a missing fact. For order 3, unpaid status already proves that the combined condition is false.",
      "WHERE NOT cancelled discards both cancellations and unknowns. If the business explicitly treats unknown as active, use COALESCE(cancelled, false) and count how often that default applied."
    ],
    [
      "Size a decimal for the business",
      "DECIMAL(p,s) allows p digits overall and s digits after the decimal point. The remaining p minus s digits hold the whole part. Negative signs and the decimal point do not count. Choose a scale for the currency and a precision for the largest value.",
      "SELECT CAST('9999.99' AS DECIMAL(6,2)) AS fits,\n       TRY_CAST('10000.00' AS DECIMAL(6,2)) AS too_large",
      "The first value fits exactly. The second returns NULL because five whole digits need more space than the four available. Increasing precision to seven would accommodate it.",
      "Intermediate products and totals can be larger than individual prices. Check the result type before publishing, and agree whether to round each line or the final invoice."
    ],
    [
      "Separate a wall clock from an instant",
      "A timestamp without a time zone describes a calendar date and clock reading. To identify an instant, you need a zone or offset. In Trino, TIMESTAMP WITH TIME ZONE carries that context. Equal clock readings in different zones can describe different instants.",
      "WITH meeting(t) AS (VALUES TIMESTAMP '2026-01-10 09:00:00')\nSELECT with_timezone(t, 'Asia/Kolkata') AS india,\n       with_timezone(t, 'UTC') AS utc_meeting\nFROM meeting",
      "Both meetings show 09:00 locally. The India meeting occurs at 03:30 UTC, five and a half hours before the UTC meeting.",
      "Ask whether the field represents a fixed instant or a recurring local appointment. During a clock rollback the same local time can occur twice. Preserve the source offset when the distinction matters."
    ],
    [
      "Convert first, then pick the reporting day",
      "Assigning a zone and displaying an instant in another zone are two separate steps. with_timezone interprets a plain timestamp in the stated zone. at_timezone converts the representation of an already zoned instant. Use the customer’s business zone before extracting a reporting date.",
      "WITH events(t) AS (\n  VALUES TIMESTAMP '2026-04-01 00:15:00'\n)\nSELECT at_timezone(\n  with_timezone(t, 'Asia/Kolkata'), 'UTC'\n) AS event_utc FROM events",
      "Local April 1 at 00:15 is March 31 at 18:45 UTC. A monthly report grouped by UTC date would place the order in March.",
      "Half-open ranges prevent overlap. Convert each local midnight to an instant independently. Adding exactly 24 hours can give the wrong boundary on a daylight-saving transition."
    ],
    [
      "Separate bad input from missing input",
      "Trino can reconcile some numeric types automatically, but it does not implicitly translate character values to numbers. TRY_CAST returns NULL when a conversion fails. That result is indistinguishable from genuinely missing input unless you retain the source field.",
      "WITH raw(id, txt) AS (\n  VALUES (1, '25'), (2, 'oops'), (3, NULL)\n)\nSELECT id, TRY_CAST(txt AS INTEGER) AS qty,\n       txt IS NOT NULL AND TRY_CAST(txt AS INTEGER) IS NULL AS bad\nFROM raw ORDER BY id",
      "The quantities are 25, NULL and NULL. Only row 2 carries the bad flag. Row 3 was missing before conversion.",
      "AVG and SUM skip NULL values. A supposedly successful import can exclude malformed revenue silently. Report invalid and missing counts separately alongside the total."
    ],
    [
      "Estimate width before changing a schema",
      "A smaller integer can reduce uncompressed storage, but it also lowers the maximum safe value. Start with a rough estimate, then test on representative files. INTEGER has four bytes of logical width and BIGINT has eight.",
      "WITH sizing(rows_total) AS (VALUES BIGINT '1000000000')\nSELECT rows_total * 4 AS integer_bytes,\n       rows_total * 8 AS bigint_bytes\nFROM sizing",
      "For a billion rows the simple estimate is four billion bytes versus eight billion bytes. The difference is four decimal gigabytes for this one field before compression and other storage costs.",
      "Actual scan bytes depend on file format, encoding, nulls and selected columns. A connector may map a source type differently. Verify the range and physical files before promising savings."
    ],
    [
      "Measure text in bytes and characters",
      "A VARCHAR length limit concerns characters. Your storage or network budget may be counted in bytes instead. UTF-8 uses different numbers of bytes for different characters. Test real customer names, symbols and languages rather than estimating only from English samples.",
      "WITH labels(txt) AS (VALUES 'A', '₹', '₹50')\nSELECT txt, length(txt) AS characters,\n       length(to_utf8(txt)) AS bytes_used\nFROM labels ORDER BY characters, bytes_used",
      "A occupies one byte. The rupee sign occupies three bytes. The label ₹50 contains three code points but uses five bytes in UTF-8.",
      "A single displayed symbol can contain multiple Unicode code points. Check the unit a destination actually limits. Payload bytes also exclude storage metadata and compression."
    ],
    [
      "Read optional attributes from a map",
      "A MAP associates each key with a value. Use it for sparse attributes that vary across events, such as campaign tags. Trino map keys use a common type, as do map values. Define known, frequently queried attributes as regular columns when appropriate.",
      "WITH events(tags) AS (\n  VALUES MAP(ARRAY['source', 'city'], ARRAY['app', 'Pune'])\n)\nSELECT element_at(tags, 'source') AS source_name,\n       element_at(tags, 'coupon') AS coupon\nFROM events",
      "The source is app. The absent coupon gives NULL. In Trino the bracket lookup tags['coupon'] would raise an error for an absent key.",
      "A stored NULL and a missing key can look identical. To distinguish them, also inspect contains(map_keys(tags), 'coupon') before defaulting the value."
    ],
    [
      "Preserve related values during expansion",
      "A basket stores matching product codes and quantities in parallel arrays. Unnesting them together aligns them by position. Using two separate cross joins would produce every combination. Check the source lengths before trusting the alignment.",
      "WITH carts(id, codes, qty) AS (\n  VALUES (5, ARRAY['P', 'Q'], ARRAY[3])\n)\nSELECT id, sku, units, pos FROM carts\nCROSS JOIN UNNEST(codes, qty) WITH ORDINALITY\n  AS x(sku, units, pos) ORDER BY pos",
      "Position one pairs P with 3. Position two pairs Q with NULL because Trino pads the shorter array. Treat that as an input issue if every item must have a quantity.",
      "Prefer an array of records containing both fields when you control the producer. That keeps product and quantity attached through sorting and filtering."
    ],
    [
      "Measure quality before compressing",
      "A file full of repeated status codes can compress well. Unique free text often behaves differently. Compression reduces stored bytes but cannot correct an invalid code. Profile distinct values and failures before choosing how to store the clean data.",
      "WITH incoming(code) AS (\n  VALUES '200', '200', '500', 'bad', NULL\n)\nSELECT COUNT(*) AS received,\n       COUNT(DISTINCT code) AS raw_codes,\n       COUNT_IF(code IS NOT NULL\n         AND TRY_CAST(code AS SMALLINT) IS NULL) AS rejected\nFROM incoming",
      "Five records arrive. There are three distinct non-null strings, including bad. One supplied value fails conversion. Keep its source row so the sender can fix it.",
      "Cardinality hints at encoding opportunities but does not predict a compression ratio. Compare actual file bytes, decompression CPU and query time on equivalent samples."
    ]
  ],
  [
    [
      "Inspect the condition before applying it",
      "A filter answers one question for each incoming row. WHERE keeps the rows where the answer is true. Both false and unknown are dropped. When investigating missing orders, first put the condition in SELECT and inspect what it produces.",
      "WITH payments(id, amount) AS (\n  VALUES (1, 70), (2, 0), (3, NULL)\n)\nSELECT id, amount > 0 AS qualifies\nFROM payments ORDER BY id",
      "The answers are true for order 1, false for 2 and NULL for 3. Move amount > 0 into WHERE and only order 1 remains.",
      "Count rows at each stage of a complicated filter. If unknown values need follow-up, create a separate exception path before removing them from the report."
    ],
    [
      "Define what different means",
      "Use = to compare known values. Both <> and != express inequality in Trino. A missing status creates an unknown comparison. It does not automatically count as different. This matters when a dashboard claims to show all orders still awaiting payment.",
      "WITH orders(id, status) AS (\n  VALUES (1, 'paid'), (2, 'pending'), (3, NULL)\n)\nSELECT id FROM orders\nWHERE status <> 'paid' ORDER BY id",
      "Only order 2 appears. Change the test to status IS DISTINCT FROM 'paid' and orders 2 and 3 both appear. That comparison treats NULL as distinct from a known value.",
      "A missing status could mean an ingestion failure. Keep a separate label for missing status if you cannot safely call it unpaid."
    ],
    [
      "Test the exact threshold",
      "An incentive starts at 100 and ends immediately before 200. Write the inclusion rule in words first. Use >= at a boundary you own and < at a boundary assigned to the next range. This avoids overlaps between adjacent bands.",
      "WITH invoices(amount) AS (\n  VALUES 99, 100, 199, 200\n)\nSELECT amount FROM invoices\nWHERE amount >= 100 AND amount < 200\nORDER BY amount",
      "You get 100 and 199. Changing the upper operator to <= would include 200 here and again in the next band if that band starts at 200.",
      "Test one value below, exactly at and just above each boundary. For currency, use the smallest supported unit rather than assuming amounts are whole numbers."
    ],
    [
      "Use a named list of choices",
      "When several exact values mean the same thing for your report, IN expresses membership in a list. NOT IN asks whether none match. These are convenient for short, stable lists such as approved shipment states.",
      "WITH parcels(id, status) AS (\n  VALUES (1, 'sent'), (2, 'packed'), (3, 'lost')\n)\nSELECT id FROM parcels\nWHERE status IN ('packed', 'sent')\nORDER BY id",
      "Parcels 1 and 2 qualify. With this complete input, NOT IN returns parcel 3. Repeating the word sent in the list would not repeat parcel 1.",
      "An exclusion list may admit a new state you never considered. For eligibility rules, prefer an explicit allowlist. Move frequently changing lists into a maintained table with clear ownership."
    ],
    [
      "Require conditions on the same row",
      "An account may have one overdue invoice and a different expensive invoice. If the rule requires an expensive overdue invoice, both conditions must hold for the same record. Decide this before grouping by account.",
      "WITH bills(account_id, overdue, amt) AS (\n  VALUES ('A', true, 30), ('A', false, 300),\n         ('B', true, 200)\n)\nSELECT DISTINCT account_id FROM bills\nWHERE overdue AND amt >= 100",
      "Only account B qualifies. A has both characteristics somewhere in its history, but they never occur on the same invoice.",
      "Grouping first and testing bool_or(overdue) together with MAX(amt) >= 100 answers a different question. Ask the interviewer whether separate events can satisfy the rule."
    ],
    [
      "Turn a rule into a visible label",
      "OR accepts a row when either condition is true. A searched CASE evaluates conditions in sequence and returns the result of the first true branch. Use it to expose the decision for every input before filtering the output.",
      "WITH tickets(id, vip, hours_open) AS (\n  VALUES (1, true, 30), (2, false, 25), (3, false, 2)\n)\nSELECT id, CASE\n  WHEN vip AND hours_open > 24 THEN 'critical'\n  WHEN vip OR hours_open > 24 THEN 'priority'\n  ELSE 'normal' END AS queue_name\nFROM tickets ORDER BY id",
      "The labels are critical, priority and normal. Put the broader rule first and ticket 1 would never reach critical.",
      "List overlaps explicitly. If missing information requires review, add that branch before the normal fallback."
    ],
    [
      "Make mixed conditions unambiguous",
      "The store can ship paid orders to Pune or Goa. A common mistake lets every Goa order through because AND groups more tightly than OR. Parentheses show precisely which choice belongs inside the payment rule.",
      "WITH orders(id, paid, city) AS (\n  VALUES (1, true, 'Pune'), (2, false, 'Goa'),\n         (3, true, 'Goa')\n)\nSELECT id FROM orders\nWHERE paid AND (city = 'Pune' OR city = 'Goa')\nORDER BY id",
      "Orders 1 and 3 qualify. Remove the parentheses and unpaid order 2 also qualifies because the final Goa check stands on its own.",
      "Build a negative test for each OR branch. Here the customer must be unpaid in each candidate city. For exact city matches, paid AND city IN ('Pune', 'Goa') is easier to review."
    ],
    [
      "Match a literal underscore",
      "LIKE uses a percent sign for any sequence of characters and an underscore for exactly one character. An underscore in a product code therefore needs escaping when you want the actual underscore. Choose an explicit escape character so the pattern is easy to read.",
      "WITH products(sku) AS (\n  VALUES 'IN_42', 'INX42', 'IN_7', 'in_9'\n)\nSELECT sku FROM products\nWHERE sku LIKE 'IN!_%' ESCAPE '!'\nORDER BY sku",
      "Trino matches IN_42 and IN_7. The escaped underscore is literal. The percent sign accepts the remaining characters. Lowercase in_9 fails the case-sensitive match.",
      "The percent sign can match zero characters. If an empty suffix is invalid, require at least one more character or validate the complete format with a regular expression."
    ],
    [
      "Page through a stable result",
      "OFFSET skips a specified number of rows in an ordered result. LIMIT controls how many to return after the skip. The sorting columns must identify a unique position. Equal timestamps are common when an upstream system sends a batch.",
      "WITH events(id, minute_no) AS (\n  VALUES (8, 10), (9, 10), (11, 11), (12, 12)\n)\nSELECT id, minute_no FROM events\nORDER BY minute_no, id\nOFFSET 2 ROWS LIMIT 2",
      "The first two rows are IDs 8 and 9. Skipping them yields 11 and 12. An earlier insert between page requests can shift the positions and repeat a record.",
      "For a moving feed, save the last sort values. Resume with minute_no > 10 OR (minute_no = 10 AND id > 9). Use a consistent snapshot when the export must remain fixed."
    ],
    [
      "Know when BETWEEN includes too much",
      "BETWEEN includes both endpoints. That is convenient for an inclusive range of calendar dates. A timestamp range ending at midnight on the final day is different. It excludes almost all events that happened during that day.",
      "WITH logs(t) AS (\n  VALUES TIMESTAMP '2026-05-01 12:00:00',\n         TIMESTAMP '2026-05-02 15:00:00'\n)\nSELECT t FROM logs\nWHERE t BETWEEN TIMESTAMP '2026-05-01 00:00:00'\n            AND TIMESTAMP '2026-05-02 00:00:00'",
      "Only May 1 at noon appears. To include all of May 2, use t >= the start of May 1 AND t < the start of May 3.",
      "A final time of 23:59:59 can miss fractional seconds. Use the next day’s exclusive boundary in the correct business zone."
    ],
    [
      "Check for a match without multiplying rows",
      "A buyer qualifies for a voucher if they made at least one paid purchase. EXISTS checks whether the inner query returns any record for the current buyer. Its selected value does not matter. The link to the outer buyer is essential.",
      "WITH buyers(id) AS (VALUES 1, 2),\n     orders(buyer_id, paid) AS (\n       VALUES (1, true), (1, true), (2, false)\n     )\nSELECT b.id FROM buyers b\nWHERE EXISTS (\n  SELECT 1 FROM orders o\n  WHERE o.buyer_id = b.id AND o.paid\n)",
      "Buyer 1 appears once even with two payments. Buyer 2 has no paid order.",
      "EXISTS preserves qualifying outer rows. If the buyer list itself contains duplicates, those remain. Check uniqueness of the outer source independently."
    ],
    [
      "Find missing confirmations",
      "A dispatch team wants parcels with no successful delivery confirmation. A failed attempt does not count as success. Put the definition of success inside the NOT EXISTS subquery so a failed scan alone cannot exclude a parcel.",
      "WITH parcels(id) AS (VALUES 1, 2, 3),\n     scans(parcel_id, ok) AS (\n       VALUES (1, true), (2, false)\n     )\nSELECT p.id FROM parcels p\nWHERE NOT EXISTS (\n  SELECT 1 FROM scans s\n  WHERE s.parcel_id = p.id AND s.ok\n) ORDER BY p.id",
      "Parcel 2 has only a failure. Parcel 3 has no scans. Both appear. Parcel 1 is excluded.",
      "Missing confirmation may mean a delayed feed. Check the latest completed ingestion time before treating the output as a real delivery failure."
    ],
    [
      "Catch the missing value in NOT IN",
      "NOT IN looks like a natural way to remove blocked IDs. But comparing a nonmatching ID against a list containing NULL gives unknown. A WHERE clause retains only true, so a single missing list entry can make the report empty.",
      "WITH customers(id) AS (VALUES 1, 2),\n     blocked(id) AS (VALUES 1, NULL)\nSELECT c.id, c.id NOT IN (SELECT id FROM blocked) AS allowed\nFROM customers c ORDER BY c.id",
      "ID 1 gives false. For ID 2, the test means 2 <> 1 AND 2 <> NULL. That becomes true AND unknown, so the result is NULL.",
      "Use NOT EXISTS with equality on the two IDs when missing block entries should be ignored. Decide separately whether a missing customer ID is acceptable."
    ],
    [
      "Validate a whole code with a regular expression",
      "Trino’s regexp_like normally searches for a matching piece of text. A format check usually needs the full value. For one-line codes, use a start anchor and an end anchor. Square brackets define a character class and braces set a repetition count.",
      "WITH codes(txt) AS (\n  VALUES 'AB-123', 'xAB-123', 'AB-12', 'ab-123'\n)\nSELECT txt FROM codes\nWHERE regexp_like(txt, '^[A-Z]{2}-[0-9]{3}$')",
      "Only AB-123 matches the stated format. Without the anchors, xAB-123 would also contain a match. The short suffix and lowercase prefix violate separate rules.",
      "Decide whether spaces and line endings should be rejected or normalised first. For strict end-of-input in Trino’s Java-style regex, use the absolute end anchor \\z."
    ],
    [
      "Combine alternatives and capture useful fields",
      "A support reference starts with either PAY or REF followed by a hyphen and digits. Group alternatives so the same start and end rules apply to both. A capture group lets you retrieve just the useful part while preserving the original text.",
      "WITH refs(txt) AS (\n  VALUES 'PAY-007', 'REF-25', 'PAY-X', 'XREF-4'\n)\nSELECT txt, regexp_extract(txt, '^(PAY|REF)-([0-9]+)$', 2) AS suffix\nFROM refs ORDER BY txt",
      "PAY-007 yields the text 007. REF-25 yields 25. Both invalid inputs produce NULL. The second capture group is the digits and the first is the prefix.",
      "Regex syntax varies by engine. Trino uses functions for matching and extraction. Do not paste a PostgreSQL tilde operator into a Trino query. Keep the suffix as text if leading zeros matter."
    ]
  ]
];
