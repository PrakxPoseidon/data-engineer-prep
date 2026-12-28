onmessage=async({data:[sql,code,alt]})=>{
try{
if(sql){
importScripts('sql-asm.js')
let SQL=await initSqlJs(),db=new SQL.Database()
db.run("CREATE TABLE orders(id INTEGER,customer TEXT,amount INTEGER); INSERT INTO orders VALUES(1,'Asha',40),(2,'Ravi',80),(3,'Asha',60),(4,'Mira',NULL);")
if(alt)db.run("DELETE FROM orders; INSERT INTO orders VALUES(1,'Lee',5),(2,'Bo',60),(3,'Zoe',NULL),(4,'Lee',100);")
let res=db.exec(code).pop()
postMessage([true,res?res.values.map(a=>a.join(' | ')).join('\n'):''])
}else{
importScripts('skulpt.min.js','skulpt-stdlib.js')
let out=''
Sk.configure({output:x=>{if(out.length>20000)throw Error('Too much output');out+=x},read:x=>{if(!Sk.builtinFiles.files[x])throw Error('Module unavailable');return Sk.builtinFiles.files[x]},__future__:Sk.python3})
await Sk.misceval.asyncToPromise(()=>Sk.importMainWithBody('<stdin>',false,code,true))
postMessage([true,out.trim()])
}
}catch(e){postMessage([false,String(e)])}
}
