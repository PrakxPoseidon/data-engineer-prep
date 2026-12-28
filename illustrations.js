// Local vector illustrations. The scene is chosen from the setting of each case.
function scene(story,t){
 const type=/van |phone orders|courier|lorry|deliver|parcel|truck|dispatch|shipment|warehouse floor|packing|driver|bikes?|taxi|depot/i.test(story)?'delivery':
 /café|cafe|bakery|shop|store|sale|cake|till|stock|restaurant|market|juice|receipt/i.test(story)?'shop':
 /bank|money|payment|loan|price|cash|refund|account|finance|funds/i.test(story)?'bank':
 /cluster|server|queue|processor|partition|stream|job|database|pipeline|processing|storage|traffic/i.test(story)?'servers':
 /score|game|ticket|cinema|movie|concert|seat|movie|match/i.test(story)?'ticket':'screen'
 const purple='#7154ed',ink='#31216b',yellow='#ffc54a',mint='#5ae2c3'
 const range=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
 const rect=(x,y,w,h,fill,r=4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`
 const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
 const path=(d,fill='none')=>`<path d="${d}" fill="${fill}"/>`
 const box=(x,y,c)=>`<g transform="translate(${x} ${y})">${rect(0,0,38,34,c,2)}${rect(14,0,10,13,'#fff3c6',0)}${path('M6 26h9')}</g>`
 const chart=range(4,i=>rect(98+i*24,117-[21,43,33,58][i],14,[21,43,33,58][i],i===3?yellow:purple,2))
 const drawings={
 delivery:rect(51,64,128,78,'white',8)+path('M179 84h32l24 31v27h-56Z',purple)+path('M190 93h17l16 21h-33Z','#b6f9fc')+rect(42,137,200,10,yellow)+[81,205].map(x=>dot(x,147,15,ink)+dot(x,147,6,'white')).join('')+box(79,95,yellow)+box(120,95,mint)+path('M25 87h38M17 100h31M29 113h26')+path('M160 36q0-16 15-16t15 16q0 12-15 28-15-16-15-28Z',mint)+dot(175,35,5,'white'),
 shop:rect(67,56,145,104,'#fff9ec')+rect(79,98,71,46,'#aff4ee')+rect(161,95,37,65,purple)+dot(170,128,2,yellow)+rect(54,154,170,8,'white')+rect(67,31,145,21,purple)+range(8,i=>path('M'+(67+i*18)+' 52h18l'+(2*i-6)+' 25q-10 19-20 0Z',i%2?'#fff6e3':purple))+( /coffee|café|tea |cup|bakery/i.test(story)?path('M92 114h39v11q0 13-20 13t-19-13Z','white')+path('M131 117q20 0 0 13M105 108l-2-7M118 108l-2-7'):/shoe/i.test(story)?path('M89 108h14q6 14 30 14l6 9H89Z',yellow)+path('M89 127h47M110 112l-4 5M117 115l-4 5'):box(96,103,yellow))+box(34,128,yellow),
 bank:path('M52 66L140 22l88 44Z',purple)+dot(140,48,11,yellow)+rect(57,66,166,10,'white')+range(5,i=>rect(65+i*34,76,15,71,'white',1))+rect(55,143,171,9,purple)+rect(47,152,187,10,'white')+range(4,i=>rect(187,149-i*9,46,11,yellow,5))+dot(75,132,28,yellow)+dot(75,132,20,'#ffdd78')+path('M66 120h18m-18 6h18m-16-6q19 7 0 13l12 11'),
 servers:range(3,i=>rect(67,38+i*39,140,35,'white',7)+rect(76,47+i*39,52,17,purple)+dot(183,55+i*39,5,i===0?yellow:mint)+dot(165,55+i*39,5,mint))+path('M49 64H31v64h18M225 55h23v68h-23')+dot(31,97,8,yellow)+dot(248,93,8,mint)+dot(203,137,27,mint)+path('M190 138l9 9 17-21'),
 ticket:rect(50,39,172,106,ink,9)+rect(59,49,154,85,'white')+path('M118 68v42l38-21Z',purple)+range(5,i=>rect(57+i*32,139,29,22,i%2?mint:purple,7))+'<g transform="translate(175 89) rotate(-15)">'+rect(0,0,76,39,yellow)+path('M52 2v6m0 6v6m0 6v10M12 13h28m-28 11h17')+'</g>',
 screen:rect(53,33,172,114,ink,10)+rect(62,42,154,96,'white')+rect(35,144,205,15,purple,7)+chart+path('M88 60v63h108')+dot(218,51,24,mint)+path('M207 52l8 8 15-19')+rect(28,113,36,47,yellow)+path('M64 120q25 0 0 23M38 103q-9-8 0-16M52 103q-8-8 0-16')
 }
 return `<svg class="scene" role="img" aria-label="${type} illustration" viewBox="0 0 280 190"><g stroke-linejoin="round" stroke-linecap="round"><circle cx="138" cy="98" r="88" fill="#ded6ff"/><ellipse cx="140" cy="164" rx="110" ry="7" fill="#c8bdf5"/><g stroke="${ink}" stroke-width="2.8">${drawings[type]}${path('M37 49v16m-8-8h16M241 26v20m-10-10h20')}${dot(60,21,4,mint)}${dot(258,111,4,yellow)}</g></g></svg>`
}
function modelMap(l){
 const maps=[
 ['Order line','Receipt','Item','Quantity','Unit price'],
 ['Loan','Reader','Book copy','Loan date','Return date'],
 ['Menu item','Café','Price','Category','Item ID'],
 ['Sales fact','Product','Store','Date','Receipt'],
 ['Stock level','Product','Store','Date','Quantity'],
 ['Shipment','Scan history','Depot','Ship date','Arrival'],
 ['Sale','Source ID','Order','Customer key','Amount'],
 ['City version','Customer ID','Valid from','Valid until','Version key'],
 ['Host bridge','Episode','Host','Weight','Role'],
 ['Store','Sales','Returns','Region','Store key'],
 ['Late sale','Customer ID','Pending key','Sale date','Amount'],
 ['Order line','Shipment','Product','Refund','Sale price']
 ]
 const [middle,...edges]=maps[l.n]
 return '<figure class="modelmap"><figcaption>How the records fit together</figcaption><svg viewBox="0 0 560 164" role="img" aria-label="'+middle+' connected to '+edges.join(', ')+'"><path d="M133 38H176V126H133M427 38H384V126H427M176 82H384" fill="none" stroke="#9d8cdc" stroke-width="3" stroke-dasharray="5 3"/>'+[...edges,middle].map((s,i)=>{
 let x=[6,6,414,414,207][i],y=[15,103,15,103,59][i]
 return '<rect rx="10" width="140" height="46" x="'+x+'" y="'+y+'" fill="'+(i===4?'#6644e7':'#f3efff')+'" stroke="#b9a9ef"/><text x="'+(x+70)+'" y="'+(y+29)+'" fill="'+(i===4?'white':'#3e2f79')+'" font-size="17" text-anchor="middle">'+s+'</text>'
 }).join('')+'</svg></figure>'
}
