window.windowsSQL=[
['Keep every sale visible',
'The finance team wants each receipt next to the total for its store. GROUP BY would combine the receipts and lose the detail. Put OVER after SUM to keep each row and attach a calculation over related rows. Start by predicting the number of rows before calculating any values.',
`WITH sales(id, amount) AS (VALUES (1, 40), (2, 60))
SELECT id, amount, sum(amount) OVER () AS total
FROM sales ORDER BY id`,
'The output is (1,40,100) and (2,60,100). Empty parentheses make both rows part of one window. The number 100 describes the whole input.',
'Never sum that repeated total downstream. It would report 200. Use the base amount to roll up to a new grain.'],
['Reset a calculation for each key',
'PARTITION BY defines which rows can see one another. If you want each sale’s contribution to its own store, divide by that store’s total. Use a decimal numerator so a fractional result survives division.',
`WITH s(shop, amt) AS (VALUES ('A',20),('A',80),('B',50))
SELECT shop, amt,
  100.0 * amt / nullif(sum(amt) OVER (PARTITION BY shop), 0) AS pct
FROM s ORDER BY shop, amt`,
'A gives 20% and 80%. B has only one sale so its contribution is 100%. If returns bring a store total to zero, NULLIF prevents division by zero.',
'Partitioning a window is a query rule. Physical table partitions are a storage decision. A table organised by date can still require network redistribution by shop.'],
['Give each event a stable position',
'A delivery has several scans. To number them, define both a business clock and a way to resolve equal times. ROW_NUMBER hands out consecutive positions starting at 1. A unique ordering is required if the same record must win every time.',
`WITH scans(id, minute_no) AS (VALUES (9,5),(8,5),(7,4))
SELECT id, row_number() OVER (ORDER BY minute_no, id) AS pos
FROM scans ORDER BY pos`,
'Scan 7 comes first. Scans 8 and 9 tie on time, so ID 8 comes second. The outer ORDER BY makes that sequence visible to the reader.',
'A larger ID is a valid tie-breaker only when the business accepts it. Reproducible order and true event order are different promises.'],
['Decide what a tie means',
'Two drivers finish in the same time. If both win gold, should the next person win silver or bronze? RANK counts the occupied positions. DENSE_RANK counts different results. Use a separate output key to order people inside a tie.',
`WITH race(id, sec) AS (VALUES (1,12),(2,12),(3,15))
SELECT id, rank() OVER (ORDER BY sec) AS place,
  dense_rank() OVER (ORDER BY sec) AS band
FROM race ORDER BY id`,
'Both first runners receive 1. The third runner gets place 3 and band 2. A filter on band <= 2 therefore returns all three runners.',
'Adding id to the ranking window breaks the tie itself. For exactly two winners use ROW_NUMBER with an agreed tie-breaker.'],
['Measure a running average honestly',
'Display the amount so far, how many actual readings contributed and their average. A named window lets all three aggregates share one definition. COUNT(x) counts known readings, while COUNT(*) counts observations even when a sensor failed.',
`WITH s(seq,x) AS (VALUES (1,10),(2,NULL),(3,30))
SELECT seq, sum(x) OVER w, count(x) OVER w, avg(x) OVER w
FROM s
WINDOW w AS (ORDER BY seq ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)
ORDER BY seq`,
'The middle row shows 10, 1 and 10. At the end you see 40, 2 and 20. The missing reading contributes neither a value nor a count.',
'COALESCE before AVG would add a zero observation. Use that version only when a missing measurement truly means zero.'],
['Look one observation behind or ahead',
'The next recorded reading could be several hours away. LAG and LEAD navigate rows in the order you supply. Compare the observation time too when the requirement is a fixed interval.',
`WITH s(hr,x) AS (VALUES (8,14),(9,19),(14,11))
SELECT hr, x-lag(x) OVER (ORDER BY hr) AS change,
  lead(hr) OVER (ORDER BY hr)-hr AS wait_hours
FROM s ORDER BY hr`,
'At 9 the change is +5. The next observation comes five hours later. At 14 the change is −8 from 9. The first change and last wait have no neighbour and return NULL.',
'If the interview asks for yesterday, use a calendar scaffold or an exact date join. LAG means previous available row.'],
['See the real last value',
'An ordered window can end at the current peer group. LAST_VALUE then returns the latest value seen so far. For a final value shared by every row, extend the frame through the end of the partition.',
`WITH s(n,v) AS (VALUES (1,'new'),(2,'paid'),(3,'sent'))
SELECT n, first_value(v) OVER w, nth_value(v,2) OVER w,
  last_value(v) OVER w
FROM s WINDOW w AS (ORDER BY n ROWS BETWEEN
  UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING)
ORDER BY n`,
'Every row displays new, paid and sent. NTH_VALUE counts from 1. With only one event, the second position returns NULL.',
'For an as-of prediction, including future rows leaks information. A full frame is appropriate only when the final outcome is allowed.'],
['Choose a row frame or a value frame',
'Two payments arrive in the same minute. Do you want the balance after each record or the combined balance at the end of each minute? ROWS counts physical positions. RANGE uses the ordering value and includes its peers at the current boundary.',
`WITH p(id,m,x) AS (VALUES (1,5,4),(2,5,6),(3,8,3))
SELECT id,
 sum(x) OVER (ORDER BY m,id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS by_row,
 sum(x) OVER (ORDER BY m RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS by_minute
FROM p ORDER BY id`,
'The row totals are 4, 10 and 13. The minute totals are 10, 10 and 13. Both payments at minute 5 share the same endpoint.',
'Seven rows can cover seven seconds or seven months. For a calendar range, define time boundaries and decide how to represent missing days.'],
['Split a workload into similar counts',
'NTILE assigns ordered rows to numbered buckets. Use it to distribute a queue of accounts among reviewers. When the count does not divide evenly, earlier buckets get one extra row.',
`WITH s(id,v) AS (VALUES (1,5),(2,5),(3,5),(4,6),(5,7))
SELECT id, ntile(3) OVER (ORDER BY v,id) AS bucket
FROM s ORDER BY id`,
'The assignments are 1, 1, 2, 2 and 3. One account worth 5 lands in bucket 2. Equal amounts can be split because the goal is to balance counts.',
'Equal row counts do not imply equal revenue or equal review effort. Use value boundaries when the business requires a shared band for ties.'],
['Ask two questions of the same row',
'Compare each order against its store total and its position nationally. Each calculation needs its own window. Name them so the grouping and sorting decisions are visible in a code review.',
`WITH s(id,shop,x) AS (VALUES (1,'A',4),(2,'A',6),(3,'B',5))
SELECT id, sum(x) OVER local_sales, rank() OVER national
FROM s WINDOW local_sales AS (PARTITION BY shop),
 national AS (ORDER BY x DESC)
ORDER BY id`,
'Order 1 sees a store total of 10 and national rank 3. Order 2 sees 10 and rank 1. Order 3 sees 5 and rank 2.',
'Distinct window specifications can require separate sorts. Inspect the plan before assuming one SELECT means one pass.'],
['Choose a window or a self join',
'Compare today to the exact prior calendar day. A self join can demand an exact date match. A window is more natural for the previous available observation. Prove which interpretation the interviewer wants by removing one day.',
`WITH s(d,v) AS (VALUES (1,40),(3,70))
SELECT a.d, a.v - b.v AS prior_day,
 a.v - lag(a.v) OVER (ORDER BY a.d) AS prior_reading
FROM s a LEFT JOIN s b ON b.d=a.d-1
ORDER BY a.d`,
'Day 3 has no day 2, so prior_day is NULL. The previous recorded value was 40, so prior_reading is 30.',
'If the right side has two rows for a day, the join multiplies rows before the window runs. Aggregate to one row per day first.'],
['Find the partition that dominates runtime',
'Imagine a billion events with 60% missing customer IDs. A window by customer groups those missing values together. Measure the largest logical groups before proposing a bigger cluster.',
`WITH e(customer) AS (VALUES (1),(2),(NULL),(NULL),(NULL)),
 sizes AS (SELECT customer, count(*) AS n FROM e GROUP BY customer)
SELECT customer,n,100.0*n/sum(n) OVER () AS pct
FROM sizes ORDER BY n DESC, customer`,
'The unknown customer group owns three of five rows. The second calculation sums the group sizes, so the denominator is five events.',
'Randomly splitting one customer changes ranking and running sums. Isolate invalid keys only when the output contract allows it. Inspect distribution and spill in the execution plan.'],
['Explain percentile position with ties',
'CUME_DIST answers what fraction of the partition is at or below this value in ascending order. PERCENT_RANK uses the beginning rank of a tie and scales it by the remaining positions. Ask which side of the tied group the business wants.',
`WITH s(x) AS (VALUES (10),(10),(20),(40))
SELECT x,cume_dist() OVER (ORDER BY x) AS share,
 percent_rank() OVER (ORDER BY x) AS relative_rank
FROM s ORDER BY x`,
'Both 10s have share 0.5 and relative rank 0. The value 20 has share 0.75 and relative rank two thirds. The final 40 reaches 1 on both measures.',
'A small tied group can cross a percentile threshold all at once. Neither function promises exactly ten percent of rows in the top band.'],
['Work around an unsupported window expression',
'For a running distinct user count, identify only the first event per user. Sum those first-visit flags in a second query block. This avoids relying on support for a distinct aggregate inside a window.',
`WITH e(n,u) AS (VALUES (1,'A'),(2,'B'),(3,'A')),
 f AS (SELECT n, row_number() OVER (PARTITION BY u ORDER BY n) AS rn FROM e)
SELECT n, sum(CASE WHEN rn=1 THEN 1 ELSE 0 END)
 OVER (ORDER BY n ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS users
FROM f ORDER BY n`,
'The first A adds one. B adds another. The returning A adds zero. The count is 1, 2, 2.',
'This works for a growing history. A sliding distinct count also has to remove users whose last visit expires. Decide whether to exclude missing IDs.'],
['Deduplicate changes without reviving a deletion',
'A change stream can deliver updates out of order. Rank by the source version, then by a stable source sequence. Only after choosing the newest event should you decide if the row still exists.',
`WITH e(id,ver,seq,op) AS (VALUES
 (7,1,4,'write'),(7,2,5,'delete'),(8,1,6,'write')),
 r AS (SELECT *, row_number() OVER
 (PARTITION BY id ORDER BY ver DESC,seq DESC) AS rn FROM e)
SELECT id FROM r WHERE rn=1 AND op <> 'delete' ORDER BY id`,
'Only ID 8 survives. Filtering deletes inside the first step would make version 1 of ID 7 look current and restore a deleted record.',
'Persist the winning version or a deletion marker when processing in batches. Otherwise an older event replayed next week can bring the record back.']
]
