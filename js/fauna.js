/* Fauna de Érebo: criaturas originais montadas por partes, com animação em loop,
   e pranchas em estilo mangá geradas a partir do próprio modelo. */

/* ficha de cada criatura: tipo de corpo e enfeites */
const FAUNA={
 'Muscapelo':{t:'quad',bulk:1.25,legs:.85,neck:.4,head:.5,horn:'stub',back:'moss',tail:.45,acc:'#3f5a2a',eye:'#ffe08a'},
 'Bico-Lâmina':{t:'raptor',beak:'blade',crest:true,acc:'#e8dcc0',eye:'#ffcf5a'},
 'Rei-Casca':{t:'quad',bulk:1.45,legs:.6,low:true,back:'plates',horn:'crest',tail:1.3,acc:'#2e241c',eye:'#ffb347'},
 'Estrondo-de-Juba':{t:'quad',bulk:.9,legs:1.15,slim:true,mane:'#5a2e14',tail:1.15,head:.58,ears:true,eye:'#ffd36b'},
 'Escavador-Pálido':{t:'serpent',n:16,r:.8,frill:true,burrow:true,eye:'#ff9a5a'},
 'Grande Vigia da Estepe':{t:'wyvern',horn:'crest',acc:'#6a4a22',eye:'#ffe08a'},
 'Sapo-Sino':{t:'frog',acc:'#e8d070',eye:'#ffe08a'},
 'Serpe-Raiz':{t:'serpent',n:18,r:.95,fins:true,roots:true,eye:'#9dffb0'},
 'Dama Escarlate':{t:'wyvern',slim:true,acc:'#ffd0a0',eye:'#ffe2a8',pollen:'#ffd36b'},
 'Carneiro-Ferrugem':{t:'quad',bulk:1,legs:.95,horn:'ram',back:'wool',tail:.25,head:.5,eye:'#ffcf5a'},
 'Abutre-de-Pedra':{t:'bird',acc:'#d9cbb5',eye:'#ff6a2a'},
 'Chifre-Duplo':{t:'quad',bulk:1.35,legs:.85,horn:'twin',back:'plates',tail:.9,head:.62,eye:'#ff7a45'},
 'Raia-de-Vento':{t:'ray',acc:'#7fd8ff'},
 'Coralino':{t:'quad',bulk:1.15,legs:.8,back:'coral',horn:'crest',tail:1,acc:'#ffd0e6',eye:'#7fffd4'},
 'Medusa-Celeste':{t:'jelly'},
 'Formiga-Lanterna':{t:'ant',glow:'#ffd36b'},
 'Sombra-de-Esporo':{t:'raptor',spots:'#7dffb0',eye:'#7dffb0',crest:true},
 'Concha-Lua':{t:'shell',glow:'#dff6ff'},
 'Dentes-de-Abismo':{t:'school',eye:'#7fd8ff'},
 'Leviatã-Coroa':{t:'serpent',n:22,r:1.25,fins:true,crown:'#7fd8ff',eye:'#bfefff'},
 'Lebre-de-Geada':{t:'hare',eye:'#7fd8ff'},
 'Uivo-Branco':{t:'quad',bulk:.85,legs:1.05,slim:true,ears:true,tail:1,head:.5,snout:1.8,mane:'#ffffff',eye:'#7fd8ff'},
 'Presa-Glacial':{t:'quad',bulk:1.35,legs:.8,horn:'tusk',back:'ice',tail:.8,head:.62,eye:'#bfefff'},
 'Rói-Osso':{t:'raptor',hunch:true,back:'spikes',eye:'#d0ff7a'},
 'Fole-Ácido':{t:'bellows',glow:'#9adf6a',eye:'#d0ff7a'},
 'Carcaça-Que-Anda':{t:'quad',bulk:1.3,legs:1,back:'bones',horn:'ram',tail:.9,skull:true,eye:'#9adf6a'},
 'O Ceifador Pálido':{t:'wyvern',tatter:true,scythe:true,acc:'#a8a090',eye:'#dff6ff'},
 'Lagarto-Brasa':{t:'raptor',magma:'#ff7a2a',low:true,eye:'#ffd36b'},
 'Comedor-de-Cristal':{t:'quad',bulk:1.2,legs:.8,back:'crystal',tail:.8,snout:1.9,head:.6,eye:'#ff9aff'},
 'Dragão-Prisma':{t:'wyvern',prism:true,horn:'crest',eye:'#ffffff'},
 'Vigias de Pedra':{t:'golem',spear:true},
 'O Ajoelhado':{t:'golem',kneel:true}
};
const FA_BY_TYPE={quad:{t:'quad'},deer:{t:'quad',horn:'antler'},raptor:{t:'raptor'},wyvern:{t:'wyvern'},flyer:{t:'bird'},serpent:{t:'serpent'},blob:{t:'frog'},ray:{t:'ray'},jelly:{t:'jelly'},fish:{t:'school'},golem:{t:'golem'}};
const FA_AIR={wyvern:1,bird:1,ray:1,jelly:1};

/* materiais e peças */
function faMat(col,o={}){const m=std(col,Object.assign({roughness:.55},o));m.userData.tx=0;return m}
const shade=(c,k)=>'#'+C(c).multiplyScalar(k).getHexString();
const mixc=(a,b,t)=>'#'+C(a).lerp(C(b),t).getHexString();
function ell(r,s,m,p){const x=mesh(new THREE.SphereGeometry(r,28,18),m,p);x.scale.set(s[0],s[1],s[2]);return x}
function cone(r,h,m,p,n=10){return mesh(new THREE.ConeGeometry(r,h,n),m,p)}
/* segmento afunilado ao longo de +x, a partir da origem */
function seg(len,r0,r1,m,n=16){const g=new THREE.CylinderGeometry(r1,r0,len,n,4);g.rotateZ(-PI/2);g.translate(len/2,0,0);return mesh(g,m)}
/* osso entre dois pontos */
function bone(a,b,r,m,r2){const A=V(...a),B=V(...b),d=B.clone().sub(A),L=d.length();const g=new THREE.CylinderGeometry(r2??r*.7,r,L,10);g.translate(0,L/2,0);const x=mesh(g,m);x.position.copy(A);x.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return x}
const eyes=(hd,r,x,y,z,col)=>{const em=glowM(col,2.4);[1,-1].forEach(s=>{hd.add(mesh(new THREE.SphereGeometry(r,12,10),em,[x,y,s*z],false))})};

function horns(S,hd,hr,acc){const h=S.horn;if(!h)return;
 if(h==='stub')[1,-1].forEach(s=>{const c=cone(hr*.17,hr*.65,acc,[0,hr*.85,s*hr*.42],8);c.rotation.set(s*-.35,0,.35);hd.add(c)});
 if(h==='ram')[1,-1].forEach(s=>{const p=[];for(let i=0;i<=24;i++){const a=i/24*PI*1.7,r=hr*(.72-.32*i/24);p.push([-Math.sin(a)*r,hr*.45+Math.cos(a)*r,s*(hr*.58+i/24*hr*.32)])}hd.add(tube(p,hr*.15,acc,48))});
 if(h==='twin')[1,-1].forEach(s=>{const c=cone(hr*.16,hr*2.4,acc,[hr*.9,hr*.75,s*hr*.42],10);c.rotation.set(s*.12,0,-1.15);hd.add(c)});
 if(h==='antler'){const gm=glowM('#bfe8ff',1.6);[1,-1].forEach(s=>{hd.add(tube([[0,hr*.7,s*hr*.3],[-.1,hr*1.6,s*hr*.6],[-.4,hr*2.3,s*hr*.9],[-.1,hr*2.9,s*hr*1.1]],.06,gm,14));hd.add(tube([[-.1,hr*1.6,s*hr*.6],[.4,hr*2.1,s*hr*.9]],.05,gm,8))})}
 if(h==='crest')for(let k=0;k<5;k++){const c=cone(hr*.12,hr*(1.6-k*.18),acc,[-hr*.2-k*hr*.22,hr*.75,0],6);c.rotation.z=.9+k*.08;c.scale.z=.4;hd.add(c)}
 if(h==='tusk'){const tm=faMat('#f4f1e8',{roughness:.35});[1,-1].forEach(s=>hd.add(tube([[hr*.9,-hr*.45,s*hr*.35],[hr*1.5,-hr*.9,s*hr*.55],[hr*2.1,-hr*.5,s*hr*.6],[hr*2.3,hr*.2,s*hr*.5]],hr*.12,tm,20)))}}

