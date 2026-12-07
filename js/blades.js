/* Via Marcial: lutadores 3D com corpo articulado (lâminas, mãos vazias, bastão e lança), o mangá em nanquim de cada volume e a Forja da Lâmina. */
(()=>{
const D2R=PI/180,EU=new THREE.Euler(),QT=new THREE.Quaternion(),MT=new THREE.Matrix4();
const T1=V(0,0,0),T2=V(0,0,0),T3=V(0,0,0),T4=V(0,0,0),T5=V(0,0,0),T6=V(0,0,0),T7=V(0,0,0);
const GC={},G=(k,f)=>GC[k]||(GC[k]=f());
const dirA=(az,el,o)=>o.set(Math.cos(el*D2R)*Math.cos(az*D2R),Math.sin(el*D2R),Math.cos(el*D2R)*Math.sin(az*D2R));

/* ================= NANQUIM: hachura por luz e contorno de espessura constante ================= */
const INKU={uDpr:{value:1},uInv:{value:0}};
const INKV=`varying vec3 vN;varying vec3 vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=-mv.xyz;gl_Position=projectionMatrix*mv;}`;
const INKF=`uniform float uTone,uDpr,uInv,uKeep,uCol0,uAlpha,uMode;uniform vec3 uCol;varying vec3 vN;varying vec3 vV;
float hl(vec2 p,float a,float w){float f=abs(fract(dot(p,vec2(cos(a),sin(a))))-.5)*2.;return smoothstep(w-.2,w+.2,f);}
float dots(vec2 p,float r){p=mat2(.7071,-.7071,.7071,.7071)*p;float d=length(fract(p)-.5);return smoothstep(r-.07,r+.07,d);}
void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 v=normalize(vV);float d=dot(n,normalize(vec3(-.45,.72,.55)));float L=d*.5+.5,t=uTone,rim=1.-abs(dot(n,v));
vec2 p=gl_FragCoord.xy/(3.7*uDpr);p+=vec2(sin(p.y*.83+p.x*.11),cos(p.x*.71-p.y*.07))*.13;float w=1.;
if(uKeep>.5||uAlpha>.5){float l=L*t;if(uInv>.5&&uKeep<.5&&uCol0<.5)l=1.18-l;
 if(l<.6)w=min(w,hl(p,.79,.3));if(l<.43)w=min(w,hl(p,-.79,.36));if(l<.28)w=min(w,hl(p*1.35,0.,.55));if(l<.16)w=0.;if(rim>.86&&l>.3)w=1.;}
else if(t>=1.){float l=L*t;
 if(l<.56)w=min(w,hl(p,.79,.4));if(l<.36)w=min(w,hl(p,-.79,.44));if(l<.17)w=0.;if(rim>.9&&l>.25)w=1.;}
else if(t>=.5){float r=.13+.42*(1.-t);if(L<.47)r+=.11;w=dots(p*1.12,r);if(L<.3)w=min(w,hl(p,.79,.46));if(L>.88&&uMode<1.5)w=1.;}
else{w=0.;if(uMode>2.5){float b=n.y+sin(gl_FragCoord.x/(2.2*uDpr)+gl_FragCoord.y/(7.*uDpr))*.07;if(b>.4&&b<.5&&dot(n,v)>.5)w=1.;}else if(uMode>1.5&&t>.1&&n.y<-.3)w=dots(p*1.3,.34);if(uMode<1.5){
 if(uMode>.5){float b=n.y+sin(gl_FragCoord.x/(2.6*uDpr)+gl_FragCoord.y/(9.*uDpr))*.06;if(b>.28&&b<.5&&dot(n,v)>.3)w=1.;}
 else if(L>.8)w=1.-hl(p,.79,.26);
 if(rim>.8&&L>.22)w=1.;}}
vec3 ink=mix(vec3(.035),vec3(.94),uInv);
if(uAlpha>.5){if(w>.9)discard;gl_FragColor=vec4(ink,1.-w);return;}
vec3 paper=uCol0>.5?uCol:mix(vec3(1.),vec3(.05),uInv*(1.-uKeep));if(uKeep>.5&&uInv>.5)ink=vec3(.05);
gl_FragColor=vec4(mix(ink,paper,w),1.);}`;
function inkMat(tone,o={}){return new THREE.ShaderMaterial({uniforms:{uTone:{value:tone},uDpr:INKU.uDpr,uInv:INKU.uInv,uKeep:{value:o.keep?1:0},uCol0:{value:o.col?1:0},uCol:{value:C(o.col||'#fff')},uAlpha:{value:o.alpha?1:0},uMode:{value:o.mode||0}},vertexShader:INKV,fragmentShader:INKF,side:o.side||THREE.FrontSide,transparent:!!o.alpha,depthWrite:!o.alpha})}
const OUTU={uPx:{value:2},uRes:{value:new THREE.Vector2(800,600)},uInv:INKU.uInv};
const OUTM=new THREE.ShaderMaterial({uniforms:OUTU,side:THREE.BackSide,
 vertexShader:`uniform float uPx;uniform vec2 uRes;void main(){vec4 c=projectionMatrix*modelViewMatrix*vec4(position,1.);vec3 vn=normalize(normalMatrix*normal);vec2 cn=(projectionMatrix*vec4(vn,0.)).xy;float L=length(cn);float lit=dot(vn,normalize(vec3(-.45,.72,.55)));float hs=fract(sin(dot(position,vec3(12.9898,78.233,37.719)))*43758.5453);float w=uPx*(1.2-.5*lit)*(.82+.36*hs);if(L>1e-5)c.xy+=cn/L*w/uRes*2.*c.w;gl_Position=c;}`,
 fragmentShader:`uniform float uInv;void main(){gl_FragColor=vec4(vec3(mix(.03,.94,uInv)),1.);}`});
let INK=null;
function inkSet(){return INK||(INK={skin:inkMat(1.12),face:inkMat(1.4),w:inkMat(1.14),l:inkMat(.84),m:inkMat(.54),d:inkMat(.36),hair:inkMat(.2,{mode:1}),hairL:inkMat(1.04,{mode:1}),red:inkMat(1,{col:'#c8102e'}),blade:inkMat(1.75,{keep:1}),metal:inkMat(.92),glow:inkMat(2.2,{keep:1}),eyeW:inkMat(2.6,{keep:1}),eye:inkMat(.3,{mode:2}),line:inkMat(.02,{mode:2}),hl:inkMat(2.6,{keep:1})})}
const WSETS={};
/* mundo 3D: sombreado em faixas (cel shading), como num anime */
const GRAD=(()=>{const d=new Uint8Array([128,128,128,255,255,255,255,255]);const t=new THREE.DataTexture(d,2,1,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;return t})();
const toon=(c,o={})=>new THREE.MeshToonMaterial(Object.assign({color:c,gradientMap:GRAD},o));
function worldSet(id,alt){const k=id+(alt?'b':'a');if(WSETS[k])return WSETS[k];const sc=EL.SCHOOLS.concat(EL.ARTS||[]).find(s=>s.id===id),c0=sc?sc.color:'#666',c=alt?C(c0).multiplyScalar(.6).getStyle():c0;
 return WSETS[k]={skin:toon(any(SKIN)),w:toon('#f1ebdf'),l:toon('#bdb2a0'),m:toon(c),d:toon(alt?'#3a3440':'#24252e'),hair:toon('#2a1a10'),red:toon('#c0182e'),blade:std('#dfe6ee',{metalness:.55,roughness:.25}),metal:std('#b09a6a',{metalness:.5,roughness:.35}),glow:glowM('#7fd8ff',2.4),
  eyeW:new THREE.MeshBasicMaterial({color:'#fbfaf6'}),eye:toon('#3a3a46'),line:new THREE.MeshBasicMaterial({color:'#1d1616'}),hl:new THREE.MeshBasicMaterial({color:'#ffffff'})}}

/* ================= ESPADAS (cabo na origem, lâmina em +Y, fio em +Z) ================= */
const BLADES={curva:{n:'Curva',L:.72,w:.031,s:.024,k:1},fina:{n:'Reta fina',L:.88,w:.015,s:0,k:0},rapieira:{n:'Rapieira',L:1,w:.022,s:0,k:0},longa:{n:'Longa',L:.95,w:.045,s:0,k:0},elisiana:{n:'Elisiana',L:.8,w:.034,s:.017,k:1},
 bo:{n:'Bastão',L:1.12,w:.03,s:0,k:0,pole:1,back:.66},lanca:{n:'Lança',L:1.32,w:.05,s:0,k:0,pole:2,back:.82},faca:{n:'Faca',L:.2,w:.026,s:0,k:0,knife:1},nada:{n:'Sem arma',L:.02,w:.01,s:0,k:0,none:1}};
const SWB={};['curva','fina','rapieira','longa','elisiana'].forEach(k=>SWB[k]=BLADES[k]);
const GUARDS={tsuba:'Tsuba',copo:'Copo',aneis:'Anéis',cruz:'Cruz',cesto:'Cesto'};
const GRIPS={curta:['Curta',.13],media:['Mão e meia',.2],longa:['Longa',.28]};
const POMS={kashira:'Kashira',pera:'Pera',disco:'Disco'};
const CORES={aco:'Aço',elisita:'Elisita'};
const PRESET={shiokaze:{b:'curva',g:'tsuba',h:'longa',p:'kashira',c:'aco'},salle:{b:'fina',g:'copo',h:'curta',p:'pera',c:'aco'},destreza:{b:'rapieira',g:'aneis',h:'curta',p:'pera',c:'aco'},montante:{b:'longa',g:'cruz',h:'longa',p:'disco',c:'aco'},kazekiri:{b:'elisiana',g:'cesto',h:'media',p:'pera',c:'elisita'},
 neido:{b:'nada',g:'tsuba',h:'curta',p:'kashira',c:'aco'},cadetes:{b:'lanca',g:'tsuba',h:'longa',p:'kashira',c:'aco'},nada:{b:'nada',g:'tsuba',h:'curta',p:'kashira',c:'aco'},bo:{b:'bo',g:'tsuba',h:'longa',p:'kashira',c:'aco'},lanca:{b:'lanca',g:'tsuba',h:'longa',p:'kashira',c:'aco'},faca:{b:'faca',g:'tsuba',h:'curta',p:'kashira',c:'aco'}};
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
 if(B.none||B.pole||B.knife){['lamina','guarda','cabo','pomo'].forEach(part);
  if(B.pole){const top=B.pole===2?B.L-.26:B.L,bk=B.back;add(P.cabo,G('shaft'+pr.b,()=>new THREE.CylinderGeometry(.016,.019,top+bk,10).translate(0,(top-bk)/2,0)),M.l);
   add(P.guarda,G('pring',()=>new THREE.CylinderGeometry(.022,.022,.05,10)),M.metal,[0,top-.02,0]);add(P.pomo,G('pbutt',()=>new THREE.ConeGeometry(.02,.08,8).rotateX(PI)),M.metal,[0,-bk-.035,0]);
   if(B.pole===2)add(P.lamina,G('leaf',()=>new THREE.SphereGeometry(1,12,10).scale(.012,.15,.048).translate(0,.12,0)),M.blade,[0,top,0]);
   else{add(P.lamina,G('pcap',()=>new THREE.CylinderGeometry(.021,.021,.07,10)),M.metal,[0,top-.035,0]);add(P.cabo,G('pwrap',()=>new THREE.CylinderGeometry(.021,.021,.16,10)),M.d,[0,0,0])}}
  else if(B.knife){add(P.lamina,G('bl'+pr.b,()=>bladeGeo(B)),M.blade);add(P.cabo,G('kgrip',()=>new THREE.CylinderGeometry(.014,.016,.11,10)),M.d,[0,GY-.045,0]);add(P.guarda,G('kgd',()=>new THREE.BoxGeometry(.012,.012,.06)),M.metal,[0,GY,0])}
  g.userData={P,L:B.L,gl,pr};return g}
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

/* ================= FIGURA ARTICULADA (estilo anime) ================= */
function limbGeo(L,r0,r1,bul=.12,seg=12){const p=[];for(let i=0;i<=4;i++){const a=-PI/2+i/4*PI/2;p.push(new THREE.Vector2(Math.max(.001,Math.cos(a)*r0),Math.sin(a)*r0))}
 for(let i=1;i<8;i++){const t=i/8;p.push(new THREE.Vector2(lerp(r0,r1,t)*(1+bul*Math.sin(t*PI)),t*L))}
 for(let i=0;i<=4;i++){const a=i/4*PI/2;p.push(new THREE.Vector2(Math.max(.001,Math.cos(a)*r1),L+Math.sin(a)*r1))}return new THREE.LatheGeometry(p,seg)}
const ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const MX=(p,q,s)=>new THREE.Matrix4().compose(V(...p),q||new THREE.Quaternion(),V(...(s||[1,1,1])));
const QE=(x,y,z)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z));
/* junta várias geometrias numa só (menos chamadas de desenho) */
function mergeG(list){let nv=0,ni=0;const cs=list.map(([g,m])=>{const c=g.clone();if(m)c.applyMatrix4(m);nv+=c.attributes.position.count;ni+=c.index?c.index.count:c.attributes.position.count;return c});
 const P=new Float32Array(nv*3),N=new Float32Array(nv*3),I=new Uint32Array(ni);let vo=0,io=0;
 cs.forEach(c=>{const p=c.attributes.position,n=c.attributes.normal;P.set(p.array,vo*3);N.set(n.array,vo*3);if(c.index)for(let k=0;k<c.index.count;k++)I[io++]=c.index.getX(k)+vo;else for(let k=0;k<p.count;k++)I[io++]=k+vo;vo+=p.count;c.dispose()});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setIndex(new THREE.BufferAttribute(I,1));return g}
/* cabeça de anime: crânio redondo, queixo fino e um pouco à frente */
function headGeo(fem){const g=new THREE.SphereGeometry(.1,26,20),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const u=y/.1;
 if(u<0){const k=-u;z*=fem?1-.5*Math.pow(k,1.5):(k<.5?1-.08*k/.5:.92-.55*Math.pow((k-.5)/.5,1.15));x*=1-.2*k;if(x>0)x+=.022*k*k;y*=fem?1.08:1.14}else{y*=1.06;z*=.94}
 if(x<0)x*=1.06;p.setXYZ(i,x*1.02,y,z*.95)}g.computeVertexNormals();return g}
/* mechas de cabelo: cones curvados, juntados numa só malha por penteado */
function clumpGeo(r,L,bend){const g=new THREE.ConeGeometry(r,L,6,4,false);g.translate(0,L/2,0);g.scale(.62,1,1.28);const p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getY(i)/L;p.setX(i,p.getX(i)+bend*L*t*t)}g.computeVertexNormals();return g}
function basisM(pos,dir,bd){const y=dir.clone().normalize(),x=bd.clone().addScaledVector(y,-bd.dot(y));if(x.lengthSq()<1e-6)x.set(1,0,0).addScaledVector(y,-y.x);x.normalize();const z=V(0,0,0).crossVectors(x,y);return new THREE.Matrix4().makeBasis(x,y,z).setPosition(pos)}
function hairGeo(style,seed,fem){let sd=seed*7919+13;const R=()=>(sd=sd*16807%2147483647)/2147483647,rr2=(a,b)=>a+(b-a)*R();
 const L=[[new THREE.SphereGeometry(.114,22,14,0,TAU,0,PI*.6).scale(1.05,1.08,.99),MX([-.012,.012,0],QE(0,0,.5))]];
 const at=(az,el,rad=.1)=>{const a=az*D2R,e=el*D2R;return V(Math.cos(e)*Math.cos(a)*rad*1.02,Math.sin(e)*rad*1.08+.012,Math.cos(e)*Math.sin(a)*rad*.96)};
 const cl=(az,el,dir,len,r,bend,bd)=>{const p=at(az,el);L.push([clumpGeo(r,len,bend),basisM(p,dir,bd||V(-1,0,0))])};
 const bangs=(n,len,sw)=>{for(let i=0;i<n;i++){const az=-38+i*76/(n-1)+rr2(-3,3),mid=1-Math.abs(az)/38;cl(az,rr2(44,56),V(.62+rr2(0,.2),-1,az*.009+sw),len*rr2(.8,1.05)*(1-mid*.3),.022,.3,V(1,0,0))}};
 const side=(len)=>[-1,1].forEach(s=>cl(84*s,rr2(5,15),V(.15,-1,s*.25),len,.024,.2,V(1,0,0)));
 if(style==='spiky'){for(let i=0;i<26;i++){const az=rr2(-160,160);if(Math.abs(az)<38){i--;continue}const el=rr2(10,82),n=at(az,el).normalize();cl(az,el,n.add(V(-.35,.55,0)),rr2(.13,.21),rr2(.03,.042),rr2(-.3,.3),V(rr2(-1,1),0,rr2(-1,1)))}bangs(5,.1,0);side(.07)}
 else if(style==='messy'){for(let i=0;i<28;i++){const az=rr2(-170,170);if(Math.abs(az)<36){i--;continue}const el=rr2(5,85),n=at(az,el).normalize();cl(az,el,n.add(V(rr2(-.6,.3),rr2(-.2,.5),rr2(-.4,.4))),rr2(.08,.14),rr2(.03,.04),rr2(-.5,.5),V(rr2(-1,1),rr2(-1,1),rr2(-1,1)))}bangs(6,.085,0);side(.06)}
 else if(style==='neat'){for(let i=0;i<16;i++){const az=rr2(-175,175);if(Math.abs(az)<40){i--;continue}const el=rr2(15,75);cl(az,el,V(-1,-.25,Math.sin(az*D2R)*.5),rr2(.09,.13),.034,.15,V(0,1,0))}for(let i=0;i<4;i++)cl(-26+i*16,rr2(42,56),V(.25,-.55,.9),.12,.028,.3,V(1,0,0));side(.07)}
 else if(style==='short'){for(let i=0;i<14;i++){const az=rr2(-170,170),el=rr2(10,85),n=at(az,el).normalize();cl(az,el,n.add(V(-.3,.3,0)),rr2(.04,.065),.03,0,null)}bangs(4,.05,0)}
 else if(style==='wild'){for(let i=0;i<22;i++){const az=rr2(-170,170);if(Math.abs(az)<38){i--;continue}const el=rr2(0,78),n=at(az,el).normalize();cl(az,el,n.add(V(-.9,.15,0)),rr2(.15,.24),rr2(.032,.044),rr2(-.4,.1),V(0,1,0))}bangs(5,.11,0);side(.1)}
 else if(style==='long'){for(let i=0;i<14;i++){const az=rr2(110,250),el=rr2(-5,55);cl(az,el,V(-.25,-1,Math.sin(az*D2R)*.2),rr2(.22,.3),rr2(.036,.046),.15,V(-1,0,0))}
  for(let i=0;i<8;i++){const az=rr2(-160,160);if(Math.abs(az)<40){i--;continue}cl(az,rr2(30,80),V(-.6,-.5,Math.sin(az*D2R)*.6),.1,.034,.1,null)}
  [-1,1].forEach(s=>{cl(78*s,rr2(10,25),V(.1,-1,s*.15),.2,.03,.15,V(1,0,0));cl(62*s,rr2(20,30),V(.25,-1,s*.1),.17,.026,.2,V(1,0,0))});bangs(5,.1,.1)}
 return mergeG(L)}
function torsoGeo(o){const pts=[[.001,-.03],[.112,0],[.106,.08],[.112,.16],[.138,.25],[.156,.32],[.163,.38],[.148,.43],[.085,.465],[.001,.49]];const g=new THREE.LatheGeometry(pts.map(a=>new THREE.Vector2(a[0],a[1])),24),p=g.attributes.position;
 for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const sh=ss(.22,.4,y)*(1-ss(.43,.48,y));z*=(o.fem?.96:1.04)+sh*(o.fem?.1:.34)+(y<.14?(o.fem?.06:-.07):0);x*=o.q?.82:.7;
  if(x>0){const ch=Math.exp(-Math.pow((y-.31)/.065,2))*Math.exp(-Math.pow((Math.abs(z)-.062)/.05,2));x+=ch*(o.fem?.04:.024)}if(o.q)z*=1.04;p.setXYZ(i,x,y,z)}g.computeVertexNormals();return g}
/* traços de anatomia no peito nu: peitoral, esterno, abdômen e clavículas */
const SRC=new THREE.Raycaster(),SRM=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
function surfX(geo,y,z){SRM.geometry=geo;SRC.set(V(1,y,z),V(-1,0,0));const h=SRC.intersectObject(SRM);return h.length?h[0].point.x:.1}
function musGeo(tg){const L=[],st=(y,z,w,h,a)=>L.push([new THREE.BoxGeometry(.006,h,w),MX([surfX(tg,y,z)+.0015,y,z],QE(a,0,0))]);
 [-1,1].forEach(s=>{st(.285,s*.06,.07,.0055,s*-.32);st(.302,s*.112,.03,.005,s*-1.1);st(.415,s*.055,.06,.0045,s*.18);
  [.2,.155,.11].forEach((y,i)=>st(y,s*.032,.026-i*.002,.004,s*-.12));st(.18,s*.088,.004,.06,0)});
 st(.24,0,.0045,.11,0);return mergeG(L)}
/* alça transversal de uniforme de herói, colada no peito */
function strapGeo(tg){const pts=[];for(let i=0;i<=8;i++){const t=i/8,y=.08+.36*t,z=-.13+.25*t;pts.push(V(surfX(tg,y,z)+.007,y,z))}return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.011,6).scale(1,1,1)}
/* traços de músculo nos braços nus */
function armMus(fore,out){const L=[];if(fore)L.push([new THREE.BoxGeometry(.0045,.09,.0045),MX([.037,.11,out*.016],QE(0,0,.12))]);
 else{L.push([new THREE.BoxGeometry(.05,.0045,.0045),MX([0,.085,out*.067],QE(0,0,.35))]);L.push([new THREE.BoxGeometry(.0045,.075,.0045),MX([.062,.17,-out*.018])])}return mergeG(L)}
function fistGeo(s,big){const k=big?1.5:1.14;return mergeG([[new THREE.SphereGeometry(1,12,10),MX([0,.04*k,0],null,[.026*k,.044*k,.034*k])],[new THREE.CylinderGeometry(.018*k,.018*k,.058*k,10).rotateX(PI/2),MX([.016*k,.07*k,0])],[new THREE.CylinderGeometry(.009*k,.011*k,.045*k,8),MX([.02*k,.05*k,-s*.03*k],QE(0,0,-.9))]])}
function shoeGeo(){return mergeG([[new THREE.SphereGeometry(1,14,10),MX([-.01,.06,0],null,[.044,.118,.047])],[new THREE.BoxGeometry(.014,.21,.07),MX([-.05,.06,0])]])}
/* ===== rosto de anime: olhos, sobrancelhas e boca desenhados em 2D e aplicados na cabeça 3D =====
   cada pixel guarda: vermelho = tom (0 tinta, 255 papel), verde = íris, azul = interior da boca */
