// Bastión explorable en dos ejes (P3): plaza medieval, interiores funcionales,
// NPCs reactivos al estado de Conquista, equipo de herrería y misión de Aldo.
let paseo = null
const B_W = 1120, B_H = 780, B_VW = 720, B_VH = 400
const B_PLACES = [
  { id:'mercado', name:'Mercado', x:160, y:215, w:150, h:92, doorX:235, doorY:325, roof:'#9f4638', district:'Comercial' },
  { id:'aserradero', name:'Aserradero', x:855, y:195, w:150, h:90, doorX:930, doorY:304, roof:'#5a4641', district:'Artesanal' },
  { id:'molino', name:'Molino', x:875, y:445, w:145, h:96, doorX:948, doorY:560, roof:'#536883', district:'Agrícola' },
  { id:'castillo', name:'Castillo', x:465, y:148, w:190, h:105, doorX:560, doorY:272, roof:'#3b4e63', district:'Noble' },
  { id:'taberna', name:'Taberna', x:140, y:465, w:165, h:96, doorX:222, doorY:580, roof:'#743635', district:'Comercial' },
  { id:'herreria', name:'Herrería', x:685, y:325, w:135, h:85, doorX:752, doorY:428, roof:'#4d3b38', district:'Artesanal' },
  { id:'cuartel', name:'Cuartel', x:305, y:565, w:160, h:92, doorX:385, doorY:676, roof:'#34546b', district:'Militar' },
  { id:'puerta', name:'Puerta al mapa', x:495, y:706, w:130, h:62, doorX:560, doorY:686, roof:'#4d5258', district:'Salida', gate:true }
]
const B_FOUNTAIN = { x:532, y:348, w:56, h:48, cx:560, cy:372 }
const B_WALLS = [
  { x:0, y:0, w:B_W, h:140 },
  B_FOUNTAIN,
  ...B_PLACES.filter(b => !b.gate).map(b => ({ x:b.x, y:b.y, w:b.w, h:b.h }))
]
const B_NPCS = [
  { id:'vera', name:'Vera', role:'Mercadera', x:198, y:332, homeX:198, homeY:332, body:'#be5540', hat:'#ead9b4',
    talk(w){
      if(!w.patio) return '«Tengo un recibo a nombre de '+family[w.c]+'. Entrá al Mercado y revisalo antes de que Varo mueva ficha».'
      if(w.patio==='recibo') return '«Ese recibo muestra que Aldo paga guardias con tu propio grano. El carpintero y el molinero pueden darte dos salidas».'
      return w.food<12 ? '«Escasea el grano en la plaza. Si falta cosecha, hasta los carreteros miran el precio del pan».' : '«La plaza respira mejor cuando los puestos tienen mercadería y guardias en la puerta».'
    }
  },
  { id:'patrulla', name:'Centinela', role:'Guardia de muralla', x:420, y:292, homeX:420, homeY:292, patrol:[340, 780], body:'#356278', hat:'#8aa0ad',
    talk(w){
      const owned = w.sites.filter(v=>v.side===1).length
      if(w.sites[0].n<12) return '«Quedan apenas '+w.sites[0].n+' hombres en Bastión. Conviene pasar por el Cuartel antes de marchar».'
      if(owned>=4) return '«'+owned+' plazas bajo nuestra bandera. La moral en la muralla está alta, mi señor».'
      return '«Los muros están en nivel '+w.sites[0].wall+'/3. Cada hilera de piedra frena un asalto entero».'
    }
  },
  { id:'tadeo', name:'Tadeo', role:'Carpintero', x:846, y:312, homeX:846, homeY:312, body:'#5e4736', hat:'#b9935a',
    talk(w){
      if(w.patio==='recibo') return '«La madera de abedul del norte copia cualquier sello, pero Aldo sabrá de dónde salió».'
      return '«'+village(w).jobs[1]+' familias trabajan hoy la sierra. Más madera significa muros más altos».'
    }
  },
  { id:'marta', name:'Marta', role:'Herrera', x:656, y:418, homeX:656, homeY:418, body:'#4a2f2e', hat:'#d5894b',
    talk(w){
      const f = forgeState(w)
      if(f.blade>=2 && f.mail) return '«Llevás mi mejor acero y cota templada. No hay guardia en Vado Real que te frene fácil».'
      return '«Pasá por la Herrería cuando juntes oro. Cada filo y cada malla que forjo van directo a tu combate en primera línea».'
    }
  },
  { id:'lino', name:'Lino', role:'Tabernero', x:264, y:584, homeX:264, homeY:584, body:'#6f333a', hat:'#42292d',
    talk(w){
      if(w.items.includes(5)) return '«Corre la voz de que '+family[w.c]+' ya está libre. Hasta los mercenarios brindan por tu casa».'
      if(w.oath) return '«En las mesas hablan bajo sobre el juramento de '+accords[w.c].house+'. No todos olvidan una promesa».'
      return '«Si querés saber por dónde va a golpear Varo, entrá a la Taberna y escuchá a los viajeros».'
    }
  },
  { id:'borja', name:'Borja', role:'Guardia de la puerta', x:505, y:688, homeX:505, homeY:688, body:'#2f4b5e', hat:'#b5b8ba',
    talk(w){
      const r = w.plan
      if(w.sites[8].side===1) return '«¡Vado Real resiste el asedio! El camino sur está abierto para llevar refuerzos».'
      if(r && !r.rest && !r.fake && w.sites[r.from].side===-1) return '«Llegaron jinetes agitados: dicen que Varo junta tropas en '+lands[r.from][0]+' hacia '+lands[r.to][0]+'».'
      return '«'+w.sites[0].n+' soldados listos en la guarnición. Cuando quieras volver al mando regional, cruzá la puerta».'
    }
  }
]
const voces = [
  '«Teo dibujaba un pez en los recibos. Mirá el de hoy. Alguien le sigue llevando comida».',
  '«Inés me enseñó a contar las raciones. Cobran por cuatro guardias que jamás vienen a comer».',
  '«Ese nudo es de Ivo. Lo hacen los marineros que quieren que registremos el cargamento».'
]
const FORGE_ITEMS = [
  { id:'blade1', name:'Hoja templada', cost:14, desc:'+10 daño en combate personal', owned:f=>f.blade>=1 },
  { id:'blade2', name:'Acero de campaña', cost:24, desc:'+20 daño total en combate personal', owned:f=>f.blade>=2 },
  { id:'mail', name:'Cota de malla', cost:16, desc:'+20 vida máxima y −2 daño recibido', owned:f=>!!f.mail },
  { id:'greaves', name:'Grebas ligeras', cost:12, desc:'+20 % velocidad en ciudad y batalla', owned:f=>!!f.greaves }
]

