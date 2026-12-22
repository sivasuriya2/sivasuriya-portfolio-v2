const $ = selector => document.querySelector(selector)
const root = document.documentElement
const zone = {timeZone:'Asia/Kolkata'}
const clock = new Intl.DateTimeFormat('en-US',{...zone,hour:'numeric',minute:'2-digit'})
const calendar = new Intl.DateTimeFormat('en-GB',{...zone,weekday:'short',day:'numeric',month:'short',year:'numeric'})
function tick(){
  const now = new Date()
  $('time').textContent = clock.format(now)
  $('#date').textContent = calendar.format(now)
}
tick()
setInterval(tick,1000)
$('#theme').onclick = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
  try { localStorage.theme = root.dataset.theme } catch {}
}
$('#links').append($('.social').cloneNode(true))
if(matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)').matches){
  addEventListener('pointermove', e => {
    if(innerWidth > 790) $('.art').style.translate = (e.clientX/innerWidth-.5)*38+'px '+(e.clientY/innerHeight-.5)*32+'px'
  })
}
const projects = [
  ['ThirdSpace','I built ThirdSpace in Rust and Tauri for Windows. You can chat with Mimi and check RAM usage, available storage and battery status from the desktop.','thirdspace-desktop'],
  ['Deepfake Detection','A single frame can look convincing even when the movement between frames looks wrong. I developed an LSTM model that reads a sequence of video frames and uses patterns across time to flag potentially manipulated videos.','deepfake-detection'],
  ['CreaHub','I ran end-to-end manual tests on mobile devices and on desktop in Chrome and Brave. I followed the same user journeys across platforms, comparing navigation, interface elements and how each screen responded.\n\nI documented bugs and checked application behavior across platforms so the team could see where the experience differed.']
]
const dialog = $('dialog')
document.querySelectorAll('[data-project]').forEach(button => {
  button.onclick = () => {
    const [name,details,repo] = projects[button.dataset.project]
    $('dialog h3').textContent = name
    $('dialog p').textContent = details
    $('dialog a').href = repo ? 'https://github.com/sivasuriya2/'+repo : 'mailto:sivasuriyasm@gmail.com?subject=CreaHub%20testing'
    $('dialog a').textContent = repo ? 'View on GitHub' : 'Ask about testing'
    dialog.showModal()
  }
})
dialog.onclick = e => {
  if(e.target===dialog && !dialog.matches(':hover')) dialog.close()
}
let audio, enabled=false
function chime(){
  if(!enabled) return
  const start = audio.currentTime
  ;[523.25,783.99,987.77].forEach((frequency,i)=>{
    const oscillator=audio.createOscillator(), volume=audio.createGain()
    oscillator.frequency.value=frequency
    const t=start+i*.07
    volume.gain.setValueAtTime(0,t)
    volume.gain.linearRampToValueAtTime(.035,t+.02)
    volume.gain.exponentialRampToValueAtTime(.0001,t+.7)
    oscillator.connect(volume).connect(audio.destination)
    oscillator.start(t)
    oscillator.stop(t+.75)
  })
}
$('#sound').onclick=()=>{
  audio ??= new AudioContext()
  audio.resume()
  enabled=!enabled
  $('#sound').setAttribute('aria-pressed',String(enabled))
  $('#sound').lastChild.textContent = enabled ? 'Sound on' : 'Sound off'
  if(!enabled) audio.suspend()
}
document.addEventListener('click',e=>{if(e.target.closest('button,a')) chime()})