const FPAR={shiokaze:{w:37,h:46,tilt:.32,iris:.84,lash:8,bA:.4,heavy:6},
 salle:{w:39,h:54,tilt:.14,iris:1,lash:8,bA:.05,ar:8},
 destreza:{w:36,h:42,tilt:.06,iris:.8,lash:7,bA:.18,ar:11,heavy:9},
 montante:{w:33,h:38,tilt:.12,iris:.74,lash:7,bA:.6},
 kazekiri:{w:39,h:50,tilt:.36,iris:.9,lash:8,bA:.42},
 neido:{w:39,h:54,tilt:0,iris:1,lash:7,bA:-.05},
 cadetes:{w:37,h:47,tilt:.12,iris:.88,lash:7,bA:.3},
 rival:{w:36,h:44,tilt:.28,iris:.82,lash:8,bA:.55},
 rivalN:{w:36,h:44,tilt:.2,iris:.82,lash:8,bA:.45},
 base:{w:37,h:47,tilt:.12,iris:.88,lash:7,bA:.25}};
const FCOL=(v,k)=>`rgb(${v|0},${k==='i'?255:0},${k==='m'?255:0})`,FINK=FCOL(10),FPAP=FCOL(255);
/* faixa que afina: segue a curva f(t) com espessura th(t) */
function ribbon(c,f,th,N=26,up=1){const A=[],B=[];for(let i=0;i<=N;i++){const t=i/N,p=f(t),q=f(Math.min(1,t+.02)),o=f(Math.max(0,t-.02));let nx=-(q[1]-o[1]),ny=q[0]-o[0];const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;if(ny*up>0){nx=-nx;ny=-ny}const w=th(t);A.push([p[0]+nx*w*.75,p[1]+ny*w*.75]);B.push([p[0]-nx*w*.25,p[1]-ny*w*.25])}
 c.beginPath();A.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));B.reverse().forEach(p=>c.lineTo(p[0],p[1]));c.closePath();c.fill()}
const bz=(a,b,d,e)=>t=>{const u=1-t;return[u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*d[0]+t*t*t*e[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*d[1]+t*t*t*e[1]]};
function lids(cx,cy,dir,P,op,lo){const w=P.w,h=P.h,I=[cx-dir*w,cy+h*.12],O=[cx+dir*w,cy-h*P.tilt*.9];
 return{I,O,top:bz(I,[cx-dir*w*.55,cy-h*op*1.1+(P.heavy||0)],[cx+dir*w*.5,cy-h*op*1.04],O),bot:bz(I,[cx-dir*w*.35,cy+h*(1-lo)*.96],[cx+dir*w*.45,cy+h*(1-lo)*.88],O)}}
function eyeOpen(c,cx,cy,dir,P,F,o){const L=lids(cx,cy,dir,P,o.op,o.lo),N=26;
 c.beginPath();for(let i=0;i<=N;i++){const p=L.top(i/N);i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])}for(let i=N;i>=0;i--){const p=L.bot(i/N);c.lineTo(p[0],p[1])}c.closePath();
 c.save();c.clip();c.fillStyle=FPAP;c.fill();
 c.strokeStyle=FCOL(150);c.lineWidth=1.5;for(let k=-70;k<70;k+=5){c.beginPath();c.moveTo(cx+k,cy-P.h*1.25);c.lineTo(cx+k+14,cy-P.h*.5);c.stroke()}// sombra da pálpebra
 if(!o.tiny){const s=o.iris||1,ix=cx+dir*P.w*.04,iy=cy+P.h*.07,rx=P.w*.6*P.iris*s,ry=P.h*.84*P.iris*s;
  const g=c.createLinearGradient(0,iy-ry,0,iy+ry);g.addColorStop(0,FCOL(12,'i'));g.addColorStop(.5,FCOL(38,'i'));g.addColorStop(1,FCOL(150,'i'));c.fillStyle=g;c.beginPath();c.ellipse(ix,iy,rx,ry,0,0,TAU);c.fill();
  c.fillStyle=FCOL(26,'i');for(let y=iy+ry*.1;y<iy+ry;y+=4)for(let x=ix-rx+((y/4|0)%2)*2;x<ix+rx;x+=4){c.beginPath();c.arc(x,y,.95,0,TAU);c.fill()}// retícula
  c.fillStyle=FCOL(5,'i');c.beginPath();c.ellipse(ix,iy-ry*.06,rx*.44,ry*.48,0,0,TAU);c.fill();
  c.strokeStyle=FCOL(230,'i');c.lineWidth=1.8;c.beginPath();c.ellipse(ix,iy,rx*.74,ry*.8,0,.55,PI-.55);c.stroke();
  c.strokeStyle=FINK;c.lineWidth=2.6;c.beginPath();c.ellipse(ix,iy,rx,ry,0,0,TAU);c.stroke();
  const hs=o.small?.55:1;c.fillStyle=FPAP;c.beginPath();c.ellipse(ix-rx*.34,iy-ry*.4,rx*.38*hs,ry*.25*hs,-.5,0,TAU);c.fill();c.beginPath();c.arc(ix+rx*.4,iy+ry*.34,rx*.14*hs,0,TAU);c.fill()}
 else{c.fillStyle=FINK;c.beginPath();c.ellipse(cx,cy+P.h*.05,P.w*.12,P.h*.15,0,0,TAU);c.fill();c.strokeStyle=FINK;c.lineWidth=1.4;c.beginPath();c.ellipse(cx,cy+P.h*.05,P.w*.3,P.h*.36,0,0,TAU);c.stroke()}
 c.restore();
 c.fillStyle=FINK;const lw=P.lash*(F?1.15:1);ribbon(c,L.top,t=>lw*(.3+.7*Math.pow(t,.8)));
 const O=L.O;c.beginPath();c.moveTo(O[0]-dir*lw*.6,O[1]-lw*.5);c.quadraticCurveTo(O[0]+dir*lw*.8,O[1]-lw*.2,O[0]+dir*lw*1.7,O[1]-lw*(F?1.6:.8));c.lineTo(O[0]-dir*lw*.2,O[1]+lw*.5);c.closePath();c.fill();// asa do cílio
 if(F)for(let k=0;k<3;k++){const p=L.top(.7+k*.1);c.strokeStyle=FINK;c.lineWidth=2.2;c.beginPath();c.moveTo(p[0],p[1]-2);c.quadraticCurveTo(p[0]+dir*7,p[1]-9-k*2,p[0]+dir*(13+k*3),p[1]-7-k*4);c.stroke()}
 c.strokeStyle=FINK;c.lineWidth=2.1;c.beginPath();for(let i=11;i<=N;i++){const p=L.bot(i/N);i>11?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])}c.stroke();// pálpebra de baixo
 c.lineWidth=1.4;c.beginPath();for(let i=7;i<=21;i++){const p=L.top(i/N);i>7?c.lineTo(p[0],p[1]-lw-5):c.moveTo(p[0],p[1]-lw-5)}c.stroke();// dobra
 if(o.tiny){c.lineWidth=1.6;for(let k=0;k<3;k++){const p=L.top(.3+k*.18);c.beginPath();c.moveTo(p[0],p[1]-lw-10);c.lineTo(p[0]+dir*3,p[1]-lw-18);c.stroke()}}}
function eyeShut(c,cx,cy,dir,P,F,kind){const w=P.w,h=P.h;c.fillStyle=FINK;const lw=P.lash*(F?1.1:.95);
 if(kind==='pain'){c.strokeStyle=FINK;c.lineCap='round';c.lineWidth=lw*.8;c.beginPath();c.moveTo(cx+dir*w*.9,cy-h*.42);c.lineTo(cx-dir*w*.6,cy+h*.02);c.lineTo(cx+dir*w*.9,cy+h*.36);c.stroke();c.lineCap='butt';return}
 const sg=kind==='happy'?-1:1,f=bz([cx-dir*w,cy+h*.05],[cx-dir*w*.4,cy+sg*h*.42],[cx+dir*w*.45,cy+sg*h*.38],[cx+dir*w,cy-h*P.tilt*.6]);ribbon(c,f,t=>lw*(.35+.65*t),22,sg);
 if(kind!=='happy')for(let k=0;k<3;k++){const p=f(.55+k*.18);c.strokeStyle=FINK;c.lineWidth=1.8;c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(p[0]+dir*(3+k*2),p[1]+7+k);c.stroke()}}
function brow(c,cx,by,dir,P,F,a,raise,worry){const w=P.w,I=[cx-dir*w*.95,by+a*26-worry*16-raise],Q=[cx+dir*w*1.12,by-a*5+7-raise+worry*8];
 const f=bz(I,[I[0]+dir*w*.6,I[1]-10-raise*.2+worry*4],[Q[0]-dir*w*.5,Q[1]-9],Q);c.fillStyle=FINK;ribbon(c,f,t=>(F?5:8.5)*(1-t*.75),20,1)}
function eyeCell(c,k,P,F){const cy=163,ez=F?.043:.041,xs=[(.1-ez)*1600,(.1+ez)*1600],by=cy-P.h-(F?30:24);
 xs.forEach((cx,j)=>{const dir=j?1:-1,ar=j?0:(P.ar||0);
  if(k===0){eyeOpen(c,cx,cy,dir,P,F,{op:1,lo:0});brow(c,cx,by,dir,P,F,P.bA,ar,0)}
  if(k===1){eyeOpen(c,cx,cy,dir,P,F,{op:.62,lo:.06});brow(c,cx,by+4,dir,P,F,P.bA*.85,ar,0)}
  if(k===2){eyeOpen(c,cx,cy,dir,P,F,{op:.6,lo:.24,iris:.96});brow(c,cx,by+8,dir,P,F,P.bA+.48,0,0)}
  if(k===3){eyeOpen(c,cx,cy,dir,P,F,{op:1.12,lo:0,tiny:1});brow(c,cx,by+2,dir,P,F,P.bA+.75,0,0)}
  if(k===4){eyeShut(c,cx,cy,dir,P,F,'blink');brow(c,cx,by+3,dir,P,F,P.bA,ar*.5,0)}
  if(k===5){eyeShut(c,cx,cy,dir,P,F,'happy');brow(c,cx,by-4,dir,P,F,P.bA-.25,4,0)}
  if(k===6){eyeOpen(c,cx,cy,dir,P,F,{op:1.2,lo:0,iris:.76,small:1});brow(c,cx,by-12,dir,P,F,-.25,6,0)}
  if(k===7){eyeShut(c,cx,cy,dir,P,F,'pain');brow(c,cx,by+4,dir,P,F,.35,0,1)}})}
function mouthCell(c,k,F){const mx=80,my=70,mw=F?11:14;c.fillStyle=c.strokeStyle=FINK;c.lineJoin='round';
 c.lineWidth=1.8;c.beginPath();c.moveTo(76,6);c.lineTo(81,21);c.lineTo(76,23);c.stroke();// nariz
 const line=(f,w)=>{c.fillStyle=FINK;ribbon(c,f,t=>w*(.45+.55*Math.sin(t*PI)),18,1)};
 if(k===0)line(bz([mx-mw,my],[mx-mw*.3,my+1.5],[mx+mw*.3,my+1.5],[mx+mw,my]),3.4);
 if(k===1){line(bz([mx-mw*1.1,my-3],[mx-mw*.4,my+5],[mx+mw*.4,my+5],[mx+mw*1.1,my-3]),3.4)}
 if(k===2){line(bz([mx-mw,my+1],[mx-mw*.2,my+2],[mx+mw*.5,my],[mx+mw*1.05,my-5]),3.4);c.lineWidth=1.8;c.beginPath();c.moveTo(mx+mw*1.05,my-5);c.lineTo(mx+mw*1.2,my-1);c.stroke()}
 if(k===3)line(bz([mx-mw,my+3],[mx-mw*.4,my-4],[mx+mw*.4,my-4],[mx+mw,my+3]),3.4);
 const shape=(w,top,bot,teeth,tongue,lower)=>{c.beginPath();c.moveTo(mx-w,my+top);c.quadraticCurveTo(mx,my+top-3,mx+w,my+top);c.quadraticCurveTo(mx+w*.95,my+bot,mx,my+bot);c.quadraticCurveTo(mx-w*.95,my+bot,mx-w,my+top);c.closePath();
  c.save();c.fillStyle=FCOL(22,'m');c.fill();c.clip();if(tongue){c.fillStyle=FCOL(105,'m');c.beginPath();c.ellipse(mx,my+bot+2,w*.6,(bot-top)*.35,0,0,TAU);c.fill()}
  if(teeth){c.fillStyle=FPAP;c.fillRect(mx-w,my+top-3,w*2,teeth+3);c.strokeStyle=FINK;c.lineWidth=1.2;c.beginPath();c.moveTo(mx-w,my+top+teeth);c.lineTo(mx+w,my+top+teeth);c.stroke()}
  if(lower){c.fillStyle=FPAP;c.fillRect(mx-w*.6,my+bot-lower,w*1.2,lower+2)}c.restore();
  c.strokeStyle=FINK;c.lineWidth=3;c.stroke()};
 if(k===4){const w=mw*1.3;c.fillStyle=FPAP;c.beginPath();c.moveTo(mx-w,my-6);c.lineTo(mx+w,my-6);c.quadraticCurveTo(mx+w+3,my+1,mx+w,my+7);c.lineTo(mx-w,my+7);c.quadraticCurveTo(mx-w-3,my+1,mx-w,my-6);c.closePath();c.fill();c.strokeStyle=FINK;c.lineWidth=2.8;c.stroke();
  c.lineWidth=1.3;c.beginPath();c.moveTo(mx-w,my+.5);c.lineTo(mx+w,my+.5);for(let x=mx-w+6;x<mx+w-2;x+=6){c.moveTo(x,my-6);c.lineTo(x,my+7)}c.stroke()}
 if(k===5)shape(mw*1.3,-8,24,6,1,4);
 if(k===6)shape(mw*.85,-5,13,4,0,0);
 if(k===7){const w=mw*1.45;c.beginPath();c.moveTo(mx-w,my-5);c.quadraticCurveTo(mx,my-8,mx+w,my-5);c.quadraticCurveTo(mx+w*.8,my+11,mx,my+11);c.quadraticCurveTo(mx-w*.8,my+11,mx-w,my-5);c.closePath();
  c.save();c.fillStyle=FCOL(22,'m');c.fill();c.clip();c.fillStyle=FPAP;c.fillRect(mx-w,my-9,w*2,13);c.strokeStyle=FINK;c.lineWidth=1.2;c.beginPath();for(let x=mx-w+6;x<mx+w;x+=6){c.moveTo(x,my-8);c.lineTo(x,my+4)}c.stroke();c.restore();c.strokeStyle=FINK;c.lineWidth=2.8;c.stroke()}}
const FATL={};
function faceAtlas(look,F){const key=look+F;if(FATL[key])return FATL[key];const P=Object.assign({},FPAR[look]||FPAR.base);if(F){P.h*=1.1;P.w*=1.04;P.lash+=1;P.tilt*=.7}
 const e=document.createElement('canvas');e.width=1280;e.height=480;const ce=e.getContext('2d');
 for(let k=0;k<8;k++){ce.save();ce.translate((k%4)*320,(k>>2)*240);ce.beginPath();ce.rect(2,2,316,236);ce.clip();eyeCell(ce,k,P,F);ce.restore()}
 const m=document.createElement('canvas');m.width=640;m.height=224;const cm=m.getContext('2d');
 for(let k=0;k<8;k++){cm.save();cm.translate((k%4)*160,(k>>2)*112);cm.beginPath();cm.rect(2,2,156,108);cm.clip();mouthCell(cm,k,F);cm.restore()}
 const tx=cv=>{const t=new THREE.CanvasTexture(cv);t.anisotropy=4;return t};return FATL[key]={tE:tx(e),tM:tx(m),cE:e,cM:m}}
