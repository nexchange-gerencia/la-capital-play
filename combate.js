let fight=null,previous=0,soil,carry=0
const arms=['Infantería','Arqueros','Caballería']
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const high=u=>Math.hypot((u.x-345)*.72,u.y-113)<93
const forest=u=>Math.hypot((u.x-525)*.67,u.y-440)<85
function squadCount(u){return Math.max(0,Math.ceil(u.hp/u.life))}
function army(f,k){return f.units.filter(u=>u.side===k&&u.hp>0)}
function total(f,k){return army(f,k).reduce((n,u)=>n+squadCount(u),0)}
function createBattle(blue,red,boost=0,fort=0,training=false){
let f={time:0,blue,red,training,units:[],fx:[],pick:0,paused:true,started:false,cry:0,guard:0,reload:0,tip:'Elegí un grupo y tocá el terreno para ubicarlo. Probá mandar a la caballería al centro del bosque antes de empezar.'}
for(let side of [1,-1]){
let n=side===1?blue:red,counts=[n-Math.floor(n*.32)-Math.floor(n*.24),Math.floor(n*.32),Math.floor(n*.24)]
counts.forEach((num,i)=>{
if(!num)return
let life=[116,72,105][i]*(1+(side===1?boost:fort)/n),x=side===1?[232,117,136][i]:[734,844,798][i],y=(side===1?[264,120,418]:[264,95,150])[i]
f.units.push({side,i,x,y,life,hp:life*num,max:life*num,walk:0,wait:.35,flash:0,mode:'auto',dest:null,charge:0,hidden:false,face:side})
})}
return f}
function tickFight(f,dt){
f.time+=dt;tickHero(f,dt)
for(let k of ['cry','guard','reload'])f[k]=Math.max(0,f[k]-dt)
f.fx=f.fx.filter(e=>(e.tt-=dt)>0)
for(let u of f.units){
if(u.hp<=0)continue
u.flash=Math.max(0,u.flash-dt);u.wait-=dt
if(intercept(f,u))continue
let foes=army(f,-u.side);if(!foes.length)break
let range=u.i===1?(high(u)?405:242):73
let score=v=>dist(u,v)-(u.i===2&&v.i===1?165:0)+(forest(v)&&dist(u,v)>125?230:0)
let enemy=foes.sort((a,b)=>score(a)-score(b))[0]
if(u.focus!=null)enemy=foes.find(e=>e.i===u.focus)||enemy
if(u.i===2){let screen=foes.find(v=>v.i===0&&dist(u,v)<89);if(screen)enemy=screen}
let gap=dist(u,enemy),goal=u.dest||enemy
let move=u.dest||gap>range&&u.mode!=='hold'
if(move){
let d=dist(u,goal),speed=[42,37,88][u.i]*(forest(u)&&u.i!==2?.7:1)*(u.side===1&&f.cry?1.45:1)
if(d<5){u.dest=null;u.mode=u.i===1?'hold':'auto';continue}
let step=Math.min(d,dt*speed)
u.face=Math.sign(goal.x-u.x)||u.face;u.x+=step*(goal.x-u.x)/d;u.y+=step*(goal.y-u.y)/d;u.walk+=step;u.charge+=step
if(forest(u))u.hidden=true
continue}
u.face=Math.sign(enemy.x-u.x)||u.face
if(gap>range||u.wait>0)continue
let mult=u.side===1&&f.cry?1.5:1
if(u.i===1)mult*=forest(enemy)?.44:high(u)?1.8:1
if(u.i===0&&enemy.i===2)mult*=1.55
if(u.i===2&&enemy.i===1)mult*=1.7
let flank=u.i===2&&u.charge>125&&(u.hidden||Math.abs(u.y-enemy.y)>44||u.face===enemy.face)
if(flank){mult*=3.4;f.tip=u.side===1?'¡Carga por el flanco! Tus jinetes rompieron la línea.':'¡Carga enemiga! Protegé a tus arqueros.'}
if(enemy.side===1&&f.guard&&enemy.i===0)mult*=.28
let dmg=[15,18,15][u.i]*squadCount(u)*mult
enemy.hp=Math.max(0,enemy.hp-dmg);enemy.flash=.18
f.fx.push({x:u.x,y:u.y,a:enemy.x,b:enemy.y,tt:.32,bow:u.i===1,side:u.side,flank})
u.wait=[1,1.45,1.1][u.i];u.charge=0;u.hidden=false
}
if(!total(f,1)||!total(f,-1)||f.time>=95)f.done=true
}
function encounter(){
let m=s.enc,v=s.sites[m.b],a=m.side===1
dialog((a?'Ataque a ':'Defensa de ')+lands[m.b][0],houses[s.c][0]+' · '+(a?m.n:v.n)+' de los tuyos contra '+(a?v.n:m.n)+' rivales. Defensa del puesto +'+armor(s,m.b)+'. El mapa se detiene mientras peleás. A los 95 segundos gana quien defiende.',button('Pelear en primera línea',commander(s).hp?talents[s.c]+' · '+commander(s).hp+' de vida. '+trait[s.c]:'Necesitás al sanador. Podés dirigir el ejército.','deployBattle(true)',!commander(s).hp,true)+button('Dirigir la batalla','Mové tres tipos de tropas en tiempo real.','deployBattle()')+button('Simular este combate','Resolver según tropas, muros y equipo.','solveBattle(true)'))
}
function deployBattle(personal=false){
let m=s.enc,v=s.sites[m.b],a=m.side===1
let forces=createBattle(a?m.n:v.n,a?v.n:m.n,a?m.atk:armor(s,m.b),a?armor(s,m.b):m.atk);if(personal)startPersonal(forces,s.c);else openBattle(forces)}
function practice(){openBattle(createBattle(24,30,0,0,true))}
function activeBattle(){return !!fight&&pop.open}
function solveBattle(auto){
let m=s.enc,v=s.sites[m.b],a=m.side===1
s.event='';delete s.enc
if(auto)arrive(s,m)
else{
let atk=total(fight,a?1:-1),def=total(fight,a?-1:1)
recordBattle(s,(!def&&atk>0)===a)
if(!def&&atk)occupy(s,m,atk)
else{
v.n=Math.max(1,def);v.wall=Math.max(0,v.wall-1)
s.log=lands[m.b][0]+' resistió.'
if(atk&&s.sites[m.a].side===m.side){s.sites[m.a].n+=atk;s.log+=' Volvieron '+atk+' al origen.'}
}
if(s.sites[m.b].side===1)sel=m.b
target=null}
fight=null;pop.className='';saveWar();resume()}
function openBattle(f){
fight=f;previous=0;carry=0
pop.className='battle'
pop.innerHTML='<div class=warhead><div id=warbar></div><button id=duelAudio onclick="switchWarSound()"></button></div><canvas id=arena width=960 height=540></canvas><div id=squads>'+(f.hero?'<button id=champ onclick="asHero()"></button>':'')+''+arms.map((n,i)=>'<button id=unit'+i+' onclick="pickUnit('+i+')">'+n+'</button>').join('')+'<button id=unit3 onclick="pickUnit(3)">Todos</button></div><div id=tactics><button class=primary id=playWar onclick="toggleWar()">Empezar</button><button onclick="stance()">Avanzar</button><button id=shield onclick="special(1)">Escudos</button><button id=shout onclick="special(2)">Arenga</button></div><div id=melee hidden><button id=goHero class=primary onclick="toggleWar()"></button><button id=cut onclick="heroAction(&quot;a&quot;)"></button><button id=parry onclick="heroAction(&quot;s&quot;)"></button><button id=roll onclick="heroAction(&quot;d&quot;)"></button></div><div id=tipWar></div>'
if(!pop.open)pop.showModal()
pop.scrollTop=0
linkTouch(f);soundLabel()
if(!f.hero)f.tip='Arrastrá una unidad azul hasta un destino. Soltá sobre el enemigo para atacar. El bosque cubre a tus jinetes.'
soil=makeGround();drawBattle();updateBattle()}
function pickUnit(i){if(fight.hero){fight.hero.keys={};fight.hero.axis=null;if(fight.drag?.hero)releaseGrip(fight)}fight.pick=i;fight.tip=(i===3?'Ejército':arms[i])+' · Tocá un rival para atacarlo o el suelo para marchar.';updateBattle()}
function picked(){return army(fight,1).filter(u=>fight.pick===3||u.i===fight.pick)}
function commandAt(x,y,drag=false){
if(fight.pick===4){walkHero(fight,x,y);return}
let f=fight,unit=nearestGroup(army(f,1),{x,y},53),foe=nearestGroup(army(f,-1),{x,y},66)
if(unit&&!drag&&(!foe||dist(unit,{x,y})<dist(foe,{x,y})))return pickUnit(unit.i)
for(let u of picked()){
u.focus=foe?.i;u.mode='auto'
u.dest=foe?null:{x:Math.max(45,Math.min(915,x)),y:Math.max(48,Math.min(495,y+(f.pick===3?[0,-74,74][u.i]:0)))}}
f.tip=foe?'Objetivo · '+arms[foe.i]:(f.pick===3?'Ejército':arms[f.pick])+' · '+(forest({x,y})?'Ruta por el bosque. El follaje reduce el daño de las flechas.':high({x,y})?'Ruta a la altura. Los arqueros ganan alcance.':'Ruta marcada.')
updateBattle()}
function stance(){for(let u of picked()){u.focus=null;u.dest=null;u.mode='auto'}fight.tip='Avance libre. Cada grupo busca un enemigo.';updateBattle()}
function special(k){let f=fight;if(f.reload)return
if(k===1){f.guard=7;f.tip='Muro de escudos · Tu infantería recibe 72 % menos daño por 7 s.'}
else{f.cry=6;f.tip='Arenga · Más velocidad y 50 % más daño durante 6 s.'}
chime('charge');f.reload=17;updateBattle()}
function freeze(){releaseGrip(fight);if(fight.hero)fight.hero.keys={};fight.paused=true;updateBattle()}
function toggleWar(){releaseGrip(fight);if(!fight.started)chime("start");fight.started=true;fight.paused=!fight.paused;previous=0;updateBattle()}
function combatKey(e){
if(e.repeat)return
let k=e.key.toLowerCase();if(heroKeys(e,k))return
if(k===' '){e.preventDefault();toggleWar()}
if('1234'.includes(k))pickUnit(Number(k)-1)
if(k==='a')stance();if(k==='s')special(1);if(k==='d')special(2)}
function updateBattle(){
let f=fight
html('warbar','<b>Vos · '+total(f,1)+'</b><span>'+(f.paused?f.started?'Pausa':'Despliegue':Math.ceil(95-f.time)+' s')+'</span><strong>Rival · '+total(f,-1)+'</strong>')
for(let i=0;i<4;i++){
let el=$('unit'+i),u=army(f,1).find(v=>v.i===i)
el.disabled=i<3&&!u;el.setAttribute('aria-pressed',i===f.pick)
if(i<3)el.textContent=arms[i]+' '+(u?squadCount(u):0)}
$('playWar').textContent=f.paused?f.started?'Continuar':'Empezar':'Pausa'
for(let id of ['shield','shout']){$(id).disabled=f.reload>0;$(id).textContent=(id==='shield'?'Escudos':'Arenga')+(f.reload?' '+Math.ceil(f.reload):'')}
heroHud(f);$('tipWar').textContent=f.tip}
function battleFrame(now){
let f=fight
if(!f.paused&&previous){let d=Math.min(.12,(now-previous)/1000)
carry+=d;while(carry>=.04&&!f.done){tickFight(f,.04);carry-=.04}}
previous=now
if(f.done){
let won=total(f,1)>0&&(total(f,-1)===0||(!f.training&&s.enc.side<0))
let txt='Sobreviven '+total(f,1)+' de tus '+f.blue+' tropas. El rival conserva '+total(f,-1)+' de '+f.red+'.'
chime(won?"win":"loss");txt+=settleHero(f,won)
pop.className=''
fight=null
if(f.training){dialog(won?'Ganaste el paso':'El paso sigue cerrado',txt+'<br><br>Práctica sin bajas en tu campaña. Probá otra maniobra con las mismas fuerzas.',button('Repetir','',f.hero?'trainingHero('+f.hero.c+')':'practice()')+(f.hero?button('Cambiar de personaje','','chooseTraining()'):'')+'<a href="guerra.html">Ir a Conquista →</a>')}
else{fight=f;solveBattle(false);if(!pop.open)dialog(won?'Victoria':'Derrota',txt+'<br>'+s.log,button('Volver al mapa','','resume()'))}
return}
drawBattle();if(!f.ui||now-f.ui>150){updateBattle();f.ui=now}}
function makeGround(){
let bg=document.createElement('canvas');bg.width=960;bg.height=540;p=bg.getContext('2d');seed=50
rect(0,0,960,540,'#718448')
for(let j=0;j<4500;j++){let x=rnd()*960,y=rnd()*540;rect(x,y,3+Math.floor(rnd()*9),3,rnd()<.5?'#85934d':'#667d46')}
for(let i=0;i<3;i++)path([[0,285],[166,264],[392,284],[664,231],[960,245]],['#58683e','#aa905b','#c5aa70'][i],[84,70,58][i])
for(let i=0;i<4;i++){p.beginPath();p.ellipse(345,120-i*5,142-12*i,94-10*i,0,0,7);p.fillStyle=['#4d6140','#948a52','#b1a657','#c0b65d'][i];p.fill()}
for(let i=0;i<250;i++){let u={x:390+rnd()*270,y:375+145*rnd()};if(forest(u))pine(u.x,u.y,20+rnd()*34)}
for(let i=0;i<75;i++){let x=rnd()*960;pine(x,24+rnd()*23,43+rnd()*31);pine(x,560+rnd()*15,48+rnd()*36)}
label('ALTURA  ·  + alcance',345,93,'#ffefba',18);label('BOSQUE  ·  cobertura',525,489,'#ebffd5',18)
return bg}
function drawBattle(){
let f=fight;p=$('arena').getContext('2d');p.drawImage(soil,0,0)
for(let u of army(f,1)){
if(u.dest){p.setLineDash([8,6]);path([[u.x,u.y],[u.dest.x,u.dest.y]],'#fff4ae',3);p.setLineDash([]);dot(u.dest.x,u.dest.y,7,'#fff4ae')}
if((u.i===f.pick||f.pick===3)&&u.i===1){p.beginPath();p.arc(u.x,u.y,high(u)?405:242,0,7);p.strokeStyle='#e9f8ff80';p.lineWidth=2;p.stroke()}}
for(let u of f.units.filter(u=>u.hp>0).sort((a,b)=>a.y-b.y)){
let {x,y,i,side}=u,c=u.flash?'#fff':color(side)
if(side===1&&(f.pick===3||f.pick===i)){p.beginPath();p.ellipse(x,y,57,46,0,0,7);p.strokeStyle='#ffea8b';p.lineWidth=3;p.stroke()}
for(let j=0;j<Math.min(squadCount(u),12);j++){
let a=x+(j%4-1.5)*21+9,b=y+Math.floor(j/4)*20-12+Math.sin(u.walk*.2+j)*2
squadArt(u,c,j,a,b)}
rect(x-42,y-52,84,8,'#0d2430');rect(x-40,y-50,80*u.hp/u.max,4,c)
label(['Lanzas','Arcos','Jinetes'][i]+' '+squadCount(u),Math.max(69,Math.min(891,x)),Math.max(29,y-25),c,24)}
for(let e of f.fx)flight(e)
paintHero(f);drawGrip(f)}