function backDeco(S,body,b,col){const k=S.back;if(!k)return;
 if(k==='moss'){const mm=faMat('#5f8f3a',{roughness:1});for(let i=0;i<22;i++){const x=rr(-1.3,1.2)*b,z=rr(-.5,.5)*b;const r=rr(.28,.5)*b;const y=.62*b*Math.sqrt(Math.max(.1,1-(x/(1.6*b))**2-(z/(.8*b))**2));body.add(mesh(new THREE.IcosahedronGeometry(r,1),mm,[x,y,z]))}}
 if(k==='plates'){const pm=faMat(shade(col,.6),{roughness:.9});for(let i=0;i<7;i++){const x=(1.1-i*.38)*b;[1,-1].forEach(s=>{const p=mesh(new THREE.BoxGeometry(.6*b,.12*b,.7*b),pm,[x,.62*b,s*.32*b]);p.rotation.set(s*.55,0,.15);body.add(p)})}}
 if(k==='spikes'){const sm=faMat('#e8e0cc',{roughness:.4});for(let i=0;i<8;i++){const c=cone(.12*b,.6*b,sm,[(1-i*.3)*b,.6*b,0],6);c.rotation.z=.4;body.add(c)}}
 if(k==='coral'){const cm=faMat('#ff8fc0',{roughness:.7}),tip=glowM('#7fffd4',1.6);for(let i=0;i<9;i++){const x=rr(-1.1,1)*b,z=rr(-.4,.4)*b,h=rr(.8,1.6)*b;const br=group(body,[x,.55*b,z]);br.add(bone([0,0,0],[rr(-.3,.3),h,rr(-.3,.3)],.1*b,cm));br.add(bone([0,h*.5,0],[rr(-.5,.5),h*.9,rr(-.5,.5)],.07*b,cm));br.add(mesh(new THREE.SphereGeometry(.09*b,8,6),tip,[0,h,0],false))}}
 if(k==='crystal'||k==='ice'){const m=k==='ice'?new THREE.MeshStandardMaterial({color:'#dff6ff',emissive:'#5fb6ff',emissiveIntensity:.5,transparent:true,opacity:.85,roughness:.1}):new THREE.MeshStandardMaterial({color:'#ffe9ff',emissive:'#b13dff',emissiveIntensity:1.2,roughness:.1});m.userData.tx=0;
  for(let i=0;i<10;i++){const c=mesh(new THREE.OctahedronGeometry(.3*b,0),m,[rr(-1.1,1)*b,.6*b,rr(-.35,.35)*b]);c.scale.set(1,rr(2,4),1);c.rotation.set(rr(-.5,.5),rnd(),rr(-.6,.6));body.add(c)}}
 if(k==='bones'){const bm=faMat('#efe8d6',{roughness:.45});for(let i=0;i<6;i++){const t=new THREE.Mesh(new THREE.TorusGeometry(.78*b,.07*b,6,24,PI*1.15),bm);t.position.x=(.9-i*.3)*b;t.rotation.set(0,PI/2,-PI*.07);t.scale.set(1,1,1);body.add(t)}for(let i=0;i<9;i++)body.add(cone(.09*b,.35*b,bm,[(1.2-i*.3)*b,.78*b,0],6))}
 if(k==='wool'){const wm=faMat(mixc(col,'#ffe0c0',.3),{roughness:1});for(let i=0;i<26;i++){const a=rnd()*TAU,x=rr(-1.3,1.1)*b;body.add(mesh(new THREE.SphereGeometry(rr(.3,.45)*b,10,8),wm,[x,Math.abs(Math.sin(a))*.55*b+.05,Math.cos(a)*.6*b]))}}}

/* ---------- quadrúpedes ---------- */
function buildQuad(S,col){const g=new THREE.Group(),b=S.bulk||1,hl=1.5*(S.legs||1)*(S.low?.72:1);
 const m=faMat(col),dk=faMat(shade(col,.55)),lt=faMat(mixc(col,'#fff2dc',.4)),acc=faMat(S.acc||shade(col,.42));
 const body=group(g,[0,hl+.55*b,0]);const tor=ell(1,[1.55*b,.8*b,.76*b],m,[0,0,0]);body.add(tor);
 body.add(ell(.86,[b,.95*b,.88*b],m,[.95*b,.1*b,0]),ell(.8,[1.15*b,.45*b,.66*b],lt,[.1*b,-.4*b,0]),ell(.8,[.9*b,.85*b,.8*b],m,[-1*b,.05*b,0]));
 const nl=S.neck??.5,nk=group(body,[1.5*b,.3*b,0]);nk.rotation.z=.55+nl*.4;nk.add(seg(.75+nl,.46*b,.34*b,m));
 const hd=group(nk,[.75+nl,0,0]);const hz=-(.55+nl*.4);hd.rotation.z=hz;const hr=(S.head||.55)*Math.max(.85,b);
 hd.add(ell(hr,[1.15,.92,.9],m,[0,0,0]));const sn=S.snout||1.3;hd.add(ell(hr*.62,[sn,.62,.72],m,[hr*.88,-hr*.18,0]));
 const jaw=group(hd,[hr*.3,-hr*.42,0]);jaw.add(ell(hr*.5,[sn*1.1,.3,.6],dk,[hr*.6,0,0]));
 eyes(hd,hr*.13,hr*.62,hr*.3,hr*.5,S.eye||'#ffd36b');
 if(S.ears)[1,-1].forEach(s=>{const e=cone(hr*.24,hr*.85,m,[-hr*.15,hr*.85,s*hr*.42],6);e.rotation.x=s*-.3;hd.add(e)});
 if(S.skull){const sk=faMat('#efe8d6',{roughness:.4});hd.add(ell(hr*1.04,[1.18,.8,.94],sk,[hr*.05,hr*.08,0]));hd.add(ell(hr*.6,[1.5,.5,.74],sk,[hr*.95,-hr*.1,0]))}
 horns(S,hd,hr,acc);
 if(S.mane){const mm=faMat(S.mane,{roughness:1});for(let i=0;i<22;i++){const a=i/22*TAU;const c=cone(.2*b,.9*b,mm,[0,Math.cos(a)*.42*b,Math.sin(a)*.42*b],6);c.rotation.x=a;c.rotation.z=-.5;nk.add(c)}nk.add(ell(.5*b,[1.1,1,1],mm,[.15*b,0,0]))}
 const tl=S.tail??.8,tail=[];if(tl>0){let p=group(body,[-1.5*b,.18*b,0]);for(let k=0;k<6;k++){const j=group(p,k?[-.55*tl,0,0]:[0,0,0]);const r0=.3*b*(1-k/6)+.05,r1=.3*b*(1-(k+1)/6)+.04;const sg=seg(.6*tl,r0,r1,k>3&&S.mane?faMat(S.mane):m);sg.rotation.y=PI;j.add(sg);tail.push(j);p=j}tail[0].rotation.z=-.3}
 const legs=[[1,1],[1,-1],[-1,1],[-1,-1]].map(([fx,s],i)=>{const r=(S.slim?.16:.25)*b;const hip=group(g,[fx*1.05*b,hl,s*.55*b]);
  hip.add(ell(r*1.6,[1,1.4,1],m,[0,-hl*.08,0]));hip.add(mesh(new THREE.CylinderGeometry(r*1.1,r*1.35,hl*.55,12),m,[0,-hl*.27,0]));const kn=group(hip,[0,-hl*.52,0]);
  kn.add(mesh(new THREE.CylinderGeometry(r*.72,r*.95,hl*.5,12),dk,[0,-hl*.24,0]));kn.add(ell(r*1.05,[1.5,.55,1.15],acc,[r*.35,-hl*.48,0]));return{hip,kn,i}});
 backDeco(S,body,b,col);
 const by=hl+.55*b,b0=tor.scale.clone();
 const anim=(t,walk)=>{if(walk){legs.forEach(l=>{const ph=t*5.2+(l.i===0||l.i===3?0:PI);l.hip.rotation.z=Math.sin(ph)*.42;l.kn.rotation.z=-Math.max(0,Math.sin(ph+.8))*.7});body.position.y=by+Math.abs(Math.sin(t*5.2))*.06;hd.rotation.y=Math.sin(t*.9)*.15;hd.rotation.z=hz;jaw.rotation.z=0;body.rotation.z=0}
  else{const c=t%8,ro=c>5.6&&c<7.2?Math.sin((c-5.6)/1.6*PI):0;legs.forEach(l=>{l.hip.rotation.z=l.i<2?-ro*.25:ro*.08;l.kn.rotation.z=0});body.position.y=by+ro*.25;body.rotation.z=ro*.12;
   hd.rotation.y=Math.sin(t*.6)*.4*(1-ro);hd.rotation.z=hz+ro*.5;jaw.rotation.z=-ro*.6;const br=1+Math.sin(t*2)*.03;tor.scale.set(b0.x,b0.y*br,b0.z*br)}
  tail.forEach((j,k)=>{j.rotation.y=Math.sin(t*2.2-k*.7)*.2;if(k)j.rotation.z=Math.sin(t*1.3-k*.5)*.06})};
 return{g,anim}}

