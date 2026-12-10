/* Via Marcial: a rua de combate da Academia Amaranto. Cada escola ocupa um lote com portão, prédio, pátio de treino e estações que mostram a sua cultura; o mangá conta o resto. */
(()=>{
const B=EL._bl;if(!B)return;
const {makeRig,worldSet,PRESET,TECH,TECHS,DRILL,XDRILL,BOW,BOXE,prep,poseRig,X,at,buildSword,FG,openForge,IAI,CHU,GARDE,RECTO,TAG,LIVRE,STAND,SENT,FECH,BASE,LAG,GI1,GI2,GI3,D2R}=B;
const SC=id=>EL.SCHOOLS.concat(EL.ARTS).find(s=>s.id===id);

/* ---------- materiais e formas ---------- */
const MC={};const M=(c,o)=>{const k=c+(o?JSON.stringify(o):'');return MC[k]||(MC[k]=std(c,o||{}))};
const TXM=(t,o={})=>{const m=new THREE.MeshStandardMaterial(Object.assign({map:t,roughness:.88},o));m.userData.noTx=1;return m};
const rep=(t,x,y)=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(x,y);return t};
const bx=(p,w,h,d,m,x,y,z,o={})=>{const e=mesh(new THREE.BoxGeometry(w,h,d),m,[x,y,z],o.sh!==false);if(o.ry)e.rotation.y=o.ry;if(o.rx)e.rotation.x=o.rx;if(o.rz)e.rotation.z=o.rz;p.add(e);return e};
const cy=(p,r0,r1,h,m,x,y,z,seg=12,o={})=>{const e=mesh(new THREE.CylinderGeometry(r0,r1,h,seg),m,[x,y,z],o.sh!==false);if(o.rx)e.rotation.x=o.rx;if(o.rz)e.rotation.z=o.rz;if(o.ry)e.rotation.y=o.ry;p.add(e);return e};
const sp=(p,r,m,x,y,z,s,seg=12)=>{const e=mesh(new THREE.SphereGeometry(r,seg,Math.max(6,seg*.7|0)),m,[x,y,z]);if(s)e.scale.set(...s);p.add(e);return e};
const decal=(p,geo,m,x,y,z,ry=0)=>{const e=mesh(geo,m,[x,y,z],false);e.rotation.x=-PI/2;e.rotation.z=ry;p.add(e);return e};
const wallSeg=(p,a,b,h,t,m,y0=0)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);const e=mesh(new THREE.BoxGeometry(L,h,t),m,[(a[0]+b[0])/2,y0+h/2,(a[1]+b[1])/2]);e.rotation.y=Math.atan2(-dz,dx);p.add(e);return e};
/* contorno do lote com abertura no portão (local: +z é a rua) */
const ring=(W,D,gw)=>[[[-W/2,0],[-gw,0]],[[gw,0],[W/2,0]],[[W/2,0],[W/2,-D]],[[W/2,-D],[-W/2,-D]],[[-W/2,-D],[-W/2,0]]];
/* estacas ao longo dos lados (instanciadas) */
function along(p,segs,step,geo,mat,f){const L=[];segs.forEach(([a,b])=>{const dx=b[0]-a[0],dz=b[1]-a[1],n=Math.max(1,Math.round(Math.hypot(dx,dz)/step));for(let i=0;i<=n;i++)L.push([a[0]+dx*i/n,a[1]+dz*i/n,Math.atan2(-dz,dx)])});p.add(inst(geo,mat,L.length,(o,i)=>{o.position.set(L[i][0],0,L[i][1]);o.rotation.y=L[i][2];if(f)return f(o,i)}));return L}
const dirY=(dx,dz)=>Math.atan2(-dz,dx);// gira o boneco (frente em +X) para olhar na direção (dx,dz)

/* ---------- texturas desenhadas ---------- */
function signTex(t1,t2,col,fs=92,bg='#16151a',fg='#f3ede0'){return canvasTex(1024,256,(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.strokeStyle=col||'#e2c07a';g.lineWidth=6;g.strokeRect(14,14,W-28,H-28);g.fillStyle=fg;g.textAlign='center';g.font='400 '+fs+'px Marcellus, serif';g.fillText(t1,W/2,130);g.fillStyle=col||'#e2c07a';g.font='800 54px "Shippori Mincho B1", serif';g.fillText(t2,W/2,205)})}
function noboriTex(sc){return canvasTex(256,768,(g,W,H)=>{g.fillStyle=sc.color;g.fillRect(0,0,W,H);g.fillStyle='rgba(0,0,0,.18)';for(let y=0;y<H;y+=6)g.fillRect(0,y,W,2);g.strokeStyle='#f3ede0';g.lineWidth=8;g.strokeRect(16,16,W-32,H-32);
 g.fillStyle='#f3ede0';g.font='800 70px "Shippori Mincho B1", serif';g.textAlign='center';[...sc.kana].slice(0,5).forEach((c,i)=>g.fillText(c,W/2,120+i*84));g.font='700 24px Figtree, sans-serif';sc.name.split(' ').forEach((w2,i,a)=>g.fillText(w2.toUpperCase(),W/2,H-80+i*30-(a.length-1)*15))})}
function shojiTex(){return canvasTex(256,256,(g,W,H)=>{g.fillStyle='#efe6d2';g.fillRect(0,0,W,H);g.strokeStyle='#5a4030';g.lineWidth=6;g.strokeRect(0,0,W,H);g.lineWidth=3;for(let i=1;i<4;i++){g.beginPath();g.moveTo(i*W/4,0);g.lineTo(i*W/4,H);g.stroke()}for(let j=1;j<5;j++){g.beginPath();g.moveTo(0,j*H/5);g.lineTo(W,j*H/5);g.stroke()}})}
function timberTex(){return rep(canvasTex(256,256,(c,W,H)=>{c.fillStyle='#efe6d6';c.fillRect(0,0,W,H);c.strokeStyle='#3a2416';c.lineWidth=14;c.strokeRect(0,0,W,H);c.beginPath();c.moveTo(0,H/2);c.lineTo(W,H/2);c.moveTo(W/2,0);c.lineTo(W/2,H);c.moveTo(0,0);c.lineTo(W/2,H/2);c.moveTo(W,0);c.lineTo(W/2,H/2);c.stroke()}),3,2)}
function screenTex(){return canvasTex(512,288,(g,W,H)=>{g.fillStyle='#0b0b10';g.fillRect(0,0,W,H);g.strokeStyle='#efe8d8';for(let i=0;i<140;i++){const a=Math.random()*TAU,r=60+Math.random()*40;g.lineWidth=Math.random()*2;g.beginPath();g.moveTo(W/2+Math.cos(a)*r,H/2+Math.sin(a)*r);g.lineTo(W/2+Math.cos(a)*400,H/2+Math.sin(a)*400);g.stroke()}
 g.fillStyle='#b38aff';g.font='400 64px "Dela Gothic One", sans-serif';g.textAlign='center';g.fillText('風が変わった',W/2,H/2+20);g.fillStyle='#efe8d8';g.font='700 18px Figtree';g.fillText('REPLAY · MICÉLIO · 0,25×',W/2,H-24);g.fillStyle='#ff4060';g.beginPath();g.arc(30,28,8,0,TAU);g.fill()})}
/* areia rastelada em ondas (jardim seco) */
function rakeTex(){return canvasTex(1024,1024,(g,W,H)=>{g.fillStyle='#e8e2d3';g.fillRect(0,0,W,H);g.strokeStyle='rgba(150,138,112,.55)';g.lineWidth=3;
 for(let y=-20;y<H+20;y+=16){g.beginPath();for(let x=0;x<=W;x+=8){const yy=y+Math.sin(x/70+y/90)*7;x?g.lineTo(x,yy):g.moveTo(x,yy)}g.stroke()}
 [[300,420,120],[760,700,90]].forEach(([x,y,r])=>{g.fillStyle='#e8e2d3';g.beginPath();g.arc(x,y,r+70,0,TAU);g.fill();for(let k=r+8;k<r+70;k+=14){g.beginPath();g.arc(x,y,k,0,TAU);g.stroke()}})})}
function pisteTex(){return canvasTex(1024,128,(g,W,H)=>{g.fillStyle='#5b6170';g.fillRect(0,0,W,H);g.fillStyle='rgba(255,255,255,.06)';for(let x=0;x<W;x+=32)g.fillRect(x,0,2,H);g.strokeStyle='#f3efe6';g.lineWidth=5;g.strokeRect(4,6,W-8,H-12);
 [W/2,W/2-146,W/2+146].forEach(x=>{g.beginPath();g.moveTo(x,10);g.lineTo(x,H-10);g.stroke()});g.fillStyle='rgba(200,40,50,.55)';g.fillRect(6,8,110,H-16);g.fillRect(W-116,8,110,H-16)})}
function tileTex(base='#c47b4f'){return canvasTex(256,256,(g,W,H)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){const c=C(base).offsetHSL(0,0,(Math.random()-.5)*.08);g.fillStyle=c.getStyle();g.fillRect(i*64,j*64,64,64)}g.strokeStyle='rgba(80,40,20,.55)';g.lineWidth=3;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64,H);g.moveTo(0,i*64);g.lineTo(W,i*64);g.stroke()}})}
function azulTex(){return canvasTex(256,256,(g,W,H)=>{g.fillStyle='#f2efe6';g.fillRect(0,0,W,H);g.strokeStyle='#2c4f9a';g.fillStyle='#2c4f9a';g.lineWidth=4;for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=i*64+32,y=j*64+32;g.beginPath();g.arc(x,y,14,0,TAU);g.fill();for(let k=0;k<4;k++){const a=k*PI/2+PI/4;g.beginPath();g.ellipse(x+Math.cos(a)*20,y+Math.sin(a)*20,9,4,a,0,TAU);g.stroke()}g.strokeRect(i*64+2,j*64+2,60,60)}})}
function asphaltTex(){return canvasTex(512,512,(g,W,H)=>{g.fillStyle='#34363e';g.fillRect(0,0,W,H);for(let i=0;i<9000;i++){g.fillStyle=Math.random()<.5?'rgba(255,255,255,.05)':'rgba(0,0,0,.12)';g.fillRect(Math.random()*W,Math.random()*H,2,2)}})}
function corrTex(base='#7d8794'){return rep(canvasTex(256,64,(g,W,H)=>{for(let x=0;x<W;x+=16){const gr=g.createLinearGradient(x,0,x+16,0);gr.addColorStop(0,C(base).offsetHSL(0,0,-.12).getStyle());gr.addColorStop(.5,C(base).offsetHSL(0,0,.08).getStyle());gr.addColorStop(1,C(base).offsetHSL(0,0,-.12).getStyle());g.fillStyle=gr;g.fillRect(x,0,16,H)}}),6,1)}
function chainTex(){return rep(canvasTex(64,64,(g,W,H)=>{g.clearRect(0,0,W,H);g.strokeStyle='#c9ccd2';g.lineWidth=3;g.beginPath();g.moveTo(0,0);g.lineTo(W,H);g.moveTo(W,0);g.lineTo(0,H);g.stroke()}),28,3)}
function grafTex(){return canvasTex(1024,512,(g,W,H)=>{g.fillStyle='#8d8f96';g.fillRect(0,0,W,H);g.fillStyle='rgba(0,0,0,.08)';for(let y=0;y<H;y+=64)g.fillRect(0,y,W,3);
 const sw=(x,y,r,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(let a=0;a<TAU*2.2;a+=.1){const q=r*(1-a/(TAU*2.6));g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q*.7)}g.stroke()};
 sw(240,250,190,'#6fd8ff',22);sw(820,220,150,'#ff5fa8',18);g.font='400 230px "Dela Gothic One", sans-serif';g.textAlign='center';g.lineJoin='round';g.lineWidth=26;g.strokeStyle='#120d1c';g.strokeText('風斬り',W/2,330);g.fillStyle='#b38aff';g.fillText('風斬り',W/2,330);
 g.lineWidth=6;g.strokeStyle='#f3efe6';g.strokeText('風斬り',W/2,330);g.fillStyle='#b38aff';for(let i=0;i<14;i++){const x=200+Math.random()*640;g.fillRect(x,330,6,40+Math.random()*90)}g.font='700 44px Figtree';g.fillStyle='#f3efe6';g.fillText('O VENTO MUDOU',W/2,450)})}
function muralTex(){return canvasTex(1024,512,(g,W,H)=>{g.fillStyle='#1b1726';g.fillRect(0,0,W,H);g.font='700 40px Figtree';g.fillStyle='#f3efe6';g.textAlign='center';g.fillText('RODÍZIO DA SEMANA',W/2,62);
 EL.SCHOOLS.slice(0,4).forEach((s,i)=>{const x=140+i*248,y=250;g.fillStyle=s.color;g.beginPath();g.arc(x,y,92,0,TAU);g.fill();g.lineWidth=8;g.strokeStyle='#f3efe6';g.stroke();g.fillStyle='#f3efe6';g.font='800 46px "Shippori Mincho B1", serif';g.fillText([...s.kana].slice(0,3).join(''),x,y+16);g.font='700 22px Figtree';g.fillText(s.name.split(' ')[0].toUpperCase(),x,y+140)});
 g.strokeStyle='#b38aff';g.lineWidth=18;g.beginPath();g.moveTo(40,430);g.bezierCurveTo(300,380,700,120,990,90);g.stroke();g.font='400 36px "Dela Gothic One", sans-serif';g.fillStyle='#b38aff';g.fillText('+ TUDO VIRA KAZEKIRI',W/2,480)})}
