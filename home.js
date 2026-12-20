function tick(){$('time').textContent=new Date().toLocaleTimeString('en-GB',{timeZone:'America/Chicago'})+' CT'}
tick();setInterval(tick,1000)
const projects=[
['Mixtape Hero','Music discovery with friends','Co-founder',[['Read project details','projects.html#mixtape-hero'],['Visit Mixtape Hero','https://mixtapehero.app/']],'Pick a theme and add a track from Spotify or Apple Music. Listen together, vote, then find out who picked each song.','<rect x="2" y="7" width="36" height="26" rx="3"/><rect x="8" y="12" width="24" height="10" rx="5"/><circle cx="13" cy="17" r="2"/><circle cx="27" cy="17" r="2"/><path d="M8 33l3-7h18l3 7"/>'],
['Music League','A social music game','Founder',[['Read project details','projects.html#music-league'],['Visit Music League','https://musicleague.com/']],'I led engineering for nine years as Music League grew to hundreds of thousands of players across six continents. I built the backend, ran the infrastructure, and managed contractors who worked on the mobile apps.','<circle cx="20" cy="20" r="17"/><circle cx="20" cy="20" r="6"/><circle cx="20" cy="20" r="1"/><path d="M7 20A13 13 0 0 1 20 7M33 20a13 13 0 0 1-13 13"/>'],
['Land id API + MCP','Geospatial data platform','Principal engineer',
 [['Land id API','projects.html#land-id-api'],['Land id MCP','projects.html#land-id-mcp']],
 'I work on the GraphQL API and MCP server that let customers manage maps and property tours from their own apps or through an AI assistant.','<path d="M2 10l12-6 12 6 12-6v26l-12 6-12-6-12 6zM14 4v26m12 6V10"/>'],
['Project Infragraph','Infrastructure knowledge graph','Lead engineer',[['Read project details','projects.html#infragraph']],'At HashiCorp I led the team building a real-time knowledge graph that connects cloud resources to their owners, applications, and policies.','<path d="M20 2L36 11v18l-16 9-16-9V11zM4 11l16 9 16-9M20 20v18"/>'],
['Encrypted Storage','Data protection at Workiva','Lead engineer',
 [['Blob Storage','projects.html#blob-storage'],['BYOK','projects.html#byok']],
 'At Workiva, I used Amazon S3 and AWS KMS to build encrypted blob storage for attachments, filing artifacts, images, and fonts. I later designed Bring Your Own Key so customers could manage encryption keys for both blob storage and the SQL databases behind documents, spreadsheets, and presentations.',
 '<rect x="6" y="17" width="28" height="20" rx="4"/><path d="M12 17v-6a8 8 0 0 1 16 0v6M20 27v5"/><circle cx="20" cy="25" r="2"/>']]