/* lebre */
function buildHare(S,col){const g=new THREE.Group(),m=faMat(col),lt=faMat('#ffffff'),inn=faMat('#ffc6d8');
 const body=group(g,[0,1,0]);body.add(ell(.8,[1.2,.85,.8],m,[0,0,0]),ell(.6,[1,.9,.85],m,[.75,.35,0]));const hd=group(body,[1.15,.95,0]);hd.add(ell(.45,[1.2,1,.9],m,[0,0,0]),ell(.2,[1,.8,.9],inn,[.5,-.08,0]));
 eyes(hd,.07,.32,.12,.25,S.eye||'#7fd8ff');const ears=[1,-1].map(s=>{const e=group(hd,[-.1,.35,s*.18]);e.add(ell(.16,[.8,3.4,.5],m,[0,.5,0]),ell(.1,[.5,2.6,.3],inn,[.05,.5,0]));e.rotation.x=s*-.15;return e});
 body.add(mesh(new THREE.SphereGeometry(.28,10,8),lt,[-.95,.2,0]));const lg=[1,-1].map(s=>{const l=group(body,[-.4,-.45,s*.4]);l.add(ell(.35,[1.6,.6,.6],m,[.2,-.2,0]));return l});
 const anim=(t,walk)=>{const h=walk?Math.max(0,Math.sin(t*6)):Math.max(0,Math.sin(t*2.4))*(t%5<2.5?1:0);body.position.y=1+h*(walk?.8:.5);body.rotation.z=walk?Math.sin(t*6)*.15:0;lg.forEach(l=>l.rotation.z=-h*.6);ears.forEach((e,k)=>e.rotation.z=-.25-Math.sin(t*3+k)*.12-h*.3);hd.rotation.y=walk?0:Math.sin(t*.8)*.4};
 return{g,anim}}

/* ---------- bípedes ---------- */
function buildRaptor(S,col){const g=new THREE.Group(),m=faMat(col),dk=faMat(shade(col,.5)),lt=faMat(mixc(col,'#fff2dc',.35)),acc=faMat(S.acc||'#e8dcc0',{roughness:.3,metalness:.2});
 const hy=S.low?1.5:2.2;const body=group(g,[0,hy,0]);body.rotation.z=S.hunch?.35:.12;
 const tor=ell(1,[1.3,.62,.58],m,[0,0,0]);body.add(tor,ell(.6,[1.2,.6,.8],lt,[.2,-.3,0]),ell(.7,[1,.95,.9],m,[.9,.18,0]));
 const nk=group(body,[1.3,.4,0]);nk.rotation.z=S.low?.35:.85;nk.add(seg(1.1,.36,.24,m));const hd=group(nk,[1.1,0,0]);const hz=S.low?-.3:-.85;hd.rotation.z=hz;
 hd.add(ell(.42,[1.45,.78,.72],m,[.2,0,0]));const jaw=group(hd,[.1,-.18,0]);jaw.add(ell(.3,[1.8,.32,.6],dk,[.45,0,0]));
 if(S.beak==='blade'){const bl=cone(.3,1.6,acc,[1,.02,0],4);bl.rotation.z=-PI/2;bl.scale.z=.35;hd.add(bl)}else hd.add(ell(.3,[1.6,.45,.62],m,[.7,-.05,0]));
 eyes(hd,.07,.42,.14,.24,S.eye||'#ffcf5a');
 if(S.crest)for(let k=0;k<4;k++){const c=cone(.07,.8-k*.12,acc,[-.25-k*.15,.3,0],5);c.rotation.z=1+k*.1;hd.add(c)}
 if(S.back==='spikes'){const sm=faMat('#e8e0cc',{roughness:.4});for(let i=0;i<7;i++){const c=cone(.09,.55,sm,[.9-i*.35,.55,0],6);c.rotation.z=.5;body.add(c)}}
 if(S.spots){const gm=glowM(S.spots,2);for(let i=0;i<16;i++){const a=rnd()*TAU,x=rr(-1.1,1.1);body.add(mesh(new THREE.SphereGeometry(rr(.05,.1),8,6),gm,[x,Math.abs(Math.sin(a))*.55,Math.cos(a)*.5],false))}}
 if(S.magma){const gm=glowM(S.magma,2.2);for(let i=0;i<5;i++){const t=new THREE.Mesh(new THREE.TorusGeometry(.6-Math.abs(i-2)*.08,.035,6,24),gm);t.position.x=.7-i*.35;t.rotation.y=PI/2;t.scale.set(1,1,1);body.add(t)}}
 const arms=[1,-1].map(s=>{const a=group(body,[.9,-.1,s*.45]);a.add(bone([0,0,0],[.3,-.5,0],.08,dk));for(let k=0;k<3;k++){const c=cone(.03,.25,acc,[.42,-.6,(k-1)*.06],5);c.rotation.z=-2.2;a.add(c)}return a});
 let p=group(body,[-1.25,.05,0]);const tail=[];for(let k=0;k<7;k++){const j=group(p,k?[-.55,0,0]:[0,0,0]);const sg=seg(.6,.34*(1-k/7)+.04,.34*(1-(k+1)/7)+.03,m);sg.rotation.y=PI;j.add(sg);if(S.magma&&k%2)j.add(mesh(new THREE.TorusGeometry(.22*(1-k/7)+.05,.03,6,16),glowM(S.magma,2.2),[-.3,0,0],false).rotateY(PI/2));tail.push(j);p=j}tail[0].rotation.z=-.15;
 const legs=[1,-1].map(s=>{const hip=group(g,[-.1,hy,s*.42]);hip.add(ell(.42,[1,1.4,.9],m,[0,-.15,0]));const th=group(hip,[0,0,0]);th.add(bone([0,0,0],[.45,-hy*.45,0],.2,m,.13));const kn=group(th,[.45,-hy*.45,0]);kn.add(bone([0,0,0],[-.35,-hy*.35,0],.13,dk,.09));
  const an=group(kn,[-.35,-hy*.35,0]);an.add(bone([0,0,0],[.1,-hy*.2,0],.09,dk,.07));for(let k=0;k<3;k++){const c=cone(.05,.4,acc,[.3,-hy*.2+.02,(k-1)*.12],5);c.rotation.z=-PI/2;an.add(c)}return{th,kn}});
 const t0=tor.scale.clone();
 const anim=(t,walk)=>{if(walk){legs.forEach((l,i)=>{const ph=t*7+i*PI;l.th.rotation.z=Math.sin(ph)*.5;l.kn.rotation.z=Math.max(0,Math.sin(ph-.5))*.4});body.position.y=hy+Math.abs(Math.sin(t*7))*.08;hd.rotation.y=Math.sin(t*1.3)*.2;jaw.rotation.z=0}
  else{const c=t%6,sc=c>4.2&&c<5.4?Math.sin((c-4.2)/1.2*PI):0;legs.forEach(l=>{l.th.rotation.z=0;l.kn.rotation.z=0});body.position.y=hy+Math.sin(t*2)*.04;hd.rotation.y=Math.sin(t*.9)*.5*(1-sc);hd.rotation.z=hz+sc*.6;jaw.rotation.z=-sc*.7;const br=1+Math.sin(t*2.4)*.03;tor.scale.set(t0.x,t0.y*br,t0.z*br)}
  arms.forEach((a,k)=>a.rotation.z=Math.sin(t*2+k)*.15);tail.forEach((j,k)=>j.rotation.y=Math.sin(t*2.6-k*.6)*.16)};
 return{g,anim}}

