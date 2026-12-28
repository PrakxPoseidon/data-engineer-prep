function artwork(){
const tile=(x,y,w,h,color)=>`<g transform="translate(${x} ${y}) scale(${w/100})"><path d="M-50 0v${h}l50 26 50-26v-${h}" fill="url(#${color})"/><path d="M-50 0L0 26 50 0 0-26Z" fill="url(#${color}top)" stroke="#ffffffaa" stroke-width="1.25"/></g>`
const stack=(x,y,c)=>tile(x,y+13,10,64,c)+tile(x,y,10,64,c)
const db=[0,1,2].map((n)=>`<g transform="translate(231 ${137-n*33})"><path d="M-55 0v25a55 24 0 0 0 110 0v-25" fill="url(#purple)"/><ellipse rx="55" ry="24" fill="url(#purpletop)" stroke="#e2dfff" stroke-width="1.6"/><circle cx="-37" cy="26" r="2.6" fill="white"/><circle cx="-28" cy="29.5" r="2.6" fill="#d6caff"/></g>`).join('')
return `<svg aria-hidden="true" class="art" viewBox="0 0 460 265" fill="none">
<defs>${[['purple','#8c71ff','#5a32e5','#3715ac','#b1a2ff','#7451fc'],['white','#fff','#dfdbff','#b4abf9','#fff','#efedff'],['mint','#97f7ef','#3ad1cf','#1597bf','#b2fff6','#49dcd7']].map(([id,a,b,c,d,e])=>`<linearGradient id="${id}"><stop stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient><linearGradient id="${id}top" x2=".75" y2="1"><stop stop-color="${d}"/><stop offset="1" stop-color="${e}"/></linearGradient>`).join('')}
<pattern id="grid" width="88" height="46" patternUnits="userSpaceOnUse"><path d="M0 0L88 46M0 46L88 0" stroke="#a796ff" opacity=".32"/></pattern>
<filter id="shadow" x="-50%" y="-50%" width="200%" height="220%"><feDropShadow dx="0" dy="10" stdDeviation="8" flood-color="#573ccd" flood-opacity=".26"/></filter></defs>
<path fill="url(#grid)" d="M-40 -40h550v360H-40z"/>
<g stroke="#8565f8" stroke-width="2" stroke-linejoin="round"><path d="M65 166L145 124 128 115 128 84M97 69L205 126M231 156L391 72M311 137L397 182M188 175L119 211 172 239M269 182L331 215 407 176"/><path d="M89 195l80-42M287 80l74-39" stroke-dasharray="5 5"/></g>
<g filter="url(#shadow)">${tile(231,163,162,8,'purple')}${tile(231,148,162,8,'white')}${db}
${tile(101,66,51,47,'purple')}${tile(72,164,68,34,'white')}${tile(72,143,47,50,'mint')}
${tile(387,166,74,40,'purple')}${tile(378,76,81,14,'white')}
${[0,1,2].map(n=>tile(360+17*n,65-17*n,15,75+55*n,'purple')).join('')}
${tile(303,39,25,48,'mint')}${tile(169,234,23,45,'purple')}</g>
<g fill="white" stroke="#8966fb" stroke-width="2"><circle cx="119" cy="211" r="4"/><circle cx="331" cy="215" r="4"/><circle cx="145" cy="124" r="4"/></g></svg>`
}
