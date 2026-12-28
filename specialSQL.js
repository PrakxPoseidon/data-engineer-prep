window.specialSQL = [
  [
    [
      "Keep codes as VARCHAR",
      "Two depots use codes 007 and 7. The operations team treats them as separate locations. Choose VARCHAR for text whose shape matters. INTEGER answers a different question about the numeric value. Once you convert a code to a number, you lose evidence of its original spelling.",
      "WITH depots(code) AS (VALUES '007', '7')\nSELECT count(DISTINCT code) AS raw_ids,\n       count(DISTINCT CAST(code AS integer)) AS numeric_ids\nFROM depots",
      "The first count is 2. The second is 1 because both values become the integer 7.",
      "Before changing a production key type, count how many distinct keys collapse. A successful cast can still corrupt a join."
    ],
    [
      "Join text without merging identities",
      "An invoice number restarts in each branch. Finance wants a readable label made from the branch and the invoice. CONCAT joins the pieces in the order given. Add a separator and convert numeric inputs explicitly so the formatting rule is easy to inspect.",
      "WITH bills(branch, invoice) AS (VALUES (1, 23), (12, 3))\nSELECT concat(CAST(branch AS varchar), '-',\n              CAST(invoice AS varchar)) AS label\nFROM bills ORDER BY branch",
      "You get 1-23 and 12-3. Without the hyphen both would read 123.",
      "Keep the original columns for joins. A separator can also occur in free text, and a missing part can make the whole expression NULL."
    ],
    [
      "Measure both text and bytes",
      "A courier accepts ten letters in a display name, but its older export format reserves ten bytes. Those limits differ for international names. LENGTH on a string counts Unicode code points. LENGTH on a binary value counts bytes. TO_UTF8 shows what the export actually sends.",
      "SELECT length('café') AS points,\n       length(to_utf8('café')) AS bytes",
      "The result is 4 and 5. The first three letters use one byte each. The final precomposed é needs two UTF-8 bytes.",
      "A visible symbol may combine multiple code points. Check the destination’s actual limit before deciding whether to truncate, reject or widen the field."
    ],
    [
      "Decide when case matters",
      "The same advertising channel appears as Web, web and WEB in different feeds. The business has confirmed the label is case-insensitive. LOWER gives these records one grouping key while the raw labels remain available for debugging.",
      "WITH visits(channel) AS (VALUES 'Web', 'web', 'WEB', 'App')\nSELECT lower(channel) AS source, count(*) AS visits\nFROM visits GROUP BY lower(channel) ORDER BY source",
      "The result has app with 1 visit and web with 3. Grouping before normalising would produce four separate labels.",
      "Do not apply this rule to case-sensitive account IDs. Trino’s case mapping is also not locale-aware. Test multilingual inputs before trusting it."
    ],
    [
      "Find collisions before uppercasing",
      "A vendor demands capital letters in its product file. You can use UPPER to produce display codes, but first find out whether that change would combine two distinct catalogue entries. Group the transformed values and count distinct originals inside each group.",
      "WITH items(sku) AS (VALUES 'a7', 'A7', 'b8', 'b8')\nSELECT upper(sku) AS export_code, count(DISTINCT sku) AS variants\nFROM items GROUP BY upper(sku)\nHAVING count(DISTINCT sku) > 1",
      "Only A7 appears with 2 variants. The identical b8 records count as one spelling.",
      "Ask the catalogue owner whether those variants are equivalent. If they represent different products, assign separate export IDs before sending the file."
    ],
    [
      "Slice a fixed-width record",
      "A bank sends transfer codes in the format two letters, four year digits and a sequence number. SUBSTRING takes a start position and a length. Counting starts at one. Label the positions on a sample before writing the extraction.",
      "WITH transfers(code) AS (VALUES 'IN20260175')\nSELECT substring(code, 3, 4) AS report_year,\n       substring(code, 7) AS sequence_text FROM transfers",
      "Positions 3 through 6 contain 2026. Omitting the length takes the remaining text from position 7, giving 0175 with the leading zero preserved.",
      "Validate the layout before slicing. A new three-letter country prefix would shift both fields and could still yield plausible values."
    ],
    [
      "Read from either edge",
      "Shipping labels contain a fixed depot prefix and a two-letter service suffix. The tracking number between them can grow. Start at position one for the prefix. Use a negative start to count back from the end for the suffix.",
      "WITH labels(code) AS (VALUES 'DEL-7-EX', 'DEL-10524-ST')\nSELECT substring(code, 1, 3) AS depot,\n       substr(code, -2) AS service\nFROM labels ORDER BY code",
      "Both labels start with DEL. The longer label ends in ST and the shorter in EX. No calculation of the middle length was necessary.",
      "A trailing space changes what the last two characters mean. Validate or trim known padding before taking the suffix."
    ],
    [
      "Replace a literal carefully",
      "Customer service enters phone numbers with and without hyphens. REPLACE changes every exact occurrence of the search text. An empty replacement removes those occurrences. A useful quality check compares the number of distinct values before and after cleaning.",
      "WITH contacts(raw) AS (VALUES '555-01-98', '5550198', '555 0198')\nSELECT count(DISTINCT raw) AS before_count,\n       count(DISTINCT replace(raw, '-', '')) AS after_count\nFROM contacts",
      "Three original values become two. The first two now match. The space in the third remains because the rule only targeted hyphens.",
      "Keep extensions and country codes separate. Removing punctuation alone cannot establish that two phone records belong to the same person."
    ],
    [
      "Locate a delimiter safely",
      "A payment reference should contain a colon between source and ID. STRPOS returns the first matching position, starting at one. It returns zero when the substring is missing. Handle that case before slicing so malformed references stay visible.",
      "WITH refs(raw) AS (VALUES 'app:812', '812', 'app:')\nSELECT raw, CASE WHEN strpos(raw, ':') > 0\n  THEN nullif(substr(raw, strpos(raw, ':') + 1), '')\nEND AS payment_id FROM refs ORDER BY raw",
      "Only app:812 returns 812. The plain number has no separator. The empty suffix in app: becomes NULL.",
      "Without the guard, a missing separator gives zero plus one. The entire malformed value then appears to be a valid ID."
    ],
    [
      "Remove padding and identify blanks",
      "A vendor exports category names padded with spaces. Two labels that look identical on screen form separate groups. TRIM removes outer whitespace, leaving internal spacing alone. NULLIF can then mark an all-space label as missing.",
      "WITH feed(label) AS (VALUES '  New York ', 'New York', '   ')\nSELECT nullif(trim(label), '') AS city, count(*) AS n\nFROM feed GROUP BY 1 ORDER BY 1 NULLS LAST",
      "New York appears once with a count of 2. The last group has a missing city and a count of 1. The space between New and York survives.",
      "Preserve the input when whitespace is meaningful. Track the number of blank labels separately from records that arrived as SQL NULL."
    ],
    [
      "Turn tags into a lookup",
      "A legacy service logs tags as key-value pairs. SPLIT_TO_MAP first separates the entries, then separates each key from its value. Look up the label by name so a change in tag order does not break the query.",
      "WITH logs(tags) AS (VALUES 'zone=west;retry=2;team=ops')\nSELECT element_at(split_to_map(tags, ';', '='), 'retry') AS attempts\nFROM logs",
      "The result is the text 2. The parser returns a map of strings. Cast the extracted value before doing arithmetic.",
      "Duplicate keys can fail the conversion. Use split_to_multimap when repeated values are legitimate. If values can contain unescaped separators, ask for a structured format such as JSON."
    ],
    [
      "Pad labels without losing digits",
      "A warehouse printer requires order numbers to display at least four digits. LPAD targets a final width. A shorter target can cut text that is already longer. Choose the larger of the display minimum and the existing length.",
      "WITH orders(id) AS (VALUES '72', '12345')\nSELECT concat('PK-', lpad(id, greatest(4, length(id)), '0')) AS label\nFROM orders ORDER BY length(id)",
      "The labels are PK-0072 and PK-12345. The second width grows to five. A fixed width of four would lose a digit.",
      "If the printer has a strict maximum, reject long IDs for review. Silently shortening them can make different packages share a label."
    ],
    [
      "Move bytes through a text field",
      "A service accepts a text field for a small binary attachment. Base64 represents bytes using a text alphabet. For a readable demonstration, start with a two-letter message, turn it into UTF-8 bytes and encode those bytes. Reverse the steps when reading it.",
      "WITH sample AS (SELECT to_base64(to_utf8('OK')) AS wire)\nSELECT wire, from_utf8(from_base64(wire)) AS original FROM sample",
      "The encoded value is T0s= and the recovered text is OK. The equals sign supplies padding. FROM_BASE64 alone returns binary data.",
      "Base64 is reversible and provides no secrecy. Keep access restrictions on the encoded payload. Only use FROM_UTF8 for bytes known to represent text."
    ],
    [
      "Inspect binary values as hex",
      "Two systems display the same binary identifier differently. Hexadecimal text uses two characters for every byte. FROM_HEX reads pairs of hex digits into bytes. TO_HEX gives a readable representation that makes leading zero bytes easy to spot.",
      "WITH ids AS (SELECT from_hex('0001ff') AS raw_id)\nSELECT length(raw_id) AS bytes, to_hex(raw_id) AS display_id FROM ids",
      "The binary value holds three bytes. Its uppercase display is 0001FF. The leading 00 represents a real byte, even though it would disappear in a numeric conversion.",
      "A valid hex field needs complete byte pairs. Validate the length and allowed characters or use TRY to isolate malformed values before joining."
    ],
    [
      "Diagnose broken UTF-8",
      "A city name looks fine before a file transfer and displays a replacement character afterwards. TO_UTF8 exposes text as bytes. FROM_UTF8 interprets bytes as text. Inspect a known-good value next to a malformed sample to see where information is lost.",
      "SELECT to_hex(to_utf8('é')) AS good_bytes,\n       from_utf8(from_hex('C3A9')) AS good_text,\n       from_utf8(from_hex('FF'), '?') AS damaged",
      "The output is C3A9, é and ?. The final byte sequence is invalid UTF-8, so Trino uses the chosen replacement.",
      "Retain the original bytes and a quality flag. Multiple invalid inputs can become the same replacement character and accidentally match during deduplication."
    ]
  ],
  [
    [
      "Choose a calendar date or an instant",
      "A delivery promise says 15 June. A driver scan says 15 June at 23:45 in Delhi. DATE records a calendar day. A timestamp without a zone describes a wall clock reading. A timestamp with a zone can place the scan on a global timeline.",
      "SELECT DATE '2026-06-15' AS promised,\n       TIMESTAMP '2026-06-15 23:45:00' AS wall_clock,\n       TIMESTAMP '2026-06-15 23:45:00 Asia/Kolkata' AS scanned",
      "The first column has no time. The second has a time but lacks location. The third identifies an instant equivalent to 18:15 UTC.",
      "Compare the delivery date in the promised business zone. Comparing a local deadline to a UTC calendar date can change the verdict."
    ],
    [
      "Understand the session clock",
      "An analyst runs the same daily report from two clients and sees different dates. CURRENT_DATE follows the session calendar. CURRENT_TIME reports the time with a zone offset. Record the session’s zone alongside both values when investigating a mismatch.",
      "SELECT current_date AS report_day,\n       current_time AS clock_reading,\n       current_timezone() AS session_zone",
      "At 20:00 UTC on 1 June, a UTC session reports 1 June. A session in Asia/Kolkata reports 2 June and a local time of 01:30. Both describe the same moment.",
      "For historical reruns, pass the required reporting day as a parameter. A retry tomorrow should not silently change the requested period."
    ],
    [
      "Stamp a query consistently",
      "A batch processes millions of records over several minutes. The audit team needs a single timestamp for the query. CURRENT_TIMESTAMP is fixed when the query starts. Use it as a batch marker while preserving the event time supplied by the source.",
      "WITH batch(id) AS (VALUES 21, 22, 23)\nSELECT count(*) AS records,\n       count(DISTINCT current_timestamp) AS distinct_stamps\nFROM batch",
      "All three records share the same timestamp, so the result is 3 and 1. CURRENT_TIMESTAMP(6) requests six fractional digits but still uses the query start.",
      "Separate statements can have different start times. Pass a shared run ID when several statements must be traced as one workflow."
    ],
    [
      "Add calendar periods deliberately",
      "A subscription renews one month after signup. Starting on the last day of January makes a useful test. DATE_ADD accepts a unit, a signed number and a starting value. A calendar month and thirty days are different billing rules.",
      "SELECT date_add('month', 1, DATE '2024-01-31') AS monthly,\n       date_add('day', 30, DATE '2024-01-31') AS thirty_days",
      "Monthly renewal lands on 29 February in this leap year. Adding thirty days gives 1 March. A negative number moves backwards.",
      "Adding a month repeatedly from the shortened February date can shift later renewals. If the policy preserves the original signup day, calculate each due date from that anchor."
    ],
    [
      "Measure a delay in the right units",
      "Support promises replies within 90 seconds. DATE_DIFF takes the unit, start and end in that order. The result contains whole units, so a minute-level check can hide a missed deadline. Measure the finest unit required by the agreement.",
      "WITH t(started, replied) AS (VALUES\n (TIMESTAMP '2026-04-02 12:00:00', TIMESTAMP '2026-04-02 12:01:31'))\nSELECT date_diff('minute', started, replied) AS mins,\n       date_diff('second', started, replied) AS secs FROM t",
      "The result is 1 minute and 91 seconds. The reply is late by one second.",
      "If fractions matter, compare timestamps against a computed deadline. A 90.9-second delay can display as 90 whole seconds."
    ],
    [
      "Extract fields without losing context",
      "A retailer wants to compare evening traffic in November. EXTRACT selects a calendar or clock field. It is useful for grouping the same hour across days or the same month across years. Decide which details should survive before grouping.",
      "WITH sales(ts) AS (VALUES TIMESTAMP '2026-11-05 18:42:17')\nSELECT extract(year FROM ts) AS yr,\n       extract(month FROM ts) AS mon,\n       extract(hour FROM ts) AS hr FROM sales",
      "The row becomes 2026, 11 and 18. The day and minute no longer appear, which is appropriate for this particular breakdown.",
      "Hour 18 means local evening only if the timestamp already represents the intended local time. Convert first for regional reports."
    ],
    [
      "Match ISO weeks with the right year",
      "An operations dashboard labels every Monday with a week number. Some early January days still belong to the last ISO week of the previous year. Trino supplies separate functions for calendar year, ISO week year and weekday.",
      "WITH d(dt) AS (VALUES DATE '2021-01-01')\nSELECT year(dt), year_of_week(dt), week(dt), day_of_week(dt) FROM d",
      "The answer is 2021, 2020, 53 and 5. Friday 1 January 2021 belongs to ISO week 53 of 2020. Monday is day 1.",
      "Do not combine year(dt) with week(dt) for an ISO report. Use year_of_week(dt) with week(dt), or group by the Monday date itself."
    ],
    [
      "Count midnight crossings separately",
      "A rental begins one minute before midnight and ends one minute afterwards. Billing counts calendar dates crossed, while utilisation uses elapsed minutes. Casting timestamps to dates deliberately removes the clock and changes the meaning of the calculation.",
      "WITH trip(a, b) AS (VALUES\n (TIMESTAMP '2026-06-20 23:59:00', TIMESTAMP '2026-06-21 00:01:00'))\nSELECT date_diff('day', CAST(a AS date), CAST(b AS date)) AS nights,\n       date_diff('minute', a, b) AS minutes FROM trip",
      "One midnight passed. The rental lasted only two minutes. Neither figure implies 24 hours of usage.",
      "For daylight-saving regions, use zoned instants for elapsed time. Derive calendar dates separately in the business zone."
    ],
    [
      "Recognise epoch seconds and milliseconds",
      "A mobile client sends 1704067200000 and a server sends 1704067200 for the same event. The mobile number measures milliseconds. FROM_UNIXTIME expects seconds since the beginning of 1970 UTC. Divide by a floating-point thousand so any fractional second survives.",
      "WITH feed(ms) AS (VALUES BIGINT '1704067200123')\nSELECT from_unixtime(ms / 1000e0, 'UTC') AS event_time FROM feed",
      "The output represents 1 January 2024 at 00:00:00.123 UTC. TO_UNIXTIME takes a timestamp back to seconds.",
      "Write the unit into the ingestion contract. For nanoseconds, use from_unixtime_nanos with a precise input instead of passing the full number through a floating-point conversion."
    ],
    [
      "Choose a time bucket that stays unique",
      "Finance asks for monthly order counts across two years. Grouping by month number alone puts all Januaries together. Keep the year alongside the month, or group by the month’s starting date if the reporting tool expects a single key.",
      "WITH sales(dt) AS (VALUES DATE '2025-01-03', DATE '2026-01-04', DATE '2026-01-31')\nSELECT year(dt) AS yr, month(dt) AS mon, count(*) AS orders\nFROM sales GROUP BY 1, 2 ORDER BY 1, 2",
      "January 2025 has one order. January 2026 has two. Grouping by month alone would show a single total of three.",
      "A missing month produces no row at all. Join a calendar if the chart must display explicit zeroes for verified inactive periods."
    ],
    [
      "Attach a zone or convert an instant",
      "A Delhi terminal saves a wall clock time with no offset. First interpret that reading in its source zone using WITH_TIMEZONE. Then use AT_TIMEZONE to display the same instant in another zone. The two functions answer different questions.",
      "WITH scans AS (\n SELECT with_timezone(TIMESTAMP '2026-05-02 01:15:00', 'Asia/Kolkata') AS ts\n)\nSELECT at_timezone(ts, 'UTC') AS utc_scan FROM scans",
      "The instant is 1 May at 19:45 UTC. The UTC calendar day differs from the Delhi business day.",
      "A repeated local hour in a daylight-saving region can refer to two instants. Capture the original offset or an unambiguous UTC timestamp at the source."
    ],
    [
      "Truncate after choosing the business zone",
      "A New York store closes its books by local month. An order at 02:00 UTC on 1 April still belongs to March in New York. DATE_TRUNC moves a timestamp to the start of the requested period. The order of conversion and truncation matters.",
      "WITH t(ts) AS (VALUES TIMESTAMP '2026-04-01 02:00:00 UTC')\nSELECT date_trunc('month', ts) AS utc_month,\n       date_trunc('month', at_timezone(ts, 'America/New_York')) AS local_month FROM t",
      "The first month starts 1 April UTC. The second starts 1 March in New York.",
      "For partition filtering, calculate the two local month boundaries independently and convert them to UTC. Daylight-saving offsets can differ at those boundaries."
    ],
    [
      "Parse a vendor timestamp and preserve rejects",
      "A partner sends dates as day, month and year. DATE_PARSE interprets the supplied text according to a pattern and produces a timestamp without a zone. TRY turns a bad input into NULL so the query can show the rejected row.",
      "WITH feed(raw) AS (VALUES '05/04/2026 13:20', '31/04/2026 09:00')\nSELECT raw, try(date_parse(raw, '%d/%m/%Y %H:%i')) AS parsed\nFROM feed ORDER BY raw",
      "The first value becomes 5 April at 13:20. April has no 31st day, so the second row retains its text and shows NULL for the parsed value.",
      "Count rejects separately from missing input. Trino’s parse_datetime and format_datetime use a different pattern language and handle zoned timestamps."
    ],
    [
      "Exchange timestamps in ISO 8601",
      "Two services log the same pickup with different offsets. FROM_ISO8601_TIMESTAMP parses an offset-bearing string into a zoned timestamp. Compare the typed values to identify the instant, then choose a consistent output zone for the receiving system.",
      "WITH t AS (SELECT from_iso8601_timestamp('2026-08-20T12:00:00+05:30') AS a,\n                  from_iso8601_timestamp('2026-08-20T06:30:00Z') AS b)\nSELECT a = b AS same_instant, to_iso8601(at_timezone(a, 'UTC')) AS exported FROM t",
      "The comparison is true. The exported value represents 06:30 UTC on 20 August. The two original strings differ.",
      "Missing offsets can cause the parser to use the session zone. Require offsets for events sent between services."
    ],
    [
      "Format dates at the presentation boundary",
      "A warehouse needs a compact day label for filenames and a readable timestamp for operators. DATE_FORMAT renders text using percent-prefixed tokens. Keep a typed timestamp for comparisons. Build the display string only once the intended zone and grain are settled.",
      "WITH feed(ts) AS (VALUES TIMESTAMP '2026-03-08 07:09:05')\nSELECT date_format(ts, '%Y%m%d') AS file_day,\n       date_format(ts, '%d/%m/%Y %H:%i:%s') AS display_time FROM feed",
      "The labels are 20260308 and 08/03/2026 07:09:05. Here %m means month and %i means minute.",
      "Sorting day-first display strings puts 01/12 before 28/01 of the same year. Order by the actual timestamp, then format it."
    ]
  ],
  [
    [
      "Extract a complete JSON fragment",
      "A webhook contains an order number, delivery address and payment details. The routing service only needs the address. JSON_EXTRACT can return a nested object intact so downstream code can inspect the city and postal code separately.",
      "WITH hooks(raw) AS (VALUES '{\"id\":71,\"ship\":{\"city\":\"Pune\",\"pin\":\"0012\"}}')\nSELECT json_extract(raw, '$.ship') AS destination FROM hooks",
      "The result is a JSON object containing city Pune and pin 0012. The postcode stays a string. The leading dollar sign represents the document root.",
      "Use json_format to serialise the fragment as JSON text. Casting a whole JSON object directly to VARCHAR is not a general-purpose way to encode it."
    ],
    [
      "Follow the actual JSON path",
      "A carrier sends a list of scans inside a parcel object. Dot notation follows object keys. In this JSON path syntax, the first array element is at index zero. Check the payload structure before deciding that a missing extraction means a missing event.",
      "WITH feed(raw) AS (VALUES '{\"parcel\":{\"scans\":[{\"hub\":\"GOI\"},{\"hub\":\"BLR\"}]}}')\nSELECT json_extract_scalar(raw, '$.parcel.scans[0].hub') AS first_hub,\n       json_extract_scalar(raw, '$.parcel.scans[1].hub') AS second_hub FROM feed",
      "The first value is GOI and the second is BLR. A third array element is absent.",
      "Array order represents the sender’s order. It only tells you which scan happened first if the sender guarantees chronological ordering."
    ],
    [
      "Read typed arrays without expanding rows",
      "A sensor packet carries three readings in arrival order. A SQL array stores a sequence of values with a shared element type. Trino array indexing starts at one, unlike the zero-based index in the JSON path from the previous example.",
      "WITH packets(a) AS (VALUES ARRAY[18, 20, 19])\nSELECT a[1] AS first_reading, element_at(a, -1) AS latest,\n       element_at(a, 4) AS extra FROM packets",
      "The result is 18, 19 and NULL. Negative one counts from the end. ELEMENT_AT returns NULL when the requested position is beyond the array.",
      "Direct subscripting beyond the end can fail. Validate expected lengths if a short packet indicates a sensor problem."
    ],
    [
      "Choose a map for named attributes",
      "An operations feed reports inventory for different depots each day. With a map you can request a depot by its name. Construct one from parallel arrays of unique keys and their corresponding values. The positions establish the pairing.",
      "WITH stock(m) AS (VALUES MAP(ARRAY['east','west'], ARRAY[0, 12]))\nSELECT element_at(m, 'east') AS east,\n       element_at(m, 'north') AS north FROM stock",
      "East returns zero because the depot reported no stock. North returns NULL because it did not submit a value.",
      "A key can also be present with a NULL value. Check contains(map_keys(m), 'north') to distinguish an absent key from an explicitly unknown quantity."
    ],
    [
      "Give a nested record a schema",
      "A parcel endpoint sends a JSON object with a reference and weight. Casting it to a named ROW makes the nested fields available as typed columns. This also makes the expected structure explicit for the next engineer.",
      "WITH parcels AS (\n SELECT CAST(JSON '{\"code\":\"A7\",\"kg\":4}' AS ROW(code varchar, kg integer)) AS pkg\n)\nSELECT pkg.code AS code, pkg.kg * 1000 AS grams FROM parcels",
      "The result is A7 and 4000. The weight is an integer, so the calculation happens numerically.",
      "A cast alone cannot enforce every business requirement. Missing fields may become NULL. Test required attributes, units and permitted ranges separately before accepting the record."
    ],
    [
      "Inspect the shape of an array",
      "A route planner needs to identify journeys that visit a transfer station. Keep the journey as a single row when all you need is a count, a membership check and the first few stops. Expanding it into individual stops would add work.",
      "WITH journeys(stops) AS (VALUES ARRAY['PUN','BOM','AMD','DEL'])\nSELECT cardinality(stops) AS stop_count, contains(stops, 'BOM') AS via_bom,\n       slice(stops, 1, 2) AS first_pair FROM journeys",
      "The result contains 4, true and the array [PUN, BOM]. SLICE takes a starting position and number of elements.",
      "A NULL array and an empty array mean different things. Use a default only if both genuinely mean no stops."
    ],
    [
      "Clean repeated tags without losing meaning",
      "A catalogue export uses inconsistent spacing and capitalisation. Clean the spellings before removing duplicates. If you deduplicate first, differently formatted copies can become identical only after the deduplication step has already finished.",
      "WITH products(tags) AS (VALUES ARRAY[' Red ', 'red', NULL, '', 'Sale'])\nSELECT array_sort(array_distinct(filter(\n  transform(tags, x -> lower(trim(x))),\n  x -> x IS NOT NULL AND x <> ''))) AS clean_tags FROM products",
      "The array becomes [red, sale]. The two red entries now match, blank values drop out, and sorting makes snapshots easier to compare.",
      "Do not use this cleaning rule for an ordered history. Repeated status changes and their positions may matter."
    ],
    [
      "Combine default and local settings",
      "A warehouse uses default thresholds for every depot. A local team may override selected settings. MAP_CONCAT combines the maps. For a shared key, the later map supplies the value. Place each layer in the intended priority order.",
      "WITH config AS (\n SELECT map_concat(MAP(ARRAY['limit','delay'], ARRAY[50, 5]),\n                   MAP(ARRAY['limit'], ARRAY[80])) AS settings\n)\nSELECT element_at(settings, 'limit'), element_at(settings, 'delay') FROM config",
      "The limit becomes 80, while the delay stays 5. Reversing the two input maps restores the global limit of 50.",
      "An explicit NULL override can hide a useful default. Remove such overrides first if your policy treats NULL as no local choice."
    ],
    [
      "Convert a JSON scalar before comparing it",
      "A vendor sends prices as JSON strings. JSON_EXTRACT_SCALAR returns a VARCHAR for a scalar result. A text comparison would order the string 100 before 20. Convert to a numeric type before testing thresholds or calculating totals.",
      "WITH price_feed(raw) AS (VALUES '{\"price\":\"100\"}', '{\"price\":\"20\"}', '{\"price\":\"wait\"}')\nSELECT try_cast(json_extract_scalar(raw, '$.price') AS decimal(10,2)) AS price\nFROM price_feed ORDER BY price NULLS LAST",
      "The sorted results are 20.00, 100.00 and NULL. The conversion of wait failed.",
      "TRY_CAST handles the failed conversion. For malformed input JSON, protect the extraction separately with TRY and keep the original text for review."
    ],
    [
      "Parse once and cast to useful collections",
      "A picking service sends a list of item IDs and a separate object of available units. JSON_PARSE interprets the text as JSON. A cast then chooses the SQL collection type. Item IDs remain text, while the inventory quantities become integers.",
      "WITH picked AS (\n SELECT CAST(json_parse('[\"P1\",\"P2\"]') AS array(varchar)) AS ids,\n        CAST(json_parse('{\"P1\":8,\"P2\":0}') AS map(varchar,integer)) AS stock\n)\nSELECT ids[2], element_at(stock, ids[2]) AS units FROM picked",
      "The second ID is P2. Looking it up returns zero units.",
      "CAST(raw_text AS JSON) treats the input as a JSON string value. Use json_parse when the text contains a serialised document."
    ],
    [
      "Change every array element in place",
      "A measuring device sends distances in metres. A route report needs kilometres but must retain the match between each position and its original reading. TRANSFORM applies a small expression to each element while keeping the array length and order.",
      "WITH routes(metres) AS (VALUES ARRAY[750, NULL, 2250])\nSELECT transform(metres, x -> x / 1000e0) AS kilometres FROM routes",
      "The result is [0.75, NULL, 2.25]. The decimal division keeps partial kilometres. A missing measurement stays in the second position.",
      "Integer division would discard the fractional part. Decide which precision the business needs and use an exact decimal representation when rounding affects a bill."
    ],
    [
      "Filter first and fold into one total",
      "A parcel contains a list of item quantities. For this packing count the team wants only positive quantities. FILTER removes the other entries. REDUCE starts at an initial value, updates the running state for each item and returns the finished state.",
      "WITH boxes(qty) AS (VALUES ARRAY[4, -1, NULL, 2])\nSELECT reduce(filter(qty, x -> x > 0),\n              BIGINT '0', (total, x) -> total + x, total -> total) AS packed FROM boxes",
      "The surviving array is [4, 2]. The state starts at 0, becomes 4 and finishes at 6.",
      "An empty array produces the initial total here. A missing array can still produce NULL. Keep returns separately if negative quantities represent valid refunds."
    ],
    [
      "Expand arrays while keeping parent records",
      "A shopper opens an empty basket, then another shopper adds two items. CROSS JOIN UNNEST emits one row per item and would omit the empty basket. A left join keeps the basket, and WITH ORDINALITY records each item’s one-based position.",
      "WITH baskets(id, items) AS (VALUES\n (1, ARRAY['tea','cake']), (2, CAST(ARRAY[] AS array(varchar))))\nSELECT id, item, pos FROM baskets\nLEFT JOIN UNNEST(items) WITH ORDINALITY AS u(item, pos) ON TRUE\nORDER BY id, pos",
      "Basket 1 has tea at 1 and cake at 2. Basket 2 has one placeholder row with NULL item and position.",
      "Count pos instead of counting rows to measure array length after expansion. Even a real NULL item has a position."
    ],
    [
      "Compare two maps without dropping keys",
      "Yesterday’s stock feed contains pens and paper. Today’s feed contains pens and tape. MAP_ZIP_WITH visits the union of keys and hands your expression a key and both values. The warehouse confirms that omitted products mean zero stock.",
      "WITH inventory AS (\n SELECT MAP(ARRAY['pen','paper'], ARRAY[8,4]) AS prev,\n        MAP(ARRAY['pen','tape'], ARRAY[5,2]) AS curr\n)\nSELECT map_zip_with(prev, curr,\n (k, a, b) -> coalesce(b,0) - coalesce(a,0)) AS delta FROM inventory",
      "Pens change by −3, paper by −4 and tape by +2. The map’s display order does not matter.",
      "If a missing product means a failed feed, the zero assumption invents losses. Check completeness before doing this calculation."
    ],
    [
      "Reconcile order totals after expanding JSON",
      "A marketplace sends an order as one JSON object containing an array of items. Each amount is in cents. Turn the array into typed rows, multiply quantity and unit price once per item, then group by order to return to the original reporting level.",
      "WITH feed(id, raw) AS (VALUES (8, '{\"items\":[{\"q\":2,\"c\":125},{\"q\":1,\"c\":80}]}'))\nSELECT id, sum(q * c) AS total_cents\nFROM feed CROSS JOIN UNNEST(\n CAST(json_extract(raw, '$.items') AS array(row(q bigint, c bigint)))\n) AS u(q,c) GROUP BY id",
      "Order 8 produces two item rows. The first contributes 250 cents, the second 80. The final total is 330 cents.",
      "Reject missing quantities before summing. A NULL line can disappear from SUM, and an empty array can remove a whole order. Reconcile both counts and amounts."
    ]
  ]
];