/* ---------- asas (membrana entre dedos) ---------- */
function wingGeo(s,o={}){const P={sh:[0,0,0],el:[-.6,.5,2.4],wr:[.3,.8,4.6],t:[[2.3,.2,8.2],[-.6,-.1,8.9],[-3,-.3,7.4],[-4.4,-.4,4.4]],bk:[-2.8,-.2,.8]};
 if(o.tatter)P.t=[[2,.2,7.8],[-.4,-.2,8.2],[-2.2,-.3,6.2],[-3.6,-.5,5.6]];
 const z=p=>[p[0],p[1],p[2]*s];const v=[];const tri=(a,b,c)=>v.push(...z(a),...z(b),...z(c));
 const T=P.t;tri(P.wr,T[0],T[1]);tri(P.wr,T[1],T[2]);tri(P.wr,T[2],T[3]);tri(P.wr,T[3],P.bk);tri(P.wr,P.bk,P.el);tri(P.el,P.bk,P.sh);
 if(o.tatter){for(let k=0;k<3;k++){const a=T[k],b=T[k+1];const mid=[(a[0]+b[0])/2+.3,(a[1]+b[1])/2,(a[2]+b[2])/2-1.6];tri(a,mid,P.wr)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();return{g,P}}
function makeWing(par,s,col,o){const w=group(par,[.4,.45,s*.5]);const{g,P}=wingGeo(s,o);
 const mm=o.prism?new THREE.MeshStandardMaterial({color:'#ffe6ff',emissive:'#a8d8ff',emissiveIntensity:.7,transparent:true,opacity:.6,side:THREE.DoubleSide,roughness:.1}):faMat(o.mem||mixc(col,'#000',.25),{side:THREE.DoubleSide,transparent:!!o.tatter,opacity:o.tatter?.88:1,roughness:.7});mm.userData.tx=0;
 w.add(mesh(g,mm,null));const bm=faMat(shade(col,.7));const z=p=>[p[0],p[1],p[2]*s];w.add(bone(z(P.sh),z(P.el),.18,bm,.14),bone(z(P.el),z(P.wr),.14,bm,.1));P.t.forEach(t=>w.add(bone(z(P.wr),z(t),.08,bm,.03)));
 const cl=cone(.06,.4,faMat('#f4f1e8'),z([P.wr[0]+.3,P.wr[1]+.1,P.wr[2]]),5);cl.rotation.z=-PI/2;w.add(cl);
 if(o.feather){const fm=faMat(o.feather,{side:THREE.DoubleSide});for(let k=0;k<7;k++){const a=P.t[0],b=P.t[3];const f=mesh(new THREE.PlaneGeometry(.5,2.6),fm,null,false);const tt=k/6;f.position.set(lerp(a[0],b[0],tt),0,s*lerp(a[2],b[2],tt)*.95);f.rotation.set(PI/2,0,lerp(.3,-.6,tt));w.add(f)}}
 return w}

function buildWyvern(S,col){const g=new THREE.Group(),m=faMat(S.prism?'#f3e6ff':col,S.prism?{emissive:'#c9a7ff',emissiveIntensity:.35,roughness:.2}:{}),dk=faMat(shade(col,.5)),lt=faMat(mixc(col,'#fff2dc',.35)),acc=faMat(S.acc||shade(col,.45));
 const body=group(g,[0,2.6,0]);const tor=ell(1,[1.9,.72,.78],m,[0,0,0]);body.add(tor,ell(.8,[1.4,.5,.7],lt,[.3,-.35,0]),ell(.82,[1.1,1,.95],m,[1.2,.15,0]));
 if(S.prism){const cm=new THREE.MeshStandardMaterial({color:'#fff',emissive:'#ff9aff',emissiveIntensity:1.1,roughness:.05});cm.userData.tx=0;for(let i=0;i<12;i++){const c=mesh(new THREE.OctahedronGeometry(.18,0),cm,[rr(-1.4,1.3),rr(.3,.7),rr(-.5,.5)]);c.scale.y=rr(2,3.5);c.rotation.set(rr(-.4,.4),rnd(),rr(-.6,.6));body.add(c)}}
 if(S.slim)tor.scale.set(1.9,.6,.62);
 // pescoço articulado
 const neck=[];let p=group(body,[1.7,.4,0]);for(let k=0;k<4;k++){const j=group(p,k?[.62,0,0]:[0,0,0]);j.rotation.z=k?.0:.75;j.add(seg(.7,.4-k*.05,.34-k*.05,m));neck.push(j);p=j}
 const hd=group(p,[.68,0,0]);hd.rotation.z=-.7;hd.add(ell(.5,[1.4,.75,.75],m,[.25,0,0]),ell(.33,[1.6,.5,.62],m,[.9,-.08,0]));const jaw=group(hd,[.15,-.25,0]);jaw.add(ell(.3,[2,.3,.55],dk,[.6,0,0]));
 eyes(hd,.08,.55,.17,.27,S.eye||'#ffe08a');horns(S,hd,.5,acc);if(!S.horn)[1,-1].forEach(s=>{const c=cone(.08,.9,acc,[-.25,.3,s*.25],6);c.rotation.set(s*-.4,0,1.2);hd.add(c)});
 // cauda
 const tail=[];p=group(body,[-1.8,.1,0]);for(let k=0;k<9;k++){const j=group(p,k?[-.62,0,0]:[0,0,0]);const sg=seg(.66,.34*(1-k/9)+.05,.34*(1-(k+1)/9)+.04,m);sg.rotation.y=PI;j.add(sg);tail.push(j);p=j}
 if(S.scythe){const sm=faMat('#e8e4da',{metalness:.3,roughness:.3});const bl=tube([[0,0,0],[-.6,.7,0],[-.6,1.8,0],[.2,2.6,0]],.1,sm,20);p.add(bl);p.add(cone(.12,.6,sm,[.25,2.75,0],5))}
 else{const sp=cone(.35,.9,acc,[-.7,0,0],4);sp.rotation.z=PI/2;sp.scale.z=.3;p.add(sp)}
 const wings=[1,-1].map(s=>makeWing(body,s,col,{tatter:S.tatter,prism:S.prism,mem:S.tatter?'#6a6458':null}));
 const legs=[1,-1].map(s=>{const hip=group(body,[-.7,-.3,s*.55]);hip.add(ell(.45,[1.2,1.3,.9],m,[0,-.2,0]));hip.add(bone([0,0,0],[.4,-1.1,0],.2,m,.13));const kn=group(hip,[.4,-1.1,0]);kn.add(bone([0,0,0],[-.3,-1.1,0],.13,dk,.09));for(let k=0;k<3;k++){const c=cone(.05,.4,acc,[-.05,-1.15,(k-1)*.14],5);c.rotation.z=-PI/2;kn.add(c)}return hip});
 let pol=null;if(S.pollen){pol=pts(90,()=>[rr(-3,3),rr(-1,2.5),rr(-4,4),S.pollen],.35,{opacity:.8});g.add(pol)}
 const anim=(t,fly)=>{const f=fly?Math.sin(t*3.2)*.65:(Math.sin(t*1.1)*.18+((t%9)>7.4?Math.sin((t%9-7.4)/1.6*TAU)*.5:0));wings.forEach((w,k)=>{const s=k?-1:1;w.rotation.x=-s*(f+(fly?0:.25));w.rotation.y=s*(fly?0:.2)});
  body.position.y=fly?2.6+Math.sin(t*3.2+1)*.25:2.6+Math.sin(t*1.1)*.06;legs.forEach(l=>l.rotation.z=fly?.7:0);
  neck.forEach((j,k)=>{j.rotation.y=Math.sin(t*.8-k*.4)*.12;if(k)j.rotation.z=Math.sin(t*1.2-k*.5)*.05});const c=t%7,ro=!fly&&c>5&&c<6.4?Math.sin((c-5)/1.4*PI):0;hd.rotation.z=-.7+ro*.5;jaw.rotation.z=-ro*.6;
  tail.forEach((j,k)=>{j.rotation.y=Math.sin(t*1.8-k*.5)*.12;j.rotation.z=fly?Math.sin(t*3.2-k*.4)*.04:0});if(pol)pol.rotation.y+=.01};
 return{g,anim}}

function buildBird(S,col){const g=new THREE.Group(),m=faMat(col),dk=faMat(shade(col,.45)),skin=faMat('#d9a08a'),beak=faMat('#e8dcc0',{roughness:.3});
 const body=group(g,[0,2,0]);const tor=ell(1,[1.5,.75,.7],m,[0,0,0]);body.add(tor);body.add(ell(.55,[1,.7,1],faMat(S.acc||'#e8e0d0',{roughness:1}),[.9,.3,0]));
 const nk=group(body,[1.1,.4,0]);nk.rotation.z=.6;nk.add(seg(.8,.18,.14,skin));const hd=group(nk,[.8,0,0]);hd.rotation.z=-.6;hd.add(ell(.32,[1.2,.9,.85],skin,[0,0,0]));
 const bk=group(hd,[.35,0,0]);bk.add(ell(.16,[2,.9,.7],beak,[.2,.02,0]));const hk=cone(.08,.3,beak,[.5,-.12,0],6);hk.rotation.z=PI;bk.add(hk);eyes(hd,.06,.15,.12,.22,S.eye||'#ff6a2a');
 const tl=group(body,[-1.4,.1,0]);for(let k=0;k<7;k++){const f=mesh(new THREE.PlaneGeometry(1.4,.32),dk,[-.6,0,(k-3)*.12],false);f.rotation.set(-PI/2,(k-3)*.12,0);tl.add(f)}
 const wings=[1,-1].map(s=>makeWing(body,s,col,{mem:col,feather:shade(col,.5)}));
 [1,-1].forEach(s=>{const l=group(body,[-.2,-.5,s*.35]);l.add(bone([0,0,0],[.1,-1,0],.09,skin,.06));for(let k=0;k<3;k++){const c=cone(.04,.3,dk,[.25,-1,(k-1)*.1],5);c.rotation.z=-PI/2;l.add(c)}});
 const anim=(t,fly)=>{const f=fly?Math.sin(t*2.6)*.6:Math.sin(t*.9)*.12+.55;wings.forEach((w,k)=>{const s=k?-1:1;w.rotation.x=-s*f;w.rotation.y=s*(fly?0:.6)});hd.rotation.y=Math.sin(t*1.4)*.5;nk.rotation.z=.6+Math.sin(t*1.7)*.1;body.position.y=fly?2+Math.sin(t*2.6+1)*.2:2};
 return{g,anim}}

/* ---------- serpentes ---------- */
function buildSerpent(S,col){const g=new THREE.Group(),n=S.n||16,r=S.r||.8,m=faMat(col),lt=faMat(mixc(col,'#fff2dc',.3)),dk=faMat(shade(col,.5)),acc=faMat(S.acc||shade(col,.6));
 const sp=r*1.05,segs=[];for(let k=0;k<n;k++){const rk=r*(1-k/n*.78);const sgm=group(g);sgm.add(mesh(new THREE.SphereGeometry(rk,20,14),k%3===1?lt:m,null));
  if(S.fins&&k%2===0&&k<n-2){const f=cone(rk*.4,rk*1.4,acc,[0,rk*.95,0],4);f.scale.z=.3;f.rotation.z=.5;sgm.add(f)}
  if(S.roots&&k%3===0){const rm=faMat('#2e2418',{roughness:1});[1,-1].forEach(s=>sgm.add(tube([[0,0,s*rk*.8],[rr(-.3,.3),-rk*.6,s*rk*1.4],[rr(-.5,.5),-rk*1.2,s*rk*1.9]],.06,rm,8)))}
  segs.push({o:sgm,r:rk})}
 const hd=group(g);hd.add(ell(r*.95,[1.5,.75,.95],m,[r*.5,0,0]));const jaw=group(hd,[r*.2,-r*.3,0]);jaw.add(ell(r*.6,[2,.35,.85],dk,[r*.8,0,0]));
 const tm=faMat('#f4f1e8',{roughness:.3});for(let k=0;k<6;k++){const c=cone(r*.06,r*.3,tm,[r*(.6+k*.2),-r*.05,(k%2?1:-1)*r*.4],5);c.rotation.x=PI;hd.add(c)}
 eyes(hd,r*.13,r*.95,r*.3,r*.45,S.eye||'#ffd36b');
 if(S.frill)for(let k=0;k<9;k++){const a=-PI*.8+k/8*PI*1.6;const c=cone(r*.15,r*1.4,acc,[-r*.2,Math.cos(a)*r*.9,Math.sin(a)*r*.9],5);c.rotation.x=a;c.rotation.z=.6;c.scale.z=.4;hd.add(c)}
 if(S.crown){const cm=glowM(S.crown,1.8);for(let k=0;k<7;k++){const a=-PI*.7+k/6*PI*1.4;const c=cone(r*.1,r*1.6,cm,[-r*.1,Math.cos(a)*r*.7+r*.3,Math.sin(a)*r*.7],6);c.rotation.x=a*.8;c.rotation.z=.4;hd.add(c)}}
 const P=[],tmp=V(),dir=V(),q=new THREE.Quaternion(),X=V(1,0,0);
 const anim=(t,walk)=>{for(let k=0;k<n;k++){const u=k/n;let x,y,z;
   if(walk){x=-k*sp;z=Math.sin(t*2.4-k*.45)*r*1.3;y=segs[k].r+(S.burrow?Math.max(0,Math.sin(t*1.3-k*.32))*r*2.4-r*.9:0)}
   else{if(u<.42){const v=u/.42;x=-k*sp*.42;y=r+Math.pow(1-v,1.6)*r*7.5+Math.sin(t*1.4-k*.4)*.12;z=Math.sin(v*PI)*r*1.4*Math.sin(t*.7)}
    else{const a=(u-.42)/.58*TAU*1.15+t*.15,rc=r*3.6*(1-(u-.42)*.6);x=-n*sp*.17-Math.sin(a)*rc;z=Math.cos(a)*rc-rc;y=segs[k].r}}
   segs[k].o.position.set(x,y,z);P[k]=segs[k].o.position}
  tmp.copy(P[0]).sub(P[1]).normalize();q.setFromUnitVectors(X,tmp);hd.quaternion.copy(q);hd.position.copy(P[0]);const c=t%6;jaw.rotation.z=-(c>4.6&&c<5.6?Math.sin((c-4.6)*PI):.08)*.7};
 anim(0,false);return{g,anim}}

/* ---------- criaturas do ar e da água ---------- */
function buildRay(S,col){const g=new THREE.Group();const geo=new THREE.PlaneGeometry(6,4.6,26,18);geo.rotateX(-PI/2);const p=geo.attributes.position,base=[];
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),u=x/3,span=(Math.pow(Math.max(0,1-u*u),.55)*(1+.25*u))*1.25;const zz=z*span,th=(1-Math.min(1,Math.abs(zz)/2.9))*(1-u*u)*.42;base.push([x,th,zz]);p.setXYZ(i,x,th,zz)}
 geo.computeVertexNormals();const cols=[];const c1=C(col),c2=C(S.acc||'#7fd8ff');for(let i=0;i<p.count;i++){const z=Math.abs(base[i][2]);const k=Math.max(0,1-Math.abs(z-1.6)/.35)*.8;const c=c1.clone().lerp(c2,k);cols.push(c.r,c.g,c.b)}geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
 const mm=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.45,emissive:S.acc||'#7fd8ff',emissiveIntensity:.12});mm.userData.tx=0;const ray=mesh(geo,mm,[0,0,0]);g.add(ray);
 const tl=tube([[-2.9,0,0],[-4.5,.1,0],[-6.2,.3,0]],.05,faMat(shade(col,.6)),12);g.add(tl);eyes(g,.07,2.4,.25,.5,'#ffffff');
 [1,-1].forEach(s=>{const h=cone(.12,.7,faMat(col),[2.9,.05,s*.35],6);h.rotation.z=-PI/2;g.add(h)});
 const anim=t=>{for(let i=0;i<p.count;i++){const b=base[i],az=Math.abs(b[2]);p.setY(i,b[1]+Math.sin(t*2.6-az*.8+b[0]*.15)*.32*az)}p.needsUpdate=true;geo.computeVertexNormals();tl.rotation.y=Math.sin(t*2)*.2};
 return{g,anim}}

