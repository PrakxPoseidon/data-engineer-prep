window.base={
  "SQL": [
    [
      "Select and filter rows",
      "A table stores records in rows. Each column holds one detail. Imagine a shop with two orders. In PostgreSQL, VALUES gives you sample rows you can paste into a query. FROM names the data, WHERE keeps matching rows and SELECT chooses what you see.",
      "SELECT id, amount\nFROM (VALUES (1, 40), (2, 90)) AS orders(id, amount)\nWHERE amount >= 50;",
      "The first row fails the price check. You get order 2 with amount 90. Change 50 to 40 and both rows pass.",
      "How do you keep orders worth 50 to 100, including both limits?",
      "Use WHERE amount BETWEEN 50 AND 100. It means amount >= 50 AND amount <= 100.",
      "https://www.postgresql.org/docs/current/sql-select.html"
    ],
    [
      "Sort and limit results",
      "A customer wants the two largest orders. ORDER BY sorts rows and DESC puts big numbers first. If two amounts match, a second sort column tells the database which order to show first.",
      "SELECT id, amount\nFROM (VALUES (3, 90), (1, 90), (2, 60)) AS o(id, amount)\nORDER BY amount DESC, id\nLIMIT 2;",
      "You see order 1 and then 3. Their amounts match, so the smaller ID wins the tie.",
      "Can LIMIT 2 alone give the same two orders every day?",
      "There is no guaranteed order without ORDER BY. Include a unique final sort key so even tied rows have a clear order.",
      "https://www.postgresql.org/docs/current/sql-select.html"
    ],
    [
      "Handle missing values",
      "NULL means the value is missing or unknown. An order with no recorded discount might still have a discount. COALESCE picks the first available value. Use a zero fallback only when the business agrees that missing means zero.",
      "SELECT id, discount IS NULL AS missing,\n       COALESCE(discount, 0) AS display_value\nFROM (VALUES (1, NULL), (2, 0)) AS o(id, discount)\nORDER BY id;",
      "Both rows display 0. The missing flag is true for order 1 and false for order 2.",
      "Why does WHERE discount = NULL miss every row?",
      "Comparisons with NULL give an unknown result. WHERE keeps only true results. Use discount IS NULL.",
      "https://www.postgresql.org/docs/current/functions-conditional.html"
    ],
    [
      "Group and count orders",
      "GROUP BY makes one result per group. Think of sorting receipts into one pile per customer. WHERE checks individual receipts. HAVING checks the totals after grouping.",
      "SELECT buyer, COUNT(*) AS orders, SUM(price) AS spend\nFROM (VALUES ('A', 30), ('A', 40), ('B', 60)) AS o(buyer, price)\nWHERE price > 0\nGROUP BY buyer\nHAVING SUM(price) >= 70;",
      "A spent 70 over two orders. B spent 60 and drops out.",
      "What happens to COUNT(*) and COUNT(price) if a group contains 30, 40 and NULL, with no WHERE filter?",
      "COUNT(*) returns 3 because all rows count. COUNT(price) returns 2 because it skips missing prices.",
      "https://www.postgresql.org/docs/current/queries-table-expressions.html"
    ],
    [
      "Classify rows with CASE",
      "CASE checks rules in order. The first true rule wins. You can put it inside SUM to count cases such as payments that failed.",
      "SELECT COUNT(*) AS attempts,\n       SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) AS failures\nFROM (VALUES ('paid'), ('failed'), ('paid')) AS p(status);",
      "The three rows contribute 0, 1 and 0. You get three attempts and one failure.",
      "How would you calculate the failure rate safely?",
      "Divide 1.0 times the failure count by NULLIF(COUNT(*), 0). The decimal avoids integer division. The zero check gives NULL when there are no attempts.",
      "https://www.postgresql.org/docs/current/functions-conditional.html"
    ],
    [
      "Join customers and orders",
      "A join connects rows using a shared value, like a customer ID. INNER JOIN gives matching pairs. LEFT JOIN also keeps every customer who has no order. The missing order fields are NULL.",
      "SELECT c.name, COUNT(o.id) AS orders\nFROM (VALUES (1, 'Mia'), (2, 'Raj')) AS c(id, name)\nLEFT JOIN (VALUES (10, 1), (11, 1)) AS o(id, buyer)\n  ON c.id = o.buyer\nGROUP BY c.id, c.name\nORDER BY c.id;",
      "Mia has two orders. Raj stays in the report with zero because COUNT(o.id) skips his missing order ID.",
      "Where should you filter for paid orders if every customer must stay?",
      "Add AND o.status = 'paid' to ON if the table has a status column. A WHERE filter on that column would drop customers with no paid order.",
      "https://www.postgresql.org/docs/current/queries-table-expressions.html"
    ],
    [
      "Find missing records",
      "Sometimes the useful answer is what did not arrive. NOT EXISTS keeps an expected row only if the inner query finds no match. Try comparing expected file numbers with a delivery log.",
      "SELECT e.id\nFROM (VALUES (1), (2), (3)) AS e(id)\nWHERE NOT EXISTS (\n  SELECT 1 FROM (VALUES (1), (3), (NULL)) AS a(id)\n  WHERE a.id = e.id\n);",
      "Files 1 and 3 arrived. You get 2. The empty ID in the log matches none of the expected IDs.",
      "Why be careful with NOT IN here?",
      "A NULL inside the list can make a missing value comparison unknown. NOT EXISTS with a clear matching rule avoids that trap.",
      "https://www.postgresql.org/docs/current/queries-table-expressions.html"
    ],
    [
      "Combine feeds with UNION ALL",
      "A join places related columns side by side. UNION ALL stacks rows from two results. Columns must line up by position and have compatible types. UNION removes duplicate result rows.",
      "SELECT * FROM (VALUES (1), (2)) AS morning(id)\nUNION ALL\nSELECT * FROM (VALUES (2), (3)) AS evening(id)\nORDER BY id;",
      "You get 1, 2, 2 and 3. Replace UNION ALL with UNION to see 1, 2 and 3.",
      "Will UNION fix duplicate IDs if the prices differ?",
      "Both rows survive because their full values differ. Decide which price to trust and rank the rows for each ID.",
      "https://www.postgresql.org/docs/current/queries-union.html"
    ],
    [
      "Break a query into steps with CTEs",
      "A common table expression, or CTE, gives a temporary name to a query result. First calculate each buyer’s total. Then compare those totals with the average spend per buyer.",
      "WITH totals AS (\n  SELECT buyer, SUM(price) AS spend\n  FROM (VALUES ('A', 30), ('A', 50), ('B', 20)) AS o(buyer, price)\n  GROUP BY buyer\n)\nSELECT buyer, spend FROM totals\nWHERE spend > (SELECT AVG(spend) FROM totals);",
      "A spent 80 and B spent 20. Their average is 50. Only A is above 50.",
      "Does adding a CTE always speed up a query?",
      "No. PostgreSQL may combine the steps or store an intermediate result. Check the query plan before claiming a speed gain.",
      "https://www.postgresql.org/docs/current/queries-with.html"
    ],
    [
      "Group events by date",
      "A daily report needs a clear time zone. Choose a start time and the next start time. Include the first and exclude the second so an event at midnight belongs to exactly one day.",
      "SELECT date_trunc('day', ts) AS day, COUNT(*)\nFROM (VALUES (TIMESTAMP '2026-06-01 23:59:59.5'),\n             (TIMESTAMP '2026-06-02 00:00:00')) AS e(ts)\nWHERE ts >= TIMESTAMP '2026-06-01'\n  AND ts <  TIMESTAMP '2026-06-02'\nGROUP BY 1;",
      "These sample times use the same local clock. June 1 has one event. The second event belongs to June 2. GROUP BY 1 means group by the first selected expression.",
      "Why avoid an end time of 23:59:59?",
      "Events may have fractions of a second. The first sample event would be lost. Use the next midnight as an exclusive limit.",
      "https://www.postgresql.org/docs/current/functions-datetime.html"
    ],
    [
      "Rank rows and handle ties",
      "A window function compares rows while keeping each row visible. RANK gives tied scores the same position and leaves a gap. DENSE_RANK skips the gap. ROW_NUMBER gives each row its own number.",
      "SELECT id, score,\n  RANK() OVER (ORDER BY score DESC) AS place,\n  DENSE_RANK() OVER (ORDER BY score DESC) AS level,\n  ROW_NUMBER() OVER (ORDER BY score DESC, id) AS position\nFROM (VALUES (1, 90), (2, 90), (3, 80)) AS s(id, score)\nORDER BY id;",
      "The ranks are 1, 1, 3. Dense ranks are 1, 1, 2. Row numbers are 1, 2, 3.",
      "How do you find everyone with the second highest distinct score?",
      "Compute DENSE_RANK by score descending in a CTE. Filter for level = 2 in the outer query. Exclude missing scores first.",
      "https://www.postgresql.org/docs/current/functions-window.html"
    ],
    [
      "Keep the latest record per ID",
      "Updates often arrive more than once. PARTITION BY starts a new count for each ID. Sort by the newest version first. Use a unique arrival number to settle ties if later arrivals should win.",
      "WITH ranked AS (\n  SELECT *, ROW_NUMBER() OVER (\n    PARTITION BY id ORDER BY version DESC, arrival DESC\n  ) AS rn\n  FROM (VALUES (1, 2, 10), (1, 2, 11), (2, 1, 12))\n    AS events(id, version, arrival)\n)\nSELECT id, arrival FROM ranked WHERE rn = 1 ORDER BY id;",
      "For ID 1 both versions match, so arrival 11 wins. ID 2 has one record, arrival 12.",
      "What changes if you need the top three records per ID?",
      "Use rn <= 3. Ask whether ties should include extra records. For the top three distinct versions, rank by version alone with DENSE_RANK.",
      "https://www.postgresql.org/docs/current/tutorial-window.html"
    ],
    [
      "Compare days and build running totals",
      "LAG looks back to a previous row. A window frame tells SUM which rows to add. Starting at the first row and ending at the current row gives a running total.",
      "SELECT day, sales,\n  sales - LAG(sales) OVER (ORDER BY day) AS change,\n  SUM(sales) OVER (ORDER BY day\n    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS total\nFROM (VALUES (1, 20), (2, 35), (4, 10)) AS s(day, sales)\nORDER BY day;",
      "The totals are 20, 55 and 65. The changes are NULL, 15 and −25. Day 4 compares with day 2 because day 3 is absent.",
      "How would you compare with yesterday even if days are missing?",
      "Build a calendar with every date. Join daily sales to it before using LAG. Only fill missing sales with zero if you know the feed was complete.",
      "https://www.postgresql.org/docs/current/functions-window.html"
    ],
    [
      "Model data with keys and constraints",
      "Define what one row means before joining tables. This is called the grain. Here one row represents one product line on an order. The order number can repeat. Each pair of order number and line number must be unique.",
      "CREATE TEMP TABLE order_lines (\n  order_id int,\n  line_no int,\n  units int NOT NULL CHECK (units > 0),\n  PRIMARY KEY (order_id, line_no)\n);\nINSERT INTO order_lines VALUES (7, 1, 2), (7, 2, 1);\nSELECT SUM(units) FROM order_lines;",
      "Order 7 has two lines and three units. A second copy of line 1 for order 7 would break the primary key rule.",
      "Why can joining lines to payments double a total?",
      "Two lines joined to two payments by order ID produce four pairs. Sum each table to one row per order first, then join the totals.",
      "https://www.postgresql.org/docs/current/ddl-constraints.html"
    ],
    [
      "Retry a load with an upsert",
      "An upsert inserts a new key or updates an existing one. An idempotent load leaves the same data when you rerun the same input. Use a version check to keep an older event from replacing a newer one.",
      "CREATE TEMP TABLE state (id int PRIMARY KEY, version int, price int);\nINSERT INTO state VALUES (1, 3, 80);\nINSERT INTO state VALUES (1, 2, 60)\nON CONFLICT (id) DO UPDATE\nSET price = EXCLUDED.price, version = EXCLUDED.version\nWHERE EXCLUDED.version > state.version;\nSELECT * FROM state;",
      "Version 2 arrived late. The row stays at version 3 with price 80. EXCLUDED holds the incoming values.",
      "What if a single batch contains two updates for one key?",
      "Select one winner per key before writing. PostgreSQL can reject a single ON CONFLICT DO UPDATE statement that tries to update the same row twice.",
      "https://www.postgresql.org/docs/current/sql-insert.html"
    ],
    [
      "Commit or roll back a batch",
      "A transaction groups changes into one unit. A load may write rows and record the last processed file. Keep both changes in one database transaction so a failed batch can be undone together.",
      "CREATE TEMP TABLE loaded (file_id int);\nBEGIN;\nINSERT INTO loaded VALUES (42);\nSELECT COUNT(*) FROM loaded;\nROLLBACK;\nSELECT COUNT(*) FROM loaded;",
      "Inside the transaction you see one row. After ROLLBACK you see zero. Use COMMIT when all checks pass.",
      "Does rollback also undo a file uploaded to cloud storage?",
      "No. A database transaction only covers work inside it. Use a stable file name and record the upload state so a retry can check what already succeeded.",
      "https://www.postgresql.org/docs/current/tutorial-transactions.html"
    ],
    [
      "Read an execution plan",
      "A query plan shows how the database expects to find rows. EXPLAIN ANALYZE runs the query and adds actual counts and timings. Start by comparing estimated rows with actual rows.",
      "CREATE TEMP TABLE clicks AS\nSELECT i AS id FROM generate_series(1, 10000) AS g(i);\nANALYZE clicks;\nEXPLAIN ANALYZE SELECT * FROM clicks WHERE id = 7;\nCREATE INDEX clicks_by_id ON clicks(id);\nEXPLAIN ANALYZE SELECT * FROM clicks WHERE id = 7;",
      "Both queries find one row. Look for a sequential scan before the index and an index or bitmap scan after it. The exact plan depends on the database.",
      "Why might a database ignore an index?",
      "If most rows match, reading the table in order can be cheaper. Check the filter, estimates and table size. EXPLAIN ANALYZE actually executes writes too.",
      "https://www.postgresql.org/docs/current/using-explain.html"
    ],
    [
      "Partition a large event table",
      "A partition holds part of a table. Splitting by month lets the database skip unrelated months for a date filter. This is called partition pruning. It also makes removing an old month easier.",
      "CREATE TEMP TABLE hits (day date) PARTITION BY RANGE (day);\nCREATE TEMP TABLE jan PARTITION OF hits\n  FOR VALUES FROM ('2026-01-01') TO ('2026-02-01');\nCREATE TEMP TABLE feb PARTITION OF hits\n  FOR VALUES FROM ('2026-02-01') TO ('2026-03-01');\nEXPLAIN SELECT * FROM hits WHERE day = DATE '2026-02-01';",
      "With pruning enabled the plan can read only feb. February 1 belongs to the second partition because the upper limit is excluded.",
      "What happens when a March row arrives?",
      "This table has no matching partition, so the insert fails. Prepare future partitions or use a default partition and monitor it.",
      "https://www.postgresql.org/docs/current/ddl-partitioning.html"
    ]
  ],
  "Python": [
    [
      "Convert text to numbers",
      "A CSV file often gives you text even when a field looks like a number. A variable gives a value a name. Convert the quantity to an integer before doing arithmetic.",
      "units = \"3\"\nprint(units * 2)\nprint(int(units) * 2)",
      "The first line prints 33 because Python repeats the string. The second prints 6 because int turns the text into a number.",
      "Should you convert every field made of digits to an integer?",
      "Keep codes such as \"0012\" as text if the leading zeros matter. Convert values that you plan to measure or add.",
      "https://docs.python.org/3/library/functions.html"
    ],
    [
      "Use lists, tuples and sets",
      "A list keeps items in order and allows changes. A tuple groups values in a fixed order. A set keeps each distinct value once. Think of repeated visits and unique visitors.",
      "visits = [\"Ana\", \"Sam\", \"Ana\"]\nvisits.append(\"Lee\")\ncounts = (len(visits), len(set(visits)))\nprint(counts)",
      "The tuple is (4, 3). There are four visits from three people.",
      "How do you remove repeats and keep first appearance order?",
      "Use list(dict.fromkeys(visits)). Dictionary keys are unique and keep insertion order. A set alone gives no such order guarantee.",
      "https://docs.python.org/3/tutorial/datastructures.html"
    ],
    [
      "Read a dictionary safely",
      "A dictionary connects keys to values. One order can have a price and an optional coupon. Use square brackets for required keys and get for optional ones.",
      "order = {\"price\": 90, \"coupon\": None}\nprint(order[\"price\"])\nprint(order.get(\"tax\", 0))\nprint(order.get(\"coupon\", \"none\"))",
      "You get 90, 0 and None. The tax key is missing, so its default applies. The coupon key exists and holds None.",
      "Why can value or 10 be a problem for prices?",
      "It replaces every false value, including a valid zero. Test value is None if only a missing value should get the fallback.",
      "https://docs.python.org/3/tutorial/datastructures.html"
    ],
    [
      "Filter rows in a loop",
      "A for loop reads one item at a time. An if statement decides what to keep. Start with an empty list and append each valid price. A list comprehension is a shorter way to write the same idea.",
      "prices = [30, None, 0, -5]\nvalid = []\nfor price in prices:\n    if price is not None and price >= 0:\n        valid.append(price)\nprint(valid)\nprint([p for p in prices if p is not None and p >= 0])",
      "Both print [30, 0]. The check for None runs first, so Python never compares None with a number.",
      "Why avoid removing items directly from a list while looping over it?",
      "Removing an item shifts the next one into its place. The loop can skip that item. Build a new list or iterate over a copy.",
      "https://docs.python.org/3/tutorial/controlflow.html"
    ],
    [
      "Write a reusable cleaning function",
      "A function gives a task a name. It takes an input and returns a result. To compare city names, remove spaces around the text and use the same letter case each time.",
      "def clean_city(city: str) -> str:\n    return city.strip().lower()\n\nprint(clean_city(\" Pune \"))\nprint(clean_city(\"PUNE\"))",
      "Both calls print pune. The type hints describe what the function expects and returns.",
      "Do type hints stop a missing value from entering this function?",
      "No. If None is valid input, check for it first and decide whether to return None or report the row. Update the hints to match.",
      "https://docs.python.org/3/tutorial/controlflow.html"
    ],
    [
      "Avoid shared mutable defaults",
      "Python creates a default argument once when it defines a function. A default list can accidentally collect data from older calls. Use None and create a fresh list inside the function.",
      "def add_id(value, batch=None):\n    if batch is None:\n        batch = []\n    batch.append(value)\n    return batch\n\nprint(add_id(1))\nprint(add_id(2))",
      "The first call prints [1]. The second prints [2]. Changing the default to an empty list and reusing it would make the second result [1, 2].",
      "What happens if the caller supplies a list?",
      "append changes that same list. Copy it first with list(batch) if the original must stay unchanged.",
      "https://docs.python.org/3/tutorial/controlflow.html"
    ],
    [
      "Count and group events",
      "Counter counts how often each value occurs. defaultdict creates a starting value the first time you look up a new key. Use them for order counts and totals by buyer.",
      "from collections import Counter, defaultdict\n\norders = [(\"A\", 30), (\"B\", 15), (\"A\", 20)]\ncounts = Counter(name for name, price in orders)\ntotals = defaultdict(int)\nfor name, price in orders:\n    totals[name] += price\nprint(counts[\"A\"], totals[\"A\"])",
      "A has two orders and spent 50. int() gives each new buyer a starting total of zero.",
      "How much memory does the running total need?",
      "It keeps one entry per distinct buyer. A million orders for ten buyers need only ten total entries. Many unique buyers may require grouping in a database.",
      "https://docs.python.org/3/library/collections.html"
    ],
    [
      "Sort records and settle ties",
      "The key argument tells sorted what to compare. Python compares tuples from left to right. Use a negative score to put high scores first and the name to settle ties.",
      "rows = [(\"Sam\", 90), (\"Ana\", 90), (\"Lee\", 70)]\nranked = sorted(rows, key=lambda r: (-r[1], r[0]))\nprint(ranked[:2])",
      "You get [('Ana', 90), ('Sam', 90)]. The slice keeps the first two records. The original list stays unchanged.",
      "How does list.sort() differ from sorted()?",
      "list.sort() changes the list and returns None. sorted() creates a new list and accepts other types of input such as a generator.",
      "https://docs.python.org/3/library/functions.html"
    ],
    [
      "Parse CSV with quoted fields",
      "A comma inside a quoted name is part of the name. The csv module understands quotes and column headings. StringIO lets you try a sample file in memory.",
      "import csv\nfrom io import StringIO\n\ndata = StringIO('name,units\\n\"Roy, Sam\",3\\n')\nfor row in csv.DictReader(data):\n    print(row[\"name\"], int(row[\"units\"]))",
      "The output is Roy, Sam 3. DictReader uses the header as dictionary keys. The name stays together.",
      "How do you read a large CSV without loading it all?",
      "Open the file with a with block, the correct encoding and newline=\"\". Loop over DictReader directly and write results in small batches.",
      "https://docs.python.org/3/library/csv.html"
    ],
    [
      "Flatten a JSON response",
      "JSON often stores one order with several items inside it. json.loads turns a JSON string into Python objects. Keep the parent order ID on each item so you can join the rows later.",
      "import json\n\norder = json.loads('{\"id\":7,\"items\":[{\"sku\":\"A\"},{\"sku\":\"B\"}]}')\nrows = [(order[\"id\"], item[\"sku\"]) for item in order[\"items\"]]\nprint(rows)",
      "You get [(7, 'A'), (7, 'B')]. Each output row now means one item. An empty items list produces no item rows.",
      "How do you keep orders with zero items?",
      "Write a separate orders table with one row per order. Keep the item details in a second table and use a left join for the report.",
      "https://docs.python.org/3/library/json.html"
    ],
    [
      "Validate rows and isolate errors",
      "A bad quantity can stop an entire load. Catch the specific conversion error, record where it happened and keep valid rows. A separate list makes rejected rows easy to count.",
      "valid, rejected = [], []\nfor line, value in enumerate([\"4\", \"bad\", \"0\"], start=1):\n    try:\n        valid.append(int(value))\n    except ValueError:\n        rejected.append(line)\nprint(valid, rejected)",
      "The output is [4, 0] [2]. Row 2 needs review. Zero passes the conversion check.",
      "Should every error be skipped so the pipeline finishes?",
      "No. Agree on a limit for bad rows and alert when the limit is exceeded. Let unexpected failures surface so missing data cannot look like a successful run.",
      "https://docs.python.org/3/tutorial/errors.html"
    ],
    [
      "Calculate money with Decimal",
      "Binary floating point can store a small approximation of a decimal price. Decimal created from the original text keeps decimal digits exact for common price calculations.",
      "from decimal import Decimal, ROUND_HALF_UP\n\nprice = Decimal(\"2.675\")\nprint(price.quantize(Decimal(\"0.01\"), rounding=ROUND_HALF_UP))",
      "This rounding rule gives 2.68. The 0.01 sets the result to two decimal places.",
      "Why might a report disagree with the invoice by a cent?",
      "Rounding each line can differ from rounding the final sum. Match the invoice rule for the rounding mode and when rounding happens.",
      "https://docs.python.org/3/library/decimal.html"
    ],
    [
      "Normalize timestamps to UTC",
      "An offset tells you how a local clock relates to UTC, a shared time standard. Parse the offset before comparing events from different countries. Converting can change the calendar date.",
      "from datetime import datetime, timezone\n\nlocal = datetime.fromisoformat(\"2026-06-02T01:00:00+05:30\")\nprint(local.astimezone(timezone.utc).isoformat())",
      "The output is 2026-06-01T19:30:00+00:00. Subtracting five hours and thirty minutes moves the event into the previous UTC day.",
      "What if the input time has no offset?",
      "Find the source time zone before converting. Check how the system handles repeated or skipped clock times during daylight saving changes.",
      "https://docs.python.org/3/library/datetime.html"
    ],
    [
      "Stream records with generators",
      "A generator pauses at yield and resumes when you ask for the next value. This lets a job process one record at a time, even when the source is large.",
      "def records():\n    for n in range(1, 5):\n        yield n * 10\n\nstream = records()\nprint(next(stream))\nprint(sum(stream))\nprint(list(stream))",
      "The first call takes 10. The sum uses 20, 30 and 40 to give 90. The final list is empty because the stream is exhausted.",
      "Does a generator always keep memory low?",
      "Only if the source and later steps also avoid storing all rows. Calling list(stream) on a fresh stream collects everything.",
      "https://docs.python.org/3/tutorial/classes.html"
    ],
    [
      "Batch writes efficiently",
      "Sending one row per database request can be slow. itertools.batched groups items into small tuples. It is available from Python 3.12. The last tuple can be shorter than the rest.",
      "from itertools import batched\n\nfor batch in batched(range(1, 8), 3):\n    print(batch)",
      "You get (1, 2, 3), (4, 5, 6) and (7,). The last row still needs a write.",
      "How would you decide the batch size?",
      "Test several sizes with real row widths. Compare rows per second, memory, database limits and the cost of repeating a failed batch.",
      "https://docs.python.org/3/library/itertools.html"
    ],
    [
      "Write rows safely to a database",
      "SQLite can create a temporary database in memory. A placeholder keeps values separate from SQL text. executemany sends several sets of values using one statement. The connection context commits on success or rolls back an open transaction on failure.",
      "import sqlite3\n\ndb = sqlite3.connect(\":memory:\")\nwith db:\n    db.execute(\"CREATE TABLE events (id INTEGER PRIMARY KEY)\")\n    db.executemany(\"INSERT INTO events VALUES (?) ON CONFLICT(id) DO NOTHING\",\n                   [(1,), (2,), (1,)])\nprint(db.execute(\"SELECT COUNT(*) FROM events\").fetchone()[0])\ndb.close()",
      "The count is 2. The primary key catches the repeated 1. The conflict rule skips that repeat. Closing the connection discards this in-memory database.",
      "When is skipping repeated IDs a bad choice?",
      "When an event can be corrected later. Store the version and update only if the new version is more recent.",
      "https://docs.python.org/3/library/sqlite3.html"
    ],
    [
      "Test a transformation",
      "A unit test checks a small part of the pipeline using known inputs. Give the function a normal value, a boundary value and a missing value. A test should fail if a change breaks a rule.",
      "import unittest\n\ndef valid_price(value):\n    return value is not None and value >= 0\n\nclass TestPrice(unittest.TestCase):\n    def test_boundary(self):\n        self.assertTrue(valid_price(0))\n        self.assertFalse(valid_price(-1))\n        self.assertFalse(valid_price(None))\n\nsuite = unittest.defaultTestLoader.loadTestsFromTestCase(TestPrice)\nunittest.TextTestRunner().run(suite)",
      "One test runs with three checks. It reports OK. Change >= to > and the zero check fails.",
      "What else would you test before releasing a load?",
      "Load a tiny file into a test table twice. Check the row count, keys and totals after each run. This tests how the parts work together and whether retries add duplicates.",
      "https://docs.python.org/3/library/unittest.html"
    ],
    [
      "Limit concurrent work",
      "A thread pool lets several tasks wait for input at the same time. This can help when reading files or waiting for web services. Here a small local function stands in for a remote lookup.",
      "from concurrent.futures import ThreadPoolExecutor\n\ndef lookup(order_id):\n    return f\"order-{order_id}\"\n\nwith ThreadPoolExecutor(max_workers=2) as pool:\n    print(list(pool.map(lookup, [3, 1, 2])))",
      "You get ['order-3', 'order-1', 'order-2']. At most two workers run tasks at once. map returns results in input order even if tasks finish in another order.",
      "Why avoid a very large worker pool for an API?",
      "Too many requests can hit service limits or exhaust connections. Set a worker limit and request timeouts, respect rate limits and retry temporary failures only when safe.",
      "https://docs.python.org/3/library/concurrent.futures.html"
    ]
  ]
};
