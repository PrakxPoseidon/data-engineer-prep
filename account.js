const cloudConfig={"url":"https://pnrqxrkhxzbpgdtjnjzm.supabase.co","publishableKey":"sb_publishable_icIK655SIAHgqDa-Tb7OTQ_D5bTTbRb"}
// Only the project's browser-safe publishable key belongs in the client configuration.
const account=(()=>{
 const enabled=Boolean(cloudConfig.url&&cloudConfig.publishableKey&&/^https?:$/.test(location.protocol))
 let client,user,version=0,ready=!enabled,dirty=false,busy=false,conflict=false,timer,revision=0,pulling=false
 let status='Connecting…',mode='login',lastText='',pendingKey=''
 const el=id=>document.getElementById(id)
 const snapshot=()=>({format:'DataPrep-v1',state:studySnapshot()})
 function info(s){
   status=s
   for(let id of ['cloudStatus','cloudBadge'])if(el(id))el(id).textContent=s
   if(el('cloudNotice')){
     el('cloudNotice').hidden=!conflict&&!s.startsWith('Sync failed')
     el('cloudNotice').textContent=conflict?'Newer progress exists. Open Account to resolve.':s
   }
 }
 function replace(s){
   for(let k of Object.keys(state))delete state[k]
   Object.assign(state,defaults(),s)
   state.simHistory??={}; state.oralHistory??={}
 }
 function queue(){
   if(!ready||!user)return
   let text=JSON.stringify(snapshot())
   if(text===lastText)return
   lastText=text;dirty=true;revision++
   try{sessionStorage.setItem(pendingKey,JSON.stringify({version,payload:JSON.parse(text)}));memoryOnly=false}catch{memoryOnly=true}
   if(conflict)return
   info('Saving…');clearTimeout(timer);timer=setTimeout(flush,600)
 }
 function collision(){
   conflict=true;info('Sync paused')
   if(wsRoute()==='account')render(false)
 }
 async function flush(){
   if(!dirty||busy||conflict||!user||!ready)return !dirty
   busy=true;let tick=revision
   try{
     let payload=JSON.parse(lastText),table=client.from('dataprep_progress')
     let req=version?table.update({snapshot:payload}).eq('user_id',user.id).eq('revision',version):table.insert({user_id:user.id,snapshot:payload})
     let {data,error}=await req.select('revision').maybeSingle()
     if(error&&error.code!=='23505')throw error
     if(!data){collision();return false}
     version=data.revision
     if(tick===revision){
       dirty=false
       try{sessionStorage.removeItem(pendingKey)}catch{}
       info('Synced')
     }else{
       try{sessionStorage.setItem(pendingKey,JSON.stringify({version,payload:JSON.parse(lastText)}))}catch{memoryOnly=true}
     }
     return true
   }catch{info('Sync failed · Retry in Account');return false}
   finally{busy=false;if(revision!==tick&&!conflict){clearTimeout(timer);timer=setTimeout(flush,100)}}
 }
 async function remote(){
   let {data,error}=await client.from('dataprep_progress').select('snapshot,revision').eq('user_id',user.id).maybeSingle()
   if(error)throw error
   return data
 }
 async function refresh(){
   if(!ready||!user||busy||pulling||conflict)return
   if(dirty){await flush();return}
   pulling=true
   try{
     let row=await remote()
     if(!row||busy)return
     if(row.revision<=version){if(!dirty)info('Synced');return}
     if(dirty||document.activeElement?.matches('textarea,input,select')){collision();return}
     replace(validate(row.snapshot));version=row.revision;lastText=JSON.stringify(snapshot());info('Synced')
     render(false)
   }catch{info('Sync failed · Retry in Account')}
   finally{pulling=false}
 }
 async function signout(discard=false){
   if(busy){info('Saving…');return}
   if(dirty&&!discard&&!(await flush()))return
   if(dirty&&!discard)return
   ready=false
   if(pendingKey)sessionStorage.removeItem(pendingKey)
   try{await client.auth.signOut({scope:'local'})}finally{
     sessionStorage.removeItem('dataprep-auth');location.replace(location.pathname+location.search);location.reload()
   }
 }
 function form(next='login',message=''){
   mode=next
   let signup=mode==='signup'
   document.body.classList.add('signingIn')
   el('accountGate').hidden=false
   el('accountGate').innerHTML='<div class="authFrame"><div class="authIntro"><strong>DataPrep</strong><h1>Pick up where you left off.</h1><p>Keep your study plans, notes and practice results together across devices.</p></div><div class="authBox"><small>PERSONAL STUDY SPACE</small><h2>'+(signup?'Create your account':'Welcome back')+'</h2>'+(signup?'<p>Use the email on your Supabase project team. The default mail service limits sign-ups to team members.</p>':'')+'<form onsubmit="event.preventDefault();account.submit(this)"><label>Email address<input type="email" autocomplete="email" name="email" placeholder="you@example.com" required></label><label>Password<input type="password" autocomplete="'+(signup?'new-password':'current-password')+'" name="password" '+(signup?'minlength="12" placeholder="At least 12 characters"':'')+' required></label><button class="btn primary">'+(signup?'Create account':'Sign in')+'</button></form><p role="status" id="authInfo">'+esc(message)+'</p><button class="accent" onclick="account.form(\''+(signup?'login':'signup')+'\')">'+(signup?'Already registered? Sign in':'New to DataPrep? Create account')+'</button><p class="muted">Your progress is saved to your private account. Sign out before leaving a shared device.</p></div></div>'
 }
 async function submit(f){
   let feedback=el('authInfo'),b=f.querySelector('button')
   b.disabled=true;feedback.textContent='Connecting…'
   let credentials={email:f.elements.email.value.trim(),password:f.elements.password.value}
   try{
     const {data,error}=mode==='signup'?await client.auth.signUp({...credentials,options:{emailRedirectTo:location.origin+location.pathname}}):await client.auth.signInWithPassword(credentials)
     if(error){feedback.textContent=error.message;return}
     f.reset()
     if(!data.session){form('login','Confirm the link in your email, then return to this page and sign in. If the confirmation opens localhost, close that tab and come back here.');return}
     await load(data.user)
   }catch{feedback.textContent='Could not connect. Check your connection and try again.'}
   finally{b.disabled=false}
 }
 async function load(u){
   user=u;pendingKey='dataprep-pending:'+user.id
   try{
     let row=await remote(),pending=JSON.parse(sessionStorage.getItem(pendingKey)||'null')
     version=row?.revision||0
     if(pending){
       replace(validate(pending.payload));dirty=true
       if(version!==pending.version)conflict=true
     }else replace(row?validate(row.snapshot):defaults())
     ready=true;lastText=JSON.stringify(snapshot())
     if(conflict)info('Sync paused')
     else info(dirty?'Saving…':row?'Synced':'Ready to sync')
     el('accountGate').hidden=true;el('accountGate').replaceChildren();document.body.classList.remove('signingIn')
     if(dirty&&!conflict)flush()
     if(!row&&!pending){lastText='';queue()}
     render()
   }catch{
     ready=false
     el('accountGate').innerHTML='<section class="box authBox"><h2>Could not open your progress</h2><p>No cloud data was replaced. Check your connection and retry.</p><button class="btn primary" onclick="location.reload()">Retry</button> <button class="btn" onclick="account.signout(true)">Sign out</button></section>'
   }
 }
 function page(){
   if(!enabled)return '<section class="read"><h1>Offline profile</h1><p>Use a backup to move progress to the online edition.</p>'+btn('notebook/backup','Open backup tools')+'</section>'
   return '<section class="read"><h1>My account</h1><div class="box"><strong>'+esc(user.email)+'</strong><p id="cloudStatus" role="status">'+esc(status)+'</p><p>Lessons, plans, notes, drafts, quiz results and practice history save to your account. Reopen the site on another device and sign in with this email.</p><button class="btn primary" onclick="account.refresh()">Sync now</button> <button class="btn" onclick="account.signout()">Save and sign out</button></div>'+
   (conflict?'<div class="box"><h2>Choose which progress to keep</h2><p>A newer version exists in the cloud. Download this tab’s JSON before replacing it. To restore the downloaded version later, use Backup & offline.</p><button class="btn" onclick="backup()">Download this version</button> <button class="btn primary" onclick="account.reloadCloud()">Load cloud version</button></div>':'')+
   '<div class="box"><h2>Move earlier progress</h2><p>Data from before sign-in stays on this device. Only import your own progress. Importing replaces your current account snapshot.</p><button class="btn" onclick="account.importLocal()">Import previous browser progress</button> '+btn('notebook/backup','Backup & offline','','btn')+'</div><p>Sign-in lasts for this tab. Wait for Synced before closing it. Your daily meditation is shared across signed-in devices after completion.</p></section>'
 }
 async function reloadCloud(){
   if(!confirm('Replace the unsynced changes in this tab with the cloud version?'))return
   sessionStorage.removeItem(pendingKey);dirty=false;location.reload()
 }
 async function restoreCloud(s){
   if(conflict||busy){alert('Resolve sync or wait for the current save before importing.');return}
   if(state.days[day()]?.includes('meditation')&&!s.days[day()]?.includes('meditation'))(s.days[day()]??=[]).push('meditation')
   replace(s);queue()
   if(await flush())location.reload()
   else render()
 }
 function importLocal(){
   let raw=localStorage.getItem('dataprep1')
   if(!raw)return alert('No earlier progress found here. You can restore a JSON backup instead.')
   try{
     let old=Object.assign(defaults(),JSON.parse(raw))
     old.simHistory??=JSON.parse(localStorage.getItem('incidentScores1')||'{}')
     old.oralHistory??={}
     for(let p of old.plans)old.oralHistory[p.id]??=JSON.parse(localStorage.getItem('oral-'+p.id)||'{}')
     let s=validate({format:'DataPrep-v1',state:old})
     if(confirm('Only continue on your own device. Upload the earlier browser profile including notes and job descriptions, replacing your account progress?'))return restoreCloud(s)
   }catch{alert('Unable to import that profile. Use a validated JSON backup.')}
 }
 async function start(){
   if(enabled&&/^#(access_token|error_code|error)=/.test(location.hash))history.replaceState(null,'',location.pathname)
   if(!enabled)return
   document.body.classList.add('signingIn')
   el('accountGate').hidden=false
   try{
     if(!window.supabase){
       await new Promise((resolve,reject)=>{
        let s=document.createElement('script');s.src='supabase-2.121.0.js';s.onload=resolve;s.onerror=reject;document.head.append(s)
       })
     }
     client=window.supabase.createClient(cloudConfig.url,cloudConfig.publishableKey,{auth:{storage:sessionStorage,storageKey:'dataprep-auth',detectSessionInUrl:false}})
     client.auth.onAuthStateChange((event,session)=>{
       if(ready&&user&&(event==='SIGNED_OUT'||(session&&session.user.id!==user.id))){
         ready=false;location.reload()
       }
     })
     let {data}=await client.auth.getSession()
     if(!data.session)return form()
     let verified=await client.auth.getUser()
     if(!verified.data.user)return form('login','Sign in again to continue.')
     await load(verified.data.user)
   }catch{el('accountGate').innerHTML='<div class="authBox"><h2>Connection unavailable</h2><p>Reconnect and allow session storage to sign in.</p><button class="btn primary" onclick="location.reload()">Retry</button></div>'}
 }
 if(enabled){
   window.addEventListener('online',refresh)
   window.addEventListener('focus',refresh)
   window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=true}})
   document.addEventListener('visibilitychange',()=>{if(document.hidden)flush();else refresh()})
   document.addEventListener('keydown',e=>{if(!ready&&e.key.toLowerCase()==='k'&&(e.ctrlKey||e.metaKey)){e.preventDefault();e.stopImmediatePropagation()}},true)
   setInterval(()=>{if(!document.hidden)refresh()},60000)
 }
 return {enabled,get ready(){return ready},get userId(){return user?.id},get status(){return status},start,form,submit,queue,refresh,page,signout,reloadCloud,restoreCloud,importLocal}
})()

