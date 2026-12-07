/* Cultura: Salão das Lâminas da Academia (com o mangá das escolas) e a Arena dos Giros (jogável). */

/* ================= FIGURAS EM NANQUIM (SVG) ================= */
const POSES={
 shiokaze:[{h:[120,70],n:[112,88],p:[92,150],e1:[128,118],h1:[116,140],e2:[86,120],h2:[100,146],k1:[138,190],f1:[160,250],k2:[70,205],f2:[38,250],wa:200,sheath:1},{h:[150,72],n:[140,90],p:[110,150],e1:[175,82],h1:[200,70],e2:[120,110],h2:[140,120],k1:[165,190],f1:[190,250],k2:[80,205],f2:[40,250],wa:-25}],
 salle:[{h:[100,42],n:[98,60],p:[94,135],e1:[128,80],h1:[150,86],e2:[72,48],h2:[82,26],k1:[126,190],f1:[142,250],k2:[70,195],f2:[50,250],wa:-6},{h:[120,78],n:[112,96],p:[84,158],e1:[150,92],h1:[186,96],e2:[60,100],h2:[40,130],k1:[150,200],f1:[188,250],k2:[50,212],f2:[12,250],wa:0}],
 destreza:[{h:[100,40],n:[100,58],p:[100,135],e1:[130,66],h1:[160,70],e2:[80,90],h2:[90,112],k1:[112,190],f1:[122,250],k2:[90,192],f2:[80,250],wa:-3},{h:[78,44],n:[80,62],p:[86,138],e1:[115,70],h1:[150,80],e2:[60,95],h2:[66,118],k1:[60,190],f1:[40,250],k2:[100,194],f2:[110,250],wa:5}],
 montante:[{h:[100,44],n:[100,62],p:[98,138],e1:[118,62],h1:[112,46],e2:[90,70],h2:[110,50],k1:[124,192],f1:[138,250],k2:[78,195],f2:[60,250],wa:-100,two:1},{h:[128,74],n:[118,92],p:[96,148],e1:[148,110],h1:[168,128],e2:[132,118],h2:[160,132],k1:[148,196],f1:[168,250],k2:[70,205],f2:[38,250],wa:38,two:1}],
 kazekiri:[{h:[96,46],n:[98,64],p:[100,136],e1:[76,80],h1:[60,96],e2:[124,86],h2:[136,104],k1:[126,186],f1:[150,250],k2:[82,190],f2:[62,250],wa:200},{h:[140,60],n:[130,78],p:[106,140],e1:[160,70],h1:[192,58],e2:[90,96],h2:[72,110],k1:[150,170],f1:[186,200],k2:[86,196],f2:[56,250],wa:-15}]};
const BOW={h:[112,58],n:[104,72],p:[96,140],e1:[112,104],h1:[118,128],e2:[100,110],h2:[108,134],k1:[104,195],f1:[110,250],k2:[92,196],f2:[86,250],wa:100};
const WLEN={katana:110,epee:118,rapier:126,longsword:138,elisian:112};
const f1=n=>Math.round(n*10)/10;
function limb(a,b,wa,wb,fill){const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;return`<polygon fill="${fill}" points="${f1(a[0]+nx*wa/2)},${f1(a[1]+ny*wa/2)} ${f1(b[0]+nx*wb/2)},${f1(b[1]+ny*wb/2)} ${f1(b[0]-nx*wb/2)},${f1(b[1]-ny*wb/2)} ${f1(a[0]-nx*wa/2)},${f1(a[1]-ny*wa/2)}"/><circle cx="${f1(b[0])}" cy="${f1(b[1])}" r="${f1(wb/2)}" fill="${fill}"/>`}
function lerpPose(A,B,t){const o={};for(const k in A){if(Array.isArray(A[k]))o[k]=[lerp(A[k][0],B[k][0],t),lerp(A[k][1],B[k][1],t)];else o[k]=typeof A[k]==='number'?lerp(A[k],B[k]??A[k],t):A[k]}o.sheath=t<.5?A.sheath:B.sheath;o.two=A.two;return o}
function figure(P,sch,o={}){const ink=o.ink||'#111',paper=o.paper||'#fbf8f1',red=o.red||'#c8102e',T=o.t||0;let s='';const wt=sch.weapon;
 // cachecol vermelho
 const n=P.n;let sc=`M${n[0]},${n[1]} `;for(let i=1;i<=6;i++){sc+=`L${f1(n[0]-i*13)},${f1(n[1]+i*3+Math.sin(T*6+i)*6*i/6)} `}for(let i=6;i>=1;i--){sc+=`L${f1(n[0]-i*13)},${f1(n[1]+i*3+8+Math.sin(T*6+i)*6*i/6)} `}s+=`<path d="${sc}Z" fill="${red}"/>`;
 // perna e braço de trás
 s+=limb(P.p,P.k2,20,15,ink)+limb(P.k2,P.f2,15,10,ink);s+=`<ellipse cx="${f1(P.f2[0]+5)}" cy="${f1(P.f2[1])}" rx="11" ry="5" fill="${ink}"/>`;
 s+=limb(P.n,P.e2,13,11,ink)+limb(P.e2,P.h2,11,9,ink);
 // roupa
 const p=P.p;if(sch.id==='shiokaze'){s+=`<polygon fill="${ink}" points="${p[0]-14},${p[1]-4} ${p[0]+14},${p[1]-4} ${f1(P.k1[0]+20)},${f1(P.k1[1]+26)} ${f1((P.k1[0]+P.k2[0])/2)},${f1(Math.max(P.k1[1],P.k2[1])+10)} ${f1(P.k2[0]-18)},${f1(P.k2[1]+28)}"/>`}
 else if(sch.id==='salle'){s+=`<polygon fill="${ink}" points="${p[0]-10},${p[1]-20} ${p[0]+8},${p[1]} ${p[0]-24},${p[1]+38} ${p[0]-34},${p[1]+30}"/>`}
 else if(sch.id==='destreza'){s+=`<path fill="${red}" d="M${n[0]-4},${n[1]+4} Q${n[0]-50},${n[1]+40+Math.sin(T*3)*6} ${n[0]-44},${n[1]+92} L${n[0]-10},${n[1]+70} Z"/>`}
 // tronco
 s+=limb(P.p,P.n,24,28,ink);if(sch.id==='montante')s+=`<circle cx="${f1(n[0]+2)}" cy="${f1(n[1]+6)}" r="15" fill="${ink}"/>`;
 // faixa vermelha na cintura
 s+=limb([p[0]-12,p[1]-6],[p[0]+12,p[1]-8],7,7,red);
 // perna da frente
 s+=limb(P.p,P.k1,21,15,ink)+limb(P.k1,P.f1,15,10,ink)+`<ellipse cx="${f1(P.f1[0]+6)}" cy="${f1(P.f1[1])}" rx="12" ry="5" fill="${ink}"/>`;
 // cabeça e cabelo
 const h=P.h;s+=`<circle cx="${f1(h[0])}" cy="${f1(h[1])}" r="13" fill="${ink}"/>`;
 s+=`<polygon fill="${ink}" points="${f1(h[0]-8)},${f1(h[1]-10)} ${f1(h[0]-34)},${f1(h[1]-14+Math.sin(T*5)*3)} ${f1(h[0]-14)},${f1(h[1]-2)} ${f1(h[0]-38)},${f1(h[1]+6+Math.sin(T*5+1)*3)} ${f1(h[0]-10)},${f1(h[1]+6)}"/>`;
 s+=`<rect x="${f1(h[0]+3)}" y="${f1(h[1]-3)}" width="7" height="2.4" fill="${paper}"/>`;
 // arma
 const a=P.wa*PI/180,L=WLEN[wt],hd=P.h1,tx=hd[0]+Math.cos(a)*L,ty=hd[1]+Math.sin(a)*L,bx=hd[0]-Math.cos(a)*22,by=hd[1]-Math.sin(a)*22;
 const curve=(wt==='katana'||wt==='elisian')?9:0,mx=(hd[0]+tx)/2-Math.sin(a)*curve,my=(hd[1]+ty)/2+Math.cos(a)*curve*-1;
 if(P.sheath){s+=`<path d="M${f1(hd[0])},${f1(hd[1])} Q${f1(mx)},${f1(my)} ${f1(tx)},${f1(ty)}" stroke="${ink}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M${f1(hd[0])},${f1(hd[1])} Q${f1(mx)},${f1(my)} ${f1(tx)},${f1(ty)}" stroke="${red}" stroke-width="3" fill="none" stroke-dasharray="6 10"/>`}
 else{s+=`<path d="M${f1(hd[0])},${f1(hd[1])} Q${f1(mx)},${f1(my)} ${f1(tx)},${f1(ty)}" stroke="${ink}" stroke-width="${wt==='rapier'||wt==='epee'?6:9}" fill="none" stroke-linecap="round"/><path d="M${f1(hd[0])},${f1(hd[1])} Q${f1(mx)},${f1(my)} ${f1(tx)},${f1(ty)}" stroke="${paper}" stroke-width="${wt==='rapier'||wt==='epee'?2.4:4.4}" fill="none" stroke-linecap="round"/>`}
 s+=`<line x1="${f1(hd[0])}" y1="${f1(hd[1])}" x2="${f1(bx)}" y2="${f1(by)}" stroke="${ink}" stroke-width="7" stroke-linecap="round"/>`;
 const ca=Math.cos(a+PI/2),sa=Math.sin(a+PI/2);
 if(wt==='longsword')s+=`<line x1="${f1(hd[0]+ca*16)}" y1="${f1(hd[1]+sa*16)}" x2="${f1(hd[0]-ca*16)}" y2="${f1(hd[1]-sa*16)}" stroke="${ink}" stroke-width="6" stroke-linecap="round"/>`;
 else if(wt==='epee'||wt==='rapier')s+=`<circle cx="${f1(hd[0]+Math.cos(a)*5)}" cy="${f1(hd[1]+Math.sin(a)*5)}" r="8" fill="${paper}" stroke="${ink}" stroke-width="3"/>`+(wt==='rapier'?`<line x1="${f1(hd[0]+ca*14)}" y1="${f1(hd[1]+sa*14)}" x2="${f1(hd[0]-ca*14)}" y2="${f1(hd[1]-sa*14)}" stroke="${ink}" stroke-width="4"/>`:'');
 else if(wt==='elisian')s+=`<path d="M${f1(hd[0]+ca*9)},${f1(hd[1]+sa*9)} Q${f1(hd[0]-Math.cos(a)*14+ca*18)},${f1(hd[1]-Math.sin(a)*14+sa*18)} ${f1(bx)},${f1(by)}" stroke="#b58a2a" stroke-width="4" fill="none"/>`;
 else s+=`<ellipse cx="${f1(hd[0])}" cy="${f1(hd[1])}" rx="6" ry="9" fill="${ink}" transform="rotate(${f1(P.wa)} ${f1(hd[0])} ${f1(hd[1])})"/>`;
 // braço da frente por cima
 s+=limb(P.n,P.e1,14,12,ink)+limb(P.e1,P.h1,12,10,ink);if(P.two)s+=limb(P.e2,P.h1,10,9,ink);
 return s}