function buildJelly(S,col){const g=new THREE.Group();const prof=[];for(let i=0;i<=20;i++){const a=i/20*PI*.55;prof.push(new THREE.Vector2(Math.sin(a)*2.2*(1+(i>16?.12*Math.sin(i*3):0)),Math.cos(a)*1.9))}const bg=new THREE.LatheGeometry(prof,40);
 const bm=new THREE.MeshStandardMaterial({color:col,transparent:true,opacity:.5,emissive:col,emissiveIntensity:.7,side:THREE.DoubleSide,roughness:.1});bm.userData.tx=0;const bell=mesh(bg,bm,[0,0,0],false);g.add(bell);
 g.add(mesh(new THREE.SphereGeometry(.7,16,12),glowM('#ffffff',2.2),[0,.9,0],false));const ring=new THREE.Mesh(new THREE.TorusGeometry(2,.06,6,48),glowM(col,2.4));ring.rotation.x=PI/2;ring.position.y=.35;g.add(ring);
 const lines=[];const lm=new THREE.LineBasicMaterial({color:col,transparent:true,opacity:.8});for(let k=0;k<14;k++){const a=k/14*TAU,r=k%2?1.9:1.2,N=24;const pos=new Float32Array(N*3);const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.BufferAttribute(pos,3));const l=new THREE.Line(ge,lm);g.add(l);lines.push({l,a,r,N,len:k%2?7:4.5})}
 const anim=t=>{const pu=Math.sin(t*1.8);bell.scale.set(1+pu*.08,1-pu*.1,1+pu*.08);ring.scale.setScalar(1+pu*.08);lines.forEach(L=>{const p=L.l.geometry.attributes.position;for(let i=0;i<L.N;i++){const u=i/(L.N-1);const sw=Math.sin(t*1.6-u*4+L.a*2)*u*.9;p.setXYZ(i,Math.cos(L.a)*(L.r+sw*.6)+Math.sin(L.a)*sw*.4,.3-u*L.len,Math.sin(L.a)*(L.r+sw*.6)-Math.cos(L.a)*sw*.4)}p.needsUpdate=true})};
 anim(0);return{g,anim}}