const posts=['There is no spoon','The Power of Knowing What You Want','I Don’t Live Here Anymore','The Journey Or The Destination','On Shipping In Iterations']
function render(scroll){
const writing=location.hash==='#writing',tab=writing?'writing':'projects'
document.querySelectorAll('.tabs button').forEach(b=>{b.classList.toggle('active',b.textContent===tab);b.setAttribute('aria-pressed',b.textContent===tab);b.onclick=()=>location.hash=b.textContent})
$('#all').href=site+tab+'.html';$('#all').textContent='all '+tab
$('#list').innerHTML=writing?posts.map(t=>'<a class="row post" href="'+site+'writing/'+t.toLowerCase().replace('’','').replaceAll(' ','-')+'.html"><b>'+t+'</b><i>›</i></a>').join(''):projects.map(([name,what,role,links,desc,icon])=>`
  <button class="row" aria-expanded="false">
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round">${icon}</svg>
    <b>${name}</b><span>${what}</span><small>${role}</small><i>+</i>
  </button>
  <div class="detail" hidden>
    <p>${desc}</p>
    <div class="detail-links">${links.map(([label,href])=>`<a href="${href}">${label}</a>`).join('')}</div>
  </div>`).join('')
document.querySelectorAll('button.row').forEach(b=>b.onclick=()=>{let d=b.nextElementSibling;d.hidden=!d.hidden;b.setAttribute('aria-expanded',!d.hidden)})
if(scroll && ['#projects','#writing'].includes(location.hash))$('#work').scrollIntoView({behavior:'smooth'})
}
render(true);onhashchange=()=>render(true)
document.querySelectorAll('nav a[href^="#"]').forEach(a=>a.onclick=()=>{if(a.hash===location.hash)render(true)})
const notes='C4 C♯4 D4 D♯4 E4 F4 F♯4 G4 G♯4 A4 A♯4 B4 C5 C♯5 D5 D♯5 E5'.split(' '),letters='awsedftgyhujkolp;',waves=['sine','triangle','square','sawtooth'],values=[0,96,50],keys=[]
let count=0,ctx,master,timer,step=0,phase=0,current=0
const map=$('#map'), pen=map.getContext('2d'), chart=$('#profile').getContext('2d')
// Centered Terrarium elevation grids. Each sample is a decimeter.
const presets=[
  ['birmingham',12,33.51,12,[[10,97],[31,83],[61,126],[75,155],[99,140],[137,111],[159,123],[185,165],[206,151],[226,106],[243,124]]],
  ['nyc',13,40.781,3,[[16,147],[38,116],[63,103],[79,124],[98,156],[121,144],[144,109],[163,91],[181,121],[198,152],[222,143],[241,110]]],
  ['auburn',12,32.603,6,[[14,128],[48,156],[78,107],[101,134],[123,105],[156,147],[194,116],[223,134],[243,109]]],
  ['columbus',12,32.47,9,[[14,157],[42,123],[68,87],[84,97],[100,142],[127,154],[147,108],[177,131],[198,91],[218,103],[240,143]]]
]
const longitudes=[-86.803,-73.966,-85.48,-84.984]
const accent=palette[theme], elevations=[], backdrop=document.createElement('canvas')
backdrop.width=map.width;backdrop.height=map.height
let terrain=false,zoom=0,shape=0,region=0,route=[],sequence=[],position=0,stroke=null
let center=[128,128],scale=1,progress=0,animation,legStart,legTime,low,high
const meters=()=>Math.cos(presets[region][2]*Math.PI/180)*40075016/(256*2**presets[region][1])
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const mix=(a,b,s)=>a.map((v,i)=>v+(b[i]-v)*s)
const screenPoint=([x,y])=>[480+(x-center[0])*scale,216+(y-center[1])*scale]
function altitude(x,y){
 const a=Math.max(0,Math.min(254.999,x)),b=Math.max(0,Math.min(254.999,y))
 const i=Math.floor(a)+256*Math.floor(b),u=a%1,v=b%1,h=elevations[region]
 return (1-v)*(h[i]*(1-u)+h[i+1]*u)+v*(h[i+256]*(1-u)+h[i+257]*u)
}
function relief(){
 const ctx=backdrop.getContext('2d'),pixels=ctx.createImageData(960,432),interval=presets[region][3]
 scale=3.75*[1,1.25,1.6,2][zoom]
 center=zoom?route[position]:[128,128]
 center=[Math.min(255-480/scale,Math.max(480/scale,center[0])),Math.min(255-216/scale,Math.max(216/scale,center[1]))]
 for(let j=0;j<432;j++)for(let i=0;i<960;i++){
  const x=center[0]+(i-480)/scale,y=center[1]+(j-216)/scale,h=altitude(x,y)
  const dx=altitude(x+1,y)-altitude(x-1,y),dy=altitude(x,y+1)-altitude(x,y-1)
  const level=Math.round(h/interval),width=Math.max(.06,Math.hypot(dx,dy)/scale/2)
  let line=Math.max(0,Math.min(1,(level%3?1.55:2.4)-Math.abs(h-level*interval)/width))
  if(h<1)line=0
  const k=4*(i+960*j),shade=27+Math.min(22,Math.max(-12,(dx+dy)*24/interval))+line*(level%3?91:160)
  pixels.data.set([shade,shade+5,shade+3,255],k)
 }
 ctx.putImageData(pixels,0,0)
 // Use map resolution at the center latitude for the scale bar.
 const span=960*meters()/scale
 const length=[2000,1000,500,250,100].find(m=>m/span<=.27)
 const bar=$('#scaleBar')
 bar.style.width=100*length/span+'%'
 bar.textContent=length>=1000?length/1000+' km':length+' m'
 ctx.strokeStyle='#ffffff94';ctx.lineWidth=3;ctx.beginPath()
 for(const x of [240,480,720])for(const y of [12,420]){
  ctx.moveTo(x,y-10);ctx.lineTo(x,y+10)
 }
 for(const x of [14,946]){ctx.moveTo(x-11,216);ctx.lineTo(x+11,216)}
 ctx.stroke()
}
function build(path){
 const lengths=[0]
 for(let i=1;i<path.length;i++)lengths.push(lengths[i-1]+dist(path[i],path[i-1]))
 const total=lengths.at(-1)
 if(total<8)return
 route=Array.from({length:16},(_,i)=>{
  const t=total*(i+[0,.25,0,-.25][i%4])/15
  if(i===15)return path.at(-1)
  let k=1;while(k<path.length-1&&lengths[k]<t)k++
  return mix(path[k-1],path[k],(t-lengths[k-1])/(lengths[k]-lengths[k-1]||1))
 })
 const heights=route.map(p=>altitude(...p))
 low=Math.min(...heights);high=Math.max(...heights)
 const pitches=[0,2,4,7,9,12,14,16]
 let sum=0
 sequence=heights.map((height,i)=>{
  const next=Math.min(15,i+1),d=next===i?total/15:dist(route[i],route[next])
  const slope=Math.abs(heights[next]-height)/Math.max(1,d*meters())
  sum+=d
  return {height,pitch:pitches[Math.round(7*(height-low)/(high-low||1))],distance:d,amp:.33+Math.min(.54,slope*4)}
 })
 for(let n of sequence)n.duration=n.distance*16/sum
 position=step=progress=0
 current=sequence[0].pitch;$('#note').textContent=notes[current]
 zoom=values[0]=0
 $('#km').textContent=(total*meters()/1000).toFixed(1)+' km'
 relief();display();paint()
}
function paint(){
 if(!terrain||!route.length)return
 const p=mix(route[position],route[Math.min(position+1,15)],progress)
 const [x,y]=screenPoint(p)
 pen.drawImage(backdrop,0,0)
 const line=stroke||route
 pen.beginPath()
 line.forEach(v=>pen.lineTo(...screenPoint(v)))
 pen.lineJoin=pen.lineCap='round'
 pen.strokeStyle='#111c';pen.lineWidth=16;pen.stroke()
 pen.strokeStyle=accent;pen.lineWidth=9;pen.stroke()
 function circle(a,b,r,color){pen.beginPath();pen.arc(a,b,r,0,7);pen.fillStyle=color;pen.fill()}
 if(stroke)return
 for(const point of route){const [a,b]=screenPoint(point);circle(a,b,8,'#171717');circle(a,b,5,accent)}
 circle(x,y,22,'#181818');circle(x,y,17,'white');circle(x,y,10,accent)
 $('#alt').textContent=Math.round(altitude(...p))+' m'
 if($('.guide').open){
  const [,z,lat,interval]=presets[region]
  const world=256*2**z
  const mercator=Math.asinh(Math.tan(lat*Math.PI/180))
  const north=Math.atan(Math.sinh(mercator-(p[1]-128)*2*Math.PI/world))*180/Math.PI
  const west=longitudes[region]+(p[0]-128)*360/world
  $('#position').textContent=north.toFixed(3)+'° N · '+Math.abs(west).toFixed(3)+'° W · '+interval+' m contours'
 }
 chart.clearRect(0,0,440,60)
 sequence.forEach(({height},i)=>{
  chart.fillStyle=i===position?accent:'#c0c4bd'
  const bar=10+49*(height-low)/(high-low||1)
  chart.fillRect(27*i,60-bar,20,bar)
 })
}
function travel(now){
 progress=Math.min(1,Math.max(0,(now-legStart)/legTime))
 paint()
 if(progress<1)animation=requestAnimationFrame(travel)
}
function advance(){
 const n=sequence[position=step++%16]
 if(zoom&&screenPoint(route[Math.min(15,position+1)]).some((v,i)=>v<40||v>[920,392][i]))relief()
 legTime=30000/values[1]*n.duration
 hit(n.pitch,n.amp)
 legStart=performance.now()
 cancelAnimationFrame(animation)
 travel(legStart)
 timer=setTimeout(loop,legTime)
}
function restart(path){
 const running=!!timer
 if(running)toggle()
 build(path)
 if(running)toggle()
}
function preset(){
 region=$('#preset').selectedIndex
 restart(presets[region][4])
}
function pointer(e){
 const r=map.getBoundingClientRect()
 return [center[0]+960*(Math.min(1,Math.max(0,(e.clientX-r.left)/r.width))-.5)/scale,center[1]+432*(Math.min(1,Math.max(0,(e.clientY-r.top)/r.height))-.5)/scale]
}
map.onpointerdown=e=>{
 if(!route.length||!e.isPrimary)return
 map.setPointerCapture(e.pointerId)
 stroke=[pointer(e)]
}
map.onpointermove=e=>{
 if(!stroke||!e.isPrimary)return
 const p=pointer(e)
 if(dist(stroke.at(-1),p)>1){stroke.push(p);paint()}
}
map.onpointerup=e=>{
 if(!stroke||!e.isPrimary)return
 const path=stroke;stroke=null
 if(path.length>2){restart(path);paint()}
 else {
  const p=pointer(e)
  position=route.reduce((a,v,i)=>dist(v,p)<dist(route[a],p)?i:a,0)
  step=position;progress=0
  cancelAnimationFrame(animation)
  if(timer){clearTimeout(timer);advance()}else{paint();hit(sequence[position].pitch)}
 }
}
map.onpointercancel=()=>{stroke=null;paint()}
function mode(on){
 if(terrain===on)return
 const running=!!timer
 if(running)toggle()
 if(terrain)zoom=values[0];else shape=values[0]
 terrain=on;step=position=progress=0
 $('.instrument').classList.toggle('terrain',on)
 $('#first').textContent=on?'zoom':'wave'
 $('#terrain').setAttribute('aria-pressed',on)
 $('#synth').setAttribute('aria-pressed',!on)
 if(!on)$('.guide').open=false
 values[0]=on?zoom:shape
 if(on){
  if(!route.length)preset()
  else {relief();paint()}
 }
 current=on?sequence[0].pitch:0
 $('#note').textContent=notes[current]
 display()
 if(running)toggle()
}
async function loadTerrain(){
 await Promise.all(presets.map(async ([id],i)=>{
 const response=await fetch(id+'.bin')
 if(!response.ok)throw Error('Missing terrain for '+id)
 const samples=new DataView(await response.arrayBuffer())
 elevations[i]=Float32Array.from({length:65536},(_,k)=>samples.getUint16(k*2,true)/10)
 }))
 $('#reset').onclick=$('#preset').onchange=preset
 $('#synth').onclick=()=>mode(false);$('#terrain').onclick=()=>mode(true)
 $('#terrain').disabled=false
}

