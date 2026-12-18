// El comandante es una persona fuera del recuento de tropas de la guarnición.
function commander(world){return world.leader??={hp:100,xp:0,fights:0,kills:0}}
function rank(h){return Math.min(6,1+Math.floor(h.xp/30))}
function vitality(h){return 100+10*(rank(h)-1)+(h.mail?20:0)}
const talents=['Rompefilas','Ballesta','Marea']
const trait=['Un barrido golpea a todos los grupos cercanos.','Disparás desde lejos. Buscá la altura para ganar alcance.','La primera estocada tras esquivar causa el triple de daño.']
function leaderInfo(){
const h=commander(s),lv=rank(h),gear=typeof forgeSummary==='function'?forgeSummary(s):''
dialog(houses[s.c][0],houses[s.c][1]+' · Nivel '+lv+' · '+h.hp+'/'+vitality(h)+' de vida<br>'+h.fights+' batallas personales · '+h.kills+' bajas causadas · '+h.xp+' XP<br><br><strong>'+talents[s.c]+'</strong> · '+trait[s.c]+(h.relic?'<br><br><strong>'+accords[s.c].gear+'</strong> · '+accords[s.c].buff:'')+(gear?'<br><br>'+gear:'')+'<br><br>'+houses[s.c][2]+'<br><br>En el próximo choque elegí pelear en primera línea. Si caés, tus tropas siguen peleando. Podés dirigirlas mientras te recuperás. Cada 30 XP hasta nivel 6 ganás vida y daño.',button('Visitar al sanador','12 de grano · Recuperás hasta 50 de vida.','healLeader()',h.hp>=vitality(h)||s.food<12)+button('Volver al mapa','','resume()'))}
function healLeader(){
let h=commander(s)
if(s.food>=12&&h.hp<vitality(h)){h.hp=Math.min(vitality(h),h.hp+50);s.food-=12;saveWar()}
leaderInfo()}
function trainingHero(c=0){startPersonal(createBattle(24,30,0,0,true),c)}
function startPersonal(f,c){
let h=f.training?commander({}):commander(s)
if(h.hp<=0)return
f.hero={...h,c,x:155,y:325,face:1,keys:{},cool:0,block:0,dash:0,immune:0,shield:0,flash:0,slash:0,charge:0,down:false,dealt:0,slain:0,walk:0}
f.pick=4;f.tip='Sos '+houses[c][0]+'. Arrastrá para moverte o tocá un enemigo para perseguirlo y atacar. '+trait[c]
openBattle(f)}
function asHero(){
if(!fight.hero||fight.hero.down)return
releaseGrip(fight);fight.pick=4;fight.tip='Tocá para moverte o perseguir. A golpea, S bloquea, D esquiva. W vuelve a tu personaje.';updateBattle()}
function walkHero(f,x,y){
const h=f.hero
const target=army(f,-1).sort((a,b)=>dist(a,{x,y})-dist(b,{x,y}))[0]
h.mark=target&&dist(target,{x,y})<65?target:null
h.goal=h.mark?null:{x,y}
f.tip=h.mark?'Persiguiendo · '+arms[h.mark.i]+'. Bloqueá antes del impacto.':'En movimiento. Tocá una unidad roja para trabarte en combate.'
}
function dirHero(h){
if(h.axis)return h.axis
let x=Number(!!h.keys.arrowright)-Number(!!h.keys.arrowleft),y=Number(!!h.keys.arrowdown)-Number(!!h.keys.arrowup)
let goal=h.mark||h.goal
if(!x&&!y&&goal){x=goal.x-h.x;y=goal.y-h.y}
let d=Math.hypot(x,y)
return d?[x/d,y/d]:[h.face,0]}
function moveHero(h,len){
let [dx,dy]=dirHero(h)
h.x=Math.max(30,Math.min(930,h.x+dx*len));h.y=Math.max(64,Math.min(510,h.y+dy*len));h.face=Math.sign(dx)||h.face;h.walk+=len}
function reach(h){return h.c===1?high(h)?330:220:95}
function strike(f){
let h=f.hero
if(h.cool>0||h.down)return
let foes=army(f,-1).filter(e=>dist(e,h)<=reach(h)).sort((a,b)=>dist(a,h)-dist(b,h))
if(!foes.length){f.tip='Fuera de alcance. Tocá el grupo enemigo para acercarte.';return}
if(h.mark&&foes.includes(h.mark))foes=[h.mark,...foes.filter(e=>e!==h.mark)]
h.slash=.22;h.cool=h.c===1?(h.relic?0.8:1.15):.78;h.face=Math.sign(foes[0].x-h.x)||h.face
for(let e of foes.slice(0,h.c===0?3:1)){
let hit=([58,54,60][h.c]+(rank(h)-1)*8+(h.relic&&h.c===0?18:0)+(h.blade||0)*10)*(h.c===2&&h.charge?3:1)
h.dealt+=Math.min(hit,e.hp)
let before=squadCount(e);e.hp=Math.max(0,e.hp-hit);h.slain+=before-squadCount(e);e.flash=.18
f.fx.push({x:h.x,y:h.y,a:e.x,b:e.y,tt:.32,bow:h.c===1,side:1})}
h.charge=0}
function heroAction(k){
let f=fight,h=f.hero
if(h.down||f.paused){f.tip='Arrancá la batalla para usar habilidades.';return}
if(k==='a')strike(f)
if(k==='s'&&!h.shield){h.block=1.65;h.shield=4}
if(k==='d'&&!h.dash){moveHero(h,123);h.immune=.55;h.dash=h.relic&&h.c===2?2:3;if(h.c===2)h.charge=1.9}}
function heroKeys(e,k){
let h=fight.hero
if(!h||h.down)return false
if(k==='w'){asHero();return true}
if(k.startsWith('arrow')){e.preventDefault();if(fight.pick!==4)asHero();h.keys[k]=true;h.mark=h.goal=null;return true}
if(fight.pick===4&&['a','s','d'].includes(k)){heroAction(k);return true}
return false}
document.onkeyup=e=>{if(fight?.hero)delete fight.hero.keys[e.key.toLowerCase()]}
function tickHero(f,dt){
let h=f.hero
if(!h||h.down)return
for(let k of ['cool','block','dash','immune','flash','slash','shield','charge'])h[k]=Math.max(0,h[k]-dt)
if(h.mark&&h.mark.hp<=0)h.mark=null
const spd=h.greaves?182:152
if(h.axis||Object.keys(h.keys).length)moveHero(h,dt*spd)
else if(h.mark&&dist(h,h.mark)<=reach(h))strike(f)
else if(h.mark||h.goal){
if(dist(h,h.mark||h.goal)<7)h.goal=null
else moveHero(h,dt*(h.greaves?180:150))}
}
function intercept(f,u){
let h=f.hero
if(!h||h.down||u.side!==-1||u.wait>0||dist(h,u)>(u.i===1?200:80))return false
if(u.i===1&&army(f,1).some(v=>dist(v,u)<dist(h,u)))return false
u.wait=1.45;u.charge=0
let damage=h.immune?0:h.block?1:Math.max(1,Math.min(19,5+squadCount(u))-(h.mail?2:0))
h.hp=Math.max(0,h.hp-damage);h.flash=.2
f.fx.push({x:u.x,y:u.y,a:h.x,b:h.y,tt:.32,bow:u.i===1,side:-1})
if(!h.hp){releaseGrip(f);h.down=true;f.pick=3;f.tip='Caíste. Ahora dirigís las tropas. Visitá al sanador en el mapa para volver al frente.'}
return true}
function settleHero(f,won){
let h=f.hero
if(!h)return ''
let xp=Math.min(28,Math.floor(h.dealt/40)+(won?10:3))
if(!f.training){
let l=commander(s);l.hp=h.hp;l.xp+=xp;l.fights++;l.kills+=h.slain}
return '<br><strong>'+houses[h.c][0]+'</strong> · '+h.slain+' bajas · '+h.hp+' de vida'+(f.training?' · Práctica':' · +'+xp+' XP')}
function heroHud(f){
let h=f.hero
if(!h)return
let on=f.pick===4
$('champ').disabled=h.down;$('champ').setAttribute('aria-pressed',on)
$('champ').textContent=houses[h.c][0].split(' ')[0]+' ♥ '+h.hp
$('melee').hidden=!on;$('tactics').hidden=on
if(!on)return
$('goHero').textContent=f.paused?f.started?'Seguir':'Empezar':'Pausa'
for(let [id,name,k] of [['cut','Atacar','cool'],['parry','Bloquear','shield'],['roll','Esquivar','dash']]){
let el=$(id);el.disabled=f.paused||h[k]>0;el.textContent=name+(h[k]>0?' '+Math.ceil(h[k]):'')}}
function paintHero(f){
let h=f.hero
if(!h||h.down)return
let {x,y,face}=h
if(h.goal||h.mark){let g=h.goal||h.mark;p.setLineDash([6,7]);path([[x,y],[g.x,g.y]],'#ffdf78',3);p.setLineDash([]);dot(g.x,g.y,6,'#ffd86a')}
p.save();p.translate(x,y);p.scale(face,1)
if(f.pick===4){p.beginPath();p.arc(0,0,reach(h),0,7);p.strokeStyle='#ffec9155';p.lineWidth=2;p.stroke()}
const cloak=['#2c6d91','#8c2f39','#2c6a62'][h.c]
const armorC=h.mail?'#c7ced4':['#566d82','#a93b3b','#396e67'][h.c]
const rim=['#53cbef','#f4bb4b','#d782cf'][h.c]
dot(0,0,24,'#18242daa');dot(0,0,20,h.block?'#76eaff':rim);dot(0,0,17,'#233242')
path([[-9,-16],[-34,10+4*Math.sin(h.walk*.12)],[5,5]],cloak)
rect(-11,-9,8,19,h.greaves?'#58636d':'#1c2630');rect(4,-9,8,19,h.greaves?'#58636d':'#1c2630')
rect(-11,-25,23,20,h.flash?'#ff8866':armorC)
rect(-9,-42,19,18,'#ffe6ac');rect(-10,-44,21,8,h.c===0?'#402924':h.c===1?'#6a2934':'#284b49')
if(h.c===0)rect(-11,-48,22,6,'#8fa3b4')
else if(h.c===1)rect(-11,-48,22,6,'#ffc95a')
else path([[-12,-43],[0,-53],[11,-43]],'#45857b')
rect(-8,-34,18,4,'#343136');dot(-10,-12,11,'#eed692');dot(-10,-12,8,h.c===0?'#2e6a8d':h.c===1?'#7b2732':'#295b55')
path([[10,-10],[25,-33]],h.blade===2?'#99f1ff':h.blade===1?'#fff7d0':'#fffdeb',h.blade?6:5)
if(h.slash||h.block||h.immune){p.beginPath();p.arc(0,-8,h.slash?57:33,h.slash?-1.5:0,h.slash?1.6:7);p.lineWidth=6;p.strokeStyle=h.block?'#73edff':'#fff0ac';p.stroke()}
p.restore();label(houses[h.c][0].split(' ')[0],x,y-52,'#ffe799',21)}
function chooseTraining(){dialog('Primera línea','Tus tropas pelean solas mientras vos controlás a su líder. Tocá una unidad azul en la barra para darle órdenes y tu nombre para volver al héroe. Esta práctica no altera tu partida.',houses.map(([n],i)=>button(n+' · '+talents[i],trait[i],'trainingHero('+i+')')).join('')+'<a href="guerra.html">Ir a Conquista</a>')}