function buildSchool(S,col){const g=new THREE.Group(),m=faMat(col,{roughness:.35,metalness:.2}),dk=faMat(shade(col,.4)),tm=faMat('#f4f1e8'),fish=[];
 for(let k=0;k<7;k++){const f=group(g);f.add(ell(.6,[1.7,.75,.55],m,[0,0,0]));const jw=group(f,[.5,-.15,0]);jw.add(ell(.35,[1.6,.35,.6],dk,[.35,-.05,0]));for(let j=0;j<4;j++){const c=cone(.04,.22,tm,[.6+j*.08,.02,(j%2?1:-1)*.15],4);c.rotation.x=PI;jw.add(c)}
  eyes(f,.08,.6,.2,.25,S.eye||'#7fd8ff');const tl=group(f,[-.95,0,0]);const fn=mesh(new THREE.ConeGeometry(.45,.8,4),dk,[-.3,0,0]);fn.rotation.z=PI/2;fn.scale.z=.25;tl.add(fn);fish.push({f,jw,tl,o:[rr(-2.5,2.5),rr(-1.2,1.2),rr(-2.5,2.5)],ph:rnd()*TAU})}
 const anim=t=>{fish.forEach((F,k)=>{const a=t*.9+k*.9;F.f.position.set(F.o[0]+Math.cos(a)*1.2,1.6+F.o[1]+Math.sin(t*1.5+F.ph)*.3,F.o[2]+Math.sin(a)*1.2);F.f.rotation.y=-a-PI/2+PI/2;F.tl.rotation.y=Math.sin(t*9+F.ph)*.5;F.jw.rotation.z=-Math.max(0,Math.sin(t*2+F.ph))*.5})};
 anim(0);return{g,anim}}

/* ---------- pequenos e estranhos ---------- */
function buildFrog(S,col){const g=new THREE.Group(),m=faMat(col),lt=faMat(mixc(col,'#fff8d0',.5)),sac=new THREE.MeshStandardMaterial({color:S.acc||'#e8d070',transparent:true,opacity:.75,emissive:S.acc||'#e8d070',emissiveIntensity:.4,roughness:.2});sac.userData.tx=0;
 const body=group(g,[0,.9,0]);body.add(ell(1,[1.3,.75,1.1],m,[0,0,0]),ell(.8,[1.1,.6,1],lt,[.2,-.3,0]));const hd=group(body,[.9,.35,0]);hd.add(ell(.75,[1,.65,1.15],m,[0,0,0]));
 [1,-1].forEach(s=>{hd.add(ell(.28,[1,1,1],m,[.15,.42,s*.45]));hd.add(mesh(new THREE.SphereGeometry(.17,12,10),glowM(S.eye||'#ffe08a',2.2),[.3,.5,s*.48],false))});
 const th=mesh(new THREE.SphereGeometry(.55,20,14),sac,[.75,-.35,0],false);hd.add(th);
 [1,-1].forEach(s=>{body.add(ell(.5,[1.4,.5,.6],m,[-.6,-.5,s*.85]));body.add(ell(.3,[1.3,.4,.6],m,[.6,-.7,s*.65]))});
 for(let i=0;i<10;i++){const a=rnd()*TAU;body.add(mesh(new THREE.SphereGeometry(rr(.06,.12),8,6),faMat(shade(col,.6)),[rr(-1,.8),Math.abs(Math.sin(a))*.7,Math.cos(a)*.9]))}
 const anim=(t,walk)=>{const c=(t*.8)%3,k=c<1.2?Math.sin(c/1.2*PI):0;th.scale.setScalar(.4+k*1.1);body.position.y=.9+(walk?Math.max(0,Math.sin(t*3))*.8:0);hd.rotation.z=k*.15};
 return{g,anim}}

