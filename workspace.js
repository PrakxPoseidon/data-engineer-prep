const paths=['SQL','Python','Snowflake','Databricks','PySpark','dbt','Airflow','Kafka','Modelling','Architecture','Agentic']
const lanes=['All paths','Languages','Platforms','Data design','Pipelines','Processing','AI']
const laneFor=t=>t==='Agentic'?6:[1,3,2,4,5][groups.findIndex(g=>g[1].includes(t))]
const labels={Agentic:'Agentic AI',Modelling:'Data modelling',Architecture:'Data architecture'}
const displayName=t=>labels[t]||label(t)
const wsRoute=()=>location.hash.slice(1)||'home'
const libraryInfo={Agentic:'Models, retrieval, agents, Genie Code and Snowflake CoCo.',
 SQL:'Joins, aggregation, windows and hands-on queries.',
 Python:'Data structures, file handling and automation.',
 Snowflake:'Warehouses, ingestion, performance and cost.',
 Databricks:'Delta Lake, Lakeflow, governance and SQL.',
 PySpark:'Distributed processing, joins and Spark tuning.',
 dbt:'Modelling, testing and reliable transformations.',
 Airflow:'DAGs, scheduling, retries and recovery.',
 Kafka:'Topics, partitions and event processing.',
 Modelling:'Grain, dimensional design and history.',
 Architecture:'Batch, streaming and system design.'
}
let activeLane=0,onlyStarted=false
function pathStats(t){if(t==='Agentic'){let n=aiList.length,done=state.aiDone?.length||0;return {n,done,p:Math.round(100*done/n)}}
 let extra=fieldBooks[t]||[],n=of(t).length+extra.length,done=of(t).filter(l=>state.done.includes(l.id)).length+extra.filter(x=>state.fieldDone.includes(x.r)).length
 if(t==='SQL'){n+=sqlTasks.length;done+=state.sqlRead.length}
 if(t==='Snowflake'){n+=sfTotal+sfLessons.length;done+=state.snowRead.length+state.sfRead.length}
 if(t==='Databricks'){n+=dbTotal;done+=state.brickRead.length}
 return {n,done,p:Math.round(100*done/n)}
}
function pageMeta(r){if(aiIndex[r])return aiMeta(aiIndex[r],arguments.length>1&&arguments[1]?.done?arguments[1]:state);if(Object.hasOwn(units,r))return moduleMeta(units[r],arguments.length>1&&arguments[1]?.done?arguments[1]:state);
 if(typeof r!=='string')return null
 let [part,a,b]=r.split('/'),i=Number(a),j=Number(b)
 if(!/^[A-Za-z]+\/(?:[A-Za-z]+\/)?\d{1,3}(?:\/(?:\d{1,2}|lab))?$/.test(r))return null
 let book=part==='brick'?dbBookData:part==='snow'?sfBookData:null
 if(book&&book[i]?.sections[j]){
 let t=part==='snow'?'Snowflake':'Databricks',set=state[part+'Read'],s=book[i].sections
 return {r:part+'/'+i+'/'+j,t,title:s[j][0],context:(part==='brick'?dbNames:sfNames)[i],pos:j+1,total:s.length,done:set.includes(i+'/'+j),next:j+1<s.length?part+'/'+i+'/'+(j+1):i+1<book.length?part+'/'+(i+1)+'/0':null}
 }
 if(part==='sql'&&sqlTasks[i])return {r:'sql/'+i,t:'SQL',title:sqlTasks[i][0],context:sqlModules[Math.floor(i/3)][0],pos:i+1,total:sqlTasks.length,done:state.sqlRead.includes(i)&&state.sqlPassed.includes(i),next:sqlTasks[i+1]?'sql/'+(i+1):null}
 if(part==='sf'&&sfLessons[i])return {r:'sf/'+i,t:'Snowflake',title:sfLessons[i][0],context:'Quick revision',pos:i+1,total:sfLessons.length,done:sfDone(i),next:sfLessons[i+1]?'sf/'+(i+1):null}
 if(part==='chapter'){
 let c=syllabi.find(x=>chapterURL(x)===r)
 if(c)return {r,t:c.t,title:c.title,context:'Chapter introduction',pos:1,total:c.ids.length+1,done:chapterDone(c)>0,next:c.ids[0]}
 }
 let l=get(r)

 if(l){let ls=of(l.t),k=ls.findIndex(x=>x.id===r);return {r,t:l.t,title:l.a[0],context:sectionOf(r).title,pos:k+1,total:ls.length,done:state.done.includes(r),next:ls[k+1]?.id}}
 return null
}
function continueAt(){
 let r=state.readerLast||state.last||(state.brickLast?'brick/'+state.brickLast:state.snowLast?'snow/'+state.snowLast:null)
 if(!r&&state.sqlRead.length)r='sql/'+Math.max(0,sqlNext())
 let m=pageMeta(r)
 if(!m)return null
 const start=m
 while(m.done&&m.next)m=pageMeta(m.next)
 if(m.done){
 let first=aiIndex[start.r]?aiList.find(x=>!courseDone(x))?.r:units[start.r]?curricula[start.t].list.find(x=>!uDone(x))?.r:start.r.startsWith('brick/')?dbStart():start.r.startsWith('snow/')?sfStart():start.r.startsWith('sql/')?'sql/'+Math.max(0,sqlNext()):start.r.startsWith('sf/')?'sf/'+Math.max(0,sfLessons.findIndex((_,i)=>!sfDone(i))):of(start.t).find(l=>!state.done.includes(l.id))?.id
 let candidate=pageMeta(first)
 return candidate&&!candidate.done?candidate:start
 }
 return m
}
function rememberReading(m){
 if(!m||state.readerLast===m.r)return
 state.readerLast=m.r
 state.recentPages=[m.r,...state.recentPages.filter(x=>x!==m.r)].slice(0,10)
 save()
}
function workspaceChrome(){
 let route=wsRoute(),part=route.split('/')[0],m=pageMeta(route),r=m?.t||part
 if(part==='dbdocs')r='Databricks'
 if(part==='sfdocs')r='Snowflake'
 if(['cards','case'].includes(part))r='review'
 if(part==='test')r='readiness';if(part==='revise')r='planner'
 const nav=(id,name,icon)=>'<a title="'+name+'" href="#'+id+'" '+(id===r?'aria-current="page" class="active"':'')+'>'+(config[id]?logo(id):I(icon))+'<span>'+name+'</span></a>'
 document.body.classList.toggle('dark',!!state.dark)
 document.body.classList.toggle('compact',!!state.narrow)
 document.body.classList.toggle('reading',!!m)
 document.body.classList.toggle('concentrate',!!(m||part==='senior'&&route.includes('/'))&&!!state.focusMode)
 warn()
 $('aside').innerHTML='<a class="brand" href="#home" aria-label="DataPrep home">'+I('layers')+'<span>DataPrep</span></a><nav aria-label="Study navigation">'+nav('home','Dashboard','layout-dashboard')+nav('paths','Learning paths','library-big')+nav('Agentic','Agentic AI','brain')+nav('senior','Senior data engineer','layers')+nav('planner','Interview planner','calendar-days')+nav('readiness','Interview readiness','target')+nav('progress','My progress','chart-no-axes-combined')+(account.enabled?nav('account','My account','bookmark'):'')+nav('notebook','My notebook','book-open')+nav('saved','Bookmarks','bookmark')+'<small>Practice</small>'+nav('review','Practice & review','brain')+nav('lab','Coding lab','code-xml')+nav('incidents','Production Incident Simulator','target')+nav('mock','Mock interview','messages-square')+'<small>Topics</small>'+paths.filter(t=>t!=='Agentic').map(t=>nav(t,displayName(t))).join('')+'<small>Resources</small>'+nav('coverage','Coverage guide','map')+nav('guide','Job guide','book-open')+'</nav>'
 $('header').innerHTML='<div class="row toolsLeft"><button class="mobile" aria-label="Menu" onclick="drawer()">'+I('menu')+'</button><button class="desktopToggle" title="Toggle sidebar" aria-label="Toggle sidebar" onclick="state.narrow=!state.narrow;save();chromeUI()">'+I(state.narrow?'panel-left-open':'panel-left-close')+'</button><button class="search" onclick="search()" aria-label="Search lessons">'+I('search')+'<span>Search topics, lessons, questions</span><kbd>Ctrl K</kbd></button></div><div class="actions">'+(account.enabled?'<a id="cloudBadge" title="My account" href="#account">'+esc(account.status)+'</a>':'')+'<a href="#progress" title="Current study streak" class="streakPill">'+I('flame')+streak()+' day'+(streak()===1?'':'s')+'</a><button title="Toggle theme" aria-label="Toggle theme" onclick="theme()">'+I(state.dark?'sun':'moon')+'</button><a href="#saved" title="Bookmarks" aria-label="Bookmarks">'+I('bookmark')+'</a><a href="#progress" class="userMark" title="My progress" aria-label="My progress">'+I('graduation-cap')+'</a></div>'
}
function homeBoard(){
 let m=continueAt(),to=m?.r||'sql/0',idx=dailyIndex(),events=today(),cards=due()
 const totals=paths.map(pathStats),finished=totals.reduce((x,y)=>x+y.done,0),all=totals.reduce((x,y)=>x+y.n,0)
 const tasks=[
 [to,'Study a section',m?displayName(m.t)+' · '+m.title:'SQL · '+sqlTasks[0][0],'book-open',events.some(x=>/^(learn|sfread|snow|brick|field|ai|sql)\//.test(x))],
 ['case/'+idx,'Daily challenge',cases[idx][1],'target',events.includes('case/'+idx)],
 ['review','Review flashcards',cards.length?cards.length+' due for review':'Practice interview questions','brain',events.some(x=>x.startsWith('review/'))]
 ]
 let date=new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})
 return '<div class="studyHome"><div class="boardTitle spread"><h1>Study dashboard</h1><span class="row">'+I('calendar-days')+date+'</span></div><div class="boardHero"><section class="peak"><div class="peakText"><small>'+(m?esc(displayName(m.t))+' &nbsp; / &nbsp; '+m.pos+' of '+m.total:'LEARNING PATH')+'</small><h2>'+(m?esc(m.title):'Data Engineering<br>Interview Prep')+'</h2><p>'+(m?esc(m.context):finished+' of '+all+' sections completed')+'</p>'+btn(to,m?'Continue learning':'Start learning','play')+'</div></section>'+checkPanel()+'</div>'+(state.plans.length?planBanner():'')+'<div class="section spread"><h2>Today’s plan</h2><span class="dayDone">'+tasks.filter(x=>x[4]).length+' of 3 complete</span></div><div class="boardTasks">'+tasks.map(([r,t,caption,icon,done])=>'<a class="'+(done?'achieved':'')+'" href="#'+r+'"><i>'+I(icon)+'</i><span><strong>'+t+'</strong><small>'+esc(caption)+'</small></span><em aria-label="'+(done?'Completed':'To do')+'">'+(done?I('check'):'')+'</em></a>').join('')+'</div><section id="pathShelf">'+shelf()+'</section>'+(!state.plans.length?planBanner():'')+'</div>'
}
function shelf(){
 let filtered=paths.filter(t=>(!activeLane||activeLane===laneFor(t))&&(!onlyStarted||pathStats(t).done||state.recentPages.some(r=>pageMeta(r)?.t===t)))
 let full=wsRoute()==='paths'
 return '<div class="section spread"><'+(full?'h1':'h2')+'>Learning paths</'+(full?'h1':'h2')+'><div class="viewSwitch">'+['grid','list'].map(v=>'<button aria-label="'+v+' view" aria-pressed="'+(state.view===v)+'" onclick="shelfChange(\''+v+'\')">'+I(v==='grid'?'grid-2x2':'list')+'</button>').join('')+'</div></div><div class="laneBar">'+lanes.map((n,i)=>'<button aria-pressed="'+(activeLane===i)+'" onclick="shelfChange('+i+')">'+n+'</button>').join('')+'<button aria-pressed="'+onlyStarted+'" onclick="shelfChange(\'begun\')">In progress</button></div><div class="topicShelf '+state.view+'">'+filtered.map(t=>{
 let {n,done,p}=pathStats(t)
 return '<a href="#'+t+'" class="topicTile"><div class="tileTop">'+logo(t,true)+'<div><strong>'+displayName(t)+'</strong><small>'+n+' sections</small></div></div><p>'+libraryInfo[t]+'</p><div class="tileProgress"><div class="track"><i style="width:'+p+'%"></i></div><small>'+p+'%</small></div></a>'
 }).join('')+'</div>'+(!filtered.length?'<p class="shelfEmpty">No paths match these filters. <button class="accent" onclick="shelfChange(0)">Show all paths</button></p>':'')
}
function shelfChange(v){
 if(typeof v==='number'){activeLane=v;onlyStarted=false}
 else if(v==='begun')onlyStarted=!onlyStarted
 else{state.view=v;save()}
 $('#pathShelf').innerHTML=shelf()
}
function pageList(ids){
 return ids.map(r=>{let m=pageMeta(r);return m?'<div class="box lesson">'+logo(m.t)+btn(r,esc(displayName(m.t)+' · '+m.title),'','plain')+pageFlag(r)+'</div>':''}).join('')
}
function pageFlag(r){
 let saved=state.bookPins.includes(r)
 return '<button aria-label="'+(saved?'Remove bookmark':'Save section')+'" aria-pressed="'+saved+'" title="'+(saved?'Remove bookmark':'Save section')+'" class="pagePin" onclick="pinPage(\''+r+'\',this)">'+I(saved?'bookmark-check':'bookmark')+'</button>'
}
function pinPage(r,b){
 if(state.bookPins.includes(r))state.bookPins=state.bookPins.filter(v=>v!==r)
 else state.bookPins.push(r)
 save()
 if(wsRoute()==='saved')render(false)
 else b.outerHTML=pageFlag(r)
}
function readerTools(m){
 const pinned=get(m.r)?'':pageFlag(m.r)
 return '<div class="rt"><div class="rtIn"><a href="#'+m.t+'">'+logo(m.t)+'<span>'+displayName(m.t)+'</span></a><div class="rtSettings"><button title="Smaller text" aria-label="Smaller text" onclick="setReading(-1)">'+I('minus')+'</button><output id="rtSize">'+state.readSize+'%</output><button title="Larger text" aria-label="Larger text" onclick="setReading(1)">'+I('plus')+'</button>'+pinned+'<button class="focusBtn" onclick="setReading(0)">'+I(state.focusMode?'shrink':'expand')+'<span>'+(state.focusMode?'Exit focus':'Focus')+'</span></button></div></div><div id="readLine"></div></div>'
}
function setReading(by){
 if(by)state.readSize=Math.max(90,Math.min(140,state.readSize+10*by))
 else state.focusMode=!state.focusMode
 save();chromeUI()
 $('.rt').outerHTML=readerTools(pageMeta(wsRoute()))
 paintReading()
}
function paintReading(){
 document.body.style?.setProperty('--reading-size',state.readSize/100+'rem')
 let bar=$('#readLine')
 if(bar?.style){let height=document.documentElement.scrollHeight-innerHeight;bar.style.width=(height>0?Math.min(100,100*scrollY/height):100)+'%'}
}
function workRoute(r){if(r==='account')return account.page();if(r.split('/')[0]==='notebook')return notebook(r.split('/')[1]);if(r==='senior'||/^senior\/\d+$/.test(r))return seniorPage(+r.split('/')[1]);if(r.split('/')[0]==='readiness')return readinessBoard(r.split('/')[1]);if(/^test\/\d+$/.test(r))return testPage(+r.split('/')[1]);if(r==='Agentic')return courseHome(r);if(aiIndex[r])return aiReader(r);if(Object.hasOwn(units,r))return moduleReader(r);if(r.startsWith("field/"))return fieldReader(r);if(r.startsWith('oral/'))return assess(r);if(r.split('/')[0]==='incidents')return simulator(r);
 if(r==='paths')return '<section id="pathShelf" class="allPaths">'+shelf()+'</section><details class="catalogOld"><summary>Browse the original chapter library</summary><section id="library">'+library()+'</section></details>'
 if(r==='saved')return back+'<h1>Bookmarks</h1>'+(pageList(state.bookPins)+rows(lessons.filter(l=>state.saved.includes(l.id)),true)||'<p>Save a section with the bookmark icon in its reader.</p>')
 return null
}
function restoreWorkspace(v,s){s.aiDone=aiList.filter(x=>Array.isArray(v.aiDone)&&v.aiDone.includes(x.r)).map(x=>x.r);s.unitNotes={};for(let x of [...fieldIndex,...aiList])if(typeof v.unitNotes?.[x.r]==="string")s.unitNotes[x.r]=v.unitNotes[x.r].slice(0,3000);s.fieldDone=fieldIndex.filter(x=>Array.isArray(v.fieldDone)&&v.fieldDone.includes(x.r)).map(x=>x.r);
 s.readerLast=pageMeta(v.readerLast,s)?.r
 for(let k of ['recentPages','bookPins'])s[k]=[...new Set((Array.isArray(v[k])?v[k]:[]).filter(r=>pageMeta(r,s)?.r===r&&typeof r==='string'))]
 s.narrow=!!v.narrow;s.focusMode=!!v.focusMode;s.readSize=[90,100,110,120,130,140].includes(v.readSize)?v.readSize:100
}
addEventListener('scroll',()=>{if(document.body.classList.contains('reading'))paintReading()},{passive:true})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&state.focusMode&&pageMeta(wsRoute())&&!$('dialog').open)setReading(0)})

function quickFind(q){
 const recent=state.recentPages.map(pageMeta).filter(Boolean).slice(0,4)
 const history=!q&&recent.length?'<h3>Recently opened</h3>'+recent.map(m=>btn(m.r,esc(displayName(m.t)+' · '+m.title),'','plain')).join(''):''
 const matches=paths.filter(t=>displayName(t).toLowerCase().includes(q)).sort((a,b)=>Number(b.toLowerCase()===q)-Number(a.toLowerCase()===q))
 return history+(matches.length?'<h3>Learning paths</h3>'+matches.map(t=>btn(t,displayName(t),'','accent')).join('')+'<h3>Lessons</h3>':'')
}
