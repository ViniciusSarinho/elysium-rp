/* Rua das Lâminas: duelistas 3D com corpo articulado, o mangá em nanquim de cada escola e a Forja da Lâmina. */
(()=>{
const D2R=PI/180,EU=new THREE.Euler(),QT=new THREE.Quaternion(),MT=new THREE.Matrix4();
const T1=V(0,0,0),T2=V(0,0,0),T3=V(0,0,0),T4=V(0,0,0),T5=V(0,0,0),T6=V(0,0,0),T7=V(0,0,0);
const GC={},G=(k,f)=>GC[k]||(GC[k]=f());
const dirA=(az,el,o)=>o.set(Math.cos(el*D2R)*Math.cos(az*D2R),Math.sin(el*D2R),Math.cos(el*D2R)*Math.sin(az*D2R));

/* ================= NANQUIM: hachura por luz e contorno de espessura constante ================= */
const INKU={uDpr:{value:1},uInv:{value:0}};
const INKV=`varying vec3 vN;varying vec3 vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=-mv.xyz;gl_Position=projectionMatrix*mv;}`;
const INKF=`uniform float uTone,uDpr,uInv,uKeep,uCol0,uAlpha;uniform vec3 uCol;varying vec3 vN;varying vec3 vV;
float hl(vec2 p,float a,float w){float f=abs(fract(dot(p,vec2(cos(a),sin(a))))-.5)*2.;return smoothstep(w-.22,w+.22,f);}
void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;float d=dot(n,normalize(vec3(-.45,.72,.55)));float l=(d*.5+.5)*uTone;if(uInv>.5&&uKeep<.5&&uCol0<.5)l=1.18-l;
vec2 p=gl_FragCoord.xy/(4.4*uDpr);float w=1.;
if(l<.6)w=min(w,hl(p,.79,.3));if(l<.43)w=min(w,hl(p,-.79,.36));if(l<.28)w=min(w,hl(p*1.35,0.,.55));if(l<.16)w=0.;
float rim=1.-abs(dot(n,normalize(vV)));if(rim>.86&&l>.3)w=1.;
vec3 ink=mix(vec3(.035),vec3(.94),uInv);
if(uAlpha>.5){if(w>.9)discard;gl_FragColor=vec4(ink,1.-w);return;}
vec3 paper=uCol0>.5?uCol:mix(vec3(1.),vec3(.05),uInv*(1.-uKeep));if(uKeep>.5&&uInv>.5)ink=vec3(.05);
gl_FragColor=vec4(mix(ink,paper,w),1.);}`;
function inkMat(tone,o={}){return new THREE.ShaderMaterial({uniforms:{uTone:{value:tone},uDpr:INKU.uDpr,uInv:INKU.uInv,uKeep:{value:o.keep?1:0},uCol0:{value:o.col?1:0},uCol:{value:C(o.col||'#fff')},uAlpha:{value:o.alpha?1:0}},vertexShader:INKV,fragmentShader:INKF,side:o.side||THREE.FrontSide,transparent:!!o.alpha,depthWrite:!o.alpha})}
const OUTU={uPx:{value:2},uRes:{value:new THREE.Vector2(800,600)},uInv:INKU.uInv};
const OUTM=new THREE.ShaderMaterial({uniforms:OUTU,side:THREE.BackSide,
 vertexShader:`uniform float uPx;uniform vec2 uRes;void main(){vec4 c=projectionMatrix*modelViewMatrix*vec4(position,1.);vec3 vn=normalize(normalMatrix*normal);vec2 cn=(projectionMatrix*vec4(vn,0.)).xy;float L=length(cn);if(L>1e-5)c.xy+=cn/L*uPx/uRes*2.*c.w;gl_Position=c;}`,
 fragmentShader:`uniform float uInv;void main(){gl_FragColor=vec4(vec3(mix(.03,.94,uInv)),1.);}`});
let INK=null;
function inkSet(){return INK||(INK={skin:inkMat(1.1),w:inkMat(1.14),l:inkMat(.84),m:inkMat(.6),d:inkMat(.36),hair:inkMat(.2),red:inkMat(1,{col:'#c8102e'}),blade:inkMat(1.75,{keep:1}),metal:inkMat(.95),glow:inkMat(2.2,{keep:1})})}
const WSETS={};
function worldSet(id,alt){const k=id+(alt?'b':'a');if(WSETS[k])return WSETS[k];const sc=EL.SCHOOLS.find(s=>s.id===id),c=alt?C(sc.color).multiplyScalar(.55).getStyle():sc.color;
 return WSETS[k]={skin:std(any(SKIN)),w:std('#ece5d6'),l:std('#b9ae9c'),m:std(c),d:std(alt?'#3a3440':'#22232b'),hair:std(any(['#16110d','#3a2416','#5a3a24','#2a1a10'])),red:std('#b3142c'),blade:std('#dfe6ee',{metalness:.55,roughness:.25}),metal:std('#a8946a',{metalness:.5,roughness:.35}),glow:glowM('#7fd8ff',2.4)}}

/* ================= ESPADAS (cabo na origem, lâmina em +Y, fio em +Z) ================= */
const BLADES={curva:{n:'Curva',L:.72,w:.031,s:.024,k:1},fina:{n:'Reta fina',L:.88,w:.015,s:0,k:0},rapieira:{n:'Rapieira',L:1,w:.022,s:0,k:0},longa:{n:'Longa',L:.95,w:.045,s:0,k:0},elisiana:{n:'Elisiana',L:.8,w:.034,s:.017,k:1}};
const GUARDS={tsuba:'Tsuba',copo:'Copo',aneis:'Anéis',cruz:'Cruz',cesto:'Cesto'};
const GRIPS={curta:['Curta',.13],media:['Mão e meia',.2],longa:['Longa',.28]};
const POMS={kashira:'Kashira',pera:'Pera',disco:'Disco'};
const CORES={aco:'Aço',elisita:'Elisita'};
const PRESET={shiokaze:{b:'curva',g:'tsuba',h:'longa',p:'kashira',c:'aco'},salle:{b:'fina',g:'copo',h:'curta',p:'pera',c:'aco'},destreza:{b:'rapieira',g:'aneis',h:'curta',p:'pera',c:'aco'},montante:{b:'longa',g:'cruz',h:'longa',p:'disco',c:'aco'},kazekiri:{b:'elisiana',g:'cesto',h:'media',p:'pera',c:'elisita'}};
const GY=.06;
const off=(B,x)=>-B.s*(x/B.L)*(x/B.L);
function bladeGeo(B){const L=B.L,n=22,wd=x=>B.w*(1-(B.k?.2:.5)*x/L),sh=new THREE.Shape(),tl=B.k?L*.075:L*.13;
 sh.moveTo(0,off(B,0)-wd(0)/2);for(let i=1;i<=n;i++){const x=i/n*(L-tl);sh.lineTo(x,off(B,x)-wd(x)/2)}
 if(B.k){sh.lineTo(L,off(B,L)-wd(L)*.4);sh.quadraticCurveTo(L-tl*.15,off(B,L)+wd(L)*.6,L-tl,off(B,L-tl)+wd(L-tl)/2)}else sh.lineTo(L,off(B,L));
 for(let i=n;i>=0;i--){const x=i/n*(L-tl);sh.lineTo(x,off(B,x)+wd(x)/2)}
 const g=new THREE.ExtrudeGeometry(sh,{depth:.006,bevelEnabled:true,bevelThickness:.0022,bevelSize:.0028,bevelSegments:1,curveSegments:6});
 g.translate(0,0,-.003);g.rotateZ(PI/2);g.rotateY(PI/2);g.translate(0,GY+.008,0);g.computeVertexNormals();return g}
function buildSword(pr,M,o={}){const g=new THREE.Group(),B=BLADES[pr.b],gl=GRIPS[pr.h][1],P={};
 const part=n=>{const x=new THREE.Group();x.userData.part=n;g.add(x);P[n]=x;return x};
 const add=(par,geo,mat,p,ol=true)=>{const m=new THREE.Mesh(geo,mat);if(p)m.position.set(...p);par.add(m);if(o.ink&&ol)m.add(new THREE.Mesh(geo,OUTM));if(!o.ink){m.castShadow=!!o.shadow}return m};
 const tb=(par,pts,r,mat)=>{const geo=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(...p))),24,r,6);return add(par,geo,mat)};
 const bl=part('lamina');add(bl,G('bl'+pr.b,()=>bladeGeo(B)),M.blade);
 if(pr.c==='elisita')[.0042,-.0042].forEach(x=>{const pts=[];for(let i=0;i<=12;i++){const s=.05+i/12*(B.L-.16);pts.push([x,GY+.008+s,off(B,s)])}tb(bl,pts,.0024,M.glow).children.forEach(c=>c.visible=false)});
 const gd=part('guarda'),mt=M.metal;
 if(pr.g==='tsuba'){add(gd,G('tsu',()=>new THREE.CylinderGeometry(.042,.042,.009,24).scale(.8,1,1)),mt,[0,GY,0]);add(gd,G('hab',()=>new THREE.BoxGeometry(.011,.03,.036)),mt,[0,GY+.02,0],false)}
 else if(pr.g==='copo'){add(gd,G('copo',()=>new THREE.SphereGeometry(.07,22,10,0,TAU,0,1.05)),mt,[0,GY-.056,0])}
 else if(pr.g==='aneis'){add(gd,G('quil',()=>new THREE.CylinderGeometry(.005,.005,.26,8).rotateX(PI/2)),mt,[0,GY,0]);[.13,-.13].forEach(z=>add(gd,G('qk',()=>new THREE.SphereGeometry(.011,8,6)),mt,[0,GY,z]));
  [.017,-.017].forEach(x=>{const r=add(gd,G('ring',()=>new THREE.TorusGeometry(.024,.004,6,18).rotateY(PI/2)),mt,[x,GY+.03,0])});tb(gd,[[0,GY,.12],[0,GY-.03,.09],[0,GY-gl*.55,.065],[0,GY-gl+.004,.016]],.0045,mt);tb(gd,[[0,GY,.12],[.04,GY-.025,.07],[.035,GY-gl*.5,.04]],.0035,mt)}
 else if(pr.g==='cruz'){add(gd,G('cruz',()=>new THREE.BoxGeometry(.016,.016,.27)),mt,[0,GY+.004,0]);[.137,-.137].forEach(z=>add(gd,G('ck',()=>new THREE.SphereGeometry(.014,8,6)),mt,[0,GY+.004,z]))}
 else{add(gd,G('cplate',()=>new THREE.CylinderGeometry(.044,.044,.006,20)),mt,[0,GY,0]);for(let k=0;k<6;k++){const a=(-100+k*40)*D2R,s=Math.sin(a),c=Math.cos(a);tb(gd,[[s*.044,GY,c*.044],[s*.078,GY-gl*.4,c*.078+.02],[s*.03,GY-gl+.01,c*.03+.012]],.0035,mt)}}
 const gp=part('cabo');add(gp,G('grip'+pr.h,()=>new THREE.CylinderGeometry(.0158,.017,gl,12)),M.d,[0,GY-gl/2,0]);
 if(pr.g==='tsuba')for(let y=GY-.02;y>GY-gl+.01;y-=.036)add(gp,G('ito',()=>new THREE.TorusGeometry(.0172,.0035,5,12).rotateX(PI/2)),M.w,[0,y,0],false);
 const pm=part('pomo'),py=GY-gl;
 if(pr.p==='kashira')add(pm,G('kas',()=>new THREE.CylinderGeometry(.0185,.016,.02,12)),mt,[0,py-.007,0]);
 else if(pr.p==='pera')add(pm,G('pera',()=>new THREE.SphereGeometry(.023,12,10).scale(1,1.3,1)),mt,[0,py-.022,0]);
 else add(pm,G('disco',()=>new THREE.CylinderGeometry(.032,.032,.022,20).rotateZ(PI/2)),mt,[0,py-.028,0]);
 g.userData={P,L:B.L,gl,pr};return g}
/* a bainha (saya) fica no quadril esquerdo, inclinada para trás */
const SAYA_M=V(.07,-.01,-.2),SAYA_D=V(-.86,-.42,.06).normalize(),SAYA_E=V(.42,-.86,0).normalize().negate(),SAYA_Q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),SAYA_D);

/* ================= FIGURA ARTICULADA ================= */
function limbGeo(L,r0,r1,bul=.12,seg=12){const p=[];for(let i=0;i<=4;i++){const a=-PI/2+i/4*PI/2;p.push(new THREE.Vector2(Math.max(.001,Math.cos(a)*r0),Math.sin(a)*r0))}
 for(let i=1;i<8;i++){const t=i/8;p.push(new THREE.Vector2(lerp(r0,r1,t)*(1+bul*Math.sin(t*PI)),t*L))}
 for(let i=0;i<=4;i++){const a=i/4*PI/2;p.push(new THREE.Vector2(Math.max(.001,Math.cos(a)*r1),L+Math.sin(a)*r1))}return new THREE.LatheGeometry(p,seg)}
const LOOK={shiokaze:{top:'w',fore:'skin',bot:'d',hak:1,obi:1,hair:'wild',band:1,foot:'w'},
 salle:{top:'w',fore:'w',bot:'w',shin:'w',foot:'d',hair:'neat',mous:1,fist:'l'},
 destreza:{top:'d',fore:'d',bot:'m',shin:'d',foot:'d',hair:'neat',hat:1,ruff:1,cape:1,beard:1},
 montante:{top:'l',fore:'d',bot:'m',shin:'d',foot:'d',hair:'short',beard:1,quilt:1},
 kazekiri:{top:'d',fore:'d',bot:'l',shin:'l',foot:'w',hair:'spiky',scarf:1},
 rival:{top:'m',fore:'m',bot:'d',shin:'d',foot:'d',hair:'short'}};
