const sfLessons=[...sfdata,...sfops.slice(0,6),sfops[6],...sfCore,...sfdev]
const sfRefs=i=>sfLessons[i][13].map(n=>sfSources[n])
const sfPriority=i=>sfRefs(i)[0][0],sfTopic=i=>sfRefs(i)[0][1]
const sfCount=()=>state.sfPassed.length+' of 26 checks passed'
const sfDone=i=>state.sfPassed.includes(i)&&state.sfRead.includes(i)
const sfPromo=()=>'<a class="sqPromo sfPromo" href="#Snowflake">'+logo('Snowflake',true)+'<span><strong>Snowflake interview course</strong><small>'+state.snowRead.length+' of '+sfTotal+' sections read · '+sfCount()+'</small></span>'+I('arrow-right')+'</a>'
const sfMatches=(i,q)=>[sfTopic(i),...sfLessons[i].slice(0,5).flat(2),...sfRefs(i).map(x=>x[2])].join(' ').toLowerCase().includes(q)
const sfSearch=q=>q?sfLessons.map(([title],i)=>sfMatches(i,q)?btn('sf/'+i,'Snowflake · '+esc(title),'book-open','accent'):'').filter(Boolean).slice(0,7).join(''):''
const sfLinks=i=>sfRefs(i).map(([,,title,url])=>'<a class="accent" target="_blank" rel="noreferrer" href="'+url+'">'+esc(title.replaceAll('*',''))+' ↗</a>').join('')
function sfHub(){
let i=sfLessons.findIndex((_,i)=>!sfDone(i))
return back+'<section class="sq sf"><div class="sfHero"><div><small>SNOWFLAKE &nbsp; / &nbsp; INTERVIEW COURSE</small><h1>From files to fresh data</h1><p>Follow an order from cloud storage to a dashboard. Learn why a pipeline breaks and how to explain your fix.</p><div class="row wrap">'+btn(sfStart(),state.snowLast?'Continue reading':'Start reading','play')+btn('sfdocs','84 references ↗','','sfRef')+'</div></div><svg viewBox="0 0 400 230" aria-hidden="true"><circle cx="250" cy="95" r="82" fill="#6be6ff" opacity=".22"/><circle cx="250" cy="95" r="61" stroke="#9ee9ff" fill="none" opacity=".48"/><path fill="#4585bb" d="M0 210L95 100 139 135 240 36 400 198V230H0Z"/><path fill="#d5f7ff" d="M115 159L240 36 340 137 282 101 274 132 222 91 195 118 184 106Z"/><path fill="#20528c" d="M240 36L274 132 282 101 340 137 400 198 380 230 291 210 215 145 244 152Z"/><path fill="#1083a4" d="M0 230L140 135 245 230ZM239 230L356 102 400 162V230Z"/><path fill="#a5edff" d="M0 230L160 177 276 205 400 169V230Z"/><path fill="#5ebedb" d="M0 230L273 213 400 190V230Z"/><path stroke="#e3fcff" fill="none" stroke-width="3" d="M107 49h18m-9-9v18m233-6h14m-7-7v14M61 120h12m-6-6v12"/></svg></div><div class="sfStats"><b>'+state.snowRead.length+' of '+sfTotal+' sections read</b><span>'+sfCount()+'</span><span>14 chapters · 3 priorities</span></div><div class="sqFilter"><input type="search" aria-label="Search Snowflake lessons" id="sfQuery" placeholder="Find a topic, command or document" oninput="sfFilter()"><select aria-label="Priority" id="sfTier" onchange="sfFilter()"><option value="0">All priorities</option><option value="1">P1 · Core engineering</option><option value="2">P2 · Production</option><option value="3">P3 · Specialisation</option><option value="4">Unfinished</option></select></div><div id="sfList">'+sfBooks('',0)+'</div><details class="sfReview"><summary>Quick revision · 26 short lessons</summary>'+sfList('',0)+'</details><h2>Earlier Snowflake chapters</h2><p>Your previous notes and progress are here.</p><div class="unitGrid">'+chapterList('Snowflake')+'</div></section>'
}
function sfFilter(){$('#sfList').innerHTML=sfBooks($('#sfQuery').value.trim().toLowerCase(),+$('#sfTier').value)}
function sfList(q,tier){
let last=''
return sfLessons.map(([title],i)=>{
let p=sfPriority(i),topic=sfTopic(i)
if((tier===4?sfDone(i):tier&&tier!==p)||!sfMatches(i,q))return ''
let head=last!==topic?'<h3><span>P'+p+'</span>'+esc(topic)+'</h3>':''
last=topic
return head+'<div class="sfRow"><a href="#sf/'+i+'"><b>'+String(i+1).padStart(2,'0')+'</b><span>'+esc(title)+'<small>'+(state.sfRead.includes(i)?'✓ Read':'~15 min with practice')+' · '+(state.sfPassed.includes(i)?'✓ Check passed':sfRefs(i).length+' references')+'</small></span>'+I('arrow-right')+'</a>'+(q?'<div class="sfLinks">'+sfLinks(i)+'</div>':'')+'</div>'
}).join('')||'<p>No matching lessons. Try all priorities or a shorter keyword.</p>'
}
function sfDocuments(){return '<section class="sq sf">'+btn('Snowflake','← Snowflake course','','accent')+'<h1>Snowflake reference map</h1><p>84 entries from your priority list. Each document appears below its lesson.</p><input type="search" id="sfLookup" aria-label="Find documentation" oninput="document.getElementById(\'sfResults\').innerHTML=sfDocList(this.value.trim().toLowerCase())" placeholder="Search document titles or topics"><div id="sfResults">'+sfDocList('')+'</div></section>'}
function sfDocList(q){return sfLessons.map(([title],i)=>[title,sfTopic(i),...sfRefs(i).map(x=>x[2])].join(' ').toLowerCase().includes(q)?'<article class="box"><small>P'+sfPriority(i)+' · '+esc(sfTopic(i))+'</small><h3>'+btn('sf/'+i,esc(title)+' →','','accent')+'</h3><div class="sfLinks">'+sfLinks(i)+'</div></article>':'').join('')||'<p>No matches</p>'}
function sfLesson(i){
let [title,story,flow,concepts,code,walk,pit,question,choices,right,why,prompt,model]=sfLessons[i]
return '<section class="sq sqLesson sf"><div class="spread wrap">'+btn('Snowflake','← Snowflake course','','accent')+btn(sfURL(sfIndexFor(i),sfResume(sfIndexFor(i))),'Read full chapter','','accent')+'<select aria-label="Jump to Snowflake lesson" onchange="location.hash=this.value">'+sfLessons.map(([n],j)=>'<option value="sf/'+j+'" '+(j===i?'selected':'')+'>'+(j+1)+' · '+esc(n)+'</option>').join('')+'</select></div><div class="sqLead"><small>P'+sfPriority(i)+' · '+esc(sfTopic(i))+' · Lesson '+(i+1)+' / 26</small><h1>'+esc(title)+'</h1><p>'+esc(story)+'</p>'+sqFlow([0,0,0,0,...flow])+'<div class="spread wrap"><span>~15 min with practice</span><button class="accent" onclick="document.getElementById(\'sfPractice\').scrollIntoView()">Try the interview first ↓</button></div></div>'+
'<article class="box"><small>How it works</small>'+concepts.map(([h,b],j)=>'<h2>'+(j+1)+'. '+esc(h)+'</h2><p>'+esc(b)+'</p>').join('')+'</article>'+
'<article class="box"><small>Worked example</small><h2>Trace the result</h2><p>Read the example and predict what changes. This is a walkthrough. Running code in your own Snowflake environment may use credits or change objects.</p><pre><code>'+esc(code)+'</code></pre><details><summary>Reveal the walkthrough</summary><p>'+esc(walk)+'</p><div class="sqTrap"><b>Watch out</b><br>'+esc(pit)+'</div></details></article>'+
'<article class="box" id="sfPractice"><small>Decision check '+(state.sfPassed.includes(i)?'· ✓ Passed':'')+'</small><h2>'+esc(question)+'</h2><div class="sfChoices">'+choices.map((x,j)=>'<button onclick="sfCheck('+i+','+j+',this)">'+esc(x)+'</button>').join('')+'</div><div id="sfFeedback" role="status"></div><hr><small>Interview practice</small><h2>'+esc(prompt)+'</h2><p>Give yourself 90 seconds. State your assumption, explain the trade-off and say how you would verify the result.</p><textarea maxlength="6000" aria-label="Your interview answer" placeholder="Write your answer here. Saved with your progress." oninput="state.sfNotes['+i+']=this.value;save()">'+esc(state.sfNotes[i]||'')+'</textarea><details><summary>Compare with a sample answer</summary><p>'+esc(model)+'</p></details></article>'+
'<article class="box"><small>Snowflake documentation</small><div class="sfLinks">'+sfLinks(i)+'</div></article><div class="spread wrap">'+(i?btn('sf/'+(i-1),'← Previous','','accent'):'')+'<button class="btn" onclick="sfMark('+i+',this)" '+(state.sfRead.includes(i)?'disabled':'')+'>'+(state.sfRead.includes(i)?'✓ Read':'Mark as read')+'</button>'+btn(i===25?'Snowflake':'sf/'+(i+1),i===25?'Course map':'Next lesson →')+'</div></section>'
}
function sfMark(i,b){if(!state.sfRead.includes(i))state.sfRead.push(i);record('sfread/'+i);b.textContent='✓ Read';b.disabled=true}
function sfCheck(i,j,b){
const pass=j===sfLessons[i][9]
for(const x of b.parentElement.children)x.className=''
b.className=pass?'sfRight':'sfWrong'
if(pass){if(!state.sfPassed.includes(i))state.sfPassed.push(i);record('sfpass/'+i);$('#sfPractice small').textContent='Decision check · ✓ Passed'}
$('#sfFeedback').textContent=(pass?'Correct. ':'Try again. ')+sfLessons[i][10]
}