function plateTex(){return canvasTex(768,512,(g,W,H)=>{g.fillStyle='#e9dcbc';g.fillRect(0,0,W,H);g.strokeStyle='#5a3a20';g.lineWidth=6;g.strokeRect(12,12,W-24,H-24);g.lineWidth=3;
 g.save();g.translate(330,270);g.beginPath();g.ellipse(0,0,170,95,0,0,TAU);g.stroke();g.beginPath();g.ellipse(170,-10,52,40,0,0,TAU);g.stroke();for(let k=-2;k<=2;k++){g.beginPath();g.moveTo(k*55,70);g.lineTo(k*60-30,150);g.lineTo(k*60-60,190);g.stroke();g.beginPath();g.moveTo(k*55,-70);g.lineTo(k*60-30,-150);g.stroke()}
 for(let k=-1;k<=1;k++){g.beginPath();g.moveTo(k*70,-92);g.quadraticCurveTo(k*70+20,0,k*70,92);g.stroke()}
 g.strokeStyle='#a8323e';g.setLineDash([10,8]);g.beginPath();g.arc(60,0,210,0,TAU);g.stroke();g.beginPath();g.moveTo(-150,-150);g.lineTo(270,150);g.stroke();g.setLineDash([]);[[-118,40],[24,-60],[170,-10]].forEach(([x,y])=>{g.fillStyle='#a8323e';g.beginPath();g.arc(x,y,10,0,TAU);g.fill()});g.restore();
 g.fillStyle='#3a2414';g.font='italic 30px "Bodoni Moda", serif';g.fillText('Prancha XII · a carapaça e as três juntas',40,64);g.font='22px Figtree';['1. a junta do ombro','2. o vão da carapaça','3. a nuca'].forEach((t,i)=>g.fillText(t,560,330+i*34))})}
function tallyTex(){return canvasTex(512,256,(g,W,H)=>{g.fillStyle='#3a2a1e';g.fillRect(0,0,W,H);g.fillStyle='rgba(0,0,0,.25)';for(let y=0;y<H;y+=18)g.fillRect(0,y,W,3);g.strokeStyle='#efe6d2';g.lineWidth=7;g.lineCap='round';
 for(let r=0;r<3;r++)for(let k=0;k<7;k++){const x=30+k*68,y=40+r*72;for(let i=0;i<4;i++){g.beginPath();g.moveTo(x+i*11,y);g.lineTo(x+i*11,y+46);g.stroke()}if(k%3!==2){g.beginPath();g.moveTo(x-6,y+40);g.lineTo(x+42,y+6);g.stroke()}}})}
function labelTex(t,c='#f3ede0',bg='rgba(16,13,12,.86)'){return canvasTex(512,128,(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.strokeStyle='#e2c07a';g.lineWidth=4;g.strokeRect(6,6,W-12,H-12);g.fillStyle=c;g.font='400 58px Marcellus, serif';g.textAlign='center';g.fillText(t,W/2,84)})}
function flagTex(col,txt){return canvasTex(512,320,(g,W,H)=>{g.fillStyle=col;g.fillRect(0,0,W,H);g.fillStyle='rgba(255,255,255,.9)';g.font='800 150px "Shippori Mincho B1", serif';g.textAlign='center';g.fillText(txt,W/2,215)})}

/* ---------- animação: laços que fazem sentido ---------- */
const NPC=[];
const lastT=ks=>ks[ks.length-1][0];
const nearY=(fy,ly)=>fy+360*Math.round((ly-fy)/360);
const endOf=ks=>{const K=prep(ks);return K[K.length-1]};
const GENBOW=[[0,X(STAND)],[.6,{}],[1.3,{l:24,cl:10,r:[-.04,.95,0]}],[2.1,{}],[2.8,{l:0,cl:0,r:[0,.97,0]}],[3.2,{}]];
/* volta para a marca em passos curtos (pé da frente, depois o de trás), sem deslizar */
function stepsTo(P,fx,fz,tx,tz,y,t0){const ox=fx-tx,oz=fz-tz,d=Math.hypot(ox,oz),ks=[];if(d<.05)return{ks,t:t0};
 const n=Math.max(1,Math.ceil(d/.3)),mx=-ox/d,mz=-oz/d,lead=((P.fr[0]-P.fl[0])*mx+(P.fr[1]-P.fl[1])*mz)>=0?'fr':'fl',tr=lead==='fr'?'fl':'fr';
 const F=(f,a,b,l=0)=>[P[f][0]+a,P[f][1]+b,P[f][2],l];let t=t0;
 for(let i=1;i<=n;i++){const u0=1-(i-1)/n,u1=1-i/n,a0=tx+ox*u0,b0=tz+oz*u0,a1=tx+ox*u1,b1=tz+oz*u1;
  ks.push([t+.16,{y,r:[P.r[0]+a0*.6+a1*.4,P.r[1]+.012,P.r[2]+b0*.6+b1*.4],[lead]:F(lead,(a0+a1)/2,(b0+b1)/2,.05),[tr]:F(tr,a0,b0)}]);
  ks.push([t+.3,{y,r:[P.r[0]+a0*.35+a1*.65,P.r[1],P.r[2]+b0*.35+b1*.65],[lead]:F(lead,a1,b1),[tr]:F(tr,a0,b0)}]);
  ks.push([t+.5,{y,r:[P.r[0]+a1,P.r[1],P.r[2]+b1],[lead]:F(lead,a1,b1),[tr]:F(tr,a1,b1)}]);t+=.5}
 return{ks,t}}
function backSteps(P,ox,oz,y,t0,rd){if(rd&&ox>rd*.45){const a=stepsTo(P,ox,oz,ox*.5,oz+.85,y,t0),b=stepsTo(P,ox*.5,oz+.85,0,0,y,a.t);return{ks:a.ks.concat(b.ks),t:b.t}}return stepsTo(P,ox,oz,0,0,y,t0)}
/* duelo de treino completo: guarda, técnica, zanshin, quem caiu levanta, os dois voltam à marca, saúdam e recomeçam */
function duel(T,look,o={}){const G=o.g||1.2,H0=T.hero[0][1],R0=T.rival[0][1],sh=ks=>ks.slice(1).map(([t,k])=>[t+G,k]);
 const h=[[0,X(H0)],[G,{}],...sh(T.hero)],r=[[0,X(R0)],[G,{}],...sh(T.rival)];
 let t=G+Math.max(lastT(T.hero),lastT(T.rival))+(o.zan||.6);h.push([t,{}]);r.push([t,{}]);
 const side=(ks,P0)=>{const E=endOf(ks),y=nearY(P0.y||0,E.y||0),ox=E.r[0]-P0.r[0],oz=E.r[2]-P0.r[2],up=E.r[1]<P0.r[1]-.12?1.2:.7;return{y,ox,oz,up,st:X(at(P0,ox,oz),{y,st:undefined,hit:undefined})}};
 const hs=side(h,H0),rs=side(r,R0);h.push([t+hs.up,hs.st]);r.push([t+rs.up,rs.st]);
 const rd=T.rd||2.1,hb=backSteps(H0,hs.ox,hs.oz,hs.y,t+hs.up,rd),rb=backSteps(R0,rs.ox,rs.oz,rs.y,t+rs.up,rd);h.push(...hb.ks);r.push(...rb.ks);
 t=Math.max(hb.t,rb.t)+.4;h.push([t,{}]);r.push([t,{}]);
 if(o.bow!==false){const bw=BOW[o.bow||look]||GENBOW,add=(ks,y)=>{ks.push([t+.8,X(bw[0][1],{y})]);bw.slice(1).forEach(([bt,k])=>ks.push([t+.8+bt,k]))};add(h,hs.y);add(r,rs.y);t+=.8+lastT(bw)}
 h.push([t+.8,X(H0,{y:hs.y,st:undefined})],[t+1.5,{}]);r.push([t+.8,X(R0,{y:rs.y})],[t+1.5,{}]);
 return[prep(h),prep(r)]}
/* treino solo: repete, respira e volta suave para a guarda */
function soloK(ks,o={}){const F=ks[0][1];let ly=null;ks.forEach(k=>{if(k[1].y!=null)ly=k[1].y});const y=ly==null?(F.y||0):nearY(F.y||0,ly),tl=lastT(ks);
 return prep(ks.concat([[tl+(o.hold||.5),{}],[tl+(o.hold||.5)+1,X(F,{st:undefined,hit:undefined,y})],[tl+(o.hold||.5)+(o.rest||1.8),{}]]))}
/* caminhada: o pé de apoio fica parado no chão enquanto o grupo anda na mesma velocidade */
function walkK(o={}){const T=o.T||1.1,S=o.S||.6,L=o.lift||.11,N=8,ks=[],arm=o.arm==null?.15:o.arm;
 for(let i=0;i<=N;i++){const p=i/N,s=Math.sin(TAU*p),c=Math.cos(TAU*p),c2=Math.cos(2*TAU*p);
  const ft=(ph,sd)=>{ph=((ph%1)+1)%1;let x,l=0;if(ph<.5)x=S/2-S*ph/.5;else{const u=(ph-.5)/.5;x=-S/2+S*u*u*(3-2*u);l=L*Math.sin(PI*u)}return[x,sd*.1,sd*4,l]};
  const hx=-arm*c;
  ks.push([p*T,{ease:'lin',r:[0,(o.py||.94)-.018*c2,.022*s],y:3*s,tw:-7*s,l:o.lean==null?3:o.lean,cl:0,rl:0,fr:ft(p,1),fl:ft(p+.5,-1),
   h:o.carry||[.02+hx,.9,.24],d:o.cd||[0,-80],lh:[.02-hx,.9,-.24],sw:'hand',lk:[3,1.5,0]}])}
 const K=prep(ks);K.v=S/(T/2);return K}
/* trajeto fechado (cantos arredondados) percorrido por distância */
function rrect(cx,cz,hx,hz,rc){const a=hx-rc,b=hz-rc,P=[],arc=(x0,z0,a0,a1)=>{for(let i=0;i<=8;i++){const t=a0+(a1-a0)*i/8;P.push([x0+Math.cos(t)*rc,z0+Math.sin(t)*rc])}};
 P.push([cx-hx,cz+b]);arc(cx-a,cz-b,PI,PI*1.5);arc(cx+a,cz-b,PI*1.5,TAU);arc(cx+a,cz+b,0,PI/2);arc(cx-a,cz+b,PI/2,PI);
 const S=[0];for(let i=1;i<=P.length;i++){const p=P[i-1],q=P[i%P.length];S.push(S[i-1]+Math.hypot(q[0]-p[0],q[1]-p[1]))}const L=S[P.length];
 return{L,at(s,o){s=((s%L)+L)%L;let i=0;while(S[i+1]<s)i++;const p=P[i],q=P[(i+1)%P.length],u=(s-S[i])/(S[i+1]-S[i]||1);o.x=p[0]+(q[0]-p[0])*u;o.z=p[1]+(q[1]-p[1])*u;o.a=Math.atan2(-(q[1]-p[1]),q[0]-p[0]);return o}}}
const PO={x:0,z:0,a:0};
const angTo=(a,b,k)=>{let d=((b-a+PI)%TAU+TAU)%TAU-PI;return a+d*k};

/* um aluno: boneco do site com o uniforme da escola */
function rig(par,look,pr,x,z,ry,K,o={}){const R=makeRig(look,worldSet(o.ms||look,o.alt),false,PRESET[pr]||PRESET.nada,o.opt||{});R.g.position.set(x,o.y||0,z);R.g.rotation.y=ry||0;par.add(R.g);if(K)NPC.push({R,K,o:o.off!=null?o.off:rnd()*4});return R}
const FEM={fem:1,hair:'long',beard:0,mous:0};
/* par que duela de frente, separados por rd ao longo do x local */
function pair(par,T,look,x,z,ry,o={}){const g=group(par,[x,0,z],ry||0),rd=T.rd||2.1,[KH,KR]=duel(T,o.bow||look,o);const off=rnd()*3;
 const a=rig(g,look,T.hw||o.hw||look,-rd/2,0,0,KH,{off,ms:o.ms,opt:o.optA}),b=rig(g,look,T.rw&&!PRESET[look]?T.rw:(o.rw||T.hw||o.hw||look),rd/2,0,PI,KR,{off,ms:o.ms,alt:1,opt:o.optB||FEM});return{g,a,b}}

