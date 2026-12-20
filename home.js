function tick(){$('time').textContent=new Date().toLocaleTimeString('en-GB',{timeZone:'America/New_York'})}
tick();setInterval(tick,1000)
const projects=[
['Mixtape Hero','Music discovery with friends','Co-founder','https://mixtapehero.app/','Pick a theme and add a track from Spotify or Apple Music. Listen together, vote, then find out who picked each song.','<rect x="2" y="7" width="36" height="26" rx="3"/><rect x="8" y="12" width="24" height="10" rx="5"/><circle cx="13" cy="17" r="2"/><circle cx="27" cy="17" r="2"/><path d="M8 33l3-7h18l3 7"/>'],
['Music League','A social music game','Founder','https://musicleague.com/','I built and ran Music League for nine years as its sole engineer. What started as a game with friends grew to hundreds of thousands of players across six continents.','<circle cx="20" cy="20" r="17"/><circle cx="20" cy="20" r="6"/><circle cx="20" cy="20" r="1"/><path d="M7 20A13 13 0 0 1 20 7M33 20a13 13 0 0 1-13 13"/>'],
['Land id API','Geospatial data platform','Principal engineer',site+'projects.html#land-id-api','I work on the public GraphQL API that lets customers manage maps, property tours, and teams from their own applications.','<path d="M2 10l12-6 12 6 12-6v26l-12 6-12-6-12 6zM14 4v26m12 6V10"/>'],
['Project Infragraph','Infrastructure knowledge graph','Lead engineer',site+'projects.html#infragraph','At HashiCorp I led the team building a real-time knowledge graph that connects cloud resources to their owners, applications, and policies.','<path d="M20 2L36 11v18l-16 9-16-9V11zM4 11l16 9 16-9M20 20v18"/>']]
const posts=['There is no spoon','The Power of Knowing What You Want','I Don’t Live Here Anymore','The Journey Or The Destination','On Shipping In Iterations']
function render(scroll){
const writing=location.hash==='#writing',tab=writing?'writing':'projects'
document.querySelectorAll('.tabs button').forEach(b=>{b.classList.toggle('active',b.textContent===tab);b.setAttribute('aria-pressed',b.textContent===tab);b.onclick=()=>location.hash=b.textContent})
$('#all').href=site+tab+'.html';$('#all').textContent='all '+tab
$('#list').innerHTML=writing?posts.map(t=>'<a class="row post" href="'+site+'writing/'+t.toLowerCase().replace('’','').replaceAll(' ','-')+'.html"><b>'+t+'</b><i>›</i></a>').join(''):projects.map(([name,what,role,url,desc,icon])=>'<button class="row" aria-expanded="false"><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round">'+icon+'</svg><b>'+name+'</b><span>'+what+'</span><small>'+role+'</small><i>+</i></button><div class="detail" hidden><p>'+desc+'</p>'+(url.startsWith(site)?'':'<a style="margin-right:22px" href="projects.html#'+name.toLowerCase().replaceAll(' ','-')+'">Read project details</a>')+'<a href="'+url+'">'+(url.startsWith(site)?'Read project details':'Visit '+name)+'</a></div>').join('')
document.querySelectorAll('button.row').forEach(b=>b.onclick=()=>{let d=b.nextElementSibling;d.hidden=!d.hidden;b.setAttribute('aria-expanded',!d.hidden)})
if(scroll && ['#projects','#writing'].includes(location.hash))$('#work').scrollIntoView({behavior:'smooth'})
}
render(true);onhashchange=()=>render(true)
document.querySelectorAll('nav a[href^="#"]').forEach(a=>a.onclick=()=>{if(a.hash===location.hash)render(true)})
const notes='C4 C♯4 D4 D♯4 E4 F4 F♯4 G4 G♯4 A4 A♯4 B4 C5 C♯5 D5 D♯5 E5'.split(' '),letters='awsedftgyhujkolp;',waves=['sine','triangle','square','sawtooth'],values=[0,96,50],keys=[]
let count=0,ctx,master,timer,step=0,phase=0,current=0
function display(){
const [w,t,v]=values
$('#wave').textContent=waves[w].toUpperCase();$('#tempo').textContent=t+' BPM'
if(master)master.gain.setTargetAtTime(v/400,ctx.currentTime,.01)
document.querySelectorAll('.knob').forEach((k,i)=>{
k.style.setProperty('--a',[-100+w*68,(t-104)*2,(v-50)*2.6][i]+'deg')
k.title=['Waveform','Tempo','Volume'][i]+' · '+[waves[w],t+' BPM',v+'%'][i]+' · click or drag'
k.setAttribute('aria-label',k.title)})
draw()
}
function draw(){
let path=''
for(let x=0;x<=280;x++){
let a=x/280*(3+current*.13)*Math.PI*2+phase,s=Math.sin(a)
let y=[s,2/Math.PI*Math.asin(s),Math.sign(s),2*((a/Math.PI/2)%1)-1][values[0]]
path+=(x?'L':'M')+x+' '+(45-y*36).toFixed(2)}
$('#signal').setAttribute('d',path)}
display()
document.querySelectorAll('.knob').forEach((k,i)=>{
let y,start,moved
const update=(val)=>{values[i]=Math.min([3,160,100][i],Math.max([0,48,0][i],val));display()}
k.onpointerdown=e=>{k.setPointerCapture(e.pointerId);y=e.clientY;start=values[i];moved=false}
k.onpointermove=e=>{if(k.hasPointerCapture(e.pointerId)&&Math.abs(y-e.clientY)>3){moved=true;update(start+Math.round((y-e.clientY)/(i?1:22)))}}
k.onclick=e=>{if(!moved||!e.detail)update(values[i]>=[3,160,100][i]?[0,48,0][i]:values[i]+[1,8,10][i])}
k.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();update(values[i]+(['ArrowUp','ArrowRight'].includes(e.key)?1:-1)*[1,2,5][i])}}
})
function hit(i){
if(!ctx){
try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.connect(ctx.destination);display()}
ctx.resume()
let osc=ctx.createOscillator(),g=ctx.createGain(),now=ctx.currentTime
osc.type=waves[values[0]];osc.frequency.value=261.626*2**(i/12)
g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(.65,now+.012);g.gain.exponentialRampToValueAtTime(.0001,now+1.2)
osc.connect(g).connect(master);osc.start();osc.stop(now+1.22)
current=i;$('#note').textContent=notes[i];phase+=.72;draw()
keys[i].classList.add('down');clearTimeout(keys[i].release);keys[i].release=setTimeout(()=>keys[i].classList.remove('down'),185)}
notes.forEach((n,i)=>{
let k=document.createElement('button'),black=n.includes('♯')
k.className='key'+(black?' black':'')
if(black)k.style.left=(count*10-3.35)+'%'
else{count++;k.textContent=letters[i].toUpperCase()}
k.title=n+' ('+letters[i]+')';k.setAttribute('aria-label',k.title)
k.onpointerdown=e=>{if(e.pointerType!=='touch')hit(i)}
k.onclick=e=>{if(!e.detail||e.pointerType==='touch'||(!e.pointerType&&'ontouchstart' in window))hit(i)}
keys.push(k);$('.keys').append(k)})
function loop(){hit([0,7,12,16,14,7,4,7,5,9,12,16,14,12,9,7][step++%16]);timer=setTimeout(loop,30000/values[1])}
function toggle(){if(timer){clearTimeout(timer);timer=null}else loop()
$('#play').setAttribute('aria-pressed',!!timer);$('#play').setAttribute('aria-label',timer?'Pause loop':'Play loop')}
$('#play').onclick=toggle
$('#stop').onclick=()=>{if(timer)toggle();step=phase=current=0;$('#note').textContent='C4';draw();if(ctx){ctx.close();ctx=master=null}}
onkeydown=e=>{if(dialog.open||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return
let i=letters.indexOf(e.key.toLowerCase());if(i>=0)hit(i)}
document.onvisibilitychange=()=>{if(document.hidden&&timer)toggle()}
