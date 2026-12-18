// Episodio autónomo. El tiempo del río solo avanza durante la travesía.
const ports={teo:[86,80],act:[554,80],home:[320,530]}
const distance=(boat,[x,y])=>Math.hypot(boat.x-x,boat.y-y)
function crossing(ally){
 return {ally,x:320,y:530,t:0,teo:false,act:false,heat:0,scars:0,
  cooldown:0,boost:0,target:null,phase:'river',started:false}
}
function lamps(g){
 const rows=[[175,210,1.05,0],[325,245,.8,2],[435,185,1.2,4]]
 if(g.ally==='mara')rows.splice(1,1)
 return rows.map(([y,width,speed,offset])=>[320+width*Math.sin(speed*g.t+offset),y,g.teo?91:72])
}
function sprint(g){
 if(g.phase!=='river'||g.cooldown>0)return
 g.boost=.48
 g.cooldown=g.ally==='aldo'?2:4
}
function pursuit(g,dt){
 const hunter=g.hunter
 if(!hunter)return false
 const gap=distance(g,[hunter.x,hunter.y])
 hunter.angle=Math.atan2(g.x-hunter.x,hunter.y-g.y)
 if(gap<34){
  // La patrulla necesita volver al muelle para cargar otro arpón.
  hunter.x=320;hunter.y=36
  return true
 }
 const speed=g.act?132:116
 hunter.x+=dt*speed*(g.x-hunter.x)/gap
 hunter.y+=dt*speed*(g.y-hunter.y)/gap
 return false
}
function advance(g,dt,dx,dy){
 if(g.phase!=='river')return
 const manual=dx||dy
 if(manual)g.target=null
 else if(g.target){dx=g.target[0]-g.x;dy=g.target[1]-g.y}
 const d=Math.hypot(dx,dy)
 if(d)g.started=true
 if(!g.started)return
 g.t+=dt
 const step=Math.min(dt*(g.boost>0?360:128),manual?Infinity:d)
 if(d){
  g.x=Math.max(24,Math.min(616,g.x+dx/d*step))
  g.y=Math.max(35,Math.min(562,g.y+dy/d*step))
 }
 if(!manual&&d<=step)g.target=null
 g.cooldown=Math.max(0,g.cooldown-dt)
 g.boost=Math.max(0,g.boost-dt)
 const lit=lamps(g).some(([x,y,r])=>distance(g,[x,y])<r)
 g.heat=Math.max(0,g.heat+dt*(lit?1:-.65))
 if(g.t>=24){g.phase='late';return}
 if(pursuit(g,dt)||g.heat>=.85){
  g.heat=0
  if(++g.scars===3){g.phase='lost';return}
 }
 for(const id of ['teo','act']){
  if(!g[id]&&distance(g,ports[id])<42){
   if(id==='teo')g.hunter={x:36,y:260,angle:0}
   g[id]=true;g.phase=id;g.target=null;g.boost=0;return
  }
 }
 if(g.teo&&distance(g,ports.home)<54)g.phase='trial'
}
function verdicts(g){
 const options=g.ally==='aldo'?
 [['Darle tu voto a Aldo','Teo queda libre. Aldo elige regente.','La primera deuda','Aldo alza la mano de Teo ante los nueve señores. «Mi nuevo capitán». Tu hijo te mira. Acabás de comprarle la vida con los próximos veinte años de la suya.']]:
 [['Dejar que Mara confiese','Tu hermana ocupa la celda de Teo.','La llave entre el pan','Mara confiesa haber abierto la presa. Teo vuelve a tu mesa. Cada mañana le lleva pan a su tía. Hoy viste que escondió una lima en la corteza.']]
 if(g.act)options.push(['Leer las dos caras del acta','El consejo anula la sentencia y juzga a tu padre.','El precio del apellido','Tu padre admite que mandó abrir la presa. Salvó los graneros de la casa a costa de los barrios del sur. Teo queda libre. Cuando los guardias vienen por el viejo, tu hijo les abre la puerta.'])
 options.push(['Huir con Teo río abajo','Abandonás tu casa y tu asiento en el consejo.','Dos nombres prestados','Al tercer día Teo se corta el pelo y se hace llamar pescador. '+(g.act?'Cosiste el acta al forro de su abrigo. Algún día podrá volver.':'En la capital ya acuñan monedas con el rostro de Aldo.')])
 return options
}