function speedLines(cx,cy,n=70,w=400,h=300,col='#111'){let s='';for(let i=0;i<n;i++){const a=i/n*TAU+Math.random()*.05,r0=60+Math.random()*90,r1=520,da=.006+Math.random()*.012;s+=`<polygon fill="${col}" points="${f1(cx+Math.cos(a)*r0)},${f1(cy+Math.sin(a)*r0)} ${f1(cx+Math.cos(a-da)*r1)},${f1(cy+Math.sin(a-da)*r1)} ${f1(cx+Math.cos(a+da)*r1)},${f1(cy+Math.sin(a+da)*r1)}"/>`}return s}
function hLines(n=26,col='#111'){let s='';for(let i=0;i<n;i++){const y=Math.random()*300,x=Math.random()*200;s+=`<rect x="${f1(x)}" y="${f1(y)}" width="${f1(120+Math.random()*260)}" height="${f1(1+Math.random()*2.5)}" fill="${col}"/>`}return s}
const WNAME={katana:'Katana',epee:'Espada e sabre',rapier:'Rapieira',longsword:'Espada longa',elisian:'Lâmina Elisiana'};

/* ================= O MANGÁ ================= */
const MG={el:$('#manga'),st:$('#mgStage'),pages:[],i:0,raf:0,anim:null,slow:false};
const RED='#c8102e';
/* posição da ponta da arma numa pose */
const tipOf=(P,sc)=>{const a=P.wa*PI/180,L=WLEN[sc.weapon];return[P.h1[0]+Math.cos(a)*L,P.h1[1]+Math.sin(a)*L]};
/* desenho grande da arma, com as partes nomeadas */
function weaponArt(sc){const w=sc.weapon,ink='#111',lbl=(x,y,tx,ty,t)=>`<line x1="${x}" y1="${y}" x2="${tx}" y2="${ty}" stroke="${ink}" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="3" fill="${RED}"/><text x="${tx}" y="${ty+(ty<y?-6:16)}" text-anchor="middle" style="font:800 15px Figtree;fill:${ink}">${t}</text>`;let s='';
 const grip=(x0,x1,y,h)=>{let g=`<rect x="${x0}" y="${y-h/2}" width="${x1-x0}" height="${h}" rx="${h/2.4}" fill="${ink}"/>`;for(let x=x0+8;x<x1-4;x+=12)g+=`<path d="M${x} ${y-h/2+2}l6 ${h-4}M${x+6} ${y-h/2+2}l-6 ${h-4}" stroke="#fbf8f1" stroke-width="1.6"/>`;return g};
 if(w==='katana'||w==='elisian'){s+=grip(34,118,150,20)+`<path d="M126 141 Q260 132 382 112 L386 118 Q262 150 126 159Z" fill="${ink}"/><path d="M130 147 Q262 140 378 117" stroke="#fbf8f1" stroke-width="3" fill="none" stroke-dasharray="14 5 4 5"/>`;
  if(w==='katana')s+=`<ellipse cx="122" cy="150" rx="7" ry="24" fill="${ink}"/>`+lbl(70,150,70,214,'Tsuka (cabo)')+lbl(122,128,122,72,'Tsuba (guarda)')+lbl(300,132,290,72,'Lâmina curva')+lbl(380,115,368,214,'Kissaki (ponta)');
  else s+=`<path d="M112 128 Q150 112 150 150 Q150 188 112 172 M108 132 Q126 150 108 168" stroke="#b58a2a" stroke-width="6" fill="none"/><polygon points="124,140 134,150 124,160 114,150" fill="#38c9ff" stroke="${ink}" stroke-width="2"/>`+lbl(70,150,70,214,'Cabo')+lbl(146,124,170,70,'Cesto europeu')+lbl(124,150,150,236,'Núcleo de Elisita')+lbl(300,132,300,72,'Corte de katana')}
 else if(w==='epee'){s+=grip(52,112,150,16)+`<circle cx="44" cy="150" r="9" fill="${ink}"/><path d="M118 124 Q138 150 118 176" stroke="${ink}" stroke-width="9" fill="none"/><path d="M124 147 L386 143 L386 151 L124 153Z" fill="${ink}"/><line x1="128" y1="149" x2="380" y2="147" stroke="#fbf8f1" stroke-width="1.6"/>`+lbl(80,150,80,214,'Punho')+lbl(122,128,122,72,'Copo (guarda)')+lbl(260,147,250,72,'Lâmina reta')+lbl(384,147,370,214,'Ponta')}
 else if(w==='rapier'){s+=grip(46,104,150,15)+`<circle cx="38" cy="150" r="10" fill="${ink}"/><path d="M110 150 Q120 112 150 124 M110 150 Q120 188 150 176 M104 150 L104 112 M104 150 L104 188" stroke="${ink}" stroke-width="5" fill="none"/><path d="M110 148 L392 147 L392 151 L110 153Z" fill="${ink}"/>`+lbl(74,150,74,214,'Punho')+lbl(140,122,150,68,'Guarda de laços')+lbl(104,188,120,236,'Quillons')+lbl(280,148,280,72,'Lâmina longa e fina')}
 else if(w==='longsword'){s+=grip(28,104,150,18)+`<circle cx="22" cy="150" r="12" fill="${ink}"/><rect x="104" y="108" width="10" height="84" rx="4" fill="${ink}"/><path d="M114 140 L360 142 L392 150 L360 158 L114 160Z" fill="${ink}"/><line x1="118" y1="150" x2="340" y2="150" stroke="#fbf8f1" stroke-width="2.5"/>`+lbl(60,150,60,214,'Cabo de duas mãos')+lbl(109,110,109,66,'Cruz (guarda)')+lbl(230,150,240,72,'Lâmina larga')+lbl(22,138,40,92,'Pomo')}
 return`<svg class="fig" viewBox="0 0 420 260" preserveAspectRatio="xMidYMid meet">${s}</svg>`}
/* figura com cores de "fantasma" (quadros anteriores do movimento) */
const ghost=(P,sc,col)=>figure(P,sc,{ink:col,paper:'#fbf8f1',red:col==='#d9d0bf'?'#efc9ce':'#e39aa5'});
function trail(sc,P,id){let pts=[];for(let i=0;i<=24;i++)pts.push(tipOf(lerpPose(P[0],P[1],i/24),sc));const thrust=Math.abs(P[1].wa-P[0].wa)<30;
 let d;if(thrust){const a=P[1].wa*PI/180,dx=Math.cos(a),dy=Math.sin(a),e=pts[24],s0=[e[0]-dx*110,e[1]-dy*110],e1=[e[0]+dx*130,e[1]+dy*130];d=`M${f1(s0[0])} ${f1(s0[1])} L${f1(e1[0])} ${f1(e1[1])}`;pts=Array.from({length:25},(_,i)=>[lerp(s0[0],e1[0],i/24),lerp(s0[1],e1[1],i/24)])}
 else d='M'+pts.map(p=>f1(p[0])+' '+f1(p[1])).join(' L');
 const col=sc.id==='kazekiri'?`url(#kz${id})`:RED;
 return`<defs><marker id="ar${id}" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${sc.id==='kazekiri'?'#4f6f3f':RED}"/></marker><linearGradient id="kz${id}" gradientUnits="userSpaceOnUse" x1="${f1(pts[0][0])}" y1="0" x2="${f1(pts[24][0])}" y2="0"><stop offset="0" stop-color="#2f5f9a"/><stop offset=".5" stop-color="#a8323e"/><stop offset="1" stop-color="#4f6f3f"/></linearGradient></defs>
 <path d="${d}" stroke="#fff" stroke-width="20" fill="none" stroke-linecap="round" opacity=".9"/><path class="trl" d="${d}" stroke="${col}" stroke-width="11" fill="none" stroke-linecap="round" marker-end="url(#ar${id})"/>
 ${[0,12,24].map((k,n)=>`<g transform="translate(${f1(pts[k][0])} ${f1(pts[k][1])})"><circle r="15" fill="#111" stroke="#fff" stroke-width="3"/><text y="6" text-anchor="middle" style="font:800 17px Figtree;fill:#fff">${n+1}</text></g>`).join('')}`}
/* efeitos próprios de cada escola no painel do movimento */
function schoolFx(sc){if(sc.id==='destreza')return`<g transform="translate(250 0)"><ellipse cx="110" cy="262" rx="190" ry="30" fill="none" stroke="#111" stroke-width="2.5" stroke-dasharray="8 7"/><line x1="-80" y1="262" x2="300" y2="262" stroke="#111" stroke-width="1.4"/><line x1="-20" y1="238" x2="240" y2="286" stroke="#111" stroke-width="1.4"/><line x1="-20" y1="286" x2="240" y2="238" stroke="#111" stroke-width="1.4"/>${[[40,272,'1'],[86,290,'2'],[150,286,'3']].map(([x,y,t])=>`<g transform="translate(${x} ${y})"><ellipse rx="13" ry="6" fill="${RED}"/><text y="-10" text-anchor="middle" style="font:800 13px Figtree">${t}</text></g>`).join('')}<text x="290" y="244" style="font:800 13px Figtree">círculo imaginário</text></g>`;
 if(sc.id==='salle')return`<g id="mgFoe"><line x1="800" y1="96" x2="560" y2="112" stroke="#8d8577" stroke-width="7" stroke-linecap="round"/><circle cx="800" cy="96" r="14" fill="#8d8577"/><text x="700" y="80" style="font:800 13px Figtree;fill:#6d665a">lâmina do rival</text></g><g id="mgClash" opacity="0"><polygon points="560,86 568,104 588,100 574,114 588,128 568,124 560,142 552,124 532,128 546,114 532,100 552,104" fill="#ffd76a" stroke="#111" stroke-width="2.5"/></g>`;
 if(sc.id==='montante')return`<g id="mgCrack" opacity="0" stroke="#111" stroke-width="3" fill="none"><path d="M470 300 L455 270 L470 250 L452 228"/><path d="M470 300 L500 268 L492 244"/><path d="M470 300 L430 284"/></g>`;
 if(sc.id==='shiokaze')return`<rect id="mgIai" x="0" y="104" width="800" height="7" fill="#fff" stroke="${RED}" stroke-width="2" opacity="0"/>`;
 return''}
