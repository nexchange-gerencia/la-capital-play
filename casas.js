// Los acuerdos viven en el mismo guardado que la guerra. Una prueba se conserva
// aunque el jugador pierda el lugar donde la encontró.
const accords=[
 {house:'Ordal',title:'Los nombres bajo el agua',source:1,post:6,contact:'Mara',kin:'tu hermana',proof:'Padrón de la crecida',gear:'Hacha de la presa',buff:'El barrido suma 18 de daño por grupo.',
 opening:'Eira, mi hijo está en la lista de ahogados. Acabo de acostarlo. Buscá en Trigal el registro que Varo mandó cerrar antes de la crecida.',
 secret:'Los veinte hogares que salvó Teo figuran como muertos. Varo ya vendió sus tierras. Mara reconoce la firma de su propio marido al pie de la página.',
 offer:'«Mis vigías pueden dejar pasar a los tuyos. Jurame que Teo va a leer esos nombres en la plaza, aunque mi marido termine en la horca».',
 reply:'Teo acomoda el pliego junto al fuego. «Mamá, si lo quemo, el marido de la tía paga por cada nombre que desaparezca».',
 yes:'Teo lee el padrón desde la torre. Cuando termina, veinte familias siguen ahí para responder.',
 no:'Mara reconoce el olor a papel quemado antes de que lleguen las monedas. Sus vigías alzan el rojo.'},
 {house:'Sorel',title:'La paga de los muertos',source:3,post:7,contact:'Bruna',kin:'tu antigua socia',proof:'Libro de los ausentes',gear:'Ballesta de contrapeso',buff:'Disparás cada 0,8 s en vez de cada 1,15 s.',
 opening:'Darío, Inés escondió un libro en el arco central del Puente. Hace tres años dejé de firmar tus recibos. Hoy vas a entender por qué.',
 secret:'Varo cobra por tripulaciones que nunca zarparon. El primer asiento lleva el sello de Darío. Inés marcó la fecha con la uña.',
 offer:'«La flota obedecerá a quien abra las cuentas. Prometeme que vas a entregar el libro entero. Hasta la hoja que te condena».',
 reply:'Inés te alcanza una cuchilla. «Puedo sacar la primera hoja. Si la vendemos, nadie sabrá quién empezó todo esto».',
 yes:'Inés entrega el libro intacto. Darío se presenta ante los marineros sin escolta y con las manos abiertas.',
 no:'En el muelle, Bruna alza la hoja mutilada. Los capitanes cambian de bandera sin soltar una amarra.'},
 {house:'Namar',title:'El precio del regreso',source:2,post:9,contact:'Oren',kin:'tu hermano de crianza',proof:'Carta de las quillas',gear:'Daga de resaca',buff:'Podés esquivar cada 2 s en vez de cada 3 s.',
 opening:'Sira, juraste que nadie quedaría atrás. En el Pinar hay un mástil partido. Ivo guardó en su interior los nombres que faltan en tu flota.',
 secret:'Ivo canjeó a treinta remeros por el regreso de los nobles. Los hijos de Oren están entre los vendidos a las minas.',
 offer:'«Mis herreros te abren la puerta. Cuando rescates a Ivo, obligalo a entregar los barcos para traer a los remeros».',
 reply:'Ivo despliega la carta. «La flota es nuestra herencia. Los compradores me pagan el doble si vuelvo a firmar».',
 yes:'Ivo entrega la última llave del astillero. La primera barca vuelve cargada de hombres libres.',
 no:'Oren rompe el emblema de tu proa sobre el yunque. La guardia vuelve a jurarle lealtad a Varo.'}
]
function houseState(w){
 const q=accords[w.c],h=w.oath
 if(h?.end)return h.end
 if(h)return w.items.includes(5)?'verdict':'pledged'
 return w.items.includes(q.source)?'ready':'search'
}
function houseLabel(w){
 const q=accords[w.c],post=lands[q.post][0]
 return '◆ '+q.house+' · '+({search:'Buscá la prueba en '+lands[q.source][0],ready:'Negociá por '+post,pledged:'Rescatá a '+family[w.c],verdict:'Decidí el destino de '+post,honor:'Pacto cumplido',betray:'Juramento roto'})[houseState(w)]+' ›'
}
function houseMark(w){
 const h=houseState(w),q=accords[w.c]
 return h==='search'?q.source:h==='ready'||h==='verdict'?q.post:h==='pledged'?5:-1
}
function witnessLine(w){
 return w.items.includes(5)?'<br><br>Tu familiar ya está libre. Podés resolver la promesa en cuanto firmes.':'<br><br>Cuando '+family[w.c]+' esté a salvo, podrás cumplir o traicionar el pacto.'
}
function housePanel(){
 const q=accords[s.c],state=houseState(s),post=lands[q.post][0],src=lands[q.source][0],ours=s.sites[q.post].side===1
 let body='<div class="seal"><b>'+q.house+'</b> · '+q.contact+', '+q.kin+'</div>',actions=''
 if(state==='search'){
 body+='«'+q.opening+'»<br><br><strong>Tomá '+src+'</strong> para conseguir el documento. Después podrás negociar por '+post+' desde cualquier lugar del mapa.'
 actions=button('Mostrar '+src,'El rombo dorado marca tu objetivo.','showMission()')
 }else if(state==='ready'){
 body+='<strong>'+q.proof+'</strong><br>'+q.secret+'<br><br>'+q.offer
 actions=button('Jurar ante '+q.contact,ours?'Sumás 5 voluntarios en '+post+'.':post+' cambia de bando con hasta 10 soldados. Las columnas que ya salieron siguen en marcha.','signOath()',false,true)
 body+=witnessLine(s)
 }else if(state==='pledged'){
 body+=q.offer+'<br><br>Tu palabra está en juego. Rescatá a '+family[s.c]+' en la Prisión para resolver la deuda.'
 actions=button('Mostrar la Prisión','','showMission()')
 }else if(state==='verdict'){
 body+=q.reply
 actions=button('Cumplir la promesa','Recibís '+q.gear+'. '+q.buff+' Si conservás '+post+', frenás a 6 mercenarios de esa ruta al salir hacia la capital.','verdict(true)',false,true)+button('Vender el secreto','Ganás 45 de oro. '+(ours?'Perdés '+post+' y toda su guarnición.':'Varo refuerza '+post+' con 6 soldados.')+' Se suman 5 enemigos a su próxima oleada desde allí si aún no salió.','verdict(false)',ours&&s.sites.filter(v=>v.side===1).length===1)
 if(ours&&s.sites.filter(v=>v.side===1).length===1)body+='<br>Para entregar tu última plaza necesitás conquistar otra primero.'
 }else body+=houseEpilogue(s)+(state==='honor'?'<br><br><strong>'+q.gear+'</strong> · '+q.buff:'')
 dialog(q.title,body,actions+button('Volver al mapa','','resume()'))
}
function showMission(){
 const i=houseMark(s),a=near(i).find(j=>s.sites[j].side===1)
 if(a!=null){sel=a;target=i}
 resume()
}
function signOath(){
 if(houseState(s)!=='ready'||s.event||s.end)return
 const q=accords[s.c],v=s.sites[q.post]
 s.oath={at:s.t}
 if(v.side===1)v.n+=5
 else occupy(s,{side:1,b:q.post},Math.min(10,v.n))
 sel=q.post;target=null
 s.log=q.contact+' alzó tu bandera en '+lands[q.post][0]+'. '+v.n+' soldados esperan órdenes.'
 saveWar();render();dialog('El juramento de '+q.house,s.log+'<br><br>'+q.offer,(houseState(s)==='verdict'?button('Escuchar a '+family[s.c],'','housePanel()'):button('Seguir la guerra','','resume()')))
}
function verdict(keep){
 if(houseState(s)!=='verdict'||s.event||s.end)return
 const q=accords[s.c],v=s.sites[q.post]
 if(!keep&&v.side===1&&s.sites.filter(p=>p.side===1).length===1)return
 s.oath.end=keep?'honor':'betray'
 if(keep){commander(s).relic=q.house;s.log=q.gear+' equipada. '+q.buff}
 else{
 s.gold+=45
 if(v.side===1)v.side=-1
 else{v.side=-1;v.n+=6}
 s.log='Varo controla '+lands[q.post][0]+'. Cobraste 45 de oro.';target=null
 }
 saveWar();render();dialog(keep?'Tu palabra vale':'El precio del silencio',houseEpilogue(s)+'<br><br>'+s.log,button('Volver al mapa','','resume()'))
}
function houseEpilogue(w){
 let q=accords[w.c]
 return !w.oath?'':w.oath.end==='honor'?q.yes:w.oath.end==='betray'?q.no:q.contact+' todavía espera que cumplas tu palabra.'
}
function levy(w,a){
 if(a!==accords[w.c].post)return 0
 if(w.oath?.end==='betray')return 5
 return w.oath?.end==='honor'&&w.sites[a].side===1?-6:0
}
function evidence(w){
 const q=accords[w.c]
 if(!w.items.includes(q.source))return ''
 return '<br><br><strong>Archivo · '+q.proof+'</strong><br>'+q.secret+(w.leader?.relic?'<br><br><strong>Equipo personal · '+q.gear+'</strong><br>'+q.buff:'')
}
