/* Contos da Ilha: três histórias contadas pela rolagem. Cada trecho da rolagem é uma cena: a câmera, os personagens e a luz
   seguem o dedo/roda do mouse; o texto aparece por cima, com momentos de tensão (tremor, clarão, faixas de cinema, vinheta).
   1. A ilha que olhou de volta (1837): do Japão, o povo vê a ilha nascer do mar; Étienne parte e acha as pedras nas cavernas.
   2. O Guardião Amargo (c. 1855): os ladrões, a fúria do Anômalo, a mentira, a luta e a fuga para o mundo oco.
   3. Ninguém nada sozinho: o conto das baleias que a vó do cais conta às crianças.
   Personagens: models/contos.glb (js/toon.js). Bichos: fauna.glb. Som: audio/contos/ (ver LEIA-ME.md lá). */
const ctS=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const ctE=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
const ctL=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k)];
const ctTM=c=>{const m=TOON.mat({color:c});return m};
/* direção a partir da posição deste quadro (nunca da posição deixada por outro quadro) */
const ctFace=(p,x,z)=>Math.atan2(x-p[0],z-p[2]);
const ctAng=(a,b,t)=>{let d=(b-a)%TAU;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;return a+d*t};
/* passo amarrado ao caminho: q (0..1) e o comprimento L. Os pés acompanham o deslocamento, e o corpo para no fim */
const ctW=(q,L,a=1,ex)=>TOON.walk(q*L*4.5,a*clamp(Math.min(q,1-q)*9,0,1),ex);
const ctAt=(A,p,ry)=>{A.g.position.set(p[0],p[1],p[2]);if(ry!=null)A.g.rotation.y=ry};

/* terreno em grade com cores por altura/inclinação (estilo anime: sombra em degraus) */
function ctTerrain(par,cx,cz,W,D,nx,nz,H,col){const g=new THREE.PlaneGeometry(W,D,nx,nz).rotateX(-PI/2).translate(cx,0,cz);const p=g.attributes.position,c=new Float32Array(p.count*3),cc=new THREE.Color();
 for(let i=0;i<p.count;i++)p.setY(i,H(p.getX(i),p.getZ(i)));g.computeVertexNormals();const n=g.attributes.normal;
 for(let i=0;i<p.count;i++){cc.set(col(p.getY(i),n.getY(i),p.getX(i),p.getZ(i)));const j=.96+((i*7919)%13)/13*.08;c[i*3]=cc.r*j;c[i*3+1]=cc.g*j;c[i*3+2]=cc.b*j}
 g.setAttribute('color',new THREE.BufferAttribute(c,3));const m=new THREE.Mesh(g,TOON.mat({vertexColors:true}));m.receiveShadow=true;par.add(m);return m}
const ctGrass=(h,ny)=>h<.9?'#e6d3a4':ny<.72?'#8a8478':h>26?'#a29a8c':h<2.2?'#9ebf62':'#5f9c4b';
/* árvores com copa em cachos (anime) */
function ctTree(par,x,y,z,s=1,cs){const g=group(par,[x,y,z],rnd()*TAU);const tr=ctTM('#6b4a32');g.add(mesh(new THREE.CylinderGeometry(.16*s,.28*s,3.2*s,7),tr,[0,1.6*s,0]));
 const lf=ctTM(cs||any(['#4f8f43','#5fa04e','#3f7f3a','#6aa856']));[[0,4,0,1.7],[1,3.4,.4,1.2],[-.9,3.6,-.3,1.25],[.2,4.9,-.2,1.15],[-.3,3.3,.9,1]].forEach(([a,b,c,r])=>g.add(mesh(new THREE.IcosahedronGeometry(r*s,1),lf,[a*s,b*s,c*s])));return g}
function ctPine(par,x,y,z,s=1){const g=group(par,[x,y,z],rnd()*TAU);const tr=ctTM('#4a3426');let px=0,py=0;for(let k=0;k<4;k++){const dx=rr(-.5,.5);const c=mesh(new THREE.CylinderGeometry(.18*s,.24*s,1.6*s,6),tr,[px+dx/2,py+.8*s,0]);c.rotation.z=-dx*.6;g.add(c);px+=dx;py+=1.5*s}
 const lf=ctTM('#2f5a34');for(let k=0;k<5;k++){const r=rr(1,1.7)*s;const m=mesh(new THREE.SphereGeometry(1,10,6),lf,[px+rr(-1.6,1.6)*s,py-rr(0,2.4)*s+.6*s,rr(-1,1)*s]);m.scale.set(r*1.4,r*.38,r);g.add(m)}return g}
function ctSpiral(par,x,y,z,s=1){const g=group(par,[x,y,z]);const pts=[];for(let k=0;k<=24;k++){const t=k/24;pts.push(V(Math.cos(t*TAU*1.6)*.5*s,t*5*s,Math.sin(t*TAU*1.6)*.5*s))}
 g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),40,.22*s,6),ctTM('#7a5a3a')));const lf=ctTM(any(['#3fae7a','#58c08a','#2f8f6a']));
 for(let k=0;k<6;k++){const a=k/6*TAU;g.add(mesh(new THREE.IcosahedronGeometry(.9*s,1),lf,[Math.cos(a)*1.1*s,5*s+Math.sin(k)*.4*s,Math.sin(a)*1.1*s]))}g.add(mesh(new THREE.IcosahedronGeometry(1.2*s,1),lf,[0,5.6*s,0]));return g}
function ctRock(par,x,y,z,a,b,c,col='#7b7a72'){const m=mesh(new THREE.IcosahedronGeometry(1,1),TOON.mat({color:col,flatShading:true}),[x,y,z]);m.scale.set(a,b,c);m.rotation.y=rnd()*TAU;par.add(m);return m}
/* casa japonesa de pescadores (minka) */
function ctMinka(par,x,y,z,ry,s=1){const g=group(par,[x,y,z],ry);g.scale.setScalar(s);const wd=ctTM('#4a3426');
 g.add(mesh(new THREE.BoxGeometry(6.2,.5,4.8),ctTM('#7a6a58'),[0,.25,0]),mesh(new THREE.BoxGeometry(5.6,2.6,4.2),ctTM('#efe6d2'),[0,1.8,0]));
 [-2.8,-.95,.95,2.8].forEach(px=>g.add(mesh(new THREE.BoxGeometry(.18,2.62,4.3),wd,[px,1.8,0])));g.add(mesh(new THREE.BoxGeometry(5.8,.2,4.4),wd,[0,3.1,0]));
 const r=mesh(new THREE.ConeGeometry(1,1,4),TOON.mat({color:any(['#8a7a58','#7a6a4a','#3a3a44']),flatShading:true}),[0,4.5,0]);r.rotation.y=PI/4;r.scale.set(4.6,2.8,3.8);g.add(r);
 g.add(mesh(new THREE.PlaneGeometry(1.2,1.9),ctTM('#2a2018'),[0,1.45,2.12]));[-1.9,1.9].forEach(px=>g.add(mesh(new THREE.PlaneGeometry(1.3,1.1),ctTM('#f6ead0'),[px,1.9,2.12])));return g}
function ctTorii(par,x,y,z,ry,s=1){const g=group(par,[x,y,z],ry);g.scale.setScalar(s);const red=ctTM('#c8382a'),blk=ctTM('#1e1a1a');
 [-1.6,1.6].forEach(px=>g.add(mesh(new THREE.CylinderGeometry(.18,.22,4.2,10),red,[px,2.1,0])));g.add(mesh(new THREE.BoxGeometry(4,.26,.3),red,[0,3.3,0]));
 const k=mesh(new THREE.BoxGeometry(4.8,.3,.42),blk,[0,4.25,0]);g.add(k);g.add(mesh(new THREE.BoxGeometry(4.4,.22,.36),red,[0,4.02,0]));return g}
function ctBrig(sc=1){const g=new THREE.Group(),wood=ctTM('#5a3a24'),sail=TOON.mat({color:'#efe6d0',side:THREE.DoubleSide}),dk=ctTM('#2e2218');
 g.add(mesh(hullGeo(22,5.4,2.8),wood,[0,-1.2,0]));g.add(mesh(new THREE.BoxGeometry(18,.3,4.6),ctTM('#8a6a48'),[-1.5,1.6,0]));
 [[-5,15],[3,17]].forEach(([x,h])=>{g.add(mesh(new THREE.CylinderGeometry(.18,.26,h,8),dk,[x,h/2,0]));
  [[h*.42,5.6,4.6],[h*.72,4.6,3.4]].forEach(([y,wd,ht])=>{const pg=new THREE.PlaneGeometry(wd,ht,6,1),p=pg.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.cos(p.getX(i)/wd*PI)*.7);pg.computeVertexNormals();const sm=mesh(pg,sail,[x+.5,y,0]);sm.rotation.y=PI/2+.5;g.add(sm)})});
 {const jg=new THREE.BufferGeometry().setFromPoints([V(3.4,16,0),V(15.5,4.4,0),V(3.4,3.2,0)]);jg.computeVertexNormals();g.add(mesh(jg,sail,[0,0,0]))}
 const bs=mesh(new THREE.CylinderGeometry(.1,.14,8,6),dk,[13,2.6,0]);bs.rotation.z=-1.2;g.add(bs);g.scale.setScalar(sc);return g}
function ctRowboat(){const g=new THREE.Group();g.add(mesh(hullGeo(4.4,1.5,.7),ctTM('#7a5634'),[0,-.35,0]));g.add(mesh(new THREE.BoxGeometry(.3,.08,1.3),ctTM('#5a3a22'),[-.4,.32,0]));return g}
function ctCrystals(par,x,y,z,n,s,mat){const g=group(par,[x,y,z]);const out=[];for(let i=0;i<n;i++){const m=mesh(new THREE.OctahedronGeometry(rr(.14,.3)*s,0),mat,[rr(-.7,.7)*s,0,rr(-.7,.7)*s],false);m.scale.y=rr(1.8,3);m.rotation.set(rr(-.4,.4),rnd()*TAU,rr(-.4,.4));m.position.y=m.scale.y*.12*s;g.add(m);out.push(m)}return{g,out}}
function ctRing(par,col){const m=new THREE.Mesh(new THREE.TorusGeometry(1,.12,6,48),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));m.rotation.x=PI/2;par.add(m);return m}
function ctBeam(par,col){const g=new THREE.CylinderGeometry(.12,.12,1,6).translate(0,.5,0);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));par.add(m);
 m.aim=(a,b,op)=>{m.position.copy(a);const d=V().subVectors(b,a),L=d.length();m.scale.set(1,L,1);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());m.material.opacity=op};return m}
function ctSpout(par){const N=70,pos=new Float32Array(N*3),D=[];for(let n=0;n<N;n++){const a=Math.random()*6.283,r=Math.pow(Math.random(),.6),h=Math.random();D.push([Math.cos(a)*r*(.25+h*.9),h,Math.sin(a)*r*(.25+h*.9)*.6])}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));const m=new THREE.Points(geo,new THREE.PointsMaterial({color:'#ffffff',size:.22,transparent:true,opacity:0,depthWrite:false}));m.frustumCulled=false;par.add(m);
 m.set=(sc,b)=>{m.material.opacity=b>0&&b<1?(1-b*.7)*.95:0;m.material.size=.14*sc*(1+b);const H=(1.2+b*5)*sc;D.forEach((d,n)=>{const f=d[1]*H;pos[n*3]=d[0]*sc*(.6+b*2.2);pos[n*3+1]=f-(d[0]*d[0]+d[2]*d[2])*b*.8*sc;pos[n*3+2]=d[2]*sc*(.6+b*2.2)});geo.attributes.position.needsUpdate=true;m.position.set(0,1.8*sc,3.6*sc)};return m}
const ctSpear=()=>{const g=new THREE.Group();g.add(mesh(new THREE.CylinderGeometry(.014,.016,2.3,6),ctTM('#3a2a1e'),[0,.15,0],false));const tip=mesh(new THREE.ConeGeometry(.045,.32,4),glowM('#c08aff',1.6),[0,1.45,0],false);g.add(tip);g.add(mesh(new THREE.TorusGeometry(.03,.008,5,10),ctTM('#c9a24a'),[0,1.26,0],false));return g};
const ctLantern=()=>{const g=new THREE.Group();g.add(mesh(new THREE.BoxGeometry(.07,.1,.07),glowM('#ffcf7a',2.2),[0,-.08,0],false));g.add(mesh(new THREE.BoxGeometry(.09,.012,.09),ctTM('#2a2018'),[0,-.02,0],false));const l=new THREE.PointLight(0xffc070,1.6,9,2);l.position.y=-.08;g.add(l);g.L=l;return g};
const ctBook=()=>{const g=new THREE.Group();g.add(mesh(new THREE.BoxGeometry(.13,.018,.17),ctTM('#5a3a22'),[0,0,0],false),mesh(new THREE.BoxGeometry(.12,.022,.16),ctTM('#efe6cf'),[0,.004,0],false));g.rotation.x=-.9;return g};

/* ---------------- relevo do conto 2 ---------------- */
const CT_SC={x:-20,z:-20},CT_PH=8;
const H2=(x,z)=>{const d=Math.hypot((x+8)*.9,z+20);let h=11*(1-ctS(28,76,d))-2.4;h+=30*Math.exp(-((x+2)**2+(z+80)**2)/900);h+=10*Math.exp(-((x-18)**2+(z+44)**2)/150);
 h+=Math.sin(x*.21)*Math.cos(z*.17)*.7+Math.sin(x*.07+z*.11)*1.1;const dc=Math.hypot(x-28,z-30);h=lerp(h,-.8+Math.max(0,dc-4)*.05,1-ctS(9,24,dc));
 const dp=Math.hypot(x-CT_SC.x,z-CT_SC.z);return lerp(h,CT_PH,1-ctS(13,19,dp))};
const P2=(x,z,dy=0)=>[x,Math.max(H2(x,z),-.25)+dy,z];
const ctSeat=k=>{const a=PI*(.12+k/6*.76);return[CT_SC.x+Math.cos(a)*9,CT_SC.z-Math.sin(a)*9]};
const ctSeatFace=k=>{const s=ctSeat(k);return Math.atan2(CT_SC.x-s[0],CT_SC.z+4-s[1])};
const CT_BC=[-19,-12],CT_CV=[18,-35],CT_MT=[-6,-3];
const O=(p,az,el,d)=>[p[0],p[1],p[2],az,el,d];
const S6=ctSeat(6),S6F=ctSeatFace(6);

