/* La otra heredera · relaciones, inteligencia y audiencias. */
const dignatarios=[
['Eira Ordal','Guardiana del deshielo','Quiere que las casas de la montaña juzguen a sus propios hijos. De niña le enseñó a Ada a nadar.','El nudo de la cuerda lo hizo Eira. Desvió la primera crecida para que una chica cruzara el río a salvo.','Un carretero lleva dos capas de la guardia al norte. Una es demasiado corta para un soldado.'],
['Darío Sorel','Señor de la ceca','Remató la joyería de su madre para comprar los votos de los gremios. Su único hijo murió en la frontera.','Durante diecisiete años pagó la crianza de una criatura con dinero de la dote de Ada. Los recibos llevan la firma del rey.','Falta una suma idéntica el primer martes de cada mes. Siempre sale de la misma cuenta.'],
['Sira de Namar','Almirante del exilio','Tiene ciento nueve familias a bordo. Le quedan provisiones para ocho días. Negociaría con quien le devuelva una costa.','Conserva la copia del primer testamento. Una cláusula devuelve el delta a Namar cuando reine alguien nacido allí.','La capitana no admite escribanos a bordo. Hay un cilindro de plomo cosido a su vela mayor.'],
['Ada de Vado','Regente de la capital','Primogénita reconocida de Edrán. Preside el Consejo desde que su padre dejó de recibir visitas.','Ada lleva una segunda llave del registro. Ya conocía a la otra hija y le ofreció una salida antes del funeral.','La regente dejó un caballo ensillado en la puerta del río. En la alforja hay zapatos de aprendiz.'],
['Varo','Canciller del reino','Aprendió a leer copiando sentencias. Desconfía de los herederos y conserva la última palabra en el reparto del grano.','Mandó preparar dos actas de nacimiento, una para cada posible vencedor. La tinta delata que ambas se escribieron ayer.','El canciller compró cera vieja a tres sepultureros. Ordenó que se la entregaran sin fundir.'],
['Nela','Barquera de palacio','La corte habla delante de ella como si fuera parte del bote. Hizo nueve viajes el día que Edrán perdió la voz.','En el cuaderno de a bordo anotó dos niñas y una sola cuna. La que nació en el delta llevaba una cinta con el sello del rey.','Nela canta una canción de cuna prohibida en el palacio. Nunca canta la última estrofa.']]
const faceOf=i=>'<span class="courtFace" style="background-position:'+i%3*50+'% '+Math.floor(i/3)*100+'%"></span>'
function bond(i){let n=g.court.favor[i];return (n>=3?'Lealtad':n>0?'Afinidad':n< -1?'Hostilidad':n<0?'Recelo':'Neutral')+' '+(n>0?'+':'')+n}
function courtInit(){
if(!g.court){g.court={favor:[0,0,0,0,0,0],intel:{},spent:{},turn:-1,done:{},chapter:null,old:g.ch>0};g.court.favor[g.c]=1}
}
function favor(i,n){let a=g.court.favor;a[i]=Math.min(5,Math.max(-5,a[i]+n))}
function lived(i){return i!==4||g.ch<7}
function usable(i){return g.court.intel[i]&&!g.court.spent[i]}
function courtPanel(tag,who,text,opts){
panel(tag,dignatarios[who][0],'<div class="speaker">'+faceOf(who)+'<div><strong>'+dignatarios[who][1]+'</strong><br>'+bond(who)+'</div></div><p>'+text+'</p>',opts)
}
function courtReturn(){if(g.court.chapter!==null)audience()}
function court(){
if(foes.length)return toast('Esperá a que termine el combate.')
let h=g.court
panel('Política · Capítulo '+roman[g.ch],'La corte','<p>Una gestión por capítulo. Investigá un rumor, comprá una alianza o usá un secreto. Con +3, un aliado puede respaldarte en la sucesión.</p><small>'+(h.turn===g.ch?'Gestión utilizada':'Gestión disponible')+' · '+g.gold+' monedas</small><div class="courtGrid">'+dignatarios.map((d,i)=>'<button onclick="personFile('+i+')">'+faceOf(i)+'<b>'+d[0]+'</b><em>'+bond(i)+'</em><small>'+(usable(i)?'◆ Secreto':h.spent[i]?'Utilizado':'Rumor')+'</small></button>').join('')+'</div>'+dynastyStatus(),[['Volver','',courtReturn]])
}
function personFile(i){
let d=dignatarios[i],h=g.court,spent=h.turn===g.ch,fee=g.j===1?0:4,cost=g.j===2?4:8
let act=(fn,msg)=>()=>{h.turn=g.ch;fn();record(d[0]+' · '+msg);save();update();courtPanel('Gestión completada',i,msg,[['Seguir','',courtReturn],['Ver corte','',court]])}
let buttons=[]
if(!spent){
if(!h.intel[i])buttons.push(['Investigar · '+fee+' monedas','Verificá el rumor y obtené una prueba.',act(()=>{g.gold-=fee;h.intel[i]=true;g.proof++},d[3]),g.gold<fee])
if(lived(i))buttons.push(['Cumplir un favor · '+cost+' monedas','Afinidad +2. El favor queda entre ustedes.',act(()=>{g.gold-=cost;favor(i,2)},'Aceptó tu ayuda. Afinidad +2.'),g.gold<cost||h.favor[i]>=5])
if(usable(i)&&lived(i)){
buttons.push(['Exigir el voto','Ganás un aval para la corona. La relación se rompe y gastás el secreto.',act(()=>{h.spent[i]=true;h.blackmail=i;favor(i,-4)},'Firmó bajo amenaza. Solo vale el último aval forzado.')])
buttons.push(['Devolver la prueba','Gastás el secreto a cambio de +3 de lealtad.',act(()=>{h.spent[i]=true;favor(i,3)},'Quemaron el documento juntos. Lealtad +3.')])
}}
buttons.push(['Volver a la corte','',court])
courtPanel('Expediente · '+(h.intel[i]?'Verificado':'Rumor'),i,d[2]+'</p><hr><p>'+d[h.intel[i]?3:4],buttons)}
function allies(){return g.court.favor.map((v,i)=>v>=3&&lived(i)?1:0).reduce((a,b)=>a+b,0)}
function mandate(){return allies()>=2||g.court.blackmail!=null&&lived(g.court.blackmail)}
function recall(){
let h=g.court
let old=Array.from({length:g.ch},(_,i)=>i).find(n=>!h.done[n])
if(old===undefined){h.old=false;save();return toast('Volvés al capítulo '+roman[g.ch])}
h.chapter=old;save();audience()
}
function hearing(){
if(g.ch===7)return council();if(g.court.done[g.ch])return nextLand()
g.court.chapter=g.ch;save();audience()}
function audience(){
let h=g.court,c=g.c,r=(c+1)%3,home=dignatarios[c][0],other=dignatarios[r][0],ally=h.favor[c]>=3
let who,title,scene,opts=[],at=h.chapter,retro=at<g.ch
function option(a,b,fn){opts.push([a,b,()=>{let out=fn();h.done[at]=true;h.chapter=null;record(title+' · '+out);save();update();courtPanel('Consecuencia · '+roman[at],who,out,[[retro?'Continuar el recuerdo':'Seguir viaje','',retro?recall:nextLand]])}])}
switch(at){
case 0:
who=c;title='El lugar en la mesa'
scene=(g.f.kin?'«Hoy me protegiste. Ahora me toca a mí.»':'«Me vendiste al juez. Por una noche, sigo llevando este apellido.»')+' '+home+' deja un plato vacío a tu lado. Cada funeral tu familia sirve una ración a alguien llamado Lúa. Esta vez, una muchacha viene a buscarla. Tiene los ojos de Edrán y la mano izquierda de tu madre. «¿Me vas a presentar como tu hermana o como la chica que lava los platos?»'
option('Sentarla a tu lado','Reconocer a Lúa enfrenta a tu familia con la regente.',()=>{h.sister=true;favor(c,2);favor(3,-1);rep(0);return 'Le diste tu apellido. Lúa come despacio. Antes del postre, el embajador de Ada se retira con su escolta.'})
option('Darle la capa y sacarla por la cocina','Ocultás el parentesco. Nela se convierte en tu contacto.',()=>{h.hidden=true;favor(5,2);favor(c,-1);g.gold+=8;return 'Nela la lleva a bordo. En la capa que te devuelve hay ocho monedas y una carta de tu madre.'})
break
case 1:
who=5;title='La otra hija'
scene='«Tu madre tuvo una hija con Edrán. La llevé al delta para que el rey pudiera negarlo. Ahora el registro dice que Lúa murió al nacer.» Nela abre la mano. La partera que firmó la partida está presa. Para liberarla exige que entregues a su hijo desertor en su lugar.'
option('Canjear al desertor','Recuperás a la testigo. La barquera no te lo perdonará.',()=>{h.witness=true;favor(5,-3);favor(4,1);g.proof++;return 'La partera identifica a Lúa por una cicatriz. Nela corta la amarra antes de que puedas despedirte del muchacho.'})
option('Esconder a madre e hijo','Nela +2. La partera no podrá declarar en público.',()=>{h.shelter=true;favor(5,2);rep(0);return 'La madre escapa en un barril de sal. Su hijo queda a salvo, pero se llevan el único testimonio vivo.'})
if(usable(1)||usable(5))option('Probar el nacimiento sin entregar a nadie','Usás tu investigación de la ceca o del puerto.',()=>{h.spent[usable(1)?1:5]=true;h.witness=true;h.shelter=true;favor(5,2);return 'El registro convence al magistrado. No necesitás la palabra de la partera. Los dos salen por la puerta principal.'})
break
case 2:
who=r;title='Un matrimonio de invierno'
scene=other+' ofrece la mano de su '+['sobrina','hija','hermano'][r]+' y el mando de dos compañías. «Solo una condición. El primer hijo de esa unión llevará nuestro apellido. Y Lúa renunciará a cualquier derecho que tenga.» De tu lado de la mesa, nadie se atreve a mirarla.'
option('Firmar los esponsales','Afinidad +3 con la casa aliada. Su escolta debilita al mariscal.',()=>{h.marriage=true;favor(r,3);favor(c,-1);rep(1);return 'La otra casa envía la escolta. Lúa te deja una nota. «Ojalá me hubieras preguntado». '})
option('Rechazar la oferta','Tu familia gana confianza. El rival retira a sus hombres.',()=>{favor(c,2);favor(r,-2);h.promise=true;return 'Lúa rompe el contrato en seis pedazos. Se guarda uno con tu firma. «Por si mañana cambiás de opinión.»'})
break
case 3:
who=3;title='Dos hermanas'
scene='Ada se quita la diadema. «Cuando murió mi madre, me obligaron a dormir con eso puesto. ¿De verdad querés esa vida para Lúa?» Sobre la mesa hay un documento que la reconoce como hermana de sangre de la regente. Falta el sello de una casa. '+(h.marriage?'Si firmás, rompés los esponsales.':'Ada sostiene la pluma con las dos manos.')
option('Sellar la declaración','Reconocés el derecho sucesorio de Lúa. Rompés cualquier pacto matrimonial.',()=>{h.claim=true;if(h.marriage){h.broken=true;favor(r,-5)}favor(3,-2);return 'La tinta se seca antes de que suene la alarma. Alguien abrió la cancela desde adentro.'})
option('Conservar el acuerdo con Ada','La regente +2. Acceso al archivo y una prueba.',()=>{favor(3,2);h.regent=true;g.proof++;return 'Ada te entrega la llave. En el reverso del registro, Lúa figura como donante de voz para el siguiente reinado.'})
if(usable(3))option('Mostrar la segunda llave','Usás el secreto de Ada para negociar sin romper el pacto.',()=>{h.spent[3]=true;h.claim=true;favor(3,2);h.freePact=true;return 'Ada admite haber preparado una fuga. Firma como hermana, en privado. La casa aliada todavía ignora que hay una heredera.'})
break
case 4:
who=h.broken?r:c;title='La puerta del azud'
scene=(h.broken?other+' exige reparación por la promesa rota.':ally?home+' te advierte de una emboscada.':'Una carta sin firma te cita junto al azud.')+' Cuando llegás, encontrás la capa de Lúa clavada al portón. Los hombres de Varo ofrecen devolverla a cambio del nombre del informante.'
option('Darles el nombre de Nela','Lúa vuelve. Perdés a la barquera como aliada.',()=>{h.betray=true;h.safe=true;h.favor[5]=-5;return 'Sacan a Lúa de una barca. Nela sube a la misma barca sin mirarte. Durante la noche oís un solo remo golpeando la orilla.'})
option('Entrar por el desagüe',ally||h.marriage&&!h.broken||h.shelter?'Tus aliados conocen un paso seguro.':'Sin escolta ni contacto, el rescate puede fallar.',()=>{h.safe=!!(ally||h.marriage&&!h.broken||h.shelter);if(h.safe){favor(5,1);return 'Tus contactos levantan la reja. Lúa sale con las manos vacías y las llaves de los guardias entre los dientes.'}h.captive=true;return 'Al llegar solo encontrás un trapo húmedo. Varo la ha llevado al santuario. Todavía podés recuperarla.'})
break
case 5:
who=4;title='El precio de una voz'
scene=(h.captive?'Lúa está atada detrás del altar. El agua le llega al cuello.':'Lúa reconoce su nombre entre los doce inscritos en la piedra.')+' Varo te habla desde la boca de un ahogado. «El rey me compró veinte años de paz. Le prometí que al terminar podría elegir a quién dejar la deuda.»'
option('Tomar la deuda a tu nombre','Salvás a Lúa. El río te cobrará aunque ganes la corona.',()=>{h.safe=true;h.debt=true;favor(c,1);return 'El agua retrocede. Al intentar decir tu nombre, de tu boca sale el de tu padre.'})
option('Negarte a pagar','La suerte de Lúa depende del rescate y de la moneda.',()=>{h.safe=!!(h.safe||g.f.free);return h.safe?'Al romperse el vínculo del río, Lúa te toma la mano. Todavía recuerda tu nombre.':'El río reclama a Lúa. En la superficie queda una cinta con el sello real.'})
if(usable(4)||usable(2))option('Impugnar el contrato','Consumís la prueba del testamento o de la falsificación.',()=>{h.spent[usable(4)?4:2]=true;h.safe=true;h.claim=true;return 'El sello del contrato se parte. Lúa respira por sí misma y exige comparecer ante las casas.'})
break
case 6:
who=h.betray?3:5;title='La víspera'
scene=(h.safe?'Lúa llega sin escolta. «No peleaste por mí para decidir por mí ahora. Quiero que me dejen hablar.»':'En el escaño de Lúa hay una cinta mojada.')+' '+(h.marriage&&!h.broken?other+' pide que ratifiques el enlace ante el Consejo.':'Los grandes señores cuentan las sillas por tercera vez.')+' Cualquiera que gobierne deberá responder por los muertos del azud.'
option('Abrir las puertas al pueblo','+1 Pueblo. Ada pierde influencia.',()=>{rep(0);favor(3,-1);h.open=true;return 'Las puertas quedan abiertas. Por fin los de afuera escuchan lo que los de adentro prometen.'})
option('Reunir a las casas en privado','+1 Consejo y afinidad con tu familia.',()=>{rep(2);favor(c,1);return 'Las tres casas intercambian sellos hasta la madrugada. El de tu familia queda en el centro.'})
break
}
opts.push(['Ver la corte','Revisar vínculos y secretos antes de decidir.',court])
courtPanel((retro?'Recuerdo · ':'Entre capítulos · ')+title,who,scene,opts)}
function luaCan(){let h=g.court;return h.safe&&h.claim&&(h.sister||h.witness||h.open)}
function familyEnd(){
let h=g.court
if(!Object.keys(h.done).length)return ''
return '<hr><strong>La casa '+casas[g.c].n+'</strong><p>'+(h.debt?'El río cobra lo prometido. En cada aniversario perdés un recuerdo de tu infancia. ':'')+(h.betray?'La barca de Nela vuelve vacía. ':h.shelter?'El hijo de la partera pilota el primer ferry libre. ':'')+(h.broken?'Tu alianza rota deja una frontera en armas. ':h.marriage?'El matrimonio une las flotas y las deudas de las dos casas. ':'')+(g.final===4?'Lúa conserva tu apellido en su anillo.':h.safe?'Lúa parte hacia el delta con una copia del registro.':h.safe===false?'La silla de Lúa queda vacía en cada funeral.':'')+'</p>'}
function dynastyStatus(){
let h=g.court,names=dignatarios.filter((d,i)=>lived(i)&&h.favor[i]>=3).map(d=>d[0])
let lines=['Aliados · '+(names.join(', ')||'Ninguno')]
if(h.blackmail!=null)lines.push('Aval bajo presión · '+dignatarios[h.blackmail][0]+(lived(h.blackmail)?'':' (perdido)'))
lines.push(mandate()?'La corte te da un voto en el Consejo.':'Para sumar un voto necesitás dos aliados o un aval bajo presión.')
if(h.done[0]){
if(h.marriage)lines.push('Pacto con '+casas[(g.c+1)%3].n+' · '+(h.broken?'Roto':'Vigente'))
lines.push('Lúa · '+(h.done[5]&&!h.safe?'El río se la llevó':luaCan()?'Puede reclamar la corona':h.captive&&!h.safe?'Cautiva':!h.claim?'Sin derecho reconocido':'Falta un testimonio público'))
if(h.betray)lines.push('Entregaste a Nela a cambio de Lúa.')
}
return '<hr><strong>Sucesión</strong><p>'+lines.join('<br>')+'</p>'
}