function forgeState(w){
  const l = commander(w)
  return w.forge ??= { blade:l.blade||0, mail:l.mail||0, greaves:l.greaves||0 }
}
function forgeSummary(w){
  const f = forgeState(w), parts = []
  if(f.blade===1) parts.push('Hoja templada (+10 daño)')
  if(f.blade>=2) parts.push('Acero de campaña (+20 daño)')
  if(f.mail) parts.push('Cota de malla (+20 vida, −2 daño)')
  if(f.greaves) parts.push('Grebas ligeras (+20 % vel.)')
  return parts.length ? '<strong>Equipo personal forjado</strong> · '+parts.join(' · ') : ''
}
function tavernData(w){
  return w.tavern ??= { scouted:false, sabotagedDue:0 }
}
function disponiblePatio(w){
  return !!w && w.sites[0].side===1 && !w.end && !w.event
}
function tratoPatio(w,lugar){
  if(!disponiblePatio(w))return false
  if(!w.patio && lugar===0){
    w.patio='recibo'
    w.log='Encontraste un recibo con el sello de Aldo en el mercado.'
  }else if(w.patio==='recibo' && lugar===1 && w.sites[3].side!==1 && w.sites[3].n>1){
    const n=Math.min(3,w.sites[3].n-1)
    w.sites[3].n-=n
    w.patio='falso'
    w.log='La orden falsa dejó a Puente con '+w.sites[3].n+' tropas. Aldo sabe quién usó su sello.'
  }else if(w.patio==='recibo' && lugar===2 && w.food>=6){
    w.food-=6
    w.sites[0].n+=4
    w.patio='testigos'
    w.log='Cuatro carreteros se sumaron a la defensa de Bastión. El sello quedó en manos del consejo.'
  }else return false
  return true
}
function buyForge(id){
  if(!disponiblePatio(s))return false
  const f=forgeState(s), l=commander(s), item=FORGE_ITEMS.find(x=>x.id===id)
  if(!item||item.owned(f)||s.gold<item.cost)return false
  s.gold-=item.cost
  if(id==='blade1') f.blade=l.blade=1
  if(id==='blade2') f.blade=l.blade=2
  if(id==='mail'){ f.mail=l.mail=1; l.hp=Math.min(vitality(l),l.hp+20) }
  if(id==='greaves') f.greaves=l.greaves=1
  s.log='Forjaste '+item.name+' en la Herrería de Bastión.'
  saveWar();chime('steel');render();pistaPatio();return true
}
function swapMarket(kind){
  if(!disponiblePatio(s))return false
  if(kind==='grain'&&s.food>=10){ s.food-=10; s.gold+=6; s.log='Vendiste 10 de grano en el Mercado por 6 de oro.' }
  else if(kind==='wood'&&s.wood>=10){ s.wood-=10; s.gold+=6; s.log='Vendiste 10 de madera en el Mercado por 6 de oro.' }
  else return false
  saveWar();chime('mark');render();pistaPatio();return true
}
function recruitMil(pack){
  if(!disponiblePatio(s))return false
  if(pack===6){
    if(!buy(s,0,0))return false
    s.log='Reclutaste 6 levas en el Cuartel de Bastión.'
  }else if(pack===2&&s.gold>=4&&s.food>=4){
    s.gold-=4;s.food-=4;s.sites[0].n+=2
    s.log='Enganchaste 2 guardias en el Cuartel de Bastión.'
  }else return false
  saveWar();chime('mark');render();pistaPatio();return true
}
function tavernTip(){
  if(!disponiblePatio(s))return false
  const r=s.plan, tv=tavernData(s)
  if(!r||r.rest||r.fake||s.sites[r.from]?.side!==-1||tv.sabotagedDue===r.due||s.gold<8)return false
  s.gold-=8
  tv.scouted=true; tv.sabotagedDue=r.due
  r.n=Math.max(2,r.n-2)
  s.log='Informantes de la Taberna frenaron parte de la columna de '+lands[r.from][0]+' hacia '+lands[r.to][0]+'.'
  saveWar();chime('mark');render();pistaPatio();return true
}
function entrarPatio(){
  if(!disponiblePatio(s)||paseo)return
  paseo={
    x:560, y:445, vx:0, vy:0, face:1, walk:0, t:null,
    keys:{}, nudge:null, dest:null, joy:{dx:0,dy:0},
    dash:0, dashCool:0, dust:[], sparks:[],
    inside:null, talk:null, bag:false, near:null,
    cam:{x:200,y:175}
  }
  pop.className='village'
  pop.innerHTML=
    '<div class="vhead"><h2>'+houses[s.c][0]+' · Bastión</h2><div>'+button('Inventario (I)','','togglePatioBag()')+button('Mapa (M)','','salirPatio(true)')+'</div></div>'+
    '<div id="bastionStats" class="bstats"></div>'+
    '<canvas id="courtyard" width="720" height="400" aria-label="Ciudad explorable de Bastión"></canvas>'+
    '<div class="bctrl">'+
      '<div id="bjoy" class="bjoy" aria-label="Joystick virtual"><div id="bknob" class="bknob"></div></div>'+
      '<div class="bacts">'+
        button('Interactuar (W)','','actuarPatio()',false,true)+
        button('Correr (D)','','triggerDash()')+
        button('Acción (A)','','accionPrincipalPatio()')+
        button('Volver (S)','','retrocederPatio()')+
      '</div>'+
    '</div>'+
    '<div class="bnav">'+B_PLACES.map(b=>button(b.name,'','caminarA("'+b.id+'")')).join('')+'</div>'+
    '<div id="pista" aria-live="polite"></div>'+
    '<p class="guide">Flechas para caminar · W entrar/hablar · A acción · D correr · I inventario · S salir · M mapa. Tocá el escenario para caminar hasta allí.</p>'
  bindBastionInput()
  pop.scrollTop=0
  updateBastionNear()
  pistaPatio()
}
function bindBastionInput(){
  const cv=$('courtyard')
  cv.onclick=e=>{
    if(!paseo||paseo.inside||paseo.bag||!e.currentTarget?.getBoundingClientRect)return
    const box=e.currentTarget.getBoundingClientRect()
    const sx=(e.clientX-box.left)*B_VW/box.width, sy=(e.clientY-box.top)*B_VH/box.height
    const wx=Math.max(30,Math.min(B_W-30,sx+paseo.cam.x)), wy=Math.max(152,Math.min(B_H-28,sy+paseo.cam.y))
    const hit=B_PLACES.find(b=>wx>=b.x-16&&wx<=b.x+b.w+16&&wy>=b.y-16&&wy<=b.y+b.h+32)
    paseo.talk=null
    if(hit){
      paseo.dest={x:hit.doorX,y:hit.doorY,placeId:hit.id,autoOpen:true}
    }else{
      const npc=B_NPCS.find(n=>Math.hypot(wx-n.x,wy-n.y)<34)
      paseo.dest=npc?{x:npc.x,y:npc.y+18,npcId:npc.id,autoOpen:true}:{x:wx,y:wy}
    }
    pistaPatio()
  }
  const joy=$('bjoy'), knob=$('bknob')
  if(joy&&joy.addEventListener){
    let activeId=null
    const updateJoy=(cx,cy)=>{
      if(!paseo||!joy.getBoundingClientRect)return
      const r=joy.getBoundingClientRect(), mx=r.left+r.width/2, my=r.top+r.height/2
      const dx=cx-mx, dy=cy-my, max=r.width*0.38, d=Math.hypot(dx,dy)
      const scale=d>max?max/d:1, px=dx*scale, py=dy*scale
      paseo.joy=d>6?{dx:dx/d,dy:dy/d}:{dx:0,dy:0}
      if(d>6){paseo.dest=null;paseo.talk=null}
      if(knob?.style) knob.style.transform='translate('+Math.round(px)+'px,'+Math.round(py)+'px)'
    }
    const resetJoy=()=>{
      activeId=null
      if(paseo) paseo.joy={dx:0,dy:0}
      if(knob?.style) knob.style.transform='translate(0px,0px)'
    }
    joy.onpointerdown=e=>{
      if(activeId!==null||!paseo)return
      activeId=e.pointerId
      joy.setPointerCapture?.(e.pointerId)
      updateJoy(e.clientX,e.clientY)
    }
    joy.onpointermove=e=>{ if(activeId===e.pointerId) updateJoy(e.clientX,e.clientY) }
    joy.onpointerup=joy.onpointercancel=joy.onlostpointercapture=e=>{ if(activeId===e.pointerId) resetJoy() }
  }
}
if(typeof document!=='undefined'&&document.addEventListener){
  document.addEventListener('keyup',e=>{
    if(paseo?.keys) delete paseo.keys[e.key.toLowerCase()]
  })
}
if(typeof window!=='undefined'&&window.addEventListener){
  window.addEventListener('blur',()=>{
    if(paseo){ paseo.keys={}; paseo.joy={dx:0,dy:0}; paseo.nudge=null }
  })
}
function salirPatio(mapa){
  paseo=null
  if(mapa)closeBase()
  else openBase()
}
function retrocederPatio(){
  if(!paseo)return
  if(paseo.bag){ paseo.bag=false; pistaPatio(); return }
  if(paseo.inside||paseo.talk){ paseo.inside=null; paseo.talk=null; chime('mark'); pistaPatio(); return }
  salirPatio(false)
}
function togglePatioBag(){
  if(!paseo)return
  paseo.bag=!paseo.bag
  paseo.keys={}; paseo.nudge=null
  chime('mark')
  pistaPatio()
}
function triggerDash(){
  if(!paseo||paseo.inside||paseo.bag||paseo.dashCool>0)return
  paseo.dash=0.22; paseo.dashCool=0.9
  chime('mark')
}
function caminarA(targetId){
  if(!paseo)return
  const place=typeof targetId==='number'?B_PLACES[targetId]:B_PLACES.find(b=>b.id===targetId)
  if(!place)return
  paseo.inside=null; paseo.talk=null; paseo.bag=false
  if(Math.hypot(paseo.x-place.doorX,paseo.y-place.doorY)<=46){
    paseo.x=place.doorX; paseo.y=place.doorY; paseo.dest=null
    updateBastionNear()
    pistaPatio()
    return
  }
  paseo.dest={x:place.doorX,y:place.doorY,placeId:place.id,autoOpen:false}
  pistaPatio()
}
function teclaPatio(e){
  if(!paseo)return
  const k=e.key.toLowerCase()
  if(!['arrowleft','arrowright','arrowup','arrowdown','a','d','w','s','i','m','escape'].includes(k))return
  e.preventDefault()
  if(k==='m')return salirPatio(true)
  if(k==='i'){ if(!e.repeat)togglePatioBag(); return }
  if(k==='s'||k==='escape'){ if(!e.repeat)retrocederPatio(); return }
  if(k==='w'){ if(!e.repeat)actuarPatio(); return }
  if(k==='a'){ if(!e.repeat)accionPrincipalPatio(); return }
  if(k==='d'){
    paseo.keys.d=true
    if(!e.repeat)triggerDash()
    return
  }
  if(paseo.inside||paseo.bag)return
  paseo.dest=null; paseo.talk=null
  paseo.keys[k]=true
  const dx=(k==='arrowright'?1:0)-(k==='arrowleft'?1:0)
  const dy=(k==='arrowdown'?1:0)-(k==='arrowup'?1:0)
  paseo.nudge={dx,dy,left:0.22}
}
function openPlace(id){
  if(!paseo)return
  const b=B_PLACES.find(p=>p.id===id)
  if(!b)return
  if(b.gate)return salirPatio(true)
  paseo.inside=id; paseo.talk=null; paseo.bag=false; paseo.keys={}; paseo.dest=null
  chime('mark')
  pistaPatio()
}
function actuarPatio(){
  if(!paseo)return
  if(paseo.bag){ paseo.bag=false; pistaPatio(); return }
  if(paseo.inside){
    return accionPrincipalPatio()
  }
  updateBastionNear()
  if(!paseo.near)return
  if(paseo.near.kind==='place'){
    const id=paseo.near.id
    if(id==='puerta') return salirPatio(true)
    openPlace(id)
  }else if(paseo.near.kind==='npc'){
    paseo.talk=paseo.near.id
    chime('mark')
    pistaPatio()
  }
}
function accionPrincipalPatio(){
  if(!paseo)return
  if(paseo.bag)return
  if(!paseo.inside){
    updateBastionNear()
    if(paseo.near?.kind==='place'){
      const id=paseo.near.id
      const idx=['mercado','aserradero','molino'].indexOf(id)
      if(idx>=0 && tratoPatio(s,idx)){ saveWar(); chime('mark'); render(); pistaPatio(); return }
      openPlace(id)
    }else if(paseo.near?.kind==='npc'){
      paseo.talk=paseo.near.id; pistaPatio()
    }
    return
  }
  const id=paseo.inside
  if(id==='mercado'){ if(tratoPatio(s,0)){ saveWar(); chime('mark'); render() } }
  else if(id==='aserradero'){ if(tratoPatio(s,1)){ saveWar(); chime('mark'); render() } }
  else if(id==='molino'){ if(tratoPatio(s,2)){ saveWar(); chime('mark'); render() } }
  else if(id==='cuartel'){ recruitMil(6) }
  else if(id==='taberna'){ tavernTip() }
  else if(id==='herreria'){
    const f=forgeState(s)
    const next=FORGE_ITEMS.find(x=>!x.owned(f)&&s.gold>=x.cost)
    if(next) buyForge(next.id)
  }
  else if(id==='castillo'){ salirPatio(false); return }
  pistaPatio()
}
function collidesBastion(x,y){
  const r=13
  if(x<24||x>B_W-24||y<144||y>B_H-24)return true
  for(const b of B_WALLS){
    if(x+r>b.x && x-r<b.x+b.w && y+r>b.y && y-r<b.y+b.h)return true
  }
  return false
}
function moveBastionPlayer(dx,dy){
  if(dx&&!collidesBastion(paseo.x+dx,paseo.y)) paseo.x+=dx
  if(dy&&!collidesBastion(paseo.x,paseo.y+dy)) paseo.y+=dy
}
function updateBastionNear(){
  if(!paseo)return
  let best=null, min=56
  for(const b of B_PLACES){
    const d=Math.hypot(paseo.x-b.doorX,paseo.y-b.doorY)
    if(d<min){ min=d; best={kind:'place',id:b.id,name:b.name,dist:d} }
  }
  for(const n of B_NPCS){
    const d=Math.hypot(paseo.x-n.x,paseo.y-n.y)
    if(d<44 && d<min){ min=d; best={kind:'npc',id:n.id,name:n.name,dist:d} }
  }
  const prev=paseo.near?.id+':'+paseo.near?.kind
  const next=best?.id+':'+best?.kind
  paseo.near=best
  return prev!==next
}
function stepPaseo(dt,ms){
  const a=paseo
  a.dash=Math.max(0,a.dash-dt)
  a.dashCool=Math.max(0,a.dashCool-dt)
  const patr=B_NPCS.find(n=>n.patrol)
  if(patr) patr.x=560+Math.sin(ms/2600)*200
  if(a.inside||a.bag)return
  let dx=(Number(!!a.keys.arrowright)-Number(!!a.keys.arrowleft))+(a.joy.dx||0)
  let dy=(Number(!!a.keys.arrowdown)-Number(!!a.keys.arrowup))+(a.joy.dy||0)
  if(!dx&&!dy&&a.nudge&&a.nudge.left>0){
    dx=a.nudge.dx; dy=a.nudge.dy; a.nudge.left=Math.max(0,a.nudge.left-dt)
    if(!a.nudge.left) a.nudge=null
  }
  const spd=185*(commander(s).greaves?1.2:1)*(a.keys.d?1.45:1)*(a.dash>0?2.05:1)
  if(dx||dy){
    const len=Math.hypot(dx,dy)
    const sx=(dx/len)*spd*dt, sy=(dy/len)*spd*dt
    const ox=a.x, oy=a.y
    moveBastionPlayer(sx,sy)
    if(dx) a.face=Math.sign(dx)
    if(a.x!==ox||a.y!==oy){ a.walk+=Math.hypot(a.x-ox,a.y-oy); if(a.dash>0&&a.dust.length<20)a.dust.push({x:a.x,y:a.y+4,t:0.35}) }
  }else if(a.dest){
    const tx=a.dest.x-a.x, ty=a.dest.y-a.y, d=Math.hypot(tx,ty)
    if(d<8){
      const arr=a.dest; a.dest=null
      if(arr.autoOpen&&arr.placeId) openPlace(arr.placeId)
      else if(arr.autoOpen&&arr.npcId){ a.talk=arr.npcId; chime('mark'); pistaPatio() }
      else if(updateBastionNear()) pistaPatio()
    }else{
      const stepLen=Math.min(d,spd*dt)
      const ox=a.x, oy=a.y
      moveBastionPlayer((tx/d)*stepLen,(ty/d)*stepLen)
      if(Math.abs(a.x-ox)<0.1&&Math.abs(ty)>4) moveBastionPlayer((a.x<B_FOUNTAIN.cx?-1:1)*stepLen*0.9,0)
      if(Math.abs(a.y-oy)<0.1&&Math.abs(tx)>4) moveBastionPlayer(0,(a.y<B_FOUNTAIN.cy?-1:1)*stepLen*0.9)
      if(tx) a.face=Math.sign(tx)
      a.walk+=Math.hypot(a.x-ox,a.y-oy)
    }
  }
  a.dust=a.dust.filter(p=>(p.t-=dt)>0)
  const targetCamX=Math.max(0,Math.min(B_W-B_VW,a.x-B_VW/2))
  const targetCamY=Math.max(0,Math.min(B_H-B_VH,a.y-B_VH/2))
  a.cam.x+=(targetCamX-a.cam.x)*0.22
  a.cam.y+=(targetCamY-a.cam.y)*0.22
  if(updateBastionNear()) pistaPatio()
}
function renderStatsBar(){
  const el=$('bastionStats')
  if(!el)return
  const h=commander(s)
  el.innerHTML='<span><b>'+s.gold+'</b> oro</span><span><b>'+s.wood+'</b> madera</span><span><b>'+s.food+'</b> grano</span><span><b>'+s.sites[0].n+'</b> guarnición</span><span>♥ <b>'+h.hp+'/'+vitality(h)+'</b></span>'
}
function patioBagHtml(){
  const h=commander(s), f=forgeState(s), items=s.items.filter(i=>i!==5)
  const docAldo=!s.patio?'Sin pistas aún (buscá en el Mercado)':s.patio==='recibo'?'Recibo de Aldo: grano desviado a Puente':s.patio==='falso'?'Sello falsificado en abedul (Puente debilitado)':'Testigos carreteros protegidos ante el consejo'
  const tv=tavernData(s)
  const rumor=tv.scouted?'Informantes activos en Taberna sobre movimientos de Varo':'Sin informes comprados en Taberna'
  return '<div class="rpg-sheet"><div class="rpg-face" style="background:url(corte.webp) '+s.c*50+'% 0/300% 200%;aspect-ratio:1"></div><div><strong>'+houses[s.c][0]+'</strong> · '+houses[s.c][1]+'<br>Nivel '+rank(h)+' ('+h.xp+' XP) · Salud '+h.hp+'/'+vitality(h)+'</div></div>'+
    '<p class="guide"><b>Equipo personal</b><br>• Arma: '+(f.blade===2?'Acero de campaña (+20 daño)':f.blade===1?'Hoja templada (+10 daño)':'Arma estándar')+'<br>• Armadura: '+(f.mail?'Cota de malla (+20 vida, −2 daño)':'Sin cota')+'<br>• Calzado: '+(f.greaves?'Grebas ligeras (+20 % vel.)':'Botas de campaña')+(h.relic?'<br>• Reliquia: '+accords[s.c].gear+' ('+accords[s.c].buff+')':'')+'</p>'+
    '<p class="guide"><b>Botín del ejército</b> · '+(items.length?items.map(i=>loot[i]).join(', '):'Ninguno aún')+(s.items.includes(5)?' · Llave de hierro ('+family[s.c]+' libre)':'')+'</p>'+
    '<p class="guide"><b>Documentos y secretos</b><br>• '+docAldo+'<br>• '+rumor+'</p>'+
    button('Cerrar inventario (I / S)','','togglePatioBag()',false,true)
}
function pistaPatio(){
  if(!paseo)return
  renderStatsBar()
  if(paseo.bag){ $('pista').innerHTML=patioBagHtml(); return }
  if(paseo.inside){
    const id=paseo.inside, puente=s.sites[3], tv=tavernData(s), r=s.plan, f=forgeState(s)
    let title='', text='', btns=''
    if(id==='mercado'){
      title='Mercado · Puesto de Vera'
      if(!s.patio){
        text=s.items.includes(5)?'«'+family[s.c]+' reconoció la letra de Aldo en el recibo de los guardias».':voces[s.c]
        btns=button('Examinar el recibo (A)','','accionPrincipalPatio()',false,true)
      }else if(s.patio==='recibo'){
        text='El recibo confirma que Aldo paga a Puente con tu grano. Llevá esta prueba al Aserradero o al Molino.'
      }else{
        text='Vera atiende los puestos. Podés convertir excedentes de grano o madera en oro para el frente.'
      }
      btns+=button('Vender 10 grano → +6 oro','','swapMarket("grain")',s.food<10)+button('Vender 10 madera → +6 oro','','swapMarket("wood")',s.wood<10)
    }else if(id==='aserradero'){
      title='Aserradero · Taller de Tadeo ('+village(s).jobs[1]+' familias)'
      if(s.patio==='recibo'){
        const off=puente.side===1||puente.n<=1
        text='«Puedo tallar el sello en abedul. Cuando descubran el engaño, sabrán de qué bosque salió». También podés proteger a los testigos en el Molino.'
        btns=button(off?'Puente ya es tuyo o tiene 1 guardia':'Falsificar relevo · −'+Math.min(3,puente.n-1)+' tropas en Puente (A)','','accionPrincipalPatio()',off,true)
      }else if(s.patio==='falso'){
        text='Los guardias dejaron Puente. En la puerta de tu casa apareció una astilla de abedul con tu nombre.'
      }else{
        text='Sierras en marcha. Aquí podés traer el recibo de Aldo cuando lo encuentres en el Mercado.'
      }
    }else if(id==='molino'){
      title='Molino · Gaspar y los carreteros ('+village(s).jobs[2]+' familias'+(s.sites[0].farm?' · Granja activa':'')+')'
      if(s.patio==='recibo'){
        const off=s.food<6
        text='«Danos de comer hasta el juicio y defendemos la puerta». Tenés '+s.food+' de grano. Podés volver después de la cosecha.'
        btns=button('Dar refugio · −6 grano · +4 defensores en Bastión (A)'+(off?' · Falta grano':''),'','accionPrincipalPatio()',off,true)
      }else if(s.patio==='testigos'){
        text='Los cuatro carreteros juraron por tu casa. El consejo guarda el recibo bajo llave.'
      }else{
        text='Las aspas muelen grano para el Bastión. Con el recibo del Mercado, los carreteros podrían declarar.'
      }
    }else if(id==='taberna'){
      title='Taberna «El Ancla Rota»'
      const activeRaid=r&&!r.rest&&!r.fake&&s.sites[r.from]?.side===-1
      const aldoNote=s.patio==='recibo'?'<br><i>Rumor:</i> Un arriero susurra que el capataz de Puente teme una inspección del consejo.':s.patio==='falso'?'<br><i>Rumor:</i> Dicen que Aldo busca madera de abedul entre tus leñadores.':''
      if(s.sites[8].side===1){
        text='Los parroquianos hablan del asedio en Vado Real. Los mercenarios atacan por Puerto, Fragua y Atalaya.'+aldoNote
      }else if(activeRaid){
        const sab=tv.sabotagedDue===r.due
        text='El informante confirma una columna enemiga desde <b>'+lands[r.from][0]+'</b> rumbo a <b>'+lands[r.to][0]+'</b> en '+Math.ceil((r.due-s.t)/5)+' s ('+r.n+' tropas previstas).'+(sab?' Ya retrasamos sus reclutas.':'')+aldoNote
        if(!sab) btns=button('Sobornar informante (8 oro)','Desvía desertores: −2 tropas en esa incursión','tavernTip()',s.gold<8,true)
      }else{
        text='Las rutas de Varo están en calma por ahora. Vuelve antes de la próxima marcha para escuchar novedades.'+aldoNote
      }
    }else if(id==='cuartel'){
      title='Cuartel · Guarnición de Bastión ('+s.sites[0].n+' tropas · Defensa +'+armor(s,0)+')'
      text='Cada soldado reclutado aquí refuerza inmediatamente Bastión en el mapa estratégico.'
      btns=button('Reclutar levas +6 (10 oro · 12 grano)','Usa el tesoro real de Conquista','recruitMil(6)',!buy(s,0,0,true),true)+
           button('Enganchar +2 guardias (4 oro · 4 grano)','Refuerzo rápido de plaza','recruitMil(2)',s.gold<4||s.food<4)
    }else if(id==='herreria'){
      title='Herrería de Marta · Forja personal'
      text='Equipá a '+houses[s.c][0]+' con oro del reino. Las mejoras se ven en tu Inventario y afectan tu combate real en primera línea.'
      btns=FORGE_ITEMS.map(it=>button((it.owned(f)?'◆ ':'')+it.name+(it.owned(f)?' (Equipado)':' · '+it.cost+' oro'),it.desc,'buyForge("'+it.id+'")',it.owned(f)||s.gold<it.cost,!it.owned(f)&&s.gold>=it.cost)).join('')
    }else if(id==='castillo'){
      title='Castillo · Salón de '+accords[s.c].house
      text=houses[s.c][2]+'<br>Estado de casa: <b>'+houseLabel(s).replace('◆ ','')+'</b>'
      btns=button('Administrar familias y obras','','salirPatio(false)',false,true)+button('Abrir misión de casa','','salirPatio(true);housePanel()')
    }
    $('pista').innerHTML='<p class="guide"><b>'+title+'</b><br>'+text+'</p>'+btns+button('Salir a la plaza (S)','','retrocederPatio()')+(err?'<p>No se pudo guardar.</p>':'')
    return
  }
  if(paseo.talk){
    const npc=B_NPCS.find(n=>n.id===paseo.talk)
    if(npc){
      $('pista').innerHTML='<p class="guide"><b>'+npc.name+' · '+npc.role+'</b><br>'+npc.talk(s)+'</p>'+button('Seguir caminando (S)','','retrocederPatio()')
      return
    }
  }
  const n=paseo.near
  if(n){
    if(n.kind==='place'){
      const msg=n.id==='puerta'?'Salís directo al mapa estratégico de Conquista.':n.id==='mercado'&&!s.patio?'Vera tiene un recibo urgente con el sello de Aldo.':'Presioná W o Entrar para acceder a '+n.name+'.'
      $('pista').innerHTML='<p class="guide"><b>'+n.name+'</b><br>'+msg+'</p>'+button(n.id==='puerta'?'Salir al mapa (W)':'Entrar a '+n.name+' (W)','','actuarPatio()',false,true)
    }else{
      const npc=B_NPCS.find(x=>x.id===n.id)
      $('pista').innerHTML='<p class="guide"><b>'+npc.name+' · '+npc.role+'</b><br>Cerca para conversar.</p>'+button('Hablar con '+npc.name+' (W)','','actuarPatio()',false,true)
    }
    return
  }
  const hint=!s.patio?'Plaza Central · Caminá al Mercado (noroeste) para examinar el recibo de Aldo, o visitá Taberna, Herrería y Cuartel.':s.patio==='recibo'?'Tenés el recibo de Aldo. Llevá la prueba al Aserradero o al Molino al este de la plaza.':'Recorré Bastión: forjá equipo en la Herrería, reclutá en el Cuartel o buscá rumores en la Taberna.'
  $('pista').innerHTML='<p class="guide"><b>Plaza de Bastión</b><br>'+hint+'</p>'+(err?'<p>No se pudo guardar.</p>':'')
}
function drawBuildingWorld(b,t,cx,cy){
  const bx=b.x-cx, by=b.y-cy
  if(bx+b.w<-60||bx>B_VW+60||by+b.h<-80||by>B_VH+60)return
  rect(bx+6,by+b.h-4,b.w,14,'#0d181e66')
  rect(bx,by+18,b.w,b.h-18,'#423432')
  rect(bx+4,by+22,b.w-8,b.h-24,b.id==='castillo'?'#b5ac98':b.id==='herreria'?'#7d6e67':'#dfd0a8')
  if(b.id==='castillo'){
    for(let k of [0,b.w-26]){ rect(bx+k,by-22,26,b.h+22,'#7c7872'); rect(bx+k+4,by-18,16,b.h+16,'#b7b09d'); path([[bx+k-3,by-22],[bx+k+13,by-44],[bx+k+29,by-22]],'#2f4254') }
    rect(bx+b.w/2-18,by+b.h-42,36,42,'#4f2c27'); rect(bx+b.w/2-12,by+b.h-2,24,18,'#8a3335')
  }else if(b.gate){
    rect(bx,by,28,b.h,'#6d6a64'); rect(bx+b.w-28,by,28,b.h,'#6d6a64')
    rect(bx+28,by+8,b.w-56,16,'#4d4640'); rect(bx+32,by+24,b.w-64,b.h-24,'#222c34')
  }else{
    path([[bx-8,by+26],[bx+14,by-6],[bx+b.w-14,by-6],[bx+b.w+8,by+26]],b.roof)
    rect(bx+10,by+10,b.w-20,3,'#ffffff2c')
    rect(bx+b.w/2-14,by+b.h-36,28,36,'#58372e')
    for(let wx of [bx+18,bx+b.w-36]){ rect(wx,by+42,18,18,'#4f342d'); rect(wx+3,by+45,12,12,b.id==='taberna'||b.id==='herreria'?'#ffba52':'#e9be69') }
  }
  if(b.id==='mercado') for(let k=0;k<9;k++) rect(bx+10+k*14,by+24,14,10,k%2?'#efe3c7':'#bd523e')
  if(b.id==='aserradero') for(let k=0;k<3;k++){ rect(bx-22,by+42+k*9,36,7,'#7d4e2d'); dot(bx+14,by+45+k*9,4,'#ecc08e') }
  if(b.id==='molino'){
    const spin=village(s).jobs[2]>0?t*1.1:0
    for(let k=0;k<4;k++){
      const ang=spin+k*Math.PI/2
      path([[bx+b.w/2,by+16],[bx+b.w/2+44*Math.cos(ang),by+16+44*Math.sin(ang)]],'#3e2e2c',5)
      path([[bx+b.w/2+16*Math.cos(ang),by+16+16*Math.sin(ang)],[bx+b.w/2+40*Math.cos(ang),by+16+40*Math.sin(ang)]],'#faf0d2',8)
    }
    dot(bx+b.w/2,by+16,7,'#684938')
    if(s.sites[0].farm) for(let k=0;k<11;k++) rect(bx+b.w+6+k*5,by+58-(k%4),3,26,'#e3be4f')
  }
  if(b.id==='taberna'){
    rect(bx+b.w-28,by-22,12,24,'#4a3c3b')
    for(let k=0;k<3;k++){ const sy=((t*18+k*12)%26); dot(bx+b.w-22+Math.sin(t*2+k)*4,by-26-sy,5+sy*0.18,'#d7dde044') }
    rect(bx+12,by+34,20,14,'#d9a84e')
  }
  if(b.id==='herreria'){
    rect(bx+14,by-18,14,22,'#3c3636')
    for(let k=0;k<4;k++){ const sp=((t*35+k*9)%24); dot(bx+b.w-16+Math.sin(t*4+k)*6,by+b.h-18-sp,2.5,k%2?'#ffd56b':'#ff783a') }
    rect(bx+b.w-24,by+b.h-16,18,10,'#323840')
  }
  if(b.id==='cuartel'){
    const hc=['#53cbef','#f4bb4b','#d782cf'][s.c]
    rect(bx+16,by+30,4,34,'#382820'); path([[bx+20,by+30],[bx+40,by+35+Math.sin(t*4)*2],[bx+20,by+44]],hc)
  }
  if(!b.gate){
    dot(b.doorX-cx,b.doorY-cy-2,16,'#ffbb5224')
    dot(b.doorX-cx,b.doorY-cy-2,8,'#ffd97a33')
  }
  label(b.name,bx+b.w/2,by+b.h+20,'#f7e2a8',15)
}
function drawHeroBastion(x,y,walk,face,moving,dash){
  const bob=moving?Math.round(Math.abs(Math.sin(walk*0.18))*3):Math.round(Math.sin(walk*0.03))
  const c=s.c, f=forgeState(s)
  const cloak=['#2c6d91','#8c2f39','#2c6a62'][c]
  const tunic=['#53cbef','#f4bb4b','#d782cf'][c]
  const armorC=f.mail?'#b8c2cc':tunic
  p.save(); p.translate(Math.round(x),Math.round(y-bob)); p.scale(face,1)
  dot(0,12+bob,15,'#0b161b88')
  path([[-6,-12],[-17,6+Math.sin(walk*0.2)*2],[2,3]],cloak)
  for(const d of [-1,1]) rect(d*4-2+Math.sin(walk*0.22)*d*2,1,5,11,f.greaves?'#5b6772':'#232934')
  rect(-9,-15,18,17,'#172333')
  rect(-8,-14,16,15,armorC)
  rect(-8,-4,16,3,'#674429')
  rect(-7,-27,14,13,'#ffcf9b')
  if(c===0){
    rect(-8,-30,16,6,'#402924'); rect(-9,-26,4,10,'#402924')
    dot(-7,-5,7,'#dfe5eb'); dot(-7,-5,5,'#2e6a8d')
  }else if(c===1){
    rect(-8,-31,16,6,'#7a2632'); rect(-9,-28,18,3,'#f0c464')
    path([[-10,-16],[-14,-3],[-6,-3]],'#6f4727')
  }else{
    path([[-10,-26],[0,-35],[9,-26]],'#285c54')
    rect(-7,-27,14,4,'#402934')
  }
  rect(2,-23,3,3,'#2a2024')
  const bladeC=f.blade===2?'#99f1ff':f.blade===1?'#fff7d0':'#d8dde0'
  path([[7,-4],[15,-17]],bladeC,f.blade?4:3)
  if(dash>0){ p.beginPath(); p.arc(0,-10,20,0,7); p.strokeStyle='#ffe48a88'; p.lineWidth=3; p.stroke() }
  p.restore()
}
function drawInterior(ms){
  const t=ms/1000, id=paseo.inside, b=B_PLACES.find(x=>x.id===id)
  rect(0,0,B_VW,B_VH,'#171e26')
  rect(36,28,B_VW-72,B_VH-56,'#2d2524')
  rect(52,44,B_VW-104,136,id==='castillo'?'#57534e':id==='herreria'?'#423635':'#6b543e')
  rect(52,180,B_VW-104,B_VH-224,id==='castillo'?'#7c6c56':'#8e6a47')
  for(let x=72;x<B_VW-80;x+=70){ rect(x,44,12,136,'#3f2b22') }
  if(id==='castillo'){
    rect(B_VW/2-44,180,88,B_VH-224,'#7a262c')
    rect(B_VW/2-28,66,56,64,'#a38754')
    rect(B_VW/2-18,92,36,44,'#d5b262')
  }else if(id==='taberna'||id==='herreria'){
    rect(120,86,92,94,'#3a3536'); rect(140,122,52,58,'#1b1414')
    dot(166,154,18+Math.sin(t*7)*3,'#ff7f32'); dot(166,158,10,'#ffe17a')
    if(id==='taberna') for(let bx of [320,440,560]) dot(bx,250,24,'#5c3a28')
    if(id==='herreria'){ rect(320,235,44,24,'#313942'); dot(342,226,4+Math.sin(t*14)*2,'#ffd26b') }
  }else if(id==='cuartel'){
    for(let k=0;k<4;k++){ rect(150+k*110,92,48,54,'#3d4e5e'); path([[174+k*110,98],[174+k*110,136]],'#e6e2cf',3) }
  }else{
    rect(170,220,160,36,'#7d5432'); rect(410,220,150,36,'#7d5432')
  }
  drawHeroBastion(290,290,t*2,1,false,0)
  rect(440,265,20,24,b?b.roof:'#9f4638'); rect(442,248,16,16,'#ffd19f')
  label(b?b.name:'Interior',B_VW/2,68,'#ffe69e',22)
}
function dibujarPaseo(ms){
  const dt=paseo.t===null?0.016:Math.min(0.05,Math.max(0,(ms-paseo.t)/1000))
  paseo.t=ms
  stepPaseo(dt,ms)
  const previo=p
  p=$('courtyard').getContext('2d')
  if(paseo.inside){
    drawInterior(ms)
    p=previo
    return
  }
  const cx=Math.round(paseo.cam.x), cy=Math.round(paseo.cam.y), t=ms/1000, town=s.sites[0], v=village(s)
  rect(0,0,B_VW,B_VH,'#5e7442')
  for(let gx=-1;gx<8;gx++) for(let gy=1;gy<7;gy++){
    const sx=gx*160-cx, sy=gy*130-cy
    if((gx+gy)%2===0) rect(sx,sy,120,90,'#697f4a')
  }
  rect(190-cx,290-cy,760,390,'#7c776b')
  rect(235-cx,325-cy,670,310,'#938b79')
  rect(470-cx,260-cy,180,480,'#8d8574')
  rect(520-cx,660-cy,80,120,'#b59862')
  const wallH=36+town.wall*12
  rect(0,136-wallH-cy,B_W,wallH,'#585d5d')
  for(let wx=0;wx<B_W;wx+=34){
    rect(wx-cx,136-wallH-8-cy,18,10,'#c4bba2')
    rect(wx-cx,144-wallH-cy,30,6,'#92897a')
  }
  const hc=['#62defa','#f4bb4b','#d782cf'][s.c]
  for(const tx of [120,380,740,1000]){
    const sx=tx-cx, sy=136-wallH-cy
    rect(sx-18,sy-24,36,wallH+30,'#777168'); rect(sx-15,sy-22,20,wallH+26,'#c5bda8')
    path([[sx-22,sy-24],[sx,sy-48],[sx+22,sy-24]],'#394e61')
    rect(sx,sy-64,2,18,'#2b2d32'); path([[sx,sy-64],[sx+22,sy-60+Math.sin(t*4+tx)*3],[sx,sy-52]],hc)
  }
  for(const [tx,ty] of [[75,185],[1055,190],[65,400],[1065,390],[80,640],[1045,650],[430,210],[695,210]]){
    pine(tx-cx,ty-cy,42)
  }
  dot(B_FOUNTAIN.cx-cx,B_FOUNTAIN.cy-cy+4,30,'#0e1b2055')
  dot(B_FOUNTAIN.cx-cx,B_FOUNTAIN.cy-cy,26,'#9c9482')
  dot(B_FOUNTAIN.cx-cx,B_FOUNTAIN.cy-cy,19,'#3c8496')
  dot(B_FOUNTAIN.cx-cx,B_FOUNTAIN.cy-cy,5+Math.sin(t*5)*2,'#9ce8f7')
  for(const b of B_PLACES) drawBuildingWorld(b,t,cx,cy)
  for(let j=0;j<3;j++){
    const b=B_PLACES[j]
    for(let k=0;k<v.jobs[j];k++){
      const wx=b.doorX-34+k*17+Math.sin(t*2+j+k)*5-cx, wy=b.doorY+20+Math.cos(t*3+k)*3-cy
      rect(wx-4,wy-7,8,12,'#283138'); rect(wx-5,wy-8,10,9,['#be5540','#356278','#e8b145'][j])
      rect(wx-4,wy-15,8,7,'#ffc999')
    }
  }
  for(const n of B_NPCS){
    const nx=n.x-cx, ny=n.y-cy
    dot(nx,ny+10,10,'#0c151a66')
    rect(nx-6,ny-10,12,18,n.body); rect(nx-5,ny-21,10,11,'#ffd09c'); rect(nx-6,ny-23,12,5,n.hat)
    if(paseo.near?.id===n.id) label('!',nx,ny-30,'#ffe17a',18)
  }
  for(const d of paseo.dust) dot(d.x-cx,d.y-cy,4*(d.t/0.35),'#d9caa288')
  if(paseo.dest) dot(paseo.dest.x-cx,paseo.dest.y-cy,7+Math.sin(t*8)*2,'#ffe48088')
  const moving=!!(paseo.keys.arrowleft||paseo.keys.arrowright||paseo.keys.arrowup||paseo.keys.arrowdown||paseo.joy.dx||paseo.joy.dy||paseo.dest||paseo.nudge)
  drawHeroBastion(paseo.x-cx,paseo.y-cy,paseo.walk+(moving?0:t*20),paseo.face,moving,paseo.dash)
  if(paseo.near){
    const b=paseo.near.kind==='place'?B_PLACES.find(x=>x.id===paseo.near.id):B_NPCS.find(x=>x.id===paseo.near.id)
    const lx=(b.doorX??b.x)-cx, ly=(b.doorY??b.y)-cy-34
    label('[W] '+paseo.near.name,Math.max(85,Math.min(B_VW-85,lx)),Math.max(24,ly),'#ffeb9c',15)
  }
  p=previo
}