function mgPages(sc){const P=POSES[sc.id];const fig=(pose,tx,ty,s,o={})=>`<g transform="translate(${tx} ${ty}) scale(${s})">${figure(pose,sc,o)}</g>`;
 const idx=EL.SCHOOLS.indexOf(sc)+1,PM=lerpPose(P[0],P[1],.5),ST=sc.steps||[['Postura',sc.stance],['Entrada',''],[sc.move,sc.moveT]];
 const stepFx=n=>{if(sc.id==='destreza'){const ang=[PI,PI*.75,PI*.75][n],mx=Math.cos(ang)*46,my=Math.sin(ang)*-46;return`<g transform="translate(352 64)"><rect x="-62" y="-58" width="124" height="122" fill="#fff" stroke="#111" stroke-width="2.5"/><text x="0" y="-42" text-anchor="middle" style="font:800 11px Figtree">VISTO DE CIMA</text><circle r="46" fill="none" stroke="#111" stroke-width="2" stroke-dasharray="5 5"/><line x1="-46" y1="0" x2="46" y2="0" stroke="#111" stroke-width="1"/><circle cx="46" cy="0" r="8" fill="#9a9284"/><text x="46" y="22" text-anchor="middle" style="font:700 10px Figtree">rival</text>${n>0?`<path d="M-46 0 A46 46 0 0 1 ${f1(mx)} ${f1(my)}" fill="none" stroke="${RED}" stroke-width="4"/>`:''}${n===2?`<line x1="${f1(mx)}" y1="${f1(my)}" x2="36" y2="-4" stroke="${RED}" stroke-width="3.5" marker-end="url(#arm)"/>`:''}<circle cx="${f1(mx)}" cy="${f1(my)}" r="9" fill="${RED}" stroke="#111" stroke-width="2"/><text x="${f1(mx)}" y="${f1(my)+4}" text-anchor="middle" style="font:800 11px Figtree;fill:#fff">${n+1}</text></g>`}
  if(sc.id==='salle'&&n===1)return`<line x1="440" y1="60" x2="300" y2="70" stroke="#8d8577" stroke-width="7" stroke-linecap="round"/><polygon transform="translate(300 70) scale(.7)" points="0,-28 8,-10 28,-14 14,0 28,14 8,10 0,28 -8,10 -28,14 -14,0 -28,-14 -8,-10" fill="#ffd76a" stroke="#111" stroke-width="3"/>`;
  if(sc.id==='salle'&&n===2)return`<line x1="330" y1="80" x2="430" y2="80" stroke="${RED}" stroke-width="5" stroke-dasharray="10 6" marker-end="url(#arm)"/>`;
  return''};
 const stepPanel=(n,pose,area,delay)=>`<div class="pn step" style="grid-area:${area};animation-delay:${delay}s"><div class="tonebg"></div><svg class="fig" viewBox="-20 0 440 270" preserveAspectRatio="xMidYMin meet">${n===2?speedLines(330,110,46,400,300,'#ddd5c6'):''}${fig(pose,110,4,.86,{})}${stepFx(n)}</svg>
   <div class="num">${n+1}</div><div class="cap" style="left:4%;bottom:4%;right:4%;max-width:none"><h3>${ST[n][0]}</h3>${ST[n][1]}</div></div>`;
 return[
 {grid:'"a b" "a c" / 1.5fr 1fr',html:`
  <div class="pn cover" style="grid-area:a"><svg class="fig" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">${speedLines(250,160,80,400,300,'#2a2a2a')}${fig(P[0],150,30,1.05,{ink:'#f3ede0',paper:'#111'})}</svg>
   <div class="vt" style="right:4%;top:6%;color:#f3ede0">${sc.kana}</div><div class="cap dark" style="left:4%;bottom:5%"><h3>${sc.name}</h3>${sc.sub}</div><div class="tag">ESCOLA ${idx} / 5</div></div>
  <div class="pn" style="grid-area:b;animation-delay:.15s"><div class="tonebg"></div>${weaponArt(sc)}<div class="cap" style="left:4%;top:5%"><h3>A arma</h3>${WNAME[sc.weapon]}</div></div>
  <div class="pn" style="grid-area:c;animation-delay:.3s"><div class="cap plain" style="left:5%;top:9%;right:5%;max-width:none"><h3>Origem</h3>${sc.origin}</div></div>`},
 {grid:'"m m m" 1.25fr "s1 s2 s3" 1fr / 1fr 1fr 1fr',kata:sc,html:`
  <div class="pn kata" style="grid-area:m"><svg class="fig" viewBox="0 0 800 300" preserveAspectRatio="xMidYMid meet"><defs><marker id="arm" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" fill="${RED}"/></marker><pattern id="tone" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="1.3" fill="#111" opacity=".22"/></pattern></defs>
   <g id="mgSpeed" opacity="0">${speedLines(560,110,70,800,300,'#e3dccd')}</g>${schoolFx(sc)}
   <g transform="translate(250 20)">${ghost(P[0],sc,'#d9d0bf')}${ghost(PM,sc,'#b9af9d')}${trail(sc,P,'m')}<g id="mgKata"></g></g></svg>
   <div class="sfx" id="mgSfx" style="right:4%;top:6%">${sc.sfx}</div>
   <div class="cap" style="left:2%;top:5%;max-width:34%"><h3>${sc.move}</h3>${sc.moveT}</div>
   <div class="kbar"><b data-k="0">1 · ${ST[0][0]}</b><b data-k="1">2 · ${ST[1][0]}</b><b data-k="2">3 · ${ST[2][0]}</b><button class="slow" aria-pressed="false">Câmera lenta</button></div></div>
  ${stepPanel(0,P[0],'s1',.2)}${stepPanel(1,PM,'s2',.32)}${stepPanel(2,P[1],'s3',.44)}`},
 {grid:'"a b" "a c" / 1fr 1.2fr',html:`
  <div class="pn" style="grid-area:a"><svg class="fig" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">${hLines(20,'#e6dccb')}${fig(Object.assign({},BOW,{}),110,30,1,{})}</svg><div class="cap" style="left:4%;bottom:5%"><h3>Saudação</h3>Toda escola saúda antes e depois. Recusar a saudação é ofensa.</div></div>
  <div class="pn" style="grid-area:b;animation-delay:.15s"><div class="tonebg"></div><div class="cap" style="left:4%;top:7%;max-width:92%"><h3>Regras da casa</h3><ul>${sc.rules.map(r=>`<li>${r}</li>`).join('')}</ul></div></div>
  <div class="pn cover" style="grid-area:c;animation-delay:.3s"><div class="vt" style="left:5%;top:8%;color:${RED}">${sc.kana}</div><div class="cap" style="right:4%;bottom:7%;max-width:70%"><h3>Fama</h3>${sc.fame}</div></div>`},
 ...duelPages(sc)]}
function duelPages(sc){const oth=EL.SCHOOLS[(EL.SCHOOLS.indexOf(sc)+2)%5];const A=POSES[sc.id][0],B=POSES[oth.id][0];
 const ouv=`<g transform="translate(376 110)"><circle cx="24" cy="14" r="12" fill="#111"/><polygon points="24,26 0,150 48,150" fill="#111"/><g stroke="${RED}" stroke-width="3" fill="none"><path d="M24 70c0-5 4-7 7-6s4 7 1 10-10 3-13-1-2-12 5-15"/></g></g>`;
 const wit=x=>`<g transform="translate(${x} 170)"><circle cx="10" cy="8" r="7" fill="#bbb"/><rect x="2" y="16" width="16" height="50" rx="6" fill="#bbb"/></g>`;
 return[{grid:'"a a" 1.2fr "b c" 1fr / 1fr 1fr',html:`
  <div class="pn" style="grid-area:a"><svg class="fig" viewBox="0 0 800 300" preserveAspectRatio="xMidYMid slice"><ellipse cx="400" cy="285" rx="330" ry="18" fill="none" stroke="#111" stroke-width="3"/>${wit(70)}${wit(100)}${wit(680)}${wit(710)}${ouv}<g transform="translate(120 30)">${figure(A,sc)}</g><g transform="translate(680 30) scale(-1 1)">${figure(B,oth)}</g></svg>
   <div class="cap dark" style="left:2%;top:6%"><h3>O Duelo de Raiz</h3>O duelo formal entre escolas.</div><div class="cap" style="right:2%;top:6%;max-width:40%">Testemunhas das <em>duas casas</em> e um <em>Ouvinte</em> no centro.</div></div>
  <div class="pn" style="grid-area:b;animation-delay:.15s"><div class="tonebg"></div><div class="cap" style="left:5%;top:8%;max-width:90%"><h3>Antes do primeiro passo</h3><ul><li>As escolas combinam o lugar e a hora.</li><li>Individualidades <em>só se os dois aceitarem</em> antes.</li><li>Na Lua Azul, nenhum duelo: só a Trégua dos Rivais.</li></ul></div></div>
  <div class="pn" style="grid-area:c;animation-delay:.3s"><svg class="fig" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">${speedLines(200,150,60)}</svg><div class="sfx" style="left:30%;top:30%">ハジメ</div><div class="cap" style="left:5%;bottom:6%">O Ouvinte ergue a mão: <em>"Raiz firme!"</em></div></div>`},
 {grid:'"a b c" 1fr "d d d" auto / 1fr 1fr 1fr',html:`
  <div class="pn" style="grid-area:a"><div class="tonebg"></div><svg class="fig" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice"><path d="M200 60 C240 130 260 170 200 230 C140 170 160 130 200 60Z" fill="${RED}"/></svg><div class="cap" style="left:5%;bottom:6%"><h3>Primeiro sangue</h3>O primeiro corte encerra.</div></div>
  <div class="pn" style="grid-area:b;animation-delay:.12s"><svg class="fig" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice"><line x1="170" y1="40" x2="170" y2="270" stroke="#111" stroke-width="8"/><path d="M174 50 Q260 30 300 70 Q250 100 174 110Z" fill="#fff" stroke="#111" stroke-width="5"/></svg><div class="cap" style="left:5%;bottom:6%"><h3>Rendição</h3>Quem se rende sai inteiro.</div></div>
  <div class="pn" style="grid-area:c;animation-delay:.24s"><svg class="fig" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">${hLines(20)}<g transform="rotate(62 200 150)"><line x1="80" y1="150" x2="320" y2="150" stroke="#111" stroke-width="10" stroke-linecap="round"/><line x1="80" y1="150" x2="300" y2="150" stroke="#fbf8f1" stroke-width="4"/><line x1="100" y1="130" x2="100" y2="170" stroke="#111" stroke-width="8"/></g></svg><div class="sfx" style="right:6%;top:8%">カラン</div><div class="cap" style="left:5%;bottom:6%"><h3>A arma cai</h3>Lâmina no chão, duelo perdido.</div></div>
  <div class="pn red" style="grid-area:d;animation-delay:.36s;min-height:100px"><div class="cap dark" style="left:2%;top:50%;transform:translateY(-50%);max-width:96%"><h3>O hóspede</h3>A escola que perde <em style="color:#ffd76a">três duelos seguidos</em> para a mesma rival lhe deve <em style="color:#ffd76a">um aluno por um ano</em>, como "hóspede". É assim que as escolas aprenderam umas com as outras.</div></div>`}]}