/* ---------------- textos e câmeras (alvo x,y,z, ângulo, elevação, distância) ---------------- */
const CT_JP=[8,0,-14],CTA=-700,CTX=700;
const HAR=(x,z)=>{const lz=z,lx=x-CTA;let h=lz>9?-1.6:-1.6+(9-lz)*.22;h=Math.min(h,2.4)+ctS(-14,-60,lz)*26*(1+.25*Math.sin(lx*.08));h+=Math.sin(lx*.4)*.1;return h};
/* abre um conto de qualquer lugar do site (antes da cena existir, guarda o pedido) */
EL.conto=id=>{EL.ctWant=id;go('contos')};
const CONTOS=[
 {id:'descoberta',t:'A ilha que olhou de volta',k:'見つけた島',ano:'1837',beats:[
  {lay:'title',env:'jpAlba',c:[O([2,3,4],PI-.25,.16,44),O([2,3,4],PI-.05,.12,36)]},
  {txt:'Primavera de 1837. Havia dois anos que o naturalista francês Étienne Elisíos vivia numa vila de pescadores na costa do Japão, desenhando tudo o que crescia ali.',env:'jpAlba',lay:'l',c:[O([8,1.7,-16.2],PI+.75,.1,5),O([8,1.6,-16.2],PI+.45,.06,3.6)]},
  {txt:'Naquela manhã o mar ficou *quieto demais*. Os pássaros calaram. A água começou a recuar da praia, devagar, como quem respira fundo antes de falar.',env:'jpQuieto',lay:'r',fx:{bars:.7,rumble:.4,shake:.04},c:[O([4,1.6,-40],.1,.035,50),O([4,1.4,-40],.03,.025,45)]},
  {txt:'E então, no horizonte, *a terra subiu do mar*.',env:'jpQuieto',lay:'full',act:{t:'hold',l:'Segure para a terra subir',ok:'A ilha nasceu'},fx:{bars:1,shake:.5,rumble:1,flash:.12},c:[O([4,30,-200],.025,-.128,212),O([4,34,-200],0,-.145,200)]},
  {txt:'Montanhas, florestas, rios caindo em cascata. Uma ilha inteira, *nascida em minutos*, onde antes só havia água.',env:'milagre',lay:'l',fx:{rumble:.5,shake:.12},c:[O([0,30,-262],.16,-.04,240),O([0,24,-262],-.04,-.03,205)]},
  {txt:'Os pescadores largaram as redes. Um a um, ajoelharam-se na areia. Ninguém gritou. Era um milagre, e *milagres se recebem em silêncio*.',env:'milagre',lay:'r',c:[O([-2,1.5,-6],.45,.1,17),O([-2,1.5,-6],.3,.08,15)]},
  {txt:'Étienne não se ajoelhou. Abriu o caderno, desenhou o contorno da ilha nova e escreveu embaixo, com a mão tremendo, “*Preciso ver.*”',env:'milagre',lay:'l',act:{t:'draw',l:'Desenhe o contorno da ilha, como ele fez',ok:'Preciso ver.'},c:[O([8,2.6,-15.4],PI+.5,.06,3.4),O([8,2.65,-15.4],PI+.25,.04,2.5)]},
  {txt:'Dias depois, partiu num veleiro com os poucos homens que aceitaram ir. Os pescadores ficaram na praia, olhando, até a *vela sumir*.',env:'jpTarde',lay:'r',c:[O([7,1.9,-80],-.07,.012,99),O([8,2.1,-80],-.045,.01,96)]},
  {txt:'A ilha o esperava *coberta de névoa*, verde, alta e silenciosa. Ele desceu sozinho no barco a remo, com o caderno, a bolsa e os óculos embaçados de sal.',env:'nevoa',lay:'l',c:[O([CTA,4,-4],.15,.12,42),O([CTA,2.2,-2],.3,.08,14)]},
  {txt:'Durante semanas desenhou tudo, árvores que cresciam em espiral, bichos que mudavam de jeito de um mês para o outro, água que subia o morro nas noites de *lua azul*.',env:'mata',lay:'r',c:[O([CTA-3,HAR(CTA-4,-22)+1.4,-23],-.4,.15,10.5),O([CTA-3,HAR(CTA-4,-22)+1.2,-23],-.05,.1,8)]},
  {txt:'Foi numa caverna, no fundo da ilha, que achou *as pedras*. Brilhavam como se respirassem. E ficavam mais claras quando ele chegava perto.',env:'caverna',lay:'l',fx:{bars:.5},c:[O([CTX,1.4,-4],.5,.12,9),O([CTX+.6,1.2,-10],.15,.1,5.5)]},
  {txt:'Procurou outras por toda parte, nas praias, nas trilhas, nos campos. Só as encontrou ali, no *escuro das cavernas*.',env:'caverna',lay:'r',c:[O([CTX+1.4,.7,-12.6],-.7,.22,3.2),O([CTX+1.4,.7,-12.6],-.3,.16,2.6)]},
  {txt:'Na última página do caderno escreveu, “Não fui eu que achei esta ilha. *Ela me deixou chegar.*” Ele nunca voltou ao Japão. Ficou.',env:'fim1',lay:'end',c:[O([CTA+3,HAR(CTA+3,-2)+1.3,-2],PI+.55,.1,5),O([CTA+3,HAR(CTA+3,-2)+3.2,-2],PI+.3,.04,15)]}]},
 {id:'amargo',t:'O Guardião Amargo',k:'苦い守護者',ano:'c. 1855',beats:[
  {lay:'title',env:'crepusculo',c:[O(P2(-4,-18),.7,.36,120),O(P2(-4,-18),.45,.3,100)]},
  {txt:'Antes das três chamas que ardem hoje na Praça dos Sete Assentos, eram quatro os Guardiões. O do sétimo assento era chamado de *Anômalo*.',env:'crepusculo',lay:'l',c:[O([CT_SC.x,CT_PH+1.6,CT_SC.z-2],.5,.28,24),O([CT_SC.x,CT_PH+1.6,CT_SC.z-2],-.2,.24,21)]},
  {txt:'Não por ser estranho, mas por ser único. Corpo forte e ágil, a energia anômala correndo nele como em ninguém. Sozinho, seus ataques *desfaziam exércitos*.',env:'crepusculo',lay:'r',fx:{rumble:.3},c:[O([S6[0],CT_PH+1.9,S6[1]],S6F-.5,.02,6.5),O([S6[0],CT_PH+2.1,S6[1]],S6F-.15,-.02,4.6)]},
  {txt:'A ilha começou a receber gente de fora. Só entrava quem provasse ser capaz de suportá-la. *Alguns homens provaram.*',env:'dia2',lay:'l',c:[O(P2(22,17,1.3),.75,.14,17),O(P2(22,17,1.3),.55,.1,12)]},
  {txt:'*Eram ladrões.* Talentosos, pacientes, educados. Queriam as pedras que vinham das ruínas.',env:'noite2',lay:'r',fx:{bars:.5},c:[O(P2(18,-28,1.2),.55,.32,18),O(P2(18,-28,1.2),.3,.26,14)]},
  {txt:'Naquela noite, o Anômalo *os viu* saindo da caverna. Os sacos brilhavam.',env:'noite2',lay:'full',act:{t:'lamp',l:'Mova a luz e procure quem sai da caverna',ok:'Os sacos brilhavam'},fx:{bars:1,rumble:.5},c:[O(P2(16,-31,1.6),1.05,.14,17),O(P2(16,-30,1.5),1.25,.1,13)]},
  {txt:'*A traição.* A ousadia de ferir a ilha. A raiva subiu nele como uma maré negra.',env:'furia',lay:'l',act:{t:'hold',l:'Segure e sinta a raiva subir',ok:'Maré negra'},fx:{bars:1,red:.8,shake:.22,rumble:1},c:[O(P2(18,-45,2.05),.05,.02,3.6),O(P2(18,-45,2.05),-.05,-.01,2.4)]},
  {txt:'Com a lança em punho, *ele os caçou*. Um por um.',env:'furia',lay:'full',fx:{red:.6,shake:.35,flash:.4,rumble:1},c:[O(P2(11.6,-19.6,1.2),.62,.13,10.5),O(P2(11.6,-19.6,1.2),.38,.09,8.5)]},
  {txt:'Os homens fugiram pela mata. Atrás deles vinha uma ameaça gigante e, atrás dela, uma energia enorme, como *uma segunda sombra*.',env:'furia',lay:'r',fx:{red:.4,shake:.15,rumble:.8,bars:.6},c:[O(P2(6,-14,2.4),-.95,.16,17),O(P2(3,-11,2.4),-.75,.12,15)]},
  {txt:'Os outros Guardiões ouviram o estrondo. Mas foram *os ladrões* que eles encontraram primeiro.',env:'noite2',lay:'l',c:[O(P2(CT_MT[0],CT_MT[1],1.2),.85,.22,13),O(P2(CT_MT[0],CT_MT[1],1.2),.55,.18,10)]},
  {txt:'— Ele enlouqueceu — *mentiram*. — Nos atacou sem motivo. Os Guardiões acreditaram. Foram protegê-los, e tentar acalmar o amigo.',env:'noite2',lay:'r',c:[O(P2(CT_MT[0]+1,CT_MT[1]+1.4,1.6),-.55,.08,6),O(P2(CT_MT[0]+1,CT_MT[1]+1.4,1.6),-.3,.06,5)]},
  {txt:'Nada funcionou. A raiva era imensa. *Três contra um*, a luta rasgou a noite.',env:'batalha',lay:'full',fx:{shake:.3,red:.35,flash:.22,rumble:1,bars:.8},c:[O([CT_BC[0],CT_PH+1.7,CT_BC[1]],.35,.2,15),O([CT_BC[0],CT_PH+1.7,CT_BC[1]],1.15,.15,12.5)]},
  {txt:'O Anômalo caiu, *gravemente ferido*.',env:'queda',lay:'full',fx:{bars:1},c:[O([CT_BC[0],CT_PH+1.1,CT_BC[1]],.5,.04,4.6),O([CT_BC[0],CT_PH+1.1,CT_BC[1]],.35,.02,3.4)]},
  {txt:'Fugiu levando consigo as pedras que havia na superfície, para *as cavernas do mundo oco*. Assim ninguém mais conheceria de verdade as pedras da ilha.',env:'abismo',lay:'l',fx:{rumble:.6},c:[O(P2(CT_CV[0]-2,CT_CV[1]+8,3),-1.2,.07,29),O(P2(CT_CV[0]-1,CT_CV[1]+5,3),-1,.05,22)]},
  {txt:'O sétimo assento foi *raspado a cinzel*. Há quem diga que ele ainda está lá embaixo, nas camadas do Érebo, guardando o que levou.',env:'alvorada',lay:'end',c:[O([S6[0],CT_PH+1,S6[1]],S6F+.2,.18,5),O([S6[0],CT_PH+1,S6[1]],S6F+.5,.3,14)]}]},
 {id:'baleias',t:'Ninguém nada sozinho',k:'一人で泳ぐ者はいない',ano:'conto das crianças',beats:[
  {lay:'title',env:'fogueira',pt:[[9,3.4,10],[0,.8,0],[7,2.8,8],[0,.8,0]]},
  {txt:'Na praia de Shiohama, quando as crianças não querem dormir, a vó do cais conta a história da pequena *Nami*.',env:'fogueira',lay:'l',pt:[[4.2,1.9,4.6],[0,.7,0],[-3.8,1.8,4.4],[0,.7,0]]},
  {txt:'Numa noite de tempestade, uma baleia pequenina se perdeu da mãe. Quando o mar acalmou, ela estava sozinha num *azul grande demais*.',env:'tempestade',lay:'r',fx:{bars:.6,shake:.05},pt:[[8,3,150],[0,0,160],[5,1.4,154],[0,0,160]]},
  {txt:'Quem a achou primeiro foi a *Velha Tartaruga*. — Eu sou lenta — disse —, mas sei o caminho. Vem comigo.',env:'cinza',lay:'l',pt:[[6,1.6,150],[0,-.2,158],[4,1.2,144],[0,-.2,152]]},
  {txt:'No meio do caminho chegaram os golfinhos, rindo e pulando. — A gente é rápido! *A gente leva recado!* E foram na frente, avisando o mar inteiro.',env:'cinza',lay:'r',pt:[[10,3,140],[0,.5,146],[8,3,128],[0,.5,136]]},
  {txt:'O recado chegou à família das baleias grandes. Nenhuma delas era mãe da Nami. Mesmo assim, *todas viraram para ela*.',env:'dourado',lay:'full',act:{t:'tap',n:3,l:'Toque três vezes para chamar as baleias',ok:'Todas viraram'},pt:[[-20,13,150],[0,0,116],[-12,10,141],[0,0,116]]},
  {txt:'— *Aqui ninguém nada sozinho* — disse a baleia mais velha. E puseram Nami no meio, onde a água é mais quentinha.',env:'dourado',lay:'l',pt:[[18,6,118],[0,0,112],[16,4,98],[0,0,98]]},
  {txt:'Nami cresceu. E um dia, quando um golfinho pequeno apareceu perdido, foi ela quem *virou primeiro*.',env:'dia3',lay:'r',pt:[[17,6,90],[1,0,74],[13,4.5,78],[1,0,64]]},
  {txt:'— *Família é quem vira para você* quando você está perdido — termina a vó. — Por isso, nesta ilha, ninguém fica sozinho. E as crianças dormem ouvindo as baleias respirando lá fora.',env:'fogueira',lay:'end',pt:[[.6,2,-5.8],[0,.6,2.5],[-3,5,-10],[12,0,30]]}]}];
const CT_ENV={
 jpAlba:{bg:'#f2c9a4',fog:['#f0cfae',120,1500],hemi:['#ffe9d0','#4a5a70',.8],sun:['#ffc890',1,[60,30,80]],sea:'#4f87a0'},
 jpQuieto:{bg:'#d9d2bc',fog:['#d8d0bc',120,1500],hemi:['#f4ecd8','#4a4a55',.62],sun:['#fff0d0',.9,[-25,32,-140]],sea:'#5a8a98'},
 milagre:{bg:'#eec08a',fog:['#eec89a',160,1700],hemi:['#fff2d8','#4a4a48',.6],sun:['#ffd88a',1,[-40,45,-140]],sea:'#5a92a8'},
 jpTarde:{bg:'#a9cfe6',fog:['#bcd8e8',140,1500],hemi:['#fff6e4','#556a50',.7],sun:['#fff0d0',1,[40,60,50]],sea:'#3f8fb0'},
 nevoa:{bg:'#c8d6d4',fog:['#c8d6d4',20,170],hemi:['#f0f6f4','#4a5a50',.85],sun:['#fff6e8',.7,[30,50,40]],sea:'#4a8a98'},
 mata:{bg:'#a9d6ef',fog:['#bfe0e0',40,220],hemi:['#fff6e4','#4a6a40',.75],sun:['#fff4dc',1.15,[30,70,20]],sea:'#3a8fb4'},
 caverna:{bg:'#04060c',fog:['#04060c',10,70],hemi:['#3a4a70','#05060a',.3],sun:['#6a8aff',.12,[0,40,40]],sea:'#0a1a2a'},
 fim1:{bg:'#0c1530',fog:['#0c1530',40,240],hemi:['#4a5a90','#0a1020',.45],sun:['#9fb4ff',.35,[-30,50,30]],sea:'#0f2a44'},
 crepusculo:{bg:'#d98a6a',fog:['#c98a78',60,320],hemi:['#ffd0b0','#3a2a40',.72],sun:['#ff9a5a',1,[60,18,30]],sea:'#3a5a7a'},
 dia2:{bg:'#a9d6ef',fog:['#bfe0f0',80,380],hemi:['#fff6e4','#556a50',.72],sun:['#fff4dc',1.1,[30,70,40]],sea:'#3a8fb4'},
 noite2:{bg:'#0a1228',fog:['#0a1228',30,200],hemi:['#4a5a90','#080c18',.32],sun:['#9fb4ff',.28,[30,50,60]],sea:'#0e2440'},
 furia:{bg:'#1c0a18',fog:['#24081a',30,170],hemi:['#8a4a7a','#0c0614',.34],sun:['#ff6a8a',.35,[-20,40,40]],sea:'#1a0e24'},
 batalha:{bg:'#1a1030',fog:['#1a1030',30,180],hemi:['#6a50a0','#0c0814',.38],sun:['#c8a0ff',.5,[-20,40,40]],sea:'#140f2e'},
 queda:{bg:'#07060c',fog:['#07060c',10,90],hemi:['#4a4060','#05040a',.4],sun:['#8a80b0',.25,[-20,40,40]],sea:'#0a0a14'},
 abismo:{bg:'#0d0a1e',fog:['#0d0a1e',30,200],hemi:['#5a4a90','#08060e',.5],sun:['#a08aff',.4,[-20,40,40]],sea:'#0c0c22'},
 alvorada:{bg:'#e8c4b0',fog:['#e8d0c0',60,300],hemi:['#fff0e0','#4a4a5a',.82],sun:['#ffd0a0',1,[-40,25,60]],sea:'#5a8aa0'},
 fogueira:{bg:'#0e1a3a',fog:['#0e1a3a',30,170],hemi:['#4a5a90','#0a0e1c',.45],sun:['#b8c8ff',.45,[-40,50,60]],sea:'#0c2440'},
 tempestade:{bg:'#2c3644',fog:['#2c3644',18,110],hemi:['#8a9ab0','#1e2430',.75],sun:['#9aaabb',.3,[10,60,10]],sea:'#1a3040'},
 cinza:{bg:'#9fb4c4',fog:['#a8bccb',30,170],hemi:['#e8f0f8','#3a5060',.75],sun:['#fff0e0',.8,[30,50,40]],sea:'#3a7894'},
 dourado:{bg:'#f0b878',fog:['#f0c08a',40,220],hemi:['#ffe0b8','#3a4060',.7],sun:['#ffb060',1.1,[-60,14,-40]],sea:'#4a7a98'},
 dia3:{bg:'#a9d6ef',fog:['#bfe0f0',50,240],hemi:['#fff6e4','#3a6080',.85],sun:['#fff4dc',1.2,[30,70,20]],sea:'#2f8ab4'}};

