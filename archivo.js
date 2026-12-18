// La clave histórica sigue apuntando a la última guerra jugada.
function warSlot(c){return key+'-casa-'+c}
function readWar(slot){
 try{
  let w=JSON.parse(localStorage.getItem(slot))
  if(w&&Number.isInteger(w.c)&&houses[w.c]&&Array.isArray(w.sites)&&w.sites.length>=10&&Array.isArray(w.march)&&Array.isArray(w.items))return w
 }catch{}
 return null
}
function saveWar(){
 if(!s)return false
 try{
  const data=JSON.stringify(s)
  localStorage.setItem(warSlot(s.c),data)
  localStorage.setItem(key,data)
  err=false;return true
 }catch{err=true;return false}
}
function readHouse(i){
 if(s&&s.c===i)return s
 const w=readWar(warSlot(i))
 return w&&w.c===i?w:null
}
function warSummary(w){
 return (w.end?(w.end==='win'?'Victoria':'Derrota'):w.event==='clash'?'En combate':'En curso')+' · '+w.sites.filter(v=>v.side===1).length+' plazas · '+Math.floor(w.t/5)+' s'
}
function choose(){
 let list=houses.map(([name,role,story,perk],c)=>{
  const w=readHouse(c)
  return '<div class="choice">'+(w?button('Continuar · '+name,warSummary(w),'loadHouse('+c+')',false,true):'')+button('<span>'+(w?'Reiniciar · ':'')+name+' · '+role+'</span>'+story,perk,'newHouse('+c+')')+'</div>'
 }).join('')
 dialog('¿A quién venís a buscar?','Varo se hizo con la capital. Tu casa tiene un bastión y 21 soldados. Cada casa conserva su propia guerra en este navegador.',list+(s?button('Volver','','resume()'):''))
}
function newHouse(i){
 const w=readHouse(i)
 if(!w)return start(i)
 dialog('¿Reiniciar '+accords[i].house+'?',warSummary(w)+'. Se reemplazará solo el guardado de esta casa.',button('Conservar y volver','','choose()')+button('Reiniciar esta guerra','','start('+i+')'))
}
function loadHouse(i){
 const w=readHouse(i)
 if(!w)return choose()
 if(s&&i!==s.c&&!saveWar())return storageProblem()
 s=w;extendMap(s);sel=0;target=null;acc=0;rate=1;$('rate').textContent=1;saveWar()
 resume()
}
function storageProblem(){dialog('No se pudo guardar','El navegador no guardó la partida actual. Podés seguir jugando en esta pestaña. Para evitar perder la guerra, liberá espacio antes de cambiar de casa.',button('Seguir jugando','','resume()'))}