function display(){
const [w,t,v]=values
if(terrain&&zoom!==w&&route.length){zoom=w;relief();paint()}
$('#wave').textContent=terrain?'NC–01  '+[1,1.25,1.6,2][w]+'×':waves[w].toUpperCase();$('#tempo').textContent=t+' BPM'
if(master)master.gain.setTargetAtTime(v/400,ctx.currentTime,.01)
document.querySelectorAll('.knob').forEach((k,i)=>{
k.style.setProperty('--a',[-100+w*68,(t-104)*2,(v-50)*2.6][i]+'deg')
k.title=[terrain?'Zoom':'Waveform','Tempo','Volume'][i]+' · '+[terrain?[1,1.25,1.6,2][w]+'×':waves[w],t+' BPM',v+'%'][i]+' · click or drag'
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
function hit(i,amp=.65){
if(!ctx){
try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.connect(ctx.destination);display()}
ctx.resume()
let osc=ctx.createOscillator(),g=ctx.createGain(),now=ctx.currentTime
osc.type=terrain?"sine":waves[values[0]];osc.frequency.value=261.626*2**(i/12)
g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(amp,now+.012);g.gain.exponentialRampToValueAtTime(.0001,now+1.2)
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
function loop(){if(terrain){advance();return}hit([0,7,12,16,14,7,4,7,5,9,12,16,14,12,9,7][step++%16]);timer=setTimeout(loop,30000/values[1])}
function toggle(){if(timer){clearTimeout(timer);cancelAnimationFrame(animation);timer=null}else loop()
$('#play').setAttribute('aria-pressed',!!timer);$('#play').setAttribute('aria-label',timer?'Pause loop':'Play loop')}
$('#play').onclick=toggle
$('#stop').onclick=()=>{if(timer)toggle();position=progress=step=phase=current=0;if(terrain&&route.length){relief();paint()}$('#note').textContent='C4';draw();if(ctx){ctx.close();ctx=master=null}}
onkeydown=e=>{if(dialog.open||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return
let i=letters.indexOf(e.key.toLowerCase());if(i>=0)hit(i)}
document.onvisibilitychange=()=>{if(document.hidden&&timer)toggle()}

$('.guide').ontoggle=()=>{if(terrain)paint()}
loadTerrain().catch(()=>{$('#terrain').textContent='offline';$('#terrain').title='Map unavailable. Reload to retry.'})
