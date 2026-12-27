const el=id=>document.getElementById(id)
const faces=['☻','🦊','🐼','🦄','🐯','😎','🎧','🪩','🚀','🌴']
for(const f of faces)el('face').add(new Option(f,f))
el('face').value=faces.includes(localStorage.rondaFace)?localStorage.rondaFace:'☻'
el('nick').value=localStorage.rondaName||''
function saveProfile(){
 localStorage.rondaFace=el('face').value
 localStorage.rondaName=el('nick').value.trim()
}
el('nick').oninput=el('face').onchange=saveProfile
function message(s){el('notice').textContent=s}
let promptInstall,stream
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>message('Necesitas conexión para instalar la app.'))
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptInstall=e})
if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)el('install').hidden=el('guide').hidden=true
el('install').onclick=async()=>{
 if(promptInstall){await promptInstall.prompt();promptInstall=null;return}
 el('guide').open=true;el('guide').scrollIntoView({behavior:'smooth'})
}
function connect(raw){
 try{
  const url=new URL(raw.trim())
  if(!/^https?:$/.test(url.protocol)||url.username||url.password||url.hash||url.search||
   !/^\/[a-f0-9]{32}\/?$/.test(url.pathname)||
   !/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)\d{1,3}(\.\d{1,3}){1,2}$/.test(url.hostname)||
   !/^(878[89]|879\d|880\d)$/.test(url.port))throw Error()
  saveProfile()
  url.pathname=url.pathname.replace(/\/?$/,'/')
  sessionStorage.room89=url.href
  location.assign('./fiesta.html')
 }catch{message('Usa el QR «Conectar» de Ronda Windows o pega el enlace de invitados de la red local.')}
}
el('form').onsubmit=e=>{e.preventDefault();connect(el('link').value)}
if(localStorage.last89){
 el('last').hidden=false
 el('lastTitle').textContent=localStorage.title89||'Mi fiesta'
 el('resume').onclick=()=>connect(localStorage.last89)
 el('forget').onclick=()=>{delete localStorage.last89;delete localStorage.title89;el('last').hidden=true}
}
const video=document.querySelector('video'),canvas=document.createElement('canvas')
const ctx=canvas.getContext('2d',{willReadFrequently:true})
function stop(){
 stream?.getTracks().forEach(t=>t.stop())
 stream=null;video.srcObject=null;el('camera').close()
}
function read(){
 if(!stream)return
 if(video.videoWidth){
  const size=Math.min(video.videoWidth,video.videoHeight)
  canvas.width=canvas.height=Math.min(size,780)
  ctx.drawImage(video,(video.videoWidth-size)/2,(video.videoHeight-size)/2,size,size,0,0,canvas.width,canvas.height)
  const code=jsQR(ctx.getImageData(0,0,canvas.width,canvas.height).data,canvas.width,canvas.height)
  if(code){stop();connect(code.data);return}
 }
 setTimeout(read,160)
}
el('scan').onclick=async()=>{
 message('')
 el('scan').disabled=true
 try{
  stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false})
  el('camera').showModal();video.srcObject=stream;await video.play();read()
 }catch{stop();message('Permite el acceso a la cámara o introduce el enlace del DJ.');el('manual').open=true}
 finally{el('scan').disabled=false}
}
el('cancel').onclick=el('camera').oncancel=stop
window.addEventListener('pagehide',stop)
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
