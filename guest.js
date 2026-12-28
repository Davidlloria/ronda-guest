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
if(location.protocol==='https:'&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>message('Necesitas conexión para instalar la app.'))
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptInstall=e})
if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)el('install').hidden=el('guide').hidden=true
el('install').onclick=async()=>{
 if(promptInstall){await promptInstall.prompt();promptInstall=null;return}
 el('guide').open=true;el('guide').scrollIntoView({behavior:'smooth'})
}
async function connect(raw){
 try{
  const url=new URL(raw.trim())
  if(!/^https?:$/.test(url.protocol)||url.username||url.password||url.hash||url.search||
   !/^\/[a-f0-9]{32}\/?$/.test(url.pathname)||
   !/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)\d{1,3}(\.\d{1,3}){1,2}$/.test(url.hostname)||
   !/^(878[89]|879\d|880\d)$/.test(url.port))throw Error()
  saveProfile()
  url.pathname=url.pathname.replace(/\/?$/,'/')
  sessionStorage.room89=url.href
  if(location.protocol==='http:'&&url.origin!==location.origin){
   message('Este acceso pertenece a otro DJ. Abre el nuevo QR de instalación local.');return
  }
  // Load only the bundled, same-origin view. Keep the installed top-level URL.
  const view=document.createElement('iframe')
  view.title='Ronda Guest · Fiesta'
  view.allow='camera; fullscreen'
  view.src='./fiesta.html'
  view.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;background:#100c21;z-index:10'
  document.querySelector('main').hidden=true
  document.body.append(view)
  window.addEventListener('message',e=>{
   if(e.origin===location.origin&&e.source===view.contentWindow&&e.data==='leave12')location.reload()
  })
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
 if(!navigator.mediaDevices?.getUserMedia){el('qrPhoto').click();return}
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

el('qrPhoto').onchange=async e=>{
 const file=e.target.files[0];e.target.value=''
 if(!file)return
 const img=new Image(),src=URL.createObjectURL(file)
 try{
  img.src=src;await img.decode()
  const scale=Math.min(1,1500/Math.max(img.width,img.height))
  canvas.width=img.width*scale;canvas.height=img.height*scale
  ctx.drawImage(img,0,0,canvas.width,canvas.height)
  const code=jsQR(ctx.getImageData(0,0,canvas.width,canvas.height).data,canvas.width,canvas.height)
  if(!code)throw Error()
  connect(code.data)
 }catch{message('No se distingue el QR. Acércate y encuadra solo el código de la fiesta.')}
 finally{URL.revokeObjectURL(src)}
}
if(location.protocol==='http:'){
 el('scan').textContent='Fotografiar QR de la fiesta'
 el('notice').textContent='La foto del QR se procesa solo en tu móvil.'
}
