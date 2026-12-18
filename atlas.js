const field=document.getElementById('field'),ctx=field.getContext('2d'),base=document.createElement('canvas')
base.width=960;base.height=672
let p=base.getContext('2d'),seed=35
function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
function rect(x,y,w,h,c){p.fillStyle=c;p.fillRect(Math.round(x),Math.round(y),w,h)}
function path(a,c,w=0){p.beginPath();a.forEach(([x,y])=>p.lineTo(x,y));if(w){p.strokeStyle=c;p.lineWidth=w;p.stroke()}else{p.fillStyle=c;p.fill()}}
function dot(x,y,r,c){p.beginPath();p.arc(x,y,r,0,7);p.fillStyle=c;p.fill()}
function pine(x,y,h){
rect(x-2,y-8,4,9,'#483928')
for(let k=0;k<2;k++){let t=y-h+k*h*.27;path([[x,t],[x-h*.32,t+h*.68],[x+h*.32,t+h*.68]],'#143c38');path([[x,t],[x-h*.32,t+h*.68],[x,t+h*.5]],'#397153')}}
function terrain(){
for(let x=0;x<960;x+=4)for(let y=0;y<672;y+=4){
let n=22*Math.sin(y/38+x/53)+10*Math.sin(y/14-x/26)+5*rnd(),d=Math.min(y-37+n,626-y+n,x-32+n,928-x+n),c=Math.sin(x/90)+Math.cos(y/59)+rnd()
rect(x,y,4,4,d<-14?rnd()<.03?'#438094':'#235569':d<-5?'#448c94':d<2?'#a1cbbb':d<12?'#c7af78':c>1.5?'#829557':c>0?'#708b52':'#618154')}
for(let i=0;i<560;i++){
let x=65+830*rnd(),y=72+515*rnd()
if(lands.some(l=>Math.hypot(x-l[1],y-l[2])<56))continue
if(y<140&&x<430||x>800&&y<230){let r=15+rnd()*24;path([[x-r,y],[x,y-r*1.4],[x+r,y]],'#435865');path([[x-r,y],[x,y-r*1.4],[x-4,y]],'#85928e');path([[x-r*.45,y-r*.77],[x,y-r*1.4],[x+r*.4,y-r*.84],[x,y-r]],'#ebead1')}
else if(Math.sin(x/55+y/90)>.08)pine(x,y,13+15*rnd())}
let river=Array.from({length:100},(_,i)=>[565+41*Math.cos(i/8)+14*Math.sin(i/3),i*7])
for(let [w,c] of [[39,'#597452'],[31,'#b1bd87'],[24,'#4a9a9c'],[15,'#317589']])path(river,c,w)
for(let [a,b] of links){
let line=[lands[a].slice(1),lands[b].slice(1)]
path(line,'#665637',11);path(line,'#c6a565',7);p.setLineDash([3,9]);path(line,'#f6d497',2);p.setLineDash([])}
}
terrain()
function label(t,x,y,c,size=19){p.textAlign='center';p.font='bold '+size+'px Georgia';p.lineWidth=5;p.strokeStyle='#10232a';p.strokeText(t,x,y);p.fillStyle=c;p.fillText(t,x,y)}
const color=k=>k===1?'#62defa':k===-1?'#ff7257':'#f6dd9d'
function fort(i,v,t){
let [,x,y]=lands[i],c=color(v.side),big=i===8||i===0
p.save();p.translate(x,y);p.scale(big?1.12:.93,big?1.12:.93)
dot(0,0,34,'#172c2db0');dot(0,0,30,c);dot(0,0,27,'#334145')
for(let a of [0,-21,21]){
let b=a?-15:-32
rect(a-10,b,21,16-b,'#292f39');rect(a-8,b,17,14-b,'#888b81');rect(a-8,b,10,13-b,'#d8c9a9')
for(let j=b+3;j<13;j+=6)rect(a-7,j,14,1,'#a19983')
rect(a-2,b+5,4,8,'#293546')
if(!a||big){path([[a-14,b],[a,b-19],[a+14,b]],'#273042');path([[a-12,b-2],[a,b-18],[a+5,b-2]],c)}
else for(let k=-9;k<=9;k+=7)rect(a+k,b-5,5,6,'#ded1af')}
rect(-2,-68,3,22,'#28251f');path([[0,-68],[24,-65+2*Math.sin(t/200+i)],[18,-58],[0,-56]],c)
if(v.wall)for(let j=0;j<v.wall;j++)rect(-32,12+j*4,64,3,'#ecd391')
p.restore()
label(v.n+'',x,y+12,'white',27);label(lands[i][0],x,y+47,c,23)
}
function paint(t){
p=ctx;p.drawImage(base,0,0)
if(s.plan&&!s.plan.rest&&!s.plan.fake&&s.sites[8].side!==1&&s.sites[s.plan.from].side===-1){let a=lands[s.plan.from],b=lands[s.plan.to];p.setLineDash([14,12]);p.lineDashOffset=-t/46;path([[a[1],a[2]],[b[1],b[2]]],"#ff563f",6);p.setLineDash([])}
for(let i of near(sel)){let a=lands[sel],b=lands[i];p.setLineDash([8,14]);p.lineDashOffset=-t/58;path([[a[1],a[2]],[b[1],b[2]]],'#fff1b0',4);p.setLineDash([])}
s.sites.forEach((v,i)=>{let [,x,y]=lands[i]
if(i===sel||i===target){p.beginPath();p.arc(x,y-7,46+2*Math.sin(t/190),0,7);p.strokeStyle=i===sel?'#fff79f':'white';p.lineWidth=4;p.stroke()}
fort(i,v,t)
if(houseMark(s)===i){let a=x+42,b=y-38+Math.sin(t/250)*3;for(let [r,c] of [[17,'#271c18'],[13,'#ffdc72'],[7,'#84442d']])path([[a,b-r],[a+r,b],[a,b+r],[a-r,b]],c)}})
for(let m of s.march){
let a=lands[m.a],b=lands[m.b],x=a[1]+(b[1]-a[1])*m.p,y=a[2]+(b[2]-a[2])*m.p
for(let j=0;j<Math.min(6,m.n);j++){let xx=x+(j%3-1)*13,yy=y+Math.floor(j/3)*15+Math.sin(t/85+j)*2
rect(xx-5,yy-6,11,16,'#14212b');rect(xx-4,yy-3,9,10,color(m.side));rect(xx-4,yy-9,9,6,'#f1e6c6');rect(xx+6,yy-12,2,17,'#453320')}
label(m.n+'',x,y-14,color(m.side),24)}
}
