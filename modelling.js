window.design={Modelling:[],Architecture:[]}
window.designStories={Modelling:[],Architecture:[]}
const refs={
 star:'https://learn.microsoft.com/en-us/power-bi/guidance/star-schema',
 fact:'https://learn.microsoft.com/en-us/fabric/data-warehouse/dimensional-modeling-fact-tables',
 dim:'https://learn.microsoft.com/en-us/fabric/data-warehouse/dimensional-modeling-dimension-tables',
 many:'https://learn.microsoft.com/en-us/power-bi/guidance/relationships-many-to-many',
 kim:'https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/',
 big:'https://learn.microsoft.com/en-us/azure/architecture/data-guide/big-data/',
 queue:'https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling',
 retry:'https://learn.microsoft.com/en-us/azure/architecture/patterns/retry',
 pub:'https://learn.microsoft.com/en-us/azure/architecture/patterns/publisher-subscriber'
}
function buildDesign(topic,raw){
 for(const block of raw.trim().split(/\r?\n\r?\n/)){
 const [title,url,story,intro,steps,code,result,task,solution,test,q,a]=block.split(/\r?\n/)
 const pairs=steps.split('|').map(s=>s.split('~'))
 design[topic].push([title,intro,code.replaceAll(' / ','\n'),result,q,a,refs[url]||url])
 designStories[topic].push([story,pairs.map(x=>x[0]),pairs.map(x=>x[1]),task,solution,test])
 }
}
buildDesign('Modelling',`
Choose the grain of a table
fact
At lunch, Meera sells a sandwich and two juices on one receipt. Her sales screen says three customers just walked in. She needs to explain the mistake before the owner orders extra staff.
The grain tells you exactly what one row represents. Write that sentence before choosing columns. An order, an order line and a unit sold answer different questions.
Receipt A7~One customer places one order with two different products.|Two lines~Keep one row per order and line number. Quantity belongs on that row.|Three units~Add quantities 1 and 2. Counting the lines would give only 2.|One order~Count distinct receipt IDs. To count people, you still need a customer identifier.
SELECT COUNT(*) AS lines, /        COUNT(DISTINCT order_id) AS orders, /        SUM(qty) AS units / FROM order_lines;
For A7 the result is 2 lines, 1 order and 3 units. Adding another identical order changes those numbers to 4, 2 and 6.
A taxi ride has three passengers and two card payments. How many rows belong in a rides table and a payments table?
Store one ride with passenger_count = 3. Store two payments, each linked to that ride. Total the payments by ride before combining them with ride-level measures like distance.
A 10 km trip should still contribute exactly 10 km after adding both payments.
How do you catch a grain violation?
Group by the columns that define one row. Investigate groups with more than one record and check for missing key values separately.

Entities, keys and relationships
dim
Two readers called Sam sign up at Priya’s library. When one returns a book, both accounts lose their overdue warning. The old spreadsheet used the reader’s name as the key.
An entity is a thing you need to track. A primary key identifies one row. A foreign key points to a row in another table. A relationship tells you how many rows can be linked.
Readers~Give the two Sams stable IDs, 17 and 42. Names can change or match.|Book copies~Give each physical copy a barcode. A book title can have many copies.|Loan records~Give each checkout its own loan ID. Link it to a reader and a copy.|Returns~Close only the matching loan. Keep earlier loans so you can explain past fines.
readers(reader_id PK, name) / copies(copy_id PK, title) / loans(loan_id PK, reader_id FK, copy_id FK, returned_at)
PK means primary key and FK means foreign key. One reader can have many loans. Each loan points to one reader.
A school lets a student join several classes. Each class has many students. Where do you record the enrolment date?
Create an enrolments table linking student_id, class_id and term. The date describes that relationship. Include the term in the key if students can repeat a class in another term.
Reject the same student and class twice in one term. Allow the same pair next year.
Why avoid email as the customer key?
It can change, be shared or be reused. A stable ID preserves links when contact details change.

Normalisation and denormalisation
star
Raj changes a café’s delivery address. The delivery app updates one row, but 70 menu items still send riders across town. Someone copied the address onto every item.
Normalisation stores a shared fact in one place. Denormalisation brings fields together to simplify reading. Choose based on how often data changes and which history you must preserve.
Menu edits~Every item points to a café ID. Price belongs to the item.|Café table~Keep the current address once per café so a move takes one edit.|Read view~A join adds the current address for riders browsing the menu.|Delivery history~Save the actual pickup address on the completed delivery so old routes stay accurate.
SELECT i.name, c.address / FROM items i / JOIN cafes c ON i.cafe_id = c.id;
A café with 70 items returns 70 rows. A change to its one address is visible for all 70 on the next query.
A customer changes their home address. Should a printed invoice from last year change?
Keep the current address on the customer profile. Preserve the billing address at purchase on the invoice or link it to an immutable address version. This duplication records a historical fact.
Update the profile and reprint the old invoice. Only the current profile should change.
When would you flatten a reporting table?
When many readers repeatedly make the same joins and a measured read benefit justifies the extra refresh work. Define how stale copies get updated.

Build a star schema
star
Nila runs a shoe shop. On Friday the owner asks which colour sells best on rainy weekends, by city. The till records product codes, quantities and dates but has no colour column.
In a star schema a central fact table stores events and measurements. Surrounding dimension tables describe who, what, where and when. A dimension can filter many facts.
Till lines~Write one sales fact per receipt line. Store quantity, net sales and dimension keys.|Product lookup~Find colour from the product key. One matching product row keeps each line unique.|Store and date~Find city from store and weekend from date. Weather needs both location and date.|Sales report~Attach one weather reading per store-day before grouping by city and colour.
fact_sale(date_key, store_key, product_key, qty, net) / dim_product(product_key, colour, brand) / dim_store(store_key, city) / dim_date(date_key, is_weekend)
If Pune sold three blue pairs and two red pairs, grouping by colour gives blue 3 and red 2. A join to multiple readings per day would inflate both.
Design a star to report cinema ticket revenue by movie, venue and booking date.
Use one fact row per ticket, including its actual paid price. Link movie, venue and booking-date dimensions. Add a show-date key if you also need the day the film was watched.
A family buys four tickets in one booking. Expect four ticket facts, one booking ID and a sum equal to the receipt.
What changes in a snowflake schema?
A dimension splits into more linked tables, for example product and brand. This reduces repeated descriptions but adds joins for report writers.

Measures you can safely add
fact
Isha sees 210 phones in the weekly stock report. She can count only 30 in the cupboard. The shop recorded 30 at closing time on each of seven days.
Additive measures like units sold can be summed across dates. A balance can be added across stores at the same moment, but summing daily balances answers a different question. Rates need their original counts.
Daily snapshots~Capture each store and product at closing time. Keep the snapshot date.|Select a date~For end-of-week stock use the last required date. Flag stores missing that date.|Combine stores~Add balances for the same product and date across distinct locations.|Show the result~The result is 30 phones. The sum 210 measures phone-days instead.
SELECT product_id, SUM(closing_qty) / FROM inventory / WHERE snapshot_date = '2026-06-07' / GROUP BY product_id;
One store with 30 phones and another with 12 at the same close give 42 in stock.
One store sold to 1 of 2 visitors. Another sold to 9 of 98. What is the overall conversion rate?
Add buyers and visitors separately. Divide 10 buyers by 100 visitors to get 10%. A simple average of the two percentages would give too much weight to the small store.
If you split the second store into two counters, the overall conversion rate must remain the same.
Why keep the top and bottom numbers behind a percentage?
They let you recalculate a correct rate at a new level of detail and handle zero denominators explicitly.

Transaction and snapshot facts
fact
A parcel starts in Kochi, pauses in Bengaluru and reaches Delhi. Arun needs a scan history for support, a midnight backlog for staffing and total transit time for the courier team.
A transaction fact records a single event. A periodic snapshot records a state at regular times. An accumulating snapshot follows one process and fills in milestone dates as it progresses.
Scans~Keep one event per barcode scan. Preserve the time and location, including repeat visits.|Nightly count~At midnight count open parcels by depot. Record zero for an empty depot.|Parcel milestones~Keep one row per shipment with dispatch, first attempt and delivery times.|Service report~Subtract dispatch from delivery for completed shipments. Report undelivered ones separately.
scan_event(parcel_id, scan_id, scanned_at, depot) / backlog(day, depot, open_count) / journey(parcel_id, sent_at, first_attempt, delivered_at)
A parcel scanned nine times has nine events and one journey row. It contributes to each midnight backlog while waiting.
A bank wants every deposit, month-end balances and time to approve a loan. Choose a grain for each.
Record one transaction per deposit, one snapshot per account and month, and one accumulating row per loan application. Keep state changes separately if an application can be reopened.
An application pending approval should have a missing approval date and must still count toward pending work.
Why keep events if you already have milestones?
A milestone can hide repeated attempts and reversals. Events let you reconstruct the path and correct the summary.

Surrogate keys across systems
dim
A supermarket buys a smaller chain. Both systems have customer 42. One is in Surat and one is in Goa. The loyalty team almost sends points to the wrong person.
A business key comes from the source. A surrogate key is a warehouse ID that you assign. Keep both so you can load the correct facts and trace them back.
Two source IDs~Keep the pair of source name and source ID. The number 42 alone is ambiguous.|Identity mapping~Assign warehouse keys 501 and 502 until reliable evidence links the accounts.|Load sales~Look up the warehouse key using both fields for each sale.|Loyalty report~Group by warehouse customer ID. Keep any later cross-system matching as a deliberate process.
source   source_id   customer_key / north    42          501 / coast    42          502
A Coast order for 42 points to 502. Reloading the same mapping should return the same customer key.
A vendor recycles old account IDs after closure. Is source plus account ID still enough?
Add a stable account-generation ID or use effective dates from the source to identify the correct lifetime. Quarantine ambiguous records if the source cannot tell you which account was active.
Replay a sale made before the ID was reused. It must stay attached to the original account.
Does a surrogate key automatically solve duplicate customers?
No. It identifies rows. Connecting two records that describe the same person still needs matching rules.

Slowly changing dimensions · SCD 1 and 2
dim
Dev moved from Jaipur to Mumbai on July 1. The July dashboard now claims he lived in Mumbai in March. The sales team wants to know where he lived when each order was placed.
Type 1 overwrites a value such as a spelling correction. Type 2 inserts a new version and keeps the old version with an end date. Each version gets a different key.
Address change~Customer 7 changes city on July 1. Keep the date at which the move took effect.|Close Jaipur~Set the old version’s exclusive end to July 1. Its key stays 81.|Open Mumbai~Create key 92 starting July 1. Leave its end empty until the next move.|Resolve orders~Match customer ID and order time to one version. Store the version key on the sale.
JOIN customer_history h ON o.customer_id = h.customer_id / AND o.ordered_at >= h.valid_from / AND (o.ordered_at < h.valid_to OR h.valid_to IS NULL)
June 30 maps to Jaipur. Exactly midnight on July 1 maps only to Mumbai if both timestamps use the same time zone.
A move effective in April is reported in June. How do you fix orders already loaded for May?
Split the version at the April effective time. Recalculate version keys for affected orders up to the next known change. Record the repair and rebuild the affected aggregates.
Check for gaps and overlaps. Every affected order must match exactly one version and total order revenue should be unchanged.
Why use an exclusive end date?
Adjacent versions can share a boundary without both matching an event at that instant.

Bridge tables and shared credit
many
A podcast episode earns 900 in ads. It has three hosts, and each host’s dashboard shows 900. The producer wonders how a single sponsor paid 2,700.
A bridge table connects records that can each have many matches. If a number must be shared across matches, add a rule for dividing it. The business decides that rule.
Episode revenue~Keep 900 once at the episode level.|Host bridge~Write one row per episode and host. Record the agreed weight on that link.|Allocate credit~Multiply by 0.5, 0.3 and 0.2. The three shares are 450, 270 and 180.|Reconcile~Check that weights add to 1 per episode and the host totals add back to 900.
SELECT b.host_id, SUM(e.revenue * b.weight) / FROM episode e JOIN host_bridge b ON b.episode_id = e.id / GROUP BY b.host_id;
Shared credit totals 900. For a different question, such as who took part, each host can receive one full appearance.
A product belongs to three categories. Marketing wants full revenue visible under each category. What warning should the report carry?
Show full attributed revenue per category and label the category values as overlapping. Compute the overall total directly from the sales facts. Offer an allocated view only if the team agrees on weights.
A single 60 sale should be visible under each category while the independent overall total remains 60.
Can SELECT DISTINCT always repair a many-to-many join?
No. The matches can all be valid and distinct. Choose an allocation rule or a separate aggregation at the intended grain.

Conformed dimensions and date roles
kim
Two teams present different numbers for “West”. Maya finds that returns use shipping zones while sales use store regions. Both dashboards look convincing.
A conformed dimension gives separate business processes the same categories and meaning. A role-playing dimension is reused for different purposes such as order date and return date.
Define region~Agree whether the business means store location or customer destination. Give different meanings different labels.|Share store keys~Use the original sale store on returns when calculating that store’s return rate.|Choose date role~Return date answers when refunds occurred. Sale date tells which purchase period they relate to.|Combine reports~Total sales and returns separately by shared store and period before joining the summaries.
sales(store_key, order_date_key, amount) / returns(original_store_key, order_date_key, return_date_key, amount)
A May purchase returned in June affects the May purchase group but the June cash flow. Both reports can be right.
One store has two sales and three returns on the same day. Why does joining the raw tables by store and day give six rows?
Each sale matches each return. Group each table first by store and date, then join those summaries using the right date role. Keep stores with activity on just one side.
Two sales of 10 and 20 and three refunds of 2 must yield 30 sold and 6 refunded.
What makes a dimension conformed?
Shared definitions, compatible keys and consistent values across the processes using it. A matching column name is insufficient.

Late arrivals and unknown members
kim
A checkout terminal sends a sale at 9 am. The customer record arrives at noon. Lina’s hourly report loses the sale because its customer join has no match.
A late dimension means the description arrives after the event. Save the event and its original identifier. You can create a placeholder for a known ID, then fill in missing details later.
Receive sale~Retain the order ID, amount, original customer ID and sale time.|Make a placeholder~If customer 88 is known by ID only, create a minimal row with a stable key.|Show missing detail~Count revenue under an unresolved label and track how long the row stays unresolved.|Repair details~Fill in the placeholder or resolve the correct historical version. Refresh affected summaries.
09:00  sale 41   customer 88   amount 75 / 09:01  key 901   name pending / 12:00  key 901   name Leela
The report shows 75 at both times. At noon the same sale can also be grouped under Leela.
What if the sale has no customer ID at all?
Use a clearly labelled unknown or guest member according to the business rule. Preserve the source record for investigation. Never update one shared unknown row to a specific person.
Resolve one missing ID and check that other guest sales are still anonymous.
How does a late fact differ?
The event arrives after its descriptive history exists. Look up the version valid at event time, even if a newer version is current.

Design a marketplace warehouse
kim
A phone order ships in two parcels. A case in the second parcel is returned. Noor has to explain why the finance team’s revenue doubles when operations adds a delivery filter.
The business processes have different grains. Draw separate facts around shared dimensions. Connect them at a level where the numbers have a clear meaning.
Order lines~Record each item’s ordered quantity and actual net price once.|Shipment lines~Link each shipment to the order lines it carries. A line may ship in several parts.|Return lines~Record each returned quantity and refund amount against its original order line.|Reporting layer~Aggregate each process by order line before joining. Keep delivery dates separate from refund dates.
order_line(line_id, product_key, qty, net) / shipment_line(shipment_id, line_id, shipped_qty) / refund_line(refund_id, line_id, refund_amount)
A phone worth 400 and a case worth 20 create 420 in sales. Refunding the case leaves 400. Two deliveries do not change either amount.
The company adds a flat 12 delivery fee per order. How should a product-level margin report use it?
Store the charge at order level. If product margin requires it, agree on a rule such as allocation by line value. Assign any rounding remainder once and record the method.
For line values of 75 and 25 the fee shares are 9 and 3. Check that the total always returns to 12.
What would you clarify before drawing this design?
Ask how partial shipments, partial refunds, taxes, cancellations and currencies affect net sales. Then name each grain and explain how to test it.
`)