function mgRender(dir=1){const pg=MG.pages[MG.i];MG.st.innerHTML=`<div class="pg ${dir<0?'back':''}" style="grid-template:${pg.grid.replace(/"/g,"'")}">${pg.html}<div class="pgn">${MG.i+1}</div></div>`;
 $('#mgPg').textContent=(MG.i+1)+' / '+MG.pages.length;$('#mgPrev').disabled=MG.i===0;const last=MG.i===MG.pages.length-1;$('#mgNext').firstElementChild.textContent=last?'Fechar':'Próxima';
 $('#mgDots').innerHTML=MG.pages.map((_,k)=>`<i class="${k===MG.i?'on':''}"></i>`).join('');
 MG.anim=pg.kata||null;MG.t0=performance.now();MG.tt=0;const sb=MG.st.querySelector('.slow');if(sb){sb.setAttribute('aria-pressed',MG.slow);sb.onclick=e=>{e.stopPropagation();MG.slow=!MG.slow;sb.setAttribute('aria-pressed',MG.slow)}}}
/* ciclo do movimento: segura a postura, entra, golpeia, segura o golpe, volta */
function mgLoop(){MG.raf=requestAnimationFrame(mgLoop);if(!MG.anim)return;const k=$('#mgKata');if(!k)return;const sc=MG.anim,P=POSES[sc.id];
 const now=performance.now(),dt=Math.min(.05,(now-(MG.last||now))/1000);MG.last=now;MG.tt+=dt*(MG.slow?.35:1);const T=MG.tt,c=T%3.8;
 let t,ph;if(c<1.1){t=0;ph=0}else if(c<1.6){t=.5*sstep(1.1,1.6,c);ph=1}else if(c<1.85){t=.5;ph=1}else if(c<2.02){t=.5+.5*sstep(1.85,2.02,c);ph=2}else if(c<3.15){t=1;ph=2}else{t=1-sstep(3.15,3.8,c);ph=0}
 k.innerHTML=figure(lerpPose(P[0],P[1],t),sc,{t:T});
 const hit=c>2.0&&c<3.0;MG.st.querySelectorAll('.kbar b').forEach(b=>b.classList.toggle('on',+b.dataset.k===ph));
 const sf=$('#mgSfx');if(sf){sf.style.opacity=hit?1:0;sf.style.transform=`rotate(-8deg) scale(${hit?1+Math.max(0,2.3-c)*.8:.6})`}
 const sp=$('#mgSpeed');if(sp)sp.setAttribute('opacity',hit?Math.max(0,1-(c-2)*1.1):0);
 const cl=$('#mgClash');if(cl)cl.setAttribute('opacity',c>1.4&&c<1.9?1:0);const foe=$('#mgFoe');if(foe)foe.setAttribute('transform',c>1.55&&c<3.2?'rotate(-9 800 96)':'');
 const cr=$('#mgCrack');if(cr)cr.setAttribute('opacity',hit?1:0);const iai=$('#mgIai');if(iai)iai.setAttribute('opacity',c>2&&c<2.6?1-(c-2)/.6:0)}
EL.openManga=(id)=>{const sc=EL.SCHOOLS.find(s=>s.id===id);MG.pages=sc?mgPages(sc):duelPages(EL.SCHOOLS[0]);MG.i=0;MG.el.hidden=false;mgRender();cancelAnimationFrame(MG.raf);MG.last=0;mgLoop();$('#mgNext').focus()};
function mgClose(){MG.el.hidden=true;cancelAnimationFrame(MG.raf);MG.st.innerHTML=''}
const mgGo=d=>{const n=MG.i+d;if(n<0)return;if(n>=MG.pages.length){mgClose();return}MG.i=n;mgRender(d)};
$('#mgPrev').onclick=()=>mgGo(-1);$('#mgNext').onclick=()=>mgGo(1);$('#mgClose').onclick=mgClose;
/* clique na página: lado direito avança, faixa esquerda volta; também desliza no celular */
{let sx=null,sy=0;MG.st.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY});
 MG.st.addEventListener('pointerup',e=>{if(sx==null)return;const dx=e.clientX-sx,dy=e.clientY-sy;sx=null;if(e.target.closest('button'))return;
  if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)){mgGo(dx<0?1:-1);return}if(Math.abs(dx)>8||Math.abs(dy)>8)return;
  mgGo(e.clientX<innerWidth*.28?-1:1)});
 addEventListener('keydown',e=>{if(MG.el.hidden)return;if(e.key==='ArrowRight'||e.key===' '||e.key==='PageDown'){e.preventDefault();mgGo(1)}if(e.key==='ArrowLeft'||e.key==='PageUp'){e.preventDefault();mgGo(-1)}})}

/* ================= RUA DAS LÂMINAS ================= */
function bannerTex(sc,back){return canvasTex(256,768,(g,W,H)=>{g.fillStyle=sc.color;g.fillRect(0,0,W,H);g.fillStyle='rgba(0,0,0,.18)';for(let y=0;y<H;y+=6)g.fillRect(0,y,W,2);
 g.strokeStyle='#f3ede0';g.lineWidth=8;g.strokeRect(16,16,W-32,H-32);g.lineWidth=3;g.strokeRect(28,28,W-56,H-56);
 g.save();g.translate(W/2,150);g.strokeStyle='#f3ede0';g.lineWidth=7;g.lineCap='round';for(let k=0;k<3;k++){g.beginPath();for(let j=0;j<=40;j++){const a=k*TAU/3+j/40*TAU*1.1,r=6+j/40*58;j?g.lineTo(Math.cos(a)*r,Math.sin(a)*r):g.moveTo(Math.cos(a)*r,Math.sin(a)*r)}g.stroke()}g.restore();
 g.fillStyle='#f3ede0';g.font='800 64px "Shippori Mincho B1", serif';g.textAlign='center';[...sc.kana].slice(0,5).forEach((c,i)=>g.fillText(c,W/2,300+i*72));
 g.font='700 26px Figtree, sans-serif';const ws=sc.name.split(' ');ws.forEach((w2,i)=>g.fillText(w2.toUpperCase(),W/2,H-110+i*32-((ws.length-1)*16)))})}