function buildAnt(S,col){const g=new THREE.Group(),m=faMat(col,{roughness:.35,metalness:.15}),gl=glowM(S.glow||'#ffd36b',2.2),ants=[];
 for(let a=0;a<3;a++){const A=group(g,[a*1.4-1.4,0,(a%2?1:-1)*1.2]);const b=group(A,[0,.7,0]);b.add(ell(.32,[1.2,.9,.9],m,[.75,.1,0]),ell(.3,[1.3,.8,.8],m,[0,0,0]),mesh(new THREE.SphereGeometry(.45,16,12),gl,[-.85,.15,0],false));b.children[2].scale.set(1.4,1,1);
  [1,-1].forEach(s=>{b.add(tube([[.95,.25,s*.12],[1.3,.7,s*.3],[1.6,.65,s*.45]],.025,m,8))});const legs=[];for(let k=0;k<6;k++){const s=k%2?1:-1,x=.3-Math.floor(k/2)*.3;const l=group(b,[x,-.05,s*.2]);l.add(bone([0,0,0],[.1,.15,s*.5],.04,m,.03),bone([.1,.15,s*.5],[.2,-.6,s*.75],.03,m,.02));legs.push(l)}
  ants.push({A,b,legs,ph:a*1.3})}
 const anim=(t,walk)=>{ants.forEach(a=>{a.legs.forEach((l,k)=>l.rotation.y=Math.sin(t*10+a.ph+k*PI)*.25);a.b.position.y=.7+Math.sin(t*10+a.ph)*.02;a.b.children[2].material.emissiveIntensity=1.6+Math.sin(t*2+a.ph)*.8;if(!walk)a.A.position.x=(ants.indexOf(a)*1.4-1.4)+Math.sin(t*.8+a.ph)*.6})};
 return{g,anim}}

function buildShell(S,col){const g=new THREE.Group(),m=faMat(col,{roughness:.3,metalness:.1}),inn=faMat('#ffe8f4',{roughness:.2});
 const hinge=group(g,[-1,.4,0]);const lo=mesh(new THREE.SphereGeometry(1.4,32,12,0,TAU,PI/2,PI/2),m,[1,0,0]);lo.scale.y=.45;hinge.add(lo);const up=group(hinge);const u=mesh(new THREE.SphereGeometry(1.4,32,12,0,TAU,0,PI/2),m,[1,0,0]);u.scale.y=.5;up.add(u);
 for(let k=0;k<9;k++){const r=new THREE.Mesh(new THREE.TorusGeometry(1.4,.03,4,32,PI),faMat(shade(col,.75)));r.rotation.set(0,(k-4)/4*.9,PI/2);r.position.x=1;r.scale.set(.5,1,1);up.add(r)}
 const pearl=mesh(new THREE.SphereGeometry(.45,20,14),glowM(S.glow||'#dff6ff',2.6),[1,.1,0],false);hinge.add(pearl);hinge.add(mesh(new THREE.CircleGeometry(1.3,32).rotateX(-PI/2),inn,[1,.02,0],false));
 const anim=t=>{const o=Math.max(0,Math.sin(t*.7))*.7;up.rotation.z=o;pearl.material.emissiveIntensity=1.2+o*2.4};
 return{g,anim}}

function buildBellows(S,col){const g=new THREE.Group(),m=faMat(col,{roughness:.7}),dk=faMat(shade(col,.45)),gl=new THREE.MeshStandardMaterial({color:S.glow,emissive:S.glow,emissiveIntensity:1.2,transparent:true,opacity:.8,roughness:.2});gl.userData.tx=0;
 const body=group(g,[0,1.6,0]);const bb=ell(1.2,[1.3,1,1.1],m,[0,0,0]);body.add(bb);const sacs=[];for(let k=0;k<6;k++){const a=k/6*TAU;const s=mesh(new THREE.SphereGeometry(.42,16,12),gl,[Math.cos(a)*1.1,.3+Math.sin(k)*.3,Math.sin(a)*1.1],false);body.add(s);sacs.push(s)}
 const hd=group(body,[1.3,-.1,0]);hd.add(ell(.5,[1.3,.8,1],dk,[0,0,0]));const mo=cone(.3,.7,dk,[.65,-.05,0],8);mo.rotation.z=-PI/2;hd.add(mo);eyes(hd,.08,.3,.25,.3,S.eye||'#d0ff7a');
 const legs=[[1,1],[1,-1],[-1,1],[-1,-1]].map(([x,z])=>{const l=group(g,[x*.7,1,z*.7]);l.add(bone([0,0,0],[x*.3,-1,z*.3],.16,dk,.1));return l});
 const drip=pts(40,()=>[rr(-1,1),rr(0,1.5),rr(-1,1),S.glow],.25,{opacity:.9});g.add(drip);
 const anim=(t,walk)=>{const k=1+Math.sin(t*2.2)*.1;bb.scale.set(1.3*k,1/k,1.1*k);sacs.forEach((s,i)=>s.scale.setScalar(.8+Math.max(0,Math.sin(t*2.2+i))*.5));legs.forEach((l,i)=>l.rotation.z=walk?Math.sin(t*5+i*PI)*.3:0);
  const p=drip.geometry.attributes.position;for(let i=0;i<p.count;i++){let y=p.getY(i)-.02;if(y<0)y=1.4;p.setY(i,y)}p.needsUpdate=true};
 return{g,anim}}

function buildGolem(S,col){const g=new THREE.Group(),m=faMat(col,{roughness:.95,flatShading:true}),rn=glowM('#ffb347',2.4);m.userData.tx=1;
 const body=group(g,[0,0,0]);const torso=group(body,[0,S.kneel?2.4:3.2,0]);torso.add(mesh(new THREE.BoxGeometry(1.6,1.9,1.2),m,[0,0,0]),mesh(new THREE.BoxGeometry(2.2,.7,1.4),m,[0,.85,0]));
 torso.add(mesh(new THREE.BoxGeometry(.08,1.2,.06),rn,[.81,0,0],false),mesh(new THREE.BoxGeometry(.06,.06,1),rn,[.81,.3,0],false),mesh(new THREE.BoxGeometry(.06,.06,.7),rn,[.81,-.3,0],false));
 const hd=group(torso,[.1,1.7,0]);hd.add(mesh(new THREE.BoxGeometry(.9,.95,.85),m,[0,0,0]));hd.add(mesh(new THREE.BoxGeometry(.5,.08,.6),rn,[.46,.1,0],false));
 const arms=[1,-1].map(s=>{const a=group(torso,[0,.7,s*1.25]);a.add(mesh(new THREE.BoxGeometry(.6,1.5,.6),m,[0,-.6,0]),mesh(new THREE.BoxGeometry(.55,1.3,.55),m,[.1,-1.9,0]),mesh(new THREE.BoxGeometry(.7,.5,.7),m,[.15,-2.7,0]));return a});
 if(S.spear){const sp=group(arms[0],[.3,-2.6,.1]);sp.add(mesh(new THREE.CylinderGeometry(.08,.08,7,6),faMat('#3a3430'),[0,1.2,0]),cone(.3,1.2,faMat('#8a8070',{metalness:.3}),[0,5.2,0],4));sp.rotation.z=.1}
 const legs=[1,-1].map(s=>{const l=group(body,[0,S.kneel?1.4:2.2,s*.5]);l.add(mesh(new THREE.BoxGeometry(.7,1.3,.7),m,[0,-.55,0]));const k=group(l,[0,-1.2,0]);k.add(mesh(new THREE.BoxGeometry(.6,1.1,.6),m,[0,-.5,0]),mesh(new THREE.BoxGeometry(1,.35,.75),m,[.2,-1.05,0]));return{l,k}});
 if(S.kneel){torso.rotation.z=-.35;hd.rotation.z=-.5;legs[0].l.rotation.z=1.2;legs[0].k.rotation.z=-1.6;legs[1].l.rotation.z=-.1;legs[1].k.rotation.z=-1.4;legs[1].l.position.y=1.2;arms.forEach(a=>a.rotation.z=.5)}
 const anim=(t)=>{rn.emissiveIntensity=1.6+Math.sin(t*1.4)*1;if(!S.kneel){hd.rotation.y=Math.sin(t*.4)*.6;torso.rotation.y=Math.sin(t*.4)*.12;arms[1].rotation.z=Math.sin(t*.6)*.1}else hd.rotation.y=Math.sin(t*.2)*.04};
 return{g,anim}}