const newJ=()=>{const o={qP:new THREE.Quaternion(),qC:new THREE.Quaternion(),qH:new THREE.Quaternion()};'pel base neck head sR sL eR eL hR hL hipR hipL kR kL aR aL tR tL D E S H'.split(' ').forEach(k=>o[k]=V(0,0,0));return o};
function makeRig(look,M,ink,pr){const lk=LOOK[look]||LOOK.rival,g=new THREE.Group(),R={g,lk,pr,ch:[],J:newJ(),J2:newJ(),P:{},P2:{},L:BLADES[pr.b].L,goff:{curta:.1,media:.105,longa:.17}[pr.h]};
 const add=(par,geo,mk,ol=true,sh=false)=>{const m=new THREE.Mesh(geo,typeof mk==='string'?M[mk]:mk);par.add(m);if(ink&&ol)m.add(new THREE.Mesh(geo,OUTM));if(!ink)m.castShadow=sh;return m};
 const nd=()=>{const o=new THREE.Group();g.add(o);return o};
 R.pel=nd();add(R.pel,G('pel',()=>new THREE.SphereGeometry(.15,16,12).scale(.74,.8,1.12)),lk.hak?'d':lk.bot,true,true);
 if(lk.hak)add(R.pel,G('hak',()=>new THREE.CylinderGeometry(.16,.25,.46,18).translate(0,-.2,0).scale(.85,1,1)),'d');
 if(lk.obi){const o=add(R.pel,G('obi',()=>new THREE.TorusGeometry(.135,.03,8,26).rotateX(PI/2).scale(.8,1,1.04)),'red');o.position.y=.08}
 R.tor=nd();add(R.tor,G('tor'+(lk.quilt?1:0),()=>new THREE.LatheGeometry([[.001,-.03],[.118,0],[.12,.1],[.13,.2],[.152,.3],[.163,.37],[.15,.43],[.08,.47],[.001,.49]].map(a=>new THREE.Vector2(a[0],a[1])),18).scale(lk.quilt?.82:.7,1,lk.quilt?1.08:1)),lk.top,true,true);
 if(lk.hak){const c=add(R.tor,G('eri',()=>new THREE.TorusGeometry(.085,.016,6,20).rotateX(PI/2).scale(.95,1,1)),'d');c.position.set(.02,.43,0);c.rotation.z=-.35}
 if(lk.quilt)for(let y=.08;y<.42;y+=.07){const q=add(R.tor,G('qlt',()=>new THREE.TorusGeometry(.142,.006,4,24).rotateX(PI/2).scale(.82,1,1.08)),'d',false);q.position.y=y;q.scale.setScalar(1+(y>.25?(y-.25)*.5:0))}
 if(lk.ruff){const o=add(R.tor,G('ruff',()=>new THREE.TorusGeometry(.075,.032,8,22).rotateX(PI/2)),'w');o.position.y=.47}
 if(lk.cape){const o=add(R.tor,G('cape',()=>new THREE.CylinderGeometry(.16,.24,.52,14,1,false,PI*.15,PI*.95).translate(0,-.26,0).scale(.8,1,1)),'d');o.position.set(-.01,.46,-.04);o.rotation.y=PI*.5}
 R.neck=nd();add(R.neck,G('neck',()=>limbGeo(.09,.046,.044,0,10)),'skin');
 R.head=nd();const h=R.head;
 add(h,G('skull',()=>new THREE.SphereGeometry(.104,20,14).scale(1.04,1.12,.9)),'skin');
 add(h,G('jaw',()=>new THREE.SphereGeometry(.07,14,10).scale(1.08,.86,.95)),'skin').position.set(.032,-.068,0);
 add(h,G('nose',()=>new THREE.ConeGeometry(.012,.04,6).rotateZ(-PI/2)),'skin').position.set(.112,-.012,0);
 [.038,-.038].forEach(z=>{add(h,G('eye',()=>new THREE.BoxGeometry(.008,.01,.03)),'hair',false).position.set(.099,.016,z);const b=add(h,G('brow',()=>new THREE.BoxGeometry(.01,.008,.042)),'hair',false);b.position.set(.1,.042,z);b.rotation.x=z>0?-.18:.18;
  add(h,G('ear',()=>new THREE.SphereGeometry(.022,8,8).scale(.55,1.2,.45)),'skin').position.set(-.006,-.006,z>0?.094:-.094)});
 add(h,G('mouth',()=>new THREE.BoxGeometry(.006,.004,.032)),'hair',false).position.set(.1,-.066,0);
 const cap=add(h,G('cap'+lk.hair,()=>new THREE.SphereGeometry(.114,20,12,0,TAU,0,PI*.5).scale(1.05,1.12,.95)),'hair');cap.position.set(-.012,.016,0);cap.rotation.z=.55;
 const spikes=(n,f)=>{for(let i=0;i<n;i++){const [p,dr,L,r]=f(i);const c=add(h,G('spk'+L+r,()=>new THREE.ConeGeometry(r,L,6).translate(0,L/2,0)),'hair');c.position.copy(p);c.quaternion.setFromUnitVectors(V(0,1,0),dr.normalize())}};
 if(lk.hair==='wild')spikes(9,i=>{const a=(-70+i*17.5)*D2R,e=(i%3-1)*.35;const p=V(-Math.cos(a)*.07,.03+e*.06,Math.sin(a)*.08);return[p,V(-1,-.9-e,Math.sin(a)*.6),.2+(i%2)*.06,.034]});
 if(lk.hair==='spiky')spikes(8,i=>{const a=(i/8)*TAU;const p=V(Math.cos(a)*.05-.02,.08,Math.sin(a)*.06);return[p,V(Math.cos(a)*.5-.7,1,Math.sin(a)*.6),.12,.03]});
 if(lk.mous)add(h,G('mous',()=>new THREE.BoxGeometry(.012,.01,.07)),'hair').position.set(.112,-.042,0);
 if(lk.beard)add(h,G('beard',()=>new THREE.SphereGeometry(.07,12,10).scale(.85,.9,1.08)),'hair').position.set(.04,-.088,0);
 if(lk.band){const b=add(h,G('band',()=>new THREE.TorusGeometry(.109,.012,6,24).rotateX(PI/2).scale(1.04,1,.92)),'red');b.position.y=.035;b.rotation.z=.22}
 if(lk.hat){const b=add(h,G('brim',()=>new THREE.CylinderGeometry(.22,.22,.012,26)),'d');b.position.set(-.01,.1,0);b.rotation.z=.14;const c=add(h,G('crown',()=>new THREE.CylinderGeometry(.085,.1,.12,16)),'d');c.position.set(-.02,.16,0);c.rotation.z=.14}
 for(const s of ['R','L']){R['ua'+s]=nd();add(R['ua'+s],G('ua'+(lk.hak?1:0),()=>lk.hak?limbGeo(.29,.062,.05,0):limbGeo(.29,.052,.042)),lk.top,true,true);
  if(lk.hak)add(R['ua'+s],G('slv',()=>new THREE.CylinderGeometry(.068,.125,.25,14).translate(0,.2,0)),'w');
  R['fa'+s]=nd();add(R['fa'+s],G('fa',()=>limbGeo(.26,.04,.031,.15)),lk.fore||lk.top);
  R['fi'+s]=nd();add(R['fi'+s],G('fist',()=>new THREE.SphereGeometry(.043,12,10).scale(.85,1.15,1)),lk.fist||'skin');
  R['th'+s]=nd();add(R['th'+s],G('th'+(lk.hak?1:0),()=>lk.hak?limbGeo(.44,.1,.13,0):limbGeo(.44,.085,.058,.15)),lk.hak?'d':lk.bot,true,true);
  R['sh'+s]=nd();add(R['sh'+s],G('sh'+(lk.hak?1:0),()=>lk.hak?limbGeo(.43,.13,.165,0):limbGeo(.43,.056,.042,.2)),lk.hak?'d':(lk.shin||lk.bot),true,true);
  R['ft'+s]=nd();add(R['ft'+s],G('ft',()=>limbGeo(.17,.042,.034,0,8)),lk.foot||'d')}
 R.sw=buildSword(pr,M,{ink,shadow:!ink});g.add(R.sw);
 if(BLADES[pr.b].k){const sl=BLADES[pr.b].L+.05;R.saya=add(R.pel,G('saya'+pr.b,()=>new THREE.CylinderGeometry(.018,.0145,sl,12).translate(0,sl/2,0).scale(.62,1,1)),'d');R.saya.position.copy(SAYA_M);R.saya.quaternion.copy(SAYA_Q)}
 const chain=(par,at,n,len,r,mk,gv,bk,k)=>{const c={par,at,n,len,gv,bk,k,segs:[]};const geo=G('ch'+len+r,()=>limbGeo(len,r,r*.85,0,6));for(let i=0;i<n;i++)c.segs.push(add(g,geo,mk));R.ch.push(c)};
 if(lk.band){chain('head',V(-.105,.03,.02),4,.07,.012,'red',.5,1,.12);chain('head',V(-.105,.03,-.02),4,.075,.011,'red',.6,.9,.14)}
 if(lk.hair==='wild')chain('head',V(-.1,.0,0),4,.07,.035,'hair',1,.35,.06);
 if(lk.scarf){chain('tor',V(-.06,.46,.03),6,.09,.022,'red',.45,1,.16)}
 return R}
const UP=V(0,1,0);
function aim(o,A,B,side){T5.subVectors(B,A).normalize();T6.copy(side).addScaledVector(T5,-side.dot(T5));if(T6.lengthSq()<1e-6)T6.set(1,0,0).addScaledVector(T5,-T5.x);T6.normalize();T7.crossVectors(T6,T5);MT.makeBasis(T6,T5,T7);o.position.copy(A);o.quaternion.setFromRotationMatrix(MT)}
const I1=V(0,0,0),I2=V(0,0,0);
function ik(A,T,a,b,pole,mid,end){I1.subVectors(T,A);const L=I1.length()||1e-4;const Lc=clamp(L,Math.abs(a-b)+.01,a+b-.003);I1.multiplyScalar(1/L);end.copy(A).addScaledVector(I1,Lc);
 const x=(a*a-b*b+Lc*Lc)/(2*Lc),hh=Math.sqrt(Math.max(0,a*a-x*x));I2.subVectors(pole,A);I2.addScaledVector(I1,-I2.dot(I1));if(I2.lengthSq()<1e-8)I2.set(0,-1,0);I2.normalize();mid.copy(A).addScaledVector(I1,x).addScaledVector(I2,hh)}
function lhPos(R,m,P,J,o){
 if(Array.isArray(m))return o.set(m[0]+P.r[0],m[1],m[2]+P.r[2]);
 if(m==='grip')return o.copy(J.S).addScaledVector(J.D,-R.goff);
 if(m==='blade')return o.copy(J.H).addScaledVector(J.D,.14);
 if(m==='half')return o.copy(J.H).addScaledVector(J.D,.32);
 if(m==='saya'&&R.saya)return o.copy(SAYA_M).applyQuaternion(J.qP).add(J.pel).add(T7.copy(SAYA_D).applyQuaternion(J.qP).multiplyScalar(.05));
 if(m==='up')return o.set(-.2,.62,-.3).applyQuaternion(J.qC).add(J.base);
 if(m==='chest')return o.set(.22,.28,-.02).applyQuaternion(J.qC).add(J.base);
 if(m==='back')return o.set(-.17,.06,-.06).applyQuaternion(J.qP).add(J.pel);
 return o.set(.04,.02,-.22).applyQuaternion(J.qP).add(J.pel)}
function solve(R,P,J){
 J.qP.setFromEuler(EU.set(P.rl*D2R,P.y*D2R,-P.l*D2R,'YZX'));QT.setFromEuler(EU.set(0,P.tw*D2R,-P.cl*D2R,'YZX'));J.qC.copy(J.qP).multiply(QT);
 J.pel.fromArray(P.r);J.base.set(0,.06,0).applyQuaternion(J.qP).add(J.pel);J.neck.set(0,.45,0).applyQuaternion(J.qC).add(J.base);
 J.sR.set(-.01,.405,.175).applyQuaternion(J.qC).add(J.base);J.sL.set(-.01,.405,-.175).applyQuaternion(J.qC).add(J.base);
 J.hipR.set(0,-.06,.095).applyQuaternion(J.qP).add(J.pel);J.hipL.set(0,-.06,-.095).applyQuaternion(J.qP).add(J.pel);
 J.head.set(.02,.17,0).applyQuaternion(J.qC).add(J.neck);
 T2.set(1,0,0).applyQuaternion(J.qC);T1.fromArray(P.lk).sub(J.head).normalize();const dd=T1.dot(T2);T1.lerp(T2,dd<.25?clamp((.25-dd)/.7,0,1)*.9+.1:.18).normalize();
 T3.set(0,1,0).applyQuaternion(J.qC);T3.addScaledVector(T1,-T3.dot(T1)).normalize();T4.crossVectors(T1,T3);MT.makeBasis(T1,T3,T4);J.qH.setFromRotationMatrix(MT);
 dirA(P.d[0],P.d[1],J.D);J.H.set(P.h[0]+P.r[0],P.h[1],P.h[2]+P.r[2]);J.S.copy(J.H).addScaledVector(J.D,-(P.so||0));
 T1.set(-.25,-.55,.45).applyQuaternion(J.qC).add(J.sR);ik(J.sR,J.H,.29,.33,T1,J.eR,J.hR);
 lhPos(R,P.lhA,P,J,T2);lhPos(R,P.lhB,P,J,T3);T2.lerp(T3,P.u);T1.set(-.25,-.55,-.45).applyQuaternion(J.qC).add(J.sL);ik(J.sL,T2,.29,.33,T1,J.eL,J.hL);
 for(const s of ['R','L']){const f=s==='R'?P.fr:P.fl,lift=f[3]||0;T1.set(f[0],.075+lift,f[1]);T2.set(Math.cos(f[2]*D2R),0,Math.sin(f[2]*D2R));
  J['t'+s].copy(T1).addScaledVector(T2,.15);J['t'+s].y=lift>.12?T1.y-.05:.03;T3.copy(T1).addScaledVector(T2,.6);T3.y+=.5;T3.z+=s==='R'?.08:-.08;ik(J['hip'+s],T1,.44,.43,T3,J['k'+s],J['a'+s])}}
function edgeOf(R,J,J2,dt,P){T1.copy(J.S).addScaledVector(J.D,R.L*.8);T2.copy(J2.S).addScaledVector(J2.D,R.L*.8);T1.sub(T2).multiplyScalar(1/dt);T1.addScaledVector(J.D,-T1.dot(J.D));const sp=T1.length();
 T3.set(1,-.25,0).applyQuaternion(J.qP);T3.addScaledVector(J.D,-T3.dot(J.D));if(T3.lengthSq()<.01){T3.set(0,-1,0).addScaledVector(J.D,J.D.y)}T3.normalize();
 const w=clamp((sp-1.2)/3,0,1);if(w>0)T3.lerp(T1.normalize(),w);if(T3.lengthSq()<1e-5)T3.set(0,0,1);J.E.copy(T3.normalize());}
function place(R,J,P){
 R.pel.position.copy(J.pel);R.pel.quaternion.copy(J.qP);R.tor.position.copy(J.base);R.tor.quaternion.copy(J.qC);
 T4.set(1,0,0).applyQuaternion(J.qC);aim(R.neck,J.neck,J.head,T4);R.head.position.copy(J.head);R.head.quaternion.copy(J.qH);
 for(const s of ['R','L']){aim(R['ua'+s],J['s'+s],J['e'+s],T4);aim(R['fa'+s],J['e'+s],J['h'+s],T4);R['fi'+s].position.copy(J['h'+s]);R['fi'+s].quaternion.copy(R['fa'+s].quaternion);
  aim(R['th'+s],J['hip'+s],J['k'+s],T4);aim(R['sh'+s],J['k'+s],J['a'+s],T4);aim(R['ft'+s],J['a'+s],J['t'+s],UP)}
 const sw=R.sw;
 if(P.sw==='saya'&&R.saya){T1.copy(SAYA_D).applyQuaternion(J.qP);T2.copy(SAYA_E).applyQuaternion(J.qP);T2.addScaledVector(T1,-T2.dot(T1)).normalize();sw.position.copy(SAYA_M).applyQuaternion(J.qP).add(J.pel).addScaledVector(T1,-GY)}
 else if(P.sw==='floor'){T1.set(.95,0,.3).normalize();T2.set(0,1,0);sw.position.set(J.pel.x+.25,.025,J.pel.z+.45)}
 else{T1.copy(J.D);T2.copy(J.E);sw.position.copy(J.S)}
 T3.crossVectors(T1,T2);MT.makeBasis(T3,T1,T2);sw.quaternion.setFromRotationMatrix(MT)}
