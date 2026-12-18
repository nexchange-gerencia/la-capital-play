// Señales sonoras sintetizadas localmente. No se crea audio antes de un gesto.
let audioWar, audible=false, nextImpact=0
try{audible=localStorage.getItem('vado-sonido')==='1'}catch{}
function unlockWar(){
 if(!audible)return
 try{
  let Engine=window.AudioContext||window.webkitAudioContext
  if(!Engine)return
  if(!audioWar)audioWar=new Engine()
  if(audioWar.state==='suspended')audioWar.resume().catch(()=>{})
 }catch{}
}
function chime(type){
 const a=audioWar
 if(!audible||!a||a.state!=='running')return
 const t=a.currentTime
 if(['steel','bow'].includes(type)){
  if(t<nextImpact)return
  nextImpact=t+.11
 }
 const sounds={
  steel:[[125,45,.11,.055],[1250,795,.12,.018],[2120,1470,.08,.01]],
  bow:[[790,170,.15,.023],[295,124,.09,.035]],
  mark:[[400,320,.06,.035],[670,645,.06,.02,.045]],
  charge:[[165,176,.35,.053],[220,226,.35,.049,.18],[330,332,.49,.04,.39]],
  start:[[110,73,.16,.06],[147,98,.18,.055,.15],[220,220,.39,.04,.3]],
  loss:[[185,174,.4,.04],[146,132,.5,.04,.28],[110,87,.8,.04,.55]],
  win:[[220,220,.35,.048],[277,277,.33,.042,.17],[330,330,.35,.043,.35],[440,440,.74,.044,.53]]
 }
 for(let [from,to,d,v,wait=0] of sounds[type]||[]){
  const src=a.createOscillator(),gain=a.createGain(),at=t+wait
  src.type=from>1000?'sine':'triangle'
  src.frequency.setValueAtTime(from,at);src.frequency.exponentialRampToValueAtTime(to,at+d)
  gain.gain.setValueAtTime(.0001,at);gain.gain.linearRampToValueAtTime(v,at+.012);gain.gain.exponentialRampToValueAtTime(.0001,at+d)
  src.connect(gain);gain.connect(a.destination);src.start(at);src.stop(at+d+.01)
 }
}
function soundLabel(){
 for(let k of ['warAudio','duelAudio']){
  const e=$(k);if(!e)continue
  e.textContent=audible?'♫ Sí':'♫ No';e.setAttribute('aria-pressed',audible);e.setAttribute('aria-label','Sonido de guerra')
 }
}
function switchWarSound(){
 audible=!audible
 try{localStorage.setItem('vado-sonido',audible?'1':'0')}catch{}
 unlockWar();soundLabel();chime('mark')
}
document.addEventListener?.('pointerdown',unlockWar,{passive:true})
document.addEventListener?.('keydown',unlockWar)
function nearestGroup(list,pt,limit){
 return list.filter(u=>dist(u,pt)<limit).sort((a,b)=>dist(a,pt)-dist(b,pt))[0]
}
function releaseGrip(f){
 f.drag=null
 if(f.hero)f.hero.axis=null
}
function linkTouch(f){
 const el=$('arena')
 function coords(e){
  const b=el.getBoundingClientRect()
  return {x:Math.max(0,Math.min(960,(e.clientX-b.left)*960/b.width)),y:Math.max(0,Math.min(540,(e.clientY-b.top)*540/b.height))}
 }
 el.oncontextmenu=e=>e.preventDefault()
 el.onpointerdown=e=>{
  if(f.drag||e.button>0||f!==fight)return
  const start=coords(e),near=nearestGroup(army(f,1),start,64)
  f.drag={id:e.pointerId,start,end:start,x:e.clientX,y:e.clientY,source:near,hero:f.pick===4,live:false}
  el.setPointerCapture?.(e.pointerId)
 }
 el.onpointermove=e=>{
  let d=f.drag
  if(!d||d.id!==e.pointerId||fight!==f)return
  d.end=coords(e)
  const dx=e.clientX-d.x,dy=e.clientY-d.y,len=Math.hypot(dx,dy)
  if(!d.live&&len<7)return
  if(!d.live&&!d.hero&&d.source)pickUnit(d.source.i)
  d.live=true
  if(d.hero&&!f.hero.down&&!f.paused){
   f.hero.goal=f.hero.mark=null
   f.hero.axis=len>6?[dx/len,dy/len]:null
  }
 }
 el.onpointerup=e=>{
  const d=f.drag
  if(!d||d.id!==e.pointerId||fight!==f)return
  const pt=coords(e)
  releaseGrip(f)
  if(d.live&&d.hero&&!f.paused)return
  if(d.hero&&f.hero.down)return
  if(d.live&&d.source?.hp<=0)return
  commandAt(pt.x,pt.y,d.live)
  chime('mark')
 }
 el.onpointercancel=el.onlostpointercapture=e=>{if(f.drag?.id===e.pointerId)releaseGrip(f)}
}
function drawGrip(f){
 const d=f.drag
 if(!d?.live)return
 let a=d.start,b=d.end
 if(d.hero&&!f.paused){
  dot(a.x,a.y,55,'#06162488');dot(a.x,a.y,47,'#a7d8fc55')
  let [x,y]=f.hero.axis||[0,0];dot(a.x+x*37,a.y+y*37,20,'#fff1ba')
 }else{
  const aim=nearestGroup(army(f,-1),b,66),t=aim||b,c=aim?'#ff8d6f':'#ffe08a'
  path([[a.x,a.y],[t.x,t.y]],'#142334',8);path([[a.x,a.y],[t.x,t.y]],c,4)
  p.beginPath();p.arc(t.x,t.y,40,0,7);p.lineWidth=4;p.strokeStyle=c;p.stroke()
  label(aim?'Atacar':forest(t)?'Cobertura':high(t)?'Altura':'Marchar',Math.max(80,Math.min(875,t.x)),t.y<80?t.y+74:t.y-56,c,25)
 }
}
function flight(e){
 let t=1-e.tt/.32
 if(!e.sounded){chime(e.flank?'charge':e.bow?'bow':'steel');e.sounded=true}
 if(e.bow&&t<.76){
  let r=t/.76
  for(let j=-1;j<=1;j++){
   let x=e.x+(e.a-e.x)*r,y=e.y+(e.b-e.y)*r-32*Math.sin(r*Math.PI)+j*10
   let a=Math.atan2(e.b-e.y-100*Math.cos(r*Math.PI),e.a-e.x)
   path([[x-21*Math.cos(a),y-21*Math.sin(a)],[x,y]],'#392e24',5)
   path([[x-20*Math.cos(a),y-20*Math.sin(a)],[x,y]],'#fff4c3',2)
   dot(x,y,3,'#fff')
  }
 }else{
  let r=e.bow?(t-.76)/.24:t
  for(let i=0;i<9;i++){
   let a=i*2.4,x=Math.cos(a),y=Math.sin(a),h=(e.flank?84:44)*r
   path([[e.a+x*h,e.b+y*h],[e.a+x*(h+10),e.b+y*(h+10)]],i%2?'#fff1ac':'#ffab53',3)
  }
  dot(e.a,e.b,Math.max(0,11*(1-r)),'#ffebae')
 }
 if(e.flank)label('¡Carga!',e.a,e.b-58,'#ffcc71',24)
}
function squadArt(u,c,j,x,y){
 const f=u.face,phase=u.walk*.22+j,i=u.i
 p.save();p.translate(Math.round(x),Math.round(y));p.scale(f,1)
 p.fillStyle='#17273677';p.beginPath();p.ellipse(0,7,i===2?15:10,5,0,0,7);p.fill()
 if(i===2){
  for(let k of [-1,1])rect(k*7+Math.sin(phase)*k*3,1,4,9,'#352429')
  rect(-13,-6,25,11,'#602d1c');rect(-11,-6,20,6,'#a1532d')
  rect(7,-14,8,15,'#87492b');rect(10,-13,10,7,'#b66c3e');rect(14,-12,3,2,'#fff6c3')
  rect(-15,-5,5,10,'#34232b');rect(-6,-7,13,8,c);p.translate(0,-9)
 }else for(let k of [-1,1])rect(k*4-2+Math.sin(phase)*k*2,1,4,7,'#222739')
 rect(-6,-10,12,14,'#162335');rect(-5,-9,10,10,c);rect(-5,-3,10,2,'#775030')
 rect(-4,-16,9,7,'#ffc087');rect(-5,-19,10,6,'#263847');rect(-4,-18,8,3,i===1?c:'#e2ebdd')
 rect(1,-14,4,2,'#162335')
 if(i===1){
  path([[7,-17],[13,-9],[7,0]],'#542c1c',3);path([[7,-17],[3,-9],[7,0]],'#e7d4af',1)
  rect(1,-9,16,2,'#f8deb0')
 }else{
  const tilt=u.wait>.85?7:0
  path([[3,1],[i===2?28:15,-21+tilt]],'#4b3426',4)
  path([[6,-3],[i===2?28:15,-21+tilt]],'#fff1c9',2)
  dot(-2,-4,7,fight.guard&&u.side===1?'#fff99b':'#233349')
  dot(-2,-4,5,c);rect(-3,-7,2,7,'#faefc3')
 }
 p.restore()
}
