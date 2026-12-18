// Las seis familias iniciales explican dos unidades de cada ingreso original.
const trades=['Mercado','Aserradero','Molino']
const supplies=['oro','madera','grano']
function village(w){
 return w.village??={jobs:[2,2,2],free:0}
}
function people(v){return v.jobs.reduce((a,b)=>a+b,v.free)}
function transfer(w,i,d){
 if(w.sites[0].side!==1||![0,1,2].includes(i)||![-1,1].includes(d))return false
 const v=village(w)
 if((d>0&&!v.free)||(d<0&&!v.jobs[i]))return false
 v.jobs[i]+=d;v.free-=d;return true
}
function invite(w){
 const v=village(w)
 if(w.sites[0].side!==1||people(v)>=9||w.wood<10||w.food<8)return false
 w.wood-=10;w.food-=8;v.free++;return true
}
function baseOrder(k,i){
 let ok=k==='hire'?invite(s):k==='build'?buy(s,0,i):transfer(s,i,k)
 if(!ok)return
 s.log=k==='hire'?'Llegó una familia. Asignale un oficio.':k==='build'?upgrades[i][0]+' en el Bastión.':trades[i]+' · '+village(s).jobs[i]+' trabajando.'
 chime('mark');saveWar();render();openBase()
}
function closeBase(){pop.className='';resume()}
function openBase(){
 const v=village(s),town=s.sites[0],n=people(v),inc=income(s)
 if(town.side!==1){
  dialog('El Bastión cayó','Tus familias están refugiadas. Para recuperar su producción, retomá el Bastión desde Trigal, Pinar o Puente. Las asignaciones se conservan.',button('Preparar la reconquista','','locateHome()'))
  return
 }
 const scroll=pop.className==='village'?pop.scrollTop:0
 pop.className='village'
 let jobs=trades.map((job,i)=>'<div class="trade"><strong>'+job+'</strong><span>+'+inc[i]+' '+supplies[i]+'</span><div><button aria-label="Retirar del '+job+'" onclick="baseOrder(-1,'+i+')" '+(!v.jobs[i]?'disabled':'')+'>−</button><b>'+v.jobs[i]+'</b><button aria-label="Asignar al '+job+'" onclick="baseOrder(1,'+i+')" '+(!v.free?'disabled':'')+'>+</button></div></div>').join('')
 let choices=[0,2,3].map(i=>button(i===2&&town.farm?'Granja activa':i===3?'Muralla '+town.wall+'/3':upgrades[i][0],['10 oro · 12 grano','','+5 grano · 6 oro · 14 madera','+5 defensa · 14 madera'][i],'baseOrder(&quot;build&quot;,'+i+')',!buy(s,0,i,true))).join('')
 pop.innerHTML='<div class="vhead"><h2>Bastión · '+accords[s.c].house+'</h2><button onclick="closeBase()">Volver al mapa</button></div>'+button('Explorar Bastión · '+houses[s.c][0].split(' ')[0],!s.patio?'Una pista en el Mercado · Taberna, Cuartel y Herrería abiertos':s.patio==='recibo'?'Elegí qué hacer con el sello de Aldo':'Recorré la ciudad, hablá con habitantes y equipate','entrarPatio()',false,true)+'<canvas id="courtyard" width=720 height=244 aria-label="Bastión con los tres oficios y las murallas"></canvas><div class="stocks">'+s.gold+' oro　'+s.wood+' madera　'+s.food+' grano</div><div class="jobs">'+jobs+'</div><p class="guide"><strong>'+v.free+' de '+n+' familias libres.</strong> Usá − para liberar una familia y + para asignarla. Cada una aporta 1 por cosecha. Arriba ves el ingreso total de cada recurso cada 8 s. El tiempo se reanuda al salir.</p><div class="vbuild">'+button('Alojar familia · '+n+'/9','10 madera · 8 grano','baseOrder(&quot;hire&quot;)',n>=9||s.wood<10||s.food<8)+choices+'</div>'+button('Dirigir la guarnición · '+town.n+' tropas','Defensa +'+armor(s,0),'locateHome()',false,true)
 if(!pop.open)pop.showModal()
 pop.scrollTop=scroll;last=0
 drawVillage(0)
}
function locateHome(){
 selectBase()
 if(s.sites[0].side!==1){
  const from=near(0).find(i=>s.sites[i].side===1)
  if(from!==undefined){sel=from;target=0}
 }
 closeBase()
}
function drawVillage(ms){
 const old=p
 p=$('courtyard').getContext('2d')
 const v=village(s),town=s.sites[0],t=ms/1000
 rect(0,0,720,244,'#8db4bb')
 dot(553,41,26,'#ffdf98')
 for(let j=0;j<2;j++)for(let i=-1;i<10;i++){
  let x=90*i+50*j
  path([[x-86,105],[x,12+Math.cos(i*7)*16+34*j],[x+86,105]],j?'#416e66':'#668992')
 }
 rect(0,90,720,160,'#71864b')
 for(let i=0;i<33;i++)pine(i*23,97+Math.sin(i)*10,28+(i%5)*6)
 path([[0,190],[180,186],[366,199],[535,179],[720,192]],'#b79c67',35)
 const top=98-town.wall*10
 rect(0,top,720,108-top,'#565c5c')
 for(let i=0;i<720;i+=30){
  rect(i,top-7,15,9,'#bcb39a')
  rect(i,top+1,28,6,'#948b7b')
  if(town.wall>=2)rect(i-15,top+9,28,6,'#948b7b')
 }
 for(let x of [25,247,477,695]){
  rect(x-15,top-31,30,139-top,'#736e67');rect(x-13,top-29,18,135-top,'#c6bfab')
  rect(x-5,top-21,6,13,'#343234');path([[x-20,top-31],[x,top-54],[x+20,top-31]],'#3a5165')
  rect(x,top-68,2,20,'#373438');path([[x,top-68],[x+22,top-64+3*Math.sin(4*t+x)],[x,top-56]],'#83e0f9')
 }
 for(let j=0;j<3;j++){
  const x=120+j*235
  const roof=['#9f4638','#5a4641','#536883'][j]
  rect(x-61,111,122,52,'#483938');rect(x-57,114,114,44,'#e4c690')
  rect(x-14,128,28,35,'#5b3931')
  for(let a of [-45,25]){rect(x+a,128,18,18,'#583930');rect(x+a+3,131,12,12,'#efb959')}
  path([[x-69,118],[x-47,83],[x+45,83],[x+69,118]],roof)
  for(let k=0;k<3;k++)rect(x-51-k*6,89+k*10,102+k*12,2,'#ffffff35')
  if(j===0)for(let a=-5;a<6;a++)rect(x+a*11-5,113,11,11,a%2?'#eee2c2':'#c66648')
  if(j===1)for(let a=0;a<3;a++){rect(x-79,141+8*a,57,7,'#835230');dot(x-22,144+8*a,4,'#efc08c')}
  if(j===2){
   for(let k=0;k<4;k++){
    let a=t*(v.jobs[j]?1:0)+k*Math.PI/2
    path([[x,103],[x+45*Math.cos(a),103+45*Math.sin(a)]],'#413232',5)
    path([[x+18*Math.cos(a),103+18*Math.sin(a)],[x+42*Math.cos(a),103+42*Math.sin(a)]],'#faf1d5',9)
   }
   dot(x,103,8,'#684939')
   if(town.farm)for(let k=0;k<10;k++)rect(x+64+k*4,142-(k%4),3,24,'#e5c151')
  }
  for(let k=0;k<v.jobs[j];k++){
   let a=x+17*(k-(v.jobs[j]-1)/2)+10*Math.sin(t*2+j),b=185+4*Math.cos(t*4+k)
   rect(a-5,b-7,10,14,'#2c3439');rect(a-6,b-8,12,10,['#be5540','#356278','#e8b145'][j])
   rect(a-4,b-16,8,8,'#ffc899');rect(a-6,b-18,12,4,'#5e3930')
  }
  label(trades[j]+' · '+v.jobs[j],x,228,'#fff0c0',23)
 }
 p=old
}