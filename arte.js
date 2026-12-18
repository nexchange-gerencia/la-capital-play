const $=id=>document.getElementById(id),canvas=$('scene'),pen=canvas.getContext('2d'),T=32,C=30,R=21,gold='#ffd287',ink='#12192b'
let ctx=pen,seed=7,bg,terrain,scenery,flow,lights,camx=0,camy=0,tm=0
function rand(n){seed=(seed*16807)%2147483647;return seed%n}
function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function oval(x,y,w,h,k){for(let j=-h;j<=h;j++){let r=Math.round(w*Math.sqrt(1-j*j/h/h));rect(x-r,y+j,2*r,1,k)}}
function glow(x,y,r,col='#ffbb43'){let l=ctx.createRadialGradient(x,y,1,x,y,r);l.addColorStop(0,col+'90');l.addColorStop(.42,col+'38');l.addColorStop(1,col+'00');rect(x-r,y-r,r*2,r*2,l)}
function txt(str,x,y,k='#fff4d0',size=13){ctx.font='bold '+size+'px monospace';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#081522';ctx.strokeText(str,x,y);ctx.fillStyle=k;ctx.fillText(str,x,y)}
const palettes=[
['#b7d5e2','#e2edf0','#7b9bb6','#9a8991','#594f65','#1b465e'],
['#486853','#789365','#354f4d','#a8835c','#624b46','#145267'],
['#536761','#779477','#364b4c','#988370','#494152','#194660'],
['#4f5950','#b88248','#413d4d','#b98b68','#66474d','#194958'],
['#465353','#86715a','#2a3742','#82705f','#3c3640','#164355'],
['#27464d','#42686b','#172c3d','#43616b','#273348','#114354'],
['#383c50','#726580','#26283c','#776577','#453b51','#21304d'],
['#728658','#b8b873','#4a6056','#c49f76','#856251','#287082']]
function terrainAt(x,y){return terrain[Math.floor(y)]?.[Math.floor(x)]||'#'}
function walkable(x,y){return !'#~HT'.includes(terrainAt(x,y))}
function area(x,y,w,h,k){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(j>=0&&j<R&&i>=0&&i<C)terrain[j][i]=k}
function makeWorld(){
let n=g.ch,l=n===0?(g.c===1?3:g.c===2?1:0):n
let pal=palettes[l]
seed=4409+n*23+g.c;flow=[];scenery=[];lights=[]
terrain=Array.from({length:R},()=>Array(C).fill('.'))
area(0,0,C,2,'#');area(0,19,C,2,'#');area(0,0,2,R,'#');area(28,0,2,R,'#')
if(l===1){area(0,0,30,3,'~');area(0,17,30,4,'~');area(9,0,3,21,'~');area(18,0,2,21,'~')}
if(l===2||l===4){area(10,0,10,21,'~');if(l===4)area(13,2,4,18,'#')}
if(l===0){area(9,0,2,21,'~');area(18,0,2,21,'~')}
if(l===3||l===7){area(0,7,30,2,'~');area(0,13,30,1,'~')}
if(l===5){area(0,0,30,21,'~');for(let x of [2,11,20])for(let y of [3,9,14])area(x,y,8,4,'.')}
if(l===6){area(0,0,30,21,'#');area(2,2,26,17,'.');area(8,2,2,15,'~');area(19,3,2,16,'~')}
for(let x of [4,5,6,14,15,22,23,24])for(let y=3;y<=17;y++)road(x,y)
for(let y of [4,5,10,11,15,16])for(let x=3;x<=26;x++)road(x,y)
function road(x,y){let a=terrain[y][x];if(a!=='=')terrain[y][x]=a==='~'?'=':'+'}
if(l===2){for(let x=10;x<20;x++){for(let y of [4,5,15,16])terrain[y][x]='~'}area(14,3,2,6,'~');area(14,13,2,5,'~');area(9,9,12,4,'=')}
if(l===4)area(12,2,6,17,'+')
if(l===5){for(let y of [3,4,5,6,7,8,9,10,11,12,13,14,15,16,17])for(let x of [5,14,23])road(x,y)}
if(l===6||l===7){area(12,2,5,15,'+');area(13,2,3,14,'r')}
function prop(x,y,w,h,k){area(x,y,w,h,'H');scenery.push([k,x*32,(y+h)*32,w*32,h*32])}
if(l!==5&&l!==6){
prop(2,1,5,2,l===1?'inn':'tower');prop(22,0,5,3,l===3?'inn':'tower')
if(l!==2)prop(12,0,5,2,'tower')
for(let [x,y] of [[7,7],[17,6],[7,12],[18,12]])if(terrain[y][x]!== '~'&&!(l===2&&x>10))prop(x,y,2,2,l===1?'inn':l===4?'tower':'house')
}
if(l===6||l===5||l===7)for(let x of [3,9,18,26])for(let y of [4,9,14])if(terrain[y][x]!== '~')prop(x,y,1,1,'pillar')
for(let y=0;y<R;y++)for(let x=0;x<C;x++){
let k=terrain[y][x]
if((k==='#'||k==='.'&&rand(7)===1)&&l!==5&&l!==6&&x!==25&&y!==17){
terrain[y][x]='T';scenery.push(['tree',x*32,y*32+31,32,32])
}}
const points=[[3,15],[3,16],[4,16],[12,10],[14,6],[25,4],[25,15],[26,16],[3,6],[8,17],[26,10],[7,10],[14,11],[15,11],[19,10],[24,10],[15,15],[6,6],[22,14],[3,10],[25,10],[14,4],[5,10],[23,10],[14,15],[14,16],[3,4],[26,5],[26,15],[14,10],[24,3],[14,3],...script().map(t=>t.i)]
for(let [x,y] of points)if(!walkable(x,y)){terrain[y][x]='+';scenery=scenery.filter(([k,a,b,w,h])=>!(a<=x*T&&a+w>x*T&&b>y*T&&b-h<=y*T))}
bg=document.createElement('canvas');bg.width=C*T;bg.height=R*T;ctx=bg.getContext('2d')
for(let j=0;j<R;j++)for(let i=0;i<C;i++){
let x=i*T,y=j*T,k=terrain[j][i]
rect(x,y,T,T,pal[0])
for(let z=0;z<80;z++)rect(x+rand(31),y+rand(31),1+rand(3),rand(3)+1,pal[1+rand(2)]+'77')
if(k==='~'){
rect(x,y,32,32,pal[5]);flow.push([x,y])
for(let z=0;z<18;z++)rect(x+rand(28),y+rand(32),2+rand(7),1,rand(2)?'#55b2b444':'#04153266')
for(let [a,b] of [[1,0],[0,-1],[-1,0],[0,1]])if(terrainAt(i+a,j+b)!=='~')for(let z=0;z<32;z++){let d=rand(5)+2;rect(x+(a===1?32-d:a===-1?0:z),y+(b===1?32-d:b===-1?0:z),a?d:1,b?d:1,'#67bdb88a')}
}else if(k==='='){
rect(x,y,32,32,'#352834')
for(let z=0;z<4;z++){let p=x+z*8;rect(p,y,7,31,z%2?'#905337':'#aa6e45');rect(p,y,1,31,'#dc9957');rect(p+4,y+4,2,2,ink);rect(p+2,y+rand(23),1,8,'#74412e')}
}else if(k==='r'){rect(x,y,32,32,'#832238');if(i===13||i===15)rect(x+(i===13?3:26),y,3,32,gold);if(i===14)for(let z=-6;z<7;z++)rect(x+16-Math.abs(z),y+16+z,Math.abs(z)*2,1,'#d69852')}
else if(k==='+'||l===5||l===6){
rect(x,y,32,32,pal[4])
for(let z=0;z<4;z++)for(let u=0;u<3;u++){
let xx=x+[0,10,22][u],yy=y+z*8
let ww=u===1?12:10
rect(xx,yy,ww,8,pal[3]);rect(xx,yy,ww,8,rand(2)?'#10243818':'#f7b76612')
if(rand(4)===0){rect(xx+1,yy+1,ww-2,5,pal[4]+'55');rect(xx+1,yy+1,ww-3,1,'#ffefc046')}
rect(xx+rand(6),yy+3,2,1,'#2e273136')}
for(let [a,b] of [[1,0],[0,-1],[-1,0],[0,1]])if(terrainAt(i+a,j+b)==='.')for(let z=0;z<32;z++){let d=rand(5)+1;rect(x+(a===1?32-d:a===-1?0:z),y+(b===1?32-d:b===-1?0:z),a?d:1,b?d:1,pal[0])}
}else if(k==='.'&&rand(3)===1)for(let z=0;z<5;z++){let xx=x+rand(29),yy=y+rand(27);rect(xx,yy,1,6,'#243f39');rect(xx-1,yy,3,2,z%2?'#f4bf52':'#d36c4c')}
}
for(let [x,y] of [[5,8],[16,12],[22,8],[11,15],[25,11],[3,12],[21,15],[9,6]]){
if(!walkable(x,y)||terrainAt(x,y)==='=')continue
let u=32*x+9,v=32*y+11
oval(u+5,v+10,11,4,'#11172955');rect(u-6,v-7,14,18,ink);rect(u-4,v-6,10,16,'#a46036')
for(let a of [-3,5])rect(u-5,v+a,12,2,'#492f2f')
oval(u+1,v-7,7,3,'#c9834c');oval(u+1,v-7,5,2,'#703d2d')
}
for(let [k,x,y,w,h] of scenery.sort((a,b)=>a[2]-b[2])){
if(k==='tree')pine(x+15,y-4,l)
else if(k==='pillar'){rect(x+4,y-51,23,49,'#333145');rect(x+6,y-49,13,45,'#736877');rect(x+7,y-49,4,45,'#ac9490');for(let v of [-53,-9]){rect(x,y+v,30,8,ink);rect(x+1,y+v,28,4,'#b49d89')}lights.push([x+15,y-55])}
else hall(x,y,w,h,k,l)
}
for(let [x,y] of [[4,8],[10,11],[20,11],[26,7],[12,16],[22,16],[12,4],[17,4]])if(walkable(x,y)){rect(x*T+1,y*T-11,3,25,ink);lights.push([x*T+2,y*T-12])}
for(let [x,y] of lights){rect(x-4,y-7,9,14,ink);rect(x-2,y-5,5,9,'#ff9d36');rect(x-1,y-3,3,6,'#fff7ac');glow(x,y,36)}
ctx=pen
}
function pine(x,y,l){
let p=l===0?['#203748','#285065','#51829a','#a9ccd5','#e2ebf3']:l===3||l===7?['#372132','#723338','#b84e2a','#dd8635','#ffbb49']:['#0d2633','#113f41','#18594c','#367b56','#6f9a5e']
oval(x+6,y,21,6,'#0a142963');rect(x-4,y-21,8,23,'#322637');rect(x-2,y-18,3,19,'#774a39')
for(let j=0;j<4;j++){let a=19-j*3,b=y-18-j*11
for(let z=-a;z<a;z++){let r=Math.floor(Math.abs(z)*.8),t=rand(5)
rect(x+z,b-14+r,1,14+t,p[0]);rect(x+z,b-14+r,1,9+t,p[z>0?1:2]);rect(x+z,b-14+r,1,rand(6)+2,p[z>0?2:3]);if(rand(3)===0)rect(x+z,b-14+r,1,2,p[4])}}}
function hall(x,y,w,h,k,l){
let roof=l===3||k==='inn'?['#411e32','#872933','#a94434','#da7544']:['#182038','#233653','#315575','#52859b']
oval(x+w/2,y,w*.6,8,'#0a122476')
rect(x,y-h,w,h,ink)
for(let z=0;z<h;z+=8)for(let i=2;i<w-11;i+=12){rect(x+i,y-z-8,11,7,['#766676','#867477','#ac8877'][rand(3)]);rect(x+i,y-z-8,10,1,'#d6b088')}
for(let u=4;u<w;u+=24){rect(x+u,y-h,4,h,'#402733');rect(x+u,y-h,1,h,'#a65c40')}
let m=x+w/2;oval(m,y-24,11,9,ink);rect(m-11,y-24,22,24,ink);for(let z=-8;z<9;z+=4)rect(m+z,y-24,3,24,'#784038')
rect(m-8,y-9,16,3,'#362637');rect(m+4,y-14,3,2,gold)
for(let u of [x+8,x+w-20]){rect(u-2,y-32,16,22,ink);for(let z=0;z<3;z++){rect(u+z*4,y-30,3,16,'#ea853e');rect(u+z*4,y-25,3,8,'#ffe899')}lights.push([u+6,y-19])}
for(let z=0;z<10;z++){let a=14-z*2;rect(x+a-3,y-h-21+z*5,w-2*a+6,10,ink);for(let i=a;i<w-a-5;i+=7){let u=x+i+(z%2)*2;rect(u,y-h-21+z*5,7,6,roof[1]);rect(u,y-h-21+z*5,6,4,roof[2]);rect(u,y-h-21+z*5,6,1,l===0?'#bbd2db':roof[3])}}
if(k==='tower')for(let u of [x,x+w-21]){rect(u,y-h-10,22,h+10,ink);rect(u+2,y-h-6,17,h+4,'#796d78');rect(u+3,y-h-6,6,h+4,'#b39b8e');for(let z=0;z<3;z++)rect(u+7*z,y-h-17,5,10,'#b1a492');rect(u+8,y-32,5,14,ink)}
}
const suits=[['#173963','#487098','#96cde6'],['#771e35','#bc3536','#ffb269'],['#0d4751','#268381','#7fdbbc'],['#542f5a','#894e75','#cf9c86'],['#342837','#963944','#ff7650'],['#174654','#3a8693','#abffff']]
function actor(x,y,color,dir=2,moving=false,female=false,armor=false,sword=false,wide=false){
x=Math.round(x);y=Math.round(y)
let p=suits[color],step=moving?Math.sin(tm*.019)*3|0:0,head=color===2?'#874d37':'#e7a472',hair=armor?'#758298':color===1?'#7d412e':'#34243a'
ctx.save();ctx.translate(x,y);if(wide)ctx.scale(1.23,1.23);if(dir===1)ctx.scale(-1,1)
oval(0,2,12,4,'#05162788')
for(let v of [-1,1]){rect(v*4-3,-7+step*v,6,10,ink);rect(v*4-2,-5+step*v,4,5,'#744539')}
ctx.translate(0,-Math.abs(step)/2)
for(let z=0;z<12;z++){let w=7+(z>>2);rect(-w,-17+z,2*w,2,ink);rect(-w+1,-17+z,2*w-2,1,p[0]);rect(-w+1,-17+z,3,1,p[1])}
rect(-7,-17,14,12,p[1]);rect(-6,-16,3,10,p[2]);rect(-8,-9,16,3,ink);rect(-1,-9,3,2,gold)
for(let v of [-1,1]){rect(v*8-2,-16,5,9,ink);rect(v*8-2,-17,5,5,p[2]);rect(v*8-1,-11,3,3,head)}
rect(-8,-27,16,11,ink);rect(-6,-30,12,16,ink);rect(-7,-26,14,9,hair);rect(-5,-29,10,4,hair)
if(dir!==0){let shift=dir===3?2:0;rect(-5+shift,-23,10,7,head);rect(-4+shift,-22,7,5,color===2?'#b67955':'#ffca8c');rect(-3+shift,-22,2,3,ink);rect(2+shift,-22,2,3,ink);rect(-1+shift,-17,3,1,'#864635')}
if(armor){rect(-8,-26,16,4,'#96a6b1');rect(-6,-27,10,1,'#eadaaf');rect(-1,-24,2,5,'#637587');rect(-2,-32,4,5,p[1])}else{rect(-6,-27,10,2,'#653945');rect(-6,-25,3,5,hair);rect(-4,-24,5,2,hair);if(female){rect(-8,-22,3,11,hair);rect(6,-22,2,12,hair);rect(-8,-15,3,2,gold)}}
rect(-7,-16,14,2,p[2]);rect(0,-16,2,3,gold)
if(sword){for(let i=0;i<13;i++){rect(9+i/3,-10-i,3,1,'#b9d6e6');rect(9+i/3,-10-i,1,1,'#fff8d0')}rect(7,-10,7,2,gold)}
ctx.restore()}
function lampRelay(x,y){glow(x,y,32,'#55ffab');rect(x-5,y-4,10,10,'#6ce7ae');rect(x-2,y-9,5,12,gold)}
function marker(x,y,k){let a=3*Math.sin(tm/280);for(let j=-7;j<=7;j++){let m=7-Math.abs(j);rect(x-m-1,y+a+j,m*2+3,1,ink);rect(x-m,y+a+j,m*2+1,1,k)}rect(x-1,y+a-3,3,6,ink)}
function paint(){
if(!g||!bg)return
let w=canvas.width,h=canvas.height
camx=Math.max(0,Math.min(C*T-w,Math.round(P.x*T-w/2)));camy=Math.max(0,Math.min(R*T-h,Math.round(P.y*T-h*.55)))
ctx.save();ctx.translate(-camx+(shake>0?(Math.random()*5-2)|0:0),-camy);ctx.drawImage(bg,0,0)
for(let [x,y] of flow){if(x<camx-32||x>camx+w||y<camy-32||y>camy+h)continue;rect(x+((x+y+tm/150)%18),y+9,10,1,'#77ddd599');rect(x+7,y+((x*3+y+tm/80)%31),5,1,'#81b8c683')}
for(let [x,y] of lights)glow(x,y,16+4*Math.sin(tm/220+x))
let q=current(),goal=objective()
for(let a of pointsNow()){
let x=a.x*T,y=a.y*T
if(a.type==='side'){actor(x,y,3);marker(x,y-45,'#e598ff')}else if(a.type==='relay'){rect(x-4,y-31,8,32,ink);lampRelay(x,y-28);marker(x,y-50,'#65ffad')}else if(a.type==='loot'){rect(x-10,y-12,20,15,ink);rect(x-9,y-11,18,12,'#ab5430');rect(x-9,y-7,18,3,gold);rect(x-2,y-8,4,6,ink)}
else if(a.type==='altar'){oval(x,y,14,7,ink);rect(x-7,y-18,14,18,'#547782');txt(a.symbol,x,y-6,a.on?'#91f6c1':gold,16);if(a.on)glow(x,y,30,'#3eeec3')}
else if(a.type==='lore'){rect(x-4,y-19,8,21,'#46313a');rect(x-10,y-19,20,12,'#d9ad70');rect(x-6,y-16,11,1,ink);rect(x-6,y-13,8,1,ink)}
else if(a.type==='shop'){actor(x,y,3);txt('✦',x,y-34,'#89e9c6',16)}
else if(q.fn===advance){rect(x-5,y-44,3,46,'#261a26');rect(x-3,y-43,24,17,'#ba3f34');rect(x+5,y-40,5,10,gold)}
else if(q.name===casas[g.c].clue||/Bodega|libro|brecha|pasadizo|Torre de señales|voz de abajo/i.test(q.name)){rect(x-9,y-18,18,21,ink);rect(x-7,y-16,14,17,'#9a806e');rect(x-5,y-15,10,5,gold)}
else if(!q.text&&q.fn!==council){actor(x,y,4,2,false,false,true,true);txt('⚔',x+15,y-22,'#ff9671',16)}
else actor(x,y,[0,2,1,3,0,5,4,1][g.ch],2,false,true,q.name==='Ruy'||q.name==='Iria')
if(a.type==='quest')marker(x,y-49,gold)
}
if(route.length){for(let j=1;j<route.length;j+=2)rect(route[j].x*T-1,route[j].y*T-1,3,3,'#ffdd8f90')}
for(let e of foes){
let x=e.x*T,y=e.y*T
if(e.wind>0){ctx.strokeStyle=e.crush?'#ffd24c':'#ff7861';ctx.fillStyle='#fe342c33';ctx.lineWidth=2;ctx.beginPath();ctx.arc(e.tx*T,e.ty*T,e.rad*T,0,7);ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(e.tx*T,e.ty*T,e.rad*T*e.wind/(e.crush?1.25:e.cast),0,7);ctx.stroke()}
actor(x,y,e.spirit?5:4,e.x>P.x?1:3,e.wind<=0,false,true,true,e.boss)
rect(x-15,y-43,30,5,ink);rect(x-14,y-42,28*e.hp/e.max,3,e.stun?'#ffe18c':'#f96d58')
if(e.wind>0)txt(e.crush?'D!':'!',x,y-47,'#ff9472',18)
}
let x=P.x*T,y=P.y*T
if(g.f.iria)actor(x-22,y+7,0,face,moving,true,true,true)
ctx.globalAlpha=inv>0?.55:1;actor(x,y,g.c,face,moving,g.sex,false,true);ctx.globalAlpha=1
if(block>0||slash>0){ctx.lineWidth=block>0?4:6;ctx.strokeStyle=block>0?'#92f6ff':'#ffe7af';ctx.beginPath();ctx.arc(x,y-9,block>0?23:39,block>0?0:angle-1.45,block>0?7:angle+1.45);ctx.stroke()}
for(let p of pops)txt(p.n,p.x*T,p.y*T-35-(.8-p.t)*29,p.k,15)
ctx.restore()
let vignette=ctx.createRadialGradient(w/2,h/2,h*.29,w/2,h/2,w*.62);vignette.addColorStop(0,'#040b1600');vignette.addColorStop(1,hurt>0?'#bf28288e':'#05152490');rect(0,0,w,h,vignette)
for(let i=0;i<31;i++){let snow=g.ch===0&&g.c===0;rect((i*137+tm/60)%w,(i*97+tm/(snow?27:70))%h,2,2,snow?'#ffffffb0':'#fff7a464')}
if(goal&&!foes.length&&!puzzle()){
let a=goal.x*T-camx,b=goal.y*T-camy-25
if(a<12||a>w-12||b<50||b>h-17){let xx=Math.min(w-22,Math.max(22,a)),yy=Math.min(h-32,Math.max(64,b));oval(xx,yy,11,11,'#0b1c2cce');txt(['→','↘','↓','↙','←','↖','↑','↗'][Math.round(Math.atan2(b-h/2,a-w/2)*4/Math.PI)+8&7],xx,yy+5,gold,17)}
}}
