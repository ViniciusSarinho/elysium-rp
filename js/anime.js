/* ================= ESTILO ANIME DAS CRIATURAS =================
 Sombra em três faixas (cel), contorno escuro por casca invertida (acompanha os ossos),
 luz de borda na cor da criatura e um pouco de vida própria: respiração e piscar.
 O botão de pincel no topo alterna entre o estilo anime e o realista (fica salvo). */
EL.anime=localStorage.getItem('elAnime')!=='0';
const TN={grad:null,mats:new Map()};
function tnGrad(){if(TN.grad)return TN.grad;const d=new Uint8Array([86,86,86,255,168,168,168,255,236,236,236,255,255,255,255,255]);
 const t=new THREE.DataTexture(d,4,1,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;TN.grad=t;return t}
const tnGlow=m=>m.blending===THREE.AdditiveBlending||(m.color&&m.color.r+m.color.g+m.color.b<.06&&m.emissiveIntensity>0);
function tnMat(m,rim){if(!m.isMeshStandardMaterial||m.transparent||tnGlow(m))return m;const key=m.uuid+rim;if(TN.mats.has(key))return TN.mats.get(key);
 const t=new THREE.MeshToonMaterial({color:m.color.clone(),map:m.map,bumpMap:m.bumpMap,bumpScale:m.bumpScale*.45,emissive:m.emissive.clone(),emissiveIntensity:m.emissiveIntensity,emissiveMap:m.emissiveMap,
  vertexColors:m.vertexColors,skinning:m.skinning,side:m.side,flatShading:m.flatShading,alphaTest:m.alphaTest,gradientMap:tnGrad()});
 t.userData=Object.assign({},m.userData,{toon:1});const rc=C(rim);
 // a cor e o brilho continuam ligados ao material original (as animações mexem nele)
 t.color=m.color;t.emissive=m.emissive;['emissiveIntensity','opacity'].forEach(k=>{t[k]=m[k];Object.defineProperty(m,k,{get:()=>t[k],set:x=>{t[k]=x},configurable:true})});
 t.onBeforeCompile=sh=>{sh.uniforms.uRim={value:rc};sh.fragmentShader='uniform vec3 uRim;\n'+sh.fragmentShader.replace('#include <dithering_fragment>',
  'float tnR=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),3.);gl_FragColor.rgb+=uRim*smoothstep(.35,.6,tnR)*.35;\n#include <dithering_fragment>')};
 t.customProgramCacheKey=()=>'tnToon';TN.mats.set(key,t);return t}
/* contorno: casca do mesmo corpo, virada do avesso e inflada pelas normais */
function tnOutline(o,col){const g=o.geometry;if(!g.attributes.normal)return;if(!g.boundingSphere)g.computeBoundingSphere();const r=g.boundingSphere.radius;
 const s=V(1,1,1);o.getWorldScale(s);if(r*s.x<.14)return;const w=clamp(r*.05,.028,.1);
 const m=new THREE.MeshBasicMaterial({color:col,side:THREE.BackSide,skinning:!!o.isSkinnedMesh});m.userData.noTx=1;
 m.onBeforeCompile=sh=>{sh.uniforms.uOut={value:w};sh.vertexShader='uniform float uOut;\n'+sh.vertexShader.replace('#include <begin_vertex>','vec3 transformed=vec3(position)+normalize(normal)*uOut;')};m.customProgramCacheKey=()=>'tnOut'+(o.isSkinnedMesh?1:0);
 let ol;if(o.isSkinnedMesh){ol=new THREE.SkinnedMesh(g,m);ol.bind(o.skeleton,o.bindMatrix)}else ol=new THREE.Mesh(g,m);ol.userData.outline=1;ol.castShadow=false;ol.receiveShadow=false;ol.frustumCulled=o.frustumCulled;ol.raycast=()=>{};o.add(ol)}
function tnStyle(root,col){const rim=C(col||'#ffffff').lerp(C('#ffffff'),.45).getStyle(),line=C(col||'#333333').multiplyScalar(.1).getStyle();const list=[];
 root.traverse(o=>{if((o.isMesh||o.isSkinnedMesh)&&!o.isInstancedMesh&&!o.userData.outline)list.push(o)});
 list.forEach(o=>{if(Array.isArray(o.material))return;const m0=o.material;const m=tnMat(m0,rim);o.material=m;if(m!==m0&&!o.userData.eye&&m0.side!==THREE.DoubleSide)tnOutline(o,line)})}
/* vida própria: respiração no osso do meio e piscar dos olhos */
function tnLife(r){const sk=[],eyes=[];r.g.traverse(o=>{if(o.isSkinnedMesh&&!o.userData.outline&&o.skeleton)sk.push(o.skeleton.bones[Math.floor(o.skeleton.bones.length/2)]);if(o.userData.eye)eyes.push(o)});
 const ph=Math.random()*10,ey=eyes.map(e=>({e,y:e.scale.y}));let next=2+Math.random()*4;
 const lw=sk.map(()=>[1,1]),le=ey.map(E=>E.y);
 return t=>{const b=Math.sin(t*1.7+ph);sk.forEach((B,i)=>{if(Math.abs(B.scale.y-lw[i][0])>1e-6||Math.abs(B.scale.z-lw[i][1])>1e-6)return;lw[i]=[1+b*.022,1+b*.03];B.scale.y=lw[i][0];B.scale.z=lw[i][1]});
  const u=(t+ph)%next;const bl=u<.16?Math.sin(u/.16*PI):0;ey.forEach((E,i)=>{if(Math.abs(E.e.scale.y-le[i])>1e-6)return;le[i]=E.y*(1-bl*.88);E.e.scale.y=le[i]})}}
/* aplica em toda criatura criada por fauna() */
if(typeof fauna==='function'){const fa0=fauna;fauna=function(name,col,o){const r=fa0(name,col,o);if(EL.anime&&!(o&&o.plain)){try{tnStyle(r.g,col)}catch(e){console.warn('anime',e)}}
 const life=tnLife(r),a0=r.anim;r.anim=(t,w)=>{a0(t,w);life(t)};return r}}
/* botão no topo: anime ⇄ realista */
(()=>{const bar=document.querySelector('#bVista');if(!bar)return;const sym=document.querySelector('svg symbol')?.parentNode;
 if(sym&&!document.getElementById('i-brush')){const s=document.createElementNS('http://www.w3.org/2000/svg','symbol');s.id='i-brush';s.setAttribute('viewBox','0 0 24 24');s.innerHTML='<g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4.5l5 5L10 19l-5 1 1-5z"/><path d="M12.5 6.5l5 5"/></g>';sym.appendChild(s)}
 const b=document.createElement('button');b.className='seal';b.id='bEstilo';const set=()=>{b.dataset.tip=EL.anime?'Criaturas em estilo anime':'Criaturas em estilo realista';b.setAttribute('aria-label',b.dataset.tip+' (clique para trocar)');b.setAttribute('aria-pressed',EL.anime)};
 b.innerHTML='<svg><use href="#i-brush"/></svg>';set();b.onclick=()=>{localStorage.setItem('elAnime',EL.anime?'0':'1');location.reload()};bar.parentNode.insertBefore(b,bar)})();