if(typeof document!=='undefined'){
 const el=id=>document.getElementById(id),canvas=el('water'),p=canvas.getContext('2d')
 const dialog=el('story'),keys=new Set()
 let g=crossing('aldo'),last=0
 function scene(kicker,title,text,choices){
  keys.clear()
  const panel=el('sceneText')
  panel.replaceChildren()
  function add(tag,value){
   const node=document.createElement(tag)
   node.textContent=value;panel.append(node);return node
  }
  add('small',kicker);add('h2',title);add('p',text)
  for(const [name,hint,action] of choices){
   const b=add('button',name)
   const note=document.createElement('em')
   note.textContent=hint;b.append(note);b.onclick=action
  }
  add('a','Volver al inicio').href='./'
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
  panel.querySelector('button').focus({preventScroll:true})
 }
 function resume(){g.phase='river';last=0;dialog.close()}
 let audio
 function bell(freq){
  if(!audio||audio.state!=='running')return
  const now=audio.currentTime
  for(const factor of [1,2.03,3.1]){
   const wave=audio.createOscillator(),volume=audio.createGain()
   wave.frequency.value=freq*factor
   volume.gain.setValueAtTime(.064/factor,now)
   volume.gain.exponentialRampToValueAtTime(.0001,now+1.6)
   wave.connect(volume).connect(audio.destination)
   wave.start();wave.stop(now+1.6)
  }
 }
 el('sound').onclick=()=>{
  if(!window.AudioContext)return
  audio??=new AudioContext()
  if(el('sound').textContent==='♫ Sí'){audio.suspend();el('sound').textContent='♫ No'}
  else{audio.resume().then(()=>bell(330));el('sound').textContent='♫ Sí'}
 }
 function start(ally){g=crossing(ally);draw();resume()}
 function council(){
  scene('Avaria   /   La última noche del rey','«Eira, reconocí la firma.»',
   'Tu hermana Mara te muestra la sentencia de muerte de Teo, tu hijo. «La firmó mi marido. Ayer. ¿Cómo sabía que el rey iba a ahogarse hoy?» Faltan tres campanadas para que saquen a Teo del muelle.',
   [['Confiar en Mara','Desvía una patrulla. Si volvés sin pruebas, va a confesarse culpable.',()=>start('mara')],
    ['Prometerle tu voto a Aldo','Su barca acelera cada 2 s en vez de 4. Quiere elegir al próximo regente.',()=>start('aldo')]])
 }
 function outcome(){
  const again=['Reintentar con la misma ayuda','Volvé al embarcadero.',()=>start(g.ally)]
  const restart=['Cambiar de aliado','Volvé a la noche del naufragio.',council]
  const back=['Seguir remando','El reloj se detiene mientras leés.',resume]
  const report=Math.ceil(24-g.t)+' s restantes · '+g.scars+'/3 impactos'
  if(g.phase==='lost'||g.phase==='late'){
   scene('Vado Real · Derrota',g.phase==='late'?'Sonó la tercera campana':'Las flechas abrieron el casco',
    (g.teo?'Teo salta al río. Los guardias lo recogen en la orilla.':'Desde el muelle, Teo ve caer tu estandarte.')+' Cruzá la luz con un impulso o esperá a que pase.',[again,restart])
  }else if(g.phase==='act'){
   scene(report,'El sello de tu padre','Al dorso de la sentencia hay una orden de abrir la presa para salvar los graneros de los Ordal. Tu padre la selló con su anillo. Alguien ya había elegido quién iba a pagar por él.',[[g.teo?'Llevar el acta al consejo':'Buscar a Teo',g.teo?'Volvé al embarcadero de abajo.':'Su celda está arriba a la izquierda.',resume]])
  }else if(g.phase==='teo'){
   scene(report,'«Mamá, yo tiré de la cadena.»','Teo se aferra al remo. «El abuelo dijo que ya habían evacuado las casas del sur». Suena el cuerno. La lancha roja viene a embestirte. Usá el impulso para escapar. Si llevás el acta, reman más rápido.',
   [['Volver con Teo',g.act?'Llevás el acta al juicio.':'Sin el acta vas a depender de tu aliado.',()=>{g.target=ports.home;resume()}],
    ...(!g.act?[['Desviarse al archivo','Arriba a la derecha. Necesitás tiempo para volver.',()=>{g.target=ports.act;resume()}]]:[])])
  }else if(g.phase==='trial'){
   scene('Consejo de los Nueve · '+(g.act?'Acta recuperada':'Sin pruebas'),'¿Quién paga por tu hijo?',
    (g.ally==='aldo'?'Aldo ya está sentado en tu silla. «Decí mi nombre y el chico se va a casa».':'Mara se quita los pendientes y te los da. «En la cárcel me los van a robar».')+
    (g.act?' Teo extiende el acta. Tu padre te pide que la quemes.':' El escribano exige el acta original.'),
    verdicts(g).map(([name,hint,end,story])=>[name,hint,()=>scene('El juicio del río · '+g.scars+' impactos',end,story,[restart,['Dirigir la guerra','Abrí Conquista con tus partidas habituales.',()=>location.href='guerra.html']])]))
  }else scene('Travesía · '+report,'En pausa','Rescatá a Teo y volvé al sur antes de los 24 segundos. El acta es opcional. Cada 8 segundos suena una campana. La luz roja atrae flechas. Salí del círculo para perder a los arqueros.',[back,restart])
 }
 function pause(){
  if(dialog.open)return
  g.phase='pause';outcome()
 }
 el('pause').onclick=pause
 el('dash').onclick=()=>sprint(g)
 dialog.oncancel=e=>{e.preventDefault();if(g.phase==='pause')resume()}
 document.onvisibilitychange=()=>{if(document.hidden)pause()}
 window.onblur=pause
 window.onkeydown=e=>{
  if(dialog.open)return
  const k=e.key.toLowerCase()
  if(k==='escape'||k==='p')return pause()
  if(k===' '||k.startsWith('arrow'))e.preventDefault()
  if(k===' '&&!e.repeat)sprint(g)
  keys.add(k)
 }
 window.onkeyup=e=>keys.delete(e.key.toLowerCase())
 function steer(e){
  const b=canvas.getBoundingClientRect()
  g.target=[(e.clientX-b.left)*640/b.width,(e.clientY-b.top)*600/b.height]
 }
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);steer(e)}
 canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))steer(e)}
 const axis=(a,b,c,d)=>Number(keys.has(a)||keys.has(b))-Number(keys.has(c)||keys.has(d))
 p.scale(1.5,1.5)
 function disk(x,y,r,fill,border){
  p.beginPath();p.arc(x,y,r,0,Math.PI*2);p.fillStyle=fill;p.fill()
  if(border){p.strokeStyle=border;p.lineWidth=2;p.stroke()}
 }
 function boat(x,y,color,angle){
  p.save();p.translate(x,y);p.rotate(angle)
  p.fillStyle='#060e16';p.fillRect(-21,-2,42,4)
  p.beginPath();p.moveTo(0,-23);p.quadraticCurveTo(20,-3,8,18);p.lineTo(-8,18);p.quadraticCurveTo(-20,-3,0,-23)
  p.closePath();p.fillStyle='#43261e';p.fill();p.strokeStyle=color;p.lineWidth=3;p.stroke()
  p.fillStyle=color;p.fillRect(-6,-8,12,16);p.restore()
 }
 function draw(){
  const grad=p.createLinearGradient(0,0,600,600)
  grad.addColorStop(0,'#14394a');grad.addColorStop(.6,'#0b2536');grad.addColorStop(1,'#164354')
  p.fillStyle=grad;p.fillRect(0,0,640,600)
  for(let i=0;i<490;i++){
   p.fillStyle=i%3?'#79cbcd26':'#07162277'
   p.fillRect((i*173+g.t*(9+i%16))%670-30,(i*i*11+i*53)%599,5+i%27,2)
  }
  for(const y of [0,566]){
   p.fillStyle='#08151f';p.fillRect(0,y,640,34)
   for(let x=0;x<640;x+=32){
    p.fillStyle='#35404a';p.fillRect(x,y+7,30,19)
    p.fillStyle='#727065';p.fillRect(x,y+7,30,3)
    if(x%128===0){disk(x+14,y+15,19,'#ffae4533');disk(x+14,y+15,4,'#ffd889')}
   }
  }
  for(const [id,[x,y]] of Object.entries(ports)){
   const active=id==='home'?g.teo:!g[id],c=active?'#ffdb8a':'#93a7b0'
   for(let i=0;i<7;i++){
    p.fillStyle=i%2?'#795238':'#956744';p.fillRect(x-27,(id==='home'?517:15)+i*11,54,10)
   }
   disk(x,y,42,active?'#fbb44025':'#06111c55',c)
   p.fillStyle='#081725';p.fillRect(x-53,y-17-(id==='home'?45:0),106,34)
   p.textAlign='center';p.font='bold 22px Georgia';p.fillStyle=c
   p.fillText(id==='home'?'SALIDA':id==='teo'?'TEO':'ACTA',x,y+7-(id==='home'?45:0))
  }
  for(const [x,y,r] of lamps(g)){
   const glow=p.createRadialGradient(x,y,3,x,y,r)
   glow.addColorStop(0,'#ffa04cbb');glow.addColorStop(1,'#ed3b262a')
   disk(x,y,r,glow,'#f87a64');boat(x,y,'#ff9374',Math.PI/2)
  }
  if(g.hunter){
   const h=g.hunter
   disk(h.x,h.y,34,'#a6273766','#ff7a68')
   boat(h.x,h.y,'#ff635b',h.angle)
   p.fillStyle='#ffb5a0';p.textAlign='center';p.font='bold 18px Georgia'
   p.fillText('CAZA',h.x,h.y+48)
  }
  if(g.target){
   p.strokeStyle='#edfffa';p.setLineDash([6,9]);p.beginPath();p.moveTo(g.x,g.y);p.lineTo(...g.target);p.stroke();p.setLineDash([])
   disk(...g.target,8,'#fff6','#fff')
  }
  disk(g.x,g.y,27,g.boost?'#95fff688':'#22e9e925','#7fffea')
  boat(g.x,g.y,'#c0fff7',g.heading||0)
  if(g.heat>0){
   p.fillStyle='#090f17';p.fillRect(g.x-29,g.y-36,58,8)
   p.fillStyle='#ff6244';p.fillRect(g.x-28,g.y-35,56*g.heat/.85,6)
  }
  el('alarm').textContent=Math.ceil(24-g.t)+' s · '+('♥'.repeat(3-g.scars))
  el('dash').disabled=g.cooldown>0
  el('dash').textContent=g.cooldown>0?'En '+Math.ceil(g.cooldown)+' s':'Impulso'
  const goal=(g.teo?'Volvé a SALIDA ↓':'Rescatá a TEO ↖')+(g.act?' · Acta a bordo':' · ACTA opcional ↗')
  if(el('goal').textContent!==goal)el('goal').textContent=goal
 }
 function frame(now){
  if(!dialog.open){
   const x=g.x,y=g.y,period=Math.floor(g.t/8),hits=g.scars
   advance(g,last?Math.min(.05,(now-last)/1000):0,axis('d','arrowright','a','arrowleft'),axis('s','arrowdown','w','arrowup'))
   if(Math.floor(g.t/8)>period)bell(196)
   if(g.scars>hits)bell(85)
   if(g.x!==x||g.y!==y)g.heading=Math.atan2(g.x-x,y-g.y)
   draw()
   if(g.phase!=='river')outcome()
  }
  last=now;requestAnimationFrame(frame)
 }
 draw();council();requestAnimationFrame(frame)
}