function chains(R,J,J2,dt,t){R.ch.forEach(c=>{const q=c.par==='head'?J.qH:J.qC,o=c.par==='head'?J.head:J.base,q2=c.par==='head'?J2.qH:J2.qC,o2=c.par==='head'?J2.head:J2.base;
 T1.copy(c.at).applyQuaternion(q).add(o);T2.copy(c.at).applyQuaternion(q2).add(o2);T2.sub(T1).multiplyScalar(-1/dt);// velocidade
 T3.set(-1,0,0).applyQuaternion(q);T3.y=0;T3.normalize();let p=T1.clone();
 for(let i=0;i<c.n;i++){T4.set(0,-c.gv,0).addScaledVector(T3,c.bk*(1-i*.08)).addScaledVector(T2,-c.k*(1+i*.4));T4.x+=Math.sin(t*9+i*1.3)*.08;T4.z+=Math.cos(t*7+i)*.08;T4.normalize();
  const q2p=p.clone().addScaledVector(T4,c.len);aim(c.segs[i],p,q2p,T3);p=q2p}})}

/* ================= CHAVES DE ANIMAÇÃO ================= */
const NUMF=['r','y','l','rl','tw','cl','fl','fr','h','d','lk','so'];
const DEF={r:[0,.95,0],y:0,l:0,rl:0,tw:0,cl:0,fl:[-.22,-.12,-20,0],fr:[.22,.1,5,0],h:[.3,1.0,.2],d:[0,-60],lk:[2.1,1.55,0],so:0,lh:'hip',sw:'hand'};
function sayaHilt(k){EU.set(k.rl*D2R,k.y*D2R,-k.l*D2R,'YZX');QT.setFromEuler(EU);T1.copy(SAYA_D).applyQuaternion(QT);T2.copy(SAYA_M).applyQuaternion(QT).addScaledVector(T1,-GY);
 k.h=[T2.x,T2.y+k.r[1],T2.z];let az=Math.atan2(T1.z,T1.x)/D2R;az=((az%360)+360)%360;k.d=[az,Math.asin(clamp(T1.y,-1,1))/D2R]}
function prep(keys){let prev=Object.assign({},DEF);const K=keys.map(([t,o])=>{const k=Object.assign({},prev,o,{t});['fl','fr'].forEach(f=>{if(k[f].length<4)k[f]=k[f].concat([0])});
 k.hs=o.h==='saya'||(o.h===undefined&&!!prev.hs);if(k.hs)sayaHilt(k);
 k.ease=o.ease;k.st=o.st;k.hit=o.hit;prev=Object.assign({},k);delete prev.ease;delete prev.st;delete prev.hit;return k});K.dur=K[K.length-1].t;return K}
const sm=u=>u*u*(3-2*u);
function evalK(K,t,out){let i=0;const n=K.length;if(n===1){i=0}else{while(i<n-2&&t>=K[i+1].t)i++}const a=K[i],b=K[Math.min(i+1,n-1)];
 let u=b.t>a.t?clamp((t-a.t)/(b.t-a.t),0,1):1;const e=b.ease;u=e==='snap'?1-Math.pow(1-u,3.2):e==='wind'?u*u:e==='lin'?u:sm(u);
 for(const f of NUMF){const A=a[f],B=b[f];if(Array.isArray(A)){const o=out[f]||(out[f]=[]);for(let j=0;j<A.length;j++)o[j]=A[j]+(B[j]-A[j])*u}else out[f]=A+(B-A)*u}
 out.lhA=a.lh;out.lhB=b.lh;out.u=u;out.sw=u>=1?b.sw:a.sw;return out}
function stepAt(K,t){let s=0;K.forEach(k=>{if(k.st!=null&&t>=k.t)s=k.st});return s}
function poseRig(R,K,t){const dt=.03;evalK(K,t,R.P);evalK(K,Math.max(0,t-dt),R.P2);solve(R,R.P,R.J);solve(R,R.P2,R.J2);edgeOf(R,R.J,R.J2,dt,R.P);place(R,R.J,R.P);chains(R,R.J,R.J2,dt,t)}
/* ponto de impacto de uma chave */
function hitPoint(R,K,k,o){evalK(K,k.t,R.P);solve(R,R.P,R.J);const L=R.L;if(k.hit==='hilt')return o.copy(R.J.S);if(k.hit==='gnd'){o.copy(R.J.S).addScaledVector(R.J.D,GY+L*.9);o.y=0;return o}return o.copy(R.J.S).addScaledVector(R.J.D,GY+L*(k.hit==='mid'?.5:.93))}

/* ---------- posturas base ---------- */
const IAI={r:[0,.86,0],y:0,l:12,tw:-12,cl:4,fl:[-.36,-.12,-25],fr:[.3,.1,0],h:'saya',lh:'saya',sw:'saya'};
const CHU={r:[0,.9,0],y:0,l:5,tw:0,cl:0,fl:[-.32,-.1,-15],fr:[.28,.1,0],h:[.36,1.08,.04],d:[0,24],lh:'grip',sw:'hand'};
const HAS={r:[0,.9,0],y:0,l:3,tw:-15,cl:0,fl:[-.32,-.1,-20],fr:[.26,.1,0],h:[.1,1.36,.16],d:[175,78],lh:'grip',sw:'hand'};
const JO={r:[0,.9,0],y:0,l:4,tw:0,cl:0,fl:[-.32,-.1,-15],fr:[.28,.1,0],h:[.05,1.62,.1],d:[180,35],lh:'grip',sw:'hand'};
const GARDE={r:[0,.88,0],y:55,l:2,tw:12,cl:0,fl:[-.4,-.02,-85],fr:[.3,.02,0],h:[.5,1.1,.1],d:[0,8],lh:'up',sw:'hand'};
const RECTO={r:[0,.95,0],y:25,l:0,tw:8,cl:0,fl:[-.16,-.12,-35],fr:[.2,.06,0],h:[.66,1.4,.14],d:[0,4],lh:'hip',sw:'hand'};
const TAG={r:[0,.9,0],y:20,l:0,tw:-25,cl:0,fl:[-.32,-.14,-30],fr:[.3,.12,8],h:[.02,1.55,.22],d:[195,45],lh:'grip',sw:'hand'};
const OCHS={r:[0,.9,0],y:15,l:2,tw:8,cl:0,fl:[-.32,-.12,-25],fr:[.3,.1,5],h:[.2,1.58,.2],d:[-6,-10],lh:'grip',sw:'hand'};
const ALBER={r:[0,.88,0],y:10,l:4,tw:0,cl:0,fl:[-.32,-.12,-25],fr:[.3,.1,5],h:[.36,.96,.06],d:[0,-38],lh:'grip',sw:'hand'};
const LIVRE={r:[0,.9,0],y:15,l:4,tw:0,cl:0,fl:[-.3,-.12,-20],fr:[.28,.1,5],h:[.34,.98,.2],d:[25,-30],lh:'hip',sw:'hand'};
const STAND={r:[0,.97,0],y:0,l:0,tw:0,cl:0,fl:[-.04,-.12,-8],fr:[.04,.12,8],h:[.1,.98,.24],d:[15,-80],lh:'hip',sw:'hand'};
const X=(...a)=>Object.assign({},...a);
/* giro programático: yaw de a até b, pélvis de p0 até p1 */
function spin(t0,t1,n,y0,y1,p0,p1,o={}){const ks=[];for(let k=1;k<=n;k++){const u=k/n,ps=y0+(y1-y0)*u,px=lerp(p0[0],p1[0],u),pz=lerp(p0[1],p1[1],u),c=Math.cos(ps*D2R),s=Math.sin(ps*D2R);
 const ft=(x,z,a)=>[px+x*c+z*s,pz-x*s+z*c,a-ps];const az=90-ps+(o.bo||-20),ah=90-ps+(o.ho||10);
 ks.push([lerp(t0,t1,u),{ease:'lin',y:ps,r:[px,o.py||.86,pz],fr:ft(.22,.12,5),fl:ft(-.3,-.14,-20),h:[Math.cos(ah*D2R)*.45,o.hy||1.12,Math.sin(ah*D2R)*.45],d:[az,o.el||4],tw:-10,l:8}])}return ks}

