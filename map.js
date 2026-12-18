'use strict';
const $=id=>document.getElementById(id),cv=$('world'),c=cv.getContext('2d'),note=$('note'),W=35,H=27,dirs=[[0,-1],[-1,0],[1,0],[0,1]],pickSlot=new URLSearchParams(location.search).get('c'),key=/^[012]$/.test(pickSlot)&&read(slot(pickSlot))?slot(pickSlot):'vado.map2'
let s={x:11,y:13,q:0,loot:[]},camX=0,camY=0,walk=[],target=null,hold=-1,face=3,step=0,dx=0,dy=0,last=0,clock=0
try{Object.assign(s,JSON.parse(localStorage.getItem(key)||'{}'))}catch{}
const grid=Array.from({length:H},(_,y)=>Array.from({length:W},(_,x)=>x<2||y<2||x>=33||y>=25?'t':x>=20&&x<=22?'w':'.'))
function fill(x,y,w,h,k){for(let j=y;j<y+h;j++)grid[j].fill(k,x,x+w)}
fill(3,12,29,2,'p');fill(10,5,2,18,'p');fill(4,8,13,1,'p');fill(5,8,1,12,'p');fill(16,8,1,14,'p');fill(5,20,14,1,'p');fill(27,7,2,15,'p');fill(24,18,7,1,'p');fill(20,0,3,H,'w');fill(19,12,5,2,'b')
const houses=[[3,4,5,4],[9,3,5,4],[14,4,5,4],[3,15,5,4],[12,15,5,4],[25,3,7,5],[25,19,5,4]]
houses.forEach(a=>fill(...a,'h'))
for(let [x,y] of [[3,10],[8,10],[14,10],[2,21],[6,22],[9,19],[13,22],[17,23],[18,4],[18,15],[4,23],[24,4],[24,10],[26,10],[30,10],[32,9],[24,16],[31,17],[32,19],[31,21],[24,23],[9,4]])if(grid[y][x]=='.')grid[y][x]='t'
let objs=[
[9,12,'Nela','npc'],[17,20,'Arca del muelle','chest'],[18,12,'Sargento','npc'],[30,8,'Canciller','npc'],
[3,9,'Cofre del huerto','chest'],[8,23,'Cofre del bosque','chest'],[31,5,'Cofre de la torre','chest'],[6,14,'Maese Sil','npc'],[25,18,'Luz','npc']]
const outdoors=objs,rooms=['La Garza Roja','Archivo de mareas','Palacio del Vado'],book=$('book')
let room=-1,back
outdoors.push([11,6,rooms[0],'door'],[14,18,rooms[1],'door'],[28,7,rooms[2],'door'])
const jobs=['Hablá con Nela en la plaza. Su barca llevaba el último pago del rey.','Recuperá el sello en el arca del muelle, al sudeste.','Mostrale el sello al sargento del puente.','Cruzá el río y buscá al canciller frente al palacio.','Volvé a la taberna del norte. Preguntale a Mara por la paga de los muertos.','Entrá al archivo al sur de la plaza. Buscá a Bel.','Volvé al palacio y decidí qué hacer con la nómina.']
const origin=origins[s.home],early=()=>!!origin&&s.pro<3
function profession(){return roles[s.job][s.sex]}
function hometown(){
if(!early())return
objs=[[3,6,origin.npc,'npc'],[11,5,origin.item,'chest'],[7,11,'Camino al Vado','door']]
}
hometown()
function originInfo(){
const dest=objs[s.pro],x=dest[0]-s.x,y=dest[1]-s.y
$('mission').textContent='Prólogo '+(s.pro+1)+'/3 '+(x?Math.abs(x)+(x>0?' → ':' ← '):'')+(y?Math.abs(y)+(y>0?' ↓':' ↑'):'')
$('count').textContent=profession()
$('where').textContent=origin.place
$('quest').textContent=['Hablá con '+origin.npc+'. Llegaron noticias del rey.', 'Investigá el indicio · '+origin.item+'.','Salí por el sur hacia la capital.'][s.pro]
$('verb').textContent=!note.hidden?'Seguir':near()==null?'Objetivo':['Hablar','Examinar','Viajar'][near()]
}
function proTalk(i){
if(i==null)return guide()
stop()
if(i>s.pro)return say(origin.place,'Todavía hay algo pendiente. '+$('quest').textContent)
if(i===0){s.pro=Math.max(s.pro,1);save();return say(origin.npc,clean(s.name)+', '+origin.line[0].toLowerCase()+origin.line.slice(1))}
if(i===1&&s.pro===1){book.innerHTML='<small>'+origin.house+'</small><h2>'+origin.item+'</h2><p>'+origin.truth+'</p><p>'+origin.cost+'</p><button onclick="pledge(true)">'+origin.act+'</button><button onclick="pledge(false)">Guardar la prueba para el Consejo</button>';return book.showModal()}
if(i===1)return say(origin.item,origin.truth)
s.x=11;s.y=13;dx=dy=0;s.pro=3;objs=outdoors;save();say('Vado Real · Seis noches después',clean(s.name)+', la barquera Nela te espera en la plaza. '+(s.pact?'Tu gente cumplirá el trato cuando llegues al palacio.':'Llevás una prueba que el Consejo quiere comprar.'))
}
function pledge(v){book.close();s.pro=2;s.pact=v;save();say(origin.house,v?'Conseguiste un aliado. '+origin.gift+'.':'Guardás la prueba. Podrás exigir una investigación en el palacio.')}
function third(){book.close();s.ending='house';save();say(origin.house,s.pact?origin.end:['El embajador confiesa que cambió la señal. Eira queda bajo arresto por abrir la presa.','Los contratos salen a la luz. Las tierras del Consejo pasan a las viudas y la ceca cierra.','El mapa prueba que el delta era de Namar. Ada admite su firma, pero la flota reclama las islas.'][s.home])}
function talent(){
book.close()
if(s.job===0){s.q=3;s.skill=true;save();say('Duelo de paso','Tu finta obliga al sargento a ceder el puente. Conservás el sello sin mostrarlo.')}
if(s.job===1){s.rumor=true;s.skill=true;save();say('La ruta del cobrador','Seguiste sus botas mojadas hasta el archivo. Bel acepta recibirte. El nombre de Mara queda fuera del registro.')}
if(s.job===2){s.q=4;s.skill=true;s.proof=true;s.rumor=true;save();say('El pacto del canciller','A cambio de inmunidad, el canciller te entrega la nómina. Ada pagó a doce buzos para impedir que se inunde el barrio bajo. Podés entrar al palacio.')}
}
function offer(i){if(!origin||s.skill||s.declined||i!==s.q&&s.q!==4)return false
if(!(s.job===0&&i===2&&s.q===2||s.job===2&&i===3&&s.q===3||s.job===1&&s.q===4&&i===9&&!s.rumor))return false
stop();book.innerHTML='<small>'+profession()+'</small><h2>'+['El desafío','Una sombra en la plaza','Inmunidad'][s.job]+'</h2><p>'+roles[s.job][2]+'</p><button onclick="talent()">'+['Desafiar al sargento','Seguir al cobrador','Ofrecer inmunidad'][s.job]+'</button><button onclick="book.close();s.declined=true;interact('+i+');save()">Seguir por la vía habitual</button>';book.showModal();return true}
function village(t){
camX=camY=0
let north=s.home===0,sea=s.home===2
rect(0,0,240,208,sea?'#276d86':north?'#c6dce6':'#d29b60')
for(let j=0;j<400;j++)rect((j*71)%240,(j*j*3+j)%208,sea?8:3,1,sea?'#73c6bb':north?'#e3f3fa':'#e4b676')
if(sea){for(let j=0;j<16;j++){rect(29,62+j*7,182,6,j%2?'#a36241':'#c5834b');rect(101,155+j*4,38,3,'#ae7951')}
for(let u of [7,214]){rect(u,60,19,68,ink);rect(u+2,64,15,59,'#904438');rect(u+8,53,2,60,ink);for(let j=0;j<27;j++)rect(u+7-j*.24,60+j,2+j*.58,1,cream)}
house(5,0,5,4,1)}
else{house(4,0,7,4,north?5:0);for(let x of [0,12])house(x,0,3,4,north?1:3)
for(let j=0;j<26;j++)for(let k=0;k<6;k++)rect(97+k*8,66+j*6,7,5,north?'#8296a8':'#985448')
for(let x of [6,21,209,224])for(let j=5;j<14;j+=2)tree(x,j*16)
for(let u of [64,164]){rect(u,56,2,32,ink);rect(u+2,57,17,18,origin.dark);rect(u+8,62,4,8,origin.color);lamp(u,80)}}
person(48,96,s.home+1);rect(176,78,16,18,ink);rect(178,80,12,13,origin.dark);rect(180,83,8,7,origin.color);lamp(183,79)
rect(103,180,34,7,ink);rect(106,182,28,3,gold)
let o=objs[s.pro];diamond(o[0]*16+8,o[1]*16-12+Math.sin(t/240)*2,gold)
person(s.x*16+dx,s.y*16+dy,-1,dx||dy)
for(let j=0;j<(north?92:20);j++)rect((j*47+t/65)%240,(j*89+t/39)%208,1,1,north?'#fff':'#ffe7ad')
}

