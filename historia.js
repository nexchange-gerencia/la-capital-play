const casas=[
{n:'Ordal',l:'Paso del Vidrio',crest:'Las presas del norte',gift:'Cota de invierno · +25 de vida',intro:'Tu hermana Eira custodia las presas. Anoche abrió el cauce que arrastró al rey. Si llega el juez, la cuelgan antes del deshielo.',kin:'Eira',line:'Me ordenaron abrir al tercer toque. Cuando vi la barca real ya era tarde. Hay un hombre cortando la cuerda del campanario. Traeme el badajo antes de que lo tire al río.',clue:'La campana rota',fact:'El badajo está envuelto en lana. Alguien la silenció hace semanas. Los tres golpes vinieron de abajo del hielo.',price:'El juez se lleva a Eira. Al marcharse, te pide que no te olvides de los tres golpes.',support:'Eira desvía la crecida al viejo canal. Las granjas del norte pagan con una cosecha lo que la capital gana en vidas.'},
{n:'Sorel',l:'Ceca de Osma',crest:'Los acreedores de la corona',gift:'Crédito familiar · +18 monedas',intro:'Tu casa financió tres guerras. Esta mañana el Consejo retiró todo el oro de las viudas. Tu tío Darío ordenó fundir las cuentas en los hornos.',kin:'Darío',line:'Ayer empeñé tu herencia para cubrir la paga de la guardia. Hoy vienen a cobrar otra vez. Recuperá la matriz de las monedas. Hay un soldado del Consejo buscándola.',clue:'La matriz de cobre',fact:'En cada moneda asoma un remero con la cara de tu hermano muerto. Con el calor de los dedos, abre los ojos.',price:'Darío pierde la ceca. Antes de irse te deja la última moneda que acuñó tu hermano.',support:'Tu familia abre la bóveda. Las viudas cobran y arman una cuadrilla de rescate. El apellido Sorel desaparece de las monedas.'},
{n:'Namar',l:'Islas de Sal',crest:'Los herederos del destierro',gift:'Botiquín de a bordo · +2 tónicos',intro:'La corona hundió tu patria para desviar el río. Veinte años después, los capitanes que quemaron tus barcos llegan de rodillas a pedir asilo.',kin:'Sira',line:'Mi padre murió atado al mástil de esos hombres. Ahora uno de ellos trae la carta de navegación del rey. Recuperala del faro. Después decidiremos si merecen puerto.',clue:'La carta del delta',fact:'Al mojar la carta aparece una isla bajo la capital. Las calles llevan los nombres que tus padres dejaron de pronunciar.',price:'La flota se marcha sin vos. El último capitán arroja al muelle una llave de tu casa sumergida.',support:'Las velas de Namar cubren el río. Cada bote regresa lleno. Tu pueblo exige recuperar sus costas a cambio.'}]
const oficios=[
['Espadachín','Espadachina','+5 de daño. Al bloquear a tiempo, devolvés el golpe.'],
['Espía','Espía','Esquive más rápido. Podés infiltrar el archivo por un túnel.'],
['Diplomático','Diplomática','Precios más bajos y una tregua especial con la guardia.']]
const roman=['I','II','III','IV','V','VI','VII','VIII']
const aliados=['Pueblo','Guardia','Consejo']
const caps=[
['Tres golpes','Tu tierra','El rey se ahogó anoche. A la misma hora, tres órdenes con su sello salieron de la capital. Una llegó a tu puerta.'],
['Los que cobran','Puerto de las Viudas','Seis noches más tarde. Nela, la última persona que vio al rey con vida, descarga doce sacos de plata. Las etiquetas llevan nombres de muertos.'],
['El precio del paso','Puente de los Diez','La regente Ada cerró la ciudad. En la orilla de enfrente, el capitán Ruy levanta un estandarte negro. Alguien le dijo que llevás el precio de su traición.'],
['Invitados de ceniza','Jardines de la Ceca','Ada reúne a las casas para elegir sucesor. A cada invitado le dieron una máscara. A cada máscara le cosieron por dentro la fecha de su muerte. La tuya dice «hoy».'],
['Una ciudad partida','Bastión del Azud','El canciller Varo proclama que el rey aún vive. La guardia se divide. Abajo, entre los pilotes de las casas, el agua empieza a subir por las escaleras.'],
['Las doce voces','Santuario sumergido','Bajo el azud hay una ciudad intacta. Los ahogados hacen su vida al otro lado de una pared de agua. Uno de ellos, todavía con la corona, te pide silencio.'],
['La última orden','Patio de las Agujas','Varo ha sentado un cuerpo empapado en el trono. Mientras el muerto siga hablando, ninguna casa podrá reclamar la sucesión. El canciller se ofrece a traducir.'],
['La silla vacía','Corte del Estuario','El agua ha bajado. Los delegados llegan con botas de barro. Cada uno exige algo por su voto. En el centro de la sala queda una silla vacía.']]
const rumores=[
'En la frontera, los jueces cobran una moneda por cada nombre que tachan. La lista de anoche ya estaba paga.',
'Las viudas recibieron una orden del rey escrita al amanecer. La tinta olía a sal. El río de aquí es dulce.',
'Ruy mandó afilar cien lanzas. También encargó cien remos. ¿De qué lado está?',
'En la mesa de Varo hay doce cubiertos vacíos. Cada plato tiene una moneda puesta de canto.',
'Los buzos atan una campanilla a la muñeca. Si te la sacás bajo el agua, alguien más puede usar tu voz.',
'Esta pared conserva la marca de una cuna. Debajo hay una frase. «Si el mar te llama como yo, tapate los oídos».',
'La letra del rey no cambió al morir. Su firma sí. Ahora escribe de derecha a izquierda.',
'Los albañiles que reconstruyen el palacio han dejado un asiento de piedra en la plaza. Mira de frente al trono.']
const secrets=['Una orden anticipada','El manifiesto de sal','La carta de Ruy','El cubierto de Varo','La campanilla','La casa sin puerta','La firma invertida','Un asiento en la plaza']
function script(){
const h=casas[g.c], k=g.f
const T=(i,name,action,text,fn)=>({i,name,action,text,fn})
const end=(x=24,y=3)=>T([x,y],'Camino','Salí por el estandarte dorado.',null,advance)
const battle=(x,y,name,foes)=>T([x,y],name,'Acercate a '+name+'.',null,()=>fight(foes))
const choice=(a,b)=>[a,b]
switch(g.ch){
case 0:return [
T([5,14],h.kin,'Buscá a '+h.kin+' junto al camino.',h.line),
T([14,5],h.clue,'Examiná '+h.clue.toLowerCase()+'.',h.fact),
battle(22,11,'la patrulla del juez',['recluta']),
T([24,6],h.kin,'Decidí qué le entregarás al juez.','«Si le das la prueba, Varo tendrá un motivo para venir por nosotros. Si mentís, va a venir por vos.»',choice(
['Proteger a tu gente','Apoyo de tu casa en el asedio. +1 Pueblo.',()=>{k.kin=true;rep(0);record('Tu casa te debe un favor.')}],
['Entregar la prueba','+1 Consejo. Ganás un testimonio.',()=>{rep(2);g.proof++;record(h.price)}])),
end()]
case 1:return [
T([6,15],'Nela','Encontrá a Nela en el puerto.','«Cuando subí al rey a mi barca, me preguntó cómo se llamaba mi hijo. Le dije que había muerto. Él contestó con la voz de mi hijo. Y me pidió que saltara.»'),
T([6,5],'Bodega de proa','Registrá el cargamento al norte.','Doce bolsas. Doce nombres. En el fondo hay un sello con las iniciales del canciller Varo. Un hombre en el muelle pide fuego a gritos.'),
battle(16,10,'los incendiarios',['recluta','cazador']),
T([24,15],'Mara','Volvé al muelle oriental con la plata.','«Mi hijo figura en esa nómina. El escribano Bel necesita el sello para acusar a Varo. Pero si lo entregás, confiscan también el dinero.»',choice(
['Repartir la plata','+2 Pueblo. Mara viaja con vos y cura 15 de vida después de cada pelea.',()=>{rep(0,2);k.mara=true;record('Mara se une a tu marcha con su botiquín.')}],
['Llevarle el sello a Bel','+1 Consejo y un testimonio. Bel descubre el falsificador.',()=>{rep(2);k.bel=true;g.proof++;record('Bel guarda el sello. La orden se firmó en el palacio.')} ])),end()]
case 2:return [
T([4,12],'Iria','Presentate ante la capitana Iria.',k.mara?'«Mara me contó lo que hiciste. Mis hombres tienen hijos también. No los olvides cuando llegues al trono.»':'«Tu escribano acusa a mi hermano de falsificar el sello. Si es cierto, lo juzgo yo. No Varo.»'),
T([11,10],'Ruy','Negociá el paso con Ruy.','«Una orden dice que te mate. La otra, que te escolte. Las dos tienen el mismo sello. Dame una razón para arriesgar el cuello.»',[
['Medir las espadas','Duelo contra Ruy. +2 Guardia si ganás.',()=>{k.duel=true;record('Ruy ofrece su espada al vencedor.')}],
['Pagar el pasaje','12 monedas. La guardia te deja cruzar.',()=>{g.gold-=12;k.pass=true;record('Pagaste el rescate exigido por Ruy.')},g.gold<12],
...(g.j===2||k.bel?[['Mostrar la fecha de las órdenes','Tregua. +1 Guardia y un testimonio.',()=>{k.pass=true;rep(1);g.proof++;record('Ruy reconoce que una de las cartas llegó antes de morir el rey.')}]]:[])]),
k.pass?T([20,10],'Relevo','Cruzá hasta el puesto de relevo.','La capitana rompe las órdenes y deja pasar a los refugiados. «Si Varo pregunta, nunca te vimos».'):battle(19,10,'Ruy',['Ruy']),
T([24,5],'Iria','Elegí el destino de la guarnición.','«Nos queda una sola compañía. Si se queda, los refugiados cruzan. Si marcha con vos, vas a tener escudos cuando el palacio cierre filas.»',choice(
['Cubrir el éxodo','+2 Pueblo. El barrio cruzará antes del asedio.',()=>{rep(0,2);k.ferry=true;record('Las familias cruzan el puente en silencio.')}],
['Llevar la compañía','+1 Guardia. Iria golpeará a tu lado en combate.',()=>{rep(1);k.iria=true;record('Iria y sus escudos marchan bajo tu bandera.')} ])),end()]
case 3:return [
T([6,13],'Ada','Buscá a la regente bajo los faroles.', '«Mi padre no tenía pulso cuando dictó su última ley. Varo le puso una moneda bajo la lengua. Entrá al archivo y buscá el nombre del primer rey.»'),
T([23,15],'La puerta de servicio','Entrá al archivo por el jardín este.','Dos guardias custodian el salón. Un sirviente deja en el suelo un manojo de llaves y sigue caminando.',[
['Entrar por la fuerza','Dos guardias cierran el paso.',()=>{k.force=true}],
['Sobornar al portero','10 monedas. Pasás sin combate.',()=>{g.gold-=10;k.sneak=true},g.gold<10],
...(g.j===1?[['Seguir al sirviente','Espionaje. Acceso secreto y una prueba adicional.',()=>{k.sneak=true;g.proof++;record('En el túnel hallaste el recibo de una corona de cobre.')}]]:[])]),
k.sneak?T([23,6],'Pasadizo','Buscá el doble fondo del archivo.','Atrás de la biblioteca oís al canciller ensayar una voz que conocés. Es la del rey.'):battle(23,6,'la escolta del canciller',['guarda','cazador']),
T([14,4],'El libro del río','Leé el libro bajo la torre central.','La primera reina de Namar entregó su voz al cauce a cambio de salvar a los suyos. Desde entonces, los reyes muertos pueden hablar mientras alguien pague el tributo. Varo lleva veinte años pagándolo con nombres ajenos.',choice(
['Leerlo delante de las casas','+2 Consejo y una prueba. Ada pierde el derecho a la regencia.',()=>{rep(2,2);g.proof++;k.expose=true;record('Las casas retiran el sello a la regente.')}],
['Confiarle el libro a Ada','+1 Guardia. Ada revela un punto débil del canciller.',()=>{rep(1);k.ada=true;record('Ada jura que romperá la armadura de Varo desde adentro.')} ])),end(4,4)]
case 4:return [
T([6,15],'Consejo de guerra','Reuní a tus aliados en la muralla.',(k.ferry?'Las familias ya están a salvo. ':'El barrio sigue lleno de gente. ')+(k.kin?h.support:'Tu casa no envió refuerzos. ')+'Un ariete golpea el azud. Podés sostener la puerta o salir a quemar las máquinas.',choice(
['Defender la compuerta','+1 Pueblo. Enfrentá a los zapadores.',()=>{rep(0);k.defend=true;record('Cerraste la puerta del río.')}],
['Atacar las máquinas','+1 Guardia. Más enemigos, 20 monedas de botín.',()=>{rep(1);k.raid=true;record('Ordenaste la salida de la caballería.')} ])),
battle(14,10,'la primera línea',k.raid?['cazador','guarda','recluta']:['guarda','recluta']),
T([22,15],'Torre de señales','Encendé la almenara del este.','Desde el campanario ves una fila de luces bajo el agua. Están siguiendo al ejército de Varo. Uno de los soldados se saca el casco. Tiene la boca llena de monedas.'),
battle(22,6,'el portaestandarte',k.kin?['Mariscal']:['Mariscal','recluta']),
T([14,4],'La brecha','Buscá a los sobrevivientes en la brecha.',(k.kin||k.defend||k.ferry?'Las casas de abajo resisten. Nela reparte pan en los tejados.':'La corriente se lleva el barrio sin defensa. Mara clava los nombres de los ausentes en el portón.')+' Del fondo surge una escalera de sal. En cada peldaño está tallado el nombre de un rey. El último está en blanco.'),
end(4,4)]
case 5:return [
T([5,14],'La voz de abajo','Leé la inscripción del santuario.','«Nace la corriente en la NIEVE. El SOL la vuelve río. El MAR se lleva los nombres». Tocá los tres altares en ese orden. El eco te mostrará el camino.'),
T([14,10],'Los tres altares','Activá los altares en orden. Diario para la pista.',null,()=>{}),
battle(22,10,'el eco del rey',['Eco','sombra']),
T([24,5],'Rey Edrán','Hablá con Edrán en la orilla.','«Hace veinte años el río me cobró la voz por salvar la vida de mi hija. Varo habló en mi lugar. Anoche el río vino por el resto. Rompé mi moneda o llevate mi voz.»',choice(
['Partir la moneda','Liberás las voces. +1 Pueblo y +1 Guardia.',()=>{rep(0);rep(1);k.free=true;record('El río deja de hablar por primera vez en veinte años.')}],
['Conservar la voz','Tu espada gana 6 de daño. El río podrá reclamarte.',()=>{k.voice=true;record('La voz de Edrán duerme en tu espada.')} ])),end()]
case 6:return [
T([4,14],'La última guardia','Hablá con la guardia frente al palacio.',(k.ada?'Ada te espera con las correas de la armadura de Varo cortadas.':'Ada ha sido expulsada del palacio. Varo lleva la armadura ceremonial.')+' La guardia te reconoce. «Alguien tiene que gobernar mañana. ¿Quién va a dar las órdenes?»',choice(
['Convocar a la plaza','+1 Pueblo. Los gremios cuentan los votos.',()=>{rep(0);record('Convocaste una asamblea abierta.')}],
['Ratificar a los capitanes','+1 Guardia. Los soldados ocupan la sala.',()=>{rep(1);record('Los capitanes rodean la mesa del Consejo.')} ])),
battle(14,10,'los últimos leales',g.rep[1]>=3?['guarda']:['guarda','cazador']),
T([22,6],'Varo','Escuchá al canciller junto al trono.','«¿Cuántas guerras civiles hubo en estos veinte años? Ninguna. Los hijos pelean por heredar. Los muertos ya tienen todo lo que quieren. ¿Vas a cambiar la paz por un entierro?»',[
['Desenvainar','Enfrentá al canciller y a su escolta.',()=>{k.steel=true}],
['Presentar el expediente','Con 3 pruebas, la escolta abandona a Varo.',()=>{k.trial=true;rep(2);record('El Consejo escucha los nombres de los doce. La escolta depone las armas.')},g.proof<3]]),
battle(14,5,'Varo',k.trial?['Varo']:['Varo','sombra']),
end(14,3)]
case 7:return [
T([6,14],'Nela','Escuchá a los vecinos en la plaza.',k.ferry||k.defend||k.kin?'«Mi nieta acaba de nacer. Si el río vuelve a pedir nombres, que empiece por los que votan aquí.»':'«De mi calle queda un balcón. Voy a colgar los nombres ahí, para que se lean desde el palacio.»'),
T([23,10],'Iria','Pedile a Iria el recuento de apoyos.', '«Tres votos bastan para que una facción te reconozca. Dos facciones te dan una corona. También podés dejar la silla vacía. No te olvides de quién te trajo hasta acá.»'),
T([14,5],'La silla vacía','Subí al estrado y decidí quién gobierna.',null,council)]
}}
const encargos=[
['El correo del juez','Lía','El juez tiene a mi hijo. Tres correos llevan su sentencia en relevos. Si llegás a los tres puestos antes de que zarpen, puedo sustituir la orden por un indulto.','Lía quema la sentencia. El chico se enrola en la guardia.',1],
['Contrabando','Mara','Alguien está vendiendo agua salada como remedio. Espantá a los cobradores de la costa y el puerto te dará refugio.','Las barcas vuelven a vender pescado. En tu puerta dejan una moneda y una flor.',0],
['Los tres braseros','Ruy','El puente no resiste el peso de otra columna. Encendé los tres braseros para avisar a los del otro lado.','Las luces responden al otro lado. La columna se detiene.',1],
['El vino de Ada','Copero','Tres copas llegaron con la boca sellada. Los cocineros guardaron una llave de cada una. Traelas antes del brindis.','Una de las copas tenía sal en lugar de vino. El copero la guarda como prueba.',2],
['La última barca','Nela','Dos saqueadores se llevaron las sogas del embarcadero. Si me ayudás a recuperarlas, puedo volver a salir por los chicos.','Nela vuelve entrada la noche. De la barca bajan once chicos empapados.',0],
['Las madres del río','Un eco','Tres nombres quedan encadenados bajo la piedra. Desatá los nudos antes de que vuelva la corriente.','Tres nombres aparecen en la pared seca. En la ciudad, tres familias dejan de esperar.',0],
['Un guardia sin rostro','Bel','Hay un capitán que no se quita la máscara ni para dormir. Desafialo y podremos saber a quién obedece.','En el forro de la máscara encontrás un juramento a nombre del canciller.',1],
['El último recuento','La archivera','Los emisarios traen tres votos de los pueblos del interior. La sala cierra en un minuto. Reunilos antes de que voten sin ellos.','Las aldeas consiguen un asiento en el Consejo.',2]]