EL.def('laminas',{title:'Salão das Lâminas',parent:'academia',kana:'つるぎのま',sub:'As cinco escolas de espada da Academia',desc:'A ala de esgrima da Academia Amaranto: cinco salões em volta de um pátio coberto, um para cada escola (o dojo japonês, a salle francesa, o pátio espanhol, a casa de armas alemã e o estúdio da Kazekiri). Clique em uma bandeira para ver a escola em mangá.',lore:'escolas-lamina',seed:131,
build(w){const s=w.scene;s.fog=new THREE.Fog('#2a2038',60,220);w.min=10;w.max=90;w.home={p:[0,16,46],t:[0,7,-4]};w.polar=[.25,PI*.47];w.azim=[-1.1,1.1];w.bloom=.7;w.bound=[0,0,16];
 const rig=skyRig(w,{R:500,shadow:50,D:140});
 groundDisc(s,70,'#8a7f72','#7a6f62',{f:.3});const cob=new THREE.Mesh(new THREE.CircleGeometry(12,40).rotateX(-PI/2),std('#a89a86'));cob.position.y=.04;s.add(cob);
 const win=winMat('#e6dccb','#ffcf8a',1.5);w.win.push(win);const dark=std('#2a2622'),wood=std('#6b4a32');
 const facade={
  shiokaze:g=>{g.add(mesh(new THREE.BoxGeometry(12,6,8),std('#7a5a3e'),[0,3,0]),mesh(new THREE.BoxGeometry(13,.5,9),wood,[0,.25,1]));const r=mesh(new THREE.ConeGeometry(10,4,4),dark,[0,8,0]);r.rotation.y=PI/4;r.scale.z=.7;g.add(r);g.add(mesh(new THREE.BoxGeometry(14,.4,10),dark,[0,6.1,0]));g.add(mesh(new THREE.BoxGeometry(5,3.6,.2),win,[0,2.2,4.05],false))},
  salle:g=>{g.add(mesh(new THREE.BoxGeometry(12,9,8),std('#d9cfbd'),[0,4.5,0]));g.add(mesh(new THREE.BoxGeometry(12.6,3.4,8.6),std('#39404c'),[0,10.4,0]));for(let k=0;k<3;k++)g.add(mesh(new THREE.BoxGeometry(2,4.4,.2),win,[-4+k*4,4.2,4.05],false));g.add(mesh(new THREE.BoxGeometry(12.4,.4,8.4),std('#c9bfa8'),[0,8.8,0]))},
  destreza:g=>{g.add(mesh(new THREE.BoxGeometry(12,7,8),std('#e9d9b8'),[0,3.5,0]));const r=mesh(new THREE.CylinderGeometry(4.8,4.8,12.4,3),std('#b5603a'),[0,8.6,0]);r.rotation.z=PI/2;g.add(r);for(let k=0;k<3;k++){g.add(mesh(new THREE.CylinderGeometry(1.4,1.4,.3,20,1,false,0,PI),dark,[-4+k*4,3.6,4.05]).rotateX(PI/2));g.add(mesh(new THREE.BoxGeometry(2.8,3.6,.25),dark,[-4+k*4,1.8,4.05]))}},
  montante:g=>{const tx=canvasTex(256,256,(c,W,H)=>{c.fillStyle='#efe6d6';c.fillRect(0,0,W,H);c.strokeStyle='#3a2416';c.lineWidth=14;c.strokeRect(0,0,W,H);c.beginPath();c.moveTo(0,H/2);c.lineTo(W,H/2);c.moveTo(W/2,0);c.lineTo(W/2,H);c.moveTo(0,0);c.lineTo(W/2,H/2);c.moveTo(W,0);c.lineTo(W/2,H/2);c.stroke()});tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.repeat.set(3,2);
   g.add(mesh(new THREE.BoxGeometry(11,9,8),new THREE.MeshStandardMaterial({map:tx,roughness:.9}),[0,4.5,0]));const r=mesh(new THREE.ConeGeometry(9,7,4),std('#4a3a34'),[0,12.4,0]);r.rotation.y=PI/4;r.scale.z=.75;g.add(r);g.add(mesh(new THREE.BoxGeometry(3,4,.2),win,[0,2,4.05],false))},
  kazekiri:g=>{g.add(mesh(new THREE.BoxGeometry(12,8,8),std('#2a2e3a',{metalness:.4,roughness:.3}),[0,4,0]));g.add(mesh(new THREE.BoxGeometry(10,5,.2),winMat('#bfe8ff','#9f7aff',1.6),[0,4,4.05],false));g.add(mesh(new THREE.BoxGeometry(12.2,.3,.3),glowM('#b38aff',2.4),[0,8.1,4.1],false));g.add(mesh(new THREE.BoxGeometry(6,4,6),wood,[-3,10,0]))}};
 w.flags=[];EL.SCHOOLS.forEach((sc,k)=>{const a=-PI/2+(k-2)*.5,r=26,x=Math.cos(a)*r,z=Math.sin(a)*r+8;const g=group(s,[x,0,z]);g.lookAt(0,0,8);facade[sc.id](g);
  // estandarte vertical (nobori) com frente e verso legíveis
  const pole=group(g,[-7.4,0,6]);pole.add(mesh(new THREE.CylinderGeometry(.14,.16,15,8),std('#3a2a1a'),[0,7.5,0]));pole.add(mesh(new THREE.CylinderGeometry(.08,.08,3.4,6),std('#3a2a1a'),[1.7,14.2,0]).rotateZ(PI/2));
  const fl=group(pole,[0,14.2,0]);const geo=new THREE.PlaneGeometry(3.2,9.6,6,12);geo.translate(1.7,-4.8,0);
  const front=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:bannerTex(sc),roughness:.85}));const back=new THREE.Mesh(geo.clone(),new THREE.MeshStandardMaterial({map:bannerTex(sc,1),roughness:.85}));back.rotation.y=PI;back.position.x=3.4;
  front.position.z=.02;back.position.z=-.02;front.castShadow=true;fl.add(front,back);w.flags.push({fl,front,back,b:geo.attributes.position.array.slice(),k});
  const nr=mesh(new THREE.PlaneGeometry(4,1.8),std(sc.color,{side:THREE.DoubleSide}),[0,4.6,4.2],false);g.add(nr);
  pick(w,g,'esc-'+sc.id);hot(w,{id:'esc-'+sc.id,name:sc.name,at:anchor(g,-5.6,16,6),cam:[0,4,18],hint:'Abrir em mangá',f:()=>EL.openManga(sc.id),nofly:false,info:{t:sc.name,sub:sc.sub,cat:'Cultura',body:`<p>${sc.origin}</p><p><b>Postura:</b> ${sc.stance}</p><p><b>${sc.move}:</b> ${sc.moveT}</p><h3>Regras da casa</h3><ul>${sc.rules.map(r=>`<li>${r}</li>`).join('')}</ul><p class="mute">${sc.fame}</p>`,acts:[{l:'Abrir em mangá',f:()=>EL.openManga(sc.id)}],rel:['escolas-lamina','duelo-raiz']}})});
 // a Lâmina Elisiana no centro
 s.add(mesh(new THREE.CylinderGeometry(2.4,3,3,8),std('#4a4040',{flatShading:true}),[0,1.5,0]));const sw=group(s,[-5,7.5,0]);w.sw=sw;const parts={};
 const Lb=15,cv=x=>.009*x*x,wd=x=>.85-.18*(x/Lb);const sh=new THREE.Shape();sh.moveTo(0,cv(0)+wd(0)/2);for(let x=.5;x<=Lb-1.4;x+=.5)sh.lineTo(x,cv(x)+wd(x)/2);sh.quadraticCurveTo(Lb-.2,cv(Lb-.4)+.3,Lb,cv(Lb)-.25);for(let x=Lb-1.4;x>=0;x-=.5)sh.lineTo(x,cv(x)-wd(x)/2);sh.lineTo(0,cv(0)+wd(0)/2);
 const bg=new THREE.ExtrudeGeometry(sh,{depth:.12,bevelEnabled:true,bevelThickness:.04,bevelSize:.04,bevelSegments:2,curveSegments:12});bg.translate(0,0,-.06);
 parts.lamina=group(sw);parts.lamina.add(mesh(bg,std('#e6ecf4',{metalness:.55,roughness:.2})));const gp=[];for(let x=.6;x<=Lb-3;x+=.6)gp.push([x,cv(x)+wd(x)*.16,0]);[.105,-.105].forEach(z=>parts.lamina.add(tube(gp.map(p=>[p[0],p[1],z]),.045,glowM('#7fd8ff',2.6),60)));
 parts.guarda=group(sw);const brass=std('#c9a35a',{metalness:.55,roughness:.3});const plate=mesh(new THREE.CylinderGeometry(1.05,1.05,.16,32),brass);plate.rotation.z=PI/2;plate.scale.z=.7;parts.guarda.add(plate);
 [-.55,0,.55].forEach(z=>parts.guarda.add(tube([[-.05,-.6,z*1.1],[-1.2,-1.6,z*1.6],[-2.8,-1.45,z*1.3],[-4.05,-.35,0]],.07,brass,30)));parts.guarda.add(tube([[-.05,.5,0],[-.4,1,0],[-.9,.9,0]],.07,brass,20));
 parts.cabo=group(sw);const grip=mesh(new THREE.CylinderGeometry(.33,.37,3.9,24),std('#2a1d1a',{roughness:.9}));grip.rotation.z=PI/2;grip.position.x=-2.05;parts.cabo.add(grip);for(let k=0;k<9;k++){const t=new THREE.Mesh(new THREE.TorusGeometry(.36,.05,6,24),std('#e8dcc0'));t.rotation.y=PI/2;t.position.x=-.45-k*.42;parts.cabo.add(t)}
 parts.pomo=group(sw);const pm=mesh(new THREE.SphereGeometry(.55,24,16),std('#efe4c9',{roughness:.45}));pm.scale.x=.8;pm.position.x=-4.35;parts.pomo.add(pm);w.parts=parts;
 const pinf={lamina:['Lâmina','Aço com núcleo de Elisita','Corte de katana levemente curvo. Nos modelos de alto nível, um núcleo de Elisita (as linhas brilhantes) deixa a lâmina mais leve e resistente.'],guarda:['Guarda de cesto','Latão forjado','No lugar da tsuba, a guarda de cesto europeia protege a mão: a marca da fusão de culturas.'],cabo:['Empunhadura','Couro de Muscapelo e osso','Envolta em couro escuro com anéis de osso polido.'],pomo:['Pomo','Osso de criatura','Contrapeso de osso, muitas vezes de uma caçada do próprio dono.']};
 Object.entries(parts).forEach(([k,p])=>{pick(w,p,'sw-'+k);const ax=k==='lamina'?8:k==='guarda'?-.5:k==='cabo'?-2:-4.4;hot(w,{id:'sw-'+k,name:pinf[k][0],at:anchor(p,ax,1.4,0),cam:[3,4,10],show:()=>w.explode,info:{t:pinf[k][0],sub:pinf[k][1],cat:'Cultura',body:`<p>${pinf[k][2]}</p>`,rel:['lamina-elisiana']}})});
 hot(w,{id:'lamina',name:'A Lâmina Elisiana',at:[0,11,0],cam:[3,3,14],lore:'lamina-elisiana',show:()=>!w.explode});
 const lan=pts(70,()=>{const a=rr(-PI,0),d=rr(14,30);return[Math.cos(a)*d,rr(9,13),Math.sin(a)*d+8,'#ffcf7a']},1.6,{opacity:.9});s.add(lan);w.lan=lan;
 w.explode=false;w.e=0;
 w.acts=[{l:'Duelo de Raiz em mangá',cls:'gold',icon:'book',f:()=>EL.openManga('duelo')},{id:'expl',l:'Desmontar a Lâmina',pressed:false,f:b=>{w.explode=!w.explode;b.setAttribute('aria-pressed',w.explode);b.querySelector('span').textContent=w.explode?'Montar a Lâmina':'Desmontar a Lâmina';if(w.explode)flyTo(V(4,9,16),V(0,7.5,0))}},{l:'Vista geral',icon:'map',f:goHome},{l:'Voltar à Academia',icon:'up',f:()=>go('academia')}];
 w.update=(dt,now)=>{w.e+=((w.explode?1:0)-w.e)*Math.min(1,dt*4);const e=w.e,p=w.parts;p.lamina.position.x=e*3;p.guarda.position.x=e*.8;p.cabo.position.x=-e*1.2;p.pomo.position.x=-e*3;
  w.sw.rotation.y=w.explode?Math.sin(now*.3)*.3:Math.sin(now*.3)*.5;w.sw.position.y=7.5+Math.sin(now*.9)*.25;
  w.flags.forEach(F=>{F.fl.rotation.y=Math.sin(now*.7+F.k)*.18;[F.front,F.back].forEach(m=>{const a=m.geometry.attributes.position;for(let i=0;i<a.count;i++){const x=F.b[i*3],y=F.b[i*3+1];a.array[i*3+2]=Math.sin(now*2.2+x*1.2+y*.35+F.k)*.12*(x/3.4)}a.needsUpdate=true})})};
}});