function phase(){return s.q<4?s.q:s.ending?7:s.proof?6:s.rumor?5:4}
function goal(){let p=phase();return p===7?(!s.report?0:[4,5,6].find(j=>!s.loot.includes(j))):p<4?p:p+5}
function mission(){if(s.ending==='house'&&!s.report)return 'Tu origen cambió el destino de Vado Real. Volvé con Nela.';if(s.report)return "Capítulo completo. Podés buscar los cofres o jugar la campaña de Iria y Bel.";return jobs[phase()]||(s.ending==='open'?'La guardia tomó la plaza. Hablá con Nela para saber qué pasó.':'La compuerta sigue abierta. Hablá con Nela para saber qué pasó.')}
function inside(n){
stop();dx=dy=0;note.hidden=true
if(n<0){Object.assign(s,back);objs=outdoors}
else{back={x:s.x,y:s.y};s.x=7;s.y=9;objs=[[7,5,['Mara','Bel','Regente Ada'][n],'npc'],[7,11,'Salida','door']]}
room=n;face=room<0?3:0;info();save()
}
function talk(){
if(room===0){
if(s.q<4)return say('Mara','Acá los muertos cobran cada luna. Si querés nombres, traeme la palabra del canciller.')
s.rumor=true;save();say('Mara · La Garza Roja','Mi hijo murió en la crecida. Cada mes alguien firma por él. Seguí al cobrador hasta la compuerta. Bel tiene el libro de turnos, en el archivo.')
}else if(room===1){
if(!s.rumor)return say('Bel','Necesito un nombre para buscar en las nóminas. Preguntá en la taberna del norte.')
s.proof=true;save();say('Bel · Prueba obtenida','Mirá los dos libros. La paga de los muertos va a doce buzos que despejan la compuerta. El Consejo prohibió abrirla hace años. Si la cierran, el barrio bajo se ahoga.')
}else if(!s.proof)say('Regente Ada','La ciudad duerme porque hay preguntas que nadie se atreve a hacer. Volvé con pruebas.')
else if(s.ending)say('Regente Ada',s.ending==='open'?'El Consejo me quitó el sello. Ahora tendrán que bajar ellos al agua.':'Los buzos volvieron al río. Ahora vos también firmaste por los muertos.')
else{
stop();book.innerHTML='<small>Palacio · Decisión final</small><h2>La firma de Ada</h2><p>«Mi padre murió intentando abrir la compuerta. Usé su sello porque el Consejo prefiere salvar los viñedos antes que el barrio bajo.»</p><p>Si publicás el libro, las familias podrán reclamar la paga, pero detendrán a los buzos. Si lo ocultás, el barrio estará a salvo y el fraude seguirá.</p><button onclick="finish(1)">Leer la nómina en la plaza</button><button onclick="finish(0)">Devolverle el libro a Ada</button>'+(origin?'<button onclick="third()">'+(s.pact?origin.option:'Presentar la prueba de '+origin.place)+'</button>':'')+'<button onclick="book.close()">Necesito pensarlo</button>';book.showModal()
}}
function finish(a){book.close();s.ending=a?'open':'quiet';save();say('Fin del capítulo I',a?'El Consejo arresta a los buzos y una patrulla ocupa la plaza. Por primera vez en veinte años, suena la campana de crecida.':'Los buzos despejan el cauce. Al alba, Mara lleva flores a una tumba vacía. En la nómina ya figura tu firma.')}
$('journal').onclick=()=>{
stop();if(early()){book.innerHTML='<small>'+origin.house+' · '+profession()+'</small><h2>'+origin.place+'</h2><p>'+origin.kin+'</p><p>'+ $('quest').textContent+'</p><button onclick="book.close()">Volver</button>';return book.showModal()}
let list=s.loot.map(i=>['Espada de bronce','Moneda del primer rey','Anillo de ámbar'][i-4])
book.innerHTML='<small>Crónicas de Vado Real · I</small><h2>El rey del río</h2>'+(origin?'<p><strong>'+clean(s.name)+' · '+profession()+'</strong><br>'+origin.house+' · '+(s.pact?origin.gift:origin.item)+'</p><p>'+origin.truth+'</p>':'')+'<p>El río divide la capital en dos. Los nobles viven arriba. Abajo, miles de familias dependen de una sola compuerta.</p><p>Hace seis noches el rey murió en el agua. Hoy llegó una orden de pago con su sello. Lleva fecha de mañana.</p><hr><strong>'+ (s.ending?'Desenlace':'Tu objetivo')+'</strong><p>'+mission()+'</p>'+(s.rumor?'<p>◆ Mara identificó la firma de su hijo muerto.</p>':'')+(s.proof?'<p>◆ La nómina cubre el trabajo prohibido de doce buzos.</p>':'')+'<hr><small>Alforja</small><p>'+[s.q>=2?'Sello real':'',s.proof&&!s.ending?'Nómina doble':'',...list].filter(Boolean).join(' · ').replace(/^$/,'Vacía')+'</p><button onclick="book.close()">Volver al mapa</button>';book.showModal()}