/* técnicas: hero (frente +X) e rival (a 2,1 m, de frente) */
const RJO=X(JO,{lh:'grip'}),RG=X(GARDE),RCH=X(CHU),RRE=X(RECTO,{lh:'hip'}),ROX=X(OCHS);
const fall=(t,o={})=>[t,X({ease:'snap',l:-14,cl:-10,r:[-.12,.88,0],h:[.1,1.25,.32],d:[60,30],lk:[0,1.2,0]},o)];
const kneel=t=>[t,{r:[-.1,.58,0],l:28,cl:22,fl:[-.42,-.12,-15],fr:[.28,.1,0],h:[.3,.62,.3],d:[40,-55],lk:[0,.4,0]}];
const TECH={
 ichigeki:{rw:'montante',hero:[[0,X(IAI,{st:0})],[.7,{}],[.82,{r:[-.03,.83,0],l:16,tw:-18,sw:'hand',h:'saya'}],[.95,{st:1,ease:'snap',r:[.36,.83,.02],fr:[.74,.1,0],fl:[-.26,-.1,-20],l:6,tw:38,cl:-4,h:[.42,1.42,.4],d:[400,36],lh:'saya',hit:'tip'}],[1.05,{h:[.38,1.48,.42],d:[410,44]}],[1.3,{st:2}],[2,{}],[2.3,{ease:'snap',h:[.42,1.08,.36],d:[380,-28],tw:20}],[2.6,{}],[3.2,{h:'saya',sw:'saya',lh:'saya',tw:0,l:8}],[3.7,{}]],
  rival:[[0,X(RJO,{h:[.05,1.62,.1]})],[.55,{}],[.92,{r:[.32,.86,0],fr:[.62,.1,0],fl:[-.2,-.1,-15],h:[.2,1.68,.08],d:[160,70],l:-4}],fall(1.08),[1.6,{}],kneel(2.1),[3.7,{}]],cam:'duo'},
 hikishio:{rw:'salle',hero:[[0,X(CHU,{h:[.33,.98,.05],d:[0,-12],st:0})],[.62,{}],[.66,{st:1}],[.95,{r:[-.36,.88,0],fl:[-.72,-.12,-20],fr:[-.06,.08,0],l:-6,h:[.05,1.6,.12],d:[175,45]}],[.97,{st:2}],[1.16,{ease:'snap',r:[-.26,.84,0],l:14,h:[.45,1.15,.04],d:[0,-8],hit:'mid'}],[2.2,{}]],
  rival:[[0,RG],[.6,{}],[.98,{ease:'snap',r:[.5,.78,0],fr:[.9,.02,0],l:10,h:[.66,1.2,.02],d:[0,2]}],[1.16,{}],[1.35,{ease:'snap',h:[.3,1.0,.3],d:[40,-45],l:-6,tw:-10}],[2.2,{}]],cam:'duo'},
 uzu:{rw:'montante',hero:[[0,X(HAS,{st:0})],[.5,{}],[.8,{st:1,r:[.5,.86,.3],fr:[.9,.42,30],fl:[.06,-.05,-10],l:10,tw:-25,h:[.05,1.2,.3],d:[200,10]}],...spin(.8,1.3,4,0,-330,[.5,.3],[.7,.35],{bo:-25}).map((k,i)=>(i===0&&(k[1].st=2),i===3&&(k[1].hit='tip'),k)),[2,{}],[2.3,{ease:'snap',d:[330,-30],h:[.4,1.05,.3]}],[2.7,{}],[3.3,{h:'saya',sw:'saya',lh:'saya',y:-360,tw:0}],[3.7,{}]],
  rival:[[0,RJO],[.6,{}],[1.05,{r:[.35,.86,0],fr:[.65,.1,0],h:[.3,1.5,.1],d:[90,60]}],fall(1.3,{r:[-.2,.86,0]}),[1.8,{}],kneel(2.3),[3.7,{}]],cam:'duo3q'},
 riposte:{rw:'salle',hero:[[0,X(GARDE,{st:0})],[.45,{h:[.46,1.06,-.04],d:[12,2]}],[.88,{st:1}],[1,{ease:'snap',h:[.5,1.16,.2],d:[-16,16],hit:'mid'}],[1.1,{st:2}],[1.3,{ease:'snap',r:[.5,.78,0],fr:[.92,.02,0],l:8,h:[.66,1.2,.04],d:[0,3],hit:'tip'}],[2.2,{}]],
  rival:[[0,RG],[.7,{}],[1,{ease:'snap',r:[.42,.8,0],fr:[.8,.02,0],l:8,h:[.64,1.18,.06],d:[4,2]}],[1.1,{d:[26,-4]}],[1.3,{}],fall(1.45,{r:[.2,.86,0]}),[2.2,{}]],cam:'duo'},
 fleche:{rw:'salle',hero:[[0,X(GARDE,{st:0})],[.35,{r:[.16,.88,0],fr:[.48,.02,0]}],[.55,{fl:[-.22,-.02,-85]}],[.8,{r:[.32,.88,0],fr:[.64,.02,0]}],[.95,{fl:[-.06,-.02,-85],st:1}],[1.15,{h:[.62,1.24,.06],d:[0,4],l:16,r:[.4,.9,0]}],[1.2,{st:2}],[1.42,{ease:'snap',r:[.78,.9,0],l:24,fr:[.98,.02,0,.08],fl:[1.22,.04,-5],h:[.62,1.22,.04],d:[0,0],hit:'tip'}],[2.3,{}]],
  rival:[[0,RG],[1.4,{}],fall(1.55,{r:[.1,.86,0]}),[2.3,{}]],cam:'duo'},
 coule:{rw:'salle',hero:[[0,X(GARDE,{h:[.52,1.12,.04],d:[-2,6],st:0})],[.6,{h:[.54,1.13,.03],d:[-4,5]}],[.9,{st:1}],[1.2,{ease:'lin',r:[.15,.88,0],fr:[.45,.02,0],h:[.6,1.16,0],d:[-2,4]}],[1.24,{st:2}],[1.5,{ease:'snap',r:[.6,.75,0],fr:[1.02,.02,0],l:9,h:[.64,1.22,-.02],d:[0,3],hit:'tip'}],[2.3,{}]],
  rival:[[0,X(RG,{h:[.5,1.12,.06],d:[2,6]})],[1.2,{d:[10,2]}],fall(1.62,{r:[.15,.86,0]}),[2.3,{}]],cam:'duo'},
 compas:{rw:'salle',circle:1,hero:[[0,X(RECTO,{st:0})],[.6,{}],[.7,{st:1}],[1.05,{r:[.12,.95,.5],y:12,fr:[.25,.66,-10],fl:[-.02,.32,-40],h:[.62,1.38,-.08],d:[-14,2]}],[1.15,{st:2}],[1.4,{ease:'snap',r:[.3,.9,.46],l:8,fr:[.48,.62,-12],h:[.7,1.34,-.18],d:[-14,-3],hit:'tip'}],[2.3,{}]],
  rival:[[0,RG],[.72,{}],[1.05,{ease:'snap',r:[.5,.8,0],fr:[.88,.02,0],l:10,h:[.66,1.2,.02],d:[0,2]}],[1.38,{}],fall(1.55,{r:[.3,.86,0]}),[2.3,{}]],cam:'duo3q'},
 atajo:{rw:'destreza',circle:1,hero:[[0,X(RECTO,{st:0})],[.5,{}],[.8,{h:[.66,1.44,.06],d:[-4,2]}],[.85,{st:1}],[1.15,{r:[.12,.95,0],h:[.66,1.36,.02],d:[-3,-6]}],[1.2,{st:2}],[1.5,{ease:'snap',r:[.42,.9,0],fr:[.55,.06,0],fl:[.06,-.12,-35],h:[.7,1.38,0],d:[0,-2],hit:'tip'}],[2.3,{}]],
  rival:[[0,RRE],[.8,{}],[1.15,{h:[.62,1.25,.2],d:[14,-16]}],[1.5,{}],fall(1.65,{r:[.1,.9,0]}),[2.3,{}]],cam:'duo'},
 conclusion:{rw:'destreza',circle:1,hero:[[0,X(RECTO,{st:0})],[.5,{}],[.9,{r:[.7,.92,-.42],y:-5,fr:[1,-.3,-10],fl:[.4,-.55,-40],h:[.5,1.3,.12],d:[-10,-5],lk:[2,1.5,-.1]}],[.95,{st:1}],[1.25,{r:[.95,.9,-.42],fr:[1.2,-.28,-10],lh:[.55,1.15,.32]}],[1.3,{st:2}],[1.6,{ease:'snap',tw:-20,lh:[.35,1.0,.3],h:[.1,1.5,.1],d:[20,0],hit:'mid'}],[2.6,{}]],
  rival:[[0,RRE],[1,{}],[1.25,{h:[.6,1.15,.1],d:[-10,-15]}],[1.6,{ease:'snap',sw:'floor',h:[.25,1.5,.32],lh:[.25,1.5,-.3],l:-8,r:[-.05,.92,0]}],[2.6,{}]],cam:'duo3q'},
 zornhau:{rw:'montante',hero:[[0,X(TAG,{st:0})],[.55,{tw:-35,d:[200,40],h:[-.02,1.58,.24]}],[.62,{st:1}],[.8,{ease:'wind',r:[.2,.87,0],fr:[.55,.12,5],tw:-5,h:[.12,1.75,.15],d:[100,82]}],[.95,{ease:'lin',r:[.38,.84,0],fr:[.78,.12,5],fl:[-.2,-.14,-25],tw:20,l:12,h:[.42,1.4,.08],d:[-5,30]}],[.97,{st:2}],[1.07,{ease:'snap',tw:28,l:18,h:[.42,.95,-.12],d:[-38,-32],hit:'tip'}],[2,{}]],
  rival:[[0,ROX],[.95,{}],[1.07,{ease:'snap',h:[.3,.9,.3],d:[40,-45],l:-10,r:[-.12,.88,0]}],kneel(1.7),[2,{}]],cam:'duo',fx:'crack'},
 mordhau:{rw:'montante',hero:[[0,X(OCHS,{st:0})],[.45,{}],[.75,{h:[.08,1.72,.12],d:[0,-40],so:.45,lh:'blade',tw:-15}],[.85,{st:1}],[1.08,{ease:'snap',r:[.4,.84,0],fr:[.78,.1,5],l:16,tw:18,h:[.45,1.28,.05],d:[0,-150],hit:'hilt'}],[1.12,{st:2}],[2.1,{}]],
  rival:[[0,ROX],[1.05,{}],fall(1.2,{r:[-.18,.88,0],cl:-16}),kneel(1.8),[2.1,{}]],cam:'duo'},
 halbschwert:{rw:'montante',hero:[[0,X(OCHS,{st:0})],[.5,{}],[.8,{h:[.42,1.32,.06],d:[4,10]}],[.85,{st:1}],[1.1,{h:[.2,1.2,.16],d:[2,6],lh:'half'}],[1.15,{st:2}],[1.38,{ease:'snap',r:[.45,.82,0],fr:[.85,.1,5],l:14,h:[.35,1.22,.14],d:[0,2],lh:'half',hit:'tip'}],[2.2,{}]],
  rival:[[0,ROX],[.8,{h:[.25,1.45,.12],d:[-14,4]}],[1.38,{}],fall(1.52),[2.2,{}]],cam:'duo'},
 kawatta:{rw:'shiokaze',hero:[[0,X(IAI,{st:0})],[.5,{r:[-.02,.84,0],l:15,sw:'hand',h:'saya'}],[.55,{st:1}],[.8,{ease:'snap',r:[.22,.86,0],fr:[.55,.1,0],l:8,tw:20,h:[.52,1.42,.08],d:[360,8],lh:'hip'}],[.95,{}],[.98,{st:2}],[1.12,{ease:'wind',tw:-20,h:[.06,1.62,.22],d:[195,48],lh:'grip',l:2}],[1.22,{ease:'lin',r:[.34,.84,0],fr:[.7,.1,0],h:[.2,1.72,.15],d:[100,82],tw:0}],[1.33,{ease:'snap',r:[.48,.82,0],fr:[.86,.1,0],fl:[-.14,-.12,-20],tw:25,l:16,h:[.44,.96,-.1],d:[-38,-32],hit:'tip'}],[2.2,{}]],
  rival:[[0,RCH],[.7,{}],[.85,{ease:'snap',h:[.3,1.5,.12],d:[-20,40]}],[1.25,{}],fall(1.42),[2.2,{}]],cam:'duo'},
 kaeshi:{rw:'montante',hero:[[0,X(CHU,{h:[.36,1.08,.12],st:0})],[.55,{}],[.8,{ease:'snap',h:[.32,1.55,.2],d:[-70,22],hit:'mid'}],[.82,{st:1}],[1.02,{h:[.06,1.66,.2],d:[190,52]}],[1.04,{st:2}],[1.26,{ease:'snap',r:[.3,.84,0],fr:[.66,.1,0],l:14,tw:18,h:[.45,1.0,0],d:[-20,-28],hit:'tip'}],[2.1,{}]],
  rival:[[0,RJO],[.5,{}],[.8,{ease:'snap',r:[.35,.86,0],fr:[.65,.1,0],h:[.42,1.35,.06],d:[-5,20]}],[1.02,{}],fall(1.4),[2.1,{}]],cam:'duo'},
 tsumuji:{rw:'montante',hero:[[0,X(LIVRE,{st:0})],[.4,{}],[.75,{r:[.4,.9,.62],y:-20,fr:[.62,.78,-20],fl:[.15,.5,-60],h:[.3,.98,.15],d:[-20,-30]}],[.8,{st:1}],...spin(.8,1.16,3,-20,-300,[.4,.62],[1.3,.6],{bo:50,el:-32,hy:1.0}),[1.18,{st:2}],[1.36,{ease:'snap',y:-321,h:[.39,1.5,-.31],d:[-38,58],hit:'tip',tw:-5}],[2.2,{}]],
  rival:[[0,RJO],[.4,{}],[.8,{r:[.4,.86,0],fr:[.7,.1,0],h:[.4,1.25,.08],d:[-5,0]}],[1.3,{}],fall(1.48,{r:[.25,.86,0]}),[2.2,{}]],cam:'duo3q'}
};
/* treinos solo, saudações e guardas */
const circleWalk=()=>{const ks=[];for(let k=0;k<=6;k++){const ph=(200-k*18)*D2R,R0=.9,px=Math.cos(ph)*R0,pz=Math.sin(ph)*R0,az=ph/D2R+180,ps=-az;const c=Math.cos(ps*D2R),s=Math.sin(ps*D2R),ft=(x,z,a)=>[px+x*c+z*s,pz-x*s+z*c,a-ps];
 ks.push([k*.45,{ease:'lin',r:[px,.95+(k%2)*.02,pz],y:ps+25,fr:ft(.2,.06,0),fl:ft(-.16,-.12,-35),h:[Math.cos(az*D2R)*.62,1.38,Math.sin(az*D2R)*.62],d:[az,2],lk:[0,1.2,0],lh:'hip',st:0}])}ks.push([3.2,{}]);return ks};
const DRILL={
 shiokaze:{n:'Suburi',bg:'sea',k:[[0,X(CHU)],[.45,{}],[.85,{ease:'wind',r:[-.04,.9,0],h:[.04,1.66,.1],d:[180,40]}],[1.08,{ease:'snap',r:[.12,.86,0],fr:[.4,.1,0],l:10,h:[.44,1.1,.04],d:[0,-6],hit:'tip'}],[1.5,{}],[1.9,{ease:'wind',r:[-.02,.9,0],fr:[.28,.1,0],l:4,h:[.04,1.66,.1],d:[180,40]}],[2.12,{ease:'snap',r:[.12,.86,0],fr:[.4,.1,0],l:10,h:[.44,1.1,.04],d:[0,-6],hit:'tip'}],[2.8,{}]],fx:'spray'},
 salle:{n:'O muro',bg:'plain',prop:'target',k:[[0,X(GARDE)],[.6,{}],[.9,{ease:'snap',r:[.5,.76,0],fr:[.92,.02,0],l:8,h:[.66,1.2,.04],d:[0,2],hit:'tip'}],[1.4,{}],[1.8,X(GARDE)],[2.1,{}],[2.4,{ease:'snap',r:[.5,.76,0],fr:[.92,.02,0],l:8,h:[.66,1.24,.0],d:[0,4],hit:'tip'}],[3,{}]]},
 destreza:{n:'O círculo',bg:'plain',prop:'ring',k:circleWalk()},
 montante:{n:'Pells',bg:'tone',prop:'pell',k:[[0,X(TAG)],[.4,{}],[.62,{ease:'wind',r:[.15,.87,0],fr:[.48,.12,5],tw:-5,h:[.12,1.75,.15],d:[100,82]}],[.75,{ease:'lin',r:[.3,.84,0],fr:[.66,.12,5],tw:20,l:12,h:[.42,1.4,.08],d:[-5,30]}],[.85,{ease:'snap',tw:28,l:18,h:[.42,.95,-.12],d:[-38,-32],hit:'mid'}],[1.4,{}],[1.9,X(TAG,{r:[.05,.9,0]})],[2.2,{}]],fx:'crack'},
 kazekiri:{n:'Troca cega',bg:'speed',k:[[0,X(CHU)],[.45,{}],[.7,X(GARDE,{ease:'snap',lh:'up'})],[1.15,{}],[1.4,X(TAG,{ease:'snap'})],[1.85,{}],[2.1,X(LIVRE,{ease:'snap'})],[2.5,{}],[2.75,{ease:'snap',r:[.4,.84,0],fr:[.75,.1,5],l:12,h:[.6,1.3,.1],d:[0,4],hit:'tip'}],[3.3,{}]],fx:'wind'}};
const BOW={
 shiokaze:[[0,X(STAND,{h:'saya',lh:'saya',sw:'saya'})],[.6,{}],[1.3,{l:28,cl:12,r:[-.04,.95,0]}],[2.2,{}],[2.9,{l:0,cl:0,r:[0,.97,0]}],[3.4,{}]],
 salle:[[0,X(STAND,{y:55,fl:[-.2,-.02,-85],fr:[.15,.02,0],h:[.45,1.0,.2],d:[0,-30],lh:'back'})],[.6,{}],[1.1,{h:[.22,1.52,.08],d:[0,84]}],[1.7,{}],[2.2,{ease:'snap',h:[.55,1.0,.32],d:[30,-35]}],[3,{}]],
 destreza:[[0,X(STAND)],[.6,{}],[1.3,{l:22,cl:14,lh:'chest',r:[-.04,.95,0],y:10}],[2.2,{}],[2.9,{l:0,cl:0,lh:'hip',r:[0,.97,0],y:0}],[3.4,{}]],
 montante:[[0,X(STAND,{h:[.3,1.05,.0],d:[0,-88],lh:[.3,1.08,-.04]})],[.6,{}],[1.3,{l:20,cl:10,r:[-.04,.95,0]}],[2.2,{}],[2.9,{l:0,cl:0,r:[0,.97,0]}],[3.4,{}]],
 kazekiri:[[0,X(STAND)],[.6,{}],[1.1,{l:12,cl:6}],[1.6,{}],[2,{ease:'snap',l:0,cl:0,h:[.1,1.5,.25],d:[150,70]}],[2.8,{}]]};
const COVER={shiokaze:IAI,salle:GARDE,destreza:RECTO,montante:TAG,kazekiri:LIVRE};
const GPOSE={iai:IAI,chudan:CHU,hasso:HAS,garde:GARDE,sixte:X(GARDE,{h:[.5,1.14,.2],d:[-10,14]}),quarte:X(GARDE,{h:[.46,1.1,-.02],d:[10,12]}),recto:RECTO,obtuso:X(RECTO,{h:[.62,1.28,.14],d:[0,-10]}),perfil:X(RECTO,{y:70,tw:5,h:[.6,1.38,.05],d:[0,6]}),tag:TAG,ochs:OCHS,alber:ALBER,livre:LIVRE,emprestada:CHU,iaicesto:IAI};
const idle=p=>prep([[0,X(p)],[1.6,{r:[p.r[0],p.r[1]-.012,p.r[2]],l:(p.l||0)+1.2}],[3.2,X(p)]]);
const PK=new Map();const P_=k=>{if(!PK.has(k))PK.set(k,prep(k));return PK.get(k)};

