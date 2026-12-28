const stories={...storiesBase,...storiesWarehouse,...storiesScale,...designStories}
function topicCards(){
 return groups.map(([name,ts])=>'<section class="group"><h3 class="groupName">'+name+'</h3><div class="courseGrid '+state.view+'">'+ts.map(t=>'<a class="card" href="#'+t+'"><div class="row">'+logo(t,true)+'<h3>'+label(t)+'</h3></div><p>'+config[t][3]+'</p>'+progress(t)+'</a>').join('')+'</div></section>').join('')
}
function nodeIcon(name,i){
 const options=[[/table|row|lookup|dimension|sheet|join|column|model|snapshot/i,'table-2'],[/server|worker|node|cluster|compute|executor/i,'server'],[/report|chart|counter|balance|total|dashboard|metric|view/i,'chart-column'],[/file|csv|json|receipt|record|invoice|batch/i,'file-text'],[/store|base|warehouse|source|ledger|lake/i,'database'],[/check|test|valid|alert|audit|confirm/i,'circle-check'],[/task|schedul|date|time/i,'calendar-check'],[/topic|queue|event|stream|publish/i,'waypoints']]
 return options.find(([r])=>r.test(name))?.[1]||['boxes','workflow','server-cog','clipboard-list'][i]
}
function selectStep(i){
 let l=get(location.hash.slice(1)),[,flow,explain]=stories[l.t][l.n]
 document.querySelectorAll('.node').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
 $('#explain').innerHTML='<div class="spread"><strong>'+esc(flow[i])+'</strong><small>Step '+(i+1)+' of 4</small></div><p>'+esc(explain[i])+'</p><button class="accent" onclick="selectStep('+((i+1)%4)+')">'+(i===3?'Start again':'Next step')+'</button>'
}
function walkthrough(l,flow,explain){
 return '<section class="box walkthrough"><h2>How it works</h2><p>Select a step to follow the data through the system.</p><div class="flow">'+flow.map((s,i)=>'<button class="node" aria-pressed="'+(i===0)+'" onclick="selectStep('+i+')"><span>'+I(nodeIcon(s,i))+'</span>'+esc(s)+'</button>').join('')+'</div><div id="explain" aria-live="polite"><div class="spread"><strong>'+esc(flow[0])+'</strong><small>Step 1 of 4</small></div><p>'+esc(explain[0])+'</p><button class="accent" onclick="selectStep(1)">Next step</button></div><details><summary>Read all four steps</summary>'+flow.map((s,i)=>'<p><strong>'+esc(s)+'</strong><br>'+esc(explain[i])+'</p>').join('')+'</details></section>'
}
function solutionHtml(s){
 let [intro,...parts]=s.split(/\n\n/)
 return '<p>'+esc(intro)+'</p>'+(parts.length?'<pre>'+esc(parts.join('\n\n'))+'</pre>':'')
}
function lesson(l){
 const {id,t,n,a}=l,done=state.done.includes(id),chapter=sectionOf(id),next=chapter.ids[chapter.ids.indexOf(id)+1],following=syllabi[syllabi.indexOf(chapter)+1]
 const [story,flow,explain,task,solution,check]=stories[t][n]
 state.last=id;save()
 let backPlan=returnToPlan()
 return `<article class="read fullLesson">${chapterNav(chapter,id)}
 <div class="spread"><div class="row wrap">${btn(t,label(t)+' · Section '+(chapter.ids.indexOf(id)+1)+' of '+chapter.ids.length,'book-open','crumb')}${backPlan}</div>${flag(id)}</div>
 <h1>${esc(a[0])}</h1>
 <div class="story"><div><strong>On the job</strong><p>${esc(story)}</p></div>${scene(story,t)}</div>
 <h2>The idea in plain English</h2><p>${esc(a[1])}</p>
 ${walkthrough(l,flow,explain)}${jobCase(l)}${flowQuiz(l)}${t==='Modelling'?modelMap(l):systemDiagram(l)}
 <h2>Worked example</h2><pre>${esc(a[2])}</pre><p>${esc(a[3])}</p>
 <section class="box tryIt"><h2 class="row">${I('target')}Your turn</h2><p>${esc(task)}</p>
 <label for="attempt">Your approach</label>
 <textarea id="attempt" maxlength="5000" placeholder="What would you do first? Write a solution or sketch the steps here." oninput="saveAttempt(this.value)">${esc(state.attempts[id]||'')}</textarea>
 <small>Saved locally · Compare your answer below.</small>
 <details><summary>See a solution</summary>${solutionHtml(solution)}<h3>How to check it</h3><p>${esc(check)}</p></details></section>
 <section class="box"><h3>Interview question</h3><p>${esc(a[4])}</p><details><summary>Show answer</summary><p>${esc(a[5])}</p></details></section>
 <p><a class="accent" target="_blank" rel="noopener" href="${a[6]}">${I('file-text')}Read the reference</a></p>
 ${note(l)}
 <div class="spread wrap"><button class="btn" id="completion" value="${id}" onclick="toggle(this.value,'done')">${I(done?'circle-check':'check')}${done?'Completed · Undo':'Mark complete'}</button>${backPlan||btn(next||(following?chapterURL(following):'home'),next?'Next section':following?'Next chapter':'All paths')}</div>
 </article>`
}
function saveAttempt(value){
 let id=location.hash.slice(1)
 if(value.trim())state.attempts[id]=value
 else delete state.attempts[id]
 save()
}
function returnToPlan(){
 const prev=planBy(activePlan)
 return prev?btn('planner/'+prev.id,'Back to plan','route','crumb'):''
}
let activePlan=null
function extraRoute(r){
 if(r==='dbdocs')return dbDocs()
 const dm=r.match(/^brick[/]([0-7])[/]([0-9]{1,2})$/)
 if(dm&&dbBookData[+dm[1]]?.sections[+dm[2]])return dbRead(+dm[1],+dm[2])

 const sm=r.match(/^snow[/]([0-9]{1,2})[/]([0-9]{1,2})$/)
 if(sm&&sfBookData[+sm[1]]?.sections[+sm[2]])return sfRead(+sm[1],+sm[2])

 if(r==='sfdocs')return sfDocuments()
 if(/^sf[/][0-9]{1,2}$/.test(r)&&sfLessons[+r.slice(3)])return sfLesson(+r.slice(3))

 const matchSQL=r.match(/^sql[/]([0-9]{1,2})(?:[/]([0-4]|lab))?$/)
 if(matchSQL&&sqlTasks[+matchSQL[1]])return sqlLesson(+matchSQL[1],matchSQL[2])

 if(r==='coverage')return coverage();if(r.startsWith('chapter/')){const c=syllabi.find(c=>chapterURL(c)===r);return c?chapterReader(c):home()}
 let [section,param]=r.split('/')
 if(section==='planner')return param?planPage(param):planForm()
 if(section==='revise')return planForm(param)
 if(section==='mock'&&topics.includes(param))return '<div class="read"><h1>Mock interview · '+label(param)+'</h1><p>Answer five questions, then compare with the suggested answers.</p><button class="btn primary" value="'+param+'" onclick="begin(this.value)">Start interview</button></div>'
 return null
}