const dist=(x,y,a,b)=>Math.abs(x-a)+Math.abs(y-b)
function free(x,y){if(early())return x>=2&&x<=12&&y>=4&&y<=10&&!(s.home===2&&y===10&&x!==7)&&!objs.some(o=>o[0]===x&&o[1]===y);if(room>=0)return x>=2&&x<=12&&y>=4&&y<=10&&!(x===7&&y===5)&&!(y>=6&&y<=7&&(x<=4||x>=10));if(s.ending==='open'&&((x===8&&y===13)||(x===13&&y===12)))return false;return ['.','p','b'].includes(grid[y]?.[x])&&!(x===19&&s.q<3&&(y===12||y===13))&&!objs.some(o=>o[0]===x&&o[1]===y)}
function save(){try{localStorage.setItem(key,JSON.stringify(room<0?s:{...s,...back}))}catch{$('status').textContent='Sin guardado local'}}
function near(){return objs.map((o,i)=>i).filter(i=>dist(...objs[i].slice(0,2),s.x,s.y)===1).sort((a,b)=>(b===s.q)-(a===s.q))[0]}
function info(){if(origin)document.querySelector("h1").textContent=clean(s.name)+" · "+origin.house;if(early())return originInfo();
let i=near(),g=room<0?goal():phase()===room+4?0:1,o=objs[g],v=''
if(o){let x=o[0]-s.x,y=o[1]-s.y;v=(x?(' '+Math.abs(x)+(x>0?' →':' ←')):'')+(y?(' '+Math.abs(y)+(y>0?' ↓':' ↑')):'')}
$('mission').textContent=(s.ending?'Epílogo':'Misión '+(phase()+1)+'/7')+v
$('count').textContent='Cofres '+s.loot.length+'/3'
$('quest').textContent=room>=0&&g===0?'Hablá con '+objs[0][2]+'.':room>=0?'Salí por la puerta del sur. '+mission():mission()
$('guide').textContent=room<0?'Ir al destino':g===0?'Acercarme':'Ir a la salida'
$('verb').textContent=!note.hidden?'Seguir':i==null?'Objetivo':objs[i][3]==='npc'?'Hablar':objs[i][3]==='door'?room<0?'Entrar':'Salir':'Abrir'
$('where').textContent=room>=0?rooms[room]:s.x>=23?'Ciudadela':s.x>=19?'Puente Real':s.y>=19?'El muelle':s.y<10?'Los huertos':'Plaza Vieja'
}
function stop(){hold=-1;walk=[];target=null}
function say(name,msg){stop();note.hidden=false;note.innerHTML='<small>'+name+'　·　A ▾</small>'+msg;info()}
function interact(i){if(early())return proTalk(i);if(room<0&&i!=null&&offer(i))return;
if(i==null)return guide()
if(room>=0)return i===1?inside(-1):talk()
if(i>=9)return inside(i-9)
if(i===0&&s.ending==='house'){s.report=true;save();return say('Nela',['Llegaron hombres del norte. Nunca había visto su estandarte en la orilla.','Las viudas se juntaron en la ceca. Esta vez van a contar el oro ellas mismas.','Hay velas de Namar en la desembocadura. Se acabó el exilio para muchos.'][s.home])}
if(i===0&&s.ending){s.report=true;save();return say('Nela',s.ending==='open'?'Pagaron a las viudas. Con la primera moneda alquilamos botes para sacar a los chicos.':'El agua bajó un palmo. Pero Mara me vio con vos. ¿Quién se lo va a explicar?')}
let msg=['El rey lleva seis noches muerto y esta mañana me pagó el viaje. Mi barca naufragó. El sello del rey está en el arca del muelle, al sudeste. Lleváselo al sargento y te dejará cruzar.','Entre recibos de paga encontrás el sello real. Volvé al norte, junto al puente.','Conozco esa marca. ¡Arriba la barrera! El canciller te espera frente a la fortaleza del otro lado.','Es auténtico. Y la orden es para hombres que murieron hace años. Buscá a Mara en la taberna de la plaza, al oeste del río.'][i]
if(i===goal()&&i<4)s.q++
else if(i>=4&&i<=6){msg=s.loot.includes(i)?'Ya revisaste este cofre.':['Encontraste una espada de bronce.','Encontraste la moneda del primer rey.','Encontraste un anillo de ámbar.'][i-4];if(!s.loot.includes(i))s.loot.push(i)}
else msg=['El muelle queda al sur. Cuidado con el río.',s.q===0?'Tiene el nombre de Nela. Hablá con ella en la plaza.':'Solo quedan papeles mojados.',s.q<3?'Sin sello no hay paso. Preguntá en la plaza.':'El puente es tuyo.','Una ciudad se gobierna con tinta y pan.',,,, 'Vi un cofre detrás de los árboles al sur del barrio.','Detrás del castillo, al este, hay un tesoro.'][i]
say(objs[i][2],msg);save()
}
function action(){if(!note.hidden){note.hidden=true;info();return}stop();interact(near())}
function route(x,y,i){
stop();let todo=[[s.x,s.y,[]]],seen=new Set()
for(let [a,b,p] of todo){
if(dist(a,b,x,y)===(i<0?0:1)){walk=p;target=i<0?null:i;if(!p.length&&i>=0)interact(i);return true}
dirs.forEach(([u,v],j)=>{let m=a+u,n=b+v,k=m+n*W;if(free(m,n)&&!seen.has(k)){seen.add(k);todo.push([m,n,p.concat(j)])}})
}return false
}
function guide(){if(early())return route(objs[s.pro][0],objs[s.pro][1],s.pro);let i=room<0?goal():phase()===room+4?0:1;if(i==null)return say('Vado Real','Completaste la misión y encontraste los tres tesoros. Podés seguir paseando o probar la campaña.');if(!route(objs[i][0],objs[i][1],i))say('Puente cerrado','Primero conseguí permiso para cruzar.')}
function move(i){face=i;let [u,v]=dirs[i],x=s.x+u,y=s.y+v
if(!free(x,y)){if(early()){if(y===11&&x===7)proTalk(2);return}if(room>=0&&y===11&&x===7)return inside(-1);if(room<0&&i===0){let d=objs.findIndex(o=>o[0]===x&&o[1]===y);if(d>=9)return inside(d-9)}if(x===19&&s.q<3&&(y===12||y===13))say('Paso cerrado','Hablá con el sargento al lado de la barrera.');return}
s.x=x;s.y=y;dx=-16*u;dy=-16*v;step++;save();info()}
cv.onpointerdown=e=>{if(!note.hidden)return action();let r=cv.getBoundingClientRect(),x=Math.floor((camX+(e.clientX-r.left)*240/r.width)/16),y=Math.floor((camY+(e.clientY-r.top)*208/r.height)/16),i=objs.findIndex(o=>o[0]===x&&o[1]===y);if(!early()&&room<0&&i<0&&grid[y]?.[x]==="h"){let d=objs.findIndex((o,k)=>k>=9&&Math.abs(o[0]-x)<=2&&y<=o[1]&&o[1]-y<4);if(d>=9)return route(objs[d][0],objs[d][1],d)}if(!route(x,y,i)&&x>=19&&s.q<3)say('Puente cerrado','Necesitás el permiso del sargento.')}
$('act').onclick=note.onclick=action;$('guide').onclick=()=>{note.hidden=true;guide();info()}
$('reset').onclick=()=>{if(confirm('¿Volver a empezar el mapa?')){if(room>=0)inside(-1);s=origin?{x:7,y:9,pro:0,name:s.name,sex:s.sex,home:s.home,job:s.job,q:0,loot:[]}:{x:11,y:13,q:0,loot:[]};objs=outdoors;hometown();stop();note.hidden=true;save();info()}}
function press(i){if(!note.hidden)return;stop();hold=i;walk=[i]}
;[...$('pad').children].forEach((b,i)=>{b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);press(i)};b.onlostpointercapture=()=>hold=-1})
const keys=['arrowup','arrowleft','arrowright','arrowdown','w','a','d','s']
onkeydown=e=>{if(book.open)return;let i=keys.indexOf(e.key.toLowerCase());if(i>=0){e.preventDefault();if(!e.repeat)press(i%4)}else if(['Enter',' '].includes(e.key)&&!e.repeat){e.preventDefault();action()}}
onkeyup=e=>{if(keys.indexOf(e.key.toLowerCase())%4===hold)hold=-1};onblur=stop
const ink='#202639',gold='#ffe07f',cream='#ffeabb'
function rect(x,y,w,h,k){c.fillStyle=k;c.fillRect(Math.floor(x),Math.floor(y),w,h)}
function shadow(x,y,w=14){rect(x+1,y+11,w,4,'#203b4170')}
function dot(x,y,w,h,k){c.fillStyle=k;c.fillRect(Math.round(x*2)/2,Math.round(y*2)/2,w,h)}
function oval(x,y,w,h,k){for(let j=-h;j<=h;j++){let r=Math.round(w*Math.sqrt(1-j*j/h/h));rect(x-r,y+j,r*2,1,k)}}
function tree(x,y){
oval(x+10,y+13,12,4,'#16383555');rect(x+5,y-2,6,17,'#422e31');rect(x+6,y-2,2,16,'#935632')
let a=(x*3+y*7)%11<4?['#673e32','#ab492b','#de722b','#f3ac39','#ffe079']:['#153836','#19504b','#2d7051','#559952','#a9c85c']
for(let [u,v,r] of [[2,1,8],[13,1,8],[7,4,8],[7,-5,10],[12,-7,6],[4,-9,6],[8,-13,5]]){
oval(x+u,y+v,r,r-1,a[0]);oval(x+u,y+v-1,r-1,r-2,a[1]);oval(x+u-1,y+v-2,r-2,r-3,a[2]);oval(x+u-2,y+v-3,r-3,2,a[3])
for(let l=0;l<8;l++)rect(x+u-4+(v*l+40)%7,y+v-5+l%5,2,1,a[l%3+2])
}}
function lamp(x,y){
rect(x-2,y-2,5,8,ink);rect(x-1,y,3,4,'#ffa72b');rect(x,y,1,3,cream)
let g=c.createRadialGradient(x,y,0,x,y,12);g.addColorStop(0,'#ffb32d88');g.addColorStop(1,'#ffaf2000');rect(x-12,y-12,24,24,g)}
function house(x,y,w,h,i){
x*=16;y*=16;w*=16;h*=16
let fort=i===5,door=[1,4,5].includes(i),m=x+w/2,b=y+h,wood='#422935',tile=[0,2,3].includes(i)?['#652d31','#a13e30','#c35b36','#e89049']:['#202c45','#304866','#436486','#78a0ac']
rect(x+3,b-8,w+2,11,'#19343955');rect(x,y+13,w,h-13,ink)
for(let j=0;j<5;j++)for(let l=0;l<w-8;l+=9)rect(x+2+l+(j%2)*3,b-6-j*6,8,5,j===0||fort?'#918681':l%2?'#e6bc7b':'#c99768')
for(let l=2;l<w;l+=15){rect(x+l,b-28,3,23,wood);rect(x+l,b-28,1,23,'#965138')}
rect(x,b-8,w,3,wood);rect(x,b-29,w,6,'#542e36aa')
for(let u of [x+10,x+w-22]){rect(u-2,b-21,16,14,wood);rect(u,b-20,12,11,ink);for(let j=0;j<3;j++){rect(u+1+j*4,b-19,2,8,'#ffb244');rect(u+1+j*4,b-19,2,4,cream)}rect(u-3,b-9,18,2,'#af6240');for(let l=0;l<7;l++)rect(u+l*2,b-8+l%2,2,3,l%2?'#417040':'#ba4740')}
rect(m-9,b-19,18,19,wood);oval(m,b-18,9,5,wood)
for(let l=-7;l<7;l+=3)rect(m+l,b-19,2,18,door?'#91432b':'#663d35')
rect(m-7,b-7,14,2,wood);rect(m+3,b-11,2,2,gold)
if(door){rect(m-6,b-2,12,2,gold);lamp(m-12,b-16);lamp(m+11,b-16)}
for(let j=0;j<8;j++){let a=12-2*j;rect(x+a-2,y-2+j*4,w-2*a+4,7,ink);rect(x+a,y-2+j*4,w-2*a,4,tile[1]);for(let l=a;l<w-a-6;l+=7){let u=x+l+(j%2)*2;rect(u,y-2+j*4,6,3,tile[2]);rect(u,y-2+j*4,6,1,tile[3]);rect(u,y+j*4,2,1,tile[1])}}
for(let j=0;j<15;j++){rect(m-j,y+11+j,j*2+1,2,wood);if(j>3)rect(m-j+3,y+12+j,j*2-5,1,'#cb8c54')}
rect(m-4,y+18,9,8,wood);rect(m-2,y+19,2,5,gold);rect(m+1,y+19,2,5,gold)
rect(x+14,y-7,9,17,wood);rect(x+15,y-6,5,13,'#996047');rect(x+13,y-8,11,3,'#634342')
for(let j=0;j<4;j++)oval(x+18+Math.sin(clock/700+j)*2,y-12-j*3,2+j,2,'#ffecc735')
if(door){let u=m+16;rect(u-2,b-28,16,2,wood);rect(u,b-26,12,13,ink);rect(u+1,b-25,10,10,i===1?'#96342c':'#2b6466');rect(u+4,b-23,4,6,cream);rect(u+3,b-22,6,1,gold);rect(u+3,b-18,6,1,gold)}
if(fort){for(let u of [x,x+w-22]){rect(u,y-6,22,h+6,ink);for(let j=0;j<14;j++)for(let l=0;l<3;l++)rect(u+1+l*7,y-4+j*6,6,5,['#b7b8b0','#92959e','#646878'][l]);for(let j=0;j<3;j++)rect(u+8,y+8+j*23,4,11,ink);for(let j=0;j<17;j++){let r=Math.floor(j*.8);rect(u+11-r,y-23+j,2*r+1,2,tile[j%3])}rect(u+10,y-34,1,13,ink);rect(u+11,y-33,14,7,'#be3e36');rect(u+14,y-31,3,3,gold)}}
}
function person(x,y,i,moving=false){
let a=i<0&&origin?[origin.dark,origin.color,gold]:i<0?['#842434','#d94335','#ff8051']:i===0?['#183b6a','#2786ba','#8dd7db']:i===2?['#394055','#7f8798','#d0dde0']:['#513358','#96527a','#efaf61']
oval(x+8,y+14,7,2,'#19273388')
let p=['.....#######....','....#5555444#...','...#554444444#..','..#5444555444#..','..#4444333444#..','..#4433333344#..','..#4331331334#..','...#33333333#...','...##322223##...','..#8877777788#..','.#786666666687#.','.#673777777376#.','.#663666556366#.','.#666444554666#.','.#666777777666#.','.#66#444444#66#.','..##.##..##.##..']
let pal={'#':'#201f32',1:'#201c2d',2:'#d6855c',3:'#ffcf91',4:i===2?'#56637a':'#61313a',5:i===2?'#d6dde4':'#ac5834',6:a[0],7:a[1],8:a[2]}
let b=moving?step%2:0
for(let j=0;j<p.length;j++)for(let l=0;l<16;l++){let k=p[j][l];if(k==='.')continue
if(i<0&&face===0&&j>=4&&j<9&&l>=4&&l<12)k='4'
rect(x+l,y+j-4-b,1,1,pal[k])}
rect(x+4,y+12,3,b?1:3,ink);rect(x+9,y+12,3,b?3:1,ink)
if(i<0&&s.sex===1){rect(x+1,y-1,2,9,pal[4]);rect(x+13,y-1,2,9,pal[4])}
if(i<0){rect(x+4,y-2,8,1,gold);rect(x+7,y-4,2,3,gold);if(s.job===2)rect(x+12,y-3,1,15,gold);else for(let j=0;j<(s.job===1?4:8);j++)rect(x+12+j*.5,y+7-j,2,1,cream);rect(x+11,y+6,5,1,gold)}
}
function interior(t){
camX=camY=0;rect(0,0,240,208,'#10151e');rect(16,16,208,170,'#392634')
for(let j=0;j<15;j++)for(let l=0;l<10;l++)rect(19+20*l,60+j*8,19,7,['#784833','#895139','#955a3a'][(l+j*2)%3])
for(let j=0;j<5;j++)for(let l=0;l<13;l++)rect(17+16*l,20+8*j,15,7,j%2?'#61525a':'#705959')
for(let u of [24,70,162,194]){rect(u,21,17,42,ink);for(let j=0;j<4;j++)for(let l=0;l<4;l++)rect(u+2+l*4,25+j*9,3,7,['#af5334','#d39747','#508080'][(l+j)%3]);lamp(u+8,57)}
rect(99,25,42,36,ink);for(let j=0;j<9;j++)rect(102+j*4,55,4,-5-Math.abs(Math.sin(j+t/300))*14,j%2?gold:'#f0632d')
rect(89,67,62,111,ink);rect(91,69,58,108,['#993539','#285e64','#683658'][room]);for(let u of [94,145])rect(u,71,1,103,gold)
for(let x of [25,160]){rect(x,98,54,33,ink);rect(x+1,100,52,24,'#b77341');for(let j=0;j<5;j++)rect(x+3,103+4*j,47,1,'#854631');lamp(x+8,104);rect(x+25,104,15,13,cream);for(let j=0;j<4;j++)rect(x+27,106+j*3,10,1,'#876243')}
for(let u of [34,168]){
if(room===0){
for(let z=0;z<3;z++){let k=u+z*13;rect(k,69,12,18,ink);rect(k+1,71,10,14,'#ab663a');for(let j of [73,81])rect(k+1,j,10,2,'#4e4542');oval(k+6,70,5,2,'#db9653')}
rect(u+4,104,6,7,'#e59d35');rect(u+3,103,8,2,cream)
}else if(room===1){
rect(u,63,39,22,ink);for(let j=0;j<2;j++)for(let z=0;z<9;z++)rect(u+2+z*4,65+j*10,3,8,['#a75733','#a99b6b','#526f73','#99524d'][(j+z)%4])
for(let z=0;z<3;z++){rect(u+z*6,103,5,15,'#eac988');rect(u+z*6,107,5,2,'#a23532')}
}else{
for(let k of [u,u+24]){rect(k,61,13,32,'#615164');rect(k+2,61,6,32,'#d1ad82');rect(k-2,59,17,5,gold);rect(k-2,89,17,4,gold)}
rect(u+10,28,17,35,'#952b40');for(let z=-6;z<7;z++)rect(u+18-Math.abs(z)/2,44+z,Math.abs(z)+2,1,gold)
}}
rect(104,177,32,12,'#cc9859');rect(110,179,20,8,gold);person(112,80,room+1);diamond(120,65,gold);person(s.x*16+dx,s.y*16+dy,-1,dx||dy)
}
function diamond(x,y,k){for(let j=-4;j<=4;j++){let a=4-Math.abs(j);rect(x-a-1,y+j,2*a+3,1,ink);rect(x-a,y+j,2*a+1,1,k)}}
function draw(t){if(early())return village(t);if(room>=0)return interior(t);
let px=s.x*16+dx,py=s.y*16+dy
camX=Math.max(0,Math.min(W*16-240,Math.round(px-112)));camY=Math.max(0,Math.min(H*16-208,Math.round(py-96)))
c.save();c.translate(-camX,-camY)
let trees=[]
for(let j=0;j<H;j++)for(let i=0;i<W;i++){
let x=i*16,y=j*16,k=grid[j][i],r=(i*323+j*97+i*j*19)%113
if(x<camX-32||x>camX+260||y<camY-30||y>camY+240)continue
rect(x,y,16,16,'#719555')
for(let z=0;z<15;z++)dot(x+(r*7+z*4.5)%15,y+(r+z*13)%16,1.5,1,z%3?'#90aa58':'#5e8849')
if(k==='w'){rect(x,y,16,16,'#3487a2');rect(x+(i===20?0:14),y,i===21?0:2,16,'#75ccc1');for(let z=0;z<3;z++)rect(x+(r+z*7+Math.floor(t/400))%12,y+(j+z*6)%16,4,1,z?'#59b6b7':'#abdfc1')}
else if(k==='p'){rect(x,y,16,16,'#b48a59');for(let l=0;l<4;l++)for(let z=0;z<3;z++){let u=x+z*5;dot(u,y+l*4,4.5,3.5,['#d3a56b','#d4ad72','#cc9e67','#dab77d'][(l+z+r)%4]);dot(u,y+l*4,4,.5,'#edc78c')}
for(let [u,v] of dirs)if(!['p','b'].includes(grid[j+v]?.[i+u]))for(let z=0;z<16;z++){let h=(z*r)%3+1;rect(x+(u<0?0:u>0?16-h:z),y+(v<0?0:v>0?16-h:z),u?h:1,v?h:1,'#85a755')}}
else if(k==='b'){rect(x,y,16,16,'#543a3d');for(let l=0;l<16;l+=8){rect(x+l,y,7,16,'#b57047');rect(x+l,y,2,16,'#e3a45f')}rect(x,y+(j===12?0:13),16,3,ink)}
else{for(let z=0;z<4;z++)rect(x+(r+z*7)%15,y+(r+z*4)%15,2,3,z%2?'#669f4c':'#a0cd60');if(r%6===0){rect(x+7,y+6,2,6,'#498452');rect(x+6,y+5,4,3,r%4?cream:'#ff9865')}if(k==='t')trees.push([x,y])}
}
houses.forEach((a,i)=>house(...a,i));trees.forEach(a=>tree(...a))
for(let k=0;k<5;k++){rect(288+k*6,307,5,44,'#965d3e');rect(288+k*6,307,1,44,'#efba74')}
if(s.q<3){rect(306,190,10,35,ink);for(let z=0;z<5;z++)rect(307,192+z*7,8,4,z%2?gold:'#d44737')}
for(let i=0;i<objs.length;i++){
let [u,v,,type]=objs[i],x=u*16,y=v*16
if(type==="door"){if(i===goal())diamond(x+8,y-13,gold);continue}
if(type==='npc')person(x,y,i)
else{shadow(x,y);rect(x+1,y+3,14,12,ink);rect(x+2,y+5,12,8,'#a35031');rect(x+2,y+8,12,2,gold);rect(x+6,y+7,4,4,ink);if(s.loot.includes(i)||i===1&&s.q>1)rect(x+2,y+3,12,6,ink)}
if(i===goal()&&i<4||i>=4&&i<=6&&!s.loot.includes(i))diamond(x+8,y-11+Math.sin(t/250)*2,gold)
}
if(s.ending==="open"){person(128,208,2);person(208,192,2)}
person(px,py,-1,!!(dx||dy));rect(px+5,py-12,6,2,cream);rect(px+7,py-10,2,2,cream)
for(let j=0;j<20;j++){let a=(j*41+t/115)%240,b=(j*71+t/91)%208;dot(camX+a,camY+b,1.5,1,'#ffe094aa')}
c.restore()
}
function frame(t){
let dt=Math.min(60,t-clock);clock=t
let f=a=>Math.sign(a)*Math.max(0,Math.abs(a)-dt*.12)
dx=f(dx);dy=f(dy)
if(!dx&&!dy&&note.hidden){
if(walk.length||hold>=0){if(t-last>140){move(walk.length?walk.shift():hold);last=t}}
else if(target!=null){let i=target;target=null;if(near()===i||dist(s.x,s.y,objs[i][0],objs[i][1])===1)interact(i)}
}
draw(t);requestAnimationFrame(frame)}
c.scale(2,2);info();requestAnimationFrame(frame)
