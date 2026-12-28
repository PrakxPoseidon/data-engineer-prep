importScripts('sql-asm.js','sqlDrills.js')
function runQuery(SQL,topic,code,version){
 const db=new SQL.Database()
 try{
 for(let [name,columns,...inputs] of fixtures[topic]){
 db.run('CREATE TABLE '+name+' ('+columns+')')
 const stmt=db.prepare('INSERT INTO '+name+' VALUES ('+columns.split(',').map(()=>'?').join(',')+')')
 for(const row of inputs[version])stmt.run(row)
 stmt.free()
 }
 db.run('PRAGMA query_only=ON')
 if(!/^\s*(SELECT|WITH)\b/i.test(code))throw Error('Start with SELECT or WITH.')
 let result
 for(const statement of db.iterateStatements(code)){
 if(result)throw Error('Use one SELECT or WITH statement.')
 result={columns:statement.getColumnNames(),values:[]}
 while(statement.step()){
 if(result.values.length>=100)throw Error('Return at most 100 rows.')
 result.values.push(statement.get())
 }
 }
 if(!result)throw Error('Please enter a query.')
 return result
 }finally{db.close()}
}
onmessage=async({data:[index,query,check]})=>{
 try{
 let SQL=await initSqlJs(),topic=Math.floor(index/3)
 for(let i=0;i<(check?2:1);i++){
 let actual=runQuery(SQL,topic,query,i)
 if(!check)return postMessage({actual})
 let expected=runQuery(SQL,topic,sqlTasks[index][3],i)
 if(JSON.stringify(actual.values)!==JSON.stringify(expected.values))return postMessage({actual,expected,version:i})
 if(i===0)self.sample=actual
 }
 postMessage({actual:self.sample,passed:true})
 }catch(e){postMessage({error:String(e.message||e)})}
}