/* montagem: aceita o nome da criatura (ficha própria) ou um tipo genérico */
function fauna(name,col,o={}){if(!o.type&&typeof BEAST!=='undefined'&&BEAST[name]){const r=BEAST[name](col);r.g.traverse(c=>{if(c.isMesh)c.castShadow=true});r.air=!!r.air;r.t=r.t||'beast';r.anim(0,r.air);return r}
 const S=Object.assign({},FAUNA[name]||FA_BY_TYPE[o.type]||{t:'quad'},o.spec||{});const B={quad:buildQuad,hare:buildHare,raptor:buildRaptor,wyvern:buildWyvern,bird:buildBird,serpent:buildSerpent,ray:buildRay,jelly:buildJelly,school:buildSchool,frog:buildFrog,ant:buildAnt,shell:buildShell,bellows:buildBellows,golem:buildGolem}[S.t]||buildQuad;
 const r=B(S,col);r.g.traverse(c=>{if(c.isMesh){c.castShadow=true}});r.air=!!FA_AIR[S.t];r.t=S.t;r.anim(0,false);return r}
/* compatibilidade com o código antigo */
function creature(type,col,o={}){return fauna(o.name||'',col,{type,spec:o.kneel?{kneel:true}:null})}
EL.faunaOf=name=>{for(const L of EL.LAYERS)for(const c of L.cr)if(c[0]===name)return{c,L};return null};

/* ---------- pranchas: o modelo vira ilustração em nanquim ---------- */
const PORT={};let portR=null,toonG=null;
function portrait(name){if(PORT[name])return PORT[name];const f=EL.faunaOf(name);if(!f)return'';
 try{if(!portR){portR=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});portR.setPixelRatio(1);portR.setSize(560,400,false)}
  if(!toonG){const d=new Uint8Array([70,70,70,255,150,150,150,255,255,255,255,255]);toonG=new THREE.DataTexture(d,3,1,THREE.RGBAFormat);toonG.minFilter=toonG.magFilter=THREE.NearestFilter;toonG.needsUpdate=true}
  const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,560/400,.1,400);const cr=fauna(name,f.c[4]);cr.anim(2.3,cr.air);
  const ink=new THREE.MeshBasicMaterial({color:'#0e0c0b',side:THREE.BackSide}),kill=[];
  // contorno em nanquim: casca invertida empurrada pela normal (funciona também nos corpos com ossos)
  const inkS=new THREE.MeshBasicMaterial({color:'#0e0c0b',side:THREE.BackSide});inkS.skinning=true;[ink,inkS].forEach(m=>{m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=normalize(normal)*.035;')};m.customProgramCacheKey=()=>'ink'+m.skinning});
  const list=[];cr.g.traverse(o=>{if(o.isMesh&&!o.userData.hull)list.push(o)});
  list.forEach(o=>{const om=o.material;if(!om||!om.color&&!om.emissive)return;const glow=om.emissive&&om.emissiveIntensity>.9&&om.color&&om.color.getHex()===0;
   o.material=glow?new THREE.MeshBasicMaterial({color:om.emissive}):new THREE.MeshToonMaterial({color:om.color||C('#ccc'),map:om.vertexColors?null:om.map||null,gradientMap:toonG,side:om.side,transparent:om.transparent,opacity:om.opacity,alphaTest:om.alphaTest||0,vertexColors:!!om.vertexColors});o.material.skinning=!!o.isSkinnedMesh;kill.push(o.material);
   if(glow||om.side===THREE.DoubleSide||om.transparent)return;
   if(o.isSkinnedMesh){const h=new THREE.SkinnedMesh(o.geometry,inkS);h.userData.hull=1;h.frustumCulled=false;o.add(h);h.bind(o.skeleton,o.bindMatrix)}
   else if(o.geometry.attributes.normal){const h=new THREE.Mesh(o.geometry,ink);h.userData.hull=1;o.add(h)}});
  sc.add(cr.g);sc.add(new THREE.HemisphereLight(0xffffff,0x554433,.55));const k=new THREE.DirectionalLight(0xffffff,1.1);k.position.set(4,8,6);sc.add(k);const rim=new THREE.DirectionalLight(0xffe0c0,.6);rim.position.set(-6,3,-6);sc.add(rim);
  cr.g.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(cr.g),c=box.getCenter(V()),sz=box.getSize(V()),R=Math.max(sz.x,sz.y*1.3,sz.z)*.62+.5;
  cam.position.set(c.x+R*1.35,c.y+R*.55,c.z+R*1.75);cam.lookAt(c.x,c.y,c.z);portR.render(sc,cam);
  const cv=document.createElement('canvas');cv.width=560;cv.height=400;const g=cv.getContext('2d');
  g.fillStyle='#f3ead8';g.fillRect(0,0,560,400);
  // retícula e linhas de ação
  g.save();g.beginPath();g.rect(0,0,560,400);g.clip();g.fillStyle='rgba(20,16,12,.13)';for(let y=0;y<400;y+=7)for(let x=(y/7)%2*3.5;x<560;x+=7){const d=Math.hypot(x-280,y-210)/330;g.beginPath();g.arc(x,y,Math.max(0,1.9*d),0,TAU);g.fill()}
  g.strokeStyle='rgba(20,16,12,.55)';for(let i=0;i<64;i++){const a=i/64*TAU+Math.random()*.04,r0=230+Math.random()*60;g.lineWidth=Math.random()*2+.4;g.beginPath();g.moveTo(280+Math.cos(a)*r0,210+Math.sin(a)*r0);g.lineTo(280+Math.cos(a)*520,210+Math.sin(a)*520);g.stroke()}
  g.fillStyle='rgba(200,16,46,.85)';g.beginPath();g.arc(400,150,92,0,TAU);g.fill();g.restore();
  g.drawImage(portR.domElement,0,0);
  g.strokeStyle='#111';g.lineWidth=6;g.strokeRect(6,6,548,388);g.lineWidth=1.5;g.strokeRect(15,15,530,370);
  // nome e classe
  g.fillStyle='#111';g.fillRect(22,330,Math.min(380,26+name.length*15),44);g.fillStyle='#fbf8f1';g.font='600 24px Marcellus, serif';g.textBaseline='middle';g.fillText(name,36,353);
  g.save();g.translate(490,352);g.rotate(-.12);g.strokeStyle='#c8102e';g.lineWidth=3;g.strokeRect(-46,-24,92,48);g.fillStyle='#c8102e';g.font='800 13px Figtree, sans-serif';g.textAlign='center';g.fillText('CLASSE',0,-8);g.font='800 20px Figtree, sans-serif';g.fillText(f.c[1],0,12);g.restore();
  PORT[name]=cv.toDataURL('image/jpeg',.86);
  cr.g.traverse(o=>{if(o.geometry&&!o.userData.hull)o.geometry.dispose()});kill.forEach(m=>m.dispose());return PORT[name]}catch(e){console.warn('prancha',e);return''}}
/* preenche as imagens de prancha quando aparecem na tela */
const portIO='IntersectionObserver'in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const im=e.target;portIO.unobserve(im);const u=portrait(im.dataset.cr);if(u)im.src=u}}),{rootMargin:'120px'}):null;
EL.fillPortraits=root=>{if(!root)return;root.querySelectorAll('img[data-cr]:not([src])').forEach(im=>{if(portIO)portIO.observe(im);else{const u=portrait(im.dataset.cr);if(u)im.src=u}})};
EL.prancha=(n,big)=>`<figure class="prancha${big?' big':''}"><img data-cr="${n}" alt="Prancha de ${n}" width="560" height="400"></figure>`;

/* aviso curto na base da tela */
EL.toast=(t,x)=>{const el=$('#hint');if(!el)return;const p=el.querySelector('p');p.innerHTML='<b></b> <span></span>';p.querySelector('b').textContent=t;p.querySelector('span').textContent=x;const ac=$('#acts');el.style.bottom=innerWidth>760?(ac&&ac.offsetHeight?ac.offsetHeight+26:22)+'px':'';el.classList.add('on');clearTimeout(EL._tt);EL._tt=setTimeout(()=>el.classList.remove('on'),7000)};