/* ================= O MANGÁ ================= */
const MG={el:$('#manga'),st:$('#mgStage'),sc:null,pg:0,pages:[],pans:[],t0:0,slow:false,raf:0,dir:1};
let MS=null;
function mInit(){if(MS)return MS;const r3=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r3.setPixelRatio(1);r3.setClearColor(0,0);r3.autoClear=false;r3.setSize(16,16,false);
 const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.05,60);
 const shadow=new THREE.Mesh(new THREE.CircleGeometry(.42,28).rotateX(-PI/2),inkMat(.32,{alpha:1}));shadow.scale.set(1.3,1,.8);
 const ring=new THREE.Group();{const lm=new THREE.LineBasicMaterial({color:0x111111});ring.userData.m=lm;const P=[];for(let i=0;i<=96;i++){const a=i/96*TAU;P.push(V(Math.cos(a),0,Math.sin(a)))}ring.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(P),lm));
  const L=[];[[0,180],[45,225],[90,270],[135,315]].forEach(([a,b])=>L.push(V(Math.cos(a*D2R),0,Math.sin(a*D2R)),V(Math.cos(b*D2R),0,Math.sin(b*D2R))));for(let k=0;k<4;k++){const a=(45+k*90)*D2R,b=(135+k*90)*D2R;L.push(V(Math.cos(a),0,Math.sin(a)),V(Math.cos(b),0,Math.sin(b)))}
  ring.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(L),lm));ring.position.y=.005}
 const props={pell:new THREE.Group(),target:new THREE.Group()};const im=inkSet();
 [[new THREE.CylinderGeometry(.09,.11,1.8,14),im.l,[0,.9,0]],[new THREE.CylinderGeometry(.13,.13,.5,14),im.m,[0,1.2,0]],[new THREE.CylinderGeometry(.3,.34,.1,16),im.d,[0,.05,0]]].forEach(([g,m,p])=>{const x=new THREE.Mesh(g,m);x.position.set(...p);x.add(new THREE.Mesh(g,OUTM));props.pell.add(x)});
 [[new THREE.BoxGeometry(.06,.9,.7),im.w,[0,1.25,0]],[new THREE.CylinderGeometry(.18,.18,.012,24).rotateZ(PI/2),im.red,[-.035,1.3,0]],[new THREE.CylinderGeometry(.06,.06,.016,18).rotateZ(PI/2),im.d,[-.04,1.3,0]],[new THREE.BoxGeometry(.05,1.6,.05),im.d,[.05,.8,.3]],[new THREE.BoxGeometry(.05,1.6,.05),im.d,[.05,.8,-.3]]].forEach(([g,m,p])=>{const x=new THREE.Mesh(g,m);x.position.set(...p);x.add(new THREE.Mesh(g,OUTM));props.target.add(x)});
 props.pell.position.set(1.08,0,0);props.target.position.set(1.95,0,0);
 // rastro do corte: fita com fibras de pincel
 const N=26,tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*2*3),3));tg.setAttribute('a',new THREE.BufferAttribute(new Float32Array(N*2),1));tg.setAttribute('w',new THREE.BufferAttribute(new Float32Array(N*2).map((_,i)=>i%2),1));
 const idx=[];for(let i=0;i<N-1;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}tg.setIndex(idx);
 const tm=new THREE.ShaderMaterial({uniforms:{uInv:INKU.uInv},transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:`attribute float a;attribute float w;varying float vA;varying float vW;void main(){vA=a;vW=w;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float uInv;varying float vA;varying float vW;void main(){float s=fract(sin(floor(vW*22.)*91.7)*437.5);float st=step(.32,s)*(.55+.45*s);float al=vA*st*smoothstep(0.,.18,vW);if(al<.02)discard;gl_FragColor=vec4(vec3(mix(.03,.95,uInv)),al);}`});
 const trail=new THREE.Mesh(tg,tm);trail.frustumCulled=false;
 // gotas / detritos
 const dm=new THREE.PointsMaterial({color:0x111111,size:6,sizeAttenuation:false,map:DOT,transparent:true,depthWrite:false,alphaTest:.3});const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(90*3),3));const drops=new THREE.Points(dg,dm);drops.frustumCulled=false;
 const dm2=dm.clone();dm2.size=11;const dg2=new THREE.BufferGeometry();dg2.setAttribute('position',new THREE.BufferAttribute(new Float32Array(30*3),3));const drops2=new THREE.Points(dg2,dm2);drops2.frustumCulled=false;
 const spin=new THREE.Group();
 scene.add(shadow,ring,props.pell,props.target,trail,drops,drops2,spin);const sh2=shadow.clone();scene.add(sh2);
 return MS={r3,scene,cam,shadow,sh2,ring,props,trail,N,drops,drops2,spin,heroes:{},rivals:{},sw:{}}}
function heroOf(id){const ms=mInit();if(!ms.heroes[id]){const R=makeRig(id,inkSet(),true,PRESET[id]);ms.scene.add(R.g);ms.heroes[id]=R}return ms.heroes[id]}
function rivalOf(w){const ms=mInit();if(!ms.rivals[w]){const R=makeRig('rival',inkSet(),true,PRESET[w]);R.g.position.set(2.1,0,0);R.g.rotation.y=PI;ms.scene.add(R.g);ms.rivals[w]=R}return ms.rivals[w]}
const CAMS={duo:{p:[1.05,1.25,5.6],t:[1.05,1.0,0],f:30},duo3q:{p:[-1.5,1.55,4.4],t:[1.0,1.0,.1],f:32},close:{p:[1.55,1.5,1.75],t:[.3,1.28,0],f:30},low:{p:[1.9,.32,2.3],t:[.35,1.15,0],f:38},top:{p:[1.05,6.2,.9],t:[1.05,0,0],f:32},solo:{p:[1.4,1.25,4],t:[.25,1.0,0],f:30},soloL:{p:[-.6,1.3,4],t:[.4,1.0,0],f:30},face:{p:[1.05,1.6,.75],t:[.02,1.55,0],f:30},hand:{p:[1.1,1.3,1.1],t:[.3,1.05,.15],f:30},handL:{p:[1.05,1.2,-.95],t:[.12,.98,-.12],f:30},spin:{p:[0,0,2.3],t:[0,0,0],f:30},wide:{p:[1.05,1.6,6.6],t:[1.05,.9,0],f:32},circ:{p:[3.3,4.2,4.1],t:[0,.45,0],f:34}};
/* fundos em nanquim desenhados no canvas 2D */
function paintBg(c,W,H,kind,inv,sd,fx=.5,fy=.45){let s=sd||7;const R=()=>(s=s*16807%2147483647)/2147483647;const ink=inv?'#efe9dd':'#111',paper=inv?'#0b0b0c':'#f6f2ea';
 c.fillStyle=paper;c.fillRect(0,0,W,H);c.fillStyle=inv?'rgba(255,255,255,.045)':'rgba(0,0,0,.05)';for(let i=0,n=W*H/70;i<n;i++)c.fillRect(R()*W,R()*H,1.2,1.2);
 c.fillStyle=ink;c.strokeStyle=ink;
 if(kind==='rays'){const cx=fx*W,cy=fy*H,r0=Math.min(W,H)*.36,RR=Math.hypot(W,H);for(let i=0;i<300;i++){const a=R()*TAU,w=(R()*R())*.018+.002,r=r0*(.75+R()*.9);c.beginPath();c.moveTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);c.lineTo(cx+Math.cos(a-w)*RR,cy+Math.sin(a-w)*RR);c.lineTo(cx+Math.cos(a+w)*RR,cy+Math.sin(a+w)*RR);c.fill()}}
 if(kind==='speed'){const a=-.08,ca=Math.cos(a),sa=Math.sin(a);for(let i=0;i<170;i++){const y=R()*H*1.2-H*.1,x0=R()*W*1.2-W*.3,L=W*(.25+R()*.7),w=R()*2.2+.4;if(Math.abs(y-H*.55)<H*.2&&R()<.75)continue;c.lineWidth=w;c.beginPath();c.moveTo(x0,y);c.lineTo(x0+L*ca,y+L*sa);c.stroke()}}
 if(kind==='sea'){const hz=H*.6;c.lineWidth=1.4;c.beginPath();c.moveTo(0,hz);c.lineTo(W,hz);c.stroke();for(let r=0;r<26;r++){const y=hz+Math.pow(r/26,1.6)*(H-hz)+3,amp=2+r*.5,len=14+r*5;c.lineWidth=.7+r*.07;for(let x=-R()*len;x<W;x+=len*(1.4+R())){c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+len/2,y-amp,x+len,y);c.stroke()}}
  for(let i=0;i<60;i++){const y=R()*hz*.9;c.lineWidth=.6;c.beginPath();c.moveTo(R()*W,y);c.lineTo(R()*W,y);c.stroke()}}
 if(kind==='tone'){const st=Math.max(6,W/90);for(let y=0;y<H;y+=st)for(let x=(y/st%2)*st/2;x<W;x+=st){const k=clamp((x/W*.6+y/H*.8)-.35,0,1);if(k<=0)continue;c.beginPath();c.arc(x,y,k*st*.45,0,TAU);c.fill()}}
 if(kind==='floor'||kind==='plain'||kind==='tone'){c.lineWidth=1;c.globalAlpha=.5;const fy2=H*.86;for(let i=0;i<5;i++){c.beginPath();c.moveTo(W*.05+R()*W*.1,fy2+i*6);c.lineTo(W*.95-R()*W*.1,fy2+i*6);c.stroke()}c.globalAlpha=1}}
/* páginas de cada escola */
const SFX={shiokaze:'ザンッ',salle:'シュッ',destreza:'キィン',montante:'ドゴォ',kazekiri:'ビュオッ'};
const BGS={shiokaze:'sea',salle:'plain',destreza:'plain',montante:'tone',kazekiri:'speed'};
const FX={shiokaze:'spray',montante:'crack',kazekiri:'wind'};
const TECHS={shiokaze:['ichigeki','hikishio','uzu'],salle:['riposte','fleche','coule'],destreza:['compas','atajo','conclusion'],montante:['zornhau','mordhau','halbschwert'],kazekiri:['kawatta','kaeshi','tsumuji']};
const esc=s=>String(s);
function pagesFor(sc){const i=EL.SCHOOLS.indexOf(sc),id=sc.id,no='Nº 0'+(i+1),P=[];const sfx=SFX[id];
 P.push({h:'Capa',L:['a b','1.45fr 1fr','1fr'],pn:[
  {a:'a',k:'anim',K:idle(COVER[id]),cam:'low',bg:'rays',inv:1,fy:.42,ov:`<div class="cv-no">${no}</div><div class="cv-k">${sc.kana}</div>`},
  {a:'b',k:'text',cls:'dark',html:`<p class="eb">Escola de lâmina · Elysium</p><h1>${sc.name}</h1><p class="sb">${sc.sub}</p><blockquote><b>${sc.lema[0]}</b><span>${sc.lema[1]}</span></blockquote><p>${sc.origin}</p><p class="mute">${sc.fame}</p><p class="go">Clique à direita para virar a página →</p>`}]});
 P.push({h:'I · Filosofia',L:['a b / c d','1.2fr 1fr','1.15fr 1fr'],pn:[
  {a:'a',k:'text',html:`<p class="eb">I · Filosofia</p><h2>O que a ${sc.name} acredita</h2><p>${sc.philosophy}</p>`},
  {a:'b',k:'anim',K:idle(COVER[id]),cam:id==='shiokaze'?'handL':'hand',bg:'rays',inv:1,fx:.45,fy:.5,ov:`<div class="vt">${sc.lema[0]}</div>`},
  {a:'c',k:'text',cls:'dark',html:`<p class="eb">Comportamento</p><ul class="lst">${sc.behavior.map(b=>`<li>${b}</li>`).join('')}</ul>`},
  {a:'d',k:'spin',cam:'spin',bg:'tone',ov:`<div class="spec"><b>${sc.arm.n}</b><span>${sc.arm.len} · ${sc.arm.peso}</span><p>${sc.arm.d}</p></div>`}]});
 const dr=DRILL[id];
 P.push({h:'II · Treino',L:['a b / a c','1.45fr 1fr','1fr 1fr'],pn:[
  {a:'a',k:'anim',K:P_(dr.k),cam:id==='destreza'?'circ':'solo',bg:dr.bg,prop:dr.prop,fx:dr.fx,sfx,ov:`<div class="tag">${dr.n}</div>`},
  {a:'b',k:'text',html:`<p class="eb">II · Treino</p><h2>Como se forma um aluno</h2><dl class="tr">${sc.training.map(t=>`<dt>${t[0]}</dt><dd>${t[1]}</dd>`).join('')}</dl>`},
  {a:'c',k:'text',cls:'dark',html:`<p class="eb">Um dia na escola</p><ol class="day">${sc.day.map(d=>`<li><b>${d[0]}</b><span>${d[1]}</span></li>`).join('')}</ol>`}]});
 sc.techs.forEach((tc,j)=>{const T=TECH[TECHS[id][j]],K=P_(T.hero),RK=P_(T.rival),hit=K.filter(k=>k.hit),st1=K.find(k=>k.st===1)||K[1],last=hit[hit.length-1]||K[K.length-1];
  P.push({h:`III · Técnica ${j+1}`,L:['a b / a c / d d','1.55fr 1fr','1fr 1fr auto'],pn:[
   {a:'a',k:'anim',K,RK,rw:T.rw,cam:T.cam,bg:BGS[id],circle:T.circle||id==='destreza',fx:T.fx||FX[id],sfx,steps:tc.steps.map(s=>s[0]),ov:`<div class="tag">${tc.k}</div>`},
   {a:'b',k:'still',K,RK,rw:T.rw,t:last.t+.04,cam:id==='destreza'?'close':'low',bg:'rays',inv:1,fx:.45,fy:.42,ov:`<div class="sfx st">${sfx}</div>`},
   {a:'c',k:'still',K,RK,rw:T.rw,t:st1.t+.15,cam:'top',bg:'plain',circle:T.circle||id==='destreza',ov:`<div class="cap">${tc.steps[1][0]}</div>`},
   {a:'d',k:'text',cls:'tech',html:`<div class="tc-h"><p class="eb">III · Técnica ${j+1} de 3</p><h2>${tc.n} <small>${tc.k}</small></h2><p class="tr2">“${tc.t}”</p></div><p class="tc-d">${tc.d}</p><ol class="stp">${tc.steps.map((s,k)=>`<li data-s="${k}"><b>${s[0]}</b>${s[1]}</li>`).join('')}</ol><div class="wr"><p><b>Quando usar</b>${tc.when}</p><p><b>O risco</b>${tc.risk}</p></div>`}]})});
 const others=EL.SCHOOLS.filter(o=>o!==sc);
 P.push({h:'IV · Teoria',L:['a b c / d d e','1fr 1fr 1fr','1fr 1.1fr'],pn:[
  ...sc.guards.map((g,k)=>({a:'abc'[k],k:'still',K:P_([[0,X(GPOSE[g[2]])]]),t:0,cam:k===1?'soloL':'solo',bg:k===1?'rays':'plain',inv:k===1?1:0,ov:`<div class="cap gd"><b>${g[0]}</b>${g[1]}</div>`})),
  {a:'d',k:'text',cls:'dark',html:`<p class="eb">IV · Contra as outras escolas</p><dl class="vs">${others.map(o=>`<dt><i style="background:${o.color}"></i>${o.name}</dt><dd>${sc.vs[o.id]}</dd>`).join('')}</dl>`},
  {a:'e',k:'text',html:`<p class="eb">Forças e fraquezas</p><h3>Onde vence</h3><p>${sc.strong}</p><h3>Onde perde</h3><p>${sc.weak}</p>`}]});
 P.push({h:'V · A casa',L:['a b / a c','1fr 1.15fr','1fr auto'],pn:[
  {a:'a',k:'anim',K:P_(BOW[id]),cam:'solo',bg:'rays',inv:1,fx:.4,fy:.45,ov:`<div class="tag">${id==='salle'?'Le salut':'Rei'}</div>`},
  {a:'b',k:'text',html:`<p class="eb">V · Regras da casa</p><ol class="rules">${sc.rules.map(r=>`<li>${r}</li>`).join('')}</ol><h3>Graus</h3><ol class="ranks">${sc.ranks.map(r=>`<li>${r}</li>`).join('')}</ol>`},
  {a:'c',k:'text',cls:'dark end',html:`<p class="eb">Fim do volume ${no}</p><p>Outras escolas da Rua das Lâminas:</p><div class="oth">${others.map(o=>`<button type="button" data-sc="${o.id}"><i style="background:${o.color}"></i>${o.name}</button>`).join('')}</div>`}]});
 return P}