/* ---------- textos: só filosofia e cultura; o mangá explica o resto ---------- */
const mgAct=sc=>({top:1,l:'Seguir este caminho',s:'Abrir o mangá: '+sc.name+' · treino, técnicas e duelos',k:sc.kana,c:sc.color,f:()=>EL.openManga(sc.id)});
function schoolInfo(sc,o={}){return{t:sc.name,sub:sc.sub,cat:o.cat||'Escola de lâmina',theme:sc.id,kana:sc.kana,
 body:`<p class="lema"><b>${sc.lema[0]}</b><span>${sc.lema[1]}</span></p><p>${sc.philosophy}</p><h3>Costumes</h3><ul class="cos">${sc.behavior.map(b=>`<li>${b}</li>`).join('')}</ul>`,acts:[mgAct(o.manga?SC(o.manga):sc)]}}
function stationInfo(sc,name,txt,place,back){const tr=sc.training.find(t=>t[0]===name);return{t:name,sub:place,cat:sc.name,theme:sc.id,kana:sc.kana,
 body:`<p>${txt}</p>${tr?`<p class="tr"><b>No treino.</b> ${tr[1]}</p>`:''}`,acts:[{l:'Voltar a '+(back?back[1]:sc.name),f:()=>selectHot(back?back[0]:(sc.kind?'arte-':'esc-')+sc.id)}]}}

