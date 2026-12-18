'use strict'
let g,P,route=[],target=null,foes=[],pops=[],moving=false,face=2,block=0,slash=0,angle=0,inv=0,shake=0,hurt=0,cool=0,defCd=0,dashCd=0,keys=new Set(),lastTime=0,toastTime=0,pending=null,held=false,sto=100,ac,music=false,track,guardTime=0,healCd=0
const modal=$('modal'),dirs=[[0,-1],[-1,0],[0,1],[1,0]],saveKey='corona.05.',read=n=>{try{return JSON.parse(localStorage.getItem(saveKey+n))}catch{return null}},dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),cell=(x,y)=>({x:x+.5,y:y+.5}),por=(c,s)=>'<span class="port" style="--pos:'+c*50+'% '+s*100+'%"></span>',label=()=>oficios[g.j][g.sex],power=()=>17+(g.j===0?5:0)+g.weapon*5+(g.f.voice?6:0)+Math.floor(g.kills/4)*2
function tone(n,d=.15,v=.05,type='triangle',time=0){
if(!music||!ac)return
let osc=ac.createOscillator(),vol=ac.createGain(),t=ac.currentTime+time
osc.frequency.value=n;osc.type=type;osc.connect(vol);vol.connect(ac.destination)
vol.gain.setValueAtTime(0,t);vol.gain.linearRampToValueAtTime(v,t+.025);vol.gain.exponentialRampToValueAtTime(.0001,t+d);osc.start(t);osc.stop(t+d+.05)}
function toggleAudio(){
if(!ac){try{ac=new AudioContext()}catch{return}}
music=!music;ac.resume();clearInterval(track)
$('audio').textContent='♫　Sonido '+(music?'activo':'apagado');$('sound').textContent=music?'♫':'♪ ×'
let k=0
function phrase(){
if(document.hidden)return
let root=[146.83,116.54,130.81,110][k++%4]
tone(root/2,3.5,.06,'sine');[1,1.5,2,2.25,1.5,1.2].forEach((m,i)=>tone(root*m,1.4,.035,'triangle',i*.5))}
if(music){phrase();track=setInterval(phrase,3000)}else ac.suspend()}
$('audio').onclick=toggleAudio
function stop(){keys.clear();held=false;moving=false;route=[];target=null;document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'))}
function close(){modal.close();pending=null;stop();toastTime=0;$('toast').hidden=true}
function panel(top,title,body,options){
stop();pending=options;modal.innerHTML='<small>'+top+'</small><h2>'+title+'</h2>'+body
options.forEach(([a,b,fn,disabled],i)=>{let bt=document.createElement('button');bt.disabled=!!disabled;bt.innerHTML=a+(b?'<em>'+b+'</em>':'');if(options.length===1)bt.className='primary';bt.onclick=()=>{close();tone(392);fn?.()};modal.append(bt)})
let portrait=dignatarios.findIndex(a=>a[0].split(' ')[0]===title)
if(portrait>=0&&!body.includes('courtFace'))modal.querySelector('h2').insertAdjacentHTML('beforebegin',faceOf(portrait))
if(!modal.open)modal.showModal();modal.scrollTop=0
}
modal.oncancel=e=>{e.preventDefault();if(pending?.length===1)modal.querySelector(':scope > button').click()}
function help(){panel('Manual del caminante','Cómo jugar','<p><strong>Flechas</strong> para moverte. También podés tocar el suelo para caminar. El rombo dorado marca la historia. Las flechas del borde apuntan al próximo destino.</p><p><strong>W · Usar.</strong> Hablá o examiná lo que tengas cerca. Usá W otra vez para cerrar un diálogo. <strong>C · Corte.</strong> Consultá los vínculos e investigá un secreto o negociá un favor por capítulo. El rombo violeta ofrece un encargo opcional por capítulo. Los carteles guardan pruebas, los cofres tienen botín y el mercader lleva una estrella verde.</p><p><strong>A · Atacar.</strong> Acercate y mantené A para encadenar golpes. Apuntás al enemigo más cercano. La barra verde mide el aguante. En Veterano, los enemigos tienen 25% más de vida y hacen 40% más daño.</p><p><strong>S · Cubrir.</strong> Pulsá cuando el círculo rojo se achique. Una parada precisa aturde. <strong>D · Esquivar.</strong> Movete y pulsá D para salir del ataque. El ataque dorado de los jefes atraviesa el escudo.</p><p><strong>Q</strong> tónico · <strong>M</strong> mapa · <strong>J</strong> diario · <strong>Esc</strong> pausa. En combate el mapa y el diario esperan. Tu partida se guarda en este navegador.</p>',[['Entendido']])}
$('how').onclick=help
for(let i=0;i<50;i++){let e=document.createElement('i');e.style.cssText='left:'+Math.random()*100+'%;top:'+Math.random()*110+'%;animation-delay:-'+Math.random()*8+'s';$('stars').append(e)}
function goHome(){save();location.href='./'}
function home(){
let list=[0,1,2].map(read).filter(Boolean).sort((a,b)=>b.date-a.date)
$('continues').innerHTML=''
for(let a of list){let b=document.createElement('button');b.textContent=(a.over?'Crónica':'Continuar')+' · '+a.name+' · '+casas[a.c].n+' '+roman[a.ch];b.onclick=()=>loadGame(a);$('continues').append(b)}
if(list.length){$('newgame').className='';$('continues').firstChild.className='primary'}
}
home()
let origin=0,sex=0,job=0
$('newgame').onclick=()=>{
$('home').hidden=true;$('create').hidden=false
$('create').innerHTML='<div class=row><button onclick="location.reload()">← Inicio</button><small>La corona del río</small></div><h2>¿A quién le debés lealtad?</h2><div id=houses></div><div id=lore></div><div class=row><div class=field><small>Nombre</small><input id=nick maxlength=16 value="Aren" aria-label=Nombre></div><div class=field><small>Personaje</small><select id=sex aria-label=Personaje><option>Hombre</option><option>Mujer</option></select></div></div><small>Oficio</small><div class=row id=jobs></div><div id=skill></div><div class=row><label for=hard>Desafío</label><select style="width:68%" id=hard><option>Normal</option><option>Veterano · daño +40%</option></select></div><button class=primary id=start>Empezar</button><small>Un guardado por origen · Ocho capítulos</small>'
$('sex').onchange=()=>{sex=$('sex').selectedIndex;customize()};$('start').onclick=begin;customize();scrollTo(0,0)}
function customize(){
$('houses').innerHTML=casas.map((a,i)=>'<button onclick="origin='+i+';customize()" aria-pressed="'+(origin===i)+'">'+por(i,sex)+'<b>'+a.n+'</b><em>'+a.l+'</em></button>').join('')
let a=casas[origin];$('lore').innerHTML='<strong>'+a.crest+'</strong>'+a.intro+'<br><small>'+a.gift+'</small>'
$('jobs').innerHTML=oficios.map((j,i)=>'<button class=job aria-pressed="'+(i===job)+'" onclick="job='+i+';customize()">'+j[sex]+'</button>').join('')
$('skill').textContent=oficios[job][2];$('start').textContent='Partir desde '+a.l+' →'}
function begin(){
let name=$('nick').value.replace(/[^\p{L} ’-]/gu,'').trim()||'Aren',hp=origin===0?125:100
let make=()=>loadGame({hard:!!$("hard").selectedIndex,name,c:origin,j:job,sex,hp,max:hp,gold:origin===1?30:12,pots:origin===2?5:3,weapon:0,armor:0,ch:0,step:0,f:{},rep:[0,0,0],proof:0,kills:0,logs:[],taken:{},runes:0})
if(read(origin))panel('Guardado local','¿Reemplazar partida?','<p>Se reemplazará solo el guardado de '+casas[origin].n+'.</p>',[['Volver'],['Reemplazar y comenzar','',make]])
else make()}
function save(){if(!g||!P)return;g.pos={...P};g.date=Date.now();try{localStorage.setItem(saveKey+g.c,JSON.stringify(g))}catch{$('wealth').textContent='Sin guardado'}}
function loadGame(a){
g=a;courtInit();$('home').hidden=$('create').hidden=true;$('game').hidden=false;document.body.className='playing';scrollTo(0,0)
$('face').innerHTML=por(g.c,g.sex);$('sound').textContent=music?'♫':'♪ ×'
let resuming=!!a.pos;delete g.sideFight;initLevel(!resuming)
if(g.over)epilogue();else if(g.court.chapter!==null)audience();else if(resuming&&g.court.old)recall();else if(resuming)toast('Partida recuperada')}
function initLevel(fresh){
P=fresh?cell(3,15):{...g.pos};foes=[];pops=[];sto=100;inv=block=slash=cool=dashCd=defCd=0;stop();makeWorld();update();paint();save()
if(fresh){
let first=g.ch===0
panel('Capítulo '+roman[g.ch]+' · '+place(),caps[g.ch][0],(first?por(g.c,g.sex):'')+'<p>'+caps[g.ch][2]+'</p>'+(first?'<p>'+casas[g.c].intro+'</p><p><strong>C · Corte</strong> para investigar a una casa por capítulo. <strong>Flechas</strong> para caminar. Acercate al rombo y usá <strong>W</strong>. También podés tocar el destino.</p>':'<p><strong>'+current().action+'</strong></p>'),[['Entrar en '+place()]])
tone(196,.8);tone(294,1,.07,'triangle',.2)}}
function place(){return g.ch===0?casas[g.c].l:caps[g.ch][1]}
function record(t){g.logs.unshift([g.ch,t])}
function rep(i,v=1){g.rep[i]+=v;record(aliados[i]+' +'+v)}
function current(){return script()[g.step]}
function objective(){if(g.race)return racePoints().sort((a,b)=>dist(a,P)-dist(b,P))[0];
let a=current();if(!a||g.over)return null;if(puzzle()){let u=[[5,5],[23,5],[14,10]][g.runes];return {...cell(...u),type:'altar'}}
return {...cell(...a.i),type:'quest',name:a.name}}
function puzzle(){return g.ch===5&&g.step===1}
function pointsNow(){
let all=[{...cell(26,15),type:'shop',name:'Mercader'},...[[3,4,'loot','Cofre'],[26,10,'lore','Inscripción'],[g.ch===2?22:14,15,'loot','Cofre']].map(([x,y,type,name],i)=>({...cell(x,y),type,name,id:i})).filter(a=>!g.taken[g.ch+'-'+a.id])]
if(!foes.length&&g.race)return racePoints();if(!foes.length&&!g.taken['side'+g.ch])all.push(sidePoint());if(puzzle()){[[23,5,'☀','Sol'],[5,5,'❄','Nieve'],[14,10,'≈','Mar']].forEach(([x,y,symbol,name],i)=>all.push({...cell(x,y),symbol,name,type:'altar',id:i,on:[1,0,2].indexOf(i)<g.runes}))}
else if(objective()&&!foes.length)all.push(objective())
return all}
function stepDone(){
g.step++;stop();save();update();tone(523,.2);tone(659,.3,.035,'triangle',.12)}
function advance(){hearing()}
function nextLand(){g.ch++;g.step=0;g.hp=g.max;g.pots=Math.max(2,g.pots);g.runes=0;initLevel(true)}
function toast(t,d=2.5){$('toast').textContent=t;$('toast').hidden=false;toastTime=d}
function nearest(){return pointsNow().sort((a,b)=>dist(P,a)-dist(P,b))[0]}
function use(a){
if(foes.length||modal.open)return
if(!a||dist(a,P)>1.65)return toast('Acercate para usar W. M abre el mapa.')
stop()
if(a.type==='side')return sideTask();if(a.type==='relay')return sprintPoint(a);if(a.type==='shop')return shop()
if(a.type==='loot'||a.type==='lore'){
let id=g.ch+'-'+a.id;if(g.taken[id])return;g.taken[id]=true;tone(880)
if(a.type==='loot'){g.gold+=9;g.pots++;toast('+9 monedas · +1 tónico')}
else{g.proof++;record(secrets[g.ch]+'. '+rumores[g.ch]);panel('Testimonio · +1 prueba',secrets[g.ch],'<p>'+rumores[g.ch]+'</p>',[['Guardar en el diario']])}
save();update();return}
if(a.type==='altar'){
if(a.on)return toast('Este altar ya está encendido')
if([1,0,2][g.runes]!==a.id){g.runes=0;tone(90);toast('El eco se apaga. Volvé a empezar.');save();return}
tone([392,494,587][g.runes]);g.runes++;toast(a.name+' · '+g.runes+'/3');save()
if(g.runes===3){record('La nieve, el sol y el mar abrieron el santuario.');stepDone()}return}
let q=current()
if(!q.text)return q.fn()
let opts=q.fn?q.fn.map(([t,d,f,b])=>[t,d,()=>{f();stepDone();toast(g.logs[0]?.[1]||'Decisión tomada')},b]):[['Continuar','',stepDone]]
panel(place()+' · '+roman[g.ch],q.name,'<p>'+q.text+'</p>',opts)
}
function shop(){
let cost=[7,19+g.weapon*9,21+g.armor*8].map(n=>Math.ceil(n*(g.j===2?.7:1)))
let buy=(n,fn)=>()=>{g.gold-=n;fn();save();update();shop()}
panel('Mercado · '+g.gold+' monedas','La fragua de Sil','<p>Daño '+power()+'　·　Armadura '+g.armor+'/3</p>',[
['Tónico · '+cost[0],'Recuperá 45 de vida con Q.',buy(cost[0],()=>g.pots++),g.gold<cost[0]],
['Templar espada · '+cost[1],g.weapon===3?'Nivel máximo':'+5 de daño permanente.',buy(cost[1],()=>g.weapon++),g.gold<cost[1]||g.weapon===3],
['Reforzar cota · '+cost[2],g.armor===3?'Nivel máximo':'Recibís 3 menos de daño por impacto.',buy(cost[2],()=>g.armor++),g.gold<cost[2]||g.armor===3],['Volver al camino']])}
function journal(){
if(foes.length)return toast('Terminá el combate primero.')
panel('Crónica · '+place(),g.name+' de '+casas[g.c].n,por(g.c,g.sex)+'<p>'+label()+(g.hard?' · Veterano':'')+' · '+g.kills+' victorias<br>Daño '+power()+' · Cota '+g.armor+'/3<br>'+g.proof+' pruebas · '+g.gold+' monedas</p><hr><p>'+aliados.map((n,i)=>n+' '+g.rep[i]).join(' · ')+'</p><p><strong>'+current().action+'</strong></p>'+(puzzle()?'<p>La NIEVE se funde con el SOL y llega al MAR.</p>':'')+dynastyStatus()+g.logs.map(([n,t])=>'<p><small>'+roman[n]+'</small>　'+t+'</p>').join(''),[['Cerrar diario']])}
function pauseGame(){panel('La Capital · '+roman[g.ch],'En pausa','<p>'+place()+' · '+g.name+'</p><p>Al salir durante un duelo, vas a reanudar desde el comienzo de ese encuentro.</p>',[['Seguir jugando'],['Controles','',help],['Guardar y salir','',()=>{if(foes.length)restore();goHome()}]])}
function showMap(){
if(foes.length)return toast('No podés abrir el mapa en combate')
panel('Atlas · '+roman[g.ch],place(),'<canvas id=atlas width=360 height=252></canvas><p>Blanco · vos　 Dorado · misión<br>Verde · mercader　 Rojo · cofres<br>Celeste · prueba　 Violeta · encargo</p><p>'+current().action+'</p>',[['Cerrar mapa']])
let m=$('atlas').getContext('2d');m.drawImage(bg,0,0,360,252)
for(let a of [...pointsNow(),P]){m.fillStyle=({quest:gold,shop:'#5affa3',side:'#d689ff',relay:'#52ffb8',lore:'#52d5ff',loot:'#ff7256',altar:gold})[a.type]||'white';m.strokeStyle=ink;m.beginPath();m.arc(a.x*12,a.y*12,5,0,7);m.fill();m.stroke()}}
function council(){
let yes=g.rep.filter(n=>n>=3).length+(mandate()?1:0)
panel('Capítulo VIII · '+yes+' apoyos','¿Quién se sienta?','<p>'+aliados.map((n,i)=>n+' '+g.rep[i]).join(' · ')+'</p><p>Una facción te respalda con 3 puntos. '+(mandate()?'Tenés un voto adicional de la corte.':'Dos lealtades o un aval forzado suman un voto.')+' Tu elección cierra esta partida.</p>',[
['Reclamar la corona','Necesitás dos votos.',()=>endGame(0),yes<2],
['Entregar los sellos a las casas','Dejar el trono vacío y fundar un consejo.',()=>endGame(1)],
['Devolver el delta a sus habitantes','Requiere cuatro pruebas o ser de Namar.',()=>endGame(2),g.proof<4&&g.c!==2],
...(g.f.voice?[['Hacer hablar al rey','Conservaste la moneda en las profundidades.',()=>endGame(3)]]:[]),...(g.court.done[0]?[['Coronar a Lúa',luaCan()?'La otra hija de Edrán reclama su herencia.':'Requiere que sobreviva, tenga reconocimiento y consiga testigos.',()=>endGame(4),!luaCan()]]:[]),['Todavía no decidir']])}
function endGame(i){g.over=true;g.final=i;save();epilogue()}
function epilogue(){
let k=g.f
panel('Fin de la saga · '+g.name+' de '+casas[g.c].n,['La corona de barro','La mesa de todos','El país que volvió','Otra mañana para el rey','La hermana del río'][g.final],
'<p>'+['Te coronan en el puente. Mandás fundir el trono para pagar la primera cosecha. En la plaza, un niño te pregunta cuánto cuesta un día de tu vida. No sabés qué contestar.','Cada otoño, una silla cambia de barrio. Quien la recibe gobierna hasta la siguiente crecida. A veces discuten durante meses. Por primera vez los muertos no tienen voto.','La primera en bajar al delta es una mujer de ochenta años. Encuentra la puerta de su casa en el barro. Sigue cerrada. Esta vez, tiene la llave.','El rey se levanta y firma la paz. A la mañana siguiente necesitás un espejo para saber si estás hablando. Cada vez que abrís la boca, la ciudad oye a Edrán.','Lúa toma asiento. Su primer decreto prohíbe que un muerto firme una orden. Su segundo decreto te destituye. En privado, te ofrece un plato caliente en el lugar que siempre estuvo vacío.'][g.final]+'</p><hr><p>'+(k.kin?casas[g.c].support:casas[g.c].price)+'</p><p>'+(k.mara?'Mara funda un hospital en el muelle.':'Bel publica la lista de los doce con tu nombre al pie.')+' '+(k.iria?'Iria cuelga su espada en tu puerta.':'Iria vuelve al puente a contar a los que regresan.')+'</p>'+familyEnd()+'<small>'+g.kills+' enemigos · '+g.proof+' pruebas · '+g.gold+' monedas</small>',[['Volver al inicio','',goHome]])}
let checkpoint,order=0
const bestiary={
recluta:[48,13,1.25,.95,1.3],cazador:[53,15,2.6,.92,1.7],guarda:[80,19,1.5,.8,1.4],Ruy:[125,23,1.7,.76,1.8],Mariscal:[145,24,1.9,.82,1.55],sombra:[60,17,1.4,.72,1.95],Eco:[163,25,2.1,.91,1.62],Varo:[208,28,2.25,.83,1.82]}
function fight(types){
stop();save();checkpoint=JSON.stringify(g);order=0
foes=types.map((n,i)=>{
let [hp,dmg,range,cast,speed]=bestiary[n],boss=hp>100,spirit=['Eco','sombra'].includes(n)
if(n==='Mariscal'&&g.court.marriage&&!g.court.broken)hp-=50;if(n==='Varo'&&g.f.ada)hp-=55;if(g.hard){hp=Math.round(hp*1.25);dmg=Math.round(dmg*1.4);speed*=1.16}
let spots=[]
for(let y=-5;y<=5;y++)for(let x=-5;x<=5;x++){let p=cell(Math.floor(P.x)+x,Math.floor(P.y)+y);if(walkable(p.x,p.y)&&dist(P,p)>2.5&&dist(P,p)<4.5&&pathTo(P,p).length>0&&pathTo(P,p).length<=6)spots.push(p)}
let pos=spots[Math.floor((i+.25)/types.length*spots.length)]||cell(...current().i)
return {...pos,n,hp,dmg,range,cast,speed,boss,spirit,max:hp,wind:0,stun:0,cd:.7+i*.7,rad:boss?1.95:1.38,tx:0,ty:0,seek:0}})
sto=100;inv=.85;toast('A ataca · S bloquea · D esquiva',1.8);tone(95,.5);update()}
function restore(){g=JSON.parse(checkpoint);P={...g.pos};foes=[];sto=100;cool=inv=block=slash=dashCd=defCd=0;stop();update()}
function lose(){
let old=foes.map(a=>a.n),wasSide=g.sideFight
restore();g.hp=g.max;g.pots=Math.max(2,g.pots);save()
panel('Heridas de guerra','Caíste en combate','<p>Te rescataron antes de la crecida. Recuperaste la vida y los recursos del inicio del encuentro.</p><p>Dejá que se acerquen. Cuando el círculo rojo esté por cerrarse, pulsá S para parar el golpe y atacá con A.</p>',[['Reintentar','',()=>{g.sideFight=wasSide;fight(old)}],['Volver al mapa','',()=>{delete g.sideFight;save()}]])}
function win(){
if(g.sideFight)return sideWin();let bonus=g.ch===4&&g.step===1&&g.f.raid?20:0
g.gold+=8+bonus
if(g.f.iria||g.f.mara)g.hp=Math.min(g.max,g.hp+(g.f.mara?15:0))
if(g.ch===2&&g.f.duel)rep(1,2)
stop();block=slash=0;sto=100;stepDone();toast('Victoria · +'+(g.gold-JSON.parse(checkpoint).gold)+' monedas'+(g.f.mara?' · Mara te cura':''));tone(784,.6);update()}
function pop(a,n,k=gold){pops.push({...a,n,k,t:.8})}
function hit(e,n){
if(e.hp<=0)return
e.hp-=n;pop(e,'−'+n);tone(140,.13,.1,'sawtooth');shake=.08
if(e.boss&&!e.fury&&e.hp>0&&e.hp<=e.max*.48){
e.fury=true;e.speed+=.6;e.dmg+=4;e.cast=Math.max(.56,e.cast-.13);e.rad+=.28;toast(e.n+' · Furia. Esquivá la onda roja.',2);tone(74,.75)
}
if(e.hp<=0){g.kills++;g.gold+=3;foes=foes.filter(a=>a!==e);if(!foes.length)win()}}
function attack(){
if(cool>0||sto<13||modal.open)return
let best=foes.slice().sort((a,b)=>dist(P,a)-dist(P,b))[0]
angle=best?Math.atan2(best.y-P.y,best.x-P.x):[-1.57,3.14,1.57,0][face]
cool=.38;slash=.18;sto-=13;tone(270,.08,.04,'sawtooth')
for(let e of [...foes])if(dist(e,P)<=1.88&&Math.cos(Math.atan2(e.y-P.y,e.x-P.x)-angle)>.05)hit(e,power()+(e.stun>0?9:0))}
function shield(){
if(defCd>0||sto<15)return
block=.7;defCd=1.05;sto-=15;tone(360,.13)}
function dash(){
if(dashCd>0||sto<20)return
let [u,v]=dirs[face];if(!keys.size&&foes.length){let a=foes.slice().sort((a,b)=>dist(a,P)-dist(b,P))[0],d=dist(P,a);if(d>.001){u=(P.x-a.x)/d;v=(P.y-a.y)/d}}
for(let i=0;i<15;i++)slide(P,u*.155,v*.155)
route=[];target=null;inv=.43;dashCd=g.j===1?.65:1.1;sto-=20;tone(525,.12)}
function potion(){
if(modal.open||healCd>0)return
if(!g.pots||g.hp>=g.max)return toast(!g.pots?'Sin tónicos. Buscá al mercader.':'Vida completa')
g.pots--;g.hp=Math.min(g.hp+45,g.max);healCd=.65;pop(P,'+ vida','#86e6af');tone(700,.37);if(!foes.length)save();update()}
function enemies(dt){
for(let e of [...foes]){
if(e.hp<=0)continue
e.cd-=dt;e.stun-=dt;e.seek-=dt
if(e.stun>0)continue
if(e.wind>0){
e.wind-=dt
if(e.wind<=0){
e.cd=e.boss?.75:1.08
if(inv<=0&&Math.hypot(e.tx-P.x,e.ty-P.y)<e.rad){
if(block>0&&!e.crush){let parry=block>.32;e.stun=parry?1.45:.55;pop(P,parry?'¡PARADA!':'Bloqueo','#8eeae1');tone(740,.22);if(parry)hit(e,g.j===0?24:9)}
else{let n=Math.max(3,e.dmg-3*g.armor);g.hp=Math.max(0,g.hp-n);hurt=.32;shake=.15;inv=.45;pop(P,'−'+n,'#ff8573');tone(80,.28,.15,'sawtooth')
if(g.hp<=0){lose();return}}}
}
continue}
if(dist(e,P)<e.range&&e.cd<=0){e.tx=P.x;e.ty=P.y;e.crush=!!(e.fury&&!e.crush);e.wind=e.crush?1.25:e.cast;if(e.crush)toast('¡Imparable! Usá D o salí del círculo.',1.2);tone(185,.2);continue}
if(dist(e,P)>.83){
if(e.seek<=0){e.route=pathTo(e,P);e.seek=.28}
let a=e.route?.[0]||P;if(dist(e,a)<.13){e.route?.shift();a=e.route?.[0]||P}
toward(e,a,e.speed*dt)
}
}
if(foes.length&&g.f.iria&&(order-=dt)<=0){order=2.2;let a=foes[0];pop(P,'Iria','#80cfff');hit(a,10)}
}
function pathTo(p,d){
let sx=Math.floor(p.x),sy=Math.floor(p.y),ex=Math.floor(d.x),ey=Math.floor(d.y)
if(!walkable(ex,ey))return []
let id=sy*C+sx,t=ey*C+ex,prev=new Int16Array(C*R).fill(-1),q=[id];prev[id]=id
for(let k of q){if(k===t)break
for(let [a,b] of dirs){let x=k%C+a,y=Math.floor(k/C)+b,n=y*C+x;if(walkable(x,y)&&prev[n]===-1){prev[n]=k;q.push(n)}}}
if(prev[t]===-1)return []
let list=[];for(let k=t;k!==id;k=prev[k])list.unshift(cell(k%C,Math.floor(k/C)))
return list}
function slide(p,a,b){
if(walkable(p.x+a,p.y))p.x+=a
if(walkable(p.x,p.y+b))p.y+=b}
function toward(p,d,n){
let r=dist(p,d);if(r<.001)return
let a=(d.x-p.x)*Math.min(n/r,1),b=(d.y-p.y)*Math.min(n/r,1)
slide(p,a,b)
if(p===P)face=Math.abs(a)>Math.abs(b)?a>0?3:1:b>0?2:0}
canvas.onpointerdown=e=>{
if(modal.open)return
let r=canvas.getBoundingClientRect(),d={x:(camx+(e.clientX-r.left)*canvas.width/r.width)/T,y:(camy+(e.clientY-r.top)*canvas.height/r.height)/T}
let a=pointsNow().sort((a,b)=>dist(a,d)-dist(b,d))[0]
let emblem=pointsNow().find(v=>['quest','side','relay'].includes(v.type)&&Math.abs(v.x-d.x)<.52&&Math.abs(v.y-d.y-1.5)<.56)
if(emblem){a=emblem;d=emblem}
target=!foes.length&&a&&dist(d,a)<1.05?a:null
route=pathTo(P,target||d)
if(target&&dist(P,target)<=1.65)use(target)
else if(!route.length)toast('Elegí un punto del camino.',1)}
function command(k){
if(modal.open){if((k==='w'||k==='enter'||k===' ')&&pending?.length===1)modal.querySelector(':scope > button').click();return}
if(!g)return
if(k==='w'||k===' ')use(nearest());if(k==='a'){held=true;attack()}if(k==='s')shield();if(k==='d')dash()
if(k==='c')court();if(k==='q')potion();if(k==='m')showMap();if(k==='j')journal();if(k==='escape')pauseGame()}
const arrows=['arrowup','arrowleft','arrowdown','arrowright']
function direction(n){keys.add(n);face=n;route=[];target=null}
window.addEventListener('keydown',e=>{
if(!g)return
let k=e.key.toLowerCase(),i=arrows.indexOf(k)
if(modal.open){if(e.repeat)return
if(k==='w'){e.preventDefault();if(pending?.length===1)command(k);else if(modal.contains(document.activeElement))document.activeElement.click()}
if(i>=0){e.preventDefault();let buttons=[...modal.querySelectorAll('button:not(:disabled)')],idx=buttons.indexOf(document.activeElement);buttons[(idx+buttons.length+(i<2?-1:1))%buttons.length]?.focus()}return}
if(i>=0||['a','w','s','d',' ','escape','q','j','m'].includes(k))e.preventDefault()
if(e.repeat)return
if(i>=0)direction(i);else command(k)})
window.addEventListener('keyup',e=>{let k=e.key.toLowerCase();keys.delete(arrows.indexOf(k));if(k==='a')held=false})
window.addEventListener('blur',stop)
document.querySelectorAll('[data-dir],[data-key]').forEach(b=>{
let n=b.dataset.dir,k=b.dataset.key
b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('held');if(k)command(k);else direction(+n)}
b.onlostpointercapture=()=>{b.classList.remove('held');if(k==='a')held=false;if(n!==undefined)keys.delete(+n)}
b.onclick=e=>{if(e.detail===0&&k){command(k);held=false}}
})
function update(){
$('courtBtn').textContent=g.court.turn===g.ch?'Corte':'Corte ◆'
$('topTitle').innerHTML='<small>'+roman[g.ch]+'　·　'+place()+'</small>'+caps[g.ch][0]
$('face').firstChild.style.width='100%'
$('quest').innerHTML='<small>'+ (foes.length?'Combate':'Objetivo '+(g.step+1)+'/'+script().length)+'</small><strong>'+(foes.length?foes[0].n:current().name)+'</strong><p>'+(foes.length?'Acercate y mantené A. Evitá los círculos rojos o bloqueá con S.':current().action)+'</p>'
$('extra').innerHTML='<small>'+casas[g.c].n+' · '+label()+'</small><p>'+aliados.map((a,i)=>a+' '+g.rep[i]).join(' · ')+'</p><p>C · Corte　'+allies()+' lealtades<br>'+(g.court.turn===g.ch?'Gestión utilizada':'Podés investigar un rumor o negociar un favor.')+'</p>'
if(g.race)$('quest').innerHTML='<small>Encargo · <span id=timer>'+Math.ceil(g.race.time)+' s</span></small><strong>'+encargos[g.ch][0]+'</strong><p>Activá los rombos verdes con W · '+g.race.done.length+'/3. M para ver el mapa.</p>'
hud()}
function hud(){
$('who').textContent=g.name.slice(0,7)+' '+Math.ceil(g.hp)+'♥'
$('life').style.width=g.hp/g.max*100+'%';$('energy').style.width=sto+'%'
$('wealth').textContent='◈ '+g.gold+' · '+g.proof+' pruebas';$('heal').textContent='Q · Tónico ×'+g.pots
let e=foes[0];$('boss').hidden=!e
if(e)$('boss').textContent=e.n+' · '+Math.max(0,e.hp)
for(let [k,t,d] of [['a',cool,.38],['s',defCd,1.05],['d',dashCd,g.j===1?.65:1.1]]){
let btn=document.querySelector('[data-key='+k+']');if(btn){btn.style.setProperty('--ready',Math.min(100,Math.max(0,100*(1-t/d)))+'%');btn.classList.toggle('recover',t>0)}}
let a=nearest();$('tip').hidden=!!e||!a||dist(P,a)>1.65||toastTime>0;if(!$('tip').hidden)$('tip').textContent='W · '+a.name
}
let ui=0,saveTime=0
function frame(t){
requestAnimationFrame(frame)
if(!g||modal.open||document.hidden){lastTime=t;return}
tm=t;let dt=Math.min(.10,(t-lastTime)/1000);lastTime=t
for(let p of pops)p.t-=dt;pops=pops.filter(p=>p.t>0)
shake-=dt;inv-=dt;hurt-=dt;cool-=dt;defCd-=dt;dashCd-=dt;block-=dt;slash-=dt;healCd-=dt
sto=Math.min(100,sto+dt*(cool>0?11:35));toastTime-=dt;if(toastTime<=0)$('toast').hidden=true
moving=!!(keys.size||route.length)
let speed=dt*(block>0?2.3:4.4)
if(keys.size){let a=0,b=0;for(let k of keys){a+=dirs[k][0];b+=dirs[k][1]}let z=Math.hypot(a,b)||1;slide(P,a*speed/z,b*speed/z)}
else if(route.length){toward(P,route[0],speed);if(dist(P,route[0])<.05)route.shift()}
if(target&&dist(P,target)<1.12){let a=target;target=null;use(a)}
if(held)attack()
if(foes.length&&!modal.open)enemies(dt)
if(g.race&&!modal.open){g.race.time-=dt;if(g.race.time<=0){delete g.race;stop();save();update();toast('Tiempo agotado. Volvé al rombo violeta.')}else $('timer').textContent=Math.ceil(g.race.time)+' s'}
if((ui-=dt)<0){hud();ui=.09}
if((saveTime-=dt)<0&&!foes.length){saveTime=2;save()}
paint()}
requestAnimationFrame(frame)
document.addEventListener('visibilitychange',()=>{if(document.hidden&&g){if(!foes.length)save();else if(!modal.open)pauseGame()}})
function sidePoint(){return {...cell(7,10),name:encargos[g.ch][1],type:'side'}}
function sideTask(){
let [title,n,line,,a]=encargos[g.ch],fightSide=[1,4,6].includes(g.ch)
panel('Encargo opcional · '+n,title,'<p>'+line+'</p><p><strong>Recompensa</strong> · 15 monedas, una prueba y +1 '+aliados[a]+'.</p>',[
[fightSide?'Aceptar el combate':'Iniciar recorrido',fightSide?'Si caés podés volver a intentarlo.':'Buscá los tres rombos verdes en cualquier orden. El mapa pausa el reloj.',()=>{
if(fightSide){g.sideFight=true;fight(g.ch===6?['Mariscal','sombra']:['recluta','cazador'])}
else{g.race={time:g.ch===7?60:36,done:[]};save();update()}
}],['Tal vez más tarde']])}
function racePoints(){return [[3,5],[24,4],[23,16]].map(([x,y],i)=>({...cell(x,y),name:'Puesto '+(i+1),type:'relay',id:i})).filter(a=>!g.race.done.includes(a.id))}
function sideWin(){
let [,n,,text,a]=encargos[g.ch];delete g.race;delete g.sideFight;g.taken['side'+g.ch]=true;g.gold+=15;g.proof++;rep(a);record(text);save();stop();update()
panel('Encargo cumplido · '+n,encargos[g.ch][0],'<p>'+text+'</p><p>+15 monedas · +1 prueba · +1 '+aliados[a]+'</p>',[['Continuar']])}
function sprintPoint(a){if(g.race.done.includes(a.id))return;g.race.done.push(a.id);tone(660);if(g.race.done.length===3)return sideWin();update();save();toast('Puesto '+g.race.done.length+'/3')}
function zoomGame(){
let narrow=window.innerWidth<640&&window.innerHeight>window.innerWidth
canvas.width=narrow?384:544
canvas.height=narrow?Math.min(368,Math.max(256,Math.round((window.innerHeight-362)*384/window.innerWidth))):384
}
window.addEventListener('resize',zoomGame)
zoomGame()