EL.openManga=id=>{const sc=EL.SCHOOLS.find(s=>s.id===id);if(!sc)return;MG.sc=sc;MG.pages=pagesFor(sc);MG.pg=0;MG.el.hidden=false;MG.el.style.setProperty('--sc',sc.color);mInit();heroOf(id);mgRender(1);cancelAnimationFrame(MG.raf);MG.raf=requestAnimationFrame(mgLoop)};
function mgClose(){MG.el.hidden=true;cancelAnimationFrame(MG.raf);MG.st.innerHTML='';MG.pans=[]}
window.mgClose=mgClose;
function mgGo(d){const n=MG.pg+d;if(n<0||n>=MG.pages.length){if(n>=MG.pages.length)mgClose();return}MG.pg=n;MG.dir=d;mgRender(d)}
function mgRender(d){const p=MG.pages[MG.pg],sc=MG.sc;const [areas,cols,rows]=p.L;
 MG.st.innerHTML=`<div class="mg-head"><span>${sc.name} <i>${sc.kana}</i></span><b>${p.h}</b></div><div class="pg${d<0?' back':''}" style="grid-template-areas:${areas.split('/').map(r=>`'${r.trim()}'`).join(' ')};grid-template-columns:${cols};grid-template-rows:${rows}"></div>`;
 const pg=MG.st.querySelector('.pg');MG.pans=p.pn.map((s,k)=>{const el=document.createElement('div');el.className='pn '+(s.k==='text'?'txt ':'')+(s.cls||'')+(s.inv?' inv':'');el.style.gridArea=s.a;el.style.animationDelay=(k*.07)+'s';
  if(s.k==='text')el.innerHTML=s.html;else{el.innerHTML=`<canvas></canvas>${s.ov||''}${s.sfx&&s.k==='anim'?`<div class="sfx dyn">${s.sfx}</div>`:''}${s.steps?`<div class="kbar">${s.steps.map((x,i)=>`<b data-i="${i}">${i+1}. ${x}</b>`).join('')}<button class="slow" type="button" aria-pressed="${MG.slow}">Câmera lenta</button></div>`:''}`}
  pg.appendChild(el);return{el,s,cv:el.querySelector('canvas'),sfxEl:el.querySelector('.sfx.dyn'),bars:[...el.querySelectorAll('.kbar b')],done:false}});
 pg.querySelectorAll('.slow').forEach(b=>b.onclick=e=>{e.stopPropagation();MG.slow=!MG.slow;pg.querySelectorAll('.slow').forEach(x=>x.setAttribute('aria-pressed',MG.slow))});
 pg.querySelectorAll('[data-sc]').forEach(b=>b.onclick=e=>{e.stopPropagation();EL.openManga(b.dataset.sc)});
 const dots=$('#mgDots');dots.innerHTML=MG.pages.map((_,i)=>`<i class="${i===MG.pg?'on':''}"></i>`).join('');$('#mgPg').textContent=(MG.pg+1)+' / '+MG.pages.length;$('#mgPrev').disabled=MG.pg===0;$('#mgNext').querySelector('span').textContent=MG.pg===MG.pages.length-1?'Fechar':'Próxima';
 MG.t0=performance.now();requestAnimationFrame(()=>MG.pans.forEach(sizePan))}
function sizePan(pn){if(!pn.cv)return;const r=pn.cv.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,1.6);const W=Math.max(2,Math.round(r.width*dpr)),H=Math.max(2,Math.round(r.height*dpr));if(W===pn.W&&H===pn.H)return;
 pn.W=W;pn.H=H;pn.dpr=dpr;pn.cv.width=W;pn.cv.height=H;pn.ctx=pn.cv.getContext('2d');pn.bg=document.createElement('canvas');pn.bg.width=W;pn.bg.height=H;paintBg(pn.bg.getContext('2d'),W,H,pn.s.bg||'plain',pn.s.inv,(MG.pg+3)*97+pn.s.a.charCodeAt(0),pn.s.fx,pn.s.fy);pn.done=false;pn.hits=null}
addEventListener('resize',()=>{if(!MG.el.hidden)MG.pans.forEach(sizePan)});
const HP=V(0,0,0),PR=V(0,0,0);
function renderPan(pn,tt){const s=pn.s,ms=MS,W=pn.W,H=pn.H;if(!W)return;const r3=ms.r3,cv3=r3.domElement;
 if(cv3.width<W||cv3.height<H){r3.setSize(Math.max(cv3.width,W),Math.max(cv3.height,H),false)}
 const hero=heroOf(MG.sc.id);Object.values(ms.heroes).forEach(h=>h.g.visible=h===hero);Object.values(ms.rivals).forEach(r=>r.g.visible=false);
 ms.ring.visible=!!(s.circle||s.prop==='ring');ms.ring.position.x=s.prop==='ring'?0:1.05;ms.ring.scale.setScalar(s.prop==='ring'?.9:1.05);ms.props.pell.visible=s.prop==='pell';ms.props.target.visible=s.prop==='target';ms.spin.visible=s.k==='spin';ms.trail.visible=false;ms.drops.visible=ms.drops2.visible=false;
 let t=0,K=s.K,rv=null,loopA=1;
 if(s.k==='spin'){hero.g.visible=false;ms.shadow.visible=ms.sh2.visible=false;if(!ms.sw[MG.sc.id]){const g=buildSword(PRESET[MG.sc.id],inkSet(),{ink:true});ms.sw[MG.sc.id]=g;ms.spin.add(g)}Object.entries(ms.sw).forEach(([k,g])=>g.visible=k===MG.sc.id);
  const g=ms.sw[MG.sc.id],L=BLADES[PRESET[MG.sc.id].b].L;g.position.set(0,-(L+GY-GRIPS[PRESET[MG.sc.id].h][1])/2,0);g.rotation.set(0,tt*.7,0);ms.spin.rotation.set(0,0,-1.0);ms.spin.position.set(.05,.14,0);}
 else{t=s.k==='still'?s.t:(tt%(K.dur+.35));if(s.k==='anim'&&t>K.dur)t=K.dur;loopA=s.k==='anim'?clamp((tt%(K.dur+.35))/.14,0,1):1;
  poseRig(hero,K,t);ms.shadow.visible=true;ms.shadow.position.set(hero.J.pel.x,.003,hero.J.pel.z);
  if(s.RK){rv=rivalOf(s.rw);rv.g.visible=true;poseRig(rv,s.RK,t);ms.sh2.visible=true;ms.sh2.position.set(2.1-rv.J.pel.x,.003,-rv.J.pel.z)}else ms.sh2.visible=false;
  if(!pn.hits){pn.hits=K.filter(k=>k.hit).map(k=>({t:k.t,p:hitPoint(hero,K,k,V(0,0,0))}));poseRig(hero,K,t)}
  trail(hero,K,t);if(s.fx==='spray'||s.fx==='crack')drops(hero,K,t,pn.hits,s.fx)}
 // impacto: um quadro invertido
 const hitNow=pn.hits&&pn.hits.find(h=>t>=h.t&&t<h.t+.07&&s.k==='anim');const inv=s.inv?1:0,flip=hitNow?1-inv:inv;
 INKU.uDpr.value=pn.dpr;INKU.uInv.value=flip;OUTU.uRes.value.set(W,H);OUTU.uPx.value=(s.k==='spin'?1.3:1.55)*pn.dpr;ms.ring.userData.m.color.set(flip?'#eee':'#111');ms.drops.material.color.set(flip?'#eee':'#111');ms.drops2.material.color.set(flip?'#eee':'#111');
 const cm=CAMS[s.cam||'duo'],fz=MG.sc.id==='salle'&&s.cam!=='top'&&s.cam!=='spin'?-1:1;ms.cam.fov=cm.f;ms.cam.aspect=W/H;ms.cam.position.set(cm.p[0],cm.p[1],cm.p[2]*fz);ms.cam.up.set(0,1,0);ms.cam.lookAt(cm.t[0],cm.t[1],cm.t[2]*fz);if(W/H<1){ms.cam.fov=cm.f*1.25}ms.cam.updateProjectionMatrix();
 r3.setViewport(0,0,W,H);r3.setScissor(0,0,W,H);r3.setScissorTest(true);r3.clear();r3.render(ms.scene,ms.cam);
 const c=pn.ctx;if(flip!==inv){c.fillStyle=flip?'#0b0b0c':'#f6f2ea';c.fillRect(0,0,W,H)}else c.drawImage(pn.bg,0,0);
 c.globalAlpha=loopA;c.drawImage(cv3,0,cv3.height-H,W,H,0,0,W,H);c.globalAlpha=1;
 // estouro de impacto e vento
 if(pn.hits)pn.hits.forEach(h=>{const dt=t-h.t;if(dt<0||dt>.32)return;PR.copy(h.p).project(ms.cam);const x=(PR.x*.5+.5)*W,y=(-PR.y*.5+.5)*H,k=dt/.32;let sd=h.t*1000|0;const R=()=>(sd=sd*16807%2147483647)/2147483647;
  c.strokeStyle=c.fillStyle=flip?'#f2ede4':'#0b0b0b';c.globalAlpha=1-k;for(let i=0;i<22;i++){const a=R()*TAU,r0=(10+R()*14)*pn.dpr*(1+k*2),r1=r0+(30+R()*60)*pn.dpr*(1+k);c.lineWidth=(1+R()*3)*pn.dpr*(1-k);c.beginPath();c.moveTo(x+Math.cos(a)*r0,y+Math.sin(a)*r0);c.lineTo(x+Math.cos(a)*r1,y+Math.sin(a)*r1);c.stroke()}
  if(s.fx==='wind'){c.lineWidth=2*pn.dpr;for(let j=0;j<4;j++){c.beginPath();c.ellipse(x,y,(60+j*26)*pn.dpr*(.6+k),(22+j*9)*pn.dpr*(.6+k),-.3,j,j+3.4);c.stroke()}}
  c.globalAlpha=1});
 if(pn.sfxEl){const h=pn.hits&&pn.hits[pn.hits.length-1];const dt=h?t-h.t:-1;const on=dt>-.02&&dt<.75;pn.sfxEl.style.opacity=on?1:0;if(on&&h){PR.copy(h.p).project(ms.cam);pn.sfxEl.style.left=clamp((PR.x*.5+.5)*100,8,70)+'%';pn.sfxEl.style.top=clamp((-PR.y*.5+.5)*100-22,4,60)+'%';pn.sfxEl.style.transform=`rotate(-8deg) scale(${1.25-Math.min(dt,.12)*2})`}}
 if(pn.bars.length){const si=stepAt(K,t);pn.bars.forEach((b,i)=>b.classList.toggle('on',i===si));const tx=pn.el.closest('.pg').querySelectorAll('.stp li');tx.forEach((li,i)=>li.classList.toggle('on',i===si))}}
/* rastro: reamostra o movimento da lâmina no último quarto de segundo */
const TP=V(0,0,0),TB=V(0,0,0),TQ=V(0,0,0);const TPo={};
function trail(R,K,t){const ms=MS,N=ms.N,pos=ms.trail.geometry.attributes.position,al=ms.trail.geometry.attributes.a;let any2=false;const J=newJ.cache||(newJ.cache=newJ());let prevT=null;
 for(let i=0;i<N;i++){const tt=t-i*.011;evalK(K,Math.max(0,tt),TPo);if(TPo.sw==='saya'){al.setX(i*2,0);al.setX(i*2+1,0);pos.setXYZ(i*2,0,0,0);pos.setXYZ(i*2+1,0,0,0);continue}
  dirA(TPo.d[0],TPo.d[1],TQ);TB.set(TPo.h[0]+TPo.r[0],TPo.h[1],TPo.h[2]+TPo.r[2]).addScaledVector(TQ,-(TPo.so||0));TP.copy(TB).addScaledVector(TQ,GY+R.L*.97);TB.addScaledVector(TQ,GY+R.L*.38);
  let sp=0;if(prevT){sp=prevT.distanceTo(TP)/.011}prevT=(prevT||V(0,0,0)).copy(TP);
  const a=clamp((sp-2.2)/5,0,1)*(1-i/N)*.92;if(a>.02)any2=true;pos.setXYZ(i*2,TP.x,TP.y,TP.z);pos.setXYZ(i*2+1,TB.x,TB.y,TB.z);al.setX(i*2,a);al.setX(i*2+1,a*.3)}
 if(N>1){al.setX(0,al.getX(2));al.setX(1,al.getX(3))}pos.needsUpdate=al.needsUpdate=true;ms.trail.geometry.computeBoundingSphere();ms.trail.visible=any2}
function drops(R,K,t,hits,kind){const ms=MS;if(!hits||!hits.length)return;const h=hits[hits.length-1],dt=t-h.t;if(dt<0||dt>1.1)return;
 [[ms.drops,90],[ms.drops2,30]].forEach(([P,n],j)=>{const a=P.geometry.attributes.position;let sd=7+j*31;const Rn=()=>(sd=sd*16807%2147483647)/2147483647;
  for(let i=0;i<n;i++){const ts=Rn()*.12,e=dt-ts;let x=1e5,y=0,z=0;if(e>0&&e<.9){const vx=kind==='crack'?(Rn()-.5)*3:1+Rn()*3.5,vy=kind==='crack'?2+Rn()*3:1+Rn()*2.6,vz=(Rn()-.5)*2.4;x=h.p.x+vx*e*(kind==='crack'?1:.8)-(kind==='crack'?0:.2);y=Math.max(.01,(kind==='crack'?.02:h.p.y)+vy*e-4.9*e*e);z=h.p.z+vz*e}else{Rn();Rn();Rn()}a.setXYZ(i,x,y,z)}
  a.needsUpdate=true;P.visible=true})}
function mgLoop(){if(MG.el.hidden)return;MG.raf=requestAnimationFrame(mgLoop);const now=performance.now(),tt=(now-MG.t0)/1000*(MG.slow?.3:1);
 MG.pans.forEach(pn=>{if(!pn.cv||!pn.W)return;if(pn.s.k==='still'||pn.s.k==='text'){if(pn.done)return;pn.done=true}try{renderPan(pn,tt)}catch(e){console.error(e);pn.done=true;pn.s.k='still'}})}
$('#mgPrev').onclick=()=>mgGo(-1);$('#mgNext').onclick=()=>mgGo(1);$('#mgClose').onclick=mgClose;
{let sx=null,sy=0;MG.st.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY});
 MG.st.addEventListener('pointerup',e=>{if(sx==null)return;const dx=e.clientX-sx,dy=e.clientY-sy;sx=null;if(e.target.closest('button,a,.txt'))return;
  if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)){mgGo(dx<0?1:-1);return}if(Math.abs(dx)>8||Math.abs(dy)>8)return;mgGo(e.clientX<innerWidth*.28?-1:1)});
 addEventListener('keydown',e=>{if(MG.el.hidden)return;if(e.key==='ArrowRight'||e.key==='PageDown'){e.preventDefault();mgGo(1)}if(e.key==='ArrowLeft'||e.key==='PageUp'){e.preventDefault();mgGo(-1)}})}

