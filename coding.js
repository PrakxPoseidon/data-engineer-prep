const second=[
['2 | 60\n4 | 100','Filter with >= to include 60 itself.'],
['Lee | 105\nBo | 60','Use GROUP BY with SUM. Exclude missing amounts before grouping.'],
['Bo | 2\nLee | 4\nZoe | 3','Start a new ranking for each customer. Or use MAX(id).'],
['1 | 5\n2 | 65\n3 | 65\n4 | 165','Combine SUM with OVER and ORDER BY. Keep the row with the missing price.'],
['10','Only add values that are not None.','amounts = [None, 12, 0, -2, None]'],
['8\n1\n3','Keep a set of values you have already printed.','ids = [8, 8, 1, 3, 8, 1]'],
['add 2\nview 1','Count in a dictionary first. Then loop over sorted keys.','events = ["view", "add", "add"]'],
['Asha 5\nLee 20','Start each new name with a total of zero.','orders = [("Lee", 30), ("Asha", 5), ("Lee", -10)]']]
const sqlSamples=['1 | Asha | 40\n2 | Ravi | 80\n3 | Asha | 60\n4 | Mira | NULL','1 | Lee | 5\n2 | Bo | 60\n3 | Zoe | NULL\n4 | Lee | 100']
function draft(i,v){state.drafts[i]=v;save()}
function lab(id){
 let i=problems[id]?+id:0
 let [title,q,expected,answer,input]=problems[i]
 return '<article class="read">'+back+'<h1>Coding lab</h1><p>Run your solution against two inputs. Your code saves on this browser.</p><select aria-label="Problem" onchange="location.hash=\'lab/\'+this.selectedIndex">'+problems.map(([name],n)=>'<option '+(n===i?'selected':'')+'>'+(state.solved.includes(n)?'✓ ':'')+(n<4?'SQL':'Python')+' · '+name+'</option>').join('')+'</select><h2>'+title+'</h2><p>'+q+'</p><pre>'+esc(input||'orders\nid | customer | amount\n'+sqlSamples[0])+'</pre><p>'+(input?'The variable above is already provided. Write only the processing steps.':'Use the orders table shown above.')+'</p><details><summary>Expected output</summary><pre>'+expected+'</pre></details><details><summary>Hint</summary><p>'+second[i][1]+'</p></details><textarea spellcheck="false" maxlength="20000" aria-label="Your code" oninput="draft('+i+',this.value)">'+esc(state.drafts[i]??(input?'':'SELECT * FROM orders;'))+'</textarea><div class="spread wrap"><button class="btn primary" onclick="run(this,'+i+')">'+I('play')+'Run code</button><span class="muted">'+(input?'Skulpt · Python 3 subset':'SQLite · Some PostgreSQL syntax differs')+'</span></div><pre hidden aria-live="polite" id="result"></pre><br><details><summary>Show one solution</summary><pre>'+esc(answer)+'</pre></details><br>'+btn('lab/'+((i+1)%problems.length),'Next problem','','btn')+'</article>'
}
function execute(sql,code,alt){
 return new Promise(resolve=>{
 let w=new Worker('runner.js'),timer=setTimeout(()=>end([false,'Stopped after 10 seconds.']),10000)
 function end(result){clearTimeout(timer);w.terminate();resolve(result)}
 w.onerror=e=>end([false,e.message||'Could not start. Open the hosted site.'])
 w.onmessage=e=>end(e.data)
 w.postMessage([sql,code,alt])
 })
}
async function run(b,i){
 const o=$('#result'),code=$('main textarea').value
 b.disabled=true;o.hidden=false;o.textContent='Running…'
 try{
 for(let n=0;n<2;n++){
 const input=n?second[i][2]:problems[i][4],expected=n?second[i][0]:problems[i][2]
 let [ok,value]=await execute(i<4,(input?input+'\n':'')+code,n)
 if(!ok||value!==expected){if(ok)evidence('lab/'+i,false);
 o.textContent='Test '+(n+1)+' of 2 · '+(ok?'Output differs':'Error')+'\n\nInput\n'+(input||sqlSamples[n])+'\n\nExpected\n'+expected+'\n\n'+(ok?'Your output':'Message')+'\n'+(value||'No output')
 return}
 o.textContent='Test '+(n+1)+' passed\n'+value
 }
 evidence('lab/'+i,true);if(!state.solved.includes(i))state.solved.push(i)
 record('lab/'+i);o.textContent='Both tests passed! Progress saved.\n\n'+problems[i][2]
 }catch(e){o.textContent=String(e)}finally{b.disabled=false}
}