/* ================= ARENA DOS GIROS ================= */
const BR=13,BD=3.2,bowlY=r=>(clamp(r,0,BR)/BR)**2*BD;
const PARTS={coroa:[['lamina','Coroa de Lâminas','Ataque +2',{atk:2}],['dente','Coroa de Dentes','Ataque +1, Defesa +1',{atk:1,def:1}],['lisa','Coroa Lisa','Defesa +1, Fôlego +1',{def:1,sta:1}]],
 disco:[['leve','Disco Leve','Velocidade +2',{spd:2,mass:.85}],['medio','Disco Médio','Equilíbrio',{atk:.5,def:.5,sta:.5,mass:1}],['pesado','Disco Pesado','Defesa +2, Fôlego +1, Velocidade −1',{def:2,sta:1,spd:-1,mass:1.25}]],
 ponta:[['fixa','Ponta Fixa','Defesa +2: quase não sai do lugar',{def:2,grip:1}],['lisa','Ponta Lisa','Velocidade +2: corre pela borda',{spd:2,grip:-1}],['borracha','Ponta de Borracha','Ataque +2, Fôlego −1',{atk:2,sta:-1,grip:.5}]]};
const GCOL=[['Maré','#8d9bb8','#3fd0ff'],['Brasa','#a8836a','#ff8a3d'],['Lua','#9a8fb8','#b28cff'],['Musgo','#8aa08a','#5fe08a']];
const RIVALS=[['Kenta','Matilha do Caule, Liga Escolar'],['Inès','Liga de Talassa'],['Velho Haru','Campeão da Copa da Véspera de 1998'],['Mio','Praça da Vila da Raiz'],['Bastien','Salle Elisíos, nas horas vagas']];
const topName=b=>({lamina:'Corta',dente:'Morde',lisa:'Gira'})[b.coroa]+'-'+({leve:'Vento',medio:'Raiz',pesado:'Rocha'})[b.disco];
function statsOf(b){const s={atk:2,def:2,sta:2,spd:2,mass:1,grip:0};['coroa','disco','ponta'].forEach(k=>{const p=PARTS[k].find(x=>x[0]===b[k]);Object.entries(p[3]).forEach(([q,v])=>{if(q==='mass')s.mass=v;else s[q]=(s[q]||0)+v})});return s}
let auraTex=null;
function makeTop(c1,c2,b){const t=new THREE.Group(),parts={};const metal=std(c1,{metalness:.7,roughness:.22}),dark=std(shade(c1,.45),{metalness:.6,roughness:.35}),acc=std(c2,{metalness:.4,roughness:.25,emissive:c2,emissiveIntensity:.45}),chrome=std('#eef2f8',{metalness:.85,roughness:.12});
 // ponta
 const pt=b.ponta;const P=group(null,[0,.55,0]);
 if(pt==='fixa'){const c=mesh(new THREE.ConeGeometry(.45,1.1,24),chrome);c.rotation.x=PI;P.add(c);P.add(mesh(new THREE.TorusGeometry(.42,.07,8,24).rotateX(PI/2),acc,[0,.35,0]))}
 else if(pt==='lisa'){P.add(mesh(new THREE.SphereGeometry(.55,24,14),chrome));P.add(mesh(new THREE.TorusGeometry(.5,.06,8,24).rotateX(PI/2),acc,[0,.18,0]))}
 else{P.add(mesh(new THREE.CylinderGeometry(.8,.6,1.1,28),std('#24242c',{roughness:.95})));for(let k=0;k<10;k++){const a=k/10*TAU;P.add(mesh(new THREE.BoxGeometry(.12,.9,.18),std('#3a3a44',{roughness:.9}),[Math.cos(a)*.72,0,Math.sin(a)*.72]))}}
 parts.ponta=P;
 // eixo com núcleo de luz
 const E=group(null,[0,1.55,0]);E.add(mesh(new THREE.CylinderGeometry(.42,.55,1,24),dark));E.add(mesh(new THREE.CylinderGeometry(.3,.3,1.04,16),glowM(c2,1.6),null,false));parts.eixo=E;
 // disco torneado com gravações e anel de energia
 const dr=b.disco==='leve'?1.85:b.disco==='pesado'?2.3:2.08,dh=b.disco==='pesado'?.62:b.disco==='leve'?.3:.44;
 const D=group(null,[0,2.25,0]);const prof=[V2(.45,-dh/2),V2(dr-.18,-dh/2),V2(dr,-dh/2+.1),V2(dr+.04,0),V2(dr,dh/2-.1),V2(dr-.18,dh/2),V2(.45,dh/2)];D.add(mesh(new THREE.LatheGeometry(prof,64),metal));
 D.add(mesh(new THREE.TorusGeometry(dr*.66,.05,6,64).rotateX(PI/2),acc,[0,dh/2+.01,0],false));const holes=b.disco==='leve'?8:b.disco==='pesado'?4:6;
 for(let k=0;k<holes;k++){const a=k/holes*TAU;D.add(mesh(new THREE.CircleGeometry(b.disco==='pesado'?.32:.2,16).rotateX(-PI/2),std('#101018'),[Math.cos(a)*dr*.82,dh/2+.012,Math.sin(a)*dr*.82],false))}
 if(b.disco==='pesado')for(let k=0;k<4;k++){const a=(k+.5)/4*TAU;D.add(mesh(new THREE.BoxGeometry(.5,dh+.1,.5),chrome,[Math.cos(a)*dr*.82,0,Math.sin(a)*dr*.82]))}
 const er=new THREE.Mesh(new THREE.TorusGeometry(dr+.08,.07,8,80),glowM(c2,2));er.rotation.x=PI/2;D.add(er);t.userData.er=er;parts.disco=D;
 // coroa
 const Cr=group(null,[0,2.85,0]);
 if(b.coroa==='lisa'){Cr.add(mesh(new THREE.TorusGeometry(1.95,.38,16,64).rotateX(PI/2),acc));Cr.add(mesh(new THREE.TorusGeometry(1.95,.4,4,64).rotateX(PI/2),new THREE.MeshStandardMaterial({color:'#000',wireframe:true,transparent:true,opacity:.25})))}
 else if(b.coroa==='lamina'){Cr.add(mesh(new THREE.CylinderGeometry(1.7,1.8,.42,32),dark));const sh=new THREE.Shape();sh.moveTo(0,-.32);sh.quadraticCurveTo(1.1,-.62,2.05,.08);sh.lineTo(1.72,.3);sh.quadraticCurveTo(.9,.02,0,.32);sh.lineTo(0,-.32);
  const bg=new THREE.ExtrudeGeometry(sh,{depth:.26,bevelEnabled:true,bevelThickness:.05,bevelSize:.05,bevelSegments:2,curveSegments:16});bg.translate(0,0,-.13);bg.rotateX(-PI/2);
  for(let k=0;k<4;k++){const bl=mesh(bg,k%2?metal:chrome);bl.position.set(Math.cos(k/4*TAU)*1.3,0,-Math.sin(k/4*TAU)*1.3);bl.rotation.y=k/4*TAU;Cr.add(bl)}
  Cr.add(mesh(new THREE.TorusGeometry(1.55,.06,6,48).rotateX(PI/2),acc,[0,.24,0],false))}
 else{Cr.add(mesh(new THREE.CylinderGeometry(2.05,1.95,.5,10),dark));const sh=new THREE.Shape();sh.moveTo(0,-.32);sh.lineTo(.85,0);sh.lineTo(0,.32);sh.lineTo(0,-.32);const tg=new THREE.ExtrudeGeometry(sh,{depth:.46,bevelEnabled:true,bevelThickness:.04,bevelSize:.04,bevelSegments:1});tg.translate(0,0,-.23);tg.rotateX(-PI/2);
  for(let k=0;k<10;k++){const a=k/10*TAU;const th=mesh(tg,k%2?chrome:metal);th.position.set(Math.cos(a)*1.95,0,-Math.sin(a)*1.95);th.rotation.y=a+.35;Cr.add(th)}}
 parts.coroa=Cr;
 // topo com gema e espiral
 const T=group(null,[0,3.05,0]);T.add(mesh(new THREE.SphereGeometry(.9,32,14,0,TAU,0,PI/2),chrome));const gem=mesh(new THREE.OctahedronGeometry(.36,0),glowM(c2,2.2),[0,.95,0],false);gem.scale.y=1.4;T.add(gem);
 const gl=spiralGlyph(.6,glowM(c2,1.4),.04);gl.rotation.x=-PI/2;gl.position.y=.55;T.add(gl);parts.topo=T;
 Object.values(parts).forEach(p=>{p.userData.y0=p.position.y;t.add(p)});
 // aura de giro (só aparece rodando)
 if(!auraTex)auraTex=canvasTex(256,256,(g,W)=>{const c=W/2;for(let k=0;k<3;k++){g.save();g.translate(c,c);g.rotate(k*TAU/3);const gr=g.createLinearGradient(0,0,c,0);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(255,255,255,.9)');g.strokeStyle=gr;g.lineWidth=7;g.beginPath();g.arc(0,0,c*.82,0,PI*.55);g.stroke();g.lineWidth=3;g.beginPath();g.arc(0,0,c*.64,.4,PI*.45);g.stroke();g.restore()}});
 const au=new THREE.Mesh(new THREE.PlaneGeometry(6.4,6.4).rotateX(-PI/2),new THREE.MeshBasicMaterial({map:auraTex,color:c2,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));au.position.y=2.3;t.add(au);t.userData.aura=au;
 t.traverse(o=>{if(o.isMesh)o.castShadow=true});return{t,parts}}
EL.def('giros',{title:'Arena dos Giros',parent:'arcadia',kana:'せんかいごま',sub:'Senkai-goma, o esporte nacional',desc:'Monte seu Giro no painel à direita (troque as peças com as setas), aperte Lançar e solte a corda na faixa verde. Vence quem fizer 4 pontos.',lore:'giros',seed:141,
build(w){const s=w.scene;s.background=C('#0b0e1e');s.fog=new THREE.Fog('#0b0e1e',90,240);w.min=12;w.max=90;w.home={p:[0,24,32],t:[0,1,0]};w.polar=[.15,PI*.42];w.bloom=.8;w.bound=[0,0,8];
 s.add(new THREE.HemisphereLight(0x9fb8ff,0x1a1420,.55));[[-30,40,20,0x7fd8ff],[30,40,20,0xff7ab6],[0,44,-30,0xffffff]].forEach(([x,y,z,c])=>{const l=new THREE.SpotLight(c,1.0,140,.5,.6,1);l.position.set(x,y,z);l.target.position.set(0,0,0);l.castShadow=true;s.add(l,l.target)});
 // bacia
 const prof=[];for(let i=0;i<=24;i++){const r=i/24*BR;prof.push(new THREE.Vector2(r,(r/BR)**2*BD))}prof.push(new THREE.Vector2(BR+1.4,BD+.4),new THREE.Vector2(BR+1.6,-1.4),new THREE.Vector2(.01,-1.4));
 const bowl=mesh(new THREE.LatheGeometry(prof,72),std('#2c3760',{metalness:.3,roughness:.58,side:THREE.DoubleSide}),[0,0,0],false);s.add(bowl);
 [3.5,7,10.5].forEach(r=>{const t=new THREE.Mesh(new THREE.TorusGeometry(r,.06,6,96),glowM('#5fa8ff',.6));t.rotation.x=-PI/2;t.position.y=(r/BR)**2*BD+.03;s.add(t)});
 const lr=new THREE.Mesh(new THREE.TorusGeometry(BR+1.45,.14,8,96),glowM('#7fd8ff',2));lr.rotation.x=-PI/2;lr.position.y=BD+.45;s.add(lr);w.lr=lr;
 const sp=spiralGlyph(2.2,glowM('#7fd8ff',.9),.08);sp.rotation.x=-PI/2;sp.position.y=.05;s.add(sp);w.bsp=sp;
 s.add(mesh(new THREE.CylinderGeometry(19,20,3,48),std('#1e2440',{roughness:.6}),[0,-1.4,0]));
 // arquibancadas e público
 for(let k=0;k<6;k++){const r=26+k*3.2,y=k*1.6-1,m=std(k%2?'#2a2f4a':'#252a42',{side:THREE.DoubleSide});s.add(mesh(new THREE.CylinderGeometry(r,r,1.6,64,1,true),m,[0,y-.2,0]));const top=mesh(new THREE.RingGeometry(r,r+3.25,64),m,[0,y+.6,0]);top.rotation.x=-PI/2;s.add(top)}
 const crowd=[];for(let k=0;k<6;k++){const r=27.5+k*3.2;const n=Math.floor(r*4.2);for(let j=0;j<n;j++){const a=j/n*TAU;if(Math.abs(a-PI/2)<.32)continue;crowd.push([Math.cos(a)*r,k*1.6+.3,Math.sin(a)*r,rnd()*TAU])}}
 const cb=new THREE.InstancedMesh(new THREE.CylinderGeometry(.35,.45,1.3,6),std('#ffffff'),crowd.length);const ch=new THREE.InstancedMesh(new THREE.SphereGeometry(.32,8,6),std('#ffffff'),crowd.length);crowd.forEach((c,i)=>{cb.setColorAt(i,C(any(CLOTH)));ch.setColorAt(i,C(any(SKIN)))});s.add(cb,ch);w.crowd={cb,ch,list:crowd,cheer:0};
 // torres de luz e telão
 for(let k=0;k<4;k++){const a=k/4*TAU+PI/4;s.add(mesh(new THREE.CylinderGeometry(.35,.5,30,8),std('#2f3442'),[Math.cos(a)*48,15,Math.sin(a)*48]));s.add(mesh(new THREE.BoxGeometry(4,2,1),glowM('#ffffff',2.4),[Math.cos(a)*48,30,Math.sin(a)*48],false))}
 const sbC=document.createElement('canvas');sbC.width=512;sbC.height=192;const sbT=new THREE.CanvasTexture(sbC);const sb=mesh(new THREE.PlaneGeometry(20,7.5),new THREE.MeshBasicMaterial({map:sbT}),[0,18,-44],false);s.add(sb);
 w.board=(a,b,msg)=>{const g=sbC.getContext('2d');g.fillStyle='#050816';g.fillRect(0,0,512,192);g.strokeStyle='#e2c07a';g.lineWidth=6;g.strokeRect(4,4,504,184);g.font='700 22px Figtree';g.fillStyle='#e2c07a';g.textAlign='center';g.fillText('COPA DA VÉSPERA · SENKAI-GOMA',256,40);g.font='400 84px Marcellus';g.fillStyle='#7fd8ff';g.fillText(a,150,132);g.fillStyle='#ff7ab6';g.fillText(b,362,132);g.fillStyle='#fff';g.fillText('×',256,128);g.font='600 22px Figtree';g.fillStyle='#cfd4e6';g.fillText(msg||'',256,172);sbT.needsUpdate=true};w.board(0,0,'Monte seu Giro');
 EL.SCHOOLS.forEach((sc,k)=>{const a=PI*1.18+k*.16;const b=mesh(new THREE.PlaneGeometry(2.4,8),std(sc.color,{side:THREE.DoubleSide}),[Math.cos(a)*44,14,Math.sin(a)*44],false);b.lookAt(0,14,0);s.add(b)});
 // faíscas
 w.sp=pts(80,()=>[0,-99,0,'#ffe08a'],1.4,{opacity:1});s.add(w.sp);w.spv=Array.from({length:80},()=>[0,0,0,0]);
 const spark=(x,z)=>{w.spv.forEach((v,i)=>{if(i%2)return;v[0]=rr(-8,8);v[1]=rr(4,12);v[2]=rr(-8,8);v[3]=.6;w.sp.geometry.attributes.position.setXYZ(i,x,1.5,z)})};
 // jogo
 const G={score:[0,0],build:{coroa:'lamina',disco:'medio',ponta:'borracha',cor:0},rb:null,state:'build',burns:0};w.G=G;
 const place=()=>{if(G.A)s.remove(G.A.t);if(G.B)s.remove(G.B.t);const pc=GCOL[G.build.cor||0];G.A=makeTop(pc[1],pc[2],G.build);G.B=makeTop('#b38fa0','#ff5fa8',G.rb);s.add(G.A.t,G.B.t);G.A.t.position.set(-6,bowlY(6),0);G.B.t.position.set(6,bowlY(6),0);G.A.t.rotation.z=.4;G.B.t.rotation.z=-.4;G.st=null};
 const rival=()=>{const r=any(RIVALS);G.rn=r;G.rb={coroa:any(['lamina','dente','lisa']),disco:any(['leve','medio','pesado']),ponta:any(['fixa','lisa','borracha'])};$('#grRivN').textContent=r[0]};
 rival();place();
 const card=$('#grCard'),hud=$('#grHud');
 const bars=st=>[['Ataque',st.atk/5],['Defesa',st.def/5],['Fôlego',st.sta/4],['Velocidade',st.spd/5]].map(([n,v])=>`<div class="gd-st"><span>${n}</span><i style="--v:${clamp(v,0,1)*100}%"></i></div>`).join('');
 const show=(st)=>{G.state=st;hud.hidden=!(st==='launch'||st==='battle'||st==='result');card.className='gr-card gd';
  if(st==='build'){const b=G.build;const row=k=>{const p=PARTS[k].find(x=>x[0]===b[k]);return`<div class="gd-row"><span class="gd-k">${({coroa:'Coroa',disco:'Disco',ponta:'Ponta'})[k]}</span><button class="gd-arr" data-k="${k}" data-d="-1" aria-label="${k} anterior">‹</button><div class="gd-val"><b>${(q=>q[0].toUpperCase()+q.slice(1))(p[1].replace(/^(Coroa|Disco|Ponta) (de )?/,''))}</b><small>${p[2]}</small></div><button class="gd-arr" data-k="${k}" data-d="1" aria-label="${k} seguinte">›</button></div>`};
   card.innerHTML=`<div class="gd-head"><div><p class="st">Seu Giro</p><h3>${topName(b)}</h3></div><button class="gd-help" id="gH" aria-label="Como se joga">?</button></div>${row('coroa')}${row('disco')}${row('ponta')}<div class="gd-row gd-cor"><span class="gd-k">Cor</span>${GCOL.map((c,i)=>`<button class="gd-sw" data-c="${i}" aria-pressed="${i===(b.cor||0)}" aria-label="Cor ${c[0]}" style="--a:${c[1]};--b:${c[2]}"></button>`).join('')}</div><div class="gd-stats">${bars(statsOf(b))}</div><div class="gd-foot"><span class="gd-vs">contra <b>${G.rn[0]}</b><small>${G.rn[1]}</small></span><button class="b gold gd-go" id="gGo">Lançar</button></div>`;
   card.querySelectorAll('.gd-arr').forEach(x=>x.onclick=()=>{const k=x.dataset.k,L=PARTS[k],i=L.findIndex(p=>p[0]===b[k]);b[k]=L[(i+ +x.dataset.d+L.length)%L.length][0];place();show('build')});
   card.querySelectorAll('.gd-sw').forEach(x=>x.onclick=()=>{b.cor=+x.dataset.c;place();show('build')});
   $('#gH').onclick=()=>showInfo('giros-regras');$('#gGo').onclick=()=>show('launch');flyTo(V(-12,8,13),V(-3,2,0),.8)}
  if(st==='launch'){place();flyTo(V(0,22,24),V(0,1,0),1);$('#grMsg').textContent='Kaze…';card.innerHTML=`<p class="st">Rodada ${G.score[0]+G.score[1]+1} · contra ${G.rn[0]}</p><h3>Segure e solte no verde</h3><div class="meter"><div class="zone"></div><div class="fill" id="gF"></div></div><div class="gd-foot"><button class="b sm" id="gBk">Peças</button><button class="b gold gd-go" id="gL">Segurar para puxar</button></div>`;
   $('#gBk').onclick=()=>show('build');
   const btn=$('#gL'),fill=$('#gF');let t0=0,raf=0,on=false;const step=()=>{const k=(performance.now()-t0)/1400;fill.style.width=Math.min(100,k*100)+'%';if(k>=1.08){end(true);return}raf=requestAnimationFrame(step)};
   const begin=e=>{if(e)e.preventDefault();if(on)return;on=true;t0=performance.now();btn.classList.add('hold');raf=requestAnimationFrame(step)};
   const end=(burn)=>{if(!on)return;on=false;btn.classList.remove('hold');cancelAnimationFrame(raf);const k=(performance.now()-t0)/1400;if(burn===true||k>1){G.burns++;$('#grMsg').textContent='Queimou a largada!';if(G.burns>=2){G.burns=0;award(1,1,'Queimou a largada duas vezes')}else setTimeout(()=>show('launch'),900);return}launch(k)};
   btn.addEventListener('pointerdown',begin);btn.addEventListener('pointerup',()=>end());btn.addEventListener('pointerleave',()=>end());btn.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat)begin(e)});btn.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')end()});btn.focus()}
  if(st==='battle'){card.innerHTML=''}
 };w.show=show;
 const award=(win,p,why)=>{G.st&&(G.st.done=true);G.score[win]+=p;$('#grScA').textContent=G.score[0];$('#grScB').textContent=G.score[1];$('#grMsg').textContent=(win?G.rn[0]:'Você')+' +'+p;w.board(G.score[0],G.score[1],why);w.crowd.cheer=1.5;
  const over=G.score[win]>=4;G.state='result';card.className='gr-card gd';card.innerHTML=`<p class="st">${over?'Fim de partida':'Rodada decidida'}</p><h3>${why}: ${win?G.rn[0]:'você'} +${p}</h3><p class="gd-why">${({1:'O Giro que gira por mais tempo ganha.',2:'O Giro adversário saiu da bacia.',3:'O golpe mais bonito do esporte.'})[p]||''}${over?`<br><b>${win?G.rn[0]+' venceu a partida.':'Você venceu a partida!'}</b>`:''}</p><div class="gd-foot"><button class="b sm" id="gP">Peças</button><button class="b gold gd-go" id="gN">${over?'Nova partida':'Próxima rodada'}</button></div>`;
  $('#gP').onclick=()=>show('build');$('#gN').onclick=()=>{if(over){G.score=[0,0];$('#grScA').textContent=0;$('#grScB').textContent=0;rival();w.board(0,0,'Nova partida')}show('launch')}};
 const launch=(k)=>{const pa=statsOf(G.build),pb=statsOf(G.rb);const perfect=k>=.72&&k<=.86;const pw=perfect?1.15:clamp(k*1.1,.35,1);const rq=rr(.7,1.1);
  $('#grMsg').textContent=perfect?'Hanate! Perfeito!':'Hanate!';
  G.st={done:false,first:true,o:[{T:G.A,s:pa,p:new THREE.Vector2(-7,rr(-1,1)),v:new THREE.Vector2(rr(1,2),(3+pa.spd)*pw),spin:pw,tilt:0,out:false,broken:false,hits:0},{T:G.B,s:pb,p:new THREE.Vector2(7,rr(-1,1)),v:new THREE.Vector2(rr(-2,-1),-(3+pb.spd)*rq),spin:rq,tilt:0,out:false,broken:false,hits:0}]};
  [G.A,G.B].forEach(T=>{T.t.rotation.set(0,0,0)});show('battle')};
 w.enter=()=>{$('#giro').hidden=false;$('#grScA').textContent=G.score[0];$('#grScB').textContent=G.score[1];show(G.state==='battle'||G.state==='result'?'launch':'build')};
 w.leave=()=>{$('#giro').hidden=true};
 w.acts=[{l:'Regras',icon:'book',f:()=>showInfo('giros-regras')},{l:'Vista geral',icon:'map',f:goHome},{l:'Voltar à capital',icon:'up',f:()=>go('arcadia')}];
 const tmpO=new THREE.Object3D();
 const glow=(T,spin,now)=>{const au=T.t.userData.aura,er=T.t.userData.er;au.material.opacity=clamp(spin,0,1)*.55;au.rotation.y-=.4;if(er)er.material.emissiveIntensity=1.2+clamp(spin,0,1.2)*1.6+.3*Math.sin(now*12)};
 w.update=(dt,now)=>{lr.material.emissiveIntensity=1.6+.5*Math.sin(now*3);w.bsp.rotation.z+=dt*.3;
  const cr=w.crowd;cr.cheer=Math.max(0,cr.cheer-dt*.6);cr.list.forEach((c,i)=>{const j=cr.cheer>0?Math.abs(Math.sin(now*9+c[3]*5))*.6*Math.min(1,cr.cheer):Math.abs(Math.sin(now*1.5+c[3]))*.05;tmpO.position.set(c[0],c[1]+.65+j,c[2]);tmpO.updateMatrix();cr.cb.setMatrixAt(i,tmpO.matrix);tmpO.position.y+=.95;tmpO.updateMatrix();cr.ch.setMatrixAt(i,tmpO.matrix)});cr.cb.instanceMatrix.needsUpdate=true;cr.ch.instanceMatrix.needsUpdate=true;
  const sp2=w.sp.geometry.attributes.position;w.spv.forEach((v,i)=>{if(v[3]<=0)return;v[3]-=dt;v[1]-=20*dt;sp2.setXYZ(i,sp2.getX(i)+v[0]*dt,sp2.getY(i)+v[1]*dt,sp2.getZ(i)+v[2]*dt);if(v[3]<=0)sp2.setY(i,-99)});sp2.needsUpdate=true;
  // pré-jogo: seu Giro gira devagar na vitrine, o rival respira
  if(!G.st){G.A.t.rotation.y+=dt*(G.state==='build'?1.2:.3);G.A.t.position.y=bowlY(6)+(G.state==='build'?.6+Math.sin(now*1.6)*.25:0);G.B.t.rotation.y-=dt*.3;glow(G.A,G.state==='build'?.5:.2,now);glow(G.B,.2,now);return}
  const S=G.st,h=Math.min(dt,1/30);const[a,b]=S.o;
  if(!S.done){for(const o of S.o){if(o.out||o.broken)continue;o.v.addScaledVector(o.p,-2.8*h);{const q=S.o[0]===o?S.o[1]:S.o[0];if(!q.out&&!q.broken){const d=q.p.clone().sub(o.p);if(d.length()>.1)o.v.addScaledVector(d.normalize(),1.3*h)}}const perp=new THREE.Vector2(-o.p.y,o.p.x).normalize();o.v.addScaledVector(perp,o.spin*(2+o.s.spd*.25)*h);o.v.multiplyScalar(1-(.32+o.s.grip*.08)*h);o.p.addScaledVector(o.v,h);
    o.spin-=h*.1*(1.35-o.s.sta*.11);if(o.spin<.3)o.tilt=Math.min(1.25,o.tilt+h*(.35-o.spin)*3);if(o.p.length()>BR+.4)o.out=true}
   if(!a.out&&!b.out&&!a.broken&&!b.broken){const d=b.p.clone().sub(a.p),dist=d.length();if(dist<4.3){const n=d.normalize(),rel=Math.max(0,a.v.clone().sub(b.v).dot(n));const j=rel*.9+3.2;
     const ja=j*(1+b.s.atk*.12-a.s.def*.1)/a.s.mass,jb=j*(1+a.s.atk*.12-b.s.def*.1)/b.s.mass;a.v.addScaledVector(n,-ja);b.v.addScaledVector(n,jb);const ov=4.3-dist;a.p.addScaledVector(n,-ov/2);b.p.addScaledVector(n,ov/2);
     a.spin-=.03+b.s.atk*.012;b.spin-=.03+a.s.atk*.012;a.hits++;b.hits++;spark((a.p.x+b.p.x)/2,(a.p.y+b.p.y)/2);w.crowd.cheer=Math.max(w.crowd.cheer,.4);
     const brk=(o,oth,jj)=>o.hits>2&&jj>9&&rnd()<.09*(oth.s.atk/(o.s.def+1));if(brk(a,b,ja)){a.broken=true}else if(brk(b,a,jb)){b.broken=true}[a,b].forEach(o=>{if(o.broken)Object.values(o.T.parts).forEach(p=>{p.userData.v=V(rr(-6,6),rr(5,10),rr(-6,6))})})}}
   const r=()=>{if(a.broken)return award(1,3,'Quebra');if(b.broken)return award(0,3,'Quebra');if(a.out)return award(1,a.hits<=1?3:2,a.hits<=1?'Coroa limpa':'Expulsão');if(b.out)return award(0,b.hits<=1?3:2,b.hits<=1?'Coroa limpa':'Expulsão');if(a.spin<=0&&b.spin<=0)return award(a.spin>b.spin?0:1,1,'Fôlego');if(a.spin<=0)return award(1,1,'Fôlego');if(b.spin<=0)return award(0,1,'Fôlego')};r();
   $('#grSpA').style.width=clamp(a.spin,0,1.2)/1.2*100+'%';$('#grSpB').style.width=clamp(b.spin,0,1.2)/1.2*100+'%'}
  for(const o of S.o){const T=o.T;glow(T,o.broken||o.out?0:o.spin,now);if(o.broken){Object.values(T.parts).forEach(p=>{if(!p.userData.v)return;p.userData.v.y-=20*h;p.position.addScaledVector(p.userData.v,h);p.rotation.x+=h*5;if(p.position.y<-8)p.visible=false})}
   const rr2=o.p.length();let y=bowlY(rr2);if(o.out){o.fall=(o.fall||0)+h;y=BD+.5-o.fall*o.fall*14;o.p.multiplyScalar(1+h*.8)}
   T.t.position.set(o.p.x,y,o.p.y);T.t.rotation.y+=h*Math.max(o.spin,0)*38;if(o.spin>0){T.t.rotation.x=o.tilt*Math.sin(now*6)*.6;T.t.rotation.z=o.tilt*Math.cos(now*6)*.6}else{T.t.rotation.x=1.1;T.t.rotation.z=0}}};
}});