/* ================= A FORJA ================= */
const STAT={b:{curva:[6,9,4,4,5,8],fina:[7,1,9,6,2,9],rapieira:[9,3,9,5,4,6],longa:[8,8,6,5,8,4],elisiana:[7,8,6,5,4,7]},g:{tsuba:[0,0,0,1,0,0],copo:[0,0,0,3,1,0],aneis:[0,0,1,3,1,-1],cruz:[0,1,0,2,1,0],cesto:[0,0,0,4,2,-1]},
 h:{curta:[-1,-1,0,1,-1,1],media:[0,0,0,0,0,0],longa:[1,2,0,1,1,-1]},p:{kashira:[0,0,0,0,0,0],pera:[0,0,0,1,1,0],disco:[0,1,0,0,1,-1]},c:{aco:[0,0,0,0,0,0],elisita:[0,1,0,0,-2,1]}};
const STN=['Alcance','Corte','Estocada','Controle','Peso','Velocidade'];
const FPART=[['b','Lâmina',BLADES,'Define o alcance e se a arma corta ou estoca.'],['g','Guarda',GUARDS,'Protege a mão e prende a lâmina do rival.'],['h','Empunhadura',GRIPS,'Uma mão, mão e meia ou duas mãos.'],['p','Pomo',POMS,'O contrapeso: muda o equilíbrio.'],['c','Núcleo',CORES,'Elisita deixa a lâmina mais leve e resistente.']];
const FG={st:X(PRESET.kazekiri),ex:false,w:null};
function forgeStats(st){const v=[0,0,0,0,0,0];Object.keys(STAT).forEach(k=>STAT[k][st[k]].forEach((x,i)=>v[i]+=x));return v.map(x=>clamp(x,0,10))}
function forgeMatch(st){const W={b:3,g:2,h:1,p:1,c:.5};let best=null,bs=-1;EL.SCHOOLS.forEach(sc=>{const pr=PRESET[sc.id];let s=0;Object.keys(W).forEach(k=>{if(pr[k]===st[k])s+=W[k]});if(s>bs){bs=s;best=sc}});return[best,Math.round(bs/7.5*100)]}
function forgeHTML(){const st=FG.st,v=forgeStats(st),[sc,pc]=forgeMatch(st);
 const nm=`${BLADES[st.b].n==='Curva'?'Lâmina curva':BLADES[st.b].n==='Longa'?'Espada longa':BLADES[st.b].n==='Rapieira'?'Rapieira':BLADES[st.b].n==='Elisiana'?'Lâmina Elisiana':'Lâmina reta fina'} com ${GUARDS[st.g].toLowerCase()}`;
 const note=pc>=100?`É exatamente a arma da <b>${sc.name}</b>.`:pc>=60?`Lembra a arma da <b>${sc.name}</b> (${pc}% das peças).`:`Nenhuma escola usa essa combinação. A mais próxima é a <b>${sc.name}</b>; a Kazekiri provavelmente aprovaria a ousadia.`;
 return `<p>Monte a sua lâmina peça por peça. Cada escola tem a sua, mas a Forja da Academia aceita qualquer combinação.</p>
 ${FPART.map(([k,n,O,d])=>`<div class="fg-row"><div class="fg-l"><b>${n}</b><span>${d}</span></div><div class="fg-ch">${Object.entries(O).map(([v,o])=>`<button type="button" class="chip" data-k="${k}" data-v="${v}" aria-pressed="${st[k]===v}">${Array.isArray(o)?o[0]:o.n||o}</button>`).join('')}</div></div>`).join('')}
 <h3>${nm}</h3><div class="fg-st">${STN.map((n,i)=>`<div><span>${n}</span><i><em style="width:${v[i]*10}%"></em></i><b>${v[i]}</b></div>`).join('')}</div>
 <p class="fg-m" style="--c:${sc.color}">${note}</p>
 <div class="fg-row"><div class="fg-l"><b>Modelos das escolas</b></div><div class="fg-ch">${EL.SCHOOLS.map(s=>`<button type="button" class="chip" data-pre="${s.id}"><i style="background:${s.color}"></i>${s.name}</button>`).join('')}</div></div>
 <div class="fg-ch"><button type="button" class="b sm" data-ex aria-pressed="${FG.ex}"><span>${FG.ex?'Montar a lâmina':'Desmontar a lâmina'}</span></button></div>`}
function openForge(){showInfo({t:'Forja da Lâmina',sub:'Monte a sua espada',cat:'Rua das Lâminas',body:forgeHTML(),rel:['lamina-elisiana','escolas-lamina']});bindForge()}
function bindForge(){const b=$('#pBody');b.querySelectorAll('[data-k]').forEach(x=>x.onclick=()=>{FG.st[x.dataset.k]=x.dataset.v;refreshForge()});
 b.querySelectorAll('[data-pre]').forEach(x=>x.onclick=()=>{FG.st=X(PRESET[x.dataset.pre]);refreshForge()});
 const ex=b.querySelector('[data-ex]');if(ex)ex.onclick=()=>{FG.ex=!FG.ex;refreshForge()}}
function refreshForge(){const sc=$('#panel').scrollTop;$('#pBody').innerHTML=forgeHTML();bindForge();$('#panel').scrollTop=sc;if(FG.w)FG.w.rebuild()}

/* ================= A RUA DAS LÂMINAS ================= */
function signTex(t1,t2,col){return canvasTex(1024,256,(g,W,H)=>{g.fillStyle='#16151a';g.fillRect(0,0,W,H);g.strokeStyle=col||'#e2c07a';g.lineWidth=6;g.strokeRect(14,14,W-28,H-28);g.fillStyle='#f3ede0';g.textAlign='center';g.font='400 92px Marcellus, serif';g.fillText(t1,W/2,130);g.fillStyle=col||'#e2c07a';g.font='800 54px "Shippori Mincho B1", serif';g.fillText(t2,W/2,205)})}
function noboriTex(sc){return canvasTex(256,768,(g,W,H)=>{g.fillStyle=sc.color;g.fillRect(0,0,W,H);g.fillStyle='rgba(0,0,0,.18)';for(let y=0;y<H;y+=6)g.fillRect(0,y,W,2);g.strokeStyle='#f3ede0';g.lineWidth=8;g.strokeRect(16,16,W-32,H-32);
 g.fillStyle='#f3ede0';g.font='800 70px "Shippori Mincho B1", serif';g.textAlign='center';[...sc.kana].slice(0,5).forEach((c,i)=>g.fillText(c,W/2,120+i*84));g.font='700 24px Figtree, sans-serif';sc.name.split(' ').forEach((w2,i,a)=>g.fillText(w2.toUpperCase(),W/2,H-80+i*30-(a.length-1)*15))})}
function shojiTex(){return canvasTex(256,256,(g,W,H)=>{g.fillStyle='#efe6d2';g.fillRect(0,0,W,H);g.strokeStyle='#5a4030';g.lineWidth=6;g.strokeRect(0,0,W,H);g.lineWidth=3;for(let i=1;i<4;i++){g.beginPath();g.moveTo(i*W/4,0);g.lineTo(i*W/4,H);g.stroke()}for(let j=1;j<5;j++){g.beginPath();g.moveTo(0,j*H/5);g.lineTo(W,j*H/5);g.stroke()}})}
function timberTex(){const t=canvasTex(256,256,(c,W,H)=>{c.fillStyle='#efe6d6';c.fillRect(0,0,W,H);c.strokeStyle='#3a2416';c.lineWidth=14;c.strokeRect(0,0,W,H);c.beginPath();c.moveTo(0,H/2);c.lineTo(W,H/2);c.moveTo(W/2,0);c.lineTo(W/2,H);c.moveTo(0,0);c.lineTo(W/2,H/2);c.moveTo(W,0);c.lineTo(W/2,H/2);c.stroke()});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,2);return t}
function screenTex(sc){return canvasTex(512,288,(g,W,H)=>{g.fillStyle='#0b0b10';g.fillRect(0,0,W,H);g.strokeStyle='#efe8d8';for(let i=0;i<140;i++){const a=Math.random()*TAU,r=60+Math.random()*40;g.lineWidth=Math.random()*2;g.beginPath();g.moveTo(W/2+Math.cos(a)*r,H/2+Math.sin(a)*r);g.lineTo(W/2+Math.cos(a)*400,H/2+Math.sin(a)*400);g.stroke()}
 g.fillStyle='#b38aff';g.font='400 64px "Dela Gothic One", sans-serif';g.textAlign='center';g.fillText('風が変わった',W/2,H/2+20);g.fillStyle='#efe8d8';g.font='700 18px Figtree';g.fillText('REPLAY · MICÉLIO · 0,25×',W/2,H-24);g.fillStyle='#ff4060';g.beginPath();g.arc(30,28,8,0,TAU);g.fill()})}
