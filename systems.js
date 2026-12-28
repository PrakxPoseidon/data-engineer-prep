// Input, handoff, upper path, upper user, lower path, lower user, design decision.
const systems={
 SQL:['Shop orders','Sales tables','SQL query','Daily report','Quality query','Issue list','A reporting query produces a business number. A second query checks whether missing or repeated orders could make that number wrong. Both read the same sales tables.'],
 Python:['Supplier file','Python reader','Valid records','Order table','Bad records','Repair queue','A Python job can clean one record at a time. Save the reason for each rejected record so the team can fix it and run it again.'],
 Snowflake:['Cloud files','Snowflake stage','Load job','Sales tables','Load history','Ops dashboard','A stage points to input files. A warehouse can run a bulk load into tables. Check the load history for rejected records before trusting totals.'],
 dbt:['Raw tables','Staging models','Sales model','Business report','Data tests','Build status','dbt prepares models in dependency order. Use the test results to decide whether a changed model is ready for readers.'],
 Airflow:['Schedule','Airflow DAG','Worker tasks','Data tables','Task events','Alerts and logs','Airflow coordinates the work. Workers or external services process the large datasets. Pass small references between tasks and keep the data in storage.'],
 Databricks:['Incoming files','Bronze tables','Clean records','Gold totals','Rejected rows','Repair job','One lakehouse design keeps original data in bronze. Silver holds validated records. Gold presents useful business results. A separate path keeps bad input available for repair.'],
 PySpark:['Input files','Spark driver','Executor A','Output part A','Executor B','Output part B','The driver plans tasks. Executors read assigned partitions and write parts of the result. This shows task assignment. The file contents need not travel through the driver.'],
 Kafka:['Producer','Kafka topic','Billing group','Ledger','Email group','Receipts','Independent consumer groups read the same event at their own speed. Each group tracks its own position so an email outage need not stop billing.']
}
const architectureMaps=[
 ['10 shops','File landing','Nightly batch','7 am report','Arrival checks','Missing shop alert','One path produces the report. The other checks completeness before publication. Missing files should trigger a decision about whether to delay or label the report.'],
 ['Store files','Raw archive','Scheduled run','Daily sales','Historical run','Repaired slice','Read the same original inputs for both runs. Replace only the affected dates and keep the same rules in both paths.'],
 ['Phone votes','Event log','Live windows','Scoreboard','Replay job','Verified result','The live view trades some completeness for speed. A replay of accepted votes can correct the final result after delayed devices reconnect.'],
 ['Clinic export','Privacy filter','Allowed fields','Wait times','Rejected data','Restricted review','Keep raw identifiers inside the restricted boundary. The analytics side receives only permitted fields. Errors must stay protected too.'],
 ['Bike data','Lake storage','Trip tables','Cost per km','Photo files','Repair app','The dashboard reads structured summaries. The repair app reads authorised file references. The dashboard never needs to scan large photos.'],
 ['Ticket DB','CDC reader','Versioned merge','Current tickets','Change archive','Replay checks','Keep the starting snapshot and a reliable source position. The archive preserves delete events so a rebuild can remove cancelled tickets.'],
 ['Checkout','Event topic','Packing queue','Packers','Email queue','Mail workers','Each subscription gets a copy. Multiple workers on one queue share work. This separates two business actions and lets each scale independently.'],
 ['Like events','Key router','Shard A','Counter A','Shard B','Counter B','A router picks one shard per event. Sum the independent counters at read time. Extra buckets improve write capacity but add work to reads.'],
 ['Request ID','Payment service','Bank request','Bank ledger','Request record','Saved receipt','The service needs a record of the request and the bank’s outcome. If the response disappears, reconcile against the same ID before charging again.'],
 ['Mobile file','Payment parser','Sales model','Revenue chart','Quality checks','On-call alert','Use a batch ID to trace a bad chart back to the exact file and parser run. Decide when a quality failure should block the chart update.'],
 ['Order service','Order database','Normal reads','Live dashboard','Backups and logs','Recovery copy','The recovery copy should survive the failure you plan for. Verify it in isolation before moving users to it.'],
 ['Delivery app','Event intake','Live positions','Courier map','Payment history','Daily finance','Route positions and payment changes to separate consumers. The map needs the newest location. Finance needs every valid payment and correction.']
]
function systemDiagram(l){
 const [source,hub,a,b,c,d,why]=l.t==='Architecture'?architectureMaps[l.n]:systems[l.t]
 const draw=(s,x,y,fill,ink)=>'<rect x="'+x+'" y="'+y+'" width="155" height="52" rx="11" fill="'+fill+'"/><text x="'+(x+77.5)+'" y="'+(y+32)+'" text-anchor="middle" font-size="15" font-weight="580" fill="'+ink+'">'+s+'</text>'
 const line=path=>'<path d="'+path+'" stroke="#9385c3" stroke-width="2" marker-end="url(#pointer)" fill="none"/>'
 const boxes=draw(source,6,60,'#e4edff','#234b8a')+draw(hub,193,60,'#6644e7','white')+draw(a,393,14,'#eeeaff','#50339b')+draw(b,583,14,'#d8f9ee','#13594f')+draw(c,393,106,'#eeeaff','#50339b')+draw(d,583,106,'#d8f9ee','#13594f')
 return '<figure class="box system"><figcaption>Where this fits in a system</figcaption><svg viewBox="0 0 744 174" role="img" aria-label="'+source+' to '+hub+', then '+a+' to '+b+' and '+c+' to '+d+'"><defs><marker id="pointer" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#9385c3"/></marker></defs>'+line('M161 86H190')+line('M348 86H370V40H390')+line('M348 86H370V132H390')+line('M548 40H580')+line('M548 132H580')+boxes+'</svg><div class="mobileSystem"><strong>'+source+' → '+hub+'</strong><span>'+a+' → '+b+'</span><span>'+c+' → '+d+'</span></div><p>'+why+'</p></figure>'
}
