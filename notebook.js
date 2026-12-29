function notebookRoute(r){
 return /^senior\/(?:[0-9]|1[01])$/.test(r)||planningLibrary().has(r)||syllabi.some(c=>chapterURL(c)===r)
}
function sheetTitle(r){
 if(r.startsWith('chapter/'))return pageMeta(r).title
 return r.startsWith('senior/')?seniorCases[+r.split('/')[1]][1]:planLabel(studyItem(r).t)+' · '+studyItem(r).a[0]
}
function lessonKey(r){
 let [t,...rest]=r.split('/'),k=rest.join('/')
 if(get(r))return ['notes',r]
 if(t==='senior'||t==='chapter')return ['memos',r]
 if(t==='brick'||t==='snow'||t==='sf')return [t+'Notes',k]
 return ['unitNotes',r]
}
function memo(r){
 let [bucket,k]=lessonKey(r)
 return state[bucket]?.[k]||''
}
function writeMemo(r,v){
 let [bucket,k]=lessonKey(r)
 state[bucket]??={}
 state[bucket][k]=v
 let selector=bucket==='notes'?'textarea#note':bucket==='unitNotes'?'textarea[oninput*="unitNote"]':'textarea[oninput*="'+bucket+'"]'
 let original=$(selector)
 if(original&&original.value!==v)original.value=v
 save()
}
function journalTools(r){
 return '<details class="box jot" id="studyJot"><summary>Notes & highlights · '+(state.clips?.[r]?.length||0)+' saved</summary><textarea maxlength="3000" aria-label="Personal lesson notes" placeholder="What would you say in an interview?" oninput="writeMemo(\''+r+'\',this.value)">'+esc(memo(r))+'</textarea><p>Select text in this lesson and use Highlight to save it as a recall card.</p>'+btn('notebook','Open notebook','','accent')+' · '+btn('notebook/cards','Review cards','','accent')+'</details>'
}
function journalMount(r){
 if(!document.createElement||!notebookRoute(r))return
 let root=$('main'),h=root?.querySelector('h1')
 if(!h)return
 h.insertAdjacentHTML('afterend',journalTools(r))
 root.querySelectorAll('textarea:not(.jot textarea)').forEach(el=>{
 let input=el.getAttribute('oninput')||''
 if(/storeNote|unitNote|brickNotes|sfNotes|snowNotes/.test(input))el.addEventListener('input',()=>{$('#studyJot textarea').value=el.value})
 })
 let trigger=document.createElement('button')
 trigger.id='clipSelection';trigger.className='btn primary';trigger.textContent='Highlight';trigger.hidden=true
 trigger.onpointerdown=e=>e.preventDefault()
 trigger.onclick=storeHighlight
 root.append(trigger);paintHighlights(r)
}
let currentClip
document.addEventListener('selectionchange',()=>{
 let b=$('#clipSelection')
 if(!b)return
 let s=window.getSelection(),quote=s?.toString().trim()
 b.hidden=true;currentClip=null
 if(!quote||!s.rangeCount||!s.anchorNode||!s.focusNode)return
 let root=$('main'),a=s.anchorNode.parentElement,z=s.focusNode.parentElement
 if(!a||!z||!root.contains(a)||!root.contains(z)||a.closest('textarea,input,button,select,.jot,nav')||z.closest('textarea,input,button,select,.jot,nav'))return
 b.hidden=false;b.textContent=quote.length>1500?'Select up to 1,500 characters':'Highlight'
 if(quote.length<=1500)currentClip={r:wsRoute(),quote}
})
function storeHighlight(){
 if(!currentClip||currentClip.r!==wsRoute())return
 let {r,quote}=currentClip
 state.clips??={};let list=state.clips[r]??=[]
 if(!list.some(x=>x.quote===quote))list.push({quote,created:day(),due:day(),level:0})
 record('highlight/'+r)
 window.getSelection().removeAllRanges()
 $('#clipSelection').hidden=true
 $('#studyJot summary').textContent='Notes & highlights · '+list.length+' saved'
 paintHighlights(r)
}
function paintHighlights(r){
 if(!window.CSS?.highlights||!window.Highlight)return
 let ranges=[],nodes=[],text='',walk=document.createTreeWalker($('main'),NodeFilter.SHOW_TEXT)
 while(walk.nextNode()){
 let n=walk.currentNode
 if(n.parentElement.closest('textarea,button,nav,select,.jot,script,style'))continue
 nodes.push({n,start:text.length});text+=n.data
 }
 for(let x of state.clips?.[r]||[]){
 let pos=text.indexOf(x.quote)
 if(pos<0)continue
 let end=pos+x.quote.length,first=nodes.find(v=>v.start+v.n.length>pos),last=nodes.find(v=>v.start+v.n.length>=end)
 if(!first||!last)continue
 let range=new Range();range.setStart(first.n,pos-first.start);range.setEnd(last.n,end-last.start);ranges.push(range)
 }
 CSS.highlights.set('prep',new Highlight(...ranges))
}
function allClips(){
 return Object.entries(state.clips||{}).flatMap(([r,xs])=>xs.map((x,i)=>({x,r,i})))
}
function removeClip(r,i){
 if(!confirm('Remove this highlight and its recall card?'))return
 state.clips[r].splice(i,1);save();render(false)
}
function rateClip(r,i,known){
 let x=state.clips[r][i]
 x.level=known?Math.min(4,x.level+1):0
 x.due=day([1,1,3,7,14][x.level])
 record('recall/'+r+'/'+i);render(false)
}
function clipCards(){
 let cards=allClips().sort((a,b)=>a.x.due.localeCompare(b.x.due)),due=cards.filter(v=>v.x.due<=day())
 if(!due.length)return '<p>'+(cards.length?'Next review · '+pretty(cards[0].x.due):'Highlight a passage in any lesson to create a card.')+'</p>'+btn('review','Practice the lesson flashcards')
 let {x,r,i}=due[0],words=x.quote.split(/\s+/),start=Math.floor(words.length/3),end=Math.max(start+1,Math.ceil(words.length*.72))
 let prompt=words.slice(0,start).join(' ')+' _____ '+words.slice(end).join(' ')
 return '<section class="box"><small>'+due.length+' DUE · '+esc(sheetTitle(r))+'</small><h2>Recall the missing passage</h2><p>'+esc(prompt)+'</p><details><summary>Reveal original</summary><p>'+esc(x.quote)+'</p><button class="btn" onclick="rateClip(\''+r+'\','+i+',false)">Again tomorrow</button> <button class="btn primary" onclick="rateClip(\''+r+'\','+i+',true)">Remembered</button></details></section>'
}
function heatCalendar(){
 let tiles='',active=0
 for(let i=-363;i<=0;i++){
 let d=day(i),n=state.days[d]?.length||0
 if(n)active++
 tiles+='<button aria-label="'+d+' · '+n+' recorded actions" title="'+d+' · '+n+' actions" data-intensity="'+Math.min(4,n)+'" onclick="showHeat(\''+d+'\')"></button>'
 }
 return '<section class="box"><strong>'+active+' active days · Last 52 weeks</strong><div class="heatScroll"><div class="yearHeat">'+tiles+'</div></div><small id="heatLabel" aria-live="polite">Oldest to newest · Darker squares indicate more recorded activities. Select a day for details.</small></section>'
}
function showHeat(d){
 let xs=state.days[d]||[]
 $('#heatLabel').textContent=d+' · '+xs.length+' recorded actions · '+([...new Set(xs.map(x=>x.split('/')[0]))].join(', ')||'Rest day')
}
function mistakes(){
 let items=new Map()
 let add=(k,r,title,ok)=>items.set(k,{r,title,ok})
 for(let [key,x] of Object.entries(state.evidence||{})){
 if(!x.missed)continue
 let [k,n]=key.split('/'),i=+n
 if(k==='q'&&testBank()[i])add(key,'test/'+i,testBank()[i][1],x.ok)
 if(k==='senior'&&seniorCases[i])add(key,key,seniorCases[i][1],x.ok)
 if(k==='case'&&cases[i])add(key,key,cases[i][1],x.ok)
 if(k==='lab'&&problems[i])add(key,key,problems[i][0],x.ok)
 if(k==='sql'&&sqlTasks[i])add(key,key,sqlTasks[i][0],x.ok)
 if(k==='review'&&get(key.slice(7)))add(key,key.slice(7),sheetTitle(key.slice(7)),x.ok)
 if(k==='incident'&&drills[i])add(key,'incidents/'+drills[i].t+'/'+i,drills[i].signal,x.ok)
 }
 for(let [i,x] of Object.entries(simScores()))if(x===-1&&drills[i])add('incident/'+i,'incidents/'+drills[i].t+'/'+i,drills[i].signal,false)
 for(let p of state.plans)for(let [id,x] of Object.entries(oralMarks(p)))if(x<2&&studyItem(id))add('oral/'+id,id,sheetTitle(id),false)
 return [...items.values()].sort((a,b)=>Number(a.ok)-Number(b.ok))
}
function notebookRows(q=''){
 let rows=[],match=text=>text.toLowerCase().includes(q.trim().toLowerCase())
 for(let r of [...planningLibrary().keys(),...syllabi.map(chapterURL),...seniorCases.map((_,i)=>'senior/'+i)]){
 let note=memo(r),draft=r.startsWith('senior/')?state.seniorDrafts?.[r.split('/')[1]]:'',clips=state.clips?.[r]||[]
 if(!note.trim()&&!draft&&!clips.length)continue
 let title=sheetTitle(r)
 if(!match([title,note,draft,...clips.map(x=>x.quote)].join(' ')))continue
 rows.push('<section class="box">'+btn(r,esc(title)+' →','','accent')+(note?'<p class="memoText">'+esc(note)+'</p>':'')+(draft?'<details><summary>Workshop draft</summary><p class="memoText">'+esc(draft)+'</p></details>':'')+clips.map((x,i)=>'<blockquote>'+esc(x.quote)+'<br><button class="plain" onclick="removeClip(\''+r+'\','+i+')">Remove highlight</button></blockquote>').join('')+'</section>')
 }
 return rows.join('')||'<p>No matching notes yet. Open a lesson and expand Notes & highlights to get started.</p>'
}
function notebook(tab='notes'){
 let lost=mistakes()
 let body=tab==='cards'?clipCards():tab==='mistakes'?('<p>Incorrect answers, failed output checks and self-rated misses. Retry an item to update its status.</p>'+lost.map(x=>btn(x.r,'<small>'+(x.ok?'✓ Corrected':'Retry')+'</small><br>'+esc(x.title),'','box questionRow')).join('')||'')+(lost.length?'':'<p>No recorded mistakes yet.</p>'):tab==='backup'?syncPanel():heatCalendar()+'<input type="search" aria-label="Search my notes" placeholder="Search notes, highlights and drafts" oninput="document.getElementById(\'memoRows\').innerHTML=notebookRows(this.value)"><div id="memoRows">'+notebookRows()+'</div>'
 return '<div class="read notebook"><h1>My notebook</h1><div class="row wrap">'+[['notes','Notes & highlights'],['cards','Recall cards · '+allClips().filter(x=>x.x.due<=day()).length],['mistakes','Mistakes · '+lost.filter(x=>!x.ok).length],['backup','Backup & offline']].map(([k,t])=>btn('notebook/'+k,t,'',k===tab?'btn primary':'btn')).join('')+'</div>'+body+'</div>'
}
function syncPanel(){
 return '<section class="box"><h2>Keep a copy</h2><p>Online profiles sync through your account. For offline transfers, download a snapshot and restore it on the destination. Restoring replaces current study data. Snapshots include your notes, job descriptions and drafts. Keep them private.</p><div class="row wrap"><button class="btn primary" onclick="backup()">Download backup</button><label class="btn">Restore backup<input type="file" accept=".json" hidden onchange="restore(this)"></label></div><p id="restoreStatus" role="status"></p></section><section class="box"><h2>Offline study</h2><p>Download a standalone copy of the course for a trusted computer. Open the HTML file in your browser without a connection. It includes the lessons and practice questions. External references need internet. Browser file permissions may prevent coding labs from running.</p><p>The file starts with separate progress. Transfer it with a backup before and after offline use. The download contains course content only.</p><button class="btn primary" onclick="offlineCopy(this)">Download offline course</button><p id="packStatus" role="status"></p></section>'
}
function restoreNotebook(v,s,valid){
 s.clips={};s.memos={}
 for(let [r,items] of Object.entries(v.clips||{})){
 if(!notebookRoute(r)||!Array.isArray(items))throw Error()
 s.clips[r]=items.map(x=>{
 if(typeof x.quote!=='string'||x.quote.length>1500||!valid(x.due)||!valid(x.created)||![0,1,2,3,4].includes(x.level))throw Error()
 return {quote:x.quote,due:x.due,created:x.created,level:x.level}
 })
 }
 for(let [r,vv] of Object.entries(v.memos||{}))if(notebookRoute(r)&&typeof vv==='string')s.memos[r]=vv.slice(0,3000)
 for(let [r,vv] of Object.entries(v.unitNotes||{}))if(/^sql\/\d+$/.test(r)&&studyItem(r)&&typeof vv==='string')s.unitNotes[r]=vv.slice(0,3000)
 if(v.simHistory){
 s.simHistory={}
 for(let [i,x] of Object.entries(v.simHistory))if(/^\d+$/.test(i)&&drills[i]&&[1,-1].includes(x))s.simHistory[i]=x
 }
 if(v.oralHistory){
 s.oralHistory={}
 for(let p of s.plans){
 let scores=s.oralHistory[p.id]={}
 for(let [r,x] of Object.entries(v.oralHistory[p.id]||{}))if(studyItem(r)&&[0,1,2].includes(x))scores[r]=x
 }
 }
}
function studySnapshot(){
 return {...state,simHistory:simScores(),oralHistory:Object.fromEntries(state.plans.map(p=>[p.id,oralMarks(p)]))}
}
window.addEventListener('storage',event=>{
 if(account.enabled||event.key!==key||!event.newValue)return
 try{
 let fresh=JSON.parse(event.newValue)
 if(!fresh.days||!fresh.plans)return
 Object.assign(state,defaults(),fresh)
 if(!/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)&&/^(readiness|notebook|progress|saved|home|planner)(\/|$)/.test(wsRoute()))render(false)
 }catch{}
})
async function offlineCopy(b){
 let out=$('#packStatus')
 if(location.protocol==='file:'){out.textContent='This is already the offline edition.';return}
 b.disabled=true;out.textContent='Preparing the offline course…'
 try{
 let files={},assets=offlineAssets
 for(let i=0;i<assets.length;i+=6){
 await Promise.all(assets.slice(i,i+6).map(async f=>{
 let res=await fetch(f)
 if(!res.ok||res.headers.get('content-type')?.includes('text/html'))throw Error(f)
 let payload=await res.blob();files[f]=await new Promise((resolve,reject)=>{let reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.onerror=reject;reader.readAsDataURL(payload)})
 }))
 out.textContent='Saved '+Object.keys(files).length+' of '+assets.length+' course files'
 }
 let shell=offlineShell
 if(!shell.includes('src="app.js"'))throw Error('index')
 let url=URL.createObjectURL(new Blob([packOffline(shell,files)],{type:'text/html;charset=utf-8'}))
 let a=document.createElement('a');a.href=url;a.download='DataPrep-offline.html';a.click()
 setTimeout(()=>URL.revokeObjectURL(url),30000);out.textContent='Course prepared. Open DataPrep-offline.html from your downloads.'
 }catch(e){out.textContent='Download incomplete. Reconnect and retry. '+e.message}finally{b.disabled=false}
}
function packOffline(shell,files){
 let decode=f=>new TextDecoder().decode(Uint8Array.from(atob(files[f]),x=>x.charCodeAt(0)))
 let imgs={}
 for(let f of Object.keys(files))if(/\.(png|webp|svg|woff2)$/.test(f))imgs[f]='data:'+(f.endsWith('woff2')?'font/woff2':f.endsWith('svg')?'image/svg+xml':'image/'+f.split('.').pop())+';base64,'+files[f]
 let worker={}
 for(let f of ['runner.js','sqlWorker.js','skulpt.min.js','skulpt-stdlib.js','sql-asm.js','sqlDrills.js'])worker[f]=files[f]
 let boot='('+offlineBoot.toString()+')('+JSON.stringify(imgs)+','+JSON.stringify(worker)+')'
 return shell.replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,f)=>'<style>'+decode(f).replace(/url\\?\(["\x27]?([^"\x27)]+)["\x27]?\)/g,(x,file)=>imgs[file]?'url('+imgs[file]+')':x)+'</style>').replace('<body>','<body><script>'+boot+'</script>').replace(/<script src="([^"]+)"><\/script>/g,(_,f)=>'<script>'+decode(f).replace(/<\/script/gi,'<\\/script')+'\n</script>')
}
function offlineBoot(imgs,worker){
 let urls={}
 for(let [k,v] of Object.entries(worker)){
 let raw=Uint8Array.from(atob(v),c=>c.charCodeAt(0))
 urls[k]=URL.createObjectURL(new Blob([raw],{type:'text/javascript'}))
 }
 for(let k of ['runner.js','sqlWorker.js']){
 let source=new TextDecoder().decode(Uint8Array.from(atob(worker[k]),c=>c.charCodeAt(0)))
 for(let [file,url] of Object.entries(urls))source=source.split("'"+file+"'").join("'"+url+"'")
 urls[k]=URL.createObjectURL(new Blob([source],{type:'text/javascript'}))
 }
 let NativeWorker=window.Worker
 window.Worker=class extends NativeWorker{constructor(url,...args){super(urls[url]||url,...args)}}
 let fix=()=>document.querySelectorAll('img[src]:not([src^="data:"])').forEach(el=>{let u=imgs[el.getAttribute('src')];if(u)el.src=u})
 new MutationObserver(fix).observe(document.body,{subtree:true,childList:true})
}


const offlineAssets=["account.css","account.js","meditation.css","meditation.js","adaptive.js","aiBooks.js","app.js","architecture.js","art.js","base.js","cases.js","chapters.js","coding.js","coreSQL.js","courses.css","dbCourse.js","dbData.js","dbpic0.webp","dbpic1.webp","dbpic10.png","dbpic11.png","dbpic12.png","dbpic2.webp","dbpic3.webp","dbpic4.webp","dbpic6.webp","dbpic8.webp","dbpic9.webp","field.js","full.js","icons.js","illustrations.js","incidents.js","inter.woff2","lab.js","learning.js","lesson.js","library.css","medium0.webp","medium1.webp","medium10.png","medium11.webp","medium13.png","medium14.webp","medium2.webp","medium3.webp","medium4.webp","medium5.webp","medium6.webp","medium7.webp","medium8.webp","medium9.webp","modelling.js","modules.js","notebook.js","oral.js","phase-icons.js","planner.js","planningLibrary.js","projects.js","pythonCases.js","pythonResults.js","readiness.js","relSQL.js","runner.js","scale.js","senior.js","sfBookData.js","sfCore.js","sfCourse.css","sfCourse.js","sfdata.js","sfdev.js","sfops.js","sfReader.css","sfReader.js","sfSources.js","skulpt-stdlib.js","skulpt.min.js","specialSQL.js","sql-asm.js","sqlCourse.css","sqlCourse.js","sqlDrills.js","sqlWorker.js","storiesBase.js","storiesScale.js","storiesWarehouse.js","study.css","study.js","style.css","summit.svg","systems.js","warehouse.js","windowsSQL.js","workspace.css","workspace.js"]

const offlineShell="<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"><title>DataPrep · Data Engineering Interviews</title><link rel=\"stylesheet\" href=\"style.css\"><link rel=\"stylesheet\" href=\"study.css\"><link rel=\"stylesheet\" href=\"courses.css\"><link rel=\"stylesheet\" href=\"library.css\"><link rel=\"stylesheet\" href=\"sqlCourse.css\"><link rel=\"stylesheet\" href=\"sfCourse.css\"><link rel=\"stylesheet\" href=\"sfReader.css\"><link rel=\"stylesheet\" href=\"workspace.css\"><link rel=\"stylesheet\" href=\"meditation.css\"><link rel=\"stylesheet\" href=\"account.css\"></head>\r\n<body><section id=\"accountGate\" hidden aria-label=\"DataPrep sign in\"><p>Opening DataPrep…</p></section><section id=\"dailyPractice\" aria-labelledby=\"med-title\" hidden>\n <div class=\"sky\"></div>\n <svg class=\"horizon\" viewBox=\"0 0 1440 400\" preserveAspectRatio=\"none\" aria-hidden=\"true\">\n <path fill=\"#473e63\" opacity=\".68\" d=\"M0 100L115 66 210 125 299 108 402 157 508 170 600 218 708 235 821 209 960 144 1031 147 1160 66 1235 93 1340 35 1440 71V400H0Z\"/>\n <path fill=\"#2a3657\" d=\"M0 45Q140 130 210 144T448 254L630 286 847 280Q1060 183 1101 203T1283 131L1440 66V400H0Z\"/>\n <path fill=\"#182842\" d=\"M0 166Q184 209 302 285T612 324Q1044 275 1224 246L1440 151V400H0Z\"/>\n <path fill=\"#101f37\" d=\"M0 260Q335 355 661 346T1147 312L1440 282V400H0Z\"/>\n </svg>\n <div class=\"medWrap\">\n <span class=\"medLabel\">DATAPREP · DAILY MEDITATION</span>\n <h1 id=\"med-title\" tabindex=\"-1\">A moment to settle</h1>\n <span id=\"med-date\"></span>\n <div class=\"dial\">\n <svg viewBox=\"0 0 100 100\" aria-hidden=\"true\"><circle cx=\"50\" cy=\"50\" r=\"49\" fill=\"none\" stroke=\"#ffffff48\" stroke-width=\".5\"/><circle id=\"med-arc\" cx=\"50\" cy=\"50\" r=\"49\" pathLength=\"100\" stroke-dasharray=\"100\" stroke-dashoffset=\"100\" stroke=\"#b6fff0\" stroke-linecap=\"round\" fill=\"none\" stroke-width=\"1.25\"/></svg>\n <span role=\"timer\" aria-label=\"Time remaining\" id=\"med-time\">10:00</span><span id=\"med-cue\">Breathe in</span>\n </div>\n <p id=\"med-guide\" aria-live=\"polite\"></p>\n <button type=\"button\" id=\"med-pause\">Pause</button>\n <small>10 minutes once a day · Study opens automatically<br>Switching tabs pauses the timer.</small>\n <small id=\"med-storage\" hidden>Browser storage is unavailable. Keep this page open to finish.</small>\n </div>\n</section>\r\n<aside></aside><button id=\"shade\" aria-label=\"Close navigation\" onclick=\"drawer()\"></button>\r\n<div id=\"page\"><header></header><div id=\"warning\" role=\"alert\" hidden>Browser storage is unavailable. Download a backup from My progress before closing this tab.</div><a id=\"cloudNotice\" hidden href=\"#account\"></a><main></main></div><dialog><input autofocus type=\"search\" placeholder=\"Search lessons and questions\" aria-label=\"Search lessons\" oninput=\"results(this.value)\"><section></section></dialog>\r\n<script src=\"icons.js\"></script><script src=\"art.js\"></script><script src=\"base.js\"></script><script src=\"warehouse.js\"></script><script src=\"scale.js\"></script><script src=\"lab.js\"></script><script src=\"coding.js\"></script><script src=\"cases.js\"></script><script src=\"account.js\"></script><script src=\"study.js\"></script><script src=\"modelling.js\"></script><script src=\"architecture.js\"></script><script src=\"storiesBase.js\"></script><script src=\"storiesWarehouse.js\"></script><script src=\"storiesScale.js\"></script><script src=\"planner.js\"></script><script src=\"illustrations.js\"></script><script src=\"systems.js\"></script><script src=\"lesson.js\"></script><script src=\"projects.js\"></script><script src=\"chapters.js\"></script><script src=\"coreSQL.js\"></script><script src=\"relSQL.js\"></script><script src=\"specialSQL.js\"></script><script src=\"windowsSQL.js\"></script><script src=\"sqlDrills.js\"></script><script src=\"sqlCourse.js\"></script><script src=\"sfSources.js\"></script><script src=\"sfdata.js\"></script><script src=\"sfops.js\"></script><script src=\"sfCore.js\"></script><script src=\"sfdev.js\"></script><script src=\"sfCourse.js\"></script><script src=\"sfBookData.js\"></script><script src=\"sfReader.js\"></script><script src=\"dbData.js\"></script><script src=\"dbCourse.js\"></script><script src=\"phase-icons.js\"></script><script src=\"incidents.js\"></script><script src=\"workspace.js\"></script><script src=\"oral.js\"></script><script src=\"field.js\"></script><script src=\"pythonResults.js\"></script><script src=\"pythonCases.js\"></script><script src=\"modules.js\"></script><script src=\"aiBooks.js\"></script><script src=\"learning.js\"></script><script src=\"planningLibrary.js\"></script><script src=\"adaptive.js\"></script><script src=\"readiness.js\"></script><script src=\"senior.js\"></script><script src=\"notebook.js\"></script><script src=\"meditation.js\"></script><script src=\"app.js\"></script></body></html>\r\n"
