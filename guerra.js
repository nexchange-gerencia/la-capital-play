const $=id=>document.getElementById(id),pop=$('pop'),key='vado-guerra-1'
let s,sel=0,target=null,rate=1,last=0,acc=0,err=false
function button(a,b,fn,off=false,main=false){return '<button '+(main?'class=primary ':'')+(off?'disabled ':'')+'onclick="'+fn+'">'+a+(b?'<em>'+b+'</em>':'')+'</button>'}
function dialog(title,text,buttons){pop.innerHTML='<small>La guerra de los rehenes</small><h2>'+title+'</h2><p>'+text+'</p>'+buttons;if(!pop.open)pop.showModal();pop.scrollTop=0;last=0}
pop.oncancel=e=>e.preventDefault()
function resume(){pop.close();last=0;render();events()}
function start(i){if(s&&s.c!==i&&!saveWar())return storageProblem();acc=0;rate=1;$('rate').textContent=1;s=fresh(i);extendMap(s);sel=0;target=null;saveWar();rules()}
function rules(){dialog(houses[s.c][0]+' · '+houses[s.c][1],houses[s.c][2]+'<br><br><b>Rescatá a '+family[s.c]+' en la Prisión y sostené Vado Real durante 40 segundos.</b><br><br>① Tocá ⌂ Bastión para organizar a tus trabajadores. Tu bastión azul ya está seleccionado. Tocá Trigal para ganar grano o Pinar para levantar muros. Mandá la mitad de la tropa.<br><br>② Tocá un puesto azul para tomar el mando. Para reforzarlo desde otro puesto, elegí primero el origen y después el destino por un camino directo. El gris dorado es neutral y el rojo es de Varo.<br><br>③ Reclutá en cuarteles. Cada 8 segundos llega la cosecha. Las tropas en camino siguen peleando aunque pierdas el origen.<br><br>④ El rombo dorado marca una misión de tu casa. Abrí el botón de tu apellido para negociar una plaza.<br><br>⑤ La ruta roja anticipa el próximo ataque. Tocá el informe bajo el mapa. En batalla elegí «Pelear en primera línea» para entrar con tu héroe.<br><br>Espacio pausa · A marcha · S mitad · W levas · D muro · Flechas para elegir ruta.',button('Dar órdenes','','resume()',false,true))}
function pauseWar(){saveWar();dialog('Consejo de guerra',houses[s.c][2]+'<br><br>'+s.log,button('Volver al frente','','resume()',false,true)+button('Ver controles','','rules()')+button('Batalla de práctica','Sin afectar el guardado','practice()')+button('Cambiar de casa','Tus otros guardados','choose()')+'<a href="./">Inicio</a>')}
function bag(){const gear=typeof forgeSummary==='function'?forgeSummary(s):'';dialog('Inventario · '+houses[s.c][0],'Llevás una pieza de ejército activa. El equipo personal se usa aparte.'+(gear?'<br><br>'+gear:'')+evidence(s)+(!s.items.length?' Conquistá puestos para conseguir botín.':''),button('Misión de casa',houseLabel(s),'housePanel()')+s.items.map(i=>button((s.equip===i?'◆ ':'')+loot[i],bonus[i],'equip('+i+')',i===5||s.equip===i)).join('')+button('Cerrar','','resume()'))}
function equip(i){s.equip=i;saveWar();bag()}
function deal(k){if(k===0){s.gold+=35;s.log='Perdonaste al carcelero. Recuperaste el oro de tu casa.'}else{s.sites[5].n+=12;s.log='Abriste las celdas. Doce prisioneros juraron por tu casa.'}s.choice=k;s.event='';saveWar();if(houseState(s)==='verdict')housePanel();else resume()}
function pact(k){
s.pact=k
if(k===1){s.sites[sel].n+=18;s.log='La Guardia del Río juró por vos. Su señor espera la corona.'}
if(k===2){s.sites[5].n=Math.max(1,s.sites[5].n-7);s.log='La mitad de los guardias de la Prisión desertó.'}
if(k===3){s.wood+=24;s.log='Quemaste la carta. Los carpinteros desmontaron el patíbulo.'}
s.event='';saveWar();resume()
}
function events(){
if(s.event==="clash"){encounter();return}
if(s.event==='pact'){
if(!s.sites.some(v=>v.side===1)){s.event='';return}
dialog('El precio de un apellido','Tu primo Aldo te manda una carta con el anillo de '+family[s.c]+'. «Los guardias me obedecen a mí. Jurá que me vas a coronar y al amanecer tendrás mi ejército». En el borde del papel reconocés la letra de tu madre. «No confíes en él».',button('Jurar por tu sangre','18 tropas aquí y ahora. Al llegar a la capital, Aldo reforzará cada oleada con 6 hombres para cobrar la promesa.','pact(1)')+button('Falsificar la orden de relevo','El sello del anillo retira hasta 7 defensores de la Prisión.','pact(2)')+button('Exhibir la carta en la plaza','Tu gente derriba el patíbulo. Ganás 24 de madera.','pact(3)'));return}

if(s.end){let won=s.end==='win';dialog(won?'Victoria · Una corona para dos':'Cayó tu última bandera',won?('Fin de Conquista · '+s.sites.filter(v=>v.side===1).length+'/12 plazas · '+family[s.c]+' a salvo · 40 s de defensa cumplidos.<br><br>'+ (s.patio==='testigos'?'Los carreteros leen los nombres de los guardias ante el consejo. ':s.patio==='falso'?'El sello de abedul arde en el brasero del salón. ':'')+houseEpilogue(s))+' '+(s.pact===1?'Aldo murió frente a las murallas exigiendo lo que le prometiste. ':'')+family[s.c]+' coloca la corona sobre tu cabeza. '+(s.choice===0?'El carcelero se sienta entre los nobles. Las familias de los presos se levantan y salen.':'Los antiguos presos custodian el salón. Ningún noble se atreve a pedir que vuelvan a las celdas.'):'Varo se queda con el estuario. Probá fortificar el puente y dejar tropas en la retaguardia.',(won?coronation(s):'')+button('Guerras de las casas','','choose()')+'<a href="./">Inicio</a>');return}
if(s.event==='rescue')dialog('La llave de '+family[s.c],family[s.c]+' sale de la celda. «Me prometiste que volverías. ¿Qué les prometiste a ellos?» El carcelero ofrece devolverte la paga robada si lo dejás ir con los presos.',button('Aceptar el trato','35 monedas para la guerra.','deal(0)')+button('Liberar a los presos','12 soldados en la Prisión.','deal(1)'))
if(s.event==='siege')dialog('El precio de la corona','Los banqueros de Varo compraron tres compañías. Van a atacar la capital desde Puerto, Fragua y Atalaya aunque controles esos caminos. Tenés 40 segundos para resistir. El tesoro real aporta 15 de oro extra por cosecha.'+(s.items.includes(5)?'':' Todavía tenés que rescatar a '+family[s.c]+'.'),button('Preparar la defensa','','defend()'))
}
function defend(){s.event='';sel=8;target=null;saveWar();resume()}
function selectBase(){sel=s.sites[0].side===1?0:Math.max(0,s.sites.findIndex(v=>v.side===1));target=null;render()}
function select(i){
if(i===sel){target=null}
else if(near(sel).includes(i)&&s.sites[sel].side===1)target=i
else if(s.sites[i].side===1){sel=i;target=null}
else{s.log='Para ir a '+lands[i][0]+' necesitás un puesto en '+near(i).map(j=>lands[j][0]).join(' o ')+'.';target=null}
render()}
function order(half){
if(target===null||s.sites[sel].side!==1)return
let n=s.sites[sel].n
if(send(s,sel,target,half?Math.floor(n/2):n-1)){chime('mark');s.log='En marcha hacia '+lands[target][0]+'.';target=null;saveWar();render()}}
function build(k){if(buy(s,sel,k)){chime("mark");s.log=upgrades[k][0]+' en '+lands[sel][0];saveWar();render()}}
function speed(){rate=rate===1?2:1;$('rate').textContent=rate}
function html(id,t){let e=$(id);if(e._t!==t){e.innerHTML=t;e._t=t}}
function render(){
if(s.sites[sel].side!==1&&s.sites.some(v=>v.side===1)){sel=s.sites.findIndex(v=>v.side===1);target=null}
let v=s.sites[sel],inc=income(s),cap=s.sites[8].side===1,freed=s.items.includes(5)
html('bar','<b>Oro '+s.gold+' (+'+inc[0]+')</b><b>Madera '+s.wood+' (+'+inc[1]+')</b><b>Grano '+s.food+' (+'+inc[2]+')</b>')
html('mission',houseLabel(s));$('mission').setAttribute('data-ready',['ready','verdict'].includes(houseState(s)))
html('report',briefing(s))
html('profile',houses[s.c][0].split(' ')[0]+' ♥ '+commander(s).hp)
html('hero','<div id=face style="background:url(corte.webp) '+s.c*50+'% 0/300% 200%;aspect-ratio:1"></div><div><small>'+houses[s.c][1]+'</small><h3>'+houses[s.c][0]+'</h3></div>')
html('objective','◆ '+(freed?family[s.c]+' a salvo':'Rescatá a '+family[s.c]+' en la Prisión')+' · '+(cap?(s.hold>=200?'Defensa cumplida · conservá la capital':'Defendé Vado Real '+Math.floor(s.hold/5)+'/40 s · '+s.wave+'/3 oleadas enviadas'):'Tomá Vado Real')+'<br><small>Dominio opcional · '+s.sites.filter(v=>v.side===1).length+'/12</small>')
html('clock','Cosecha en '+Math.ceil((40-s.t%40)/5)+' s · '+(cap?'Asedio':'Varo mueve en '+Math.ceil((100-s.t%100)/5)+' s'))
html('news',(err?'Sin guardado local. ':'')+s.log)
html('town',lands[sel][0]+(target!==null?' → '+lands[target][0]:''))
html('garrison',v.n+' tropas · Defensa +'+armor(s,sel)+(v.barr?' · Cuartel':'')+(v.farm?' · Granja':''))
if(v.side!==1){html('orders','');html('build','');html('hint','Esperando a tus tropas…');return}
let hint=sel===10?'Faro · Tocá el informe para falsificar una retirada.':sel===11?'Juncal · Tus tropas salen al doble de velocidad.':'Tocá un destino conectado por un camino iluminado.',orders=''
if(target!==null){
let w=s.sites[target],all=v.n-1,half=Math.floor(v.n/2),friend=w.side===1
hint=friend?'Mandá refuerzos o tomá el mando de este puesto.':'Defensa rival '+(w.n+armor(s,target))+' · Bonificación máxima +'+power(s)+' (hasta +1 por soldado). Superá su defensa.'
orders=button((friend?'Reforzar':'Atacar')+' con '+all,'','order(false)',all<1,true)+button('Mitad · '+half,'','order(true)',half<1)+button(friend?'Tomar mando':'Cancelar','',friend?'sel=target;target=null;render()':'target=null;render()')
}else orders=near(sel).map(j=>button('→ '+lands[j][0]+' · '+s.sites[j].n,'','select('+j+')')).join('')
if(target===10)hint+=' Faro · Permite falsificar órdenes.';if(target===11)hint+=' Juncal · Marcha doble al salir.';html('hint',hint);html('orders',orders)
html('build',upgrades.map(([n,g,w,f],k)=>k===1&&v.barr||k===2&&v.farm?'':button(n,[g?g+' oro':'',w?w+' madera':'',f?f+' grano':''].filter(Boolean).join(' · '),'build('+k+')',!buy(s,sel,k,true))).join(''))
}
field.onclick=e=>{let b=field.getBoundingClientRect(),x=(e.clientX-b.left)*960/b.width,y=(e.clientY-b.top)*672/b.height
let i=lands.findIndex(l=>Math.hypot(x-l[1],y-l[2])<70);if(i>=0)select(i)}
document.onkeydown=e=>{if(paseo){teclaPatio(e);return}if(activeBattle()){combatKey(e);return}if(pop.open||!s||e.repeat)return
let k=e.key.toLowerCase()
if(k===' '){e.preventDefault();pauseWar()}
if(k==='a')order(false);if(k==='s')order(true);if(k==='w')build(0);if(k==='d')build(3)
if(k.startsWith('arrow')){e.preventDefault();let r=near(sel),d=['arrowleft','arrowup'].includes(k)?-1:1;select(r[target===null?0:(r.indexOf(target)+d+r.length)%r.length])}}
document.onvisibilitychange=()=>{if(document.hidden&&activeBattle())freeze();else if(document.hidden&&s&&!pop.open)pauseWar()}
function loop(now){
if(activeBattle())battleFrame(now);else if(paseo&&pop.open)dibujarPaseo(now);else if(pop.open&&pop.className==="village")drawVillage(now);
if(s&&!pop.open){
if(last)acc+=Math.min(now-last,250)*rate
while(acc>=200&&!pop.open){acc-=200;step(s);render();if(s.t%5===0||s.event||s.end)saveWar();events()}
last=now;paint(now)}
requestAnimationFrame(loop)}
soundLabel()
s=readWar(key)
if(s)extendMap(s)
if(typeof location!=='undefined'&&location.hash==='#heroe')chooseTraining();else if(typeof location!=="undefined"&&location.hash==="#batalla")practice();else if(s){paint(0);render();if(s.event||s.end)events();else pauseWar()}else{ s=fresh(0);paint(0);s=null;choose()}
requestAnimationFrame(loop)