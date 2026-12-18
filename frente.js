const houses=[
['Eira Ordal','Capitana de la presa','Tu hijo Teo abrió las compuertas para salvar a cien familias. El mariscal Varo lo va a colgar por desobediencia.','Tus murallas resisten 3 golpes extra.'],
['Darío Sorel','Tesorero de la flota','Tu hija Inés descubrió que Varo cobra la paga de soldados muertos. Ahora figura en la misma lista.','Empezás con 45 monedas extra.'],
['Sira de Namar','Almirante en el exilio','Tu hermano Ivo se entregó a Varo para que tus barcos pudieran volver. Mañana lo embarcan hacia las minas.','Tus columnas marchan un 45 % más rápido.']]
const family=['Teo','Inés','Ivo']
const lands=[['Bastión',108,348,21],['Trigal',261,164,4],['Pinar',258,527,4],['Puente',415,344,8],['Ceca',503,105,7],['Prisión',505,555,10],['Atalaya',651,333,12],['Puerto',767,152,11],['Vado Real',846,407,24],['Fragua',746,569,8],['Faro',516,230,5],['Juncal',535,435,6]]
const links=[[0,1],[0,2],[0,3],[1,3],[1,4],[2,3],[2,5],[3,4],[3,5],[3,6],[4,7],[5,9],[5,6],[6,7],[6,8],[6,9],[7,8],[9,8],[1,10],[10,7],[10,6],[2,11],[11,9],[11,6]]
const near=i=>links.filter(l=>l.includes(i)).map(([a,b])=>a===i?b:a)
const loot=['','Pan de campaña','Botas del monte','Cuerno de guerra','Sello de oro','Llave de hierro','Arco largo','Vela roja','','Espada de sal']
const bonus=['','+4 grano por cosecha','+20 % velocidad','+3 en ataque','+4 oro por cosecha','Rescatás a tu familiar','+4 en defensa','+35 % velocidad','','+5 en ataque']
function fresh(c){return {c,battles:{total:0,won:0},t:0,gold:c===1?85:40,wood:32,food:42,sites:lands.map((l,i)=>({side:i===0?1:i>=5&&i<=9?-1:0,n:l[3],wall:i===0||i===8?1:0,barr:i===0,farm:false})),march:[],items:[],equip:0,hold:0,wave:0,log:'Elegí Trigal o Pinar y mandá tropas. El azul es tuyo.',event:'',end:''}}
function income(s){
let a=[3,2,3]
if(s.sites[0].side===1){const work=village(s).jobs;for(let i=0;i<3;i++)a[i]+=work[i]}
s.sites.forEach((v,i)=>{if(v.side===1){a[0]+=i===4?7:i===8?15:1;a[1]+=i===2?8:0;a[2]+=(i===1?8:0)+(v.farm?5:0)}})
if(s.equip===1)a[2]+=4;if(s.equip===4)a[0]+=4
return a}
function armor(s,i){let v=s.sites[i];return v.wall*5+(v.side===1?3*(s.c===0)+4*(s.equip===6):0)}
function power(s){return s.equip===3?3:s.equip===9?5:0}
function send(s,a,b,n){
let v=s.sites[a];if(!v.side||!near(a).includes(b)||n<1||n>=v.n)return false
let d=Math.hypot(lands[a][1]-lands[b][1],lands[a][2]-lands[b][2])
v.n-=n;s.march.push({a,b,n,side:v.side,p:0,d:d/(v.side===1?58*(a===11?2:1)*(1+.45*(s.c===2)+.2*(s.equip===2)+.35*(s.equip===7)):35),atk:v.side===1?Math.min(n,power(s)):0})
return true}
function recordBattle(w,won){
 const stats=w.battles??={total:0,won:0,partial:true}
 stats.total++
 if(won)stats.won++
}
function arrive(s,m){
let v=s.sites[m.b],name=lands[m.b][0]
if(v.side===m.side){v.n+=m.n;s.log=name+' recibió '+m.n+' refuerzos.';return}
let dmg=m.n+m.atk-v.n-armor(s,m.b)
if(m.side===1||v.side===1)recordBattle(s,(dmg>0)===(m.side===1))
if(dmg<=0){v.n=Math.max(1,v.n-Math.max(0,m.n+m.atk-armor(s,m.b)));v.wall=Math.max(0,v.wall-1);s.log=name+' resistió. Quedan '+v.n+' defensores.';return}
occupy(s,m,Math.min(dmg,m.n))}
function occupy(s,m,left){let v=s.sites[m.b],name=lands[m.b][0];v.side=m.side;v.n=left;v.wall=0
s.log=(m.side===1?'Tomaste ':'Varo tomó ')+name+'.'
if(m.side===1&&loot[m.b]&&!s.items.includes(m.b)){
s.items.push(m.b);s.log+=' Botín · '+loot[m.b]+'.'
if(!s.equip&&m.b!==5)s.equip=m.b
if(m.b===5)s.event='rescue'
}
if(m.b===8){s.hold=0;if(m.side===1){s.event='siege';s.wave=0}}
}
const upgrades=[['Levas +6',10,0,12],['Cuartel',12,18,0],['Granja',6,14,0],['Muro +5',0,14,0]]
function buy(s,i,k,check=false){
let v=s.sites[i],[_,g,w,f]=upgrades[k]
if(v.side!==1||s.gold<g||s.wood<w||s.food<f||![v.barr,!v.barr,!v.farm,v.wall<3][k])return false
if(!check){s.gold-=g;s.wood-=w;s.food-=f
if(!k)v.n+=6;if(k===1)v.barr=true;if(k===2)v.farm=true;if(k===3)v.wall++}
return true}
function step(s){
if(s.event||s.end)return
s.t++
if(s.t===150&&!s.pact&&!s.items.includes(5)&&s.sites[8].side===-1){s.event='pact';return}
for(let m of [...s.march]){m.p+=.2/m.d;if(m.p>=1){s.march.splice(s.march.indexOf(m),1);if(s.tactics!==false&&m.side!==s.sites[m.b].side&&(m.side===1||s.sites[m.b].side===1)){
s.enc=m;s.event='clash';break
}
arrive(s,m);if(s.event)break}}
if(!s.event&&!s.sites.some(v=>v.side===1)&&!s.march.some(m=>m.side===1))s.end='defeat'
if(s.t%40===0){
let [g,w,f]=income(s);s.gold+=g;s.wood+=w;s.food+=f
s.sites.forEach((v,i)=>{if(i!==s.enc?.b&&v.side===-1&&v.n<(i===8?34:17))v.n+=1})
}
if(s.sites[8].side===1){
s.hold++
if([10,75,143].includes(s.hold)){let a=[7,9,6][s.wave++];s.march.push({a,b:8,side:-1,n:9+s.wave*4+(s.pact===1?6:0)+levy(s,a),p:0,d:6,atk:0});s.log='¡Mercenarios rumbo a Vado Real! Mandá refuerzos.'}
if(!s.event&&s.hold>=200&&s.items.includes(5))s.end='win'
}else{
if(!s.plan||s.plan.due<s.t)planRaid(s)
if(s.plan&&s.plan.due===s.t)executeRaid(s)
}}
function extendMap(w){
village(w)
while(w.sites.length<lands.length)w.sites.push({side:0,n:lands[w.sites.length][3],wall:0,barr:false,farm:false})
if(!w.plan)planRaid(w)
}
function planRaid(w){
let due=(Math.floor(w.t/100)+1)*100
let priorities=[[1,4,2,10],[5,9,11,6],[0,3,10,11]][(due/100-1)%3]
let best=-Infinity,raid=null
w.sites.forEach((v,i)=>{
if(v.side!==-1||v.n<6||i===w.enc?.b)return
for(let j of near(i)){
let x=w.sites[j];if(x.side===-1)continue
let weight=priorities.indexOf(j),n=Math.min(v.n-1,Math.ceil(v.n*.72))
let score=(weight>=0?17-weight*3:0)+(x.side===1?10:0)+Math.min(9,n-x.n-armor(w,j))
if(score>best){best=score;raid={from:i,to:j,n,due}}
}})
w.plan=raid||{due,rest:true}
}
function executeRaid(w){
let r=w.plan
if(!r.rest){
let v=w.sites[r.from],n=Math.min(r.n,v.n-1)
if(r.fake||v.side!==-1||w.sites[r.to].side===-1||w.enc?.b===r.from||n<=0)w.log='Varo perdió la oportunidad de atacar '+lands[r.to][0]+'.'
else if(send(w,r.from,r.to,n))w.log='Varo envió '+n+' soldados de '+lands[r.from][0]+' a '+lands[r.to][0]+'.'
}
planRaid(w)
}
function briefing(w){
if(w.sites[8].side===1)return '◆ Asedio · Ver rutas y refuerzos ›'
let r=w.plan
if(!r||r.rest)return '◆ Exploradores · Ver los pasos secretos ›'
if(r.fake||w.sites[r.from].side!==-1)return '◆ Incursión frustrada · Ver informe ›'
return '⚑ '+lands[r.from][0]+' → '+lands[r.to][0]+' · '+Math.ceil((r.due-w.t)/5)+' s'+(w.sites[10].side===1?' · '+r.n+' tropas':'')+'  ›'
}
function scout(){
let r=s.plan,cap=s.sites[8].side===1,can=!cap&&r&&!r.rest&&!r.fake&&s.sites[r.from].side===-1
let intel=cap?'Los mercenarios apuntan a Vado Real desde Puerto, Fragua y Atalaya.':can?'Nela interceptó una carta. Varo prepara una columna desde '+lands[r.from][0]+' para tomar '+lands[r.to][0]+'. Si ocupás el origen antes de la marcha, la orden se cae.': 'Los hombres de Varo están reorganizando las filas.'
dialog('Los ojos de Nela',intel+'<br><br><strong>Faro · Ruta norte</strong><br>Uní Trigal con Puerto. Si controlás el Faro, ves el tamaño previsto de la columna y podés falsificar una orden por 9 de oro.<br><br><strong>Juncal · Ruta sur</strong><br>Conectá Pinar con Fragua. Las columnas que salen de Juncal avanzan a doble velocidad base.',(can?button('Falsificar la retirada','Cancelá esta incursión · 9 de oro y control del Faro.','cancelRaid()',s.gold<9||s.sites[10].side!==1):'')+button('Volver al mapa','','resume()'))
}
function cancelRaid(){
if(s.plan&&!s.plan.fake&&!s.plan.rest&&s.gold>=9&&s.sites[10].side===1){s.gold-=9;s.plan.fake=true;saveWar()}
resume()}
