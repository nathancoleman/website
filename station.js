const asset = theme === 'orange' ? 'station.svg' : 'station-' + theme + '.svg'
const iconURL = new URL(asset, document.currentScript.src).href
document.querySelector('#mark').src = iconURL
document.querySelector('link[rel=icon]').href = iconURL
const $=s=>document.querySelector(s),site='./'
const dialog=$('dialog')
document.querySelectorAll('[data-modal]').forEach(b=>b.onclick=()=>{
$('dialog div').innerHTML='<h2>get in touch</h2><p><a href="mailto:nathan.coleman@hey.com">nathan.coleman@hey.com</a></p>' + $('.social').outerHTML
dialog.showModal()})
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}

function openProject(){
 const card=document.getElementById(location.hash.slice(1))
 if(card?.matches('details')){
   card.open=true
   requestAnimationFrame(()=>card.scrollIntoView())
 }
}
openProject()
window.addEventListener('hashchange',openProject)
document.querySelectorAll('details[id]').forEach(card=>card.addEventListener('toggle',()=>{
 if(card.open) history.replaceState(null,'','#'+card.id)
 else if(location.hash==='#'+card.id)history.replaceState(null,'',location.pathname+location.search)
}))