EL.def('laminas',{title:'Rua das Lâminas',parent:'academia',kana:'つるぎのみち',sub:'A ala de esgrima da Academia Amaranto',desc:'Uma rua inteira para as cinco escolas de espada. Cada casa abre o pátio para quem quiser assistir ao treino. Clique numa escola para ler sobre ela e abrir o mangá, ou siga até a Forja, no fim da rua, para montar a sua lâmina.',lore:'escolas-lamina',seed:131,
build(w){const s=w.scene;s.fog=new THREE.Fog('#c9b8a6',90,330);w.min=6;w.max=150;w.home={p:[0,40,40],t:[0,0,-46]};w.polar=[.2,PI*.47];w.bloom=.55;w.bound=[0,-45,62];
 const rig=skyRig(w,{R:600,shadow:75,D:170});groundDisc(s,240,'#8b8170','#6f7a5a',{f:.3});backdrop(s,200,{n:40,h0:30,h1:70});forestRing(s,120,170,160,['#3f5a3a','#4a6b40','#5a7a48']);
 const win=winMat('#e6dccb','#ffcf8a',1.5);w.win.push(win);const dark=std('#2a2622'),wood=std('#6b4a32'),stoneM=std('#bdb3a2'),road=std('#8d857a');
 const tx=stoneTex();tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.repeat.set(2,30);road.map=tx;road.color.set('#bbb3a6');
 s.add(mesh(new THREE.PlaneGeometry(9,140).rotateX(-PI/2),road,[0,.03,-45],false));
 [-1,1].forEach(sd=>{s.add(mesh(new THREE.BoxGeometry(2.4,.22,140),std('#a39a8c'),[sd*5.7,.11,-45],false));});
 // portal de entrada
 const gate=group(s,[0,0,14]);[-6.5,6.5].forEach(x=>gate.add(mesh(new THREE.BoxGeometry(1.2,9,1.2),dark,[x,4.5,0])));gate.add(mesh(new THREE.BoxGeometry(15.5,1,1.4),dark,[0,9.3,0]));gate.add(mesh(new THREE.BoxGeometry(17,.5,1.8),std('#8a2a2a'),[0,10,0]));
 const sg=mesh(new THREE.PlaneGeometry(9,2.25),new THREE.MeshStandardMaterial({map:signTex('Rua das Lâminas','剣の道'),roughness:.7}),[0,7.6,.62],false);gate.add(sg);const sg2=sg.clone();sg2.rotation.y=PI;sg2.position.z=-.62;gate.add(sg2);
 // postes, árvores e varais de bandeirolas
 const lamps=[];for(let z=8;z>-100;z-=12)lamps.push([-5.2,z],[5.2,z]);w.win.push(lampPosts(s,lamps));
 for(let z=6;z>-96;z-=18)[-1,1].forEach(sd=>{const t=group(s,[sd*5.6,0,z-6]);t.add(mesh(new THREE.CylinderGeometry(.18,.25,3.2,7),wood,[0,1.6,0]));t.add(mesh(new THREE.SphereGeometry(1.5,10,8),std(any(['#e8a0b4','#d98aa0','#7a9a5a'])),[0,3.9,0]))});
 const flagG=new THREE.ConeGeometry(.28,.6,3);flagG.rotateX(PI);const fl=[];for(let z=8;z>-100;z-=12)for(let i=0;i<14;i++)fl.push([-5+i*10/13,4.6-Math.sin(i/13*PI)*.9,z,EL.SCHOOLS[((i+Math.round(-z/12))%5+5)%5].color]);
 const fi=inst(flagG,std('#ffffff',{side:THREE.DoubleSide}),fl.length,(m,i)=>{m.position.set(fl[i][0],fl[i][1],fl[i][2]);m.rotation.y=rr(-.3,.3);m.scale.set(1,1,.2)});fl.forEach((f,i)=>fi.setColorAt(i,C(f[3])));fi.instanceColor.needsUpdate=true;s.add(fi);
 for(let z=8;z>-100;z-=12)s.add(tube([[-5.2,4.9,z],[0,3.9,z],[5.2,4.9,z]],.02,dark,16));
 const wk=walkers(s,22,i=>({c:[i%2?2.2:-2.2,-45],r:1.2+rnd()*.6,e:40,a:rnd()*TAU,s:(i%2?1:-1)*rr(.012,.02)}));
 // os pátios das escolas
 const NPC=[];w.npc=NPC;
 const COMP={
  shiokaze:g=>{const sj=new THREE.MeshStandardMaterial({map:shojiTex(),roughness:.9});const b=group(g,[0,0,-15]);b.add(mesh(new THREE.BoxGeometry(17,.9,10),wood,[0,.45,0]));b.add(mesh(new THREE.BoxGeometry(15,3.6,8),sj,[0,2.7,-.3]));
   const rf=mesh(gableGeo(12.5,4.8,20),dark,[0,4.5,-.3]);rf.rotation.y=PI/2;b.add(rf);b.add(mesh(new THREE.BoxGeometry(.5,.5,20.5),dark,[0,9.35,-.3]).rotateY(PI/2));
   b.add(mesh(new THREE.BoxGeometry(17.5,.25,2.4),std('#7a5a3e'),[0,.95,5.6]));for(let x=-8;x<=8;x+=4)b.add(mesh(new THREE.CylinderGeometry(.16,.16,3.8,8),dark,[x,2.8,5.3]));
   g.add(mesh(new THREE.CircleGeometry(7,40).rotateX(-PI/2),std('#d9d0bd'),[0,.04,-4.5],false));const pool=mesh(new THREE.CircleGeometry(2.2,30).rotateX(-PI/2),waterMat('#2d6f8f'),[5.2,.07,-2.2],false);g.add(pool);
   for(let k=0;k<7;k++){const a=k/7*TAU;g.add(mesh(new THREE.DodecahedronGeometry(rr(.35,.6)),std('#6f6a62',{flatShading:true}),[5.2+Math.cos(a)*2.3,.2,-2.2+Math.sin(a)*2.3]))}
   [-5.5,-4,-2.5].forEach(x=>{g.add(mesh(new THREE.CylinderGeometry(.14,.16,1.9,8),wood,[x,.95,-9.5]));g.add(mesh(new THREE.CylinderGeometry(.24,.24,.9,10),std('#c9b27a'),[x,1.3,-9.5]))});
   const tg=group(g,[0,0,.5]);[-3,3].forEach(x=>tg.add(mesh(new THREE.CylinderGeometry(.22,.26,4.6,10),std('#8a2a2a'),[x,2.3,0])));tg.add(mesh(new THREE.BoxGeometry(8,.4,.5),std('#8a2a2a'),[0,4.4,0]));tg.add(mesh(new THREE.BoxGeometry(9,.35,.6),dark,[0,4.9,0]))},
  salle:g=>{const b=group(g,[0,0,-15]);b.add(mesh(new THREE.BoxGeometry(16,8.5,10),std('#ddd3c0'),[0,4.25,0]));b.add(mesh(new THREE.BoxGeometry(17,1,11),std('#c9bfa8'),[0,8.9,0]));const pd=mesh(gableGeo(17,3,1.2),std('#d4cab6'),[0,9.4,5.2]);b.add(pd);
   b.add(mesh(new THREE.BoxGeometry(14,.4,3),stoneM,[0,.2,6.4]));b.add(mesh(new THREE.BoxGeometry(14,.4,2.4),stoneM,[0,.6,6.1]));for(let x=-6;x<=6;x+=2.4){b.add(mesh(new THREE.CylinderGeometry(.35,.4,7.6,14),std('#efe8da'),[x,4.6,6.2]))}
   for(let k=-1;k<=1;k++)b.add(mesh(new THREE.BoxGeometry(2,4.4,.2),win,[k*4.4,3.6,5.05],false));
   g.add(mesh(new THREE.PlaneGeometry(13,9).rotateX(-PI/2),std('#8a6a48'),[0,.04,-4.5],false));[-2.2,2.2].forEach(z=>{g.add(mesh(new THREE.BoxGeometry(12,.06,1.6),std('#c9a878'),[0,.08,-4.5+z],false));[-6,0,6].forEach(x=>g.add(mesh(new THREE.BoxGeometry(.06,.07,1.6),std('#ffffff'),[x,.1,-4.5+z],false)))});
   const tgt=group(g,[-6.4,0,-1]);tgt.add(mesh(new THREE.BoxGeometry(.2,2.2,1.4),std('#efe6d6'),[0,1.4,0]));tgt.add(mesh(new THREE.CircleGeometry(.4,20),std('#a8323e'),[.11,1.6,0],false).rotateY(PI/2));
   const fc=group(g,[0,0,.4]);for(let x=-7;x<=7;x+=1)if(Math.abs(x)>2.5)fc.add(mesh(new THREE.BoxGeometry(.08,1.4,.08),dark,[x,.7,0]));fc.add(mesh(new THREE.BoxGeometry(5,.08,.08),dark,[-4.8,1.35,0]));fc.add(mesh(new THREE.BoxGeometry(5,.08,.08),dark,[4.8,1.35,0]))},
  destreza:g=>{const ochre=std('#e3cfa4'),b=group(g,[0,0,-15]);b.add(mesh(new THREE.BoxGeometry(16,7,9),ochre,[0,3.5,0]));const rf=mesh(gableGeo(9.8,3.2,16.6),std('#b5603a'),[0,7,0]);rf.rotation.y=PI/2;b.add(rf);
   for(let k=-3;k<=3;k++){b.add(mesh(new THREE.BoxGeometry(.9,4.2,1),ochre,[k*2.3-1.15,2.1,5]));const ar=mesh(new THREE.CylinderGeometry(1.15,1.15,.3,18,1,false,0,PI),std('#3a2c22'),[k*2.3,3.4,4.62]);ar.rotation.x=PI/2;b.add(ar)}b.add(mesh(new THREE.BoxGeometry(17,1.2,1.2),ochre,[0,5,5]));b.add(mesh(new THREE.BoxGeometry(16,4,.2),std('#3a2c22'),[0,1.7,4.4]));
   g.add(mesh(new THREE.CircleGeometry(7.2,44).rotateX(-PI/2),std('#e8d6a8'),[0,.04,-4.5],false));
   const lm=std('#5a3a20');const ring=mesh(new THREE.RingGeometry(3.8,3.95,64).rotateX(-PI/2),lm,[0,.07,-4.5],false);g.add(ring);[[0,180],[45,225],[90,270],[135,315],[45,135],[135,225],[225,315],[315,405]].forEach(([a,b2])=>{const p1=[Math.cos(a*D2R)*3.9,.07,-4.5+Math.sin(a*D2R)*3.9],p2=[Math.cos(b2*D2R)*3.9,.07,-4.5+Math.sin(b2*D2R)*3.9];g.add(tube([p1,p2],.035,lm,2))});
   const tr=group(g,[5.5,0,-9]);tr.add(mesh(new THREE.CylinderGeometry(.25,.35,2.6,8),wood,[0,1.3,0]));tr.add(mesh(new THREE.SphereGeometry(2,14,10),std('#3f6a32'),[0,3.6,0]));tr.add(inst(new THREE.SphereGeometry(.14,6,5),std('#ff9a2a'),24,m=>{const a=rnd()*TAU,e=rr(-.6,.9);m.position.set(Math.cos(a)*Math.cos(e)*1.95,3.6+Math.sin(e)*1.95,Math.sin(a)*Math.cos(e)*1.95)}))},
  montante:g=>{const b=group(g,[0,0,-15]);b.add(mesh(new THREE.BoxGeometry(15,9,10),new THREE.MeshStandardMaterial({map:timberTex(),roughness:.9}),[0,4.5,0]));const rf=mesh(gableGeo(11.5,7.5,16),std('#4a3a34'),[0,9,0]);rf.rotation.y=PI/2;b.add(rf);b.add(mesh(new THREE.BoxGeometry(3.2,4.2,.3),wood,[0,2.1,5.05]));
   g.add(mesh(new THREE.CircleGeometry(7.2,40).rotateX(-PI/2),std('#7a6a52'),[0,.04,-4.5],false));
   [-5.5,-3.8].forEach(x=>{g.add(mesh(new THREE.CylinderGeometry(.18,.2,2.2,10),std('#8a6a48'),[x,1.1,-8.6]));g.add(mesh(new THREE.CylinderGeometry(.26,.26,.8,10),std('#5a4030'),[x,1.3,-8.6]))});
   const lg=mesh(new THREE.CylinderGeometry(.5,.55,3.6,12),std('#6b4a32'),[4.5,.5,-8.5]);lg.rotation.z=PI/2;g.add(lg);
   const sk=group(g,[5.5,0,-2.5],-.6);sk.add(mesh(new THREE.SphereGeometry(1.1,14,10).scale(1.3,.9,1),std('#e8e0cc'),[0,1,0]));[-1,1].forEach(z=>{const h2=mesh(new THREE.ConeGeometry(.22,1.6,8),std('#e8e0cc'),[.4,1.6,z*.7]);h2.rotation.set(z*.6,0,-.5);sk.add(h2)});sk.add(mesh(new THREE.BoxGeometry(1.6,.5,1.4),dark,[-.4,.25,0]));
   const rk=group(g,[-6.3,0,-2]);rk.add(mesh(new THREE.BoxGeometry(.2,2.4,2.4),wood,[0,1.2,0]));for(let k=-1;k<=1;k++)rk.add(mesh(new THREE.BoxGeometry(.06,1.9,.08),std('#cfd6de',{metalness:.5,roughness:.3}),[.18,1.3,k*.7]))},
  kazekiri:g=>{const b=group(g,[0,0,-15]);b.add(mesh(new THREE.BoxGeometry(16,9,10),std('#585c66',{roughness:.6}),[0,4.5,0]));b.add(mesh(new THREE.BoxGeometry(13,6,.2),winMat('#bfe8ff','#9f7aff',1.6),[0,4.4,5.05],false));b.add(mesh(new THREE.BoxGeometry(16.2,.3,.3),glowM('#b38aff',2.4),[0,9.1,5.1],false));b.add(mesh(new THREE.BoxGeometry(6,3.5,6),std('#2a2e3a',{metalness:.4,roughness:.3}),[-4,10.75,-1]));
   const scr=mesh(new THREE.PlaneGeometry(6.4,3.6),new THREE.MeshBasicMaterial({map:screenTex()}),[3.6,5.6,-9.4],false);scr.rotation.y=0;g.add(scr);g.add(mesh(new THREE.BoxGeometry(6.8,4,.3),dark,[3.6,5.6,-9.6]));g.add(mesh(new THREE.BoxGeometry(.3,3.8,.3),dark,[3.6,1.9,-9.6]));
   g.add(mesh(new THREE.PlaneGeometry(14,10).rotateX(-PI/2),std('#9a9ca4'),[0,.04,-4.5],false));[[-5,.5,-1.5,2,1,1.6],[-5.6,1.2,-3.3,1.4,2.4,1.4],[-3.6,.35,-8.2,2.4,.7,1.6],[5.6,.8,-2,1.2,1.6,3]].forEach(([x,y,z,a,b2,c])=>g.add(mesh(new THREE.BoxGeometry(a,b2,c),std(any(['#3a3e48','#c8c2b8','#6a4aa8'])),[x,y,z])))}};
 const SIDE=[-1,1,-1,1,-1],ZC=[-6,-24,-42,-60,-78];
 EL.SCHOOLS.forEach((sc,k)=>{const sd=SIDE[k],g=group(s,[sd*7.4,0,ZC[k]],sd<0?PI/2:-PI/2);COMP[sc.id](g);
  // estandarte (nobori) no portão
  const pole=group(g,[-7.2,0,.4]);pole.add(mesh(new THREE.CylinderGeometry(.12,.14,9,8),std('#3a2a1a'),[0,4.5,0]));const nb=mesh(new THREE.PlaneGeometry(1.9,5.6),new THREE.MeshStandardMaterial({map:noboriTex(sc),side:THREE.DoubleSide,roughness:.85}),[1.05,5.6,0],false);pole.add(nb);(w.flags=w.flags||[]).push(nb);
  // o par que treina a primeira técnica e um aluno solo
  const T=TECH[TECHS[sc.id][0]],a=makeRig(sc.id,worldSet(sc.id),false,PRESET[sc.id]),b=makeRig(sc.id,worldSet(sc.id,1),false,PRESET[sc.id]);a.g.position.set(-1.05,0,-4.2);b.g.position.set(1.05,0,-4.2);b.g.rotation.y=PI;g.add(a.g,b.g);
  const c2=makeRig(sc.id,worldSet(sc.id,1),false,PRESET[sc.id]);c2.g.position.set(sc.id==='montante'?-6.68:-4.6,0,sc.id==='montante'?-8.6:-8);g.add(c2.g);
  const loopK=ks=>{const K=prep(ks.concat([[ks[ks.length-1][0]+.8,X(ks[0][1],{st:undefined,hit:undefined})]]));return K};
  NPC.push({R:a,K:loopK(T.hero),o:k*.7,g},{R:b,K:loopK(T.rival),o:k*.7,g},{R:c2,K:loopK(DRILL[sc.id].k),o:k*1.3+.4,g});
  pick(w,g,'esc-'+sc.id);const cw=V(sd<0?14:-14,5,7);
  hot(w,{id:'esc-'+sc.id,name:sc.name,at:anchor(g,0,3.2,-5),cam:[cw.x,cw.y,cw.z],lore:'escola-'+sc.id,acts:[{l:'Abrir em mangá',f:()=>EL.openManga(sc.id)}]})});
 // a Forja no fim da rua
 const fg=group(s,[0,0,-100]);fg.add(mesh(new THREE.CylinderGeometry(9,9.5,.5,8),std('#6f6a62',{flatShading:true}),[0,.25,0]));[[-6.6,-6],[-1.8,-6],[-6.6,-1.2],[-1.8,-1.2]].forEach(([x,z])=>fg.add(mesh(new THREE.BoxGeometry(.4,4.4,.4),dark,[x,2.6,z])));const shed=mesh(new THREE.BoxGeometry(5.8,.3,6),std('#3a2c26'),[-4.2,4.9,-3.6]);shed.rotation.x=.12;fg.add(shed);
 fg.add(mesh(new THREE.BoxGeometry(3.4,2.6,2.6),std('#4a4040'),[-4.2,1.6,-3.5]));fg.add(mesh(new THREE.BoxGeometry(1.4,1,.2),glowM('#ff7a2a',3),[-4.2,1.5,-2.15],false));const fire=new THREE.PointLight('#ff8a3a',2.2,18);fire.position.set(-4.2,2,-1.5);fg.add(fire);
 const anv=group(fg,[3.6,0,-2.6]);anv.add(mesh(new THREE.BoxGeometry(.7,.9,.7),dark,[0,.95,0]),mesh(new THREE.BoxGeometry(1.5,.45,.6),std('#2f3036',{metalness:.5,roughness:.4}),[0,1.6,0]));
 fg.add(mesh(new THREE.CylinderGeometry(1.1,1.4,1.6,12),std('#bdb3a2'),[0,1.3,1.2]));
 const mon=group(fg,[0,4.4,1.2]);const FS={g:null};
 FG.w={rebuild(){if(FS.g)mon.remove(FS.g);FS.g=buildSword(FG.st,{blade:std('#e6ecf4',{metalness:.55,roughness:.2}),metal:std('#c9a35a',{metalness:.55,roughness:.3}),d:std('#2a1d1a',{roughness:.9}),w:std('#e8dcc0'),glow:glowM('#7fd8ff',2.6)},{shadow:true});FS.g.children.forEach(p=>p.traverse(m=>{if(m.isMesh&&m.visible===false)m.visible=true}));FS.g.scale.setScalar(7);mon.add(FS.g);pick(w,FS.g,'forja')}};FG.w.rebuild();
 pick(w,fg,'forja');hot(w,{id:'forja',name:'Forja da Lâmina',at:anchor(fg,0,7.4,1.2),cam:[7.5,-.6,10.5],f:openForge});
 hot(w,{id:'rua',name:'Rua das Lâminas',at:[0,11,14],cam:[10,8,22],lore:'escolas-lamina'});
 w.acts=[{l:'Forja da Lâmina',icon:'gem',f:()=>selectHot('forja')},{l:'Vista geral',icon:'map',f:goHome},{l:'Voltar à Academia',icon:'up',f:()=>go('academia')}];
 const camP=V(0,0,0),wp2=V(0,0,0);
 w.update=(dt,now)=>{const T=performance.now()/1000;wk.update(now);mon.rotation.y=T*.35;mon.position.y=4.4+Math.sin(T*.9)*.15;
  if(FS.g){const ex=FG.ex?1:0;FS.g.userData.e=(FS.g.userData.e||0)+(ex-(FS.g.userData.e||0))*Math.min(1,dt*4);const e=FS.g.userData.e,P=FS.g.userData.P;P.lamina.position.y=e*.22;P.guarda.position.y=e*.06;P.cabo.position.y=-e*.05;P.pomo.position.y=-e*.18}
  w.flags.forEach((f,i)=>{f.rotation.y=Math.sin(T*.8+i)*.15});
  camP.copy(camera.position);NPC.forEach(n=>{n.g.getWorldPosition(wp2);if(wp2.distanceTo(camP)>85)return;const K=n.K,t=(T+n.o)%K.dur;poseRig(n.R,K,t)})};
}});
})();
