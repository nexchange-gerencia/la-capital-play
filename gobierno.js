// El consejo avanza sólo al dictar una orden. La guerra permanece en victoria.
function legacyOf(w){
 const effects=[]
 if(w.oath?.end==='honor')effects.push(['Juramento cumplido',10])
 if(w.oath?.end==='betray')effects.push(['Alianza traicionada',-15])
 if(w.choice===0)effects.push(['Carcelero perdonado',-5])
 if(w.choice===1)effects.push(['Presos liberados',5])
 if(w.patio==='testigos')effects.push(['Testigos protegidos',5])
 if(w.patio==='falso')effects.push(['Sello falso',-5])
 return effects
}
function foundCouncil(w){
 if(w.end!=='win')return null
 const trust=legacyOf(w).reduce((sum,[,n])=>sum+n,60)
 const provinces=w.sites.map((v,i)=>({i,loyalty:Math.min(100,trust+5*v.wall),guard:Math.min(8,v.n)}))
   .filter(p=>w.sites[p.i].side===1)
 // Si sólo queda la capital, su granero y su muelle son puestos independientes.
 const centers=[1,7,...provinces.map(p=>p.i)].filter((i,k,a)=>a.indexOf(i)===k&&w.sites[i].side===1).slice(0,2)
 if(centers.length===1){
  centers.push(-1)
  provinces.push({i:-1,loyalty:trust,guard:3})
 }
 return {c:w.c,provinces,centers,turn:0,streak:0,secured:false,peace:false,log:'El consejo espera tu primera orden.'}
}
function threat(g){
 const rival=(g.c+1+g.turn%2)%3
 return {house:accords[rival].house,target:g.centers[g.turn%2],force:5+g.turn%3}
}
function govern(g,order,id){
 const p=g.provinces.find(x=>x.i===id)
 if(!p||!['guard','feast','amnesty'].includes(order)||(order==='amnesty')!==(p.loyalty===0))return false
 const raid=threat(g),target=g.provinces.find(x=>x.i===raid.target)
 if(order==='guard')p.guard+=g.secured?12:8
 if(order==='feast')p.loyalty=Math.min(100,p.loyalty+45)
 if(order==='amnesty'){p.loyalty=60;p.guard=8}
 const held=target.loyalty>0&&target.guard>=raid.force
 target.guard=Math.max(0,target.guard-raid.force)
 const relief=g.secured&&held&&g.centers.every(i=>g.provinces.some(x=>x.i===i&&x.loyalty>0))
 const rebels=[]
 for(const x of g.provinces){
  if(!x.loyalty)continue
  if(relief&&!g.centers.includes(x.i))continue
  const loss=(x===target&&!held?25:0)+(relief||x.guard>=4?3:12)
  x.loyalty=Math.max(0,x.loyalty-loss)
  if(!x.loyalty){x.guard=0;rebels.push(provinceName(x.i))}
 }
 const supplied=g.centers.every(i=>g.provinces.some(x=>x.i===i&&x.loyalty>0))
 g.streak=held&&supplied?g.streak+1:0
 g.secured ||= g.streak>=3
 g.peace ||= g.secured&&g.provinces.every(x=>x.loyalty>=40)
 g.turn++
 g.log=raid.house+(held?' fue repelida en ':' saqueó ')+provinceName(target.i)+'.'+
  (rebels.length?' Rebelión en '+rebels.join(', ')+'.':'')
 return true
}
function provinceName(i){return i===-1?'Muelle de Vado':lands[i][0]}
function coronation(w){
 const b=w.battles
 const report=b?b.won+' ganadas de '+b.total+(b.partial?' desde la actualización':''):'Sin registro histórico'
 return '<hr><strong>'+houses[w.c][0]+' · '+Math.floor(w.t/5)+' s</strong><p>Batallas · '+report+
  '<br>Alianza · '+(w.oath?accords[w.c].contact+' · '+(w.oath.end==='betray'?'rota':w.oath.end==='honor'?'honrada':'pendiente'):'Sin pacto de casa')+
  '<br>Dominios · '+w.sites.flatMap((v,i)=>v.side===1?[provinceName(i)]:[]).join(', ')+
  '<br>Lealtad inicial · 60 + 5 por muro. '+legacyOf(w).map(([label,n])=>label+' '+(n>0?'+':'')+n).join(' · ')+'</p>'+
  button('Seguir gobernando','Consejo por turnos · Guardado separado','openCouncil()',false,true)
}
let council, councilKey, councilData
function openCouncil(){
 if(s.end!=='win')return
 try{
  // Una ranura por coronación. Otra victoria nunca reemplaza esta continuación.
  const {c,t,sites,items,choice,pact,patio,oath,battles}=s
  const origin=JSON.stringify({c,t,sites,items,choice,pact,patio,oath,battles})
  for(let n=0;;n++){
   councilKey=warSlot(s.c)+'-gobierno-'+n
   councilData=localStorage.getItem(councilKey)
   if(councilData===null){
    council=foundCouncil(s)
    return saveCouncil({origin,game:council})
   }
   const entry=JSON.parse(councilData)
   if(entry.origin===origin){council=entry.game;return showCouncil()}
  }
 }catch{councilError()}
}
function councilError(){
 dialog('Consejo sin guardar','Revisá el espacio disponible y volvé a abrir el consejo. La victoria sigue intacta.',button('Coronación','','events()'))
}
function saveCouncil(entry){
 if(localStorage.getItem(councilKey)!==councilData)return councilError()
 const data=JSON.stringify(entry)
 localStorage.setItem(councilKey,data)
 councilData=data
 council=entry.game
 showCouncil()
}
function decree(order,i,turn){
 if(council.turn!==turn)return
 try{
  const entry=JSON.parse(councilData)
  if(govern(entry.game,order,i))saveCouncil(entry)
 }catch{councilError()}
}
function showCouncil(){
 const g=council,r=threat(g)
 const action=(label,k,i)=>button(label,'',"decree('"+k+"',"+i+","+g.turn+")")
 const rows=g.provinces.map(p=>'<div class="choice"><b>'+(g.centers.includes(p.i)?'◆ ':'')+provinceName(p.i)+'</b> · '+
  (p.loyalty?'Lealtad '+p.loyalty+' · Guardia '+p.guard+'<div class="ruta">'+action(g.secured?'Guardia +12':'Guardia +8','guard',p.i)+action('Fiesta +45','feast',p.i)+'</div>':
  'En rebelión'+action('Amnistía · 60 de lealtad y 8 guardias','amnesty',p.i))+'</div>').join('')
 dialog('Consejo de '+accords[g.c].house+' · Turno '+(g.turn+1),
  g.log+'<br><br><b>'+r.house+' marcha sobre '+provinceName(r.target)+' con '+r.force+' tropas.</b><br>'+
  '◆ Mantené ambos centros leales y resistí tres ataques seguidos · '+(g.secured?'Cumplido':g.streak+'/3')+
  '<br>Después, llevá todas las lealtades a 40 o más · '+(g.peace?'Cumplido':'Pendiente')+
  '<br><br>Una orden por turno. El ataque consume guardias. Un saqueo resta 25 de lealtad. Cada plaza pierde 12 por turno, o 3 con al menos 4 guardias. A cero se rebela.'+
  (g.secured?'<br><b>Suministro asegurado:</b> con ambos centros leales, repeler el ataque reduce el desgaste a 3 en los centros y a 0 en el resto.':'<br>Al asegurar el suministro podrás proteger las demás plazas del desgaste.'),
  button('Volver a la coronación','Progreso guardado','events()')+rows)
}