/* ================= A VIA MARCIAL ================= */
EL.def('laminas',{title:'Via Marcial',parent:'academia',kana:'武の道',sub:'A ala de combate da Academia Amaranto',desc:'Cinco escolas de espada a oeste, as artes de corpo e o quartel a leste, e a Forja no fim da rua. Clique numa escola para conhecer o seu caminho.',lore:'via-marcial',seed:131,
build(w){const s=w.scene;NPC.length=0;s.fog=new THREE.Fog('#c9b8a6',100,340);w.min=4;w.max=160;w.home={p:[0,46,40],t:[0,0,-44]};w.polar=[.2,PI*.47];w.bloom=.55;w.bound=[0,-52,82];
 const rigS=skyRig(w,{R:600,shadow:90,D:200});groundDisc(s,250,'#8b8170','#6f7a5a',{f:.3});backdrop(s,210,{n:40,h0:30,h1:70});forestRing(s,128,180,170,['#3f5a3a','#4a6b40','#5a7a48']);
 const win=winMat('#e6dccb','#ffcf8a',1.5);w.win.push(win);const dark=M('#2a2622'),wood=M('#6b4a32'),stoneM=M('#bdb3a2');
 const camOff=(g,c,t)=>{g.updateMatrixWorld(true);const a=g.localToWorld(V(...c)),b=g.localToWorld(V(...t));return[a.x-b.x,a.y-b.y,a.z-b.z]};
 const station=(g,id,sc,name,txt,place,p,c,back)=>hot(w,{id,name,near:30,at:anchor(g,...p),cam:camOff(g,c,p),info:stationInfo(sc,name,txt,place,back)});
 w.flags=[];const fx={lamps:[],ripples:[],fires:[],screens:[]};

 /* ---------- a rua ---------- */
 const road=M('#bbb3a6');const tx=stoneTex();rep(tx,2,34);const roadM=new THREE.MeshStandardMaterial({map:tx,color:'#bbb3a6',roughness:.8});
 s.add(mesh(new THREE.PlaneGeometry(9.2,128).rotateX(-PI/2),roadM,[0,.03,-46],false));
 [-1,1].forEach(sd=>s.add(mesh(new THREE.BoxGeometry(2.4,.2,128),M('#a39a8c'),[sd*5.8,.1,-46],false)));
 // portal de entrada
 const gate=group(s,[0,0,16]);[-6.5,6.5].forEach(x=>gate.add(mesh(new THREE.BoxGeometry(1.2,9,1.2),dark,[x,4.5,0])));gate.add(mesh(new THREE.BoxGeometry(15.5,1,1.4),dark,[0,9.3,0]));gate.add(mesh(new THREE.BoxGeometry(17,.5,1.8),M('#8a2a2a'),[0,10,0]));
 const sg=mesh(new THREE.PlaneGeometry(9,2.25),TXM(signTex('Via Marcial','武の道'),{roughness:.7}),[0,7.6,.72],false);gate.add(sg);const sg2=mesh(new THREE.PlaneGeometry(9,2.25),TXM(signTex('A arma acompanha o Grau','武は位と共に',null,62),{roughness:.7}),[0,7.6,-.72],false);sg2.rotation.y=PI;gate.add(sg2);
 /* ---------- atrás do portal: a Academia Amaranto, na mesma posição em que a rua sai do campus ---------- */
 {const A=group(s,[0,0,0]);const wh=M('#f7f4ef'),pk=std('#e05a8a',{flatShading:true}),gr=M('#6fae55'),pv=std('#1c2c52',{metalness:.5,roughness:.22}),pvP=std('#a8406e',{metalness:.45,roughness:.28});
  const pv0=M('#e3dccb'),gw=winMat('#e8fff8','#7fe8d0',1.4);w.win.push(gw);const gl=std('#a9cfdf',{metalness:.45,roughness:.1,emissive:'#ffe0b8',emissiveIntensity:0});gl.userData.k=1.1;w.win.push(gl);
  {const gd=mesh(new THREE.CircleGeometry(80,64).rotateX(-PI/2),M('#86b862'),[-18,.02,62],false);A.add(gd)}
  // o caminho continua do portal até o campus
  A.add(mesh(new THREE.PlaneGeometry(6,44).rotateX(-PI/2),pv0,[0,.04,40],false));[-1,1].forEach(sd=>A.add(mesh(new THREE.PlaneGeometry(.2,44).rotateX(-PI/2),gw,[sd*3.1,.05,40],false)));
  const AM=[];for(let z=24;z<62;z+=6.5)[-1,1].forEach(sd=>AM.push([sd*6.5,z]));
  A.add(inst(new THREE.CylinderGeometry(.22,.34,3.6,7),M('#6b4a3a'),AM.length,(m,i)=>{m.position.set(AM[i][0],1.8,AM[i][1])}));
  A.add(inst(new THREE.IcosahedronGeometry(1,1),std('#ffffff',{flatShading:true}),AM.length*2,(m,i)=>{const t=AM[i>>1];m.position.set(t[0]+(i%2?.6:-.4),4.2+(i%2)*.8,t[1]);m.scale.setScalar(i%2?1.4:1.9);return['#e05a8a','#ff8fb6','#e8789e'][i%3]}));
  // bloco em terraço (silhueta do bloco principal) e a Torre do Amaranto
  const B=group(A,[-19,0,57],PI/4);let y=0;for(let f=0;f<3;f++){const L=34-f*2,D=9-f*2.2,zc=-f*1.1;B.add(mesh(new THREE.BoxGeometry(L,3.25,D),gl,[0,y+1.62,zc]));B.add(mesh(new THREE.BoxGeometry(L+.8,.35,D+.8),wh,[0,y+3.42,zc]));y+=3.6}
  B.add(mesh(new THREE.BoxGeometry(29,.3,3.8),gr,[0,y+.15,-2.2]));
  const T=group(A,[-19.8,0,55.6]);T.add(mesh(new THREE.CylinderGeometry(2,2.9,36,18),wh,[0,18,0]));for(let k=0;k<7;k++){const r=new THREE.Mesh(new THREE.TorusGeometry(2.3,.14,6,32),glowM('#ff7fb0',1.6));r.rotation.x=PI/2;r.position.y=13+k*3.2;T.add(r)}
  const cr=group(T,[0,36,0]);cr.add(mesh(new THREE.CylinderGeometry(2.6,2,1.2,18),wh,[0,0,0]));for(let k=0;k<9;k++){const a=k/9*TAU,p=group(cr,[Math.cos(a)*2.4,.4,Math.sin(a)*2.4]);p.rotation.y=-a;const pe=mesh(new THREE.SphereGeometry(1,14,8),pvP,[1.9,0,0]);pe.scale.set(2.2,.12,1.05);pe.rotation.z=.55;p.add(pe)}
  const ring=new THREE.Mesh(new THREE.TorusGeometry(6.2,.28,8,64),glowM('#ff6fae',2.4));ring.position.y=38.5;T.add(ring);w.acRing=ring;
  // cúpula da Grande Biblioteca e a Amaranteira do pátio
  const L=group(A,[-45,0,30]);L.add(mesh(new THREE.CylinderGeometry(21,22,8,48),M('#d9d0be'),[0,4,0]));L.add(mesh(new THREE.SphereGeometry(20.6,48,18,0,TAU,0,PI/2),new THREE.MeshStandardMaterial({color:'#d6f2ff',transparent:true,opacity:.3,metalness:.4,roughness:.05,depthWrite:false}),[0,8,0],false));
  L.add(mesh(new THREE.CylinderGeometry(1.8,3.4,30,12),M('#6b4a3a'),[0,15,0]),mesh(new THREE.IcosahedronGeometry(7,1),std('#4f9b4d',{flatShading:true}),[0,31,0]));
  const P=group(A,[1.4,0,61]);P.add(mesh(new THREE.CircleGeometry(17,48).rotateX(-PI/2),pv0,[0,.05,0],false),mesh(new THREE.CylinderGeometry(.8,1.4,8,8),M('#6b4a3a'),[0,4,0]),mesh(new THREE.IcosahedronGeometry(4.5,1),pk,[0,9,0]),mesh(new THREE.IcosahedronGeometry(3,1),pk,[3,8,1]),mesh(new THREE.IcosahedronGeometry(3.2,1),pk,[-3,8.5,-1]));
  // árvores solares na entrada
  [[-9,26],[9,26],[-9,40],[9,40]].forEach(([x,z])=>{const t=group(A,[x,0,z]);t.add(mesh(new THREE.CylinderGeometry(.22,.38,6.4,8),wh,[0,3.2,0]));for(let k=0;k<3;k++){const a=k*TAU/3;const c=mesh(new THREE.CylinderGeometry(1.9,1.9,.12,6),pv,[Math.cos(a)*1.3,6+k*.7,Math.sin(a)*1.3],false);c.rotation.set(Math.sin(a)*.25,0,-Math.cos(a)*.25);t.add(c)}});
  pick(w,A,'go-academia');door(w,'academia',anchor(gate,0,13,0),{name:'Academia Amaranto',verb:'Voltar à',cam:[14,10,-26]})}
 // postes e árvores só nos becos entre os lotes: a frente de cada portão fica livre
 const ZW=[-4,-27,-50,-73,-96],AW=[7.5,-15.5,-38.5,-61.5,-84.5,-107.5],AE=[10,-24,-61,-108],GE=[-8,-42,-84];
 const lampL=[];for(let z=10;z>-110;z-=11.5){if(!ZW.some(g=>Math.abs(g-z)<3.6))lampL.push([-5.6,z]);if(!GE.some(g=>Math.abs(g-z)<3.6))lampL.push([5.6,z])}w.win.push(lampPosts(s,lampL));
 const tree=(x,z,c)=>{const t=group(s,[x,0,z]);t.add(mesh(new THREE.CylinderGeometry(.2,.28,3.4,7),wood,[0,1.7,0]));t.add(mesh(new THREE.SphereGeometry(1.6,12,9),M(c),[0,4.1,0]))};
 AW.forEach(z=>[-9.6,-20,-31].forEach(x=>tree(x,z,any(['#e8a0b4','#d98aa0']))));AE.forEach(z=>[9.6,22,34].forEach(x=>tree(x,z,any(['#7a9a5a','#e8a0b4']))));
 // bandeirolas só no portal e na praça da Forja, altas, sem tapar a vista
 const flagG=new THREE.ConeGeometry(.28,.6,3);flagG.rotateX(PI);const fl=[],cols=EL.SCHOOLS.concat(EL.ARTS).map(s=>s.color);
 [12,-106].forEach(z=>{for(let i=0;i<14;i++)fl.push([-5.6+i*11.2/13,7-Math.sin(i/13*PI)*.9,z,cols[i%7]]);s.add(tube([[-5.6,7.3,z],[0,6.2,z],[5.6,7.3,z]],.02,dark,16))});
 const fi=inst(flagG,M('#ffffff',{side:THREE.DoubleSide}),fl.length,(m,i)=>{m.position.set(fl[i][0],fl[i][1],fl[i][2]);m.rotation.y=rr(-.3,.3);m.scale.set(1,1,.2)});fl.forEach((f,i)=>fi.setColorAt(i,C(f[3])));fi.instanceColor.needsUpdate=true;s.add(fi);
 [12,-106].forEach(z=>[-5.6,5.6].forEach(x=>s.add(mesh(new THREE.CylinderGeometry(.08,.1,7.4,6),dark,[x,3.7,z]))));

 /* ---------- os lotes das escolas (oeste) ---------- */
 const W=21,D=30;
 const lot=(sc,k)=>{const g=group(s,[-7.4,0,ZW[k]],PI/2);return g};
 const nobori=(g,sc,x,z)=>{const p=group(g,[x,0,z]);p.add(mesh(new THREE.CylinderGeometry(.1,.12,7.4,8),M('#3a2a1a'),[0,3.7,0]));const nb=mesh(new THREE.PlaneGeometry(1.5,4.5),new THREE.MeshStandardMaterial({map:noboriTex(sc),side:THREE.DoubleSide,roughness:.85}),[.85,4.6,0],false);p.add(nb);w.flags.push(nb)};
 const BUILD={
  /* Shiokaze: dojo de madeira sobre plataforma, jardim de areia rastelada, poça de maré e rolos de tatami */
  shiokaze(g,sc){const plaster=M('#efe9dc'),tile=M('#2f3138'),dw=M('#3a2a1e');
   g.add(mesh(new THREE.PlaneGeometry(W,D).rotateX(-PI/2),TXM(rakeTex()),[0,.035,-D/2],false));
   ring(W,D,2.3).forEach(([a,b])=>{wallSeg(g,a,b,1.7,.36,plaster);wallSeg(g,a,b,.18,.62,tile,1.7)});
   // portão com telhado (yakuimon)
   [-2.25,2.25].forEach(x=>bx(g,.4,3.4,.4,dw,x,1.7,0));bx(g,5.2,.3,.5,dw,0,3.2,0);const gr=mesh(gableGeo(2.8,1,5.9),tile,[0,3.35,0]);g.add(gr);
   // caminho de pedras
   for(let z=-1.2;z>-19;z-=1.15)decal(g,new THREE.CircleGeometry(.42,10),M('#9d978c'),((z*7|0)%2)*.25,.05,z);
   // dojo
   const dj=group(g,[0,0,-25]);bx(dj,17.5,.9,8.6,M('#5a4232'),0,.45,0);bx(dj,15.4,3.2,6.6,TXM(shojiTex()),0,2.5,-.2);bx(dj,17.5,.2,2.2,M('#7a5a3e'),0,.95,4.9);
   for(let x=-8;x<=8;x+=2.67)cy(dj,.16,.16,3.6,dw,x,2.8,5.8,8);[0,1,2].forEach(i=>bx(dj,3,.28,.6,M('#6b4a32'),0,.14+i*.28,6.6-i*.5));
   const rf=mesh(gableGeo(12.4,4.4,20.4),tile,[0,4.1,-.2]);rf.rotation.y=PI/2;dj.add(rf);bx(dj,20.6,.45,.45,tile,0,8.55,-.2);bx(dj,20.8,.25,1.2,tile,0,4.15,5.9);bx(dj,20.8,.25,1.2,tile,0,4.15,-6.3);
   const pl=mesh(new THREE.PlaneGeometry(3.6,.9),TXM(signTex('潮風流','SHIOKAZE-RYŪ','#e2c07a',96,'#1d1a16')),[0,3.7,5.92],false);dj.add(pl);
   // lanternas de pedra e pinheiros
   [[-3.5,-2.2],[3.5,-2.2]].forEach(([x,z])=>{const t=group(g,[x,0,z]);cy(t,.32,.4,.3,stoneM,0,.15,0,6);cy(t,.1,.12,.8,stoneM,0,.7,0,6);bx(t,.5,.4,.5,M('#d8cfbf'),0,1.3,0);cy(t,0,.48,.32,stoneM,0,1.66,0,6)});
   [[-8.6,-17],[8.4,-17.6],[-8.8,-3]].forEach(([x,z],i)=>{const t=group(g,[x,0,z]);cy(t,.14,.2,1.8,M('#5a3e2a'),0,.9,0,7);[[0,2,0,1.1],[.5,2.6,.2,.8],[-.3,3.1,-.1,.6]].forEach(([a,b,c,r])=>sp(t,r,M('#2f4f34'),a,b,c,[1.4,.42,1.1],9))});
   // área de duelo
   decal(g,new THREE.CircleGeometry(3.5,40),M('#d7cdb6'),0,.045,-10);decal(g,new THREE.RingGeometry(3.4,3.55,48),M('#8a2a2a'),0,.05,-10);
   pair(g,TECH[TECHS.shiokaze[0]],'shiokaze',0,-10,0);
   // espelho de maré
   const pool=group(g,[6.4,0,-6.6]);decal(pool,new THREE.CircleGeometry(2.4,32),waterMat('#2d6f8f'),0,.07,0);for(let k=0;k<11;k++){const a=k/11*TAU;pool.add(mesh(new THREE.DodecahedronGeometry(rr(.3,.5)),M('#6f6a62',{flatShading:true}),[Math.cos(a)*2.65,.18,Math.sin(a)*2.65]))}
   [-1,1].forEach(sd=>{rig(pool,'shiokaze','shiokaze',sd*.72,0,sd<0?0:PI,prep([[0,X(CHU,{r:[0,.86,0]})],[3,{r:[0,.855,0],l:6}],[6,X(CHU,{r:[0,.86,0]})]]),{y:-.18,alt:sd>0?1:0,opt:sd>0?FEM:{}});
    const rp=decal(pool,new THREE.RingGeometry(.2,.26,28),new THREE.MeshBasicMaterial({color:'#e8f6ff',transparent:true,opacity:0,depthWrite:false}),sd*.72,.085,0);fx.ripples.push({m:rp,o:sd>0?3.1:0})});
   station(g,'shio-mare',sc,'Espelho de maré','Uma poça rasa no canto do jardim. Dois alunos ficam parados dentro dela, frente a frente, com a lâmina em guarda média. Ninguém ataca. O exercício é não mexer a água.','A poça de maré',[6.4,1.6,-6.6],[9.5,3.6,-1.6]);
   // tameshigiri
   const tg=group(g,[-6.4,0,-7.4]);[[1.15,0],[1.15,1.3],[1.15,-1.3]].forEach(([x,z])=>{cy(tg,.05,.07,.9,M('#4a3426'),x,.45,z,6);cy(tg,.11,.11,.95,M('#c9b27a'),x,1.35,z,10);cy(tg,.112,.112,.05,M('#7a8a4a'),x,1.35,z,10)});
   rig(tg,'shiokaze','shiokaze',0,0,0,soloK(DRILL.shiokaze.k),{opt:{hair:'neat'}});
   station(g,'shio-tame',sc,'Tameshigiri','Rolos de tatami molhado presos em estacas de madeira. Cada rolo aguenta um corte; o mestre lê o ângulo do corte no que sobra em pé.','Estacas de corte',[-5.3,1.6,-7.4],[-2.4,3.8,-2.6]);
   // iai em seiza, no engawa
   rig(g,'shiokaze','shiokaze',-4,-19.9,-PI/2,prep([[0,{r:[-.08,.62,0],y:0,l:6,cl:2,fl:[-.42,-.12,-15],fr:[.3,.1,0],h:'saya',lh:'saya',sw:'saya',lk:[2,1.1,0]}],[2.4,{}],[2.7,{ease:'snap',h:[.44,1.02,.3],d:[372,-4],sw:'hand',tw:24,hit:'tip'}],[3.6,{}],[4.4,{h:'saya',sw:'saya',tw:0}],[6,{}]]),{y:1.05,alt:1});
   station(g,'shio-iai',sc,'Iai em seiza','Na varanda do dojo, um aluno saca e embainha ajoelhado, de olhos quase fechados. O som da bainha é a nota do exercício.','A varanda do dojo',[-4,2.2,-19.9],[-1.4,3.6,-15.2])},
  /* Salle: jardim francês, pista de madeira com placar luminoso, muro de estocadas e a sala neoclássica */
  salle(g,sc){const cream=M('#e8dfcc'),iron=M('#1f1f24');
   g.add(mesh(new THREE.PlaneGeometry(W,D).rotateX(-PI/2),M('#d9d0bd'),[0,.035,-D/2],false));
   const sg=ring(W,D,2.6);along(g,sg,3.5,new THREE.BoxGeometry(.5,1.5,.5).translate(0,.75,0),cream);along(g,sg,.22,new THREE.BoxGeometry(.04,1.3,.04).translate(0,.65,0),iron);sg.forEach(([a,b])=>{wallSeg(g,a,b,.06,.06,iron,1.22);wallSeg(g,a,b,.3,.4,cream)});
   [-2.6,2.6].forEach(x=>{bx(g,.8,3.2,.8,cream,x,1.6,0);sp(g,.32,cream,x,3.55,0)});g.add(tube([[-2.6,3.1,0],[0,4.4,0],[2.6,3.1,0]],.05,iron,24));
   // parterres de buxo
   [-1,1].forEach(sd=>{const p=group(g,[sd*6.2,0,-4.6]);const hb=M('#3f6a3a');[[0,1.9,4.2,.3],[0,-1.9,4.2,.3],[2.1,0,.3,4],[-2.1,0,.3,4]].forEach(([x,z,a,b])=>bx(p,a,.5,b,hb,x,.25,z));[[0,0,.3,3.6,.7],[0,0,.3,3.6,-.7]].forEach(([x,z,a,b,r])=>bx(p,a,.4,b,hb,x,.2,z,{ry:r}));sp(p,.45,M('#4a7a42'),0,.6,0,[1,1.2,1])});
   const ft=group(g,[0,0,-3.6]);cy(ft,1.3,1.4,.5,cream,0,.25,0,24);decal(ft,new THREE.CircleGeometry(1.15,24),waterMat('#3d7f9a'),0,.48,0);cy(ft,.12,.16,1.2,cream,0,.8,0,10);sp(ft,.3,cream,0,1.5,0,[1,.5,1]);
   // a pista
   decal(g,new THREE.PlaneGeometry(14,1.6),TXM(pisteTex()),0,.05,-11);
   const P=pair(g,TECH[TECHS.salle[0]],'salle',0,-11,0,{optA:{fem:0,hair:'neat'},optB:FEM});
   const sb=group(g,[7.6,0,-12.3]);cy(sb,.05,.05,1.6,iron,0,.8,0,8);bx(sb,.7,.32,.22,M('#22242a'),0,1.65,0);const lr=glowM('#ff3040',0),lg=glowM('#30ff70',0);bx(sb,.26,.2,.05,lr,-.17,1.65,.12,{sh:false});bx(sb,.26,.2,.05,lg,.17,1.65,.12,{sh:false});fx.lamps.push({R:P.a,lr,lg});
   station(g,'salle-pista',sc,'A pista','Catorze metros de madeira entre dois alunos de branco. Quando a ponta toca, a lâmpada do placar acende e o árbitro diz quem tinha a prioridade.','A pista e o placar',[7.6,2.2,-12.3],[3.4,3.6,-5.4]);
   // o muro
   const mu=group(g,[-7.2,0,-17.2]);bx(mu,.25,2.4,1.6,M('#d8cbb0'),1.95,1.2,0);decal(mu,new THREE.CircleGeometry(.36,24),M('#a8323e'),1.81,1.45,0).rotation.set(0,-PI/2,0);
   rig(mu,'salle','salle',0,0,0,soloK(DRILL.salle.k),{opt:{fem:0,hair:'neat'}});
   station(g,'salle-muro',sc,'O muro','Um alvo de couro preso na parede do jardim. O aluno estoca em séries; só contam as que entram no centro.','O muro de estocadas',[-6.2,1.6,-17.2],[-3.4,3.6,-12.6]);
   // a saudação, perto do banco das máscaras
   const sa=group(g,[7,0,-17.6]);bx(sa,2.6,.45,.6,M('#6b4a32'),.4,.32,-1.3);[-.4,.3,1].forEach(x=>sp(sa,.17,M('#3a3a42'),x,.72,-1.3,[.8,1,1.1]));
   rig(sa,'salle','salle',0,0,PI,soloK(BOW.salle,{hold:.8,rest:2.2}),{alt:1,opt:FEM});
   station(g,'salle-sau',sc,'A saudação','Antes e depois de qualquer assalto, lâmina ao rosto, depois para baixo. Quem esquece a saudação não entra na pista.','O banco das máscaras',[7,1.6,-17.6],[4.2,3.6,-13]);
   // a sala de armas
   const hl=group(g,[0,0,-25.4]);bx(hl,17,7.6,8.4,cream,0,3.8,-.4);bx(hl,17.6,.9,9,M('#d4cab6'),0,8,-.4);const pd=mesh(gableGeo(17.4,2.6,1),M('#d4cab6'),[0,8.45,4.2]);hl.add(pd);
   bx(hl,14,.36,2.6,stoneM,0,.18,4.6);bx(hl,14,.36,1.8,stoneM,0,.54,4.4);for(let x=-6;x<=6;x+=2.4)cy(hl,.32,.36,6.9,M('#f1ebdf'),x,4.2,4.6,14);
   for(let k=-1;k<=1;k++){bx(hl,2,4,.2,win,k*4.4,3.4,3.86,{sh:false});cy(hl,1,1,.2,win,k*4.4,5.4,3.86,16,{rx:PI/2,sh:false})}
   const fr=mesh(new THREE.PlaneGeometry(9,1),TXM(signTex("SALLE D'ARMES",'サル・エリシオス','#a8323e',80,'#e8dfcc','#3a2a22')),[0,7.4,3.86],false);hl.add(fr)},
  /* Destreza: pátio de lajotas, o Círculo pintado, a fonte de azulejos e as pranchas de anatomia */
  destreza(g,sc){const ochre=M('#e3cfa4'),terra=M('#b5603a');
   g.add(mesh(new THREE.PlaneGeometry(W,D).rotateX(-PI/2),TXM(rep(tileTex(),10,14)),[0,.035,-D/2],false));
   ring(W,D,2.4).forEach(([a,b])=>{wallSeg(g,a,b,2.2,.4,ochre);wallSeg(g,a,b,.2,.62,terra,2.2)});
   [-2.4,2.4].forEach(x=>bx(g,.9,3.8,.9,ochre,x,1.9,0));const ar=mesh(new THREE.TorusGeometry(2.4,.35,8,20,PI),ochre,[0,3.8,0]);g.add(ar);bx(g,5.6,.3,1.1,terra,0,6.3,0);
   // o Círculo
   const lm=M('#5a3a20'),C0=[0,-10];decal(g,new THREE.CircleGeometry(4.1,48),M('#ead7ab'),0,.045,-10);decal(g,new THREE.RingGeometry(3.85,4,64),lm,0,.05,-10);
   [[0,180],[45,225],[90,270],[135,315],[45,135],[135,225],[225,315],[315,405]].forEach(([a,b2])=>{const p1=[Math.cos(a*D2R)*3.92,.06,-10+Math.sin(a*D2R)*3.92],p2=[Math.cos(b2*D2R)*3.92,.06,-10+Math.sin(b2*D2R)*3.92];g.add(tube([p1,p2],.03,lm,2))});
   pair(g,TECH[TECHS.destreza[0]],'destreza',0,-10,0,{optB:{hair:'messy'}});
   // círculo pequeno: o aluno caminha as linhas
   const c2=group(g,[-6.6,0,-15.5]);decal(c2,new THREE.RingGeometry(1.05,1.14,40),lm,0,.05,0);[[0,180],[90,270]].forEach(([a,b2])=>c2.add(tube([[Math.cos(a*D2R)*1.1,.06,Math.sin(a*D2R)*1.1],[Math.cos(b2*D2R)*1.1,.06,Math.sin(b2*D2R)*1.1]],.02,lm,2)));
   rig(c2,'destreza','destreza',0,0,0,circleLoop(),{alt:1,opt:{hair:'messy'}});
   station(g,'des-circ',sc,'O círculo pintado','Um círculo menor no canto do pátio, com as cordas e o quadrado inscrito. O aluno caminha as linhas devagar, sempre com a ponta voltada para o centro.','O círculo de estudo',[-6.6,1.6,-15.5],[-3.6,3.8,-11.2]);
   // fonte de azulejos
   const fo=group(g,[6.8,0,-4.8]);cy(fo,1.5,1.6,.6,TXM(rep(azulTex(),6,1)),0,.3,0,8);decal(fo,new THREE.CircleGeometry(1.35,8),waterMat('#3d7f9a'),0,.56,0);cy(fo,.14,.2,1.3,ochre,0,.9,0,8);cy(fo,.55,.2,.25,ochre,0,1.6,0,8);
   // laranjeiras em vasos
   [[-9,-4],[-9,-22],[9,-22],[9,-11]].forEach(([x,z])=>{const t=group(g,[x,0,z]);cy(t,.45,.35,.7,terra,0,.35,0,10);cy(t,.08,.1,1.2,M('#5a3e2a'),0,1.2,0,6);sp(t,.95,M('#3f6a32'),0,2.2,0);t.add(inst(new THREE.SphereGeometry(.09,6,5),M('#ff9a2a'),14,m=>{const a=rnd()*TAU,e=rr(-.4,.8);m.position.set(Math.cos(a)*Math.cos(e)*.92,2.2+Math.sin(e)*.92,Math.sin(a)*Math.cos(e)*.92)}))});
   // pranchas de anatomia e mesa dos tratados
   const an=group(g,[6.6,0,-15.6]);[-1,1].forEach(x=>cy(an,.04,.05,2.4,M('#4a3020'),x*1.1,1.2,-.1,6));const pl=mesh(new THREE.PlaneGeometry(2.4,1.6),TXM(plateTex()),[0,1.75,0],false);an.add(pl);bx(an,2.5,1.7,.06,M('#4a3020'),0,1.75,-.05);
   bx(an,1.8,.08,.9,M('#5a3a24'),0,.85,1.6);[-.8,.8].forEach(x=>bx(an,.08,.85,.8,M('#4a3020'),x,.42,1.6));bx(an,.5,.08,.36,M('#efe6d2'),-.3,.93,1.6);bx(an,.3,.12,.4,M('#7a2a22'),.4,.95,1.55);
   rig(an,'destreza','destreza',-1.4,1.9,-PI/2+.5,prep([[0,X(STAND,{lh:'chest',lk:[0,1.5,-2]})],[4,{lk:[.6,1.3,-2]}],[8,X(STAND,{lh:'chest',lk:[0,1.5,-2]})]]),{alt:1});
   station(g,'des-anat',sc,'Anatomia','Pranchas desenhadas pelo Círculo. Cada criatura de Érebo tem o seu círculo, com as juntas marcadas e a distância de onde a estocada alcança.','Pranchas e tratados',[6.6,1.8,-15.6],[3.8,3.4,-10.6]);
   // o espelho de cobre
   const es=group(g,[-7.2,0,-6.2]);bx(es,.12,2.2,1.4,M('#4a3020'),-1.6,1.3,0);bx(es,.04,1.9,1.15,M('#c8875a',{metalness:.55,roughness:.25}),-1.53,1.3,0);
   rig(es,'destreza','destreza',0,0,PI,idleK(RECTO),{});
   station(g,'des-esp',sc,'O espelho','Uma placa de cobre polido, da altura de um homem. O aluno duela com o próprio reflexo para corrigir o ângulo do braço.','O espelho de cobre',[-7.6,1.6,-6.2],[-4.4,3.4,-2.4]);
   // a casa: arcadas e telhado de barro
   const hs=group(g,[0,0,-25.4]);bx(hs,17,6.6,8.2,ochre,0,3.3,-.4);const rf=mesh(gableGeo(9.6,3,17.6),terra,[0,6.6,-.4]);rf.rotation.y=PI/2;hs.add(rf);
   for(let k=-3;k<=3;k++){bx(hs,.8,4,1,ochre,k*2.3-1.15,2,4.2);const a=mesh(new THREE.CylinderGeometry(1.15,1.15,.3,18,1,false,0,PI),M('#3a2c22'),[k*2.3,3.3,3.82]);a.rotation.x=PI/2;hs.add(a)}bx(hs,17,1.2,1.2,ochre,0,4.6,4.2);bx(hs,16,3.6,.2,M('#3a2c22'),0,1.8,3.7);
   hs.add(mesh(new THREE.PlaneGeometry(7,1),TXM(signTex('Círculo da Destreza','円の巧','#b58a2a',74,'#2a1d14')),[0,5.6,4.82],false))},
  /* Montante: paliçada de caçador, casa enxaimel, pells, carcaça de criatura e a fogueira da matilha */
  montante(g,sc){const earth=M('#8a7556');
   g.add(mesh(new THREE.PlaneGeometry(W,D).rotateX(-PI/2),earth,[0,.035,-D/2],false));
   const sg=ring(W,D,2.6);along(g,sg,.36,new THREE.CylinderGeometry(.17,.19,2.4,7).translate(0,1.2,0),M('#6b4a32'),(o,i)=>{o.scale.y=rr(.85,1.1)});along(g,sg,.36,new THREE.ConeGeometry(.17,.4,7).translate(0,2.6,0),M('#5a3e2a'));
   [-2.7,2.7].forEach(x=>cy(g,.32,.36,4.8,M('#4a3426'),x,2.4,0,8));bx(g,6.4,.5,.5,M('#4a3426'),0,4.4,0);
   const sk=group(g,[0,4.3,.4]);sp(sk,.55,M('#e8e0cc'),0,0,0,[1.3,.9,1]);[-1,1].forEach(x=>{const h2=mesh(new THREE.ConeGeometry(.12,1,7),M('#e8e0cc'),[x*.62,.35,0]);h2.rotation.z=-x*.9;sk.add(h2)});
   [-1,1].forEach(sd=>bx(g,.1,3.6,.08,M('#cfd6de',{metalness:.5,roughness:.3}),0,3.6,.55,{rz:sd*.7}));
   // terreiro de luta
   decal(g,new THREE.CircleGeometry(3.6,36),M('#b39d76'),0,.045,-10);for(let k=0;k<10;k++){const a=k/10*TAU+.3;if(Math.abs(Math.sin(a))<.3)continue;bx(g,.9,.5,.5,M('#d8c070'),Math.cos(a)*4.2,.25,-10+Math.sin(a)*4.2,{ry:-a})}
   pair(g,TECH[TECHS.montante[0]],'montante',0,-10,0,{optB:{hair:'short'}});
   // pells
   const pe=group(g,[-6.8,0,-7.6]);[[1.2,0],[1.2,1.6],[1.2,-1.6]].forEach(([x,z])=>{cy(pe,.18,.22,2,M('#8a6a48'),x,1,z,10);cy(pe,.24,.24,.9,M('#5a4030'),x,1.3,z,10)});
   rig(pe,'montante','montante',0,0,0,soloK(DRILL.montante.k),{opt:{hair:'short'}});
   station(g,'mon-pell',sc,'Pells','Postes de madeira cobertos de couro de criatura. Cem Zornhau por dia, até a lâmina não quicar no couro.','Os postes de corte',[-6.4,1.6,-7.6],[-3.2,3.6,-3.2]);
   // a carcaça
   const ca=group(g,[6.8,0,-7.2],.4);const bone=M('#e8e0cc');for(let k=0;k<7;k++){const x=-1.8+k*.6,r=1.1-Math.abs(k-3)*.12;[-1,1].forEach(sd=>ca.add(tube([[x,.15,0],[x,r*.9,sd*r*.7],[x,r*1.1,sd*.15]],.06,bone,10)))}ca.add(tube([[-2.4,.6,0],[-1,.9,0],[2.2,.8,0]],.09,bone,14));
   sp(ca,.6,bone,2.7,.55,0,[1.4,.8,.9]);[-1,1].forEach(z=>{const h2=mesh(new THREE.ConeGeometry(.14,1.2,7),bone,[3.1,1,z*.45]);h2.rotation.set(z*.5,0,-.6);ca.add(h2)});
   const tb=group(g,[9.2,0,-12.6],-PI/2);[-1,1].forEach(x=>cy(tb,.06,.07,2.4,M('#4a3426'),x*1.1,1.2,0,6));const tl=mesh(new THREE.PlaneGeometry(2.4,1.2),TXM(tallyTex()),[0,1.7,.05],false);tb.add(tl);
   station(g,'mon-carc',sc,'Carcaça','Uma carcaça trazida de Érebo, limpa até o osso. Os alunos cortam nas juntas para sentir onde a lâmina prende; no quadro ao lado, as Marcas de Caça de cada matilha.','A carcaça e o quadro de caça',[6.8,1.4,-7.2],[3.6,3.6,-2.8]);
   // caça em quatro: o monstro de lona e a fogueira
   const lo=group(g,[6.2,0,-17.6]);[-1.3,1.3].forEach(x=>cy(lo,.08,.1,3,M('#4a3426'),x,1.5,0,6));bx(lo,3,.12,.12,M('#4a3426'),0,3,0);sp(lo,.9,M('#9a8a6a'),0,1.9,0,[1.2,1,.7]);sp(lo,.45,M('#9a8a6a'),0,1.1,.5,[1,.8,.8]);[-1,1].forEach(x=>{const cl=mesh(new THREE.ConeGeometry(.1,.7,6),M('#e8e0cc'),[x*.7,1.3,.4]);cl.rotation.x=PI/2+.4;lo.add(cl)});
   const fp=group(g,[-6.2,0,-18.4]);for(let k=0;k<8;k++){const a=k/8*TAU;fp.add(mesh(new THREE.DodecahedronGeometry(.22),M('#6f6a62',{flatShading:true}),[Math.cos(a)*.7,.12,Math.sin(a)*.7]))}const fire=mesh(new THREE.ConeGeometry(.42,1,7),glowM('#ff8a2a',3),[0,.55,0],false);fp.add(fire);const fl2=new THREE.PointLight('#ff9a4a',1.6,12);fl2.position.set(0,1.2,0);fp.add(fl2);fx.fires.push({m:fire,l:fl2});
   [[-1.7,0,0],[1.7,0,PI],[0,-1.7,PI/2]].forEach(([x,z,r])=>cy(fp,.28,.28,1.8,M('#5a3e2a'),x,.28,z,8,{rz:PI/2,ry:r+PI/2}));
   const sit={r:[-.08,.6,0],y:0,l:8,cl:6,fl:[.42,-.16,-5],fr:[.42,.16,5],h:[.36,.72,.2],lh:[.36,.72,-.2],sw:'hand',d:[0,-70],lk:[2,.6,0]};
   rig(fp,'montante','nada',-1.7,0,0,prep([[0,X(sit)],[2.6,{lk:[2,.9,.6],h:[.4,1.05,.18],l:2}],[4,{}],[5.4,X(sit)],[7,{}]]),{y:.02,opt:{hair:'short'}});
   rig(fp,'montante','nada',1.7,0,PI,prep([[0,X(sit,{lk:[2,1,0]})],[3.4,{}],[4.6,{l:-4,lk:[2,1.6,0],h:[.3,1.12,.24]}],[6,{}],[7,X(sit,{lk:[2,1,0]})]]),{y:.02,alt:1,opt:{hair:'short'}});
   station(g,'mon-caca',sc,'Caça em quatro','Um “monstro” de lona preso numa trave, para quatro alunos atacarem juntos. Depois do treino, a matilha senta na fogueira; ninguém come antes de todos voltarem.','O monstro de lona e a fogueira',[0,1.6,-18],[0,4.2,-12.4]);
   // casa enxaimel
   const hs=group(g,[0,0,-25.4]);bx(hs,15.4,8.4,8.4,TXM(timberTex()),0,4.2,-.4);const rf=mesh(gableGeo(10.4,6.4,17),M('#4a3a34'),[0,8.4,-.4]);rf.rotation.y=PI/2;hs.add(rf);bx(hs,3.4,4.4,.3,M('#5a3a24'),0,2.2,3.85);
   [-4.6,4.6].forEach(x=>{const b2=mesh(new THREE.PlaneGeometry(1.4,3.6),M(sc.color,{side:THREE.DoubleSide}),[x,5.4,3.9],false);hs.add(b2)});hs.add(mesh(new THREE.PlaneGeometry(5.6,1),TXM(signTex('Ordem do Montante','大剣団','#7a9a5a',70,'#1e1a14')),[0,5.4,3.92],false))},
  /* Kazekiri: oficina urbana de asfalto, contêineres para correr, telão do replay e o mural do rodízio */
  kazekiri(g,sc){const steel=M('#4a4f5a',{metalness:.4,roughness:.4}),vio=glowM('#b38aff',2.2);
   g.add(mesh(new THREE.PlaneGeometry(W,D).rotateX(-PI/2),TXM(rep(asphaltTex(),4,6)),[0,.035,-D/2],false));
   [[-4,-1,-4,-28],[4,-1,4,-28]].forEach(([x1,z1,x2,z2])=>{const L=Math.abs(z2-z1);decal(g,new THREE.PlaneGeometry(.14,L),M('#e8d24a'),x1,.05,(z1+z2)/2)});
   const sg=ring(W,D,3);sg.slice(2).forEach(([a,b])=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);const f=mesh(new THREE.PlaneGeometry(L,2.6),new THREE.MeshStandardMaterial({map:rep(chainTex(),L/1.4,2),transparent:true,alphaTest:.4,side:THREE.DoubleSide,metalness:.5,roughness:.4}),[(a[0]+b[0])/2,1.4,(a[1]+b[1])/2],false);f.material.userData.noTx=1;f.rotation.y=Math.atan2(-dz,dx);g.add(f)});
   along(g,sg.slice(2),3,new THREE.CylinderGeometry(.05,.05,2.8,6).translate(0,1.4,0),steel);
   sg.slice(0,2).forEach(([a,b])=>{const n=Math.round(Math.abs(b[0]-a[0])/1.9);for(let i=0;i<n;i++){const x=a[0]+(b[0]-a[0])*(i+.5)/n;bx(g,1.7,.8,.5,M('#b9b6ae'),x,.4,0);bx(g,1.2,.1,.52,M(i%2?'#e8d24a':'#2a2a30'),x,.82,0)}});
   [-3,3].forEach(x=>cy(g,.12,.12,5,steel,x,2.5,0,8));bx(g,6.4,.9,.3,M('#16131e'),0,4.9,0);const ns=mesh(new THREE.PlaneGeometry(6,.8),new THREE.MeshBasicMaterial({map:signTex('KAZEKIRI MISTA','風斬り','#b38aff',70,'#120d1c')}),[0,4.9,.17],false);g.add(ns);
   // arena
   decal(g,new THREE.RingGeometry(3.3,3.5,48),vio,0,.05,-9.6);decal(g,new THREE.CircleGeometry(3.3,48),M('#2c2d35'),0,.045,-9.6);
   pair(g,TECH[TECHS.kazekiri[0]],'kazekiri',0,-9.6,0,{optB:{hair:'spiky'}});
   // contêineres (Telhados)
   const ct=group(g,[-7.4,0,-14]);const cont=(x,y,z,c,ry=0)=>{const k=group(ct,[x,y,z],ry);bx(k,2.4,2.6,6,TXM(corrTex(c)),0,1.3,0);return k};cont(0,0,0,'#8a3a3a');cont(0,2.6,-1.8,'#3a6a8a',PI/2);
   for(let i=0;i<6;i++)bx(ct,1.2,.16,.5,steel,1.9,.25+i*.42,2.4-i*.42);
   rig(ct,'kazekiri','kazekiri',0,.9,-PI/2,soloK(DRILL.kazekiri.k),{y:2.62,opt:{hair:'spiky'}});
   station(g,'kaz-telh',sc,'Telhados','Contêineres empilhados no canto da oficina, para treinar a luta em cima de coisas. Na capital, o mesmo treino corre pelos telhados de verdade.','Os contêineres',[-7.4,4.4,-14],[-3.2,6.2,-8.6]);
   // telão do replay e arquibancada
   const tv=group(g,[7.4,0,-13.4],-.35);const scr=mesh(new THREE.PlaneGeometry(5.6,3.2),new THREE.MeshBasicMaterial({map:screenTex()}),[0,4.2,.18],false);tv.add(scr);fx.screens.push(scr);bx(tv,6,3.6,.3,M('#15151a'),0,4.2,0);[-2.2,2.2].forEach(x=>bx(tv,.3,2.6,.3,steel,x,1.3,0));
   [0,1].forEach(i=>bx(tv,4.6,.4,.8,steel,0,.2+i*.45,2.6+i*.8));
   station(g,'kaz-rep',sc,'Replay','O telão da oficina passa as lutas gravadas no Micélio, quadro a quadro. Todo mundo assiste junto e aponta o padrão do outro.','O telão',[7.4,4.2,-13.4],[3.6,4.8,-7]);
   // mural do rodízio na fachada
   const mw=group(g,[0,0,-20.85]);const m1=mesh(new THREE.PlaneGeometry(6.4,3.2),TXM(muralTex()),[-4.2,2.6,0],false);mw.add(m1);const m2=mesh(new THREE.PlaneGeometry(6.4,3.2),TXM(grafTex()),[4.6,2.6,0],false);mw.add(m2);
   station(g,'kaz-rod',sc,'Rodízio','O mural na fachada mostra o parceiro da semana. Alguém de outra escola. Quem não aprende um golpe novo com ele paga o almoço.','O mural do rodízio',[-4.2,2.6,-20.6],[-2.6,3.6,-15]);
   // a oficina
   const hs=group(g,[0,0,-25.6]);bx(hs,17,7.4,9.2,TXM(corrTex('#6f7684')),0,3.7,0);bx(hs,17.4,.4,9.6,M('#2a2c33'),0,7.5,0);bx(hs,5,4.2,.2,M('#0f0d14'),0,2.1,4.62);bx(hs,5.4,.25,.3,vio,0,4.4,4.68,{sh:false});
   bx(hs,4,2.6,3,M('#3a3e48'),-4.5,9,-1);cy(hs,1,1,2.2,M('#9aa0aa'),5,8.8,-2,12);bx(hs,17.4,.14,.14,vio,0,7.25,4.86,{sh:false});
   const vm=group(g,[9.6,0,-3.4],-PI/2);bx(vm,1,1.9,.8,M('#e8e8ee'),0,.95,0);bx(vm,.8,1.1,.05,glowM('#9fe0ff',1.4),0,1.2,.42,{sh:false})}};
 EL.SCHOOLS.forEach((sc,k)=>{const g=lot(sc,k);BUILD[sc.id](g,sc);nobori(g,sc,-4,-1.2);pick(w,g,'esc-'+sc.id);
  hot(w,{id:'esc-'+sc.id,name:sc.name,at:anchor(g,0,3.4,-10),look:anchor(g,0,1.4,-10),cam:camOff(g,[3.2,5.4,-1.8],[0,1.4,-10]),info:schoolInfo(sc)})});

 /* ---------- o lado leste: Pátio das Artes, Neidō e Corpo de Cadetes ---------- */
 const EASTZ={patio:-8,neido:-42,cadetes:-84},EW={patio:28,neido:32,cadetes:40};
 const ARTB={
  patio(g){const W2=28,D2=30;g.add(mesh(new THREE.PlaneGeometry(W2,D2).rotateX(-PI/2),M('#cdbf9f'),[0,.035,-D2/2],false));
   ring(W2,D2,2.6).forEach(([a,b])=>wallSeg(g,a,b,1.4,.35,M('#b9785a')));[-2.6,2.6].forEach(x=>bx(g,.6,3,.6,M('#8a4a32'),x,1.5,0));
   const pv=group(g,[0,0,-25]);for(let x=-12;x<=12;x+=4)cy(pv,.22,.26,5,dark,x,2.5,3.4,10);const rf=mesh(new THREE.BoxGeometry(27,.35,8),M('#5a3a2a'),[0,5.2,0]);rf.rotation.x=-.1;pv.add(rf);bx(pv,27,4.6,.4,M('#b9785a'),0,2.3,-3.8);
   pv.add(mesh(new THREE.PlaneGeometry(12,2),TXM(signTex('Pátio das Artes','技の庭','#f3c98a')),[0,3.2,-3.58],false));bx(pv,24,.12,6,M('#c9a878'),0,.06,0);
   // ringue
   const rg=group(g,[-7.5,0,-8]);bx(rg,5.4,.7,5.4,M('#2c2d36'),0,.35,0);bx(rg,5,.04,5,M('#dcd6c8'),0,.72,0,{sh:false});const cs=[[-2.4,-2.4],[2.4,-2.4],[2.4,2.4],[-2.4,2.4]];cs.forEach(([x,z],i)=>cy(rg,.08,.08,1.7,M(i%2?'#2f5f9a':'#b3142c'),x,1.55,z,8));
   const rope=M('#efe6d6');for(let k=0;k<3;k++)for(let i=0;i<4;i++){const a=cs[i],b=cs[(i+1)%4],y=1.05+k*.32;rg.add(tube([[a[0],y,a[1]],[b[0],y,b[1]]],.025,rope,2))}
   const bxg=group(rg,[0,.72,0]);rig(bxg,'boxer','nada',-.6,0,0,prep(BOXE[0].concat([[2.4,X(BOXE[0][0][1])],[3,{}]])),{ms:'neido',off:0});rig(bxg,'boxer','nada',.6,0,PI,prep(BOXE[1].concat([[2.4,X(BOXE[1][0][1])],[3,{}]])),{ms:'neido',alt:1,off:0});
   station(g,'art-ring',SC('neido'),'Ringue','Boxe e muay thai, com luvas e protetores, do jeito que chegaram à ilha. Qualquer aluno pode passar uma tarde aqui.','O ringue',[-7.5,2.2,-8],[-4,4.4,-2.4],['arte-patio','o Pátio das Artes']);
   // tatame
   bx(g,6.4,.12,6.4,M('#4f7a4a'),7.5,.06,-8);bx(g,5.2,.13,5.2,M('#d8c46a'),7.5,.07,-8);
   const jp=pair(g,TECH.raiz,'judoca',7.5,-8,.5,{ms:'neido',bow:'neido',optB:FEM});jp.g.position.y=.13;
   station(g,'art-tat',SC('neido'),'Tatame','Judô, jiu-jítsu e luta olímpica. É aqui que nasceu a raiz Derrubar do Neidō: tirar o equilíbrio antes de bater.','O tatame',[7.5,1.6,-8],[4,4,-2.6],['arte-patio','o Pátio das Artes']);
   // roda de capoeira
   const cp=group(g,[0,0,-17]);decal(cp,new THREE.CircleGeometry(2.8,32),M('#e2d2a8'),0,.05,0);for(let k=0;k<12;k++){const a=k/12*TAU;if(Math.abs(a-PI/2)<.5)continue;cp.add(mesh(new THREE.CylinderGeometry(.22,.24,.42,8),wood,[Math.cos(a)*3.4,.21,Math.sin(a)*3.4]))}
   const bm=group(cp,[0,0,3.6]);bm.add(tube([[0,.1,0],[.18,.9,0],[0,1.7,0]],.018,wood,10));sp(bm,.14,M('#c9a35a'),.12,.4,.05);
   const ca=rig(cp,'capoeira','nada',-.8,0,0,prep(DRILL.neido.k),{ms:'neido',off:0}),cb=rig(cp,'capoeira','nada',.8,0,PI,prep(DRILL.neido.k),{ms:'neido',alt:1,off:.4,opt:FEM});
   station(g,'art-roda',SC('neido'),'Roda','Capoeira com berimbau, palmas e canto. A ginga da roda virou a base de movimento do Neidō.','A roda de capoeira',[0,1.6,-17],[0,4.4,-10.6],['arte-patio','o Pátio das Artes'])},
  neido(g){const W2=32,D2=30;g.add(mesh(new THREE.CircleGeometry(15,56).rotateX(-PI/2),M('#dccb9c'),[0,.035,-13],false));
   ring(W2,D2,2.6).forEach(([a,b])=>wallSeg(g,a,b,1.2,.4,M('#a0754e')));
   const sp2=[];for(let i=0;i<=160;i++){const a=i/160*TAU*3,r=.4+a*.3;sp2.push([Math.cos(a)*r,.07,-9+Math.sin(a)*r])}g.add(tube(sp2,.04,M('#9a7a4a'),320));
   pair(g,TECH.espinho,'neido',0,-9,0,{bow:'neido'});
   const hall=group(g,[0,0,-22]);hall.add(mesh(new THREE.CylinderGeometry(7,7.3,.8,28),stoneM,[0,.4,0]));hall.add(mesh(new THREE.CylinderGeometry(6,6.2,4.4,28),M('#ece1c8'),[0,3,0]));
   for(let k=0;k<14;k++){const a=k/14*TAU;hall.add(mesh(new THREE.CylinderGeometry(.18,.18,4.4,8),M('#5a2a1e'),[Math.cos(a)*6.3,3,Math.sin(a)*6.3]))}
   hall.add(mesh(new THREE.ConeGeometry(9,3.6,28),M('#3a2a22'),[0,7,0]));hall.add(mesh(new THREE.ConeGeometry(3.8,2.6,20),M('#4a3428'),[0,9.2,0]));hall.add(mesh(new THREE.SphereGeometry(.4,10,8),M('#c8102e'),[0,10.6,0]));
   hall.add(mesh(new THREE.BoxGeometry(2.6,3.2,.4),dark,[0,2.4,6.1]));hall.add(mesh(new THREE.PlaneGeometry(4.4,1.1),TXM(signTex('Neidō','根道','#e8a070')),[0,4.6,6.22],false));
   // a árvore das raízes
   const tr=group(g,[-10,0,-10]);tr.add(mesh(new THREE.CylinderGeometry(.7,1.3,5.4,10),wood,[0,2.7,0]));[[0,6.2,0,2.6],[1.6,5.6,.8,1.8],[-1.5,5.4,-.6,1.9],[.4,5.2,-1.6,1.7]].forEach(([x,y,z,r])=>tr.add(mesh(new THREE.SphereGeometry(r,12,10),M('#4a6b3a'),[x,y,z])));
   for(let k=0;k<9;k++){const a=k/9*TAU+.2,R1=2.2+rnd()*1.4;tr.add(tube([[Math.cos(a)*.6,1.4,Math.sin(a)*.6],[Math.cos(a)*1.5,.5,Math.sin(a)*1.5],[Math.cos(a)*R1,.06,Math.sin(a)*R1]],.13+rnd()*.06,wood,12))}
   station(g,'nei-arv',SC('neido'),'A árvore das raízes','A figueira que deu nome à arte. As raízes se espalham, dobram e continuam presas ao chão. É debaixo dela que se recebe a primeira fita.','A figueira',[-10,3,-10],[-6,5.4,-4]);
   // troncos
   const rope=M('#c9b27a'),tk=group(g,[10,0,-9]);[[0,-2.6],[0,0],[0,2.6]].forEach(([x,z])=>{cy(tk,.26,.3,2.2,wood,x,1.1,z,10);for(let y=.4;y<2;y+=.14)tk.add(mesh(new THREE.TorusGeometry(.29,.035,5,14).rotateX(PI/2),rope,[x,y,z]))});
   rig(tk,'neido','nada',-1.6,-2.6,0,soloK(XDRILL.neido.k),{off:1});
   station(g,'nei-tron',SC('neido'),'Tronco','Troncos envoltos em corda, para joelhadas, cotoveladas e canelas. O mestre conta em voz alta até a pele endurecer.','Os troncos',[10,1.6,-9],[6.4,3.8,-4.4]);
   rig(g,'neido','nada',-6.5,-14.4,.5,soloK(DRILL.neido.k),{alt:1,opt:FEM});rig(g,'neido','nada',6.5,-14.4,PI-.5,soloK(DRILL.neido.k),{off:1.7})},
  cadetes(g){const W2=40,D2=34,slate=M('#4a5560');g.add(mesh(new THREE.PlaneGeometry(W2,D2).rotateX(-PI/2),M('#a29f94'),[0,.035,-D2/2],false));
   ring(W2,D2,3).forEach(([a,b])=>{wallSeg(g,a,b,2,.45,M('#c9c0ad'));wallSeg(g,a,b,.16,.6,slate,2)});[-3,3].forEach(x=>bx(g,.9,3.4,.9,M('#c9c0ad'),x,1.7,0));
   // pátio de ordem unida
   const pg=group(g,[2,0,-12]);decal(pg,new THREE.PlaneGeometry(22,11),M('#6d6e72'),0,.045,0);const ln=M('#efece4');[[0,4.2,19.2,.1],[0,-4.2,19.2,.1],[9.6,0,.1,8.5],[-9.6,0,.1,8.5]].forEach(([x,z,a,b])=>decal(pg,new THREE.PlaneGeometry(a,b),ln,x,.05,z));
   const mast=group(g,[-9.6,0,-4.6]);cy(mast,.08,.11,11,M('#d8d8d8',{metalness:.5,roughness:.3}),0,5.5,0,8);const f2=mesh(new THREE.PlaneGeometry(2.8,1.75),TXM(flagTex('#7a1f3d','共'),{side:THREE.DoubleSide}),[1.45,9.9,0],false);mast.add(f2);w.flags.push(f2);
   const path=rrect(0,0,8.2,3.2,2.2),mk=walkK({T:.9,S:.66,lift:.15,arm:.22,lean:1,carry:[.1,1.02,.24],cd:[6,84]}),sq=[];
   for(let k=0;k<4;k++){const R=rig(pg,'cadetes','lanca',0,0,0,null,{alt:k%2,opt:k===2?FEM:{}});sq.push({R,lx:-(k>>1)*1.05,lz:(k%2?.55:-.55)})}
   w.squad={path,K:mk,sq,s:0};sq.forEach(m=>NPC.push({R:m.R,K:mk,o:0}));
   station(g,'cad-ordem',SC('cadetes'),'Ordem unida','A esquadra marcha em volta do pátio, no mesmo passo. Parece cerimônia, mas é o que mantém a matilha junta quando a luz apaga em Érebo.','O pátio de ordem unida',[2,1.8,-12],[2,6,-3.6]);
   // pista de obstáculos (lado esquerdo)
   const ob=group(g,[-15.5,0,-17]);bx(ob,2.6,2.2,.4,M('#8a7a62'),0,1.1,8);const nt=group(ob,[0,0,4]);[-1.3,1.3].forEach(x=>cy(nt,.08,.08,3,wood,x,1.5,0,8));for(let k=0;k<6;k++){nt.add(tube([[-1.3,.4+k*.5,0],[1.3,.4+k*.5,0]],.018,M('#c9b27a'),2));nt.add(tube([[-1.3+k*.52,.4,0],[-1.3+k*.52,2.9,0]],.018,M('#c9b27a'),2))}
   decal(ob,new THREE.PlaneGeometry(2.4,3),M('#5a4632'),0,.05,0);bx(ob,.24,.2,4.4,wood,0,.95,-4.6);[-2,0,2].forEach(z=>bx(ob,.16,.9,.16,dark,0,.45,-4.6+z));for(let k=0;k<6;k++)cy(ob,.42,.42,.3,M('#26262a'),(k%2)*1-.5,.15,-9.5-k*.8,12);
   station(g,'cad-pista',SC('cadetes'),'Pista de obstáculos','Muro, rede, vala de lama e trave de equilíbrio, nesta ordem, com a mochila cheia. O tempo da matilha é o tempo do mais lento.','A pista',[-15.5,1.8,-17],[-11,5.6,-11]);
   // matilha em formação contra o boneco de criatura
   const fm=group(g,[13,0,-11]);const bd=group(fm,[3.2,0,0]);bd.add(mesh(new THREE.BoxGeometry(1.8,.15,.9),wood,[0,.08,0]));[-.5,.5].forEach(x=>bd.add(mesh(new THREE.CylinderGeometry(.07,.07,1,6),wood,[x,.6,0])));sp(bd,.6,M('#b8a06a'),0,1.25,0,[1.3,.7,.7]);sp(bd,.3,M('#a08a5a'),-.85,1.45,0);
   const fK=soloK(XDRILL.cadetes.k,{rest:1});[[0,-.75],[0,.75],[-1,-.4],[-1,.4]].forEach(([x,z],k)=>rig(fm,'cadetes','lanca',x,z,0,fK,{off:0,alt:k%2,opt:k===1?FEM:{}}));
   station(g,'cad-mat',SC('cadetes'),'Matilha em formação','Quatro cadetes contra um boneco de criatura, lanças à frente no mesmo tempo, ninguém fora da linha. O instrutor conta os erros em voz alta.','O boneco de criatura',[14.6,1.8,-11],[10.4,4.4,-5]);
   pair(g,TECH.bastao,'cadetes',13,-21,0,{bow:'cadetes',optB:FEM});
   // sobrevivência: barraca, fogo e mapa
   const sv=group(g,[-9,0,-24.2]);const tent=mesh(new THREE.ConeGeometry(1.8,2,4),M('#6a7a52'),[0,1,0]);tent.rotation.y=PI/4;sv.add(tent);for(let k=0;k<6;k++){const a=k/6*TAU;sv.add(mesh(new THREE.DodecahedronGeometry(.16),M('#6f6a62'),[3+Math.cos(a)*.5,.1,Math.sin(a)*.5]))}sv.add(mesh(new THREE.ConeGeometry(.3,.6,6),glowM('#ff8a2a',2.4),[3,.35,0],false));
   [-1,1].forEach(x=>cy(sv,.05,.05,1.6,wood,5+x*.8,.8,0,6));bx(sv,1.8,1.1,.06,M('#e9dcbc'),5,1.3,.03);
   station(g,'cad-sob',SC('cadetes'),'Sobrevivência','Uma barraca de expedição montada no canto do quartel, com o fogo e o mapa do Anel Exterior. A mochila de cada cadete fica sempre pronta.','O canto da expedição',[-6,1.8,-24.2],[-3,4,-18.4]);
   // alojamento de dois andares e torre
   const bk=group(g,[2,0,-30]);bx(bk,26,7,6,M('#c9c0ad'),0,3.5,0);const rf=mesh(gableGeo(7,2.6,26.6),slate,[0,7,0]);rf.rotation.y=PI/2;bk.add(rf);
   for(let x=-11;x<=11;x+=2.75)if(Math.abs(x)>1.6)[2.2,5].forEach(y=>bx(bk,1.3,1.4,.2,win,x,y,3.02,{sh:false}));bx(bk,2.6,3.6,.3,M('#2d3b44'),0,1.8,3.05);bk.add(mesh(new THREE.PlaneGeometry(6,1.2),TXM(signTex('Corpo de Cadetes','士官候補生','#9fc4d8')),[0,6.2,3.08],false));
   const tw=group(g,[-17,0,-30]);[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([x,z])=>cy(tw,.12,.14,7,wood,x,3.5,z,6));bx(tw,2.8,.2,2.8,wood,0,7,0);bx(tw,3,1.6,.1,wood,0,7.9,1.45);const rt=mesh(new THREE.ConeGeometry(2.4,1.4,4),slate,[0,9.4,0]);rt.rotation.y=PI/4;tw.add(rt)}};
 const ARTNAME={patio:['Pátio das Artes','neido'],neido:['Dojo do Neidō','neido'],cadetes:['Quartel dos Cadetes','cadetes']};
 Object.keys(ARTB).forEach(k=>{const g=group(s,[7.4,0,EASTZ[k]],-PI/2);ARTB[k](g);pick(w,g,'arte-'+k);const sc=SC(ARTNAME[k][1]);
  const info=k==='patio'?{t:'Pátio das Artes',sub:'As artes de fora, ensinadas como chegaram',cat:'Via Marcial',theme:'neido',kana:'技の庭',body:'<p class="lema"><b>技の庭</b><span>Antes da raiz, as artes de origem.</span></p><p>Antes de virar Neidō, cada raiz tem a sua arte de origem, e a Academia ensina todas elas aqui, do jeito que chegaram à ilha, boxe e muay thai no ringue, judô e jiu-jítsu no tatame, capoeira na roda.</p><p>É no Pátio que os alunos misturam tudo. Quem cria uma técnica que funciona apresenta na roda do Neidō; se os mestres aprovarem, ela entra numa das três raízes com o nome de quem a criou.</p><p class="tr"><b>Não é uma escola.</b> O Pátio não tem mestre nem Grau próprio. É o terreno aberto onde as artes de fora continuam vivas. Quem quer seguir um caminho de mãos vazias atravessa a rua para o dojo do Neidō.</p>',acts:[{l:'O ringue',s:'Boxe e muay thai',f:()=>selectHot('art-ring')},{l:'O tatame',s:'Judô, jiu-jítsu e luta olímpica',f:()=>selectHot('art-tat')},{l:'A roda',s:'Capoeira, berimbau e ginga',f:()=>selectHot('art-roda')},{l:'Ir ao dojo do Neidō',f:()=>selectHot('arte-neido')}]}:schoolInfo(sc,{cat:k==='cadetes'?'Instrução militar':'Arte marcial'});
  const T0={patio:[[0,11,1.5],[0,1,-11]],neido:[[0,6,-1],[0,1.4,-9]],cadetes:[[2,12,3],[2,1,-13]]}[k];
  hot(w,{id:'arte-'+k,name:ARTNAME[k][0],at:anchor(g,...T0[1]),cam:camOff(g,...T0),info})});

 /* ---------- a Forja, na praça do fim da rua ---------- */
 const fg=group(s,[0,0,-118]);fg.add(mesh(new THREE.CylinderGeometry(11,11.4,.24,40),M('#a8a093'),[0,.12,0],false));decal(fg,new THREE.RingGeometry(10.2,10.5,48),M('#7a7064'),0,.25,0);
 const sm=group(fg,[0,0,-6.4]);bx(sm,12,.5,6,M('#6f6a62'),0,.25,0);[[-5.6,2.6],[5.6,2.6],[-5.6,-2.6],[5.6,-2.6]].forEach(([x,z])=>bx(sm,.5,5,.5,dark,x,2.75,z));bx(sm,12,5,.5,M('#5f5a54'),0,2.75,-2.8);bx(sm,.5,5,5.6,M('#5f5a54'),-5.8,2.75,0);
 const rf=mesh(gableGeo(7.4,2.2,13),M('#3a2c26'),[0,5.25,0]);rf.rotation.y=PI/2;sm.add(rf);bx(sm,1.4,4,1.4,M('#4a4040'),3.6,7.4,-1.6);
 bx(sm,3.6,2.4,2.2,M('#4a4040'),-3,1.7,-1.4);bx(sm,1.6,.9,.1,glowM('#ff7a2a',3),-3,1.5,-.25,{sh:false});const fire=new THREE.PointLight('#ff8a3a',2.2,18);fire.position.set(-3,2,.4);sm.add(fire);fx.fires.push({l:fire,k:2.2});
 const anv=group(sm,[1.6,.5,0]);bx(anv,.6,.8,.6,dark,0,.4,0);bx(anv,1.3,.4,.5,M('#2f3036',{metalness:.5,roughness:.4}),0,1,0);cy(sm,.6,.6,.6,M('#5a3e2a'),4.4,.8,.8,12);decal(sm,new THREE.CircleGeometry(.55,16),waterMat('#2d4f6f'),4.4,1.11,.8);
 sm.add(mesh(new THREE.PlaneGeometry(6,1.2),TXM(signTex('Forja da Lâmina','鍛冶場','#ff9a4a')),[0,4.6,2.8],false));
 // as cinco armas das escolas na parede
 const WM={blade:M('#dfe6ee',{metalness:.55,roughness:.25}),metal:M('#b09a6a',{metalness:.5,roughness:.35}),d:M('#2a1d1a'),w:M('#e8dcc0'),l:M('#8a6a48'),glow:glowM('#7fd8ff',2.4)};
 EL.SCHOOLS.forEach((sc,i)=>{const sw=buildSword(PRESET[sc.id],WM,{shadow:true});sw.scale.setScalar(1.6);sw.position.set(-3.6+i*1.8,1.6,-2.5);sm.add(sw);bx(sm,.5,.08,.06,M(sc.color),-3.6+i*1.8,1.2,-2.5)});
 // a bancada com a lâmina que você monta
 const tb=group(fg,[0,0,-.6]);bx(tb,3.4,.9,1.1,M('#5a4232'),0,.45,0);bx(tb,3.6,.12,1.3,M('#3a2c22'),0,.96,0);
 [-1.1,1.1].forEach(x=>{bx(tb,.08,.34,.3,M('#2a2622'),x,1.19,0);bx(tb,.3,.06,.3,M('#2a2622'),x,1.05,0)});const mon=group(tb,[0,1.5,0]);const FS={g:null,e:0,pop:0,labs:[]};
 const LAB=[['lamina','Lâmina'],['guarda','Guarda'],['cabo','Empunhadura'],['pomo','Pomo']];
 const labs=LAB.map(([k,t])=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:labelTex(t),transparent:true,opacity:0,depthWrite:false,depthTest:false,fog:false,toneMapped:false}));m.scale.set(.6,.15,1);mon.add(m);return{k,m}});
 let prevSt=null;
 FG.w={rebuild(){const old=FS.g,changed=prevSt?Object.keys(FG.st).filter(k=>FG.st[k]!==prevSt[k]):[];prevSt=X(FG.st);if(old){mon.remove(old);const gone=new Set();old.traverse(m=>gone.add(m));w.picks=w.picks.filter(m=>!gone.has(m))}
  const g=buildSword(FG.st,WM,{shadow:true});g.children.forEach(p=>p.traverse(m=>{if(m.isMesh&&m.visible===false)m.visible=true}));
  // distância de cada peça no explodido: nenhuma encosta na outra
  const P=g.userData.P,bb={},gap=.15;['lamina','guarda','cabo','pomo'].forEach(k=>{bb[k]=new THREE.Box3().setFromObject(P[k])});
  const off={cabo:0};off.guarda=Math.max(0,bb.cabo.max.y-bb.guarda.min.y)+gap;off.lamina=bb.guarda.max.y+off.guarda-bb.lamina.min.y+gap;off.pomo=-(Math.max(0,bb.pomo.max.y-bb.cabo.min.y)+gap);
  g.userData.off=off;g.userData.bb=bb;g.rotation.z=-PI/2;g.scale.setScalar(2.4);const c=(bb.lamina.max.y+bb.pomo.min.y)/2;g.position.x=-c*2.4;mon.add(g);FS.g=g;
  const part={b:'lamina',g:'guarda',h:'cabo',p:'pomo',c:'lamina'};FS.pop=changed.length?1:0;FS.popK=changed.map(k=>part[k]);pick(w,g,'forja')}};FG.w.rebuild();
 pick(w,fg,'forja');hot(w,{id:'forja',name:'Forja da Lâmina',at:anchor(fg,0,2.6,-.6),look:anchor(fg,0,1.55,-.6),cam:[0,1.15,3.9],f:openForge});
 hot(w,{id:'rua',name:'Via Marcial',at:[0,11,16],cam:[10,8,22],lore:'via-marcial'});
 w.acts=[{l:'Vista geral',icon:'map',f:goHome},{l:'Forja da Lâmina',icon:'gem',f:()=>selectHot('forja')},{l:'Olhar para a Academia',icon:'map',f:()=>{closePanel();flyTo(V(16,30,-14),V(-12,14,50))}},{l:'Voltar à Academia',icon:'up',f:()=>go('academia')}];

 /* ---------- quem anda pela rua: alunos de todas as escolas, em duas mãos ---------- */
 const walkP=rrect(0,-46,2.6,58,2.6),wkK=walkK(),walkers=[];const looks=['shiokaze','salle','destreza','montante','kazekiri','neido','cadetes'];
 for(let i=0;i<9;i++){const lk=looks[i%7],R=rig(s,lk,'nada',0,0,0,null,{alt:i%2,opt:i%3===1?FEM:{}});walkers.push({R,s:i/9*walkP.L,v:wkK.v,a:0});NPC.push({R,K:wkK,o:rnd()*2,sp:walkers[i]})}

 /* ---------- o laço ---------- */
 const camP=V(0,0,0),wp2=V(0,0,0);
 setTimeout(()=>EL.preGLB&&EL.preGLB(),2500);
 w.update=(dt,now)=>{const T=performance.now()/1000;w.acRing.rotation.z+=dt*.3;
  // a lâmina da forja: monta e desmonta em sequência, peça por peça
  if(FS.g){const tgt=FG.ex?1:0;FS.e+=(tgt-FS.e)>0?Math.min(dt*.9,tgt-FS.e):Math.max(-dt*.9,tgt-FS.e);const P=FS.g.userData.P,off=FS.g.userData.off,ord=FG.ex?{lamina:0,guarda:.22,pomo:.44}:{lamina:.44,guarda:.22,pomo:0};
   Object.keys(off).forEach(k=>{const u=k==='cabo'?FS.e:sstep(0,1,(FS.e-ord[k])/(1-.44));P[k].position.y=off[k]*(k==='cabo'?0:u);const pp=FS.popK&&FS.popK.includes(k)?FS.pop:0;P[k].scale.setScalar(1+.18*pp)});FS.pop=Math.max(0,FS.pop-dt*2.2);
   mon.rotation.y=Math.sin(T*.4)*.22;mon.position.y=1.5+FS.e*.25+Math.sin(T*.9)*.02;
   labs.forEach((L,i)=>{const bb=FS.g.userData.bb[L.k],y=(bb.min.y+bb.max.y)/2+P[L.k].position.y;L.m.position.set(FS.g.position.x+y*2.4,i%2?.3:.17,0);L.m.renderOrder=9;L.m.material.opacity=clamp(FS.e*1.6-.5,0,1)})}
  w.flags.forEach((f,i)=>{f.rotation.y=Math.sin(T*.8+i)*.15});
  fx.fires.forEach((f,i)=>{const k=.85+.15*Math.sin(T*13+i)*Math.sin(T*7.3+i*2);if(f.l)f.l.intensity=(f.k||1.6)*k;if(f.m)f.m.scale.set(1,k*1.1,1)});
  fx.ripples.forEach(r=>{const u=((T+r.o)%6.2)/1.6;r.m.material.opacity=u<1?(1-u)*.55:0;r.m.scale.setScalar(1+u*5)});
  fx.lamps.forEach(L=>{const K=L.R&&NPC.find(n=>n.R===L.R);if(!K)return;const t=(T+K.o)%K.K.dur,hit=K.K._hk&&K.K._hk.some(x=>t>x&&t<x+.9);L.lr.emissiveIntensity=hit?3:0;L.lg.emissiveIntensity=0});
  // a esquadra marcha no passo certo em volta do pátio
  if(w.squad){const q=w.squad;q.s+=dt*q.K.v;q.path.at(q.s,PO);q.sq.forEach(m=>{const g=m.R.g,a=PO.a,c=Math.cos(a),s2=Math.sin(a);g.position.set(PO.x+m.lx*c+m.lz*s2,0,PO.z-m.lx*s2+m.lz*c);g.rotation.y=m.a=angTo(m.a==null?a:m.a,a,Math.min(1,dt*5))})}
  walkers.forEach(m=>{m.s+=dt*m.v;walkP.at(m.s,PO);m.R.g.position.set(PO.x,0,PO.z);m.R.g.rotation.y=m.a=angTo(m.a,PO.a,Math.min(1,dt*4))});
  camP.copy(camera.position);
  for(const n of NPC){n.R.g.getWorldPosition(wp2);const dd=wp2.distanceTo(camP),vis=dd<82;if(n.R.g.visible!==vis)n.R.g.visible=vis;if(!vis)continue;const ov=dd<36;if(n.R.ov!==ov){n.R.outl.forEach(o=>o.visible=ov);n.R.ov=ov}
   const K=n.K,t=((T+n.o)%K.dur+K.dur)%K.dur;poseRig(n.R,K,t)}};
}});
function circleLoop(){const ks=[];for(let k=0;k<=20;k++){const ph=(200-k*18)*D2R,R0=.9,px=Math.cos(ph)*R0,pz=Math.sin(ph)*R0,az=ph/D2R+180,ps=-az,c=Math.cos(ps*D2R),s=Math.sin(ps*D2R),ft=(x,z,a,l=0)=>[px+x*c+z*s,pz-x*s+z*c,a-ps,l];
 ks.push([k*.5,{ease:'lin',r:[px,.95+(k%2)*.015,pz],y:ps+25,fr:ft(.2,.06,0,k%2?.04:0),fl:ft(-.16,-.12,-35,k%2?0:.04),h:[Math.cos(az*D2R)*.62,1.38,Math.sin(az*D2R)*.62],d:[az,2],lk:[0,1.2,0],lh:'hip'}])}return prep(ks)}
function idleK(p){return prep([[0,X(p)],[1.8,{r:[p.r[0],p.r[1]-.01,p.r[2]],l:(p.l||0)+1.2}],[3.6,X(p)]])}
})();