/* ---------------- som: arquivos do Gemini se existirem; senão, um fundo sonoro gerado aqui ---------------- */
const CT_AU={on:localStorage.getItem('ctSom')==='1',ctx:null,man:null,mus:null,vo:null,pad:null,tale:null,beat:-1,rumble:0};
const ctMan=()=>CT_AU.man||(CT_AU.man=fetch('audio/contos/manifest.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).catch(()=>({})));
const CT_CH={descoberta:[110,164.8,220,277.2],amargo:[98,146.8,155.6,233.1],baleias:[130.8,196,261.6,329.6]};
function ctPad(){const A=CT_AU;if(A.pad)return A.pad;const c=A.ctx,out=c.createGain();out.gain.value=0;out.connect(c.destination);
 const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=700;lp.connect(out);const osc=[0,1,2,3].map(j=>{const o=c.createOscillator(),g=c.createGain();o.type=j%2?'triangle':'sine';g.gain.value=j===0?.16:.08;o.connect(g);g.connect(lp);o.start();return o});
 const nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const ns=c.createBufferSource();ns.buffer=nb;ns.loop=true;const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=380;bp.Q.value=.6;const wg=c.createGain();wg.gain.value=.05;ns.connect(bp);bp.connect(wg);wg.connect(out);ns.start();
 const rs=c.createBufferSource();rs.buffer=nb;rs.loop=true;const rl=c.createBiquadFilter();rl.type='lowpass';rl.frequency.value=90;const rg=c.createGain();rg.gain.value=0;rs.connect(rl);rl.connect(rg);rg.connect(out);rs.start();
 const ro=c.createOscillator();ro.frequency.value=38;const rog=c.createGain();rog.gain.value=0;ro.connect(rog);rog.connect(out);ro.start();
 A.pad={out,osc,wg,rg,rog};return A.pad}
function ctSound(tale){const A=CT_AU;if(!A.on){if(A.pad)A.pad.out.gain.setTargetAtTime(0,A.ctx.currentTime,.4);if(A.mus)A.mus.pause();if(A.vo)A.vo.pause();if(window.speechSynthesis)speechSynthesis.cancel();return}
 if(!A.ctx)A.ctx=new(window.AudioContext||window.webkitAudioContext)();if(A.ctx.state==='suspended')A.ctx.resume();
 ctMan().then(M=>{const m=M[tale]||{};if(A.mus&&A.tale!==tale){A.mus.pause();A.mus=null}A.tale=tale;
  if(m.musica){if(!A.mus){A.mus=new Audio('audio/contos/'+tale+'/musica.mp3');A.mus.loop=true;A.mus.volume=.55}A.mus.play().catch(()=>{});if(A.pad)A.pad.out.gain.setTargetAtTime(0,A.ctx.currentTime,.5)}
  else{const P=ctPad(),t=A.ctx.currentTime;(CT_CH[tale]||CT_CH.descoberta).forEach((f,j)=>P.osc[j].frequency.setTargetAtTime(f,t,.8));P.out.gain.setTargetAtTime(.5,t,1.2)}})}
function ctVoice(tale,i,txt){txt=String(txt||'').replace(/\*/g,'');const A=CT_AU;if(!A.on)return;if(A.vo){A.vo.pause();A.vo=null}if(window.speechSynthesis)speechSynthesis.cancel();if(!txt)return;
 ctMan().then(M=>{const m=M[tale]||{};if(m.voz){A.vo=new Audio('audio/contos/'+tale+'/'+String(i).padStart(2,'0')+'.mp3');A.vo.volume=1;A.vo.play().catch(()=>{});return}
  if(!window.speechSynthesis)return;const u=new SpeechSynthesisUtterance(txt.replace(/[—“”]/g,' '));const vs=speechSynthesis.getVoices().filter(v=>/^pt/i.test(v.lang));
  u.voice=vs.find(v=>/natural|online|google/i.test(v.name)&&/BR/i.test(v.lang))||vs.find(v=>/BR/i.test(v.lang))||vs[0]||null;u.lang='pt-BR';u.rate=.9;u.pitch=tale==='amargo'?.8:.95;speechSynthesis.speak(u)})}

EL.def('contos',{title:'Contos da Ilha',parent:'biblioteca',kana:'島の昔話',sub:'Três histórias que a ilha conta',desc:'Role a página para a história andar.',lore:'contos',seed:203,noHint:true,
build(w){const s=w.scene;w.min=.2;w.max=2000;w.polar=[.01,PI-.01];w.home={p:[26,6,118],t:[8,3,70]};w.bloom=.3;w.bound=null;
 s.background=C('#0c1530');s.fog=new THREE.Fog('#0c1530',40,200);
 const hemi=new THREE.HemisphereLight(0xffffff,0x334455,.7);s.add(hemi);const sun=new THREE.DirectionalLight(0xffffff,1);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-40,right:40,top:40,bottom:-40,near:1,far:400});sun.shadow.bias=-.0006;s.add(sun,sun.target);
 const flash=new THREE.PointLight(0xc8a0ff,0,70,2);s.add(flash);
 const seaM=std('#3a8fb4',{roughness:.22,metalness:.25,transparent:true,opacity:.88});seaM.userData.noTx=1;const sea=mesh(new THREE.PlaneGeometry(3000,3000).rotateX(-PI/2),seaM,[0,0,0],false);sea.receiveShadow=true;s.add(sea);
 const glint=pts(1200,()=>[rr(-200,200),.06,rr(-200,200),'#ffffff'],.35,{opacity:.5});s.add(glint);
 const stars=pts(900,()=>{const a=rnd()*TAU,e=rr(.08,1.4),r=900;return[Math.cos(a)*Math.cos(e)*r,Math.sin(e)*r,Math.sin(a)*Math.cos(e)*r,any(['#ffffff','#dfe6ff','#fff2d0'])]},2.4,{opacity:0,fog:false});s.add(stars);
 const G=[0,1,2].map(()=>{const g=new THREE.Group();g.visible=false;s.add(g);return g});
 const CT_PEOPLE=[];const mk=(g,id,o)=>{const A=TOON.make(g,'contos',id,o);if(!(o&&o.ghost))CT_PEOPLE.push(A);return A};

 /* ================= 1. A ilha que olhou de volta ================= */
 const A1={};{const g=G[0];
  const hJP=(x,z)=>{let h=z<-2?Math.max(-2.6,(z+2)*.34):Math.min(1.5,(z+2)*.17);h+=ctS(32,80,z)*18*(1+.3*Math.sin(x*.05));h+=Math.sin(x*.3)*.06;return h};
  ctTerrain(g,0,60,420,150,140,60,hJP,(h,ny)=>h<1.2?'#e8d6a8':ny<.8?'#7a7468':'#6a9a4e');
  [[-24,22,.1],[-13,27,-.1],[0,24,0],[13,28,.15],[25,23,-.1],[-34,31,.2],[34,33,0],[-4,38,.1]].forEach(([x,z,r])=>ctMinka(g,x,hJP(x,z),z,PI+r,1));
  ctTorii(g,-6,hJP(-6,9),9,0,1.1);[[-18,12],[19,14],[-36,15],[38,17],[-9,33],[7,37],[-28,40],[24,42]].forEach(([x,z])=>ctPine(g,x,hJP(x,z),z,rr(1,1.4)));
  {const dk=ctTM('#6a4e36');g.add(mesh(new THREE.BoxGeometry(2.4,.2,19),dk,[8,.9,-7]));for(let z=1;z>-17;z-=3)[-1,1].forEach(sx=>g.add(mesh(new THREE.CylinderGeometry(.12,.12,3,6),ctTM('#4a3426'),[8+sx*1.05,-.5,z])))}
  A1.rb=[[-6,-4,.3],[-12,-3,-.2],[16,-5,.1],[-18,-2,.4]].map(([x,z,r])=>{const b=ctRowboat();b.position.set(x,.1,z);b.rotation.y=PI/2+r;b.scale.setScalar(1.1);b.userData.f=hJP(x,z)+.2;g.add(b);return b});
  // pássaros que fogem do mar quando ele fica quieto
  A1.birds=[];{const bm=TOON.mat({color:'#2a2a30',side:THREE.DoubleSide});for(let k=0;k<16;k++){const b=new THREE.Group();[-1,1].forEach(sx=>{const wg=new THREE.Group();const p=mesh(new THREE.PlaneGeometry(.55,.16),bm,[sx*.28,0,0],false);p.rotation.x=-PI/2;wg.add(p);b.add(wg);b['w'+(sx>0?'D':'E')]=wg});b.add(mesh(new THREE.SphereGeometry(.09,6,4),bm,[0,0,0],false));b.userData.o=[rr(-26,26),rr(2.5,7),rr(-34,-12),rr(.8,1.3),rnd()*6];b.visible=false;g.add(b);A1.birds.push(b)}}
  [[-16,6],[18,7]].forEach(([x,z])=>{const f=group(g,[x,hJP(x,z),z]);[-1.4,1.4].forEach(px=>f.add(mesh(new THREE.CylinderGeometry(.06,.06,2.2,5),ctTM('#5a4030'),[px,1.1,0])));f.add(mesh(new THREE.PlaneGeometry(2.8,1.6),TOON.mat({color:'#3a3a40',side:THREE.DoubleSide,transparent:true,opacity:.75}),[0,1.3,0]))});
  // a ilha que nasce
  A1.isl=group(g,[0,-90,-262]);{const ig=new THREE.IcosahedronGeometry(1,4),p=ig.attributes.position,c=new Float32Array(p.count*3),cc=new THREE.Color();
   for(let i=0;i<p.count;i++){const v=V(p.getX(i),p.getY(i),p.getZ(i)).normalize();const n=1+.18*Math.sin(v.x*7)*Math.cos(v.z*6)+.1*Math.sin(v.y*11+v.x*5);p.setXYZ(i,v.x*n,v.y*n,v.z*n);
    cc.set(v.y>.75?'#9a9488':v.y>.2?'#4f8f43':'#c8b88a');c[i*3]=cc.r;c[i*3+1]=cc.g;c[i*3+2]=cc.b}
   ig.computeVertexNormals();ig.setAttribute('color',new THREE.BufferAttribute(c,3));const mm=new THREE.Mesh(ig,TOON.mat({vertexColors:true,flatShading:true}));mm.scale.set(150,95,110);mm.position.y=-20;A1.isl.add(mm);
   [[-40,70,-10,34,60],[10,82,-25,40,74],[50,62,-5,30,50]].forEach(([x,y,z,r,h])=>{const pk=mesh(new THREE.ConeGeometry(r,h,7),TOON.mat({color:'#7a8a6a',flatShading:true}),[x,y,z]);pk.rotation.y=rnd();A1.isl.add(pk);const sn=mesh(new THREE.ConeGeometry(r*.32,h*.3,7),TOON.mat({color:'#a8a294',flatShading:true}),[x,y+h*.36,z]);sn.rotation.y=pk.rotation.y;A1.isl.add(sn)});
   for(let k=0;k<70;k++){const a=rr(-1.2,1.2)+PI/2,e=rr(.15,.6);const x=Math.cos(a)*Math.cos(e)*150*1.02,y=Math.sin(e)*85-20,z=Math.sin(a)*Math.cos(e)*110;const t=mesh(new THREE.ConeGeometry(rr(4,7),rr(10,16),6),ctTM(any(['#3f7f3a','#4f8f43','#2f6f3a'])),[x,y+4,z]);A1.isl.add(t)}
   {const cv=document.createElement('canvas');cv.width=64;cv.height=256;const cx=cv.getContext('2d');cx.fillStyle='rgba(95,135,165,.9)';cx.fillRect(0,0,64,256);for(let k=0;k<70;k++){cx.fillStyle=rnd()<.55?'rgba(255,255,255,.95)':'rgba(40,70,100,.8)';cx.fillRect(rr(0,62),rr(0,256),rr(1,4),rr(30,110))}
    A1.fallT=new THREE.CanvasTexture(cv);A1.fallT.wrapS=A1.fallT.wrapT=THREE.RepeatWrapping;A1.fallT.repeat.set(1,2)}
   A1.isl.updateMatrixWorld(true);const rc=new THREE.Raycaster(),ip=A1.isl.position;
   A1.falls=[[-34,12],[8,15],[44,11]].map(([x,W])=>{const P=[];for(let y=52;y>=-1;y-=3){rc.set(V(x+ip.x,y+ip.y,ip.z+400),V(0,0,-1));const h=rc.intersectObject(mm)[0];if(h)P.push([y,h.point.z-ip.z+1.6])}
    const geo=new THREE.BufferGeometry(),pos=[],uv=[],ix=[];P.forEach(([y,z],j)=>{const w=W*(.7+.3*j/P.length);pos.push(x-w/2,y,z,x+w/2,y,z);const v=1-j/(P.length-1);uv.push(0,v,1,v);if(j){const a=(j-1)*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}});
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();
    const f=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:A1.fallT,transparent:true,opacity:.95,side:THREE.DoubleSide,depthWrite:false}));A1.isl.add(f);
    const fo=mesh(new THREE.CircleGeometry(W*.9,16).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.8,depthWrite:false}),[x,.3,(P.length?P[P.length-1][1]:100)+2],false);fo.scale.z=.45;A1.isl.add(fo);f.userData.fo=fo;return f})}
  A1.spray=pts(1400,()=>{const a=rnd()*TAU,r=rr(120,175);return[Math.cos(a)*r,rr(0,18),Math.sin(a)*r*.8-262,any(['#ffffff','#eaf2f8'])]},1.4,{opacity:0,blending:THREE.NormalBlending});g.add(A1.spray);
  A1.ring=ctRing(g,'#ffffff');A1.ring.geometry=new THREE.TorusGeometry(1,.008,4,120);A1.ring.position.set(0,.4,-262);
  A1.ship=ctBrig(.9);g.add(A1.ship);
  // aldeões
  const VL=[['aldeao',[-10,4]],['aldea',[-7,6]],['crianca',[-5.4,5.2]],['aldeao',[-2,3.6]],['aldea',[1,5.6]],['aldeao',[3.8,4]],['crianca',[2.4,7.4]],['aldea',[-12.6,7]],['aldeao',[-14.5,4.6]],['aldea',[5.8,6.8]]];
  const CL=[['#3a4a6a','#6a4a3a'],['#3a4a6a','#4a5a4a'],['#6a3a4a','#3a5a7a'],['#d8603a','#4a8ac0'],['#3a4a6a','#5a5a6a'],['#6a3a4a','#7a5a3a']];
  A1.vil=VL.map(([id,[x,z]],j)=>{const sw=j>1?[CL[j%CL.length]]:null;const A=mk(g,id,{swap:sw});ctAt(A,[x,hJP(x,z),z],PI+rr(-.25,.25));A.ph=rnd()*6;return A});
  A1.et=mk(g,'etienne',{onReady:A=>{A.book=ctBook();TOON.hand(A,'E',A.book);A.lamp=ctLantern();TOON.hand(A,'D',A.lamp)}});A1.row=ctRowboat();g.add(A1.row);
  // chegada (outra ilha, longe da costa japonesa)
  const hAR=HAR;
  ctTerrain(g,CTA,-40,200,140,90,70,hAR,(h,ny)=>h<1.4?'#e8d6a8':ny<.7?'#7b7a72':'#4f8f43');
  for(let i=0;i<46;i++){const x=CTA+rr(-60,60),z=rr(-60,-10);if(Math.hypot(x-CTA+4,z+22)<5)continue;(rnd()<.35?ctSpiral:ctTree)(g,x,hAR(x,z)-.2,z,rr(1,1.5))}
  ctSpiral(g,CTA-7,hAR(CTA-7,-24),-24,1.3);ctSpiral(g,CTA-1,hAR(CTA-1,-26),-26,1.1);ctRock(g,CTA-4,hAR(CTA-4,-22)+.1,-22,.7,.5,.7);ctRock(g,CTA+3,hAR(CTA+3,-2)+.05,-2,.7,.45,.7);
  A1.mist=pts(500,()=>[CTA+rr(-80,80),rr(1,22),rr(-80,10),'#ffffff'],9,{opacity:.0,blending:THREE.NormalBlending});g.add(A1.mist);
  A1.deer=faMake(w,g,'cervo',{sc:1});
  A1.moon=mesh(new THREE.SphereGeometry(9,20,14),new THREE.MeshBasicMaterial({color:'#f4efe0',fog:false}),[CTA+40,70,260],false);g.add(A1.moon);
  // caverna
  {const cg=new THREE.IcosahedronGeometry(1,3),p=cg.attributes.position;for(let i=0;i<p.count;i++){const n=1+rr(-.12,.12);p.setXYZ(i,p.getX(i)*n,p.getY(i)*n,p.getZ(i)*n)}cg.computeVertexNormals();
   const cv=new THREE.Mesh(cg,TOON.mat({color:'#2a2a36',side:THREE.BackSide,flatShading:true}));cv.scale.set(20,11,34);cv.position.set(CTX,2,-8);g.add(cv);
   g.add(mesh(new THREE.CircleGeometry(24,40).rotateX(-PI/2),TOON.mat({color:'#24242e'}),[CTX,0,-8]));
   for(let k=0;k<40;k++){const x=CTX+rr(-14,14),z=rr(-30,14);const st=mesh(new THREE.ConeGeometry(rr(.2,.6),rr(1.4,4),5),TOON.mat({color:'#3a3a48',flatShading:true}),[x,rr(8,11),z]);st.rotation.x=PI;g.add(st)}
   g.add(mesh(new THREE.CircleGeometry(4,30),new THREE.MeshBasicMaterial({color:'#dfeeff',fog:false}),[CTX,3,24],false));
   A1.stM=glowM('#8ff3ff',.5);A1.cr=[[CTX-5,-14,7],[CTX+2.4,-13,6],[CTX+6,-20,9],[CTX-2,-22,8],[CTX+.5,-9,4],[CTX-7,-6,5],[CTX+7,-8,6]].map(([x,z,n])=>ctCrystals(g,x,0,z,n,1.2,A1.stM));
   A1.cl=[[CTX-3,-16],[CTX+4,-14],[CTX,-24]].map(([x,z])=>{const l=new THREE.PointLight(0x8ff3ff,0,18,2);l.position.set(x,1.5,z);g.add(l);return l});
   A1.motes=pts(240,()=>[CTX+rr(-12,12),rr(0,7),rr(-26,4),'#8ff3ff'],.18,{opacity:0});g.add(A1.motes)}
  A1.anim=(i,k,now,P)=>{const e=ctE(k),r={};const E=A1.et,f0=8,deckY=1.0;
   // ilha subindo: tremor que cresce com ela, e um baque quando ela termina de nascer
   const rise=i<3?0:i===3?ctS(.02,.8,k)*.72:i===4?.72+.28*ctS(0,.7,k):1;A1.isl.position.y=lerp(-160,0,rise);A1.isl.visible=i>=3&&i<=7;A1.isl.rotation.z=i===3?Math.sin(now*9)*.004*k:0;
   if(i===3)r.shake=k*.25+(k>0&&k<1?Math.max(0,Math.sin(now*23))*.12*k:0);
   A1.spray.material.opacity=i===3?.25+.5*k:i===4?.6*(1-ctS(.2,.9,k)):0;A1.spray.position.y=-((now*6)%30);
   A1.falls.forEach((f,j)=>{const o=i===4?ctS(.15+j*.12,.55+j*.12,k):i>=5?1:0;f.material.opacity=.95*o;f.userData.fo.material.opacity=.8*o;f.userData.fo.scale.x=1+.08*Math.sin(now*6+j)});A1.fallT.offset.y=(now*.9)%1;
   A1.ring.material.opacity=i===3||i===4?.5*(1-((now*.25)%1)):0;A1.ring.scale.setScalar(160+((now*.25)%1)*240);
   const seaY=i===2?-1.5*e:i===3?-1.5+1.5*ctS(.5,1,k):0;sea.position.y=seaY;A1.rb.forEach((b,j)=>{b.position.y=Math.max(seaY+.1,b.userData.f);b.rotation.z=b.position.y>seaY+.12?.12*(j%2?1:-1):Math.sin(now*1.2+j)*.03});
   // pássaros: o mar se cala e eles fogem para a terra
   A1.birds.forEach((b,j)=>{b.visible=i===2;if(!b.visible)return;const o=b.userData.o,q=clamp(k*1.25-j*.02,0,1);b.position.set(o[0]-q*30*o[3],o[1]+q*9,o[2]+q*34);b.rotation.y=PI+.7;const fl=Math.sin(now*14*o[3]+o[4])*.7;b.wE.rotation.z=fl;b.wD.rotation.z=-fl});
   // aldeões
   A1.vil.forEach((A,j)=>{A.g.visible=i<=7;const kn=i===5?ctS(j*.05,.35+j*.05,k):i===6?1:0;
    if(i===7){A.pose(j===2||j===6?{bracoD:[-2.7,0,-.35+Math.sin(now*7+j)*.35],antebracoD:[-.3],cabeca:[-.1,0,0]}:{cabeca:[-.08,0,0],bracoE:[0,0,.08],bracoD:[0,0,-.08]});return}
    if(i===3||i===4){const q=i===3?ctS(.1,.5,k):1,pt=j%3===0;A.pose({tronco:[-.14*q],cabeca:[-.3*q,0,0],bracoD:pt?[-1.75*q,0,-.15]:[-.35*q,0,-.25],antebracoD:pt?[-.1]:[-.9*q],bracoE:[-.35*q,0,.25],antebracoE:[-.9*q],coxaD:[.25*q],canelaD:[.15*q]});return}
    if(kn>0){const P=TOON.seiza(.55*kn);P.coxaE=[-1.42*kn,0,.08];P.coxaD=[-1.42*kn,0,-.08];P.canelaE=[2.95*kn];P.canelaD=[2.95*kn];P.y=-.66*kn;A.pose(P)}
    else A.pose(i>=2?{cabeca:[-.12+Math.sin(now+j)*.02,0,0],bracoE:[0,0,.06],bracoD:[0,0,-.06]}:{cabeca:[.15,Math.sin(now*.5+A.ph)*.3,0],antebracoE:[-.6],antebracoD:[-.8+Math.sin(now*2+j)*.2]})});
   // Étienne
   E.g.visible=true;A1.row.visible=i>=8&&i!==10&&i!==11;A1.ship.visible=i===7;
   if(i<=1){ctAt(E,[f0,deckY-.53,-16.1],PI);E.pose(TOON.sit({bracoE:[-.9,0,.1],antebracoE:[-.9],bracoD:[-.7,0,-.1],antebracoD:[-1.2+Math.sin(now*6)*.08],cabeca:[.35,0,0]}))}
   else if(i<=4){ctAt(E,[f0,deckY,-15.4],PI);const q=i===2?0:i===3?ctS(.1,.6,k):1;E.pose({cabeca:[-.1-.3*q,i===2?Math.sin(now*.3)*.1:0,0],tronco:[-.08*q],bracoE:[-.3,0,.08],antebracoE:[-.4],bracoD:[0,0,-.1],coxaE:[.3*q],canelaE:[.2*q]})}
   else if(i===5){ctAt(E,[f0,deckY,-15.4],PI);E.pose({cabeca:[-.05,.4,0],bracoE:[-.3,0,.08],antebracoE:[-.5]})}
   else if(i===6){ctAt(E,[f0,deckY,-15.4],PI);E.pose({cabeca:[.28,0,0],bracoE:[-.9,0,.2],antebracoE:[-1],bracoD:[-.8,0,-.1],antebracoD:[-1.1+Math.sin(now*7)*.06]})}
   else if(i===7){E.g.visible=false;A1.ship.position.set(lerp(9,16,e),.0,lerp(-24,-190,e));A1.ship.rotation.y=PI/2-.06;A1.ship.rotation.z=Math.sin(now*.8)*.03}
   else if(i===8){const b=ctS(0,.55,k),rz=lerp(34,3.2,b);A1.row.position.set(CTA+.5,.1+Math.sin(now*1.3)*.05*(1-b),rz);A1.row.rotation.y=PI/2;A1.row.rotation.z=b>=1?.05:0;
    const up=ctS(.55,.66,k);if(up<1){const rw=Math.sin(rz*1.1)*(1-b);ctAt(E,[CTA+.5,lerp(-.35,.12,up),rz+.3],PI);const S=TOON.sit({bracoE:[-.9+rw*.5,0,.1],bracoD:[-.9+rw*.5,0,-.1],antebracoE:[-.5],antebracoD:[-.5],tronco:[.15*rw]});Object.keys(S).forEach(n=>{if(Array.isArray(S[n]))S[n]=S[n].map(v=>v*(1-up))});S.y=-.44*(1-up);E.pose(S)}
    else{const q=ctS(.66,1,k),z=lerp(3.5,-1.5,q);ctAt(E,[CTA+.5,Math.max(hAR(CTA+.5,z),-.3),z],PI);E.pose(ctW(q,5,1))}}
   else if(i===9){A1.row.position.set(CTA+.5,.05,3.2);ctAt(E,[CTA-4,hAR(CTA-4,-22)+.2,-22],PI*.75);E.pose(TOON.sit({y:-.18,bracoE:[-.9,0,.15],antebracoE:[-.9],bracoD:[-.7,0,-.1],antebracoD:[-1.2+Math.sin(now*7)*.08],cabeca:[.3,0,0]}))}
   else if(i===10){const q=ctS(0,.85,k);ctAt(E,[CTX+lerp(0,.6,q),0,lerp(4,-9.2,q)],PI);E.pose(ctW(q,13.2,.8,{bracoD:[-.9,0,-.15],antebracoD:[-.6],cabeca:[.2*q,0,0]}))}
   else if(i===11){ctAt(E,[CTX+1.4,0,-11.4],PI);E.pose({coxaE:[-.05,0,.05],canelaE:[1.5],coxaD:[-1.5,0,-.05],canelaD:[1.5],y:-.47,tronco:[.35],cabeca:[.25,0,0],bracoE:[-1.25,0,.1],antebracoE:[-.15],bracoD:[-.5,0,-.2],antebracoD:[-.5]})}
   else{A1.row.position.set(CTA+.5,.05,3.2);ctAt(E,[CTA+3,hAR(CTA+3,-2)+.16,-2],.3);E.pose(TOON.sit({y:-.12,bracoE:[-.9,0,.15],antebracoE:[-.9],bracoD:[-.6,0,-.1],antebracoD:[-1.1+Math.sin(now*6)*.06],cabeca:[.35,0,0]}))}
   if(E.book)E.book.visible=i<=1||i===6||i===9||i===12;if(E.lamp){E.lamp.visible=i>=10;E.lamp.L.intensity=i>=10?1.6:0}
   // cervo e névoa
   A1.deer.g.visible=i===9;if(i===9){A1.deer.g.position.set(CTA+2+Math.sin(now*.2)*.5,hAR(CTA+2,-27),-27);A1.deer.g.rotation.y=-1.2}
   A1.moon.visible=i===12;A1.mist.material.opacity=i===8?.42:i===9?.06:0;
   // pedras: mais claras quando ele chega perto
   const ep=E.g.position;A1.cr.forEach(c=>c.out.forEach((m,j)=>{const d=Math.hypot(c.g.position.x-ep.x,c.g.position.z-ep.z);m.scale.x=m.scale.z=1+.05*Math.sin(now*2+j)}));
   const near=i===10?ctS(14,3,Math.hypot(ep.x-CTX,ep.z+12)):i===11?1:0;A1.stM.emissiveIntensity=.5+near*2.2+Math.sin(now*2)*.25*near;A1.cl.forEach((l,j)=>l.intensity=i>=10&&i<=11?.4+near*2.2:0);A1.motes.material.opacity=i>=10&&i<=11?.3+near*.5:0;A1.motes.position.y=(now*.3)%2;
   r.sun=i>=8?[CTA,0,-10]:[0,0,-20];if(i===10||i===11)r.sun=[CTX,0,-8];r.stars=i===12;return r}}

 /* ================= 2. O Guardião Amargo ================= */
 const A2={};{const g=G[1];
  ctTerrain(g,-10,-25,280,260,150,140,H2,(h,ny,x,z)=>{if(Math.hypot(x-CT_SC.x,z-CT_SC.z)<12.5&&Math.abs(h-CT_PH)<.2)return'#c8bca4';return ctGrass(h,ny)});
  // praça (piso) e assentos
  g.add(mesh(new THREE.CylinderGeometry(12,12.4,.3,48),TOON.mat({color:'#b4aa96'}),[CT_SC.x,CT_PH-.1,CT_SC.z]));
  const stoneP=TOON.mat({color:'#cfc6b4'});A2.flames=[];
  for(let k=0;k<7;k++){const[x,z]=ctSeat(k);const p=group(g,[x,CT_PH,z],ctSeatFace(k));p.add(mesh(new THREE.BoxGeometry(1.8,1,1.4),stoneP,[0,.5,0]),mesh(new THREE.BoxGeometry(1.8,2.4,.4),stoneP,[0,1.2,-.6]));
   const pl=mesh(new THREE.BoxGeometry(.9,.36,.06),std('#d7b35a',{metalness:.5,roughness:.3}),[0,.55,.72],false);p.add(pl);if(k===6){A2.plaque=pl;A2.scr=group(p,[0,.55,.76]);for(let c=0;c<6;c++)A2.scr.add(mesh(new THREE.BoxGeometry(.04,rr(.2,.34),.02),ctTM('#2a2420'),[rr(-.38,.38),0,0],false))}
   const f=mesh(new THREE.ConeGeometry(.3,1,8),glowM(k===6?'#b07aff':'#ffcf6a',2.4),[0,2.9,-.6],false);p.add(f);A2.flames.push(f)}
  // ruínas e a boca da caverna
  const cy=H2(CT_CV[0],CT_CV[1]);A2.cave=group(g,[CT_CV[0],cy,CT_CV[1]]);A2.cave.add(mesh(new THREE.CircleGeometry(2.6,24,0,PI),new THREE.MeshBasicMaterial({color:'#030208'}),[0,0,.6],false));
  [[-3,1.2,0,1.4,2.4,1.6],[3,1.2,0,1.4,2.6,1.6],[0,3.4,-.2,3.6,1.2,1.8],[-4.6,.6,1,1.4,1.2,1.4],[4.8,.5,.8,1.2,1,1.2]].forEach(a=>ctRock(A2.cave,...a));
  A2.ruin=[];[[12,-27],[15,-25],[21,-25],[24,-27.5],[10,-30],[26,-31]].forEach(([x,z],j)=>{const h=rr(1.6,3.6);const c=mesh(new THREE.CylinderGeometry(.4,.46,h,10),TOON.mat({color:'#cfc8b8'}),[x,H2(x,z)+h/2-.2,z]);c.rotation.z=rr(-.12,.12);g.add(c)});
  {const a=group(g,[18,H2(18,-25.5),-25.5]);[-2,2].forEach(px=>a.add(mesh(new THREE.BoxGeometry(.7,4,.7),TOON.mat({color:'#cfc8b8'}),[px,2,0])));a.add(mesh(new THREE.BoxGeometry(5.4,.7,.9),TOON.mat({color:'#cfc8b8'}),[0,4.2,0]))}
  // mata
  for(let i=0;i<150;i++){const x=rr(-75,55),z=rr(-95,30);const h=H2(x,z);if(h<1.4||Math.hypot(x-CT_SC.x,z-CT_SC.z)<16||Math.hypot(x-CT_CV[0],z-CT_CV[1]+4)<9||Math.hypot(x-CT_MT[0],z-CT_MT[1])<7||Math.hypot(x-15,z+15)<5)continue;{const ax=16,az=-26,bx=-6,bz=-3,t=clamp(((x-ax)*(bx-ax)+(z-az)*(bz-az))/((bx-ax)**2+(bz-az)**2),0,1);if(Math.hypot(x-(ax+(bx-ax)*t),z-(az+(bz-az)*t))<6)continue}ctTree(g,x,h-.2,z,rr(.9,1.5))}
  A2.stM=glowM('#8ff3ff',1.6);A2.stones=[];for(let k=0;k<60;k++){let x,z;if(k<18){x=rr(11,25);z=rr(-31,-24)}else{x=rr(-60,40);z=rr(-80,20)}const m=mesh(new THREE.OctahedronGeometry(rr(.16,.3),0),A2.stM,[x,H2(x,z)+.35,z],false);m.scale.y=1.7;m.userData.p0=m.position.clone();g.add(m);A2.stones.push(m)}
  A2.ship=ctBrig(.9);A2.ship.position.set(62,0,74);A2.ship.rotation.y=-.6;g.add(A2.ship);A2.boats=[[25,25],[30,22]].map(([x,z])=>{const b=ctRowboat();b.position.set(x,.1,z);b.rotation.y=.7;g.add(b);return b});
  // gente
  A2.am=mk(g,'amargo',{onReady:A=>{A.spear=ctSpear();TOON.hand(A,'D',A.spear)}});A2.ghost=mk(g,'amargo',{ghost:'#b07aff',line:0});
  A2.aura=pts(260,()=>{const a=rnd()*TAU,r=rr(.5,1.6);return[Math.cos(a)*r,rr(0,3.8),Math.sin(a)*r,any(['#b07aff','#7a3aff','#ff5fd0'])]},.07,{opacity:0});A2.am.g.add(A2.aura);
  A2.grd=[['mare',1,'#7fd0ff'],['raiz',3,'#9fe07a'],['veu',5,'#c8b8ff']].map(([id,k,col])=>{const A=mk(g,id);A.k=k;A.col=col;return A});
  const TC=[null,[['#d0d0d0','#5a4a3a']],[['#d0d0d0','#3a4a5a']],[['#d0d0d0','#4a5a4a']],[['#d0d0d0','#6a5a4a']]];
  A2.th=TC.map((sw,j)=>{const A=mk(g,'ladrao',{swap:sw,onReady:A=>{const sk=new THREE.Group();sk.add(mesh(new THREE.SphereGeometry(.13,10,8),ctTM('#7a5a3a'),[0,0,0],false));const gl=mesh(new THREE.OctahedronGeometry(.07),A2.stM,[0,.1,0],false);sk.add(gl);sk.position.y=-.12;A.sack=sk;TOON.hand(A,'E',sk)}});A.ph=j*1.7;return A});
  A2.lamp=new THREE.PointLight(0xffb060,0,16,2);g.add(A2.lamp);A2.ring=ctRing(g,'#c88aff');A2.beams=A2.grd.map(a=>ctBeam(g,a.col));A2.ring2=ctRing(g,'#7fd8ff');
  A2.pit=new THREE.PointLight(0xb07aff,0,30,2);g.add(A2.pit);
  const seatPos=k=>{const[x,z]=ctSeat(k),a=ctSeatFace(k);return[x+Math.sin(a)*1.5,CT_PH,z+Math.cos(a)*1.5]};
  A2.anim=(i,k,now,P)=>{const e=ctE(k),r={shake:0},am=A2.am;let ap=seatPos(6),ary=S6F,apose={cabeca:[0,Math.sin(now*.4)*.2,0]},aura=.25,fl=0,ghost=0;
   A2.flames.forEach((f,j)=>{f.visible=j===1||j===3||j===5||(j===6&&i<14);f.scale.y=.85+.2*Math.sin(now*9+j)});if(A2.scr)A2.scr.visible=i===14;if(A2.plaque)A2.plaque.material.color.set(i===14?'#4a4038':'#d7b35a');
   // ladrões
   A2.th.forEach((T,j)=>{let p=null,ry=0,po={};const vis=i>=3&&i<=10;
    if(i===3){p=P2([20,22,24,26,28][j],[20.5,19,18.6,17,16.6][j]);ry=ctFace(p,18,13);po={cabeca:[0,Math.sin(now+j)*.2,0],bracoE:[0,0,.08]}}
    else if(i===4){const q=ctS(0,.85,k);p=P2(lerp(22,15+j*1.6,q),lerp(-20,-28-(j%2),q));ry=ctFace(P2(22,-20),15+j*1.6,-28-(j%2));po=ctW(q,10,.7,{cabeca:[.3,0,0]})}
    else if(i===5){const q=ctS(.05,.95,k);p=P2(14+j*1.5,lerp(-31.5,-27,q)+(j%2));ry=.1;po=ctW(q,4.5,.7,{cabeca:[0,Math.sin(now*1.3+j)*.35,0]})}
    else if(i===6){p=P2(14+j*1.5,-25+(j%2));ry=PI;po={cabeca:[-.3,0,0],bracoE:[-.4,0,.2],bracoD:[-.5,0,-.2]}}
    else if(i===7){const q=ctS(.5,1,k),a=[[8.6,-18.4],null,[10,-18.8],[9.2,-19.9],[10.9,-17.6]][j]||[12.2,-20.2],b=[3+j*1.1,-12.2-(j%2)*.9];p=P2(lerp(a[0],b[0],q),lerp(a[1],b[1],q));ry=q>0?ctFace(P2(...a),b[0],b[1]):ctFace(p,13.6,-21.2);
     po=q>0?ctW(q,9,1.4,{cabeca:[0,.5,0]}):{tronco:[-.15],bracoE:[-1.2,0,.4],bracoD:[-1.2,0,-.4],antebracoE:[-1.2],antebracoD:[-1.2],cabeca:[-.15,0,0]};
     if(j===1){const h=ctS(.36,.56,k),pa=[12.2,-20.2],pb=[10.1,-18.6];p=P2(lerp(pa[0],pb[0],h),lerp(pa[1],pb[1],h));p[1]+=Math.sin(h*PI)*.7;ry=ctFace(p,13.6,-21.2);po={tronco:[-h*1.45],coxaE:[-h*.5],coxaD:[h*.25],bracoE:[-2.4*h,0,.4],bracoD:[-2.6*h,0,-.4],cabeca:[-.4*h,0,0],y:-h*.62}}}
    else if(i===8){if(j===1)return T.g.visible=false;const q=ctS(0,.95,k);p=P2(lerp(9,2,q)-j*.9+(j%2)*1.3,lerp(-17,-9,q)+j*.7);ry=ctFace(P2(9,-17),2,-9);po=ctW(q,10.6,1.5,{cabeca:[0,(j%2?.6:-.6)*Math.max(0,Math.sin(now*2+j)),0]})}
    else if(i===9){if(j===1)return T.g.visible=false;p=P2(CT_MT[0]+2.5+j*.9,CT_MT[1]+1.2+(j%2)*1.1);ry=ctFace(p,CT_MT[0]-2,CT_MT[1]);po={tronco:[.4],bracoE:[-.4,0,.2],bracoD:[-.4,0,-.2],cabeca:[-.2,0,0]}}
    else if(i===10){if(j===1)return T.g.visible=false;p=P2(CT_MT[0]+2.5+j*.9,CT_MT[1]+1.2+(j%2)*1.1);ry=ctFace(p,CT_MT[0]-2,CT_MT[1]);po=j===0?{bracoD:[-1.4,0,-.5],antebracoD:[-.1],cabeca:[0,.3,0]}:{tronco:[.2],cabeca:[.2,0,0]}}
    T.g.visible=vis&&!!p;if(p){ctAt(T,p,ry);T.pose(po)}if(T.sack)T.sack.visible=i>=4&&i<=8});
   {const t1=A2.th[1].g;A2.lamp.position.set(t1.position.x,t1.position.y+2,t1.position.z);A2.lamp.intensity=i===4||i===5?2.4:0}
   // Guardiões
   A2.grd.forEach((G2,j)=>{let p=seatPos(G2.k),ry=ctSeatFace(G2.k),po={cabeca:[0,Math.sin(now*.6+j)*.15,0]};
    if(i===3&&j===0){p=P2(18.5,13.5);ry=ctFace(p,24,18.5);po={bracoD:[-1.2,0,-.4],antebracoD:[-.2]}}
    else if(i===9||i===10){p=P2(CT_MT[0]-2.2+j*.4,CT_MT[1]-1.4+j*1.6);ry=i===9?ctFace(p,CT_MT[0]+3,CT_MT[1]+1.5):ctFace(p,12,-22);po=i===9?{bracoE:[-.3,0,.3]}:{cabeca:[0,0,0]}}
    else if(i===11){const a=.6+j*1.1,bf=(now/1.7)%1,hitMe=Math.floor(now/1.7)%3===j?ctS(.3,.4,bf)*(1-ctS(.55,.95,bf)):0;p=[CT_BC[0]+Math.cos(a)*(7+hitMe*1.6),CT_PH,CT_BC[1]+Math.sin(a)*(7+hitMe*1.6)];
     po=hitMe>0?{tronco:[-.5*hitMe],cabeca:[-.3*hitMe,0,0],bracoE:[-1.2,0,.6*hitMe+.1],bracoD:[-1.2,0,-.6*hitMe-.1],coxaE:[-.5*hitMe],coxaD:[.4],canelaE:[.6*hitMe]}:{bracoE:[-1.6,0,.1],bracoD:[-1.6+Math.sin(now*8+j)*.15,0,-.1],coxaE:[-.3],coxaD:[.3],canelaD:[.4]}}
    else if(i===12){const a=.6+j*1.1;p=[CT_BC[0]+Math.cos(a)*7,CT_PH,CT_BC[1]+Math.sin(a)*7];po={cabeca:[.3,0,0]}}
    G2.g.visible=i!==4&&i!==5&&i!==6&&i!==7&&i!==8&&i!==13;ctAt(G2,p,i===11||i===12?ctFace(p,CT_BC[0],CT_BC[1]):ry);G2.pose(po)});
   // Anômalo
   if(i<=2){if(i===2){apose={bracoD:[-2.6*e,0,-.3],antebracoD:[-.3],bracoE:[-.4*e,0,.4],cabeca:[-.1,0,0]};aura=.3+e*.8;fl=e*.5;
     A2.ring.position.set(ap[0],ap[1]+.2,ap[2]);const q=(now*.7)%1;A2.ring.scale.setScalar(1+q*7);A2.ring.material.opacity=e*(1-q)*.8}}
   else if(i===5){ap=P2(18,-45);ary=0;apose={cabeca:[.35,0,0],bracoD:[-.2,0,-.1]};aura=.35}
   else if(i===6){ap=P2(18,-45);ary=0;apose={cabeca:[.1,0,0],bracoD:[-.5,0,-.3],antebracoD:[-.9],bracoE:[-.2,0,.5],tronco:[.12]};aura=.6+e*1.2;fl=e*1.2;ghost=e*.6}
   else if(i===7){const q=ctS(.08,.34,k),th=ctS(.33,.38,k),rec=ctS(.45,.75,k);ap=P2(lerp(16,13.6,q),lerp(-26,-21.2,q));ary=ctFace(P2(16,-26),12.2,-20.2);
    apose=q<1?ctW(q,5.3,1.4,{bracoD:[-1.4,0,-.2],tronco:[.25]}):{tronco:[.1+.35*th-.2*rec],bracoD:[-.6-1.1*th+.5*rec,0,-.1],antebracoD:[-1.2+1.3*th],coxaD:[-.7*th],canelaD:[.5*th],coxaE:[.45*th],canelaE:[.2],cabeca:[.15,0,0]};
    aura=1.4+th*.8-rec*.4;fl=th>0?3*(1-rec):0;ghost=.5+th*.4;const hk=ctS(.34,.37,k)*(1-ctS(.38,.5,k));r.kick=hk;r.shake=hk*.5}
   else if(i===8){const q=ctS(0,1,k);ap=P2(lerp(14,6,q),lerp(-24,-15,q));ary=ctFace(P2(14,-24),6,-15);apose=ctW(q,12,1.2,{bracoD:[-.9,0,-.2],tronco:[.2]});aura=1.3;ghost=1}
   else if(i===11){// a cada 1,7 s ele vira para um Guardião, avança e golpeia; volta ao centro
    const cyc=now/1.7,n=Math.floor(cyc)%3,bf=cyc%1,ga=j=>.6+j*1.1,dir=j=>Math.atan2(Math.cos(ga(j)),Math.sin(ga(j))),lu=ctS(.2,.34,bf)*(1-ctS(.5,.9,bf));
    ary=ctAng(dir((n+2)%3),dir(n),ctS(0,.22,bf));ap=[CT_BC[0]+Math.cos(ga(n))*2.2*lu,CT_PH,CT_BC[1]+Math.sin(ga(n))*2.2*lu];const th=ctS(.26,.34,bf)*(1-ctS(.5,.8,bf));
    apose={tronco:[.1+.4*th],bracoD:[-.7-1.2*th,0,-.15],antebracoD:[-1.1+1.2*th],bracoE:[-.9+.5*th,0,.4],coxaD:[-.8*th],canelaD:[.5*th],coxaE:[.5*th],canelaE:[.3],cabeca:[.1,0,0]};
    aura=1.5+th;fl=.12+th*2;ghost=.7;const hk=Math.max(0,1-Math.abs(bf-.35)/.08);r.kick=hk*.75;r.shake=hk*.4}
   else if(i===12){ap=[CT_BC[0],CT_PH,CT_BC[1]];ary=.5;const q=ctS(0,.5,k);apose={tronco:[.5*q],cabeca:[.4*q,0,0],coxaE:[-1.5*q],canelaE:[1.5*q],coxaD:[.2*q],canelaD:[2.2*q],bracoE:[-.6*q,0,.4],bracoD:[.2,0,-.5*q],y:-.5*q};aura=.4*(1-q)+.1*Math.max(0,Math.sin(now*9));ghost=0}
   else if(i===13){const q=ctS(.15,.95,k);ap=P2(lerp(14,CT_CV[0],q),lerp(-18,CT_CV[1]+.6,q));ary=ctFace(P2(14,-18),CT_CV[0],CT_CV[1]-3);apose=ctW(q,17.5,.55,{tronco:[.3],bracoE:[-.8,0,.5],cabeca:[.3,0,0]});aura=.6;
    A2.pit.position.set(CT_CV[0],H2(CT_CV[0],CT_CV[1])+1.5,CT_CV[1]+1);A2.pit.intensity=2+e*3}
   const showA=i<=2||(i>=5&&i<=8)||i===11||i===12||(i===13&&k<.93);am.g.visible=showA;if(showA){ctAt(am,ap,ary);am.pose(apose)}if(am.spear)am.spear.visible=i!==12&&i!==13;
   A2.aura.material.opacity=showA?Math.min(1,aura)*.7:0;A2.aura.rotation.y=now*.8;A2.aura.scale.setScalar(1+aura*.35+.08*Math.sin(now*5));
   // sombra gigante
   A2.ghost.g.visible=ghost>0&&showA;if(A2.ghost.g.visible){const gp=am.g.position;A2.ghost.g.position.set(gp.x-Math.sin(am.g.rotation.y)*6,gp.y-.5,gp.z-Math.cos(am.g.rotation.y)*6);A2.ghost.g.rotation.y=am.g.rotation.y;A2.ghost.g.scale.setScalar(4.2+.15*Math.sin(now*2));A2.ghost.pose(apose);if(A2.ghost.ghostM)A2.ghost.ghostM.opacity=.2*ghost+.05*Math.sin(now*6)}
   if(i!==2)A2.ring.material.opacity=0;
   // luta: feixes dos Guardiões
   A2.beams.forEach((b,j)=>{const g0=A2.grd[j].g.position;if(i===11){const mine=Math.floor(now/1.7)%3===j,bf=(now/1.7)%1;b.aim(V(g0.x,g0.y+1.6,g0.z),V(ap[0],ap[1]+1.8,ap[2]),mine&&bf>.3&&bf<.7?.12:.55+.35*Math.sin(now*14+j*2))}else b.material.opacity=0});
   A2.ring2.position.set(CT_BC[0],CT_PH+1.4,CT_BC[1]);if(i===11){const q=(now*.9)%1;A2.ring2.scale.setScalar(1+q*9);A2.ring2.material.opacity=(1-q)*.6}else A2.ring2.material.opacity=0;
   if(i!==13)A2.pit.intensity=0;
   // pedras: na superfície; no fim, voam todas para a caverna
   A2.stones.forEach((st,j)=>{const p0=st.userData.p0;st.rotation.y+=.02;
    if(i===13){const q=ctS(j/60*.5,.5+j/60*.4,k);const t=V(CT_CV[0],H2(CT_CV[0],CT_CV[1])+1.5,CT_CV[1]+.6);st.position.lerpVectors(p0,t,q);st.position.y+=Math.sin(q*PI)*8;st.visible=q<.98}
    else{st.visible=i!==14;st.position.copy(p0);st.position.y+=Math.sin(now+j)*.06}});
   A2.stM.emissiveIntensity=1.4+Math.sin(now*3)*.3;
   A2.boats.forEach(b=>b.position.y=.1+Math.sin(now*1.2)*.05);A2.ship.visible=i===3||i===4;
   flash.position.set(ap[0],ap[1]+4,ap[2]);flash.color.set('#b07aff');flash.intensity=fl*.45;
   r.sun=[-6,0,-10];r.stars=/noite2|furia|batalha|queda|abismo/.test(CONTOS[1].beats[i].env);return r}}

 /* ================= 3. Ninguém nada sozinho ================= */
 const A3={};{const g=G[2];
  g.add(mesh(new THREE.CylinderGeometry(16,18,1.2,48),TOON.mat({color:'#c9b68a'}),[0,-.5,-4]));
  [[-20,0,-14,12,8,12],[18,0,-16,10,7,12],[0,0,-30,30,18,14]].forEach(a=>ctRock(g,...a));
  for(let i=0;i<10;i++)ctTree(g,rr(-12,12),.1,rr(-16,-11),rr(1,1.4));
  {const f=group(g,[0,.1,0]);for(let k=0;k<5;k++){const l=mesh(new THREE.CylinderGeometry(.09,.09,1.2,6),ctTM('#5a3a22'),[0,.12,0]);l.rotation.set(PI/2,0,0);const p=new THREE.Group();p.rotation.y=k/5*PI;p.add(l);f.add(p)}
   A3.fl=[0,1,2].map(k=>{const c=mesh(new THREE.ConeGeometry(.28-k*.06,.9-k*.15,7),glowM(['#ff8a2a','#ffb04a','#ffe08a'][k],2.6),[0,.5,0],false);f.add(c);return c});
   A3.fire=new THREE.PointLight(0xff9a4a,1.1,14,2);A3.fire.position.set(0,1.2,0);f.add(A3.fire);
   A3.sparks=pts(30,()=>[rr(-.4,.4),rr(.6,2),rr(-.4,.4),any(['#ffb04a','#ffe08a'])],.1,{opacity:.8});f.add(A3.sparks)}
  A3.vo=mk(g,'aldea',{swap:[['#1a1410','#d8d4cc'],['#6a3a4a','#4a3a5a']]});ctAt(A3.vo,[0,.1,-2.6],0);
  const KC=[['#d8603a','#3f8fd0'],['#d8603a','#f0c040'],['#d8603a','#5aa04a'],['#d8603a','#c06ad0'],['#d8603a','#ff8ac9'],['#d8603a','#4ac0b0'],['#d8603a','#e07a5a']];
  A3.kids=KC.map((sw,k)=>{const a=-.3+k/6*(PI+.6),x=Math.cos(a)*2.8,z=Math.sin(a)*2.3+.5;const c=mk(g,'crianca',{swap:[sw]});ctAt(c,[x,.1,z],Math.atan2(-x,-z+.3));c.ph=k;return c});
  A3.moon=mesh(new THREE.SphereGeometry(7,20,14),new THREE.MeshBasicMaterial({color:'#f4efe0',fog:false}),[-60,60,200],false);g.add(A3.moon);
  A3.rain=pts(2400,()=>[rr(-30,30),rr(0,30),rr(130,190),'#c8d8e8'],.3,{opacity:0});g.add(A3.rain);
  A3.calf=faMake(w,g,'baleia',{sc:.42});A3.calfS=ctSpout(A3.calf.g);
  A3.pod=[1,.9,.95].map(sc=>{const a=faMake(w,g,'baleia',{sc});a.sp=ctSpout(a.g);a.sc=sc;return a});
  A3.tur=faMake(w,g,'tartaruga',{sc:1.7});A3.dol=[0,1,2,3].map(()=>faMake(w,g,'golfinho',{sc:1}));A3.baby=faMake(w,g,'golfinho',{sc:.55});
  const ALL=[A3.calf,A3.tur,A3.baby,...A3.pod,...A3.dol];
  const swim=(A,x,y,z,ry,now,sp=1.1)=>{A.g.position.set(x,y,z);A.g.rotation.y=ry;A.g.rotation.x=0;if(A.P.cauda)A.P.cauda.rotation.x=Math.sin(now*sp+(A.ph||0))*.3};
  const breathe=(A,sp,sc,f)=>{const s=f<.3?Math.sin(f/.3*PI):0;A.g.position.y=-.5*sc+.45*sc*s;A.g.rotation.x=f<.3?-Math.cos(f/.3*PI)*.18:0;const b=f>.1&&f<.22?(f-.1)/.12:0;sp.set(sc,b)};
  A3.anim=(i0,k,now,P)=>{const i=Math.max(0,i0-1),e=ctE(k),r={shake:0};ALL.forEach(TOON.fauna);
   A3.fl.forEach((c,j)=>{c.scale.set(1+.15*Math.sin(now*11+j),1+.3*Math.sin(now*13+j*2),1)});A3.fire.intensity=1.1+Math.sin(now*17)*.2+Math.sin(now*7)*.15;A3.sparks.position.y=(now*.6)%.8;
   A3.vo.pose(TOON.seiza(.08+Math.sin(now*1.6)*.06,{bracoD:[-.9+Math.sin(now*1.3)*.25,0,-.3],antebracoD:[-.8]}));
   A3.kids.forEach((c,j)=>{const sl=i===7?ctS(0,.8,k):0;const P={coxaE:[-1.5,0,.25],coxaD:[-1.5,0,-.25],canelaE:[.3],canelaD:[.3],y:-.8,tronco:[.1+sl*.5+Math.sin(now*.7+j)*.04],cabeca:[sl*.4,0,sl*.3*(j%2?1:-1)],bracoE:[-.5,0,.2],bracoD:[-.5,0,-.2]};
    if(sl>.6){P.tronco=[0];P.coxaE=[-.2,0,.1];P.coxaD=[-.3,0,-.1];P.canelaE=[.6];P.canelaD=[.8];P.y=-.86}c.pose(P);c.g.rotation.x=sl>.6?-PI/2*ctS(.6,1,sl):0});
   A3.rain.material.opacity=i===1?.7:0;A3.moon.visible=i===0||i===7;A3.rain.position.y=-((now*24)%30);
   ALL.forEach(A=>A.g.visible=false);const show=A=>A.g.visible=true;
   if(i===1){show(A3.calf);{const a=now*.22;swim(A3.calf,Math.sin(a)*3.2,0,160+Math.cos(a)*3.2,a+PI/2,now)}A3.calf.g.rotation.z=Math.sin(now*1.1)*.18;breathe(A3.calf,A3.calfS,.42,(now/6)%1);r.light=(now%5.2)<.12?1.4:0}
   else if(i===2){show(A3.calf);show(A3.tur);const z=lerp(160,150,k);swim(A3.calf,0,-.6,z,PI,now);breathe(A3.calf,A3.calfS,.42,(now/7)%1);
    swim(A3.tur,lerp(7,3.4,Math.min(1,k*2)),-.35+Math.sin(now*.7)*.05,z-lerp(-4,1.4,Math.min(1,k*2)),PI-.9*(1-ctS(.3,.62,k)),now);const P=A3.tur.P,q=Math.sin(now*1.6);if(P.nadE){P.nadE.rotation.y=q*.55;P.nadD.rotation.y=-q*.55}}
   else if(i===3){show(A3.calf);show(A3.tur);const z=lerp(150,132,k);swim(A3.calf,0,-.6,z,PI,now);breathe(A3.calf,A3.calfS,.42,(now/7)%1);swim(A3.tur,3.4,-.35,z+1.4,PI,now);
    A3.dol.forEach((d,j)=>{show(d);const f=(now*.5+j*.27)%1,air=f<.6,q=air?f/.6:0,lat=(j%2?1:-1)*(2.4+j*.6);d.g.position.set(lat,air?Math.sin(q*PI)*1.6-.2:-.3,z-4-j*1.8+Math.sin(now*.9+j*1.7)*1.2);d.g.rotation.y=PI;d.g.rotation.x=air?-Math.cos(q*PI)*.8:0;if(d.P.cauda)d.P.cauda.rotation.x=Math.sin(now*7+j)*.35})}
   else if(i===4||i===5){show(A3.calf);const zc=i===4?lerp(126,122,k):lerp(118,98,k);
    A3.pod.forEach((p,j)=>{show(p);const ox=[-7,7,0][j],oz=[0,1.5,-5][j];let ry=PI,x=ox,z=zc+oz;
     if(i===4){const turn=clamp(k*3-j,0,1);x=lerp(ox*2.2,ox,turn);z=lerp(zc-18+oz,zc+oz-6,turn);ry=lerp(ox>0?-.6:.6,PI,turn)}
     swim(p,x,0,z,ry,now,.9);breathe(p,p.sp,p.sc,((now+j*2.3)/(i===5?9:11))%1)});
    swim(A3.calf,0,-.5,zc-(i===4?0:1),PI,now,1.4);breathe(A3.calf,A3.calfS,.42,i===5?(now/9)%1:(now/7)%1)}
   else if(i===6){const z=lerp(84,66,k);show(A3.calf);swim(A3.calf,0,0,z,PI,now);A3.calf.g.scale.setScalar(2);breathe(A3.calf,A3.calfS,.84,(now/8)%1);
    show(A3.baby);const turn=Math.min(1,k*1.8);swim(A3.baby,lerp(7,3,turn),0,z-lerp(-2,1.5,turn),PI+(1-turn)*-1.2,now,4);{const f=(now*.55)%1,air=f<.5,q=air?f/.5:0;A3.baby.g.position.y=air?Math.sin(q*PI)*1.1-.15:-.25;A3.baby.g.rotation.x=air?-Math.cos(q*PI)*.8:0}}
   else if(i===7){A3.pod.forEach((p,j)=>{show(p);swim(p,[8,20,14][j],0,[22,28,34][j]+Math.sin(now*.05+j)*2,PI*.5,now,.8);breathe(p,p.sp,p.sc,((now+j*3)/8)%1)});show(A3.calf);swim(A3.calf,12,0,26,PI*.5,now);breathe(A3.calf,A3.calfS,.42,((now+1.4)/8)%1)}
   if(i!==6)A3.calf.g.scale.setScalar(1);
   r.sun=[0,0,i===0||i===7?0:130];r.stars=i===0||i===7;r.glintZ=i>0&&i<7?60:0;return r}}
 const SEA=[A1,A2,A3];

 /* ---------------- o quadrinho que rola: quadros inclinados em nanquim, legendas em caixa, personagens que rompem o quadro ---------------- */
 const CT_TAG={descoberta:{1:'Étienne Elisíos'},amargo:{2:'O Anômalo',9:'Os Guardiões',10:'Os ladrões'},baleias:{1:'A vó do cais',2:'Nami',3:'A Velha Tartaruga',4:'Os golfinhos'}};
 const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;');const kw=t=>esc(t).replace(/\*([^*]+)\*/g,'<em>$1</em>');const plain=t=>String(t).replace(/\*/g,'');
 const ui=document.createElement('div');ui.id='conto';ui.hidden=true;
 ui.innerHTML=`<div class="ct-scroll" tabindex="0" aria-label="História em quadrinhos. Role para avançar"><div class="ct-page"></div></div>
 <button class="ct-back" aria-label="Voltar à Biblioteca"><svg viewBox="0 0 24 24"><path d="M15 5 8 12l7 7"/></svg><span>Biblioteca</span></button>
 <button class="ct-som" aria-pressed="false" aria-label="Som e narração"><i></i><i></i><i></i><i></i></button>
 <div class="ct-rail" aria-hidden="true"><b></b></div>`;
 document.body.appendChild(ui);const $=q=>ui.querySelector(q);const $sc=$('.ct-scroll'),$pg=$('.ct-page'),$rail=$('.ct-rail b'),$som=$('.ct-som');
 const CT={c:0,i:-1,env:'',pans:[],bigs:[]};w.CT=CT;
 const setEnv=n=>{if(CT.env===n)return;CT.env=n;const v=CT_ENV[n];s.background.set(v.bg);s.fog.color.set(v.fog[0]);s.fog.near=v.fog[1];s.fog.far=v.fog[2];hemi.color.set(v.hemi[0]);hemi.groundColor.set(v.hemi[1]);hemi.userData.i=v.hemi[2];sun.color.set(v.sun[0]);sun.intensity=v.sun[1];sun.userData.p=v.sun[2];seaM.color.set(v.sea);glint.material.opacity=/noite|fogueira|tempestade|batalha|furia|queda|abismo|fim|caverna/.test(n)?.15:.5};
 const tale=()=>CONTOS[CT.c];
 // inclinação de cada quadro (fixa por posição): [sobe o canto sup. esq., sup. dir., inf. dir., inf. esq.] em fração da altura
 const SL=(c,i)=>{const r=n=>{const v=Math.sin((c*31+i)*12.9898+n*78.233)*43758.5453;return v-Math.floor(v)};const up=i%2;return[r(1)*.05+(up?.07:0),r(2)*.05+(up?0:.07),r(3)*.04+(up?0:.06),r(4)*.04+(up?.06:0)]};
 // exposição medida de verdade: um render pequeno do quadro, lido de volta uma vez (e outra perto do meio do quadro)
 const EXB={};CT.EXB=EXB;const SM=new THREE.WebGLRenderTarget(48,27),SMB=new Uint8Array(48*27*4);
 const LS=new Float32Array(48*27);const measure=()=>{renderer.setRenderTarget(SM);renderer.render(s,camera);renderer.readRenderTargetPixels(SM,0,0,48,27,SMB);let t=0;for(let q=0,i=0;q<SMB.length;q+=4,i++){LS[i]=(.299*SMB[q]+.587*SMB[q+1]+.114*SMB[q+2])/255;t+=LS[i]}const avg=t/LS.length,so=Array.from(LS).sort((a,b)=>a-b);let lo=so[Math.floor(so.length*.04)],hi=so[Math.floor(so.length*.97)];lo=Math.max(0,lo-(hi-lo)*.3);if(hi-lo<.3){const m=(hi+lo)/2;lo=Math.max(0,m-.15);hi=Math.min(1,m+.15)}return{lo,hi,night:avg<.14?1:0}};
 const bigLines=t=>{const w2=t.split(' '),L=[];let ln='';w2.forEach(x=>{if((ln+x).length>16&&ln){L.push(ln.trim());ln=''}ln+=x+' '});if(ln.trim())L.push(ln.trim());return L};
 const build=c=>{const T=CONTOS[c],tg=CT_TAG[T.id]||{};let h='';
  T.beats.forEach((B,i)=>{
   if(B.lay==='title'){h+=`<section class="ct-hero"><div class="ct-pan hero" data-i="${i}"></div><div class="ct-ht"><span class="ct-kana">${T.k}</span><h2>${esc(T.t)}</h2><p class="ct-ano">${esc(T.ano)} · Contos da Ilha</p></div><p class="ct-go">role para baixo<i></i></p></section>`;return}
   if(i===1)h+=`<div class="ct-prose"><p class="ct-cap1">Capítulo único · ${esc(T.ano)}</p><p><span class="dc">${esc(plain(B.txt)[0])}</span>${esc(plain(B.txt).slice(1))}</p></div>`;
   const side=B.lay==='big'?'full':B.lay==='end'?'c':B.lay==='r'?'r':'l';
   const A=B.act;h+=`<div class="ct-pan ${side}${i===1?' after-prose':''}${A?' act act-'+A.t:''}" data-i="${i}">${tg[i]?`<b class="ct-tag">${esc(tg[i])}</b>`:''}${i!==1?`<p class="ct-cap">${kw(B.txt)}</p>`:''}${A?`<div class="ct-act" aria-live="polite"><i><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15"/><circle class="pg" cx="18" cy="18" r="15"/></svg></i><span>${esc(A.l)}</span></div>`:''}${A&&A.t==='draw'?`<div class="ct-note"><canvas></canvas><p>${esc(A.ok)}</p></div>`:''}</div>`;
   if(B.lay==='end')h+=`<div class="ct-end"><p class="ct-fim">Fim</p><div class="ct-endb"><button data-a="again">Ler de novo</button><button data-a="next">Próximo · ${esc(CONTOS[(c+1)%3].t)}</button><button data-a="back">Voltar à Biblioteca</button></div></div>`});
  $pg.innerHTML=h;
  CT.pans=[...$pg.querySelectorAll('.ct-pan')].map(el=>{const i=+el.dataset.i;const P={el,i,sl:el.classList.contains('hero')?[0,0,.08,.02]:SL(c,i),cap:el.querySelector('.ct-cap'),tag:el.querySelector('.ct-tag'),hero:el.classList.contains('hero'),act:T.beats[i].act,v:0,vs:0};if(P.act)ctBind(P);return P});
  CT.bigs=[];
  $pg.querySelector('[data-a=again]').onclick=()=>$sc.scrollTo({top:0,behavior:'smooth'});$pg.querySelector('[data-a=next]').onclick=()=>startTale((CT.c+1)%3);$pg.querySelector('[data-a=back]').onclick=back};

 /* ---------------- cenas interativas: segurar, desenhar, iluminar, tocar ---------------- */
 const ctTone=(f,d=.5,g=.12)=>{const A=CT_AU;if(!A.on||!A.ctx)return;const t=A.ctx.currentTime,o=A.ctx.createOscillator(),v=A.ctx.createGain();o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.62,t+d);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+.05);v.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(v);v.connect(A.ctx.destination);o.start(t);o.stop(t+d+.05)};
 // contorno da ilha que o leitor desenha no caderno (coordenadas 0..1 dentro da folha)
 const GUIDE=(()=>{const L=[];for(let k=0;k<=34;k++){const t=k/34,x=.08+t*.84;const m=Math.max(0,1-Math.abs(t-.42)/.36),m2=Math.max(0,1-Math.abs(t-.7)/.16);const y=.72-(Math.pow(m,1.4)*.42+m2*.16+Math.sin(t*37)*.018)*(t>.04&&t<.96?1:0);L.push([x,y])}return L})();
 function ctBind(P){const A=P.act,el=P.el,ring=el.querySelector('.ct-act .pg'),lab=el.querySelector('.ct-act span');P.ring=ring;P.lab=lab;
  const done=()=>{if(P.ok)return;P.ok=1;el.classList.add('done');lab.textContent=A.ok;ctTone(A.t==='tap'?98:A.t==='hold'?65:330,1.4,.1)};P.done=done;
  const loc=e=>{const r=el.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top,r]};
  el.addEventListener('contextmenu',e=>e.preventDefault());
  if(A.t==='hold'){const on=e=>{if(e.button>0)return;P.hold=1;el.classList.add('holding');try{el.setPointerCapture(e.pointerId)}catch(_){}},off=()=>{P.hold=0;el.classList.remove('holding')};
   el.addEventListener('pointerdown',on);['pointerup','pointercancel','lostpointercapture'].forEach(t=>el.addEventListener(t,off));
   el.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();P.hold=1}});el.addEventListener('keyup',off)}
  if(A.t==='tap'){el.addEventListener('pointerdown',e=>{if(e.button>0||P.ok)return;const[x,y]=loc(e);P.taps=(P.taps||0)+1;P.v=Math.min(1,P.taps/A.n);
   const rp=document.createElement('i');rp.className='ct-rip';rp.style.left=x+'px';rp.style.top=y+'px';el.appendChild(rp);setTimeout(()=>rp.remove(),1300);ctTone(130-P.taps*12,1.6,.14);if(P.v>=1)setTimeout(done,500)})}
  if(A.t==='lamp'){P.lx=null;const mv=e=>{const[x,y,r]=loc(e);P.lx=x/r.width;P.ly=y/r.height};el.addEventListener('pointermove',mv);el.addEventListener('pointerdown',mv)}
  if(A.t==='draw'){const nt=el.querySelector('.ct-note'),cv=nt.querySelector('canvas'),g=cv.getContext('2d');P.hit=GUIDE.map(()=>0);let last=null;
   const fit=()=>{const r=nt.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);if(cv.width!==Math.round(r.width*d)){cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d);P.redraw()}};
   P.redraw=()=>{const W=cv.width,H=cv.height;g.clearRect(0,0,W,H);g.lineCap='round';g.lineJoin='round';
    GUIDE.forEach(([x,y],k)=>{if(P.hit[k])return;g.fillStyle='rgba(27,22,18,.28)';g.beginPath();g.arc(x*W,y*H,W*.006,0,6.3);g.fill()});
    g.strokeStyle='#1b1612';(P.strokes||[]).forEach(st=>{g.beginPath();st.forEach(([x,y,w],k)=>{g.lineWidth=w*W*.006;k?g.lineTo(x*W,y*H):g.moveTo(x*W,y*H)});g.stroke()});
    if(P.ok){g.lineWidth=W*.0045;g.strokeStyle='#1b1612';g.beginPath();GUIDE.forEach(([x,y],k)=>k?g.lineTo(x*W,y*H):g.moveTo(x*W,y*H));g.stroke();
     g.strokeStyle='rgba(27,22,18,.45)';g.lineWidth=W*.002;for(let k=0;k<GUIDE.length-1;k+=2){const[x,y]=GUIDE[k];g.beginPath();g.moveTo(x*W,y*H+W*.01);g.lineTo(x*W+W*.02,.78*H);g.stroke()}}};
   P.fit=fit;
   const pt=e=>{const r=nt.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]};
   nt.addEventListener('pointerdown',e=>{if(e.button>0)return;e.preventDefault();try{nt.setPointerCapture(e.pointerId)}catch(_){}last=pt(e);P.strokes=P.strokes||[];P.strokes.push([[...last,1]]);fit()});
   nt.addEventListener('pointermove',e=>{if(!last)return;const q=pt(e),d=Math.hypot(q[0]-last[0],q[1]-last[1]);if(d<.004)return;const st=P.strokes[P.strokes.length-1];st.push([q[0],q[1],clamp(1.6-d*28,.6,1.6)]);last=q;
    GUIDE.forEach(([x,y],k)=>{if(!P.hit[k]&&Math.hypot((x-q[0])*1.3,y-q[1])<.07)P.hit[k]=1});P.v=P.hit.reduce((a,b)=>a+b,0)/GUIDE.length;if(P.v>.8){P.v=1;done()}P.redraw()});
   ['pointerup','pointercancel'].forEach(t=>nt.addEventListener(t,()=>{last=null}));
   requestAnimationFrame(fit)}}
 const startTale=c=>{CT.c=c;CT.i=-1;CT.env='';G.forEach((g,j)=>g.visible=j===c);const T=tale();build(c);$sc.scrollTop=0;ui.dataset.tale=T.id;fly=null;ctSound(T.id);setTimeout(()=>$sc.focus({preventScroll:true}),60)};
 const back=()=>go('biblioteca');
 $('.ct-back').onclick=back;
 const somUI=()=>{$som.setAttribute('aria-pressed',String(CT_AU.on));$som.classList.toggle('on',CT_AU.on)};
 $som.onclick=()=>{CT_AU.on=!CT_AU.on;localStorage.setItem('ctSom',CT_AU.on?'1':'0');somUI();ctSound(tale().id);if(CT_AU.on&&CT.i>=0){const b=tale().beats[CT.i];ctVoice(tale().id,CT.i,b.txt||tale().t)}};
 EL.conto=id=>{const c=Math.max(0,CONTOS.findIndex(x=>x.id===id));if(cur&&cur.id==='contos')startTale(c);else{CT.want=c;go('contos')}};
 w.acts=[];
 const onKey=e=>{if(e.key==='Escape'){back();return}if(document.activeElement!==$sc&&/^(ArrowDown|ArrowUp|PageDown|PageUp| )$/.test(e.key)){$sc.focus({preventScroll:true})}};
 w.enter=()=>{ui.hidden=false;document.body.classList.add('ct-on');addEventListener('keydown',onKey);controls.enabled=false;somUI();if(CT.want==null&&EL.ctWant!=null)CT.want=Math.max(0,CONTOS.findIndex(x=>x.id===EL.ctWant));EL.ctWant=null;startTale(CT.want!=null?CT.want:CT.c||0);CT.want=null};
 w.leave=()=>{ui.hidden=true;document.body.classList.remove('ct-on');removeEventListener('keydown',onKey);controls.enabled=true;const A=CT_AU;if(A.pad&&A.ctx)A.pad.out.gain.setTargetAtTime(0,A.ctx.currentTime,.3);if(A.mus)A.mus.pause();if(A.vo)A.vo.pause();if(window.speechSynthesis)speechSynthesis.cancel()};

 /* marcas no canal alfa (lidas pelo nanquim): 1 = cenário; .7 = personagem (pode romper o quadro); .4 = em cor; .15 = em cor e rompe o quadro */
 const keepA=x=>{if(!x||x.userData.ctA)return;x.userData.ctA=1;if(x.transparent||x.blending===THREE.AdditiveBlending){const add=x.blending===THREE.AdditiveBlending;x.blending=THREE.CustomBlending;x.blendSrc=THREE.SrcAlphaFactor;x.blendDst=add?THREE.OneFactor:THREE.OneMinusSrcAlphaFactor;x.blendSrcAlpha=THREE.ZeroFactor;x.blendDstAlpha=THREE.OneFactor;x.needsUpdate=true}};
 const fixA=root=>root.traverse(m=>{if(!m.material)return;(Array.isArray(m.material)?m.material:[m.material]).forEach(keepA)});
 const mark=(root,a)=>root.traverse(m=>{if(!m.isMesh||!m.material||Array.isArray(m.material))return;const x=m.material;if(x.transparent||x.blending!==THREE.NormalBlending){keepA(x);return}const n=x.clone();n.opacity=m.userData.line?.7:a;n.userData.ctA=1;m.material=n});
 const MK=[];const mkT=(A,a)=>A&&MK.push({get:()=>A.ready&&!A.ghostM&&A.m,a});const mkF=(A,a)=>A&&MK.push({get:()=>A.toon&&A.g,a});
 // só os protagonistas (em cor) saem do quadro; o resto fica dentro, em nanquim
 CT_PEOPLE.forEach(A=>{if(A!==A1.et&&A!==A2.am)mkT(A,.4)});mkT(A1.et,.15);mkT(A2.am,.15);
 mkF(A3.calf,.15);
 let fixT=0;

 /* nanquim: cada quadro é renderizado num alvo próprio; o shader desenha papel, hachura, contorno, moldura e o que rompe o quadro */
 const RT=[0,1,2].map(()=>new THREE.WebGLRenderTarget(4,4,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat}));
 const v4=()=>[V4(),V4(),V4()];function V4(){return new THREE.Vector4()}
 const INK=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{t0:{value:RT[0].texture},t1:{value:RT[1].texture},t2:{value:RT[2].texture},qa:{value:v4()},qb:{value:v4()},pr:{value:v4()},fx:{value:v4()},lv:{value:v4()},lp:{value:v4()},n:{value:0},res:{value:new THREE.Vector2(1,1)},pxr:{value:1},time:{value:0},raw:{value:0},paper:{value:C('#efe9dc')},ink:{value:C('#1b1612')}},
  vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`precision highp float;uniform sampler2D t0,t1,t2;uniform vec4 qa[3],qb[3],pr[3],fx[3],lv[3],lp[3];uniform int n;uniform vec2 res;uniform float pxr,time,raw;uniform vec3 paper,ink;
float cr(vec2 a,vec2 b,vec2 p){vec2 e=normalize(b-a);return e.x*(p.y-a.y)-e.y*(p.x-a.x);}
vec4 smp(int j,vec2 uv){if(j==0)return texture2D(t0,uv);if(j==1)return texture2D(t1,uv);return texture2D(t2,uv);}
float L(vec3 c){return dot(c,vec3(.299,.587,.114));}
float hs(float x){return fract(sin(x*91.345)*47453.5453);}
vec3 ramp(float x){x=floor(x*4.+.5)/4.;return x<.5?mix(vec3(.29,.17,.11),vec3(.71,.51,.31),x*2.):mix(vec3(.71,.51,.31),vec3(.93,.83,.65),(x-.5)*2.);}
vec3 inkify(int j,vec2 uv,vec2 p,vec4 c,vec4 f,vec2 ctr,vec4 v){
 float lo=v.x,rg=max(v.y-v.x,.2);bool night=v.z>.5;vec2 o=vec2(1.5*pxr)/res;
 vec3 c0=min(c.rgb/max(v.y,.25),vec3(1.));float l=clamp((L(c.rgb)-lo)/rg,0.,1.);
 float gx=(L(smp(j,uv+vec2(o.x,0.)).rgb)-L(smp(j,uv-vec2(o.x,0.)).rgb))/rg,gy=(L(smp(j,uv+vec2(0.,o.y)).rgb)-L(smp(j,uv-vec2(0.,o.y)).rgb))/rg;
 float ed=length(vec2(gx,gy));bool col=c.a<.55;
 vec2 g=p/pxr;float h1=abs(fract((g.x+g.y)/6.)-.5)*2.,h2=abs(fract((g.x-g.y)/6.)-.5)*2.;
 float k1=smoothstep(.56,.3,l),k2=smoothstep(.3,.12,l);
 float a=max(step(h1,k1*.42),step(h2,k2*.5));a=max(a,step(l,.06));a=max(a,smoothstep(.16,.34,ed));
 vec3 ik=mix(ink,vec3(.45,.05,.06),f.x),base=paper;
 bool sil=col&&c.a>.3;float lc=L(c0),eg=smoothstep(.14,.3,ed);
 if(col&&!sil){base=ramp(min(lc*1.15,1.));a=max(step(lc,.04),smoothstep(.16,.34,ed));a=max(a,max(step(h1,smoothstep(.5,.2,lc)*.4),step(h2,smoothstep(.22,.06,lc)*.45)));}
 if(sil){float lit=step(h1,smoothstep(.5,.95,lc)*.42);base=ink;ik=paper;a=max(eg*.8,lit);}
 if(night&&!sil){if(col){base=ramp(min(lc*1.4,1.));ik=paper;a=eg*.9;}else{float lt=max(eg,max(step(.9,l),step(h1,smoothstep(.35,.85,l)*.5)));base=paper;a=1.-lt;}}
 if(f.z>0.&&a<.5){vec2 d=p-ctr;float an=atan(d.y,d.x),r=length(d)/length(res);float id=floor(an*70./3.14159);float sp=step(.72,hs(id+floor(time*12.)))*step(abs(fract(an*70./3.14159)-.5),.18)*smoothstep(.12,.3,r);a=max(a,sp*f.z);}
 return mix(mix(base,ik,a),paper,f.y);}
void main(){vec2 p=gl_FragCoord.xy,uv=p/res;float gr=fract(sin(dot(floor(p/pxr),vec2(12.9898,78.233)))*43758.5453);vec3 col=paper*(.975+gr*.045);
 for(int j=0;j<3;j++){if(j>=n)break;vec2 A=qa[j].xy,B=qa[j].zw,Cc=qb[j].xy,D=qb[j].zw;vec2 ctr=(A+B+Cc+D)*.25;
  float d=min(min(-cr(A,B,p),-cr(B,Cc,p)),min(-cr(Cc,D,p),-cr(D,A,p)));float bw=3.2*pxr;
  if(d>0.){vec4 c=smp(j,uv);col=d<bw?ink:raw>0.?c.rgb:inkify(j,uv,p,c,fx[j],ctr,lv[j]);
   if(lp[j].w>0.&&d>=bw&&raw<1.){float dd=length(p-lp[j].xy),m=smoothstep(lp[j].z,lp[j].z*.8,dd);vec4 dv=lv[j];dv.z=0.;vec3 li=inkify(j,uv,p,c,fx[j],ctr,dv);float sp=step(.985,hs(floor(p.x/(3.*pxr))*7.1+floor(p.y/(3.*pxr))*13.7))*.5;col=mix(mix(ink,paper,sp*.25),li,m);col=mix(col,paper,(1.-smoothstep(0.,1.6*pxr,abs(dd-lp[j].z)))*.9);}}
  else if(p.x>=pr[j].x&&p.x<=pr[j].z&&p.y>=pr[j].y&&p.y<=pr[j].w){vec4 c=smp(j,uv);if((c.a>.6&&c.a<.8)||c.a<.25){col=inkify(j,uv,p,c,fx[j],ctr,lv[j]);}}}
 gl_FragColor=vec4(col,1.);}`});
 const QS=new THREE.Scene(),QC=new THREE.OrthographicCamera(-1,1,1,-1,0,1);const qm=new THREE.Mesh(new THREE.PlaneGeometry(2,2),INK);qm.frustumCulled=false;QS.add(qm);

 /* a cada quadro de tela: onde está cada quadro, qual é o trecho atual, legendas e textos grandes */
 const cp=V(),ctg=V(),orb=(c,o)=>{o.p.set(c[0]+Math.sin(c[3])*Math.cos(c[4])*c[5],c[1]+Math.sin(c[4])*c[5],c[2]+Math.cos(c[3])*Math.cos(c[4])*c[5]);o.t.set(c[0],c[1],c[2])};
 const o0={p:V(),t:V()},o1={p:V(),t:V()};let voT=0,VIS=[];
 w.update=(dt,now)=>{const T=tale(),vh=innerHeight;if(!CT.pans.length)return;VIS=[];let best=null,bd=1e9;
  CT.pans.forEach(P=>{const r=P.el.getBoundingClientRect();P.r=r;P.pop=P.hero?0:r.height*.14;P.k=clamp((vh-r.top)/(vh+r.height),0,1);{const du=Math.min(.1,Math.max(0,now-(P.lu||now)));P.lu=now;P.ks=P.ks==null||Math.abs(P.k-P.ks)>.5?P.k:P.ks+(P.k-P.ks)*Math.min(1,du*6)}
   if(r.bottom>-2&&r.top-P.pop<vh+2)VIS.push(P);const dc=Math.abs(r.top+r.height/2-vh/2);if(dc<bd){bd=dc;best=P}
   if(P.act){const A=P.act;const dw=Math.min(.25,Math.max(0,now-(P.lt||now)));P.lt=now;if(A.t==='hold'&&P.hold&&!P.ok){P.v=Math.min(1,P.v+dw*.4);if(P.v>=1)P.done()}P.vs+=(P.v-P.vs)*Math.min(1,dw*4);if(P.ring)P.ring.style.strokeDashoffset=String(94.3*(1-P.vs));if(A.t==='draw'&&P.fit&&P.k>.05&&P.k<.95)P.fit()}
   const e=ctS(.06,.3,P.k);if(P.cap){P.cap.style.opacity=e;P.cap.style.transform=`translateY(${(1-e)*26}px)`}if(P.tag){P.tag.style.opacity=e;P.tag.style.transform=`translateX(${(1-e)*-18}px)`}});
  CT.bigs.forEach(el=>{const r=el.getBoundingClientRect(),e=ctS(vh*.95,vh*.45,r.top);el.querySelectorAll('.ln>span').forEach((s2,j)=>{const ej=clamp(e*1.6-j*.25,0,1);s2.style.transform=`translateY(${(1-ej)*105}%)`})});
  if(VIS.length>3)VIS=VIS.slice(-3);
  const hero=$pg.querySelector('.ct-ht');if(hero){const r=hero.getBoundingClientRect();hero.style.setProperty('--p',clamp(-r.top/vh,0,1))}
  const i=best?best.i:0;if(i!==CT.i){CT.i=i;voT=.7}
  if(voT>0){voT-=dt;if(voT<=0){const B=T.beats[i];ctVoice(T.id,i,B.txt||(i===0?T.t:''))}}
  $rail.style.height=(clamp($sc.scrollTop/Math.max(1,$sc.scrollHeight-vh),0,1)*100)+'%';
  if(CT_AU.pad&&CT_AU.on){const P=CT_AU.pad,t=CT_AU.ctx.currentTime,rm=((T.beats[i].fx||{}).rumble)||0;P.rg.gain.setTargetAtTime(rm*.5,t,.2);P.rog.gain.setTargetAtTime(rm*.25,t,.2)}};
 const U=INK.uniforms,DB=new THREE.Vector2(),TV=new THREE.Vector3();
 w.render=(dt,now)=>{renderer.getDrawingBufferSize(DB);const pr=renderer.getPixelRatio(),bw=DB.x,bh=DB.y,vh=innerHeight;RT.forEach(r=>{if(r.width!==bw||r.height!==bh)r.setSize(bw,bh)});
  if((fixT-=dt)<=0){fixT=1;fixA(s);MK.forEach(m=>{if(m.done)return;const R=m.get();if(R){mark(R,m.a);m.done=1}})}
  const T=tale(),fov=camera.fov,asp=camera.aspect;camera.fov=40;U.n.value=VIS.length;
  VIS.forEach((P,j)=>{const B=T.beats[P.i],k=P.ks==null?P.k:P.ks,AC=B.act,kA=AC&&(AC.t==='hold'||AC.t==='tap')?P.vs:k;setEnv(B.env);const R=SEA[CT.c].anim(P.i,kA,now,P)||{};
   const sp=sun.userData.p;if(sp){const c=R.sun||[0,0,0];sun.position.set(c[0]+sp[0],sp[1],c[2]+sp[2]);sun.target.position.set(...c)}
   hemi.intensity=(hemi.userData.i||.7)+(R.light||0);stars.material.opacity=R.stars?.9:0;glint.position.z=R.glintZ||0;glint.position.x=CT.c===0&&P.i>=8?(P.i===10||P.i===11?CTX:CTA):0;
   const e=ctE(clamp((k-.12)/.76,0,1));if(B.pt){cp.set(...ctL(B.pt[0],B.pt[2],e));ctg.set(...ctL(B.pt[1],B.pt[3],e))}else{orb(B.c[0],o0);orb(B.c[1],o1);cp.lerpVectors(o0.p,o1.p,e);ctg.lerpVectors(o0.t,o1.t,e)}
   const fm=AC&&AC.t==='hold'?(P.hold?.35:.08)+.65*P.vs:1,fx0=B.fx||{},fx={red:(fx0.red||0)*(AC&&AC.t==='hold'?.3+.7*P.vs:1),shake:(fx0.shake||0)*fm,flash:fx0.flash};
   if(AC&&AC.t==='hold'){if(P.ok&&P.flT==null)P.flT=now}else if(k<.3)P.flT=null;else if(P.flT==null&&k>.4)P.flT=now;const fl=fx.flash&&P.flT!=null?Math.max(0,1-(now-P.flT)/.45)*.85:0;
   const kick=Math.max(fx.flash?fl:0,R.kick||0),sh=(fx.shake||0)*.6+(R.shake||0)+kick*.9;if(sh){cp.x+=(Math.random()-.5)*sh;cp.y+=(Math.random()-.5)*sh}
   camera.position.copy(cp);camera.lookAt(ctg);camera.fov=40*(1-.13*kick);
   const r=P.r,x=r.left,y=r.top-P.pop,ww=r.width,hh=r.height+P.pop;camera.aspect=ww/hh;camera.updateProjectionMatrix();
   const key=CT.c+'_'+P.i;let XB=EXB[key];if(!XB||(!XB.fin&&Math.abs(k-.5)<.12)){XB=EXB[key]=Object.assign(measure(),{fin:Math.abs(k-.5)<.12})}
   const rt=RT[j],X=x*pr,Y=(vh-(y+hh))*pr;rt.viewport.set(X,Y,ww*pr,hh*pr);rt.scissor.set(X,Y,ww*pr,hh*pr);rt.scissorTest=true;renderer.setRenderTarget(rt);renderer.render(s,camera);
   const q=P.sl,px=(fx2,fy)=>[(r.left+fx2*r.width)*pr,(vh-(r.top+fy*r.height))*pr];const a=px(0,q[0]),b=px(1,q[1]),c=px(1,1-q[2]),d=px(0,1-q[3]);
   U.qa.value[j].set(a[0],a[1],b[0],b[1]);U.qb.value[j].set(c[0],c[1],d[0],d[1]);U.pr.value[j].set(X,Y,X+ww*pr,Y+hh*pr);
   const pk=AC&&AC.t==='hold'?(P.hold?1:.3):Math.max(0,1-Math.abs(k-.5)/.25);U.fx.value[j].set(fx.red||0,Math.max(fl,(R.kick||0)*.6),fx.shake?Math.min(1,fx.shake*3)*pk:0,0);U.lv.value[j].set(XB.lo,XB.hi,XB.night,0);
    if(AC&&AC.t==='lamp'){const tg=A2.th[1].g.position;TV.set(tg.x,tg.y+1.2,tg.z).project(camera);const tx=x+(TV.x*.5+.5)*ww,ty=y+(1-(TV.y*.5+.5))*hh;P.tx=(tx-r.left)/r.width;P.ty=(ty-r.top)/r.height;
     if(P.lx==null){P.lx=.25;P.ly=.45}const dl=Math.min(.25,Math.max(0,now-(P.lt2||now)));P.lt2=now;const lx=r.left+P.lx*r.width,ly=r.top+P.ly*r.height,R0=Math.min(ww,hh)*.2;if(!P.ok&&Math.hypot(lx-tx,ly-ty)<R0*.75&&TV.z<1){P.v=Math.min(1,P.v+dl*.7);if(P.v>=1)P.done()}
     P.grow=Math.min(1,(P.grow||0)+(P.ok?dl*.8:0));const Rr=lerp(R0,Math.hypot(ww,hh),ctE(P.grow));U.lp.value[j].set(lx*pr,(vh-ly)*pr,Rr*pr,P.grow>=1?0:1)}else U.lp.value[j].set(0,0,0,0)});
  renderer.setRenderTarget(null);camera.fov=fov;camera.aspect=asp;camera.updateProjectionMatrix();
  U.raw.value=EL.ctRaw?1:0;U.res.value.set(bw,bh);U.pxr.value=pr;U.time.value=now;renderer.render(QS,QC)};
}});