const FACEV=`varying vec3 vP;varying vec3 vN;void main(){vP=position;vN=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const FACEF=`uniform sampler2D tE,tM;uniform vec2 cE,cM;uniform float uInv,uInk;uniform vec3 uIris;varying vec3 vP;varying vec3 vN;
vec4 cell(sampler2D t,vec2 uv,vec2 c){if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.)return vec4(0.);uv=clamp(uv,.006,.994);return texture2D(t,(c+uv)/vec2(4.,2.));}
void main(){if(vP.x<0.)discard;float fa=smoothstep(.12,.4,normalize(vN).x);
 vec4 e=cell(tE,vec2((.1-vP.z)/.2,(vP.y+.065)/.15),cE),m=cell(tM,vec2((.05-vP.z)/.1,(vP.y+.1)/.07),cM),a=e.a>m.a?e:m;float al=a.a*fa;if(al<.03)discard;
 vec3 col=vec3(a.r);if(uInk>.5)col=mix(col,1.-col,uInv);else{col*=vec3(1.,.985,.97);col=mix(col,uIris*(.3+.95*a.r),a.g);col=mix(col,vec3(.52,.13,.15)*(.35+a.r),a.b);}
 gl_FragColor=vec4(col,al);}`;
function faceMat(A,ink,iris){return new THREE.ShaderMaterial({uniforms:{tE:{value:A.tE},tM:{value:A.tM},cE:{value:new THREE.Vector2(0,1)},cM:{value:new THREE.Vector2(0,1)},uInv:ink?INKU.uInv:{value:0},uInk:{value:ink?1:0},uIris:{value:C(iris||'#333')}},
 vertexShader:FACEV,fragmentShader:FACEF,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4})}
const LOOK={shiokaze:{top:'w',fore:'skin',bot:'d',hak:1,obi:1,hair:'wild',band:1,foot:'w'},
 salle:{top:'w',fore:'w',bot:'w',shin:'w',foot:'d',hair:'long',fem:1,fist:'l',collar:1},
 destreza:{top:'d',fore:'d',bot:'m',shin:'d',foot:'d',hair:'neat',hat:1,ruff:1,cape:1,beard:1},
 montante:{top:'l',fore:'d',bot:'m',shin:'d',foot:'d',hair:'short',beard:1,quilt:1,pads:1,boots:1,knee:1,cuff:1},
 kazekiri:{top:'d',fore:'d',bot:'l',shin:'l',foot:'w',hair:'spiky',scarf:1,gaunt:1,hl:1,knee:1},
 rival:{top:'m',fore:'m',bot:'d',shin:'d',foot:'d',hair:'messy',boots:1,knee:1,cuff:1,strap:1},
 neido:{top:'skin',fore:'skin',bot:'w',shin:'w',foot:'skin',fist:'l',obi:1,hair:'messy',band:1},
 cadetes:{top:'m',fore:'m',bot:'m',shin:'d',foot:'d',hair:'short',cap:1,belt:1,pouch:1,boots:1,collar:1,knee:1,elbow:1,strap:1,cuff:1},
 boxer:{top:'skin',fore:'skin',bot:'red',shin:'skin',foot:'d',fist:'red',glove:1,hair:'short'},
 judoca:{top:'w',fore:'w',bot:'w',shin:'w',foot:'skin',hair:'neat',belt:1},
 capoeira:{top:'skin',fore:'skin',bot:'w',shin:'w',foot:'skin',obi:1,hair:'spiky'},
 rivalN:{top:'l',fore:'skin',bot:'d',shin:'d',foot:'skin',fist:'l',hair:'messy'}};
const newJ=()=>{const o={qP:new THREE.Quaternion(),qC:new THREE.Quaternion(),qH:new THREE.Quaternion()};'pel base neck head sR sL eR eL hR hL hipR hipL kR kL aR aL tR tL D E S H'.split(' ').forEach(k=>o[k]=V(0,0,0));return o};
/* contorno do mundo 3D: casca invertida de espessura fixa (o mangá usa a de pixels) */
const OUTW=new THREE.ShaderMaterial({side:THREE.BackSide,vertexShader:`void main(){vec4 mv=modelViewMatrix*vec4(position,1.);float k=clamp(-mv.z*.0034,.007,.06);gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normal*k,1.);}`,fragmentShader:`void main(){gl_FragColor=vec4(.07,.06,.08,1.);}`});
const HAIRC=['#16110d','#2a1a10','#3a2416','#5a3a24','#1e2438','#c9a25a','#8a2a24','#d8d6de','#2f4a3e','#4a2a5a'],EYEC=['#2f5f9a','#6a3f1e','#2f7a52','#8a2a2a','#5a3a8a','#c08a1e','#3a3a46'];
const TMC={};const TM=c=>TMC[c]||(TMC[c]=toon(c));
let RIGN=0;
function makeRig(look,M,ink,pr,opt={}){const lk=Object.assign({},LOOK[look]||LOOK.rival),g=new THREE.Group(),R={g,lk,pr,ch:[],outl:[],J:newJ(),J2:newJ(),P:{},P2:{},L:BLADES[pr.b].L,goff:BLADES[pr.b].pole?.52:{curta:.1,media:.105,longa:.17}[pr.h]};
 for(const k in opt)if(opt[k]!==undefined)lk[k]=opt[k];if(lk.fem&&lk.top==='skin')lk.top='l';const seed=opt.seed!=null?opt.seed:(RIGN++);
 if(!ink)M=Object.assign({},M,{skin:TM(any(SKIN)),hair:TM(lk.hl?any(['#d8d6de','#e8d08a','#c9c4e0']):any(HAIRC)),eye:TM(any(EYEC))});
 const add=(par,geo,mk,ol=true,sh=false)=>{const m=new THREE.Mesh(geo,typeof mk==='string'?M[mk]:mk);par.add(m);if(ol){if(ink)m.add(new THREE.Mesh(geo,OUTM));else{const o=new THREE.Mesh(geo,OUTW);m.add(o);R.outl.push(o)}}if(!ink)m.castShadow=sh;return m};
 const nd=()=>{const o=new THREE.Group();g.add(o);return o};const F=lk.fem?1:0;
 R.pel=nd();add(R.pel,G('pel'+F,()=>new THREE.SphereGeometry(.15,16,12).scale(.74,.8,F?1.2:1.1)),lk.hak?'d':lk.bot,true,true);
 if(lk.hak)add(R.pel,G('hak',()=>new THREE.CylinderGeometry(.16,.25,.46,18).translate(0,-.2,0).scale(.85,1,1)),'d');
 const beltG=()=>new THREE.TorusGeometry(.135,.03,8,26).rotateX(PI/2).scale(.8,1,1.04);
 if(lk.obi){const o=add(R.pel,G('obi',beltG),'red');o.position.y=.08}
 if(lk.belt){const o=add(R.pel,G('obi',beltG),'d');o.position.y=.08;add(R.pel,G('buckle',()=>new THREE.BoxGeometry(.02,.04,.05)),'metal',false).position.set(.115,.08,0)}
 if(lk.pouch)[[.02,.13],[-.06,-.12],[.05,-.12]].forEach(([x,z])=>add(R.pel,G('pouch',()=>new THREE.BoxGeometry(.06,.07,.05)),'d').position.set(x,.03,z));
 R.tor=nd();const TG=G('tor'+F+(lk.quilt?1:0),()=>torsoGeo({fem:F,q:lk.quilt}));add(R.tor,TG,lk.top,true,true);
 if(lk.top==='skin'&&!F)add(R.tor,G('mus',()=>musGeo(TG)),'line',false);
 if(!F&&!lk.hak)add(R.tor,G('trap',()=>new THREE.SphereGeometry(1,16,10).scale(.075,.07,.15)),lk.top,false).position.set(-.012,.43,0);
 if(lk.strap){add(R.tor,G('strap'+F,()=>strapGeo(TG)),'d');add(R.tor,G('sbuck',()=>new THREE.BoxGeometry(.02,.04,.04)),'metal').position.set(surfX(TG,.26,-.005)+.016,.26,-.005)}
 if(lk.hak){const c=add(R.tor,G('eri',()=>new THREE.TorusGeometry(.085,.016,6,20).rotateX(PI/2).scale(.95,1,1)),'d');c.position.set(.02,.43,0);c.rotation.z=-.35}
 if(lk.collar){const c=add(R.tor,G('collar',()=>new THREE.CylinderGeometry(.07,.085,.07,18,1,true)),lk.top);c.position.set(0,.47,0)}
 if(lk.quilt)for(let y=.08;y<.42;y+=.07){const q=add(R.tor,G('qlt',()=>new THREE.TorusGeometry(.142,.006,4,24).rotateX(PI/2).scale(.82,1,1.08)),'d',false);q.position.y=y;q.scale.setScalar(1+(y>.25?(y-.25)*.5:0))}
 if(lk.ruff){const o=add(R.tor,G('ruff',()=>new THREE.TorusGeometry(.075,.032,8,22).rotateX(PI/2)),'w');o.position.y=.47}
 if(lk.cape){const o=add(R.tor,G('cape',()=>new THREE.CylinderGeometry(.16,.24,.52,14,1,false,PI*.15,PI*.95).translate(0,-.26,0).scale(.8,1,1)),'d');o.position.set(-.01,.46,-.04);o.rotation.y=PI*.5}
 R.neck=nd();add(R.neck,G('neck'+F,()=>limbGeo(.09,F?.04:.047,F?.038:.044,0,10)),'skin');
 R.head=nd();const h=R.head;
 add(h,G('head'+F,()=>headGeo(F)),ink?'face':'skin');
 [-1,1].forEach(s=>add(h,G('ear',()=>new THREE.SphereGeometry(.02,8,8).scale(.5,1.2,.45)),ink?'face':'skin',false).position.set(-.012,-.012,s*.088));
 R.look=look;R.seed=seed;R.fA=faceAtlas(look,F);R.fm=new THREE.Mesh(G('head'+F,()=>headGeo(F)),faceMat(R.fA,ink,ink?null:'#'+M.eye.color.getHexString()));R.fm.renderOrder=3;h.add(R.fm);
 add(h,G('hair'+lk.hair+F+(seed%4),()=>hairGeo(lk.hair,seed%4,F)),lk.hl&&ink?'hairL':'hair');
 if(lk.mous)add(h,G('mous',()=>new THREE.BoxGeometry(.01,.008,.06)),'hair').position.set(.1,-.058,0);
 if(lk.beard)add(h,G('beard2',()=>new THREE.SphereGeometry(.062,12,10).scale(.82,.62,1)),'hair').position.set(.032,-.112,0);
 if(lk.band){const b=add(h,G('band',()=>new THREE.TorusGeometry(.109,.013,6,26).rotateX(PI/2).scale(1.04,1,.94)),'red');b.position.y=.04;b.rotation.z=.22}
 if(lk.hat){const b=add(h,G('brim',()=>new THREE.CylinderGeometry(.22,.22,.012,26)),'d');b.position.set(-.01,.11,0);b.rotation.z=.14;const c=add(h,G('crown',()=>new THREE.CylinderGeometry(.085,.1,.12,16)),'d');c.position.set(-.02,.17,0);c.rotation.z=.14}
 if(lk.cap){const b=add(h,G('beret',()=>new THREE.SphereGeometry(.126,16,10,0,TAU,0,PI*.5).scale(1.08,.42,1)),'d');b.position.set(-.012,.1,0);b.rotation.z=.22;add(h,G('bbadge',()=>new THREE.SphereGeometry(.018,8,6)),'metal',false).position.set(.08,.11,.05)}
 for(const s of ['R','L']){const sg=s==='R'?1:-1;R['ua'+s]=nd();add(R['ua'+s],G('ua'+(lk.hak?1:0)+F,()=>lk.hak?limbGeo(.29,.062,.05,0):limbGeo(.29,F?.048:.062,F?.038:.044,.2)),lk.top,true,true);
  if(lk.hak)add(R['ua'+s],G('slv',()=>new THREE.CylinderGeometry(.068,.125,.25,14).translate(0,.2,0)),'w');
  if(lk.pads){const pd=add(R['ua'+s],G('pad',()=>new THREE.SphereGeometry(.085,14,8,0,TAU,0,PI*.45).scale(1,.8,1)),'d');pd.position.y=.02}
  const out=s==='R'?-1:1;if(lk.top==='skin'&&!F&&!lk.hak)add(R['ua'+s],G('uaM'+s,()=>armMus(0,out)),'line',false);
  R['fa'+s]=nd();add(R['fa'+s],G('fa'+F,()=>limbGeo(.26,F?.036:.042,F?.028:.031,.16)),lk.fore||lk.top);
  if((lk.fore||lk.top)==='skin'&&!F)add(R['fa'+s],G('faM'+s,()=>armMus(1,out)),'line',false);
  if(lk.elbow)add(R['fa'+s],G('elbw',()=>new THREE.SphereGeometry(.05,12,8).scale(1,.75,1.05)),'d').position.set(-.012,.022,0);
  if(lk.cuff)add(R['fa'+s],G('cuff2',()=>new THREE.CylinderGeometry(.043,.037,.065,12).translate(0,.228,0)),'d');
  if(lk.gaunt)add(R['fa'+s],G('gaunt',()=>new THREE.CylinderGeometry(.04,.046,.12,12).translate(0,.19,0)),'metal');
  R['fi'+s]=nd();add(R['fi'+s],G('fist'+s+(lk.glove?1:0),()=>fistGeo(sg,lk.glove)),lk.fist||'skin');
  R['th'+s]=nd();add(R['th'+s],G('th'+(lk.hak?1:0)+F,()=>lk.hak?limbGeo(.44,.1,.13,0):limbGeo(.44,F?.088:.085,F?.055:.058,.15)),lk.hak?'d':lk.bot,true,true);
  R['sh'+s]=nd();add(R['sh'+s],G('sh'+(lk.hak?1:0)+F,()=>lk.hak?limbGeo(.43,.13,.165,0):limbGeo(.43,F?.05:.056,F?.04:.042,.2)),lk.hak?'d':(lk.shin||lk.bot),true,true);
  if(lk.boots)add(R['sh'+s],G('cuff',()=>new THREE.CylinderGeometry(.062,.055,.06,14).translate(0,.26,0)),'d');
  if(lk.knee)add(R['sh'+s],G('knee',()=>new THREE.SphereGeometry(.064,14,8,0,TAU,0,PI*.6).rotateZ(-PI/2).scale(1,1.15,1.05)),'d').position.set(.004,.035,0);
  R['ft'+s]=nd();add(R['ft'+s],G('shoe',shoeGeo),lk.foot||'d');if(lk.boots)add(R['ft'+s],G('sole',()=>new THREE.BoxGeometry(.024,.25,.09)),'d').position.set(-.054,.064,0)}
 R.sw=buildSword(pr,M,{ink,shadow:!ink});g.add(R.sw);R.sw.visible=!BLADES[pr.b].none;
 if(BLADES[pr.b].k){const sl=BLADES[pr.b].L+.05;R.saya=add(R.pel,G('saya'+pr.b,()=>new THREE.CylinderGeometry(.018,.0145,sl,12).translate(0,sl/2,0).scale(.62,1,1)),'d');R.saya.position.copy(SAYA_M);R.saya.quaternion.copy(SAYA_Q)}
 const chain=(par,at,n,len,r,mk,gv,bk,k)=>{const c={par,at,n,len,gv,bk,k,segs:[]};const geo=G('ch'+len+r,()=>limbGeo(len,r,r*.85,0,6));for(let i=0;i<n;i++)c.segs.push(add(g,geo,mk,true));R.ch.push(c)};
 if(lk.band){chain('head',V(-.105,.035,.02),4,.07,.012,'red',.5,1,.12);chain('head',V(-.105,.035,-.02),4,.075,.011,'red',.6,.9,.14)}
 if(lk.hair==='wild')chain('head',V(-.1,.02,0),5,.07,.036,'hair',1,.35,.06);
 if(lk.hair==='long'&&F)chain('head',V(-.1,.07,0),5,.08,.034,lk.hl&&ink?'hairL':'hair',.9,.4,.07);
 if(lk.scarf){chain('tor',V(-.06,.46,.03),6,.09,.022,'red',.45,1,.16)}
 return R}
const UP=V(0,1,0),HALO={};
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
 if(m==='g')return o.set(.2,.42,-.1).applyQuaternion(J.qC).add(J.base);
 if(m==='g2')return o.set(.34,.3,-.14).applyQuaternion(J.qC).add(J.base);
 if(m==='up')return o.set(-.2,.62,-.3).applyQuaternion(J.qC).add(J.base);
 if(m==='chest')return o.set(.22,.28,-.02).applyQuaternion(J.qC).add(J.base);
 if(m==='back')return o.set(-.17,.06,-.06).applyQuaternion(J.qP).add(J.pel);
 return o.set(.04,.02,-.22).applyQuaternion(J.qP).add(J.pel)}
/* colisão simples: cotovelo, braço e antebraço ficam fora do volume do tronco */
const AC=V(0,0,0),AP=V(0,0,0),AO=V(0,0,0),AL=V(0,0,0),AQ=new THREE.Quaternion();
function pushOut(J,p,m,sg,out,chestOnly){AQ.copy(J.qC).invert();AL.copy(p).sub(J.base).applyQuaternion(AQ);if(AL.y<(chestOnly?.06:-.2)||AL.y>.46)return false;
 const ax=(AL.y<0?.12:.125)+m,az=(AL.y<0?.16:AL.y>.27?.165:.14)+m,v=(AL.x/ax)**2+(AL.z/az)**2;if(v>=1)return false;
 if(v<.02){AL.x=0;AL.z=sg*az}else{const k=1/Math.sqrt(v);AL.x*=k;AL.z*=k}out.copy(AL).applyQuaternion(J.qC).add(J.base);return true}
function fixArm(J,S,Hd,E,Ho,sg){for(let it=0;it<3;it++){AC.set(0,0,0);let hit=false;
 for(const f of [0,1,2]){if(f===0)AP.copy(E);else if(f===1)AP.copy(S).add(E).multiplyScalar(.5);else AP.copy(E).add(Ho).multiplyScalar(.5);
  if(pushOut(J,AP,.05,sg,AO)){AC.add(AO.sub(AP).multiplyScalar(f?2.2:1.4));hit=true}}
 if(!hit)return;AP.copy(E).addScaledVector(AC,2).addScaledVector(AC.normalize(),.06);ik(S,Hd,.29,.33,AP,E,Ho)}}
function solve(R,P,J){
 J.qP.setFromEuler(EU.set(P.rl*D2R,P.y*D2R,-P.l*D2R,'YZX'));QT.setFromEuler(EU.set(0,P.tw*D2R,-P.cl*D2R,'YZX'));J.qC.copy(J.qP).multiply(QT);
 J.pel.fromArray(P.r);J.base.set(0,.06,0).applyQuaternion(J.qP).add(J.pel);J.neck.set(0,.45,0).applyQuaternion(J.qC).add(J.base);
 J.sR.set(-.01,.405,.175).applyQuaternion(J.qC).add(J.base);J.sL.set(-.01,.405,-.175).applyQuaternion(J.qC).add(J.base);
 J.hipR.set(0,-.06,.095).applyQuaternion(J.qP).add(J.pel);J.hipL.set(0,-.06,-.095).applyQuaternion(J.qP).add(J.pel);
 J.head.set(.02,.17,0).applyQuaternion(J.qC).add(J.neck);
 T2.set(1,0,0).applyQuaternion(J.qC);T1.fromArray(P.lk).sub(J.head).normalize();const dd=T1.dot(T2);T1.lerp(T2,dd<.25?clamp((.25-dd)/.7,0,1)*.9+.1:.18).normalize();
 T3.set(0,1,0).applyQuaternion(J.qC);T3.addScaledVector(T1,-T3.dot(T1)).normalize();T4.crossVectors(T1,T3);MT.makeBasis(T1,T3,T4);J.qH.setFromRotationMatrix(MT);
 dirA(P.d[0],P.d[1],J.D);J.H.set(P.h[0]+P.r[0],P.h[1],P.h[2]+P.r[2]);if(pushOut(J,J.H,.04,1,AO,true))J.H.copy(AO);J.S.copy(J.H).addScaledVector(J.D,-(P.so||0));
 T1.fromArray(P.pe).applyQuaternion(J.qC).add(J.sR);ik(J.sR,J.H,.29,.33,T1,J.eR,J.hR);fixArm(J,J.sR,J.H,J.eR,J.hR,1);
 lhPos(R,P.lhA,P,J,T2);lhPos(R,P.lhB,P,J,T3);T2.lerp(T3,P.u);if(pushOut(J,T2,.04,-1,AO,true))T2.copy(AO);T1.fromArray(P.pl).applyQuaternion(J.qC).add(J.sL);ik(J.sL,T2,.29,.33,T1,J.eL,J.hL);fixArm(J,J.sL,T2,J.eL,J.hL,-1);
 for(const s of ['R','L']){const f=s==='R'?P.fr:P.fl,lift=f[3]||0;T1.set(f[0],.075+lift,f[1]);T2.set(Math.cos(f[2]*D2R),0,Math.sin(f[2]*D2R));
  T3.copy(T1).addScaledVector(T2,.6);T3.y+=.5;T3.z+=s==='R'?.08:-.08;
  if(P.fk>0){const sz=s==='R'?1:-1;T6.set(.03,-.82,sz*.03).applyQuaternion(J.qP).add(J['hip'+s]);T1.lerp(T6,P.fk);T7.set(.7,-.35,0).applyQuaternion(J.qP).add(J['hip'+s]);T3.lerp(T7,P.fk);T6.set(1,0,0).applyQuaternion(J.qP);T2.lerp(T6,P.fk)}
  ik(J['hip'+s],T1,.44,.43,T3,J['k'+s],J['a'+s]);J['t'+s].copy(J['a'+s]).addScaledVector(T2,.15);if(P.fk<.5)J['t'+s].y=lift>.12?J['a'+s].y-.05:.03}}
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
const NUMF=['r','y','l','rl','tw','cl','fl','fr','h','d','lk','so','pe','pl','fk'];
const DEF={r:[0,.95,0],y:0,l:0,rl:0,tw:0,cl:0,fl:[-.22,-.12,-20,0],fr:[.22,.1,5,0],h:[.3,1.0,.2],d:[0,-60],lk:[2.1,1.55,0],so:0,pe:[-.25,-.55,.45],pl:[-.25,-.55,-.45],fk:0,lh:'hip',sw:'hand'};
const GR=[.3,.32,.1],Q2=new THREE.Quaternion();
function guardHand(k,v){EU.set(k.rl*D2R,k.y*D2R,-k.l*D2R,'YZX');QT.setFromEuler(EU);T1.set(0,.06,0).applyQuaternion(QT);EU.set(0,k.tw*D2R,-k.cl*D2R,'YZX');Q2.setFromEuler(EU);Q2.premultiply(QT);T2.fromArray(v).applyQuaternion(Q2);k.h=[T1.x+T2.x,k.r[1]+T1.y+T2.y,T1.z+T2.z]}
function sayaHilt(k){EU.set(k.rl*D2R,k.y*D2R,-k.l*D2R,'YZX');QT.setFromEuler(EU);T1.copy(SAYA_D).applyQuaternion(QT);T2.copy(SAYA_M).applyQuaternion(QT).addScaledVector(T1,-GY);
 k.h=[T2.x,T2.y+k.r[1],T2.z];let az=Math.atan2(T1.z,T1.x)/D2R;az=((az%360)+360)%360;k.d=[az,Math.asin(clamp(T1.y,-1,1))/D2R]}
function prep(keys){let prev=Object.assign({},DEF);const K=keys.map(([t,o])=>{const k=Object.assign({},prev,o,{t});['fl','fr'].forEach(f=>{if(k[f].length<4)k[f]=k[f].concat([0])});
 k.hs=o.h==='saya'||(o.h===undefined&&!!prev.hs);if(k.hs)sayaHilt(k);
 k.hg=!k.hs&&(o.h==='g'||(!!o.hc&&o.h===undefined)||(o.h===undefined&&!!prev.hg));if(k.hg)guardHand(k,k.hc||GR);
 k.ease=o.ease;k.st=o.st;k.hit=o.hit;prev=Object.assign({},k);delete prev.ease;delete prev.st;delete prev.hit;return k});K.dur=K[K.length-1].t;return K}
const sm=u=>u*u*(3-2*u);
function evalK(K,t,out,S){let i=0;const n=K.length;if(n===1){i=0}else{while(i<n-2&&t>=K[i+1].t)i++}const a=K[i],b=K[Math.min(i+1,n-1)];
 let tt=t,hs=0;const sg=b.t-a.t;
 if(S&&a.hit&&sg>0){const hd=Math.min(S.hold,sg*.6),d=t-a.t;if(d<hd){tt=a.t;hs=1-d/hd}else tt=a.t+(d-hd)*sg/(sg-hd)}// quadro de impacto congelado
 const u0=sg>0?clamp((tt-a.t)/sg,0,1):1,e=b.ease,sp=S?S.sp:3.2;let u=e==='snap'?1-Math.pow(1-u0,sp):e==='wind'?u0*u0:e==='lin'?u0:sm(u0);const uf=u;
 if(S&&e==='snap'){const A=S.ant*clamp((sg-.08)/.25,0,1),aw=S.aw;if(A>0)u=u0<aw?-A*Math.sin(PI/2*u0/aw):-A+(1+A)*(1-Math.pow(1-(u0-aw)/(1-aw),sp))}// antecipação
 let ov=0,pk=null;if(S&&a.ease==='snap'&&i>0){const q=(tt-a.t)/.22;if(q>0&&q<1){ov=S.ovs*Math.sin(PI*q)*(1-q*.4);pk=K[i-1]}}// passa do ponto e volta
 for(const f of NUMF){const ft=f==='fl'||f==='fr'||f==='fk',uu=ft?uf:u,A=a[f],B=b[f],w=ov&&!ft&&f!=='lk'?ov*(f==='r'?.5:1):0;
  if(Array.isArray(A)){const o=out[f]||(out[f]=[]),Q=pk&&pk[f];for(let j=0;j<A.length;j++)o[j]=A[j]+(B[j]-A[j])*uu+(w?(A[j]-Q[j])*w:0)}else out[f]=A+(B-A)*uu+(w?(A-pk[f])*w:0)}
 if(hs>0){const k=S.shk*hs;out.r[0]+=Math.sin(t*97)*k;out.r[2]+=Math.cos(t*83)*k;out.h[1]+=Math.sin(t*71)*k}// tremor do impacto
 out.lhA=a.lh;out.lhB=b.lh;out.u=clamp(u,0,1);out.sw=uf>=1?b.sw:a.sw;return out}
function stepAt(K,t){let s=0;K.forEach(k=>{if(k.st!=null&&t>=k.t)s=k.st});return s}
/* cada escola se move do seu jeito: antecipação, impacto congelado, passar do ponto, respiração e ritmo próprio */
const STY={
 shiokaze:{ant:.1,aw:.42,sp:5.2,hold:.4,ovs:.04,lean:5,drop:.035,br:[.006,1.6,4.4],shk:.006},
 salle:{ant:.05,aw:.28,sp:3.6,hold:.08,ovs:.12,lean:4,drop:.015,br:[.003,1,3],bob:[.024,.6],shk:.003},
 destreza:{ant:.05,aw:.3,sp:3,hold:.14,ovs:.06,lean:3,drop:.012,br:[.004,1,3.6],circ:[.014,5,4.8],shk:.003},
 montante:{ant:.2,aw:.5,sp:2.6,hold:.28,ovs:.16,lean:10,drop:.075,br:[.01,2.6,4.6],sway:[.012,3,5.2],shk:.013},
 kazekiri:{ant:.08,aw:.24,sp:4.4,hold:.12,ovs:.1,lean:7,drop:.03,br:[.005,1.2,2.4],fid:[.012,6],shk:.006},
 neido:{ant:.12,aw:.35,sp:3.4,hold:.18,ovs:.12,lean:7,drop:.045,br:[.005,1.2,3],sway:[.03,5,2.6],shk:.008},
 cadetes:{ant:.04,aw:.25,sp:4,hold:.1,ovs:.03,lean:3,drop:.02,br:[.002,.5,3.6],shk:.004},
 rival:{ant:.08,aw:.3,sp:3.2,hold:.16,ovs:.08,lean:5,drop:.03,br:[.005,1.2,3.4],shk:.006}};
const styOf=R=>STY[R.look]||STY.rival;
function kTimes(K){if(!K._sk){K._sk=K.filter(k=>k.ease==='snap'||k.hit).map(k=>k.t);K._hk=K.filter(k=>k.hit).map(k=>k.t)}return K}
const win=(d,a,b,f)=>d<a-f||d>b+f?0:d<a?1-(a-d)/f:d>b?1-(d-b)/f:1;
function actOf(K,t){let a=0;for(const x of K._sk)a=Math.max(a,win(t-x,-.45,.35,.2));return a}
function hitG(K,t){let g=0;for(const x of K._hk){const d=t-x;g=Math.max(g,d<-.06||d>.8?0:d<0?1+d/.06:Math.exp(-d/.2))}return g}
function layer(P,t,S,K){const c=1-actOf(K,t),T2P=2*PI;
 const b=Math.sin(T2P*t/S.br[2]);P.r[1]+=S.br[0]*b*(.4+.6*c);P.cl+=S.br[1]*b;P.h[1]+=S.br[0]*.6*b;
 if(S.bob){const y=-S.bob[0]*Math.pow(Math.abs(Math.sin(PI*t/S.bob[1])),.7)*c;P.r[1]+=y;P.h[1]+=y*.85}
 if(S.circ){const a=T2P*t/S.circ[2],k=c*S.circ[0];P.r[0]+=Math.cos(a)*k;P.r[2]+=Math.sin(a)*k;P.d[0]+=Math.sin(a)*S.circ[1]*c;P.d[1]+=Math.cos(a)*S.circ[1]*.6*c}
 if(S.sway){const a=Math.sin(T2P*t/S.sway[2]);P.r[2]+=S.sway[0]*a*c;P.tw+=S.sway[1]*a*c;P.l+=S.sway[1]*.4*Math.abs(a)*c}
 if(S.fid){const f=S.fid[1];P.h[1]+=S.fid[0]*Math.sin(t*f*2.1)*Math.sin(t*f*.7)*c;P.tw+=3*Math.sin(t*f*.5)*c;P.d[0]+=4*Math.sin(t*f*.9)*c}
 const g=hitG(K,t);if(g>0){P.r[1]-=S.drop*g;P.l+=S.lean*g;P.h[1]-=S.drop*g*.6}}
/* expressões: em repouso, ao preparar o golpe e no impacto */
/* expressões (e = olhos 0 aberto,1 calmo,2 foco,3 fúria,4 piscar,5 alegre,6 surpresa,7 dor; m = boca 0 traço,1 sorriso,2 meio sorriso,3 carranca,4 dentes cerrados,5 grito,6 kiai,7 sorriso aberto) */
const EXP={
 shiokaze:[{e:1,m:0},{e:2,m:0},{e:2,m:4}],
 salle:[{e:0,m:2},{e:2,m:0},{e:2,m:6}],
 destreza:[{e:1,m:0},{e:2,m:0},{e:2,m:4}],
 montante:[{e:0,m:3},{e:2,m:4},{e:3,m:5}],
 kazekiri:[{e:0,m:7},{e:2,m:7},{e:2,m:5}],
 neido:[{e:0,m:1},{e:2,m:1},{e:2,m:6}],
 cadetes:[{e:0,m:0},{e:2,m:0},{e:2,m:5}],
 rival:[{e:0,m:3},{e:2,m:4},{e:3,m:5}],
 base:[{e:0,m:0},{e:2,m:0},{e:2,m:5}]};
function face(R,K,t){if(!R.fm)return;const E=EXP[R.look]||(R.look==='rivalN'?EXP.rival:EXP.base);let wa=0,wh=0,wp=0;
 for(const x of K._hk){const d=t-x;wh=Math.max(wh,win(d,-.12,.4,.08));wa=Math.max(wa,win(d,-.5,-.12,.12))}
 for(const x of K._sk){wa=Math.max(wa,win(t-x,-.4,-.05,.1)*.8)}
 if(R.ext)for(const x of R.ext)wp=Math.max(wp,win(t-x,0,.6,.04));
 const st=wp>.5?{e:7,m:4}:wh>.5?E[2]:wa>.5?E[1]:E[0];let e=st.e;
 const bl=(t*1.3+R.seed*.37)%3.4;if(wa+wh+wp<.3&&bl<.12&&e<3)e=4;// piscar
 if(R.glb){R.glb.setFace(wp>.5?'grit':wh>.5?'shout':wa>.5?'focus':e===4?'blink':'calm');return}
 const U=R.fm.material.uniforms;U.cE.value.set(e%4,1-(e>>2));U.cM.value.set(st.m%4,1-(st.m>>2))}
/* quem apanha: congela junto no impacto e é empurrado para trás */
function warpT(R,t){if(!R.ext)return t;for(const x of R.ext){const h=.13,c=.2;if(t>=x&&t<x+h)return x;if(t>=x+h&&t<x+h+c)return x+(t-x-h)*(h+c)/c}return t}
function knock(R,P,t){if(!R.ext)return;for(const x of R.ext){const d=t-x;if(d<0||d>.8)continue;const g=d<.04?d/.04:Math.exp(-(d-.04)/.24);P.r[0]-=.09*g;P.l-=11*g;P.r[1]-=.03*g;P.h[1]+=.05*g;P.h[0]-=.05*g;
 if(d<.15){const k=.014*(1-d/.15);P.r[0]+=Math.sin(t*97)*k;P.r[2]+=Math.cos(t*83)*k}}}
function poseRig(R,K,t){const dt=.03,S=styOf(R),t2=Math.max(0,t-dt);kTimes(K);evalK(K,warpT(R,t),R.P,S);evalK(K,warpT(R,t2),R.P2,S);layer(R.P,t,S,K);layer(R.P2,t2,S,K);knock(R,R.P,t);knock(R,R.P2,t2);
 solve(R,R.P,R.J);solve(R,R.P2,R.J2);edgeOf(R,R.J,R.J2,dt,R.P);place(R,R.J,R.P);chains(R,R.J,R.J2,dt,t);if(R.glb)glbPose(R);face(R,K,t)}
/* ponto de impacto de uma chave */
function hitPoint(R,K,k,o){evalK(K,k.t,R.P);solve(R,R.P,R.J);const L=R.L;if(Array.isArray(k.hit))return o.fromArray(k.hit);if(typeof k.hit==='string'&&k.hit.length<=4&&R.J[k.hit]&&R.J[k.hit].isVector3)return o.copy(R.J[k.hit]);if(k.hit==='hilt')return o.copy(R.J.S);if(k.hit==='gnd'){o.copy(R.J.S).addScaledVector(R.J.D,GY+L*.9);o.y=0;return o}return o.copy(R.J.S).addScaledVector(R.J.D,GY+L*(k.hit==='mid'?.5:.93))}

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
/* ---------- corpo a corpo: Neidō e Corpo de Cadetes ---------- */
const at=(p,x,z=0,o={})=>X(p,{r:[p.r[0]+x,p.r[1],p.r[2]+z],fl:[p.fl[0]+x,p.fl[1]+z,p.fl[2],p.fl[3]||0],fr:[p.fr[0]+x,p.fr[1]+z,p.fr[2],p.fr[3]||0]},o);
const BASE={r:[0,.84,0],y:20,l:8,rl:0,tw:-8,cl:0,fl:[-.34,-.16,-30],fr:[.26,.14,10],h:'g',hc:[.32,.3,.1],lh:'g2',lk:[1.3,1.5,0],d:[0,60],sw:'hand',fk:0};
const FECH=X(BASE,{hc:[.2,.44,.09],lh:'g',l:12,r:[0,.82,0]});
const GI1={r:[-.12,.8,0],y:15,l:18,tw:-10,fl:[.04,-.2,-10],fr:[-.38,.2,10],hc:[.26,.46,-.06],lh:'g2'};
const GI2={r:[.02,.82,0],y:10,l:6,tw:0,fl:[.02,-.22,-5],fr:[.02,.22,5],hc:[.3,.3,.12],lh:'g2'};
const GI3={r:[-.12,.8,0],y:5,l:18,tw:12,fl:[-.4,-.2,-10],fr:[.04,.2,10],hc:[.34,.28,.16],lh:'g'};
const NEG={r:[-.3,.42,0],y:10,l:34,tw:-5,fl:[-.42,-.18,-40],fr:[.35,.18,0],lh:[.15,.06,-.38],hc:[.24,.44,.04]};
const BOG={r:[0,.86,0],y:25,l:8,rl:0,tw:-6,cl:0,fl:[-.36,-.16,-35],fr:[.28,.12,10],h:[.36,1.12,.16],d:[0,22],lh:'grip',sw:'hand',lk:[1.9,1.5,0],fk:0};
const LAG={r:[0,.86,0],y:25,l:10,rl:0,tw:-5,cl:0,fl:[-.38,-.16,-35],fr:[.3,.12,10],h:[.42,1.02,.12],d:[0,8],lh:'grip',sw:'hand',lk:[2.4,1.2,0],fk:0};
const SENT={r:[0,.97,0],y:0,l:0,rl:0,tw:0,cl:0,fl:[-.02,-.11,-4],fr:[-.02,.11,4],h:[.06,.98,.24],d:[0,86],lh:[0,.93,-.25],sw:'hand',lk:[3,1.6,0],fk:0};
const KNF={r:[0,.88,0],y:15,l:6,tw:0,fl:[-.32,-.14,-25],fr:[.26,.12,5],h:[.32,1.12,.16],d:[0,8],lh:'g',sw:'hand',lk:[1.1,1.5,0]};
/* chute giratório: a pélvis gira sobre o pé de apoio e a perna direita passa em arco */
function kickSpin(t0,t1,n,y0,y1,p0,p1,o={}){const ks=[],u0=o.u0||.3;for(let k=1;k<=n;k++){const u=k/n,ps=lerp(y0,y1,u),px=lerp(p0[0],p1[0],u),pz=lerp(p0[1],p1[1],u),c=Math.cos(ps*D2R),s=Math.sin(ps*D2R);
 const L=(x,z)=>[x*c+z*s,-x*s+z*c],ft=(x,z,a,lf=0)=>{const q=L(x,z);return[px+q[0],pz+q[1],a-ps,lf]};
 const up=Math.sin(clamp((u-u0)/(1-u0),0,1)*PI),la=(o.la||40)*D2R,ex=.25+.75*up;
 const fr=up>.04?ft(Math.cos(la)*(o.kr||.62)*ex,Math.sin(la)*(o.kr||.62)*ex+.1,0,.02+up*(o.kh||1.5)):ft(.22,.16,5);
 const hr=L(-.25,.4),hl=L(.25,-.42);
 ks.push([lerp(t0,t1,u),{ease:'lin',y:ps,r:[px,(o.py||.86)-up*.05,pz],l:-up*(o.lb||24),rl:-up*(o.rb||16),tw:0,cl:0,fl:ft(-.06,-.14,-10),fr,h:[hr[0],1.08,hr[1]],lh:[hl[0],1.22,hl[1]]}])}return ks}
Object.assign(TECH,{
 mare:{rw:'shiokaze',rd:1.55,hw:'nada',sfx:'ドガッ',fx:'wind',cam:'duo',
  hero:[[0,X(BASE,GI2,{st:0,lk:[1.55,1.5,0]})],[.42,X(GI1)],[.84,X(GI2)],[1.02,{st:1}],[1.14,X(NEG,{ease:'snap'})],[1.42,{}],
   ...kickSpin(1.42,1.98,7,10,-350,[-.2,0],[.55,0],{u0:.3,lb:30}).map((k,i)=>(i===0&&(k[1].st=2),i===5&&(k[1].hit='aR'),k)),
   [2.4,X(at(BASE,.55),{y:-340,lk:[1.55,1.5,0]})],[3.3,{}]],
  rival:[[0,X(CHU,{lk:[1.55,1.4,0]})],[.6,{}],[.95,{ease:'wind',r:[-.05,.9,0],tw:30,h:[.05,1.45,-.32],d:[165,12],l:0}],[1.16,{ease:'snap',r:[.25,.86,0],fr:[.58,.1,0],tw:-35,l:6,h:[.5,1.42,.3],d:[-55,4]}],[1.36,{h:[.25,1.38,.5],d:[-110,0]}],[1.86,{}],fall(1.96,{r:[.0,.86,0],lk:[1.5,2.2,0]}),[2.4,{}],kneel(2.85),[3.3,{}]]},
 raiz:{rw:'nada',rd:1.15,hw:'nada',sfx:'ドサッ',fx:'crack',cam:'duo3q',
  hero:[[0,X(BASE,{st:0,lk:[1.15,1.5,0]})],[.5,{}],[.7,{ease:'snap',r:[.08,.84,0],fr:[.36,.16,10],h:[.62,1.38,.14],lh:[.6,1.3,-.12],l:6,tw:0}],[.8,{st:1}],
   [1.0,{r:[-.02,.86,0],l:-4,h:[.42,1.45,.18],lh:[.4,1.42,-.1],tw:-10}],[1.08,{st:2}],
   [1.3,{ease:'snap',y:-160,r:[.42,.72,.02],l:12,tw:0,fr:[.55,-.14,170],fl:[.36,.2,195],h:[-.2,1.28,-.12],lh:[-.18,1.32,.14]}],
   [1.45,{}],[1.62,{ease:'snap',r:[.4,.9,0],l:52,cl:12,h:[-.32,.82,-.16],lh:[-.26,.88,.16],hit:[-.45,.1,0]}],[2.3,{r:[.3,.76,.05],l:30,cl:6,h:[-.38,.58,-.1],lh:[-.22,.9,.2]}],[3,{}]],
  rival:[[0,X(BASE,{lk:[1.15,1.5,0]})],[.42,{}],[.64,{ease:'snap',r:[.18,.84,0],fr:[.46,.14,10],l:12,h:[.68,1.42,.1],lh:'g'}],[.8,{}],
   [1.0,{r:[.42,.9,0],l:30,fr:[.62,.12,0],fl:[.1,-.16,-10],h:[.55,1.25,.12],lh:[.5,1.25,-.12],lk:[1.15,1.0,0]}],
   [1.3,{r:[.52,1.04,0],l:64,fk:.5,h:[.45,1.1,.15],lh:[.4,1.1,-.15]}],
   [1.45,{ease:'lin',r:[.75,1.42,0],l:160,fk:1,h:[.5,1.75,.2],lh:[.5,1.75,-.2]}],
   [1.55,{ease:'lin',r:[1.2,1.0,0],l:228,h:[.9,1.2,.25],lh:[.9,1.2,-.25]}],
   [1.62,{ease:'snap',r:[1.58,.2,0],l:270,h:[1.2,.25,.35],lh:[1.2,.25,-.35]}],[3,{}]]},
 espinho:{rw:'nada',rd:1.0,hw:'nada',sfx:'ゴッ',cam:'duo',
  hero:[[0,X(FECH,{st:0,lk:[1,1.5,0]})],[.35,{}],[.6,{r:[.18,.84,0],fr:[.44,.14,10],fl:[-.16,-.16,-30],h:[.52,1.5,.07],lh:[.52,1.5,-.07],pe:[.3,-.5,.6],pl:[.3,-.5,-.6],l:6}],
   [.8,{st:1}],[.95,{ease:'snap',r:[.24,.88,0],l:-8,fr:[.42,.08,0,.62],h:[.42,1.3,.06],lh:[.42,1.3,-.06],hit:'kR'}],[1.15,{r:[.2,.85,0],l:4,fr:[.42,.14,10,0]}],
   [1.25,{st:2}],[1.42,{ease:'wind',tw:-28,h:[.1,1.78,.16],pe:[.3,.9,.35],lh:[.45,1.35,-.06]}],[1.58,{ease:'snap',tw:22,l:24,r:[.28,.8,0],h:[.2,1.2,.04],pe:[1,-.3,.15],hit:'eR'}],[2.4,{}]],
  rival:[[0,X(FECH,{lk:[1,1.5,0]})],[.4,{}],[.62,{r:[.08,.84,0],l:20,lk:[1,1.2,0]}],[.97,{ease:'snap',l:42,r:[.02,.8,0],cl:12,h:[.25,1.0,.15],lh:[.25,1.0,-.15]}],[1.2,{l:30}],[1.6,{ease:'snap',l:55,r:[-.05,.7,0],h:[.2,.8,.2]}],kneel(2.0),[2.4,{}]]},
 bastao:{rw:'bo',rd:1.9,hw:'bo',sfx:'バキッ',cam:'duo',
  hero:[[0,X(BOG,{st:0})],[.45,{}],[.7,{ease:'snap',r:[.22,.84,0],fr:[.55,.12,10],fl:[-.2,-.16,-35],l:14,h:[.6,1.2,.1],d:[0,6],hit:'tip'}],
   [.95,{st:1,r:[.15,.86,0],h:[.4,1.2,.14],d:[0,20]}],[1.15,{ease:'wind',h:[.12,1.62,.2],d:[170,38],tw:-15}],[1.38,{ease:'snap',r:[.3,.84,0],fr:[.66,.12,10],l:14,tw:10,h:[.5,1.28,.08],d:[0,-25],hit:'tip'}],
   [1.6,{st:2}],[1.75,{ease:'wind',r:[.25,.62,0],l:28,fl:[-.3,-.22,-35],h:[.25,.8,.3],d:[-55,-25],tw:-20}],[1.95,{ease:'snap',tw:25,h:[.45,.72,-.12],d:[55,-30],hit:'tip'}],[2.7,{}]],
  rival:[[0,X(BOG)],[.5,{}],[.72,{ease:'snap',h:[.42,1.25,.05],d:[30,60]}],[1.1,{}],[1.4,{ease:'snap',h:[.38,1.62,0],d:[90,8]}],[1.8,{}],fall(2.0,{r:[.0,.86,0]}),kneel(2.5),[2.7,{}]]},
 muralha:{rd:3.8,hw:'lanca',sfx:'ズンッ',cam:'wide',
  beast:[[0,4.6,0,0],[1.0,4.0,0,0],[1.45,3.6,-.08,.12],[1.8,2.98,.78,-.4],[1.95,3.05,.74,-.62],[2.35,3.6,0,-.2],[3,3.6,0,-.2]],
  hero:[[0,X(LAG,{st:0})],[.4,{}],[.65,at(LAG,.14,0,{fr:[.56,.12,10]})],[.9,at(LAG,.28)],[1.1,{st:1}],[1.3,at(LAG,.42,0,{fr:[.84,.12,10]})],[1.5,X(at(LAG,.48),{r:[.48,.78,0],l:16})],
   [1.62,{st:2}],[1.8,{ease:'snap',r:[.62,.82,0],fr:[.95,.12,10],l:18,h:[.62,1.2,.12],d:[0,17],hit:'tip'}],[2.4,{}],[3,{}]]},
 desarme:{rw:'faca',rd:1.1,hw:'nada',sfx:'ガシッ',cam:'duo3q',
  hero:[[0,X(BASE,{st:0,lk:[1.1,1.5,0]})],[.5,{}],[.78,{ease:'snap',r:[.1,.82,0],fr:[.38,.14,10],l:4,h:[.45,1.58,.05],lh:[.45,1.53,-.05],pe:[-.1,-.7,.5],pl:[-.1,-.7,-.5]}],
   [1.0,{st:1}],[1.2,{y:-10,tw:-10,r:[.12,.82,.05],h:[.48,1.3,.2],lh:[.42,1.32,.02]}],[1.35,{st:2}],
   [1.6,{ease:'snap',y:-70,r:[.08,.78,.12],l:22,h:[.55,.85,.42],lh:[.45,.95,.28],hit:[.65,.15,.55]}],[2.4,{r:[.1,.7,.15],l:30,h:[.55,.6,.45],lh:[.45,.7,.3]}],[3,{}]],
  rival:[[0,X(KNF)],[.4,{}],[.6,{ease:'wind',h:[.1,1.75,.12],d:[15,-75]}],[.78,{ease:'snap',r:[.15,.86,0],fr:[.42,.12,5],l:12,h:[.6,1.55,.05],d:[30,-70]}],
   [1.2,{h:[.62,1.3,-.15],d:[-40,-30],tw:15,l:16}],[1.6,{ease:'snap',sw:'floor',r:[.45,.25,-.55],l:-84,fk:1,rl:15,h:[.3,.4,-.25],lh:[0,.32,.3]}],[3,{}]]}
});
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
const march=()=>{const ks=[[0,X(SENT,{st:0})]];for(let i=1;i<=8;i++){const r=i%2;ks.push([i*.32,{ease:'lin',r:[0,.97-(i%2?0:.015),0],fr:[r?.08:-.02,.11,4,r?.24:0],fl:[r?-.02:.08,-.11,-4,r?0:.24],lh:[r?-.16:.18,.95,-.23]}])}ks.push([2.9,X(SENT)]);return ks};
Object.assign(DRILL,{
 neido:{n:'Roda de ginga',bg:'tone',k:[[0,X(BASE,GI2)],[.42,X(GI1)],[.84,X(GI2)],[1.26,X(GI3)],[1.68,X(GI2)],[2.1,X(GI1)],[2.52,X(GI2)],[2.94,X(GI3)],[3.36,X(GI2)]]},
 cadetes:{n:'Ordem unida',bg:'plain',k:march()}});
/* a segunda página de treino das artes */
const XDRILL={
 neido:{n:'Tronco',bg:'tone',prop:'pell',k:[[0,X(at(FECH,.5),{lk:[1.08,1.3,0]})],[.4,{}],[.62,{ease:'snap',fr:[.85,.08,0,.55],r:[.55,.88,0],l:-8,hit:'kR'}],[.85,{fr:[.76,.14,10,0],r:[.5,.82,0],l:12}],
  [1.08,{ease:'snap',fl:[.82,-.06,0,.55],fr:[.62,.16,10],r:[.55,.88,0],l:-8,hit:'kL'}],[1.3,{fl:[.16,-.16,-30,0],r:[.5,.82,0],l:12}],
  [1.55,{ease:'wind',tw:-28,h:[.18,1.78,.16],pe:[.3,.9,.35]}],[1.72,{ease:'snap',tw:22,l:20,h:[.3,1.22,.04],pe:[1,-.3,.15],hit:'eR'}],[2.3,X(at(FECH,.5))],[2.7,{}]]},
 cadetes:{n:'Formação',bg:'tone',k:[[0,X(LAG)],[.45,{}],[.68,{ease:'snap',r:[.15,.82,0],fr:[.48,.12,10],l:16,h:[.62,1.15,.12],d:[0,10],hit:'tip'}],[1.1,X(LAG)],[1.45,{}],[1.68,{ease:'snap',r:[.15,.82,0],fr:[.48,.12,10],l:16,h:[.62,1.3,.12],d:[0,18],hit:'tip'}],[2.2,X(LAG)],[2.5,{}]]}};
Object.assign(BOW,{
 neido:[[0,X(STAND,{h:[.3,1.22,.22],lh:[.3,1.22,-.22]})],[.4,{}],[.55,{ease:'snap',h:[.32,1.25,.02],lh:[.32,1.25,-.02],hit:'hR'}],[.75,{h:[.3,1.22,.2],lh:[.3,1.22,-.2]}],[.9,{ease:'snap',h:[.32,1.25,.02],lh:[.32,1.25,-.02],hit:'hR'}],[1.4,{}],[2,{l:26,cl:10,r:[-.04,.95,0]}],[2.8,{}],[3.4,{l:0,cl:0,r:[0,.97,0]}],[3.8,{}]],
 cadetes:[[0,X(SENT,{h:[.04,.94,.24],d:[0,-80]})],[.6,{}],[.85,{ease:'snap',h:[.14,1.66,.1],pe:[-.2,.3,1]}],[2.4,{}],[2.7,{ease:'snap',h:[.04,.94,.24],pe:[-.25,-.55,.45]}],[3.3,{}]]});
Object.assign(COVER,{neido:FECH,cadetes:LAG});
Object.assign(GPOSE,{base:BASE,ginga:X(BASE,GI1),fechada:FECH,sentido:SENT,bo:BOG,lanca:LAG});
const GHW={bo:'bo'},BHW={cadetes:'nada'};
/* boxe do Pátio das Artes (só na rua) */
const BOXE=[[[0,X(FECH,{lk:[1.2,1.5,0]})],[.4,{}],[.55,{ease:'snap',h:[.62,1.42,.12],hit:'hR'}],[.72,{hc:[.2,.44,.09]}],[.85,{ease:'snap',tw:-25,lh:[.62,1.42,-.06],hit:'hL'}],[1.05,{tw:0,lh:'g'}],[1.5,{}]],
 [[0,X(FECH,{lk:[1.2,1.5,0]})],[.45,{}],[.58,{ease:'snap',r:[-.05,.8,.08],l:14,rl:-8}],[.8,{r:[0,.82,0],l:12,rl:0}],[.9,{ease:'snap',r:[-.04,.8,-.08],rl:8}],[1.1,{rl:0,r:[0,.82,0]}],[1.5,{}]]];
const idle=p=>prep([[0,X(p)],[1.6,{r:[p.r[0],p.r[1]-.012,p.r[2]],l:(p.l||0)+1.2}],[3.2,X(p)]]);
const PK=new Map();const P_=k=>{if(!PK.has(k))PK.set(k,prep(k));return PK.get(k)};

/* ================= O MANGÁ ================= */
const MG={el:$('#manga'),st:$('#mgStage'),sc:null,pg:0,pages:[],pans:[],t0:0,slow:false,raf:0,dir:1};EL._mg={MG,TECH,P_,idle,COVER,DRILL,faceAtlas,rp:(a,b)=>renderPan(a,b),heroOf:(a,b)=>heroOf(a,b),ms:()=>MS,poseRig:(a,b,c)=>poseRig(a,b,c),XDRILL:typeof XDRILL!=='undefined'?XDRILL:null};/* depuração */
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
 const tm=new THREE.ShaderMaterial({uniforms:{uInv:INKU.uInv,uSc:{value:C('#c8102e')}},transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:`attribute float a;attribute float w;varying float vA;varying float vW;void main(){vA=a;vW=w;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float uInv;uniform vec3 uSc;varying float vA;varying float vW;void main(){if(vA<.02)discard;vec3 ink=vec3(mix(.03,.95,uInv)),pap=vec3(mix(.98,.05,uInv));vec3 col;float al=vA;
 if(vW<.12)col=ink;else if(vW<.17)col=ink*.5+pap*.5;else if(vW<.52)col=pap;else if(vW<.56)col=ink;
 else{float s=fract(sin(floor(vW*30.)*91.7)*437.5);col=mix(uSc,ink,.12);al*=step(.38,s)*(1.-smoothstep(.56,1.,vW))*.95;}
 if(al<.02)discard;gl_FragColor=vec4(col,al);}`});
 const trail=new THREE.Mesh(tg,tm);trail.frustumCulled=false;
 // gotas / detritos
 const dm=new THREE.PointsMaterial({color:0x111111,size:6,sizeAttenuation:false,map:DOT,transparent:true,depthWrite:false,alphaTest:.3});const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(90*3),3));const drops=new THREE.Points(dg,dm);drops.frustumCulled=false;
 const dm2=dm.clone();dm2.size=11;const dg2=new THREE.BufferGeometry();dg2.setAttribute('position',new THREE.BufferAttribute(new Float32Array(30*3),3));const drops2=new THREE.Points(dg2,dm2);drops2.frustumCulled=false;
 const spin=new THREE.Group();
 // a criatura de treino da Muralha de Lanças (cabeça para -X, olhando o cadete)
 const beast=new THREE.Group();{const bm=(g,m,p,r)=>{const x=new THREE.Mesh(g,m);x.position.set(...p);if(r)x.rotation.set(...r);x.add(new THREE.Mesh(g,OUTM));beast.add(x)};
  bm(new THREE.SphereGeometry(.5,18,12).scale(1.3,.62,.64),im.d,[0,.82,0]);bm(new THREE.SphereGeometry(.22,14,10).scale(1.35,.85,.9),im.m,[-.74,.98,0]);bm(new THREE.ConeGeometry(.12,.24,8).rotateZ(PI/2),im.l,[-1.04,.94,0]);
  [-1,1].forEach(z=>{bm(new THREE.ConeGeometry(.045,.36,7),im.w,[-.7,1.22,z*.13],[z*.5,0,.6]);bm(new THREE.CylinderGeometry(.08,.05,.66,8),im.d,[-.4,.36,z*.22],[0,0,-.25]);bm(new THREE.CylinderGeometry(.09,.05,.66,8),im.d,[.44,.38,z*.22],[0,0,.3])});
  for(let i=0;i<5;i++)bm(new THREE.ConeGeometry(.06,.28,6),im.l,[-.4+i*.2,1.2-Math.abs(i-2)*.03,0],[0,0,.35]);bm(new THREE.CylinderGeometry(.05,.015,.75,6),im.d,[.88,.98,0],[0,0,-1.1]);
  [-1,1].forEach(z=>bm(new THREE.SphereGeometry(.032,6,6),im.glow,[-.9,1.04,z*.1]))}
 scene.add(shadow,ring,props.pell,props.target,trail,drops,drops2,spin,beast);const sh2=shadow.clone();scene.add(sh2);
 return MS={r3,scene,cam,shadow,sh2,ring,props,trail,N,drops,drops2,spin,beast,heroes:{},rivals:{},sw:{},mv:null}}
/* ===== modelos feitos no Blender (traço de anime): carregados sob demanda e movidos pelo mesmo esqueleto do site ===== */
const GLBF={shiokaze:'models/shiokaze.glb',salle:'models/salle.glb',destreza:'models/destreza.glb',montante:'models/montante.glb',kazekiri:'models/kazekiri.glb'},GLBA={},FTX={},GEXP=['calm','focus','shout','grit','blink'];
const SKV=`#include <common>
#include <skinning_pars_vertex>
`,SKB=`
#include <skinbase_vertex>
#include <beginnormal_vertex>
#include <skinnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
`;
const INKVS=SKV+`varying vec3 vN;varying vec3 vV;void main(){`+SKB+`vec4 mv=modelViewMatrix*vec4(transformed,1.);vN=normalize(normalMatrix*objectNormal);vV=-mv.xyz;gl_Position=projectionMatrix*mv;}`;
const OUTMS=new THREE.ShaderMaterial({uniforms:OUTU,side:THREE.BackSide,skinning:true,fragmentShader:OUTM.fragmentShader,
 vertexShader:SKV+`uniform float uPx;uniform vec2 uRes;void main(){`+SKB+`vec4 c=projectionMatrix*modelViewMatrix*vec4(transformed,1.);vec3 vn=normalize(normalMatrix*objectNormal);vec2 cn=(projectionMatrix*vec4(vn,0.)).xy;float L=length(cn);float lit=dot(vn,normalize(vec3(-.45,.72,.55)));float w=uPx*(1.25-.45*lit);if(L>1e-5)c.xy+=cn/L*w/uRes*2.*c.w;gl_Position=c;}`});
const SKM=new Map();
function skinMat(m){if(!SKM.has(m))SKM.set(m,new THREE.ShaderMaterial({uniforms:m.uniforms,vertexShader:INKVS,fragmentShader:m.fragmentShader,side:m.side,transparent:m.transparent,depthWrite:m.depthWrite,skinning:true}));return SKM.get(m)}
/* rosto pintado: a textura troca com a expressão; no mangá vira tinta e papel */
function glbFaceMat(look){return new THREE.ShaderMaterial({uniforms:{tF:{value:FTX[look].calm},uInv:INKU.uInv},skinning:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,
 vertexShader:SKV+`varying vec2 vUv;void main(){vUv=uv;`+SKB+`gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.);}`,
 fragmentShader:`uniform sampler2D tF;uniform float uInv;varying vec2 vUv;void main(){vec4 a=texture2D(tF,vUv);if(a.a<.05)discard;float l=dot(a.rgb,vec3(.3,.59,.11));float k=smoothstep(.16,.6,l);if(l>.7&&l<.86&&a.a>.9)k=.82;
 gl_FragColor=vec4(vec3(mix(k,1.-k,uInv)*mix(.035,1.,step(.02,k))),a.a);}`})}
const GMAP={skin:'skin',tabi:'w',skin_sh:'l',gi:'w',hak:'d',red:'red',hair:'hairG',ink:'line',hairhi:'hairL',jac:'w',pants:'w',sock:'w',shoe:'d',glove:'l',hairln:'line',dub:'d',gold:'l',ruff:'w',breech:'m',boot:'d',hat:'d',plume:'w',cape:'d',lining:'l',gamb:'w',leather:'d',green:'m',steel:'metal',jacket:'d',violet:'red',sole:'d',pad:'d',metal:'metal'},GOV={salle:{hair:'hairL'},destreza:{glove:'m',hat:'hairG'},montante:{pants:'m',hair:'d'},kazekiri:{hair:'hairL',pants:'l',shoe:'w',glove:'d'}},GNOL=new Set(['ink','hairhi','hairln']);
const GBONE={hips:'pel',spine:'tor',neck:'neck',head:'head'};['R','L'].forEach(s=>Object.assign(GBONE,{['upperarm.'+s]:'ua'+s,['forearm.'+s]:'fa'+s,['hand.'+s]:'fi'+s,['thigh.'+s]:'th'+s,['shin.'+s]:'sh'+s,['foot.'+s]:'ft'+s}));
function glbFetch(look){if(!GLBA[look]){const ld=new THREE.TextureLoader();FTX[look]={};
  GEXP.forEach(e=>{const t=ld.load(`models/face_${look}_${e}.png?b=70`);t.flipY=false;t.anisotropy=4;FTX[look][e]=t});
  GLBA[look]=fetch(GLBF[look]+'?b=70').then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()})}return GLBA[look]}
/* nós do site na pose de repouso (a mesma pose A em que o modelo foi feito) */
let GREST=null;
function glbRest(){if(GREST)return GREST;const J=newJ(),D={sw:new THREE.Object3D()};['pel','tor','neck','head'].concat(...['R','L'].map(s=>['ua','fa','fi','th','sh','ft'].map(k=>k+s))).forEach(k=>D[k]=new THREE.Object3D());
 J.pel.set(0,1,0);J.base.set(0,1.06,0);J.neck.set(0,1.51,0);J.head.set(.02,1.68,0);
 const DA=V(0,-.85,.53).normalize(),DL=V(0,-1,.045).normalize();
 for(const s of ['R','L']){const z=s==='R'?1:-1;J['s'+s].set(-.01,1.465,.175*z);J['e'+s].copy(J['s'+s]).addScaledVector(T1.set(DA.x,DA.y,DA.z*z),.29);J['h'+s].copy(J['e'+s]).addScaledVector(T1,.33);
  J['hip'+s].set(0,.94,.095*z);J['k'+s].copy(J['hip'+s]).addScaledVector(T2.set(DL.x,DL.y,DL.z*z),.44);J['a'+s].copy(J['k'+s]).addScaledVector(T2,.43);J['a'+s].y=Math.max(J['a'+s].y,.075);J['t'+s].copy(J['a'+s]).add(T3.set(.15,-.045,.01*z))}
 place(D,J,{sw:'hand'});return GREST=D}
function chainRest(c){const out=[],hd=c.par==='head'?V(.02,1.68,0):V(0,1.06,0),bk=V(-1,0,0);let p=c.at.clone().add(hd);for(let i=0;i<c.n;i++){const d=V(0,-c.gv,0).addScaledVector(bk,c.bk*(1-i*.08)).normalize(),q=p.clone().addScaledVector(d,c.len),o=new THREE.Object3D();aim(o,p,q,bk);out.push(o);p=q}return out}
function glbAttach(R,look){if(!GLBF[look]||!THREE.GLTFLoader)return;R.glbP=glbFetch(look).then(buf=>new Promise((ok,no)=>new THREE.GLTFLoader().parse(buf,'',ok,no))).then(gl=>{
  const sc=gl.scene,M=inkSet(),RS=glbRest(),hold=new THREE.Group(),B=[];sc.updateMatrixWorld(true);
  const ps=V(0,0,0),qs=new THREE.Quaternion(),ss=V(0,0,0);let fmat=null;
  const CR=R.ch.map(chainRest);
  sc.traverse(o=>{if(!o.isBone)return;const cm=o.name.match(/^ch(\d+)s(\d+)$/),bn=GBONE[o.name.replace(/_\d+$/,'').replace(/_?([RL])$/,'.$1')];let n=null,live=null;
   if(cm&&R.ch[+cm[1]]){n=CR[+cm[1]][+cm[2]];live=R.ch[+cm[1]].segs[+cm[2]]}else if(bn){n=RS[bn];live=R[bn]}if(!n)return;
   o.matrixWorld.decompose(ps,qs,ss);B.push({bone:o,live,qb:qs.clone(),qn:n.quaternion.clone().invert(),off:ps.clone().sub(n.position)})});
  B.forEach(b=>{hold.add(b.bone);b.bone.scale.set(1,1,1)});
  const meshes=[];sc.traverse(o=>{if(o.isSkinnedMesh)meshes.push(o)});
  meshes.forEach(m=>{m.frustumCulled=false;const nm=(m.material.name||'').split('.')[0],obn=(m.parent&&m.parent.type==='Group'?m.parent.name:m.name);
   if(/^face/.test(obn)||nm==='face'){m.material=fmat=glbFaceMat(look);m.renderOrder=3;return}
   const key=/^head/.test(obn)&&nm==='skin'?'face':(GOV[look]||{})[nm]||GMAP[nm]||'m';if(key==='hairG'&&!M.hairG)M.hairG=inkMat(.2,{mode:3});m.material=skinMat(M[key]);
   if(!GNOL.has(nm)){const o=new THREE.SkinnedMesh(m.geometry,OUTMS);o.frustumCulled=false;o.bind(m.skeleton,m.bindMatrix);m.add(o)}});
  // some o boneco feito à mão; a bainha e a espada do site ficam
  ['pel','tor','neck','head'].concat(...['R','L'].map(s=>['ua','fa','fi','th','sh','ft'].map(k=>k+s))).forEach(k=>R[k].children.forEach(c=>{if(c!==R.saya)c.visible=false}));
  R.ch.forEach(c=>c.segs.forEach(s=>s.visible=false));
  R.g.add(hold,sc);R.glb={B,sc,fmat,look,ex:'calm',setFace(e){if(e!==this.ex&&this.fmat){this.ex=e;this.fmat.uniforms.tF.value=FTX[look][e]}}};
  if(R.J)glbPose(R);if(typeof MG!=='undefined')MG.pans.forEach(p=>p.done=false)}).catch(e=>console.warn('modelo 3D não carregou, fica o boneco do site',e))}
function glbPose(R){for(const b of R.glb.B){const n=b.live;QT.copy(n.quaternion).multiply(b.qn);b.bone.quaternion.copy(QT).multiply(b.qb);b.bone.position.copy(b.off).applyQuaternion(QT).add(n.position)}}
function heroOf(id,hw){const ms=mInit(),k=id+(hw?':'+hw:'');if(!ms.heroes[k]){const R=makeRig(id,inkSet(),true,PRESET[hw||id]);ms.scene.add(R.g);ms.heroes[k]=R;glbAttach(R,id)}return ms.heroes[k]}
function rivalOf(w){const ms=mInit();if(!ms.rivals[w]){const R=makeRig(w==='nada'?'rivalN':'rival',inkSet(),true,PRESET[w]);R.g.position.set(2.1,0,0);R.g.rotation.y=PI;ms.scene.add(R.g);ms.rivals[w]=R}return ms.rivals[w]}
const CAMS={duo:{p:[1.05,1.25,5.6],t:[1.05,1.0,0],f:30},duo3q:{p:[-1.5,1.55,4.4],t:[1.0,1.0,.1],f:32},close:{p:[1.55,1.5,1.75],t:[.3,1.28,0],f:30},low:{p:[1.9,.32,2.3],t:[.35,1.15,0],f:38},top:{p:[1.05,4.5,.75],t:[1.05,.1,0],f:32},solo:{p:[1.4,1.25,4],t:[.25,1.0,0],f:30},soloL:{p:[-.6,1.3,4],t:[.4,1.0,0],f:30},face:{p:[1.05,1.6,.75],t:[.02,1.55,0],f:30},hand:{p:[1.1,1.3,1.1],t:[.3,1.05,.15],f:30},bust:{p:[1.32,1.5,.6],t:[.06,1.47,0],f:30},fist:{p:[1.25,1.5,1.05],t:[.22,1.3,0],f:30},handL:{p:[1.05,1.2,-.95],t:[.12,.98,-.12],f:30},spin:{p:[0,0,2.3],t:[0,-.3,0],f:30},wide:{p:[1.05,1.6,6.6],t:[1.05,.9,0],f:32},circ:{p:[3.3,4.2,4.1],t:[0,.45,0],f:34}};
/* fundos em nanquim desenhados no canvas 2D */
function paintBg(c,W,H,kind,inv,sd,fx=.5,fy=.45){let s=sd||7;const R=()=>(s=s*16807%2147483647)/2147483647;const ink=inv?'#efe9dd':'#111',paper=inv?'#0b0b0c':'#f6f2ea';
 c.fillStyle=paper;c.fillRect(0,0,W,H);
 for(let i=0;i<14;i++){const x=R()*W,y=R()*H,r=(.15+R()*.35)*Math.max(W,H),g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,inv?'rgba(255,255,255,.035)':'rgba(120,90,40,.045)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,W,H)}// papel manchado
 c.fillStyle=inv?'rgba(255,255,255,.045)':'rgba(0,0,0,.05)';for(let i=0,n=W*H/70;i<n;i++)c.fillRect(R()*W,R()*H,1.2,1.2);
 c.strokeStyle=inv?'rgba(255,255,255,.06)':'rgba(60,40,20,.07)';c.lineWidth=.8;for(let i=0,n=W*H/2600;i<n;i++){const x=R()*W,y=R()*H,a=R()*TAU,l=4+R()*14;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.cos(a+1)*l*.5,y+Math.sin(a+1)*l*.5,x+Math.cos(a)*l,y+Math.sin(a)*l);c.stroke()}// fibras
 {const g=c.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.hypot(W,H)*.62);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,inv?'rgba(0,0,0,.35)':'rgba(90,70,40,.13)');c.fillStyle=g;c.fillRect(0,0,W,H)}// borda gasta
 c.fillStyle=ink;c.strokeStyle=ink;
 if(kind==='rays'){const cx=fx*W,cy=fy*H,r0=Math.min(W,H)*.36,RR=Math.hypot(W,H);for(let i=0;i<300;i++){const a=R()*TAU,w=(R()*R())*.018+.002,r=r0*(.75+R()*.9);c.beginPath();c.moveTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);c.lineTo(cx+Math.cos(a-w)*RR,cy+Math.sin(a-w)*RR);c.lineTo(cx+Math.cos(a+w)*RR,cy+Math.sin(a+w)*RR);c.fill()}}
 if(kind==='speed'){const a=-.08,ca=Math.cos(a),sa=Math.sin(a);for(let i=0;i<170;i++){const y=R()*H*1.2-H*.1,x0=R()*W*1.2-W*.3,L=W*(.25+R()*.7),w=R()*2.2+.4;if(Math.abs(y-H*.55)<H*.2&&R()<.75)continue;c.lineWidth=w;c.beginPath();c.moveTo(x0,y);c.lineTo(x0+L*ca,y+L*sa);c.stroke()}}
 if(kind==='sea'){const hz=H*.6;c.lineWidth=1.4;c.beginPath();c.moveTo(0,hz);c.lineTo(W,hz);c.stroke();for(let r=0;r<26;r++){const y=hz+Math.pow(r/26,1.6)*(H-hz)+3,amp=2+r*.5,len=14+r*5;c.lineWidth=.7+r*.07;for(let x=-R()*len;x<W;x+=len*(1.4+R())){c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+len/2,y-amp,x+len,y);c.stroke()}}
  for(let i=0;i<60;i++){const y=R()*hz*.9;c.lineWidth=.6;c.beginPath();c.moveTo(R()*W,y);c.lineTo(R()*W,y);c.stroke()}}
 if(kind==='tone'){const st=Math.max(6,W/90);for(let y=0;y<H;y+=st)for(let x=(y/st%2)*st/2;x<W;x+=st){const k=clamp((x/W*.6+y/H*.8)-.35,0,1);if(k<=0)continue;c.beginPath();c.arc(x,y,k*st*.45,0,TAU);c.fill()}}
 if(kind==='floor'||kind==='plain'||kind==='tone'){c.lineWidth=1;c.globalAlpha=.5;const fy2=H*.86;for(let i=0;i<5;i++){c.beginPath();c.moveTo(W*.05+R()*W*.1,fy2+i*6);c.lineTo(W*.95-R()*W*.1,fy2+i*6);c.stroke()}c.globalAlpha=1}}
/* páginas de cada volume */
const ALLS=()=>EL.SCHOOLS.concat(EL.ARTS||[]);
const SFX={shiokaze:'ザンッ',salle:'シュッ',destreza:'キィン',montante:'ドゴォ',kazekiri:'ビュオッ',neido:'バシッ',cadetes:'ガッ'};
const BGS={shiokaze:'sea',salle:'plain',destreza:'plain',montante:'tone',kazekiri:'speed',neido:'speed',cadetes:'tone'};
const FX={shiokaze:'spray',montante:'crack',kazekiri:'wind'};
const TECHS={shiokaze:['ichigeki','hikishio','uzu'],salle:['riposte','fleche','coule'],destreza:['compas','atajo','conclusion'],montante:['zornhau','mordhau','halbschwert'],kazekiri:['kawatta','kaeshi','tsumuji'],neido:['mare','raiz','espinho'],cadetes:['bastao','muralha','desarme']};
const EYEB={neido:'Arte marcial · nascida em Elysium',cadetes:'Instrução militar · Academia Amaranto'};
const esc=s=>String(s);
const sfxL=t=>[...t].map((ch,i,a)=>{const sm='ッァィゥェォャュョー'.includes(ch);const r=((i*37)%23-11)*(i%2?1:-.8),sc=sm?.7:.9+i/a.length*.45;return `<i style="--r:${r}deg;--s:${sc.toFixed(2)};--y:${(sm?.25:(i%2?-.08:.06)).toFixed(2)}em">${ch}</i>`}).join('');
function pagesFor(sc){const all=ALLS(),i=all.indexOf(sc),id=sc.id,no='Nº '+String(i+1).padStart(2,'0'),P=[],art=sc.kind==='arte';const sfx=SFX[id];
 P.push({h:'Capa',L:['a b','1.45fr 1fr','1fr'],pn:[
  {a:'a',k:'anim',K:idle(COVER[id]),cam:'low',bg:'rays',inv:1,fy:.42,ov:`<div class="cv-no">${no}</div><div class="cv-k">${sc.kana}</div>`},
  {a:'b',k:'text',cls:'dark',html:`<p class="eb">${EYEB[id]||'Escola de lâmina · Elysium'}</p><h1>${sc.name}</h1><p class="sb">${sc.sub}</p><blockquote><b>${sc.lema[0]}</b><span>${sc.lema[1]}</span></blockquote><p>${sc.origin}</p><p class="mute">${sc.fame}</p><p class="go">Clique à direita para virar a página →</p>`}]});
 P.push({h:'I · Filosofia',L:['a b / c d','1.2fr 1fr','1.15fr 1fr'],pn:[
  {a:'a',k:'text',html:`<p class="eb">I · Filosofia</p><h2>O que ${art?'o':'a'} ${sc.name} acredita</h2><p>${sc.philosophy}</p>`},
  {a:'b',k:'anim',K:idle(COVER[id]),cam:'bust',bg:'rays',inv:1,fx:.62,fy:.4,dutch:-.08,ov:`<div class="vt">${sc.lema[0]}</div>`},
  {a:'c',k:'text',cls:'dark',html:`<p class="eb">Comportamento</p><ul class="lst">${sc.behavior.map(b=>`<li>${b}</li>`).join('')}</ul>`},
  sc.arm?{a:'d',k:'spin',cam:'spin',bg:'tone',ov:`<div class="spec"><b>${sc.arm.n}</b><span>${sc.arm.len} · ${sc.arm.peso}</span><p>${sc.arm.d}</p></div>`}
   :{a:'d',k:'text',html:`<p class="eb">As três raízes</p><dl class="tr">${sc.roots.map(r=>`<dt>${r[0]}</dt><dd>${r[1]} <i class="src">${r[2]}</i></dd>`).join('')}</dl>`}]});
 const dr=DRILL[id];
 P.push({h:'II · Treino',L:['a b / a c','1.45fr 1fr','1fr 1fr'],pn:[
  {a:'a',k:'anim',K:P_(dr.k),hw:dr.hw,cam:id==='destreza'?'circ':'solo',bg:dr.bg,prop:dr.prop,fx:dr.fx,sfx,ov:`<div class="tag">${dr.n}</div>`},
  {a:'b',k:'text',html:`<p class="eb">II · Treino</p><h2>Como se forma um aluno</h2><dl class="tr">${sc.training.map(t=>`<dt>${t[0]}</dt><dd>${t[1]}</dd>`).join('')}</dl>`},
  {a:'c',k:'text',cls:'dark',html:`<p class="eb">Um dia ${art?'no '+(id==='cadetes'?'quartel':'dojo'):'na escola'}</p><ol class="day">${sc.day.map(d=>`<li><b>${d[0]}</b><span>${d[1]}</span></li>`).join('')}</ol>`}]});
 sc.techs.forEach((tc,j)=>{const T=TECH[TECHS[id][j]],K=P_(T.hero),RK=T.rival?P_(T.rival):null,hit=K.filter(k=>k.hit),st1=K.find(k=>k.st===1)||K[1],last=hit[hit.length-1]||K[K.length-1],tsfx=T.sfx||sfx,cm={hw:T.hw,rd:T.rd,beast:T.beast,rw:T.rw};
  P.push({h:`III · Técnica ${j+1}`,L:['a b / a c / d d','1.55fr 1fr','1fr 1fr auto'],pn:[
   X(cm,{a:'a',k:'anim',K,RK,cam:T.cam,bg:BGS[id],circle:T.circle||id==='destreza',fx:T.fx||FX[id],sfx:tsfx,tname:tc.k,tsub:tc.n,steps:tc.steps.map(s=>s[0]),ov:`<div class="tag">${tc.k}</div>`}),
   X(cm,{a:'b',k:'still',K,RK,t:last.t+.04,cam:id==='destreza'?'close':'low',bg:'rays',inv:1,fx:.45,fy:.42,dutch:j%2?.1:-.1,ov:`<div class="sfx st">${sfxL(tsfx)}</div>`}),
   X(cm,{a:'c',k:'still',K,RK,t:st1.t+.15,cam:'top',bg:'plain',circle:T.circle||id==='destreza',ov:`<div class="cap">${tc.steps[1][0]}</div>`}),
   {a:'d',k:'text',cls:'tech',html:`<div class="tc-h"><p class="eb">III · Técnica ${j+1} de 3</p><h2>${tc.n} <small>${tc.k}</small></h2><p class="tr2">“${tc.t}”</p></div><p class="tc-d">${tc.d}</p><ol class="stp">${tc.steps.map((s,k)=>`<li data-s="${k}"><b>${s[0]}</b>${s[1]}</li>`).join('')}</ol><div class="wr"><p><b>Quando usar</b>${tc.when}</p><p><b>O risco</b>${tc.risk}</p></div>`}]})});
 const others=EL.SCHOOLS.filter(o=>o!==sc);
 const vs=sc.vsList?`<p class="eb">IV · Contra quem</p><dl class="vs">${sc.vsList.map(v=>`<dt>${v[0]}</dt><dd>${v[1]}</dd>`).join('')}</dl>`
  :`<p class="eb">IV · Contra as outras escolas</p><dl class="vs">${others.map(o=>`<dt><i style="background:${o.color}"></i>${o.name}</dt><dd>${sc.vs[o.id]}</dd>`).join('')}</dl>`;
 P.push({h:'IV · Teoria',L:['a b c / d d e','1fr 1fr 1fr','1fr 1.1fr'],pn:[
  ...sc.guards.map((g,k)=>({a:'abc'[k],k:'still',K:P_([[0,X(GPOSE[g[2]])]]),hw:GHW[g[2]],t:0,cam:k===1?'soloL':'solo',bg:k===1?'rays':'plain',inv:k===1?1:0,ov:`<div class="cap gd"><b>${g[0]}</b>${g[1]}</div>`})),
  {a:'d',k:'text',cls:'dark',html:vs},
  {a:'e',k:'text',html:`<p class="eb">Forças e fraquezas</p><h3>Onde vence</h3><p>${sc.strong}</p><h3>Onde perde</h3><p>${sc.weak}</p>`}]});
 if(art){const xd=XDRILL[id];
  P.push({h:id==='neido'?'V · As raízes':'V · Graus e armas',L:['a b','1fr 1.5fr','1fr'],pn:[
   {a:'a',k:'anim',K:P_(xd.k),cam:'solo',bg:xd.bg,prop:xd.prop,sfx,ov:`<div class="tag">${xd.n}</div>`},
   {a:'b',k:'text',cls:'tbl',html:id==='neido'
    ?`<p class="eb">V · De onde vem cada golpe</p><h2>Dez artes, uma raiz</h2><p>O Neidō não copia: pega de cada arte o que funcionou na ilha e joga fora o resto.</p><table>${sc.sources.map(r=>`<tr><th>${r[0]}</th><td>${r[1]}</td></tr>`).join('')}</table><p class="mute">Quem cria uma técnica nova apresenta na roda; aprovada, ela entra numa raiz com o nome de quem criou.</p>`
    :`<p class="eb">V · A arma acompanha o Grau</p><h2>O que cada Grau pode segurar</h2><table><tr class="hd"><th>Grau</th><th>Armas</th><th>Treino</th></tr>${sc.grades.map(r=>`<tr><th>${r[0]}</th><td><b>${r[1]}</b></td><td>${r[2]}</td></tr>`).join('')}</table>`}]})}
 P.push({h:art?'VI · A casa':'V · A casa',L:['a b / a c','1fr 1.15fr','1fr auto'],pn:[
  {a:'a',k:'anim',K:P_(BOW[id]),hw:BHW[id],cam:'solo',bg:'rays',inv:1,fx:.4,fy:.45,ov:`<div class="tag">${id==='salle'?'Le salut':id==='neido'?'Palma dupla':id==='cadetes'?'Continência':'Rei'}</div>`},
  {a:'b',k:'text',html:`<p class="eb">${art?'VI':'V'} · Regras da casa</p><ol class="rules">${sc.rules.map(r=>`<li>${r}</li>`).join('')}</ol><h3>${art?'Níveis':'Graus'}</h3><ol class="ranks">${sc.ranks.map(r=>`<li>${r}</li>`).join('')}</ol>`},
  {a:'c',k:'text',cls:'dark end',html:`<p class="eb">Fim do volume ${no}</p><p>Outros volumes da Via Marcial:</p><div class="oth">${all.filter(o=>o!==sc).map(o=>`<button type="button" data-sc="${o.id}"><i style="background:${o.color}"></i>${o.name}</button>`).join('')}</div>`}]});
 return P}

EL.openManga=id=>{const sc=ALLS().find(s=>s.id===id);if(!sc)return;MG.sc=sc;MG.pages=pagesFor(sc);MG.pg=0;MG.el.hidden=false;MG.el.style.setProperty('--sc',sc.color);mInit();heroOf(id);mgRender(1);cancelAnimationFrame(MG.raf);MG.raf=requestAnimationFrame(mgLoop)};
function mgClose(){MG.el.hidden=true;cancelAnimationFrame(MG.raf);MG.st.innerHTML='';MG.pans=[]}
window.mgClose=mgClose;
function mgGo(d){const n=MG.pg+d;if(n<0||n>=MG.pages.length){if(n>=MG.pages.length)mgClose();return}MG.pg=n;MG.dir=d;mgRender(d)}
function mgRender(d){const p=MG.pages[MG.pg],sc=MG.sc;const [areas,cols,rows]=p.L;
 MG.st.innerHTML=`<div class="mg-head"><span>${sc.name} <i>${sc.kana}</i></span><b>${p.h}</b></div><div class="pg${d<0?' back':''}" style="grid-template-areas:${areas.split('/').map(r=>`'${r.trim()}'`).join(' ')};grid-template-columns:${cols};grid-template-rows:${rows}"></div>`;
 const pg=MG.st.querySelector('.pg');MG.pans=p.pn.map((s,k)=>{const el=document.createElement('div');el.className='pn '+(s.k==='text'?'txt ':'')+(s.cls||'')+(s.inv?' inv':'');el.style.gridArea=s.a;el.style.animationDelay=(k*.07)+'s';
  if(s.k==='text')el.innerHTML=s.html;else{el.innerHTML=`<canvas></canvas>${s.ov||''}${s.sfx&&s.k==='anim'?`<div class="sfx dyn">${sfxL(s.sfx)}</div>`:''}${s.tname&&s.k==='anim'?`<div class="tcard"><b>${s.tname}</b><i>${s.tsub}</i></div>`:''}${s.steps?`<div class="kbar">${s.steps.map((x,i)=>`<b data-i="${i}">${i+1}. ${x}</b>`).join('')}<button class="slow" type="button" aria-pressed="${MG.slow}">Câmera lenta</button></div>`:''}`}
  pg.appendChild(el);return{el,s,cv:el.querySelector('canvas'),sfxEl:el.querySelector('.sfx.dyn'),tcEl:el.querySelector('.tcard'),bars:[...el.querySelectorAll('.kbar b')],done:false}});
 pg.querySelectorAll('.slow').forEach(b=>b.onclick=e=>{e.stopPropagation();MG.slow=!MG.slow;pg.querySelectorAll('.slow').forEach(x=>x.setAttribute('aria-pressed',MG.slow))});
 pg.querySelectorAll('[data-sc]').forEach(b=>b.onclick=e=>{e.stopPropagation();EL.openManga(b.dataset.sc)});
 const dots=$('#mgDots');dots.innerHTML=MG.pages.map((_,i)=>`<i class="${i===MG.pg?'on':''}"></i>`).join('');$('#mgPg').textContent=(MG.pg+1)+' / '+MG.pages.length;$('#mgPrev').disabled=MG.pg===0;$('#mgNext').querySelector('span').textContent=MG.pg===MG.pages.length-1?'Fechar':'Próxima';
 MG.t0=performance.now();requestAnimationFrame(()=>MG.pans.forEach(sizePan))}
function sizePan(pn){if(!pn.cv)return;const r=pn.cv.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,1.6);const W=Math.max(2,Math.round(r.width*dpr)),H=Math.max(2,Math.round(r.height*dpr));if(W===pn.W&&H===pn.H)return;
 pn.W=W;pn.H=H;pn.dpr=dpr;pn.cv.width=W;pn.cv.height=H;pn.ctx=pn.cv.getContext('2d');pn.bg=document.createElement('canvas');pn.bg.width=W;pn.bg.height=H;paintBg(pn.bg.getContext('2d'),W,H,pn.s.bg||'plain',pn.s.inv,(MG.pg+3)*97+pn.s.a.charCodeAt(0),pn.s.fx,pn.s.fy);pn.done=false;pn.hits=null}
addEventListener('resize',()=>{if(!MG.el.hidden)MG.pans.forEach(sizePan)});
const HP=V(0,0,0),PR=V(0,0,0),PQ=V(0,0,0),CP=V(0,0,0),CT=V(0,0,0),BK=[0,0,0];
function beastAt(B,t){let i=0;while(i<B.length-2&&t>=B[i+1][0])i++;const a=B[i],b=B[Math.min(i+1,B.length-1)];const u=b[0]>a[0]?sm(clamp((t-a[0])/(b[0]-a[0]),0,1)):1;for(let j=1;j<4;j++)BK[j-1]=a[j]+(b[j]-a[j])*u;MS.beast.position.set(BK[0],BK[1],0);MS.beast.rotation.z=BK[2]}
function spinObj(id){const ms=MS;if(!ms.sw[id]){const w=new THREE.Group(),g=buildSword(PRESET[id],inkSet(),{ink:true});const bb=new THREE.Box3().setFromObject(g),c=bb.getCenter(V(0,0,0)),L=bb.getSize(V(0,0,0)).length();g.position.copy(c).negate();w.add(g);w.scale.setScalar(Math.min(1,1.05/L));ms.sw[id]=w;ms.spin.add(w)}return ms.sw[id]}
/* câmera: aproximação lenta durante o golpe, tremor e zoom no impacto, ângulo holandês nos quadros parados */
function camSet(s,W,H,t,dur,shk){const ms=MS,cn=s.cam||'duo',cm=CAMS[cn],fz=MG.sc.id==='salle'&&cn!=='top'&&cn!=='spin'?-1:1,ox=s.rd&&/^(duo|duo3q|top|wide)$/.test(cn)?(s.rd-2.1)/2:0;
 CP.set(cm.p[0]+ox,cm.p[1],cm.p[2]*fz);CT.set(cm.t[0]+ox,cm.t[1],cm.t[2]*fz);
 if(s.k==='anim'&&cn!=='top'&&cn!=='spin')CP.lerp(CT,.12*sm(clamp(t/dur,0,1)));
 if(shk>0){let sd=(t*997|0)+3;const Rn=()=>(sd=sd*16807%2147483647)/2147483647-.5;CP.x+=Rn()*.07*shk;CP.y+=Rn()*.07*shk;CT.x+=Rn()*.035*shk;CT.y+=Rn()*.035*shk}
 ms.cam.fov=cm.f*(W/H<1?1.25:1)*(1-.08*shk);ms.cam.aspect=W/H;ms.cam.position.copy(CP);ms.cam.up.set(0,1,0);ms.cam.lookAt(CT);if(s.dutch)ms.cam.rotateZ(s.dutch);ms.cam.updateProjectionMatrix()}
/* linhas de ação desenhadas atrás da figura, na direção do movimento */
function speedLines(c,pn,ink){const mv=MS.mv,W=pn.W,H=pn.H;PR.copy(mv.p0).project(MS.cam);PQ.copy(mv.p1).project(MS.cam);const x0=(PR.x*.5+.5)*W,y0=(-PR.y*.5+.5)*H,x1=(PQ.x*.5+.5)*W,y1=(-PQ.y*.5+.5)*H;let dx=x0-x1,dy=y0-y1;const L=Math.hypot(dx,dy);if(L<5*pn.dpr)return;dx/=L;dy/=L;
 let sd=(mv.seed|0)*7+(pn.s.a.charCodeAt(0)|0)+11;const R=()=>(sd=sd*16807%2147483647)/2147483647;c.strokeStyle=ink;const k=clamp((mv.sp-3)/5,0,1);
 for(let i=0;i<26;i++){const o=(R()-.5)*2*(18+R()*70)*pn.dpr,b=-R()*L*.9,len=L*(.7+R()*1.8)+24*pn.dpr;const cx=x0+(-dy)*o+dx*b,cy=y0+dx*o+dy*b;c.globalAlpha=(.2+R()*.5)*k;c.lineWidth=(.5+R()*R()*3)*pn.dpr;c.beginPath();c.moveTo(cx,cy);c.lineTo(cx-dx*len,cy-dy*len);c.stroke()}c.globalAlpha=1}
function renderPan(pn,tt){const s=pn.s,ms=MS,W=pn.W,H=pn.H;if(!W)return;const r3=ms.r3,cv3=r3.domElement,id=MG.sc.id;
 if(cv3.width<W||cv3.height<H){r3.setSize(Math.max(cv3.width,W),Math.max(cv3.height,H),false)}
 const hero=heroOf(id,s.hw);Object.values(ms.heroes).forEach(h=>h.g.visible=h===hero);Object.values(ms.rivals).forEach(r=>r.g.visible=false);
 ms.ring.visible=!!(s.circle||s.prop==='ring');ms.ring.position.x=s.prop==='ring'?0:1.05;ms.ring.scale.setScalar(s.prop==='ring'?.9:1.05);ms.props.pell.visible=s.prop==='pell';ms.props.target.visible=s.prop==='target';ms.spin.visible=s.k==='spin';ms.trail.visible=false;ms.drops.visible=ms.drops2.visible=false;ms.beast.visible=false;ms.mv=null;
 let t=0,K=s.K,rv=null,loopA=1;
 if(s.k==='spin'){hero.g.visible=false;ms.shadow.visible=ms.sh2.visible=false;const sw=spinObj(id);Object.values(ms.sw).forEach(g=>g.visible=g===sw);sw.rotation.set(0,tt*.7,0);ms.spin.rotation.set(0,0,-1.0);ms.spin.position.set(.05,.1,0)}
 else{t=s.k==='still'?s.t:(tt%(K.dur+.35));if(s.k==='anim'&&t>K.dur)t=K.dur;loopA=s.k==='anim'?clamp((tt%(K.dur+.35))/.14,0,1):1;
  poseRig(hero,K,t);ms.shadow.visible=true;ms.shadow.position.set(hero.J.pel.x,.003,hero.J.pel.z);
  const rd=s.rd||2.1;if(s.RK){rv=rivalOf(s.rw);rv.g.visible=true;rv.g.position.x=rd;rv.ext=kTimes(K)._hk;poseRig(rv,s.RK,t);ms.sh2.visible=true;ms.sh2.position.set(rd-rv.J.pel.x,.003,-rv.J.pel.z)}else ms.sh2.visible=false;
  if(s.beast){ms.beast.visible=true;beastAt(s.beast,t)}
  if(!pn.hits){pn.hits=K.filter(k=>k.hit).map(k=>({t:k.t,p:hitPoint(hero,K,k,V(0,0,0))}));poseRig(hero,K,t)}
  trail(hero,K,t);if(s.fx==='spray'||s.fx==='crack')drops(hero,K,t,pn.hits,s.fx)}
 const isA=s.k==='anim',hitNow=isA&&pn.hits&&pn.hits.find(h=>t>=h.t&&t<h.t+.07);
 const shk=isA&&pn.hits?pn.hits.reduce((m,h)=>{const d=t-h.t;return d>=0&&d<.18?Math.max(m,1-d/.18):m},0):0;
 const inv=s.inv?1:0,flip=hitNow?1-inv:inv,ink=flip?'#f2ede4':'#0b0b0b';
 INKU.uDpr.value=pn.dpr;INKU.uInv.value=hitNow?1:0;ms.trail.material.uniforms.uSc.value.set(MG.sc.color);OUTU.uRes.value.set(W,H);OUTU.uPx.value=(s.k==='spin'?1.5:2.15)*pn.dpr;ms.ring.userData.m.color.set(flip?'#eee':'#111');ms.drops.material.color.set(flip?'#eee':'#111');ms.drops2.material.color.set(flip?'#eee':'#111');
 camSet(s,W,H,t,K?K.dur:1,shk);
 r3.setViewport(0,0,W,H);r3.setScissor(0,0,W,H);r3.setScissorTest(true);
 const c=pn.ctx;if(flip!==inv){c.fillStyle=flip?'#0b0b0c':'#f6f2ea';c.fillRect(0,0,W,H)}else c.drawImage(pn.bg,0,0);
 const fast=s.k!=='spin'&&ms.mv&&ms.mv.sp>3;
 if(fast)speedLines(c,pn,ink);
 // imagens fantasma: o corpo meio quadro atrás, em tinta rala
 if(fast&&!hitNow){const hid=[ms.ring,ms.trail,ms.drops,ms.drops2,ms.shadow,ms.sh2,ms.beast,ms.props.pell,ms.props.target].concat(rv?[rv.g]:[]),vis=hid.map(o=>o.visible);hid.forEach(o=>o.visible=false);
  [[.12,.14],[.06,.26]].forEach(([g,a])=>{poseRig(hero,K,Math.max(0,t-g));r3.clear();r3.render(ms.scene,ms.cam);c.globalAlpha=a*loopA;c.drawImage(cv3,0,cv3.height-H,W,H,0,0,W,H)});c.globalAlpha=1;
  poseRig(hero,K,t);hid.forEach((o,i)=>o.visible=vis[i])}
 r3.clear();r3.render(ms.scene,ms.cam);
 // fundo escuro: borda branca em volta da figura, como no mangá
 if(!hitNow&&(flip||s.bg!=='plain')){const hc=HALO.c||(HALO.c=document.createElement('canvas'));if(hc.width<W||hc.height<H){hc.width=Math.max(hc.width,W);hc.height=Math.max(hc.height,H)}const hx=hc.getContext('2d');hx.globalCompositeOperation='source-over';hx.clearRect(0,0,hc.width,hc.height);hx.drawImage(cv3,0,cv3.height-H,W,H,0,0,W,H);hx.globalCompositeOperation='source-in';hx.fillStyle='#f6f2ea';hx.fillRect(0,0,W,H);hx.globalCompositeOperation='source-over';
  const o=(s.k==='spin'?2:flip?3.2:2.6)*pn.dpr;c.globalAlpha=loopA;for(let a=0;a<8;a++)c.drawImage(hc,0,0,W,H,Math.cos(a*PI/4)*o,Math.sin(a*PI/4)*o,W,H)}
 c.globalAlpha=loopA;c.drawImage(cv3,0,cv3.height-H,W,H,0,0,W,H);c.globalAlpha=1;
 if(ms.trail.visible&&!hitNow)slashExtras(c,pn,ink);
 // estouro de impacto, vento e respingos de nanquim
 if(pn.hits&&isA)pn.hits.forEach(h=>{const dt=t-h.t;if(dt<0||dt>.7)return;PR.copy(h.p).project(ms.cam);const x=(PR.x*.5+.5)*W,y=(-PR.y*.5+.5)*H;let sd=h.t*1000|0;const R=()=>(sd=sd*16807%2147483647)/2147483647;
  c.strokeStyle=c.fillStyle=ink;
  if(dt<.32){const k=dt/.32;c.globalAlpha=1-k;for(let i=0;i<22;i++){const a=R()*TAU,r0=(10+R()*14)*pn.dpr*(1+k*2),r1=r0+(30+R()*60)*pn.dpr*(1+k);c.lineWidth=(1+R()*3)*pn.dpr*(1-k);c.beginPath();c.moveTo(x+Math.cos(a)*r0,y+Math.sin(a)*r0);c.lineTo(x+Math.cos(a)*r1,y+Math.sin(a)*r1);c.stroke()}
   if(s.fx==='wind'){c.lineWidth=2*pn.dpr;for(let j=0;j<4;j++){c.beginPath();c.ellipse(x,y,(60+j*26)*pn.dpr*(.6+k),(22+j*9)*pn.dpr*(.6+k),-.3,j,j+3.4);c.stroke()}}}
  if(dt<.6&&h.p.y<2.2){const k=dt/.6,D=pn.dpr;c.lineWidth=(3.4*(1-k)+.6)*D;c.globalAlpha=1-k;// anéis de impacto no chão
   [1,.62].forEach((m,j)=>{const r=(.2+k*1.9)*m;c.beginPath();for(let i=0;i<=40;i++){const a=i/40*TAU;PQ.set(h.p.x+Math.cos(a)*r,.01,h.p.z+Math.sin(a)*r).project(ms.cam);const X=(PQ.x*.5+.5)*W,Y=(-PQ.y*.5+.5)*H;i?c.lineTo(X,Y):c.moveTo(X,Y)}c.setLineDash(j?[6*D,5*D]:[]);c.stroke()});c.setLineDash([]);
   if(s.fx==='crack'||id==='montante'){c.lineWidth=2.2*D;c.globalAlpha=Math.min(1,(1-k)*2);let sd2=h.t*777|0;const Rq=()=>(sd2=sd2*16807%2147483647)/2147483647;for(let i=0;i<7;i++){let a=Rq()*TAU,r=.05;c.beginPath();PQ.set(h.p.x,.01,h.p.z).project(ms.cam);c.moveTo((PQ.x*.5+.5)*W,(-PQ.y*.5+.5)*H);for(let j=0;j<4;j++){a+=Rq()*.8-.4;r+=(.12+Rq()*.15)*Math.min(1,dt*6);PQ.set(h.p.x+Math.cos(a)*r,.01,h.p.z+Math.sin(a)*r).project(ms.cam);c.lineTo((PQ.x*.5+.5)*W,(-PQ.y*.5+.5)*H)}c.stroke()}}}
  const g=Math.min(1,dt/.05),fa=dt<.38?1:1-(dt-.38)/.32;c.globalAlpha=fa*.85;
  for(let i=0;i<16;i++){const a=R()*TAU,r=(16+R()*90)*pn.dpr*(.45+.55*g),sz=(1.2+R()*R()*7)*pn.dpr*g;const bx=x+Math.cos(a)*r,by=y+Math.sin(a)*r;c.beginPath();c.arc(bx,by,sz,0,TAU);c.fill();if(R()<.35){c.beginPath();c.ellipse(bx-Math.cos(a)*sz*2,by-Math.sin(a)*sz*2,sz*2.6,sz*.45,a,0,TAU);c.fill()}}
  const paper=flip?'#0b0b0c':'#f6f2ea',D=pn.dpr;c.lineJoin='round';
  // fumaça de contorno grosso (só a borda de fora)
  if(dt>.03&&dt<.95){const k=(dt-.03)/.92;c.globalAlpha=Math.min(1,(1-k)*1.6);c.beginPath();for(let i=0;i<4;i++){const a=R()*TAU,d=(18+R()*34)*D*(.35+k),cx=x+Math.cos(a)*d*1.5,cy=y+Math.sin(a)*d*.55+10*D,r=(9+R()*10)*D*(.45+k*.8);
    for(let j=0;j<3;j++){const aa=a+j*2.1,px=cx+Math.cos(aa)*r*.55,py=cy+Math.sin(aa)*r*.35;c.moveTo(px+r*.85,py);c.arc(px,py,r*.85,0,TAU)}}
   c.lineWidth=5*D;c.strokeStyle=ink;c.stroke();c.fillStyle=paper;c.fill()}
  // lascas voando com contorno
  if(dt<.7){const k=dt/.7;c.globalAlpha=1-k*k;c.lineWidth=1.8*D;for(let i=0;i<10;i++){const a=PI*.08+R()*PI*.84,v=(150+R()*240)*D,bx=x+Math.cos(a)*v*dt*(R()<.5?1:-1),by=y-Math.sin(a)*v*dt+700*D*dt*dt,sz=(3+R()*8)*D,rot=R()*6+dt*(R()*24-12),n=4+(R()*3|0);
    c.beginPath();for(let j=0;j<n;j++){const aa=rot+j/n*TAU,rr=sz*(.5+R()*.7),px=bx+Math.cos(aa)*rr,py=by+Math.sin(aa)*rr;j?c.lineTo(px,py):c.moveTo(px,py)}c.closePath();c.fillStyle=paper;c.fill();c.strokeStyle=ink;c.stroke()}}
  // raios de energia no ponto do golpe
  if(dt<.24){c.globalAlpha=1;for(let i=0;i<3;i++){let a=R()*TAU,px=x,py=y;const pts=[[px,py]];for(let j=0;j<5;j++){a+=R()*1.3-.65;const L=(9+R()*15)*D*(1+dt*3);px+=Math.cos(a)*L;py+=Math.sin(a)*L;pts.push([px,py])}
    [[4.5,ink],[1.6,paper]].forEach(([lw,col])=>{c.lineWidth=lw*D;c.strokeStyle=col;c.beginPath();pts.forEach((q,j)=>j?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke()})}}
  c.globalAlpha=1});
 if(pn.tcEl){const h=pn.hits&&pn.hits[0],dt=h?t-h.t:-1;pn.tcEl.classList.toggle('on',dt>-.04&&dt<1.5)}
 if(pn.sfxEl){const h=pn.hits&&pn.hits[pn.hits.length-1];const dt=h?t-h.t:-1;const on=dt>-.02&&dt<.75;pn.sfxEl.style.opacity=on?1:0;if(on&&h){PR.copy(h.p).project(ms.cam);pn.sfxEl.style.left=clamp((PR.x*.5+.5)*100,8,70)+'%';pn.sfxEl.style.top=clamp((-PR.y*.5+.5)*100-22,4,60)+'%';pn.sfxEl.style.transform=`rotate(-8deg) scale(${1.25-Math.min(dt,.12)*2})`}}
 if(pn.bars.length){const si=stepAt(K,t);pn.bars.forEach((b,i)=>b.classList.toggle('on',i===si));const tx=pn.el.closest('.pg').querySelectorAll('.stp li');tx.forEach((li,i)=>li.classList.toggle('on',i===si))}}
/* rastro: reamostra o movimento da lâmina (ou do membro mais rápido, sem arma) no último quarto de segundo */
const TP=V(0,0,0),TB=V(0,0,0),TQ=V(0,0,0),TPo={},TJ=newJ(),MV={p0:V(0,0,0),p1:V(0,0,0),sp:0,seed:0};
const LIMBS=[['hR','eR'],['hL','eL'],['tR','kR'],['tL','kL'],['kR','hipR'],['kL','hipL'],['eR','sR']];
function limbAt(R,K,t,li,a,b){evalK(K,Math.max(0,t),TPo);solve(R,TPo,TJ);a.copy(TJ[LIMBS[li][0]]);if(b)b.lerpVectors(TJ[LIMBS[li][0]],TJ[LIMBS[li][1]],.4)}
/* extras do corte: dois traços finos acompanhando o arco e faíscas na ponta */
function slashExtras(c,pn,ink){const ms=MS,N=ms.N,pos=ms.trail.geometry.attributes.position,al=ms.trail.geometry.attributes.a,W=pn.W,H=pn.H,D=pn.dpr,P=[];
 for(let i=0;i<N;i++){const a=al.getX(i*2);if(a<.08){if(P.length)break;continue}PR.set(pos.getX(i*2),pos.getY(i*2),pos.getZ(i*2)).project(ms.cam);P.push([(PR.x*.5+.5)*W,(-PR.y*.5+.5)*H,a])}
 if(P.length<4)return;c.strokeStyle=ink;c.lineCap='round';
 [[7,1.4,.85],[14,.9,.6]].forEach(([o,lw,len])=>{c.lineWidth=lw*D;c.beginPath();const n=Math.floor(P.length*len);for(let i=1;i<n;i++){const [x0,y0]=P[i-1],[x1,y1]=P[i];let nx=-(y1-y0),ny=x1-x0;const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;const X=x1+nx*o*D,Y=y1+ny*o*D;c.globalAlpha=P[i][2];i>1?c.lineTo(X,Y):c.moveTo(X,Y)}c.stroke()});
 const [sx,sy,sa]=P[0];if(sa>.3){c.globalAlpha=1;c.fillStyle=ink;const r=(9+Math.random()*5)*D;c.beginPath();for(let k=0;k<8;k++){const a=k*PI/4,rr=k%2?r*.22:r;c.lineTo(sx+Math.cos(a)*rr,sy+Math.sin(a)*rr)}c.closePath();c.fill()}
 c.globalAlpha=1;c.lineCap='butt'}
function trail(R,K,t){const ms=MS,N=ms.N,pos=ms.trail.geometry.attributes.position,al=ms.trail.geometry.attributes.a;let any2=false,prevT=null,li=0;const none=!!BLADES[R.pr.b].none;
 if(none){let best=-1;for(let j=0;j<LIMBS.length;j++){limbAt(R,K,t,j,TP);limbAt(R,K,t-.05,j,TB);const d=TP.distanceTo(TB)*(j>=4?.8:1);if(d>best){best=d;li=j}}}
 for(let i=0;i<N;i++){const tt=t-i*.013;
  if(none)limbAt(R,K,tt,li,TP,TB);
  else{evalK(K,Math.max(0,tt),TPo);if(TPo.sw==='saya'){al.setX(i*2,0);al.setX(i*2+1,0);pos.setXYZ(i*2,0,0,0);pos.setXYZ(i*2+1,0,0,0);if(i===0)MV.p0.set(0,0,0);if(i===8)MV.p1.set(0,0,0);continue}
   dirA(TPo.d[0],TPo.d[1],TQ);TB.set(TPo.h[0]+TPo.r[0],TPo.h[1],TPo.h[2]+TPo.r[2]).addScaledVector(TQ,-(TPo.so||0));TP.copy(TB).addScaledVector(TQ,GY+R.L*.97);TB.addScaledVector(TQ,GY+R.L*.38)}
  if(i===0)MV.p0.copy(TP);if(i===8)MV.p1.copy(TP);
  let sp=0;if(prevT){sp=prevT.distanceTo(TP)/.013}prevT=(prevT||V(0,0,0)).copy(TP);
  {const u=i/(N-1),pk=.28,pf=u<pk?.35+.65*Math.sin(u/pk*PI/2):.05+.95*Math.pow(1-(u-pk)/(1-pk),1.3);TB.sub(TP).multiplyScalar(pf).add(TP)}
  const a=clamp((sp-(none?1.6:2.2))/5,0,1)*Math.pow(1-i/N,.55)*.95;if(a>.02)any2=true;pos.setXYZ(i*2,TP.x,TP.y,TP.z);pos.setXYZ(i*2+1,TB.x,TB.y,TB.z);al.setX(i*2,a);al.setX(i*2+1,a*.3)}
 if(N>1){al.setX(0,al.getX(2));al.setX(1,al.getX(3))}pos.needsUpdate=al.needsUpdate=true;ms.trail.geometry.computeBoundingSphere();ms.trail.visible=any2;
 MV.sp=MV.p0.distanceTo(MV.p1)/(8*.011);MV.seed=t*24|0;ms.mv=MV}
function drops(R,K,t,hits,kind){const ms=MS;if(!hits||!hits.length)return;const h=hits[hits.length-1],dt=t-h.t;if(dt<0||dt>1.1)return;
 [[ms.drops,90],[ms.drops2,30]].forEach(([P,n],j)=>{const a=P.geometry.attributes.position;let sd=7+j*31;const Rn=()=>(sd=sd*16807%2147483647)/2147483647;
  for(let i=0;i<n;i++){const ts=Rn()*.12,e=dt-ts;let x=1e5,y=0,z=0;if(e>0&&e<.9){const vx=kind==='crack'?(Rn()-.5)*3:1+Rn()*3.5,vy=kind==='crack'?2+Rn()*3:1+Rn()*2.6,vz=(Rn()-.5)*2.4;x=h.p.x+vx*e*(kind==='crack'?1:.8)-(kind==='crack'?0:.2);y=Math.max(.01,(kind==='crack'?.02:h.p.y)+vy*e-4.9*e*e);z=h.p.z+vz*e}else{Rn();Rn();Rn()}a.setXYZ(i,x,y,z)}
  a.needsUpdate=true;P.visible=true})}
function mgLoop(){if(MG.el.hidden)return;MG.raf=requestAnimationFrame(mgLoop);const now=performance.now(),tt=window.mgT!=null?window.mgT:(now-MG.t0)/1000*(MG.slow?.3:1);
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
const FPART=[['b','Lâmina',SWB,'Define o alcance e se a arma corta ou estoca.'],['g','Guarda',GUARDS,'Protege a mão e prende a lâmina do rival.'],['h','Empunhadura',GRIPS,'Uma mão, mão e meia ou duas mãos.'],['p','Pomo',POMS,'O contrapeso: muda o equilíbrio.'],['c','Núcleo',CORES,'Elisita deixa a lâmina mais leve e resistente.']];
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
function openForge(){showInfo({t:'Forja da Lâmina',sub:'Monte a sua espada',cat:'Via Marcial',body:forgeHTML(),rel:['lamina-elisiana','escolas-lamina']});bindForge()}
function bindForge(){const b=$('#pBody');b.querySelectorAll('[data-k]').forEach(x=>x.onclick=()=>{FG.st[x.dataset.k]=x.dataset.v;refreshForge()});
 b.querySelectorAll('[data-pre]').forEach(x=>x.onclick=()=>{FG.st=X(PRESET[x.dataset.pre]);refreshForge()});
 const ex=b.querySelector('[data-ex]');if(ex)ex.onclick=()=>{FG.ex=!FG.ex;refreshForge()}}
function refreshForge(){const sc=$('#panel').scrollTop;$('#pBody').innerHTML=forgeHTML();bindForge();$('#panel').scrollTop=sc;if(FG.w)FG.w.rebuild()}

/* ================= A VIA MARCIAL ================= */
function signTex(t1,t2,col,fs=92){return canvasTex(1024,256,(g,W,H)=>{g.fillStyle='#16151a';g.fillRect(0,0,W,H);g.strokeStyle=col||'#e2c07a';g.lineWidth=6;g.strokeRect(14,14,W-28,H-28);g.fillStyle='#f3ede0';g.textAlign='center';g.font='400 '+fs+'px Marcellus, serif';g.fillText(t1,W/2,130);g.fillStyle=col||'#e2c07a';g.font='800 54px "Shippori Mincho B1", serif';g.fillText(t2,W/2,205)})}
function noboriTex(sc){return canvasTex(256,768,(g,W,H)=>{g.fillStyle=sc.color;g.fillRect(0,0,W,H);g.fillStyle='rgba(0,0,0,.18)';for(let y=0;y<H;y+=6)g.fillRect(0,y,W,2);g.strokeStyle='#f3ede0';g.lineWidth=8;g.strokeRect(16,16,W-32,H-32);
 g.fillStyle='#f3ede0';g.font='800 70px "Shippori Mincho B1", serif';g.textAlign='center';[...sc.kana].slice(0,5).forEach((c,i)=>g.fillText(c,W/2,120+i*84));g.font='700 24px Figtree, sans-serif';sc.name.split(' ').forEach((w2,i,a)=>g.fillText(w2.toUpperCase(),W/2,H-80+i*30-(a.length-1)*15))})}
function shojiTex(){return canvasTex(256,256,(g,W,H)=>{g.fillStyle='#efe6d2';g.fillRect(0,0,W,H);g.strokeStyle='#5a4030';g.lineWidth=6;g.strokeRect(0,0,W,H);g.lineWidth=3;for(let i=1;i<4;i++){g.beginPath();g.moveTo(i*W/4,0);g.lineTo(i*W/4,H);g.stroke()}for(let j=1;j<5;j++){g.beginPath();g.moveTo(0,j*H/5);g.lineTo(W,j*H/5);g.stroke()}})}
function timberTex(){const t=canvasTex(256,256,(c,W,H)=>{c.fillStyle='#efe6d6';c.fillRect(0,0,W,H);c.strokeStyle='#3a2416';c.lineWidth=14;c.strokeRect(0,0,W,H);c.beginPath();c.moveTo(0,H/2);c.lineTo(W,H/2);c.moveTo(W/2,0);c.lineTo(W/2,H);c.moveTo(0,0);c.lineTo(W/2,H/2);c.moveTo(W,0);c.lineTo(W/2,H/2);c.stroke()});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,2);return t}
function screenTex(sc){return canvasTex(512,288,(g,W,H)=>{g.fillStyle='#0b0b10';g.fillRect(0,0,W,H);g.strokeStyle='#efe8d8';for(let i=0;i<140;i++){const a=Math.random()*TAU,r=60+Math.random()*40;g.lineWidth=Math.random()*2;g.beginPath();g.moveTo(W/2+Math.cos(a)*r,H/2+Math.sin(a)*r);g.lineTo(W/2+Math.cos(a)*400,H/2+Math.sin(a)*400);g.stroke()}
 g.fillStyle='#b38aff';g.font='400 64px "Dela Gothic One", sans-serif';g.textAlign='center';g.fillText('風が変わった',W/2,H/2+20);g.fillStyle='#efe8d8';g.font='700 18px Figtree';g.fillText('REPLAY · MICÉLIO · 0,25×',W/2,H-24);g.fillStyle='#ff4060';g.beginPath();g.arc(30,28,8,0,TAU);g.fill()})}
EL.def('laminas',{title:'Via Marcial',parent:'academia',kana:'武の道',sub:'A ala de combate da Academia Amaranto',desc:'Uma rua inteira dedicada à luta. A oeste, as cinco escolas de espada. A leste, o Pátio das Artes, o dojo do Neidō, a arte marcial nascida na ilha, e o quartel do Corpo de Cadetes, onde a arma acompanha o Grau. Clique em qualquer casa para ler sobre ela e abrir o mangá, ou siga até a Forja, no fim da rua.',lore:'via-marcial',seed:131,
build(w){const s=w.scene;s.fog=new THREE.Fog('#c9b8a6',90,330);w.min=6;w.max=150;w.home={p:[0,40,40],t:[0,0,-46]};w.polar=[.2,PI*.47];w.bloom=.55;w.bound=[0,-45,62];
 const rig=skyRig(w,{R:600,shadow:75,D:170});groundDisc(s,240,'#8b8170','#6f7a5a',{f:.3});backdrop(s,200,{n:40,h0:30,h1:70});forestRing(s,120,170,160,['#3f5a3a','#4a6b40','#5a7a48']);
 const win=winMat('#e6dccb','#ffcf8a',1.5);w.win.push(win);const dark=std('#2a2622'),wood=std('#6b4a32'),stoneM=std('#bdb3a2'),road=std('#8d857a');
 const tx=stoneTex();tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.repeat.set(2,30);road.map=tx;road.color.set('#bbb3a6');
 s.add(mesh(new THREE.PlaneGeometry(9,140).rotateX(-PI/2),road,[0,.03,-45],false));
 [-1,1].forEach(sd=>{s.add(mesh(new THREE.BoxGeometry(2.4,.22,140),std('#a39a8c'),[sd*5.7,.11,-45],false));});
 // portal de entrada
 const gate=group(s,[0,0,14]);[-6.5,6.5].forEach(x=>gate.add(mesh(new THREE.BoxGeometry(1.2,9,1.2),dark,[x,4.5,0])));gate.add(mesh(new THREE.BoxGeometry(15.5,1,1.4),dark,[0,9.3,0]));gate.add(mesh(new THREE.BoxGeometry(17,.5,1.8),std('#8a2a2a'),[0,10,0]));
 const sg=mesh(new THREE.PlaneGeometry(9,2.25),new THREE.MeshStandardMaterial({map:signTex('Via Marcial','武の道'),roughness:.7}),[0,7.6,.62],false);gate.add(sg);const sg2=mesh(new THREE.PlaneGeometry(9,2.25),new THREE.MeshStandardMaterial({map:signTex('A arma acompanha o Grau','武は位と共に',null,62),roughness:.7}),[0,7.6,-.62],false);sg2.rotation.y=PI;gate.add(sg2);
 // postes, árvores e varais de bandeirolas
 const lamps=[];for(let z=8;z>-100;z-=12)lamps.push([-5.2,z],[5.2,z]);w.win.push(lampPosts(s,lamps));
 for(let z=6;z>-96;z-=18)[-1,1].forEach(sd=>{const t=group(s,[sd*5.6,0,z-6]);t.add(mesh(new THREE.CylinderGeometry(.18,.25,3.2,7),wood,[0,1.6,0]));t.add(mesh(new THREE.SphereGeometry(1.5,10,8),std(any(['#e8a0b4','#d98aa0','#7a9a5a'])),[0,3.9,0]))});
 const flagG=new THREE.ConeGeometry(.28,.6,3);flagG.rotateX(PI);const fl=[];for(let z=8;z>-100;z-=12)for(let i=0;i<14;i++)fl.push([-5+i*10/13,4.6-Math.sin(i/13*PI)*.9,z,EL.SCHOOLS.concat(EL.ARTS)[((i+Math.round(-z/12))%7+7)%7].color]);
 const fi=inst(flagG,std('#ffffff',{side:THREE.DoubleSide}),fl.length,(m,i)=>{m.position.set(fl[i][0],fl[i][1],fl[i][2]);m.rotation.y=rr(-.3,.3);m.scale.set(1,1,.2)});fl.forEach((f,i)=>fi.setColorAt(i,C(f[3])));fi.instanceColor.needsUpdate=true;s.add(fi);
 for(let z=8;z>-100;z-=12)s.add(tube([[-5.2,4.9,z],[0,3.9,z],[5.2,4.9,z]],.02,dark,16));
 const wk=walkers(s,22,i=>({c:[i%2?2.2:-2.2,-45],r:1.2+rnd()*.6,e:40,a:rnd()*TAU,s:(i%2?1:-1)*rr(.012,.02)}));
 // os pátios das escolas
 const NPC=[];w.npc=NPC;
 const camOff=(g,c,t)=>{g.updateMatrixWorld(true);const a=g.localToWorld(V(...c)),b=g.localToWorld(V(...t));return[a.x-b.x,a.y-b.y,a.z-b.z]};
 const mgAct=sc=>({top:1,l:'Abrir o mangá: '+sc.name,s:'Volume animado · filosofia, treino e três técnicas',k:sc.kana,c:sc.color,f:()=>EL.openManga(sc.id)});
 const loopK=ks=>{const F=ks[0][1];let ly=null;ks.forEach(k=>{if(k[1].y!=null)ly=k[1].y});const fy=F.y||0,ny=ly==null?fy:fy+360*Math.round((ly-fy)/360);return prep(ks.concat([[ks[ks.length-1][0]+.8,X(F,{st:undefined,hit:undefined,y:ny})]]))};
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
 const SIDE=[-1,-1,-1,-1,-1],ZC=[-6,-24,-42,-60,-78];
 EL.SCHOOLS.forEach((sc,k)=>{const sd=SIDE[k],g=group(s,[sd*7.4,0,ZC[k]],sd<0?PI/2:-PI/2);COMP[sc.id](g);
  // estandarte (nobori) no portão
  const pole=group(g,[-7.2,0,.4]);pole.add(mesh(new THREE.CylinderGeometry(.12,.14,9,8),std('#3a2a1a'),[0,4.5,0]));const nb=mesh(new THREE.PlaneGeometry(1.9,5.6),new THREE.MeshStandardMaterial({map:noboriTex(sc),side:THREE.DoubleSide,roughness:.85}),[1.05,5.6,0],false);pole.add(nb);(w.flags=w.flags||[]).push(nb);
  // o par que treina a primeira técnica e um aluno solo
  const T=TECH[TECHS[sc.id][0]],a=makeRig(sc.id,worldSet(sc.id),false,PRESET[sc.id]),b=makeRig(sc.id,worldSet(sc.id,1),false,PRESET[sc.id],sc.id==='salle'?{fem:0,hair:'neat'}:{fem:1,hair:'long',beard:0,mous:0});a.g.position.set(-1.05,0,-4.2);b.g.position.set(1.05,0,-4.2);b.g.rotation.y=PI;g.add(a.g,b.g);
  const c2=makeRig(sc.id,worldSet(sc.id,1),false,PRESET[sc.id],{hair:sc.id==='destreza'?'messy':undefined});c2.g.position.set(sc.id==='montante'?-6.68:-4.6,0,sc.id==='montante'?-8.6:-8);g.add(c2.g);
  NPC.push({R:a,K:loopK(T.hero),o:k*.7,g},{R:b,K:loopK(T.rival),o:k*.7,g},{R:c2,K:loopK(DRILL[sc.id].k),o:k*1.3+.4,g});
  pick(w,g,'esc-'+sc.id);
  hot(w,{id:'esc-'+sc.id,name:sc.name,at:anchor(g,0,2.3,-4.2),cam:camOff(g,[6.4,4.4,1.4],[0,2.3,-4.2]),lore:'escola-'+sc.id,acts:[mgAct(sc)]})});
 // ---------- o lado leste: Pátio das Artes, dojo do Neidō e quartel dos Cadetes ----------
 const pair=(g,T,look,M1,M2,x,z,rd,ry=0,ob={})=>{const pg=group(g,[x,0,z],ry),a=makeRig(look,M1,false,PRESET[T.hw||'nada']),b=makeRig(look,M2,false,PRESET[T.rw||'nada'],ob);a.g.position.set(-rd/2,0,0);b.g.position.set(rd/2,0,0);b.g.rotation.y=PI;pg.add(a.g,b.g);
  NPC.push({R:a,K:loopK(T.hero),o:rnd()*3,g:pg});if(T.rival)NPC.push({R:b,K:loopK(T.rival),o:NPC[NPC.length-1].o,g:pg});return[a,b,pg]};
 const solo=(g,K,look,M,pr,x,z,ry=0,y=0,o={})=>{const R=makeRig(look,M,false,PRESET[pr],o);R.g.position.set(x,y,z);R.g.rotation.y=ry;g.add(R.g);NPC.push({R,K:loopK(K),o:rnd()*3,g});return R};
 const board=(g,t1,t2,col,x=0)=>{const b=group(g,[x,0,1.4]);[-2.4,2.4].forEach(px=>b.add(mesh(new THREE.BoxGeometry(.22,3.6,.22),dark,[px,1.8,0])));b.add(mesh(new THREE.BoxGeometry(5.6,.3,.4),dark,[0,3.75,0]));const p=mesh(new THREE.PlaneGeometry(4.6,1.15),new THREE.MeshStandardMaterial({map:signTex(t1,t2,col),roughness:.7}),[0,3.0,.13],false);b.add(p);const p2=p.clone();p2.rotation.y=PI;p2.position.z=-.13;b.add(p2)};
 const MN=worldSet('neido'),MN2=worldSet('neido',1),MC=worldSet('cadetes'),MC2=worldSet('cadetes',1);
 const ART={
  patio:g=>{g.add(mesh(new THREE.PlaneGeometry(26,19).rotateX(-PI/2),std('#cdbf9f'),[0,.04,-9.5],false));
   const wall=mesh(new THREE.BoxGeometry(25,5,.6),std('#b9785a'),[0,2.5,-19]);g.add(wall);g.add(mesh(new THREE.PlaneGeometry(14,2.2),new THREE.MeshStandardMaterial({map:signTex('Pátio das Artes','技の庭','#f3c98a'),roughness:.8}),[0,3.2,-18.68],false));
   for(let x=-12;x<=12;x+=6)g.add(mesh(new THREE.CylinderGeometry(.22,.26,5.4,10),dark,[x,2.7,-13]));const rf=mesh(new THREE.BoxGeometry(26,.35,7),std('#5a3a2a'),[0,5.5,-15.8]);rf.rotation.x=-.12;g.add(rf);
   // ringue de boxe e muay thai
   const rg=group(g,[-6.5,0,-6.5]);rg.add(mesh(new THREE.BoxGeometry(5.4,.7,5.4),std('#2c2d36'),[0,.35,0]));rg.add(mesh(new THREE.BoxGeometry(5,.04,5),std('#dcd6c8'),[0,.72,0],false));
   const cs=[[-2.4,-2.4],[2.4,-2.4],[2.4,2.4],[-2.4,2.4]];cs.forEach(([x,z],i)=>rg.add(mesh(new THREE.CylinderGeometry(.08,.08,1.7,8),std(i%2?'#2f5f9a':'#b3142c'),[x,1.55,z])));
   const rope=std('#efe6d6');for(let k=0;k<3;k++)for(let i=0;i<4;i++){const a=cs[i],b=cs[(i+1)%4],y=1.05+k*.32;rg.add(tube([[a[0],y,a[1]],[b[0],y,b[1]]],.025,rope,2))}
   // tatame de judô e jiu-jítsu
   g.add(mesh(new THREE.BoxGeometry(6.4,.12,6.4),std('#4f7a4a'),[6.2,.06,-6.5]));g.add(mesh(new THREE.BoxGeometry(5.2,.13,5.2),std('#d8c46a'),[6.2,.07,-6.5]));
   // roda de capoeira
   g.add(mesh(new THREE.CircleGeometry(2.6,32).rotateX(-PI/2),std('#e2d2a8'),[0,.06,-11.5],false));for(let k=0;k<12;k++){const a=k/12*TAU;if(Math.abs(a-PI/2)<.5)continue;g.add(mesh(new THREE.CylinderGeometry(.22,.24,.42,8),wood,[Math.cos(a)*3.2,.21,-11.5+Math.sin(a)*3.2]))}
   const bm=group(g,[2.9,0,-14.2],-.3);bm.add(tube([[0,.1,0],[.18,.9,0],[0,1.7,0]],.018,wood,10));bm.add(mesh(new THREE.SphereGeometry(.14,10,8),std('#c9a35a'),[.12,.4,.05]));
   pair(rg,{hero:BOXE[0],rival:BOXE[1]},'boxer',MN,MN2,0,0,1.2).forEach(o=>o.position&&(o.position.y=.72));
   pair(g,TECH.raiz,'judoca',MN,MN2,6.2,-6.5,1.15,.6,{fem:1,hair:'long',beard:0,mous:0});
   const cp=group(g,[0,0,-11.5],.2);const ca=makeRig('capoeira',MN,false,PRESET.nada),cb=makeRig('capoeira',MN2,false,PRESET.nada,{fem:1,hair:'long',beard:0,mous:0});ca.g.position.x=-.78;cb.g.position.x=.78;cb.g.rotation.y=PI;cp.add(ca.g,cb.g);
   NPC.push({R:ca,K:loopK(TECH.mare.hero),o:.3,g:cp},{R:cb,K:loopK(DRILL.neido.k),o:0,g:cp})},
  neido:g=>{g.add(mesh(new THREE.CircleGeometry(12.5,48).rotateX(-PI/2),std('#dccb9c'),[0,.04,-10],false));
   const sp=[];for(let i=0;i<=160;i++){const a=i/160*TAU*3.2,r=.4+a*.42;sp.push([Math.cos(a)*r,.07,-8+Math.sin(a)*r])}g.add(tube(sp,.04,std('#9a7a4a'),320));
   const hall=group(g,[0,0,-20]);hall.add(mesh(new THREE.CylinderGeometry(7.6,7.9,.8,28),stoneM,[0,.4,0]));hall.add(mesh(new THREE.CylinderGeometry(6.6,6.8,4.4,28),std('#ece1c8'),[0,3,0]));
   for(let k=0;k<14;k++){const a=k/14*TAU;hall.add(mesh(new THREE.CylinderGeometry(.18,.18,4.4,8),std('#5a2a1e'),[Math.cos(a)*6.85,3,Math.sin(a)*6.85]))}
   hall.add(mesh(new THREE.ConeGeometry(9.8,3.6,28),std('#3a2a22'),[0,7,0]));hall.add(mesh(new THREE.ConeGeometry(4.2,2.6,20),std('#4a3428'),[0,9.2,0]));hall.add(mesh(new THREE.SphereGeometry(.4,10,8),std('#c8102e'),[0,10.6,0]));
   hall.add(mesh(new THREE.BoxGeometry(2.6,3.2,.4),dark,[0,2.4,6.7]));hall.add(mesh(new THREE.PlaneGeometry(4.4,1.1),new THREE.MeshStandardMaterial({map:signTex('Neidō','根道','#e8a070'),roughness:.8}),[0,4.6,6.82],false));
   // a árvore das raízes
   const tr=group(g,[-7.2,0,-5.5]);tr.add(mesh(new THREE.CylinderGeometry(.7,1.3,5.4,10),wood,[0,2.7,0]));[[0,6.2,0,2.6],[1.6,5.6,.8,1.8],[-1.5,5.4,-.6,1.9],[.4,5.2,-1.6,1.7]].forEach(([x,y,z,r])=>tr.add(mesh(new THREE.SphereGeometry(r,12,10),std('#4a6b3a'),[x,y,z])));
   for(let k=0;k<9;k++){const a=k/9*TAU+.2,R0=1.1,R1=2.2+rnd()*1.6;tr.add(tube([[Math.cos(a)*.6,1.4,Math.sin(a)*.6],[Math.cos(a)*R0*1.4,.5,Math.sin(a)*R0*1.4],[Math.cos(a)*R1,.06,Math.sin(a)*R1]],.13+rnd()*.06,wood,12))}
   for(let k=0;k<7;k++){const a=rnd()*TAU,r=1+rnd()*1.6;tr.add(tube([[Math.cos(a)*r,5,Math.sin(a)*r],[Math.cos(a)*r*1.05,2.6,Math.sin(a)*r*1.05],[Math.cos(a)*r*1.1,.1,Math.sin(a)*r*1.1]],.04,wood,8))}
   // troncos de canela e joelho
   const rope=std('#c9b27a');[[5.8,-3.4],[7.6,-6.6],[5.8,-9.8]].forEach(([x,z],i)=>{g.add(mesh(new THREE.CylinderGeometry(.26,.3,2.2,10),wood,[x,1.1,z]));for(let y=.4;y<2;y+=.14)g.add(mesh(new THREE.TorusGeometry(.29,.035,5,14).rotateX(PI/2),rope,[x,y,z],false));
    if(i===0)solo(g,XDRILL.neido.k,'neido',MN,'nada',x-1.08,z)});
   pair(g,TECH.espinho,'neido',MN,MN2,-.5,-9,1.0,.4,{fem:1,hair:'long',beard:0,mous:0});
   solo(g,DRILL.neido.k,'neido',MN2,'nada',2.4,-12.5,-.5,0,{fem:1,hair:'long',beard:0,mous:0});solo(g,DRILL.neido.k,'neido',MN,'nada',-2.8,-13.2,.7)},
  cadetes:g=>{g.add(mesh(new THREE.PlaneGeometry(29,15).rotateX(-PI/2),std('#9a9890'),[0,.04,-8],false));for(let x=-12;x<=12;x+=4)g.add(mesh(new THREE.BoxGeometry(.08,.02,13),std('#efece4'),[x,.06,-8],false));
   const bk=group(g,[0,0,-22]);bk.add(mesh(new THREE.BoxGeometry(26,5.2,7),std('#c9c0ad'),[0,2.6,0]));const rf=mesh(gableGeo(8,2.6,26.6),std('#4a5560'),[0,5.2,0]);rf.rotation.y=PI/2;bk.add(rf);
   for(let x=-11;x<=11;x+=2.75)if(Math.abs(x)>1.5)bk.add(mesh(new THREE.BoxGeometry(1.3,1.6,.2),win,[x,3,3.52],false));bk.add(mesh(new THREE.BoxGeometry(2.4,3.4,.3),std('#2d3b44'),[0,1.7,3.55]));bk.add(mesh(new THREE.PlaneGeometry(6,1.2),new THREE.MeshStandardMaterial({map:signTex('Corpo de Cadetes','士官候補生','#9fc4d8'),roughness:.8}),[0,4.4,3.56],false));
   const mast=group(g,[-12.6,0,-3]);mast.add(mesh(new THREE.CylinderGeometry(.08,.11,11,8),std('#d8d8d8',{metalness:.5,roughness:.3}),[0,5.5,0]));const fl2=mesh(new THREE.PlaneGeometry(2.8,1.7),std('#7a1f3d',{side:THREE.DoubleSide}),[1.45,9.9,0],false);mast.add(fl2);w.flags.push(fl2);
   // pista de obstáculos
   g.add(mesh(new THREE.BoxGeometry(3.2,2.2,.4),std('#8a7a62'),[9.5,1.1,-3.5]));const nt=group(g,[9.5,0,-7.4]);[-1.6,1.6].forEach(x=>nt.add(mesh(new THREE.CylinderGeometry(.08,.08,3,8),wood,[x,1.5,0])));
   for(let k=0;k<6;k++){nt.add(tube([[-1.6,.4+k*.5,0],[1.6,.4+k*.5,0]],.018,rope2(),2));nt.add(tube([[-1.6+k*.64,.4,0],[-1.6+k*.64,2.9,0]],.018,rope2(),2))}
   g.add(mesh(new THREE.BoxGeometry(.24,.2,5),wood,[12.6,.95,-10]));[-2,0,2].forEach(z=>g.add(mesh(new THREE.BoxGeometry(.16,.9,.16),dark,[12.6,.45,-10+z])));
   for(let k=0;k<6;k++)g.add(mesh(new THREE.TorusGeometry(.42,.16,8,16).rotateX(PI/2),std('#26262a'),[7+(k%2)*1.1,.16,-11.5-k*.9]));
   // estande de arco
   [-13,-10.6,-8.2].forEach(x=>{const tg=group(g,[x,0,-16.2]);tg.add(mesh(new THREE.BoxGeometry(.1,1.4,.1),wood,[0,.7,-.2]));[['#efece4',.62,0],['#22232b',.44,.01],['#b3142c',.22,.02]].forEach(([c,r,dz])=>tg.add(mesh(new THREE.CylinderGeometry(r,r,.08,20).rotateX(PI/2),std(c),[0,1.5,dz],false)))});
   // armaria: lanças e bastões
   const ar=group(g,[4.4,0,-17.6]);ar.add(mesh(new THREE.BoxGeometry(3.4,.2,.5),wood,[0,.3,0]));ar.add(mesh(new THREE.BoxGeometry(3.4,.14,.5),wood,[0,1.7,0]));for(let k=0;k<9;k++){const x=-1.5+k*.375;ar.add(mesh(new THREE.CylinderGeometry(.025,.025,2.3,6),wood,[x,1.25,0]));if(k%2)ar.add(mesh(new THREE.ConeGeometry(.05,.22,6),std('#cfd6de',{metalness:.5,roughness:.3}),[x,2.5,0]))}
   // boneco de criatura e o lanceiro
   const bd=group(g,[3.4,0,-6.2]);bd.add(mesh(new THREE.BoxGeometry(1.8,.15,.9),wood,[0,.08,0]));[-.5,.5].forEach(x=>bd.add(mesh(new THREE.CylinderGeometry(.07,.07,1,6),wood,[x,.6,0])));bd.add(mesh(new THREE.SphereGeometry(.6,12,10).scale(1.3,.7,.7),std('#b8a06a'),[0,1.25,0]));bd.add(mesh(new THREE.SphereGeometry(.3,10,8),std('#a08a5a'),[-.85,1.45,0]));[-1,1].forEach(z=>{const h=mesh(new THREE.ConeGeometry(.06,.36,6),std('#e8e0cc'),[-.9,1.75,z*.14]);h.rotation.z=.6;bd.add(h)});
   solo(g,XDRILL.cadetes.k,'cadetes',MC,'lanca',3.4-2.35,-6.2,0);
   pair(g,TECH.bastao,'cadetes',MC,MC2,-4.5,-10.5,1.9,-.3,{fem:1,hair:'long',beard:0,mous:0});
   // a esquadra que marcha em volta do pátio
   const sq=group(g,[0,0,-8]);const mk=march();for(let k=0;k<4;k++){const R=makeRig('cadetes',k%2?MC2:MC,false,PRESET.lanca,k===2?{fem:1,hair:'long',beard:0,mous:0}:{});R.g.position.set(-(k>>1)*1.1,0,(k%2?.6:-.6));sq.add(R.g);NPC.push({R,K:loopK(mk),o:0,g:sq})}
   (w.squads=w.squads||[]).push(sq)}};
 function rope2(){return rope2.m||(rope2.m=std('#c9b27a'))}
 const EAST=[['patio',-11,26,'Pátio das Artes','技の庭','#c98a5a','artes-base'],['neido',-40,26,'Dojo do Neidō','根道','#b0472c','arte-neido'],['cadetes',-72,30,'Quartel dos Cadetes','士官候補生','#3d5a6c','arte-cadetes']];
 EAST.forEach(([k,zc,wd,nm,kn,col,lr])=>{const g=group(s,[7.4,0,zc],-PI/2);ART[k](g);board(g,nm,kn,col);pick(w,g,'arte-'+k);
  const CV={patio:[[0,8.5,4.5],[0,1.6,-8.5]],neido:[[5,6.8,2.2],[-.5,1.8,-8.8]],cadetes:[[-4,9,5],[-1,1.6,-8.5]]}[k];
  hot(w,{id:'arte-'+k,name:nm,at:anchor(g,...CV[1]),cam:camOff(g,...CV),lore:lr,acts:[mgAct(EL.ARTS.find(a=>a.id===(k==='patio'?'neido':k)))]})});
 // a Forja no fim da rua
 const fg=group(s,[0,0,-100]);fg.add(mesh(new THREE.CylinderGeometry(9,9.5,.5,8),std('#6f6a62',{flatShading:true}),[0,.25,0]));[[-6.6,-6],[-1.8,-6],[-6.6,-1.2],[-1.8,-1.2]].forEach(([x,z])=>fg.add(mesh(new THREE.BoxGeometry(.4,4.4,.4),dark,[x,2.6,z])));const shed=mesh(new THREE.BoxGeometry(5.8,.3,6),std('#3a2c26'),[-4.2,4.9,-3.6]);shed.rotation.x=.12;fg.add(shed);
 fg.add(mesh(new THREE.BoxGeometry(3.4,2.6,2.6),std('#4a4040'),[-4.2,1.6,-3.5]));fg.add(mesh(new THREE.BoxGeometry(1.4,1,.2),glowM('#ff7a2a',3),[-4.2,1.5,-2.15],false));const fire=new THREE.PointLight('#ff8a3a',2.2,18);fire.position.set(-4.2,2,-1.5);fg.add(fire);
 const anv=group(fg,[3.6,0,-2.6]);anv.add(mesh(new THREE.BoxGeometry(.7,.9,.7),dark,[0,.95,0]),mesh(new THREE.BoxGeometry(1.5,.45,.6),std('#2f3036',{metalness:.5,roughness:.4}),[0,1.6,0]));
 fg.add(mesh(new THREE.CylinderGeometry(1.1,1.4,1.6,12),std('#bdb3a2'),[0,1.3,1.2]));
 const mon=group(fg,[0,4.4,1.2]);const FS={g:null};
 FG.w={rebuild(){if(FS.g)mon.remove(FS.g);FS.g=buildSword(FG.st,{blade:std('#e6ecf4',{metalness:.55,roughness:.2}),metal:std('#c9a35a',{metalness:.55,roughness:.3}),d:std('#2a1d1a',{roughness:.9}),w:std('#e8dcc0'),glow:glowM('#7fd8ff',2.6)},{shadow:true});FS.g.children.forEach(p=>p.traverse(m=>{if(m.isMesh&&m.visible===false)m.visible=true}));FS.g.scale.setScalar(7);mon.add(FS.g);pick(w,FS.g,'forja')}};FG.w.rebuild();
 pick(w,fg,'forja');hot(w,{id:'forja',name:'Forja da Lâmina',at:anchor(fg,0,7.4,1.2),cam:[7.5,-.6,10.5],f:openForge});
 hot(w,{id:'rua',name:'Via Marcial',at:[0,11,14],cam:[10,8,22],lore:'via-marcial'});
 w.acts=[{l:'Forja da Lâmina',icon:'gem',f:()=>selectHot('forja')},{l:'Pátio das Artes',icon:'door',f:()=>selectHot('arte-patio')},{l:'Quartel dos Cadetes',icon:'door',f:()=>selectHot('arte-cadetes')},{l:'Vista geral',icon:'map',f:goHome},{l:'Voltar à Academia',icon:'up',f:()=>go('academia')}];
 const camP=V(0,0,0),wp2=V(0,0,0);
 w.update=(dt,now)=>{const T=performance.now()/1000;wk.update(now);mon.rotation.y=T*.35;mon.position.y=4.4+Math.sin(T*.9)*.15;
  if(FS.g){const ex=FG.ex?1:0;FS.g.userData.e=(FS.g.userData.e||0)+(ex-(FS.g.userData.e||0))*Math.min(1,dt*4);const e=FS.g.userData.e,P=FS.g.userData.P;P.lamina.position.y=e*.22;P.guarda.position.y=e*.06;P.cabo.position.y=-e*.05;P.pomo.position.y=-e*.18}
  w.flags.forEach((f,i)=>{f.rotation.y=Math.sin(T*.8+i)*.15});
  (w.squads||[]).forEach(sq=>{const P=36,d=(T*.75)%P;let x,z,a;if(d<14){x=-7+d;z=-4;a=0}else if(d<18){x=7;z=-4-(d-14);a=PI/2}else if(d<32){x=7-(d-18);z=-8;a=PI}else{x=-7;z=-8+(d-32);a=-PI/2}sq.position.set(x,0,z-4);sq.rotation.y=a});
  camP.copy(camera.position);NPC.forEach(n=>{n.R.g.getWorldPosition(wp2);const dd=wp2.distanceTo(camP),ov=dd<40;if(n.R.ov!==ov){n.R.outl.forEach(o=>o.visible=ov);n.R.ov=ov}if(dd>85)return;const K=n.K,t=(T+n.o)%K.dur;poseRig(n.R,K,t)})};
}});
})();
