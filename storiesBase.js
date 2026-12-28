window.storiesBase={
  "SQL": [
    [
      "Nina is packing phone orders before the van leaves. Orders 81, 82 and 83 cost 49, 50 and 75. The shop pays for extra insurance from 50 upward, and a missed parcel could cost the shop the whole sale.",
      [
        "3 orders",
        "Check amount",
        "Keep 50 and 75",
        "Insurance list"
      ],
      [
        "Read the orders table. Each row is one parcel. Use its ID to tell parcels apart even when their prices match.",
        "Compare each amount with 50. The phrase “from 50” includes 50, so the condition is amount >= 50.",
        "Order 81 falls below the limit. Orders 82 and 83 pass. A strict greater-than check would lose order 82.",
        "Show the ID and amount for each match so the packer can check the label. Customer addresses can stay out of this report."
      ],
      "A cold store wants the IDs of active fridges outside the safe range of 2 to 8 degrees. Ignore fridges under repair.",
      "Keep the two temperature checks in parentheses. The active check must apply to both.\n\nSELECT id\nFROM (VALUES (1, true, 1), (2, true, 8),\n             (3, false, 10), (4, true, 9))\n  AS fridge(id, active, temp)\nWHERE active AND (temp < 2 OR temp > 8)\nORDER BY id;",
      "Expect 1 and 4. Set fridge 1 to exactly 2. Only 4 should remain, and fridge 3 should stay off the list."
    ],
    [
      "Omar can send only two technicians out before lunch. Tickets 14 and 11 have waited 40 minutes each, while ticket 8 has waited 55. The team promises to serve the lower ticket number first when wait times match.",
      [
        "3 waiting tickets",
        "Longest wait first",
        "Resolve 40 min tie",
        "Send 8 and 11"
      ],
      [
        "Take a snapshot of the queue at one moment, so the wait times use the same clock.",
        "Sort wait_minutes in descending order. Ticket 8 moves to the front because 55 is the largest value.",
        "Sort equal waits by ticket ID in ascending order. Ticket 11 comes before 14. The smaller ID matters only within a tie.",
        "Take two rows after sorting. Limiting the input first could discard the longest wait before the comparison."
      ],
      "The warehouse has room for two deliveries. Choose the earliest dates, break ties by booking number and put unknown dates last.",
      "Use ASC for the earliest dates and NULLS LAST to make the missing-date rule visible.\n\nSELECT booking, due\nFROM (VALUES (5, NULL), (3, DATE '2026-04-08'),\n             (2, DATE '2026-04-08'), (6, DATE '2026-04-07'))\n  AS deliveries(booking, due)\nORDER BY due ASC NULLS LAST, booking\nLIMIT 2;",
      "The order should be 6 then 2. Swap the first and last input rows and confirm the same two bookings still win."
    ],
    [
      "A hotel dashboard says all rooms are free to clean. Priya checks three checkout times and sees 10:30, 11:00 and a blank. The last guest might still be asleep, so sending a cleaner too early would be embarrassing.",
      [
        "3 room records",
        "Check checkout time",
        "1 unknown checkout",
        "Call reception"
      ],
      [
        "Room 301 has a checkout time of 10:30. Room 302 has 11:00. Room 303 has NULL because the front desk has no recorded checkout.",
        "Use checked_out_at IS NULL to find room 303. A comparison with an ordinary time cannot answer a question about missing data.",
        "Keep the raw time and add a readable status. A made-up time like midnight would make the room look empty.",
        "Send room 303 to reception for a check. Once staff enter a real checkout time it will leave the review list."
      ],
      "A courier can provide a preferred phone, a backup phone or neither. An empty string also means no number. Choose one contact value per courier.",
      "Turn each empty string into NULL, then take the first available option.\n\nSELECT id, COALESCE(NULLIF(main, ''), NULLIF(backup, ''), 'Ask dispatch') AS contact\nFROM (VALUES (1, '014', '015'), (2, '', '022'),\n             (3, NULL, '')) AS couriers(id, main, backup)\nORDER BY id;",
      "Expect 014, 022 and Ask dispatch. Change the second main number to 019 and verify that it now comes before the backup."
    ],
    [
      "Isha runs the Saturday loyalty draw at a bakery. Kim has paid receipts for 18 and 32. Jo has a paid receipt for 60 and a cancelled one for 25. The prize requires two paid orders worth at least 50 together.",
      [
        "4 receipts",
        "3 paid receipts",
        "Totals by buyer",
        "Kim qualifies"
      ],
      [
        "Read one row per receipt. Counting a row per cake would make a large single order look like several purchases.",
        "Apply WHERE status = 'paid' before counting. Jo loses the cancelled receipt and keeps the paid one worth 60.",
        "Group by buyer ID. Kim has two receipts totaling 50. Jo has one totaling 60.",
        "Use HAVING COUNT(*) >= 2 AND SUM(amount) >= 50. Kim meets both rules. Jo clears the spending rule alone."
      ],
      "A delivery manager wants depots with at least two late trips and an average delay above 10 minutes across those late trips.",
      "Keep only positive delays before calculating the average. Require both group conditions.\n\nSELECT depot, COUNT(*) AS late_trips, AVG(delay) AS avg_delay\nFROM (VALUES ('E', 12), ('E', 10), ('E', 0),\n             ('W', 20), ('N', 9), ('N', 11)) AS trips(depot, delay)\nWHERE delay > 0\nGROUP BY depot\nHAVING COUNT(*) >= 2 AND AVG(delay) > 10;",
      "Only E should appear, with 2 trips and 11 minutes. N averages exactly 10. W has only one late trip."
    ],
    [
      "The call center is about to open. Dev sees four tickets aged 5, 30, 65 and an unknown number of minutes. Tickets from 60 minutes need a manager, and those from 30 minutes need a reminder. A wrong label could hide the oldest ticket.",
      [
        "4 open tickets",
        "Find missing age",
        "Check 60 then 30",
        "Route each ticket"
      ],
      [
        "Read the minutes since each ticket opened. A blank can mean the clock failed, so give it a visible review label.",
        "Check age IS NULL first. Otherwise an unknown age would miss both number comparisons and could appear safe.",
        "Check age >= 60 before age >= 30. A 65-minute ticket meets both rules and CASE stops at the first match.",
        "The tickets go to normal, reminder, manager and review in that order. The manager sees the one urgent call."
      ],
      "A shop needs one row with counts of returns, free samples and paid items. Negative amounts are returns. Zero means a sample. Ignore missing amounts.",
      "For each category, add one for a match and zero for everything else.\n\nSELECT\n  SUM(CASE WHEN amount < 0 THEN 1 ELSE 0 END) AS returns,\n  SUM(CASE WHEN amount = 0 THEN 1 ELSE 0 END) AS samples,\n  SUM(CASE WHEN amount > 0 THEN 1 ELSE 0 END) AS paid\nFROM (VALUES (-3), (0), (4), (7), (NULL)) AS sales(amount);",
      "The counts should be 1, 1 and 2. Their sum should equal COUNT(amount), which is 4."
    ],
    [
      "Maya promised every member of a gym a monthly email. Lee booked two classes, Adi cancelled one and Sal booked none. The email needs a count of completed bookings, including a zero so nobody falls off the list.",
      [
        "3 gym members",
        "Join by member ID",
        "Count completed IDs",
        "Send 3 emails"
      ],
      [
        "Begin with all three members on the left. A list that starts with bookings has no way to find Sal.",
        "Match bookings by member ID and include status = 'done' in the ON condition. Both of Lee’s classes were completed. Adi has no match.",
        "Group by member ID. COUNT(booking_id) skips empty matches. COUNT(*) would count the placeholder row for Adi and Sal.",
        "The email counts are Lee 2, Adi 0 and Sal 0. Compare the number of email rows against the member count before sending."
      ],
      "List every store and its total shipped value. Store B has only pending orders. Store C has never received an order.",
      "Put the shipping rule in ON. Use zero when a store has no matching shipped amounts.\n\nWITH stores(id) AS (VALUES ('A'), ('B'), ('C')),\norders(store, state, amount) AS (\n  VALUES ('A', 'sent', 30), ('A', 'sent', 12), ('B', 'pending', 80)\n)\nSELECT s.id, COALESCE(SUM(o.amount), 0) AS shipped\nFROM stores s LEFT JOIN orders o\n  ON s.id = o.store AND o.state = 'sent'\nGROUP BY s.id ORDER BY s.id;",
      "Expect A 42, B 0 and C 0. Change B’s status to sent. The output should still contain three stores and B should show 80."
    ],
    [
      "At 6 a.m., Kiran has to publish yesterday’s sales. Four shops owe a file, but the inbox contains East twice, West once, South once and an unreadable file. Counting files would let a missing shop slip through.",
      [
        "4 expected shops",
        "5 inbox files",
        "Look for each shop",
        "North is missing"
      ],
      [
        "Start with East, West, North and South from the shop list. The inbox can only tell you about files that arrived.",
        "For each expected shop, search yesterday’s delivery records for the same shop. Include the date so an older file cannot pass the check.",
        "EXISTS becomes true as soon as a match is found. Both East files satisfy one expectation. A NULL shop name cannot match North.",
        "NOT EXISTS keeps North alone. Send one reminder and keep the unreadable file for a separate quality check."
      ],
      "Find passengers who bought a ticket for train 9 but never boarded that train. One passenger boarded train 8 instead.",
      "Check both the passenger and train. A scan for another train should not count.\n\nWITH tickets(person, train) AS (VALUES ('A', 9), ('B', 9), ('C', 9)),\nscans(person, train) AS (VALUES ('A', 9), ('B', 8), (NULL, 9))\nSELECT t.person FROM tickets t\nWHERE t.train = 9 AND NOT EXISTS (\n  SELECT 1 FROM scans s\n  WHERE s.person = t.person AND s.train = t.train\n)\nORDER BY t.person;",
      "B and C are missing. Add a second scan for A on train 9. The missing list should stay the same."
    ],
    [
      "Two food trucks each start the day with receipt 1. On Friday, Ana sees both trucks sell the same 6-unit lunch as their first sale. The cash report comes up 6 short if the two identical receipts collapse into one.",
      [
        "2 truck feeds",
        "Label each truck",
        "Stack both feeds",
        "2 sales worth 12"
      ],
      [
        "Read receipt number and amount from each truck in the same order. A number is unique only inside one truck.",
        "Add a truck name before combining the data. North 1 and South 1 can now be traced to different cash drawers.",
        "UNION ALL keeps every row. Without truck labels, plain UNION would collapse the two identical pairs of 1 and 6.",
        "Count two sales and sum 12. A second upload of the North file needs its own check against truck and receipt number."
      ],
      "Combine orders from a website and a shop. The shop sends amount before ID, and the website stores the ID as text. Preserve every order and identify its source.",
      "Select columns explicitly in the same order. Convert IDs to text so the web ID keeps its leading zeros.\n\nWITH web(id, amount) AS (VALUES ('007', 40)),\nshop(amount, id) AS (VALUES (40, 7))\nSELECT 'web' AS channel, id, amount FROM web\nUNION ALL\nSELECT 'shop', id::text, amount FROM shop;",
      "Expect two rows and a total of 80. Verify that the web ID is still 007 and the shop ID is 7."
    ],
    [
      "Ravi is negotiating prices for three delivery routes. Route A costs 20 and 40 on two trips, B costs 45 on one trip and C costs 15 on one trip. His boss wants routes whose total bill exceeds the average route bill.",
      [
        "4 trip costs",
        "3 route totals",
        "Average bill is 40",
        "Review A and B"
      ],
      [
        "Start at the trip level. Taking the average now gives 30 per trip, which answers a different question.",
        "Create a named WITH result called route_totals. Group by route and sum the costs to get A 60, B 45 and C 15.",
        "Take the average of those three totals. Each route contributes one value, so 120 divided by 3 gives 40.",
        "Read route_totals again and keep totals above 40. A and B both need a price review."
      ],
      "A library wants readers who borrowed more books than the average active reader. Count each loan once. People with no loans are outside this comparison.",
      "Build one row per reader first. Calculate the benchmark from those rows and return it alongside each winning count.\n\nWITH loans(reader) AS (VALUES ('Lu'), ('Lu'), ('Lu'), ('Bo'), ('Jo'), ('Jo')),\ncounts AS (\n  SELECT reader, COUNT(*) AS books FROM loans GROUP BY reader\n), benchmark AS (\n  SELECT AVG(books) AS mean_books FROM counts\n)\nSELECT reader, books, mean_books\nFROM counts CROSS JOIN benchmark\nWHERE books > mean_books;",
      "Lu has 3 books against a mean of 2. Jo has exactly 2 and should stay out. The benchmark must return exactly one row."
    ],
    [
      "At a cinema, Ben closes May’s books at midnight. Two ticket scans arrive at May 31 23:59:59.900 and June 1 00:00:00 on the cinema clock. Counting either twice would change the amount owed to the film studio.",
      [
        "2 local scan times",
        "Start on May 1",
        "Stop before June 1",
        "1 scan in May"
      ],
      [
        "Choose the cinema’s local time for the report. Convert timestamps to that clock first if the source records a different zone.",
        "Keep scans at or after May 1 midnight. This includes the first instant of May.",
        "Use a strict upper bound before June 1. The scan with a fraction of a second is still in May. A cutoff at 23:59:59 would lose it.",
        "Group the remaining scans by day. May 31 gets one scan and June’s query starts with the other."
      ],
      "A night shift starts at 22:00 on July 1 and ends at 06:00 the next morning. Count scans per hour during the shift, using local times.",
      "Use both dates in the filter and group by the start of each hour. Hours with no scans do not produce rows.\n\nWITH scans(ts) AS (\n  VALUES (TIMESTAMP '2026-07-01 21:59'), (TIMESTAMP '2026-07-01 22:00'),\n         (TIMESTAMP '2026-07-02 05:59'), (TIMESTAMP '2026-07-02 06:00')\n)\nSELECT date_trunc('hour', ts) AS slot, COUNT(*)\nFROM scans\nWHERE ts >= TIMESTAMP '2026-07-01 22:00'\n  AND ts < TIMESTAMP '2026-07-02 06:00'\nGROUP BY 1 ORDER BY 1;",
      "Expect two hours with one scan each, 22:00 and 05:00. The scan at 06:00 belongs to the next shift."
    ],
    [
      "Zara is printing medals for a coding contest. Four scores are 98, 98, 93 and 90. The organizer promises silver to everyone with the second distinct score, even if two people tie for gold.",
      [
        "4 contest scores",
        "Sort high to low",
        "Ranks 1, 1, 2, 3",
        "Silver for 93"
      ],
      [
        "Drop missing scores before ranking. One row represents one contestant’s final result.",
        "Order the window by score descending. Leave the contestant ID out of this comparison so equal scores stay tied.",
        "DENSE_RANK assigns 1 to both 98s. The next score gets 2. Ordinary RANK would leave a gap and assign 3 to 93.",
        "Filter the ranked results in an outer query. Score 93 wins silver. Sort the final names separately for printing."
      ],
      "Find the two highest distinct salaries in each team and return every employee on those salaries. Skip anyone with an unknown salary.",
      "Restart the ranking for each team. Filter after calculating the rank.\n\nWITH staff(team, name, pay) AS (\n  VALUES ('A','Jo',90), ('A','Li',80), ('A','Mo',80),\n         ('A','Al',70), ('B','Yu',60), ('B','Di',NULL)\n), ranked AS (\n  SELECT *, DENSE_RANK() OVER (PARTITION BY team ORDER BY pay DESC) AS pos\n  FROM staff WHERE pay IS NOT NULL\n)\nSELECT team, name, pay FROM ranked WHERE pos <= 2 ORDER BY team, pos, name;",
      "Team A returns Jo, Li and Mo. Team B returns Yu alone. Adding another person with 80 to A should add a fourth A row."
    ],
    [
      "A delivery app shows a parcel back at the depot after the customer has signed for it. Nia finds three updates for parcel 44. Version 3 says delivered, version 2 arrived late, and a correction to version 3 has a newer receipt number.",
      [
        "3 updates for 44",
        "Group by parcel",
        "Version then receipt",
        "Keep correction"
      ],
      [
        "The feed has version 3 receipt 80, version 2 receipt 81 and version 3 receipt 82. Sorting by receipt alone can let an older version win.",
        "Use PARTITION BY parcel_id so every parcel gets its own winner. Otherwise a single update could win for the whole company.",
        "Order by version descending first. The source says the larger receipt number wins within a version. Receipt 82 beats 80.",
        "Keep ROW_NUMBER() = 1 in the next query. The corrected delivery stays visible and a late version 2 can no longer replace it."
      ],
      "Each user can turn email on or off. Keep the latest choice per user, then list only users who are still subscribed.",
      "Rank all changes before applying the subscription filter. Filtering out cancellations first would bring old permissions back.\n\nWITH changes(id, seq, enabled) AS (\n  VALUES (1,1,true), (1,2,false), (2,1,true)\n), latest AS (\n  SELECT *, ROW_NUMBER() OVER (PARTITION BY id ORDER BY seq DESC) AS rn\n  FROM changes\n)\nSELECT id FROM latest WHERE rn = 1 AND enabled;",
      "Only user 2 should appear. Add (1,3,true) and both users should appear. The sequence number is unique per user."
    ],
    [
      "Harish tracks daily donations for a school library. Monday brought 100, Tuesday 60 and Thursday 90. Wednesday’s file is missing. A chart says Thursday improved by 30 since yesterday, and he needs to explain why that label is misleading.",
      [
        "100, 60, gap, 90",
        "Sort reported days",
        "Prior row is 60",
        "250 recorded so far"
      ],
      [
        "Prepare one row per reported day. Several gifts on Monday must be added before comparing one day with another.",
        "Order by date inside the window. Tuesday follows Monday and Thursday follows Tuesday in the available data.",
        "LAG finds the prior row. Thursday’s 90 minus Tuesday’s 60 is 30. You cannot claim a change since Wednesday without Wednesday’s data.",
        "A running SUM gives 100, 160 and 250. Label the total as recorded donations and flag Wednesday for follow-up."
      ],
      "Compute the change from yesterday for days 1 through 4. Day 3 has no reading. Preserve the gap and avoid claiming a change on day 4.",
      "Create every expected day. A left join keeps a missing observation as NULL, so subtraction across a gap gives NULL.\n\nWITH readings(day, temp) AS (VALUES (1,18), (2,21), (4,22)),\ndays(day) AS (VALUES (1), (2), (3), (4))\nSELECT d.day, r.temp,\n       r.temp - LAG(r.temp) OVER (ORDER BY d.day) AS change\nFROM days d LEFT JOIN readings r ON d.day = r.day\nORDER BY d.day;",
      "The changes should be NULL, 3, NULL and NULL. Add day 3 with 20 and verify that the last two changes become −1 and 2."
    ],
    [
      "Pia’s cafe sells two teas and a sandwich on receipt 51. The customer pays with a voucher and cash. A report joins both payment rows to both receipt lines and claims the kitchen made six items instead of three.",
      [
        "2 lines, 2 payments",
        "4 joined pairs",
        "Sum each side first",
        "3 items sold"
      ],
      [
        "One receipt line holds a product and quantity. The pair receipt_id and line_no identifies it. A payment uses its own payment number.",
        "Joining only on receipt_id pairs the two-tea line with both payments and does the same for the sandwich. The sum becomes 2 + 2 + 1 + 1.",
        "Group each table by receipt_id first. The item summary has three units. The payment summary has one total covering cash and voucher.",
        "Join the two summaries. Each side now contributes one row for receipt 51, so the kitchen count stays at three."
      ],
      "A concert ticket can reserve one seat for one show. The same seat may be booked again for a different show. Prevent double bookings and negative ticket prices.",
      "Make show and seat the combined key. Require a known price and allow zero for free seats.\n\nCREATE TEMP TABLE reservations (\n  show_id int,\n  seat text,\n  price numeric(10,2) NOT NULL CHECK (price >= 0),\n  PRIMARY KEY (show_id, seat)\n);\nINSERT INTO reservations VALUES (1,'A1',20), (2,'A1',0);\nSELECT COUNT(*) FROM reservations;",
      "Expect 2 rows. Separately try inserting (1,'A1',25) and then (1,'B1',-2). Each should fail for a different reason."
    ],
    [
      "An inventory job times out after saving a stock count of 12 for item 8 at version 5. Dylan receives the same message again, then a delayed version 4 showing 16. If he adds every message to stock, the shop will sell goods it cannot ship.",
      [
        "Item 8 has 12",
        "Replay version 5",
        "Skip old version 4",
        "Stock stays 12"
      ],
      [
        "The supplier sends full counts. A count of 12 replaces an old count. It is not an instruction to add 12.",
        "Use item ID as a unique key. A repeat message finds the existing row, so the database can choose an update instead of a new row.",
        "Compare incoming version with saved version. Equal 5 is a replay. Older 4 is stale. Neither gets past a strict greater-than test.",
        "Item 8 still shows 12 units after both messages. A real version 6 can replace the count. Investigate conflicting values with the same version."
      ],
      "Maintain the highest meter reading per device. The meter only increases during its lifetime. Replaying a lower reading should do nothing.",
      "Use the device key to find repeats. Let PostgreSQL change a row only when the incoming reading is greater.\n\nCREATE TEMP TABLE meters (device int PRIMARY KEY, reading int NOT NULL);\nINSERT INTO meters VALUES (1,40);\nINSERT INTO meters VALUES (1,38), (2,7)\nON CONFLICT (device) DO UPDATE\nSET reading = EXCLUDED.reading\nWHERE EXCLUDED.reading > meters.reading;\nSELECT * FROM meters ORDER BY device;",
      "Expect device 1 at 40 and device 2 at 7. Repeat just the second insert with 45 for device 1. It should advance to 45. A meter replacement would need a new device key."
    ],
    [
      "Asha’s payroll import writes 24 rows and then marks file 19 complete. One morning the system stops between those steps. A second run could pay the same staff twice if the rows survive without the completion record.",
      [
        "Open transaction",
        "Write 24 rows",
        "Record file 19",
        "Commit together"
      ],
      [
        "Start a transaction before inserting a payroll batch. Give each payment a unique business key such as file ID and line number.",
        "Insert all 24 rows and compare the count and total with the file. If they disagree, roll back and investigate.",
        "Record file 19 in the database’s load history inside that same transaction. A unique file ID helps catch a second attempt.",
        "Commit both changes together. If the connection drops during commit, inspect the load history before deciding to retry. External money transfers need their own safeguards."
      ],
      "Move 20 credits from wallet 1 to wallet 2. Try a dry run that proves you can undo both changes.",
      "Use two known wallet rows. Inspect the balances inside the transaction and again after the rollback.\n\nCREATE TEMP TABLE wallets (id int PRIMARY KEY, balance int NOT NULL CHECK (balance >= 0));\nINSERT INTO wallets VALUES (1,50), (2,10);\nBEGIN;\nUPDATE wallets SET balance = balance - 20 WHERE id = 1;\nUPDATE wallets SET balance = balance + 20 WHERE id = 2;\nSELECT * FROM wallets ORDER BY id;\nROLLBACK;\nSELECT * FROM wallets ORDER BY id;",
      "Balances should be 30 and 30 inside the transaction, then 50 and 10 outside. For a real transfer, verify each update affected one row before committing."
    ],
    [
      "A customer asks Jules to find parcel 7821 while a queue grows behind the counter. The lookup returns a single parcel, but the database checks 100,000 labels. Jules needs evidence before asking the team to add an index.",
      [
        "100,000 labels",
        "Read the first plan",
        "Index parcel ID",
        "Compare row counts"
      ],
      [
        "Run EXPLAIN ANALYZE on the read query in a test environment. Look for a sequential scan, which visits rows across the table.",
        "Read actual rows and rows removed by filter. One result with 99,999 removed tells you most visits were wasted.",
        "Create an index on parcel_id in the test table. It keeps keys in a searchable structure that points to matching rows.",
        "Run the same lookup again. Compare scan type, buffer counts and repeated timings. A warm cache can make the second run faster even without an index."
      ],
      "An events table has 50,000 rows. Only 50 belong to customer 7. How can you see whether an index helps the lookup?",
      "Generate a repeatable sample and refresh planner statistics. Compare how many data pages each plan touches.\n\nCREATE TEMP TABLE visits AS\nSELECT n AS visit, n % 1000 AS customer\nFROM generate_series(1,50000) AS series(n);\nANALYZE visits;\nEXPLAIN (ANALYZE, BUFFERS) SELECT * FROM visits WHERE customer = 7;\nCREATE INDEX visits_customer ON visits(customer);\nEXPLAIN (ANALYZE, BUFFERS) SELECT * FROM visits WHERE customer = 7;",
      "Both plans should return 50 rows. Compare the top-level buffer counts and scan types. Try customer >= 0 next and explain why reading the whole table may make sense."
    ],
    [
      "Every day, Mo opens a dashboard for this month’s bike rentals. The company stores years of rides and adds a million more each month. Reading January’s rides to answer a February question wastes time.",
      [
        "Rentals by date",
        "Monthly partitions",
        "Filter February",
        "Skip January"
      ],
      [
        "One parent table gives the dashboard a single name to query. Each row is stored in a child table based on its rental date.",
        "January covers January 1 up to February 1. February starts exactly at February 1, so a boundary ride has one home.",
        "Use a range on the rental date itself. PostgreSQL can compare the filter with each child table’s date limits.",
        "With pruning enabled, the plan skips January. Confirm it with EXPLAIN and make sure the next month’s partition exists before new rides arrive."
      ],
      "Split a help desk log into two weekly partitions starting on June 1 and June 8. Prove which partition receives a ticket on June 8.",
      "Use adjacent boundaries and ask PostgreSQL for the physical table name stored with each row.\n\nCREATE TEMP TABLE tickets (opened date) PARTITION BY RANGE (opened);\nCREATE TEMP TABLE week_a PARTITION OF tickets\n  FOR VALUES FROM ('2026-06-01') TO ('2026-06-08');\nCREATE TEMP TABLE week_b PARTITION OF tickets\n  FOR VALUES FROM ('2026-06-08') TO ('2026-06-15');\nINSERT INTO tickets VALUES ('2026-06-07'), ('2026-06-08');\nSELECT opened, tableoid::regclass AS stored_in FROM tickets ORDER BY opened;",
      "June 7 belongs to week_a and June 8 to week_b. June 15 would fail without a third or default partition."
    ]
  ],
  "Python": [
    [
      "A supplier sends Zoya an order for 12 boxes, each holding 3 bottles. The packing slip suddenly asks for 121212 bottles. The supplier’s file stores the box count as text, and a lorry is waiting outside.",
      [
        "CSV gives '12'",
        "Check field meaning",
        "Convert to int",
        "Pack 36 bottles"
      ],
      [
        "The characters 1 and 2 arrive together as a string. Printing the value alone can hide its type.",
        "The box count measures a quantity. Multiplying a string by 3 repeats its characters three times and creates the strange packing slip.",
        "Use int on the box count before doing arithmetic. The text becomes the whole number 12. A nonnumeric entry needs review.",
        "Multiply 12 by 3 to get 36 bottles. Keep the original text in the source file so staff can trace the correction."
      ],
      "A stock file gives product code '0042', starting units ' 18 ' and sold units '7'. Make a stock label that keeps the full code and shows remaining units.",
      "Clean the quantity text and convert only the two counts. Leave the code alone.\n\ncode, start, sold = \"0042\", \" 18 \", \"7\"\nleft = int(start.strip()) - int(sold.strip())\nprint(f\"{code} | {left} left\")",
      "Expect 0042 | 11 left. Change sold to '18'. The label should end with 0 left and still show all four code digits."
    ],
    [
      "Eli scans wristbands at a music festival. Band C enters twice, between bands A and B and again after B. The event manager needs both the total gate traffic and the number of unique guests before ordering lunch.",
      [
        "Scans A, C, B, C",
        "List keeps 4 visits",
        "Set keeps A, B, C",
        "Report (4, 3)"
      ],
      [
        "Collect the scans in arrival order. A repeat entry is a real visit, so keep the original list.",
        "The length of the list is four. Staff need that count to decide how many people should work the gate.",
        "Build a set of band IDs to remove repeats. Its length is three. The order you see when printing a set is not a queue.",
        "Return the two counts in a tuple with a documented order. Gate staff plan for four visits and catering plans for three guests."
      ],
      "A support queue contains customers D, B, D, A and B. Give each customer one place based on their first request. Also report the number of repeat requests.",
      "Keep a set for fast membership checks and a list for the original queue order.\n\nrequests = [\"D\", \"B\", \"D\", \"A\", \"B\"]\nseen = set()\nqueue = []\nfor person in requests:\n    if person not in seen:\n        seen.add(person)\n        queue.append(person)\nprint(queue, len(requests) - len(queue))",
      "Expect ['D', 'B', 'A'] and 2 repeats. With an empty request list the result should be [] and 0."
    ],
    [
      "A checkout service sends Mina three shipping fees. Order A has 0 for free delivery, B has no fee key and C has a fee of None because a quote is pending. Treating all three alike could charge a customer who earned free delivery.",
      [
        "3 order dictionaries",
        "Look for fee key",
        "Separate None and 0",
        "3 correct labels"
      ],
      [
        "Read each dictionary’s order ID with square brackets because every order must have one. A missing ID needs investigation.",
        "Test whether 'fee' is in the dictionary. A missing key on B means the sender supplied no quote information.",
        "For C, the key exists and its value is None. Check that explicitly. For A, 0 is a real, complete quote.",
        "Label A as free, B as missing and C as pending. A shortcut like fee or 5 would quietly replace A’s valid zero."
      ],
      "A product without a reorder limit should use 10. A limit of None means the buyer must decide. Zero is a valid limit. Build labels for all three.",
      "Use get with a default for a missing key. Test None separately so zero survives.\n\nproducts = [{}, {\"limit\": None}, {\"limit\": 0}]\nfor row in products:\n    limit = row.get(\"limit\", 10)\n    print(\"Ask buyer\" if limit is None else limit)",
      "The three lines should read 10, Ask buyer and 0. Add a row with a limit of 4 and confirm it prints 4."
    ],
    [
      "Tara’s freezer sensors send readings of −18, None, 0 and 75. The report accepts readings from −40 to 10 degrees. Removing every value that looks empty would erase a real thaw at zero degrees.",
      [
        "4 sensor readings",
        "Skip missing value",
        "Check −40 to 10",
        "Keep −18 and 0"
      ],
      [
        "Walk through the readings in time order. Use a new result list so the team can still inspect the original feed.",
        "Check that each value is present before comparing it with a temperature. Python stops an and expression as soon as a condition is false.",
        "Accept both ends of the agreed range. The 75 is outside it. Keep that reading for a sensor investigation in the original data.",
        "The cleaned readings are −18 and 0. A plain if reading check would have hidden the zero and made the freezer look safer."
      ],
      "Keep only available hotel rooms priced between 0 and 100. Some prices are missing. Return the room IDs in original order.",
      "Check availability and a known price before comparing the amount.\n\nrooms = [(8, True, 0), (4, False, 60), (9, True, None),\n         (3, True, 100), (2, True, 120)]\nids = [room for room, free, rate in rooms\n       if free and rate is not None and 0 <= rate <= 100]\nprint(ids)",
      "Expect [8, 3]. Change room 4 to available and confirm [8, 4, 3]. Room 9 should never cause a comparison error."
    ],
    [
      "Three bus depots send Leo the station names 'Park Road', ' PARK ROAD ' and 'Park   Road'. The route report creates three separate stops and splits the passenger count. Leo needs one rule shared by every import.",
      [
        "3 station labels",
        "Split on whitespace",
        "Join and lowercase",
        "One park road"
      ],
      [
        "Keep the station label from each depot for display. Build a separate comparison key from it.",
        "Call split() with no argument. It drops outside whitespace and turns spaces inside the name into word breaks.",
        "Join the words with a single space and apply lower(). All three inputs now produce the same comparison text.",
        "Use the function in every depot import. Check for stations sharing a name in different towns and use a town or station ID when needed."
      ],
      "Clean vendor codes for matching. Remove outside spaces and hyphens, uppercase letters, and return None for missing or empty codes.",
      "Keep the result as text so leading zeros survive. Apply the function only if hyphens carry no meaning in this code system.\n\ndef clean_code(value: str | None) -> str | None:\n    if value is None:\n        return None\n    code = value.strip().replace(\"-\", \"\").upper()\n    return code or None\n\nprint([clean_code(v) for v in [\" 00-ab \", \"00AB\", None, \"-\"]])",
      "Expect ['00AB', '00AB', None, None]. Cleaning '00AB' twice should give the same value as cleaning it once. The type hints use Python 3.10 or later."
    ],
    [
      "A daily returns report surprises Neel on Tuesday. Monday’s damaged cup appears next to Tuesday’s torn bag, even though the files are separate. The same Python worker has been running since Monday with a list hidden in a function default.",
      [
        "Monday adds cup",
        "Worker stays alive",
        "Tuesday adds bag",
        "Separate the lists"
      ],
      [
        "A function defined with a default like errors=[] creates that list when the definition runs. Monday’s call appends cup to it.",
        "The long-running worker keeps the function alive after the Monday file closes. Its default list still contains cup.",
        "Tuesday’s call omits the argument again and receives the same list. Appending bag now makes the result look like two returns.",
        "Change the default to None and create a new list inside the function for each missing argument. Tuesday should receive only bag."
      ],
      "Add a region to an export’s options. Preserve any options the caller supplied without changing their dictionary. Independent calls need independent results.",
      "Copy the caller’s dictionary before changing a top-level key. A shallow copy is enough because only the region field changes.\n\ndef set_region(region, options=None):\n    result = {} if options is None else options.copy()\n    result[\"region\"] = region\n    return result\n\nbase = {\"format\": \"csv\"}\neast = set_region(\"East\", base)\nwest = set_region(\"West\")\nprint(base, east, west)",
      "Base should still contain only format. East should contain format and region. West should contain only its own region. Changing west['region'] must leave east untouched."
    ],
    [
      "At lunchtime, Omar’s sandwich kiosk receives two bread orders of 3 and 5 units and one juice order of 4. The manager needs order counts for staffing and total units for restocking. Those two questions have different answers.",
      [
        "3 order lines",
        "Count each product",
        "Add line quantities",
        "Bread 2 orders, 8 units"
      ],
      [
        "Read each pair as product and quantity. In this feed each line represents one order for that product.",
        "A Counter adds one for each product name. Bread appears twice and juice appears once.",
        "A defaultdict(int) starts each new product at zero. Add 3 and 5 for bread, then 4 for juice.",
        "Report two bread orders and eight bread units. If one order can contain several bread lines, count distinct order IDs before reporting orders."
      ],
      "A call log contains team, status and minutes. Report failed call counts and wasted minutes by team. Include teams that have zero failed calls.",
      "Store all team names before filtering failed calls. Count failures and add minutes separately.\n\nfrom collections import Counter, defaultdict\n\ncalls = [(\"A\", \"fail\", 4), (\"B\", \"ok\", 6), (\"A\", \"fail\", 3)]\nfailures = Counter()\nminutes = defaultdict(int)\nteams = set()\nfor team, status, length in calls:\n    teams.add(team)\n    if status == \"fail\":\n        failures[team] += 1\n        minutes[team] += length\nfor team in sorted(teams):\n    print(team, failures[team], minutes[team])",
      "Team A should show 2 and 7. Team B should show 0 and 0. Add a successful hour-long A call and check that neither failure total changes."
    ],
    [
      "A dispatch board has three drivers for two airport runs. Jin and Ali have ratings of 5, and Bea has 4. Jin has waited 12 minutes and Ali has waited 20. Rosa needs a fair order that stays the same when the feed arrives scrambled.",
      [
        "3 driver records",
        "Highest rating",
        "Longest wait wins",
        "Ali then Jin"
      ],
      [
        "Keep name, rating and waiting time together in each record. Sorting a separate list of ratings would lose the driver details.",
        "Use a negative rating as the first sort key. Python sorts keys from small to large, so −5 comes before −4.",
        "Use negative waiting time next. Ali’s −20 sorts before Jin’s −12. Add a unique driver ID as the final key if both values tie.",
        "Take the first two records after sorting. Using sorted also leaves the original arrival list available for review."
      ],
      "Choose two files to process. Higher priority runs first. For equal priorities choose the smaller file, then the alphabetically earlier unique filename.",
      "Keep the descending rule on priority alone. A single reverse=True would also reverse file size and name.\n\nfiles = [(\"c\", 3, 8), (\"b\", 3, 4), (\"a\", 3, 4), (\"d\", 2, 1)]\nordered = sorted(files, key=lambda f: (-f[1], f[2], f[0]))\nprint([f[0] for f in ordered[:2]])",
      "Expect ['a', 'b']. Reverse the input list and run it again. If c shrinks to size 2 it should move to first place."
    ],
    [
      "A warehouse prints a label with 'Unit 4' in the quantity box. Noor opens the supplier CSV and sees the address '12 Hill Road, Unit 4' inside quotes. A simple split at each comma pushed the real quantity of 9 into an extra column.",
      [
        "Quoted address",
        "Read CSV header",
        "Match named fields",
        "Print quantity 9"
      ],
      [
        "The supplier sends columns address and quantity. The comma inside the quoted address is part of the street information.",
        "Pass the file to csv.DictReader. It reads the header and uses the CSV quoting rules to find the true field boundaries.",
        "Read row['quantity'] by name. Check the raw value is present and convert the text '9' to an integer.",
        "The label now has the full address and nine items. Test a quoted comma every time the supplier changes its export format."
      ],
      "A European supplier separates columns with semicolons. One item description contains a semicolon inside quotes. Sum the units without breaking the description.",
      "Set the delimiter to match the export. Use the same reader for both ordinary and quoted descriptions.\n\nimport csv\nfrom io import StringIO\n\ntext = 'item;units\\n\"Tea; mint\";4\\nCoffee;3\\n'\nrows = csv.DictReader(StringIO(text), delimiter=\";\")\ntotal = 0\nfor row in rows:\n    print(row[\"item\"])\n    total += int(row[\"units\"])\nprint(total)",
      "The first name must be Tea; mint in one field. The second is Coffee and the total is 7. Replace the first 4 with 10 and expect 13."
    ],
    [
      "An online florist sends Kai bouquet order 71 with two flower types and gift card order 72 with an empty list. Flattening the response into flower rows makes the gift card order disappear. Finance still needs both sales on its report.",
      [
        "2 JSON orders",
        "Save parent IDs",
        "Expand flower items",
        "2 orders, 2 items"
      ],
      [
        "Parse the JSON text into a list of dictionaries. Order 71 holds roses and lilies. Order 72 has no flowers.",
        "Write one parent record per order before opening its list of flowers. Both 71 and 72 belong in that record set.",
        "Loop through order 71’s list and copy 71 onto each flower row. Order 72 creates zero flower rows.",
        "Compare counts separately. Finance sees two orders. The packing team gets two flower rows, both linked to 71."
      ],
      "A school returns a JSON list of classes with student names inside. Keep classes that have no students. Produce a class list and a second list linking each student to the right class.",
      "Save the class before the inner loop. An empty student list should leave the class record intact.\n\nimport json\n\ntext = '[{\"id\":3,\"students\":[\"Jo\",\"Ray\"]},{\"id\":4,\"students\":[]}]'\nclasses, links = [], []\nfor group in json.loads(text):\n    classes.append(group[\"id\"])\n    for name in group[\"students\"]:\n        links.append((group[\"id\"], name))\nprint(classes, links)",
      "Expect classes [3, 4] and links [(3, 'Jo'), (3, 'Ray')]. Put Jo in class 4 too. A separate (4, 'Jo') link should appear."
    ],
    [
      "At 5 a.m., Finn’s ticket file stops on line 3. The daily quantities read 6, 0, 'six' and 4. The office needs a count before opening and a way to ask the sender about the bad line.",
      [
        "4 quantity strings",
        "Try int conversion",
        "Flag line 3",
        "10 known tickets"
      ],
      [
        "Use enumerate with the correct starting line. This sample has no header, so the first value is on line 1.",
        "Convert each string with int inside a short try block. Zero converts successfully and carries meaningful information.",
        "The word six raises ValueError. Record the line number and reason so the sender can correct it. Avoid replacing it with zero.",
        "Add the valid quantities to get 10. Mark the count incomplete until line 3 is resolved. An agreed failure rule should decide whether publication can proceed."
      ],
      "Validate a CSV column of percentages. The first data line is line 2. Distinguish unreadable text from a whole number outside 0 through 100.",
      "Keep conversion and range checks separate. Continue after a conversion failure so an earlier value cannot be reused.\n\ngood, issues = [], []\nfor line, raw in enumerate([\"0\", \"oops\", \"101\", \"100\"], start=2):\n    try:\n        value = int(raw)\n    except ValueError:\n        issues.append((line, \"bad text\"))\n        continue\n    if 0 <= value <= 100:\n        good.append(value)\n    else:\n        issues.append((line, \"out of range\"))\nprint(good, issues)",
      "Good values should be [0, 100]. Line 3 has bad text and line 4 is out of range. Verify that accepted plus rejected counts equal four."
    ],
    [
      "A bookshop receives a bill for two printing charges of 1.005 each. Anu’s report shows 2.01, but the printer asks for 2.02. The contract rounds each charge to cents with halves rounded up.",
      [
        "Two 1.005 charges",
        "Read exact decimals",
        "Round each to 1.01",
        "Pay 2.02"
      ],
      [
        "Read the original amounts as decimal strings. Starting with a binary float can move a halfway value slightly off its boundary.",
        "Create Decimal values from those strings. Use Decimal('0.01') to state how many decimal places belong on the invoice.",
        "Apply ROUND_HALF_UP to each positive charge. Both 1.005 amounts become 1.01.",
        "Add the two rounded values to get 2.02. Adding first gives 2.010 and rounding once gives 2.01. The contract decides the right order."
      ],
      "A processor charges 2.5% of each payment. It rounds each fee to cents using half-up. Find the total fee for two payments of 1.00.",
      "Calculate and round one payment at a time. Sum the rounded fees with a decimal starting value.\n\nfrom decimal import Decimal, ROUND_HALF_UP\n\npayments = [\"1.00\", \"1.00\"]\nfees = [(Decimal(p) * Decimal(\"0.025\")).quantize(\n    Decimal(\"0.01\"), rounding=ROUND_HALF_UP) for p in payments]\nprint(sum(fees, Decimal(\"0.00\")))",
      "Each fee is 0.03, so expect 0.06. Combining the payments first would give 0.05. Add a zero payment and confirm the total stays 0.06."
    ],
    [
      "A parcel leaves Mumbai at 01:00 on Monday, June 8, 2026. A tracking server records it at 19:30 UTC on Sunday. Imani sees two different dates and must decide whether to charge the customer for two pickups.",
      [
        "Mumbai 01:00 +05:30",
        "Read the offset",
        "Sunday 19:30 UTC",
        "Check one pickup ID"
      ],
      [
        "Keep the full local timestamp with its +05:30 offset. Dropping the offset would lose the link between the two clocks.",
        "Read the timestamp with datetime.fromisoformat. The offset says the local clock is five hours and thirty minutes ahead of UTC.",
        "Convert with astimezone(timezone.utc). Moving back five and a half hours crosses midnight to June 7 at 19:30 UTC.",
        "Compare the normalized times and pickup IDs. If both refer to the same event, bill it once. Different parcels can share a timestamp."
      ],
      "A job begins at 23:55 with offset −04:00 on May 3. It ends at 04:10 UTC on May 4. Find the actual duration in minutes.",
      "Parse both offsets, convert to a shared clock and subtract. Use total_seconds so longer runs can include whole days.\n\nfrom datetime import datetime, timezone\n\nstart = datetime.fromisoformat(\"2026-05-03T23:55:00-04:00\")\nend = datetime.fromisoformat(\"2026-05-04T04:10:00+00:00\")\nelapsed = end.astimezone(timezone.utc) - start.astimezone(timezone.utc)\nprint(elapsed.total_seconds() / 60)",
      "The start is 03:55 UTC on May 4. Expect 15.0 minutes. Change the end to 03:55 UTC to get zero."
    ],
    [
      "A billing worker runs out of memory trying to hold eight million parking charges. Mei only needs a total and a quick look at the first charge. Her first fix saves memory but leaves the first 7 credits out of the total.",
      [
        "Charges 7, 4, 9",
        "Peek at 7",
        "Stream 4 and 9",
        "Total all 20"
      ],
      [
        "A generator reads charges on demand. Use three sample values to see the same behavior as the full file.",
        "Calling next once consumes the 7 and pauses the generator. Store the value if the calculation still needs it.",
        "A later sum sees only 4 and 9. That gives 13 because the generator resumes where it stopped.",
        "Add the stored 7 back to reach 20. For an empty source, handle the missing first row explicitly. Avoid collecting the whole feed just to inspect one value."
      ],
      "Find the largest file size and the total size in a single pass over a stream. An empty stream should report no largest file and a total of zero.",
      "Keep only two running values. Calling max and then sum on the same generator would leave nothing for sum.\n\ndef summarize(sizes):\n    largest, total = None, 0\n    for size in sizes:\n        total += size\n        if largest is None or size > largest:\n            largest = size\n    return largest, total\n\nprint(summarize(int(s) for s in [\"8\", \"12\", \"3\"]))\nprint(summarize(iter([])))",
      "Expect (12, 23) and (None, 0). Pass a single zero and verify (0, 0). That distinguishes an empty feed from a real zero-byte file."
    ],
    [
      "A ticket office has 1,003 seat changes to send before sales reopen. The database accepts 250 changes per request. Ray sends four full batches and discovers three seats are still showing yesterday’s price.",
      [
        "1,003 changes",
        "Groups of 250",
        "Final group of 3",
        "5 requests"
      ],
      [
        "Read changes in a stable order. A seat ID and version let the database identify a repeat if a request is retried.",
        "The first four batches take 250 changes each. That covers 1,000 and leaves a small remainder.",
        "itertools.batched yields the final tuple of three by default. A condition that writes only full batches would lose those seats.",
        "Send all five requests. Record progress after each successful write and verify the total acknowledged change count equals 1,003."
      ],
      "A service allows four records per call. Batch nine records and record the final ID after each simulated successful request. Use Python 3.12 or later.",
      "Take the last actual ID from each group. Adding four to a counter would invent ID 12 for the short group.\n\nfrom itertools import batched\n\ndef send(group):\n    return len(group)\n\nconfirmed = []\nfor group in batched(range(1, 10), 4):\n    if send(group) != len(group):\n        raise RuntimeError(\"Partial write\")\n    confirmed.append(group[-1])\nprint(confirmed)",
      "Expect [4, 8, 9]. Change the simulated response to return 0 on the final batch. The job should raise an error before it records 9."
    ],
    [
      "A cafe’s tablet goes offline after sending receipt 42 for O’Neil. The owner taps Sync twice when the connection returns. Ada has to store the apostrophe correctly and keep the duplicate receipt out of the revenue report.",
      [
        "Receipt 42 twice",
        "Bind name and ID",
        "Check primary key",
        "One stored receipt"
      ],
      [
        "Both attempts carry the same stable receipt ID. The customer name contains punctuation that needs to survive unchanged.",
        "Pass the ID and name as parameters to SQLite. The driver treats the name as data even when it contains a straight apostrophe.",
        "Define receipt ID as the primary key. ON CONFLICT(id) DO NOTHING skips an identical replay. A price correction would need a separate update rule.",
        "Commit the successful batch and count the stored IDs. Receipt 42 should appear once with its original name. Close the connection when finished."
      ],
      "Use SQLite to keep the newest order state. A delayed event must not change a shipped order back to packed. Preserve a buyer’s apostrophe.",
      "Bind all four values. Update an existing order only when the incoming sequence is larger.\n\nimport sqlite3\n\ndb = sqlite3.connect(\":memory:\")\nwith db:\n    db.execute(\"CREATE TABLE orders(id INTEGER PRIMARY KEY, buyer TEXT, seq INTEGER, state TEXT)\")\n    db.executemany(\"\"\"\n        INSERT INTO orders VALUES (?, ?, ?, ?)\n        ON CONFLICT(id) DO UPDATE SET seq=excluded.seq, state=excluded.state\n        WHERE excluded.seq > orders.seq\n    \"\"\", [(1, \"O'Neil\", 2, \"shipped\"), (1, \"O'Neil\", 1, \"packed\")])\nprint(db.execute(\"SELECT * FROM orders\").fetchall())\ndb.close()",
      "Expect one row with ID 1, O'Neil, sequence 2 and shipped. Reverse the two input records and confirm the result stays the same."
    ],
    [
      "On launch day, a coupon for a free meal fails at checkout. Jules finds a new rule that allows only prices above zero. A test for an ordinary price of 12 passed, but nobody tried a free meal before release.",
      [
        "Price rule changes",
        "Test 12 and 0",
        "Reject −1 and None",
        "Catch free meal bug"
      ],
      [
        "State the business rule first. A price may be zero. Missing and negative values must fail.",
        "Check 12 as a normal case and zero as the exact boundary. A strict greater-than rule passes 12 and fails zero.",
        "Check −1 and None too. Handle None before doing a number comparison to avoid an exception.",
        "Use >= 0 after the missing-value check. Keep all four cases in the test suite and run it on each change so free meals keep working."
      ],
      "A club admits ages from 18 through 25 inclusive. Write a unit test that catches either boundary being dropped, as well as a missing age.",
      "Use a separate subtest for each input. A failure will show which age broke the rule.\n\nimport unittest\n\ndef eligible(age):\n    return age is not None and 18 <= age <= 25\n\nclass AgeTests(unittest.TestCase):\n    def test_limits(self):\n        cases = [(17, False), (18, True), (25, True), (26, False), (None, False)]\n        for age, expected in cases:\n            with self.subTest(age=age):\n                self.assertEqual(eligible(age), expected)\n\nsuite = unittest.defaultTestLoader.loadTestsFromTestCase(AgeTests)\nunittest.TextTestRunner().run(suite)",
      "The suite should report OK. Temporarily replace 18 <= age with 18 < age. The subtest for age 18 should fail."
    ],
    [
      "A courier service lets Rina check only two parcels at a time. Five customers are waiting, and one tracking request takes much longer than the others. Starting all five together risks having the service reject them.",
      [
        "5 tracking IDs",
        "2 worker threads",
        "Reuse a free worker",
        "5 ordered results"
      ],
      [
        "Give each lookup a parcel ID. Each request spends much of its time waiting for the courier service to reply.",
        "Set max_workers=2 so no more than two lookups run together. A separate requests-per-minute rule would need its own limit.",
        "When either worker finishes, it can start a waiting parcel. The slower lookup can continue while later ones finish.",
        "pool.map yields results in the original ID order. A slow first result can delay display. Use as_completed when showing each response immediately matters more."
      ],
      "A weather dashboard needs three city readings. One city times out. Collect successful results and identify the failed city without stopping the whole refresh.",
      "Map each submitted task back to its city. Handle the expected timeout at the point where you read that task’s result.\n\nfrom concurrent.futures import ThreadPoolExecutor, as_completed\n\ndef read_city(city):\n    if city == \"B\":\n        raise TimeoutError(\"Station offline\")\n    return {\"A\": 22, \"C\": 18}[city]\n\ngood, failed = {}, []\nwith ThreadPoolExecutor(max_workers=2) as pool:\n    jobs = {pool.submit(read_city, city): city for city in \"ABC\"}\n    for job in as_completed(jobs):\n        city = jobs[job]\n        try:\n            good[city] = job.result()\n        except TimeoutError:\n            failed.append(city)\nprint(sorted(good.items()), sorted(failed))",
      "Expect [('A', 22), ('C', 18)] and ['B'] regardless of completion order. A real network client also needs a request timeout so a stalled call eventually returns."
    ]
  ]
};
